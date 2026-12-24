import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { groundAt, overshoot, range, type Clock } from "./clock";
import { boxUv, type Materials } from "./materials";

const X = -1.9;
const Z = 0.1;

const box = (w: number, h: number, d: number, r = 0.015) => boxUv(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 3, h / 3, d / 3)));

/** A four-sided tiled roof, with the tiles running down each slope. */
function hipRoof(w: number, d: number, h: number) {
  const ridge = w - d * 0.85;
  const slope = Math.hypot(d, h);
  const A = [-w, 0, d];
  const B = [w, 0, d];
  const C = [w, 0, -d];
  const D = [-w, 0, -d];
  const L = [-ridge, h, 0];
  const R = [ridge, h, 0];
  const position: number[] = [];
  const uv: number[] = [];
  const face = (corners: number[][], along: 0 | 2) => {
    const [a, b, c, e] = corners;
    for (const p of e ? [a, b, c, a, c, e] : [a, b, c]) {
      position.push(...p);
      uv.push(p[along] * 0.75, (p[1] / h) * slope * 0.75);
    }
  };
  face([A, B, R, L], 0);
  face([C, D, L, R], 0);
  face([D, A, L], 2);
  face([B, C, R], 2);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.computeVertexNormals();
  const edges: [number[], number[]][] = [[L, R], [A, L], [D, L], [B, R], [C, R]];
  return { geometry, edges };
}

/** A round beam between two points. */
function beam(a: number[], b: number[], radius: number) {
  const from = new THREE.Vector3(...(a as [number, number, number]));
  const to = new THREE.Vector3(...(b as [number, number, number]));
  const geometry = new THREE.CylinderGeometry(radius, radius, from.distanceTo(to) + radius, 10);
  geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize()));
  geometry.translate((from.x + to.x) / 2, (from.y + to.y) / 2, (from.z + to.z) / 2);
  return geometry;
}

function parts() {
  const roof = hipRoof(1.82, 1.36, 0.98);
  const porch = boxUv(new THREE.BoxGeometry(3.3, 0.07, 1), 0.75);
  return {
    plinth: box(3.12, 0.26, 2.18),
    porchFloor: box(3.12, 0.2, 0.86),
    step: box(0.9, 0.09, 0.26),
    walls: box(2.9, 1.3, 1.96, 0.02),
    roof: roof.geometry,
    ridges: roof.edges.map(([a, b]) => beam(a, b, 0.065)),
    fascia: box(3.66, 0.07, 2.74),
    porch,
    post: new THREE.CylinderGeometry(0.045, 0.06, 1.02, 12),
    foot: box(0.17, 0.1, 0.17),
    doorFrame: box(0.66, 1.06, 0.09),
    door: box(0.52, 0.98, 0.06),
    panel: box(0.18, 0.34, 0.03),
    knob: new THREE.SphereGeometry(0.028, 12, 10),
    frame: box(0.62, 0.66, 0.08),
    glass: box(0.5, 0.54, 0.02, 0.004),
    mullionV: box(0.028, 0.54, 0.035),
    mullionH: box(0.5, 0.028, 0.035),
    sill: box(0.72, 0.055, 0.17),
    shutter: box(0.24, 0.6, 0.035),
    slat: box(0.19, 0.022, 0.05),
  };
}
type Parts = ReturnType<typeof parts>;

function Window({ p, m, position, turn = 0 }: { p: Parts; m: Materials; position: [number, number, number]; turn?: number }) {
  return (
    <group position={position} rotation-y={turn}>
      <mesh geometry={p.frame} material={m.trim} castShadow />
      <mesh geometry={p.glass} material={m.glass} position-z={0.045} />
      <mesh geometry={p.mullionV} material={m.trim} position-z={0.055} />
      <mesh geometry={p.mullionH} material={m.trim} position-z={0.055} />
      <mesh geometry={p.sill} material={m.stone} position={[0, -0.36, 0.05]} castShadow />
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.43, 0, 0.05]} rotation-y={side * -0.22}>
          <mesh geometry={p.shutter} material={m.darkWood} castShadow />
          {[-0.2, -0.12, -0.04, 0.04, 0.12, 0.2].map((y) => (
            <mesh key={y} geometry={p.slat} material={m.darkWood} position={[0, y, 0.012]} rotation-x={0.5} />
          ))}
        </group>
      ))}
    </group>
  );
}

