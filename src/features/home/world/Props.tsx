import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { boulder } from "./Island";
import { groundAt, overshoot, range, seeded, type Clock } from "./clock";
import type { Atmosphere } from "./atmosphere";
import { boxUv, type Materials } from "./materials";

/* The path runs from the porch steps to the jetty. */
const PATH = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-1.45, 0, 2.55),
  new THREE.Vector3(-2.2, 0, 3.25),
  new THREE.Vector3(-2.7, 0, 4.2),
  new THREE.Vector3(-3, 0, 5.05),
]);
const STONES = 16;

/** A round bar following a few points. */
const rail = (points: THREE.Vector3[], radius: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), points.length * 6, radius, 6);

/** A small wooden rowing boat, lofted from bow to stern. */
function hull() {
  const along = 24;
  const around = 12;
  const position: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  const sheer: THREE.Vector3[][] = [[], []];
  for (let i = 0; i <= along; i++) {
    const t = i / along;
    const beam = 0.36 * Math.pow(Math.sin(Math.PI * (0.04 + t * 0.92)), 0.75);
    const depth = 0.24 * Math.pow(Math.sin(Math.PI * (0.08 + t * 0.84)), 0.5);
    const lift = Math.pow(Math.abs(t - 0.5) * 2, 3) * 0.13;
    for (let j = 0; j <= around; j++) {
      const a = (j / around) * Math.PI;
      position.push(Math.cos(a) * beam, lift - Math.sin(a) * depth, (t - 0.5) * 1.9);
      uv.push(t * 2.4, j / around);
    }
    sheer[0].push(new THREE.Vector3(beam, lift, (t - 0.5) * 1.9));
    sheer[1].push(new THREE.Vector3(-beam, lift, (t - 0.5) * 1.9));
  }
  for (let i = 0; i < along; i++) {
    for (let j = 0; j < around; j++) {
      const a = i * (around + 1) + j;
      index.push(a, a + around + 1, a + 1, a + 1, a + around + 1, a + around + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return { geometry, gunwales: sheer.map((points) => rail(points, 0.025)) };
}

function parts() {
  // a fence curving round the front garden, open where the path leaves
  const posts: THREE.Vector3[] = [];
  const runs: THREE.Vector3[][] = [[]];
  for (let i = 0; i <= 26; i++) {
    const a = 0.3 + (i / 26) * 2.55;
    const x = -1.9 + Math.cos(a) * 2.55;
    const z = 0.5 + Math.sin(a) * 2.45;
    const open = PATH.getSpacedPoints(30).some((p) => Math.hypot(p.x - x, p.z - z) < 0.42);
    if (open) {
      if (runs[runs.length - 1].length) runs.push([]);
      continue;
    }
    const point = new THREE.Vector3(x, groundAt(x, z), z);
    posts.push(point);
    runs[runs.length - 1].push(point);
  }
  const rails = runs.filter((r) => r.length > 1).flatMap((run) => [0.2, 0.36].map((h) => rail(run.map((p) => p.clone().setY(p.y + h)), 0.022)));
  return {
    posts,
    rails,
    post: boxUv(new THREE.BoxGeometry(0.07, 0.48, 0.07), 1),
    plank: boxUv(new THREE.BoxGeometry(0.94, 0.055, 0.21), 1),
    pile: new THREE.CylinderGeometry(0.065, 0.075, 1.1, 9),
    seat: boxUv(new THREE.BoxGeometry(0.62, 0.035, 0.14), 1),
    stone: boulder(8, 2),
    boat: hull(),
    pole: new THREE.CylinderGeometry(0.03, 0.045, 1.35, 10),
    cap: new THREE.ConeGeometry(0.17, 0.13, 6),
    lantern: new THREE.CylinderGeometry(0.095, 0.075, 0.2, 6),
  };
}

const LAMP: [number, number, number] = [0.05, groundAt(0.05, 2.9), 2.9];

/**
 * The lamp post's glow. It lives outside the island so that it is always part of the scene:
 * a change in the number of lights would rebuild every shader mid-scroll.
 */
export function LampLight({ clock, atmosphere }: { clock: Clock; atmosphere: Atmosphere }) {
  const light = useRef<THREE.PointLight>(null);
  useFrame(() => {
    if (light.current) light.current.intensity = clock.s > 0.95 ? (0.3 + atmosphere.uNight.value * 2.6) * 3.2 : 0;
  });
  return <pointLight ref={light} color="#ffb45c" position={[LAMP[0], LAMP[1] + 1.42, LAMP[2]]} distance={7} decay={1.6} />;
}

/** The things that make it a lived-in place: path, fence, jetty, boat and a lamp. */
export function Props({ clock, materials: m }: { clock: Clock; materials: Materials }) {
  const stones = useRef<THREE.InstancedMesh>(null);
  const posts = useRef<THREE.InstancedMesh>(null);
  const fence = useRef<THREE.Group>(null);
  const jetty = useRef<THREE.Group>(null);
  const boat = useRef<THREE.Group>(null);
  const lamp = useRef<THREE.Group>(null);
  const p = useMemo(parts, []);

  useLayoutEffect(() => {
    const random = seeded(53);
    const object = new THREE.Object3D();
    PATH.getSpacedPoints(STONES - 1).forEach((point, i) => {
      const x = point.x + (random() - 0.5) * 0.14;
      object.position.set(x, groundAt(x, point.z) + 0.02, point.z);
      object.rotation.set(0, random() * 6.3, 0);
      object.scale.set(0.2 + random() * 0.07, 0.07, 0.16 + random() * 0.06);
      object.updateMatrix();
      stones.current!.setMatrixAt(i, object.matrix);
    });
    p.posts.forEach((point, i) => {
      object.position.set(point.x, point.y + 0.2, point.z);
      object.rotation.set((random() - 0.5) * 0.08, random(), (random() - 0.5) * 0.08);
      object.scale.setScalar(1);
      object.updateMatrix();
      posts.current!.setMatrixAt(i, object.matrix);
    });
    stones.current!.instanceMatrix.needsUpdate = true;
    posts.current!.instanceMatrix.needsUpdate = true;
  }, [p]);

  useFrame(() => {
    const s = clock.s;
    if (stones.current) stones.current.visible = s > 0.82;
    const grow = (group: THREE.Object3D | null, from: number) => {
      if (!group) return;
      group.visible = s > from;
      group.scale.y = Math.max(0.001, overshoot(range(s, from, from + 0.2)));
    };
    grow(fence.current, 0.86);
    grow(jetty.current, 0.82);
    grow(lamp.current, 0.95);
    if (boat.current) {
      boat.current.position.y = 0.14 + Math.sin(clock.t * 1.4) * 0.035;
      boat.current.rotation.set(Math.sin(clock.t * 0.9) * 0.02, 0.24, Math.sin(clock.t * 1.1) * 0.05);
    }
  });

  return (
    <>
      <instancedMesh ref={stones} args={[p.stone, m.stone, STONES]} receiveShadow frustumCulled={false} />
      <group ref={fence}>
        <instancedMesh ref={posts} args={[p.post, m.wood, p.posts.length]} castShadow frustumCulled={false} />
        {p.rails.map((geometry, i) => (
          <mesh key={i} geometry={geometry} material={m.wood} castShadow />
        ))}
      </group>

      <group ref={jetty} position={[-3.02, 0, 5.15]} rotation-y={-0.2}>
        {Array.from({ length: 11 }, (_, i) => (
          <mesh key={i} geometry={p.plank} material={m.wood} position={[Math.sin(i * 9) * 0.02, 0.2 + Math.sin(i * 5) * 0.006, i * 0.23]} rotation-y={Math.sin(i * 7) * 0.025} castShadow receiveShadow />
        ))}
        {[0.3, 1.25, 2.25].flatMap((z) =>
          [-0.47, 0.47].map((x) => <mesh key={`${x}${z}`} geometry={p.pile} material={m.darkWood} position={[x, -0.2, z]} castShadow />),
        )}
        <group ref={boat} position={[1, 0.14, 1.6]}>
          <mesh geometry={p.boat.geometry} material={m.hull} castShadow />
          {p.boat.gunwales.map((geometry, i) => (
            <mesh key={i} geometry={geometry} material={m.darkWood} />
          ))}
          {[-0.35, 0.3].map((z) => (
            <mesh key={z} geometry={p.seat} material={m.wood} position={[0, -0.04, z]} />
          ))}
        </group>
      </group>

      <group ref={lamp} position={LAMP}>
        <mesh geometry={p.pole} material={m.iron} position-y={0.66} castShadow />
        <mesh geometry={p.lantern} material={m.lamp} position-y={1.42} />
        <mesh geometry={p.cap} material={m.iron} position-y={1.58} castShadow />
      </group>
    </>
  );
}