/** Loans: the walls rise, the tiled roof drops into place, then the doors, windows and porch go in. */
export function House({ clock, materials: m }: { clock: Clock; materials: Materials }) {
  const walls = useRef<THREE.Group>(null);
  const roof = useRef<THREE.Group>(null);
  const porch = useRef<THREE.Group>(null);
  const openings = useRef<THREE.Group>(null);
  const p = useMemo(parts, []);

  useFrame(() => {
    const build = range(clock.s, 0.62, 1.05);
    if (walls.current) {
      walls.current.visible = build > 0;
      walls.current.scale.y = Math.max(0.001, overshoot(range(build, 0, 0.42)));
    }
    if (roof.current) {
      const drop = range(build, 0.36, 0.76);
      roof.current.visible = drop > 0;
      roof.current.position.y = 1.56 + (1 - overshoot(drop)) * 3.6;
    }
    if (porch.current) {
      const k = range(build, 0.66, 0.92);
      porch.current.visible = k > 0;
      porch.current.scale.y = Math.max(0.001, overshoot(k));
    }
    openings.current?.scale.set(1, 1, Math.max(0.001, range(build, 0.7, 1)));
    if (openings.current) openings.current.visible = build > 0.7;
  });

  return (
    <group position={[X, groundAt(X, Z) - 0.1, Z]} rotation-y={0.42} scale={1.16}>
      <group ref={walls}>
        <mesh geometry={p.plinth} material={m.stone} position-y={0.13} castShadow receiveShadow />
        <mesh geometry={p.walls} material={m.plaster} position-y={0.9} castShadow receiveShadow />
      </group>

      <group ref={openings} position-z={0.98}>
        <group position={[-0.2, 0.79, 0]}>
          <mesh geometry={p.doorFrame} material={m.trim} castShadow />
          <mesh geometry={p.door} material={m.darkWood} position={[0, -0.03, 0.03]} />
          {[-0.12, 0.12].flatMap((x) => [-0.24, 0.18].map((y) => <mesh key={`${x}${y}`} geometry={p.panel} material={m.wood} position={[x, y, 0.065]} />))}
          <mesh geometry={p.knob} material={m.brass} position={[0.19, -0.04, 0.09]} />
        </group>
        <Window p={p} m={m} position={[-1.02, 0.92, 0]} />
        <Window p={p} m={m} position={[0.84, 0.92, 0]} />
      </group>
      <Window p={p} m={m} position={[1.46, 0.92, 0]} turn={Math.PI / 2} />
      <Window p={p} m={m} position={[-1.46, 0.92, 0]} turn={-Math.PI / 2} />

      <group ref={porch}>
        <mesh geometry={p.porchFloor} material={m.stone} position={[0, 0.1, 1.45]} castShadow receiveShadow />
        {[0, 1].map((i) => (
          <mesh key={i} geometry={p.step} material={m.stone} position={[-0.2, 0.05 - i * 0.05, 1.98 + i * 0.2]} receiveShadow castShadow />
        ))}
        {[-1.45, -0.72, 0.34, 1.45].map((x) => (
          <group key={x} position={[x, 0.2, 1.76]}>
            <mesh geometry={p.foot} material={m.stone} position-y={0.05} />
            <mesh geometry={p.post} material={m.darkWood} position-y={0.55} castShadow />
          </group>
        ))}
        <mesh geometry={p.porch} material={m.roof} position={[0, 1.33, 1.46]} rotation-x={0.27} castShadow receiveShadow />
      </group>

      <group ref={roof}>
        <mesh geometry={p.fascia} material={m.darkWood} position-y={-0.035} castShadow receiveShadow />
        <mesh geometry={p.roof} material={m.roof} position-y={0.001} castShadow receiveShadow />
        {p.ridges.map((ridge, i) => (
          <mesh key={i} geometry={ridge} material={m.ridge} castShadow />
        ))}
      </group>
    </group>
  );
}
