import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { coast, groundAt, overshoot, range, seeded, type Clock } from "./clock";
import type { Materials } from "./materials";

/* The path runs from the front door to the jetty. */
const PATH = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-2.15, 0, 1.65),
  new THREE.Vector3(-2.3, 0, 2.9),
  new THREE.Vector3(-2.75, 0, 4),
  new THREE.Vector3(-3, 0, 5),
]);
const PATH_POINTS = PATH.getSpacedPoints(14);
const PICKETS = 30;
const TUFTS = 420;
const FLOWERS = 130;
const BUSHES = 34;

type Item = { x: number; y: number; z: number; size: number; turn: number; order: number };

/** Random places on the grass, away from the house, the path and the coin stacks. */
function scatter(count: number, seed: number, size: [number, number]): Item[] {
  const random = seeded(seed);
  const items: Item[] = [];
  while (items.length < count) {
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random()) * coast(angle) * 0.73;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    if (Math.abs(x + 1.9) < 1.75 && Math.abs(z - 0.1) < 1.55) continue;
    if (PATH_POINTS.some((p) => Math.hypot(x - p.x, z - p.z) < 0.38)) continue;
    items.push({ x, z, y: groundAt(x, z), size: size[0] + random() * (size[1] - size[0]), turn: random() * 6.3, order: random() });
  }
  return items;
}

/** Curved fence round the front of the garden, open where the path leaves. */
function pickets(): Item[] {
  return Array.from({ length: PICKETS }, (_, i) => {
    const angle = 0.55 + (i / (PICKETS - 1)) * 2.35;
    const x = -1.9 + Math.cos(angle) * 2.15;
    const z = 0.3 + Math.sin(angle) * 1.95;
    return { x, z, y: groundAt(x, z), size: 1, turn: -angle, order: i / PICKETS };
  }).filter((p) => PATH_POINTS.every((point) => Math.hypot(p.x - point.x, p.z - point.z) > 0.42));
}

/** The small things that make it a place: grass, flowers, bushes, a path, a fence and a jetty with a boat. */
export function Details({ clock, materials }: { clock: Clock; materials: Materials }) {
  const tufts = useRef<THREE.InstancedMesh>(null);
  const flowers = useRef<THREE.InstancedMesh>(null);
  const bushes = useRef<THREE.InstancedMesh>(null);
  const stones = useRef<THREE.InstancedMesh>(null);
  const fence = useRef<THREE.InstancedMesh>(null);
  const jetty = useRef<THREE.Group>(null);
  const boat = useRef<THREE.Group>(null);
  const drawn = useRef(-1);
  const data = useMemo(
    () => ({
      tufts: scatter(TUFTS, 41, [0.6, 1.4]),
      flowers: scatter(FLOWERS, 43, [0.7, 1.3]),
      bushes: scatter(BUSHES, 47, [0.16, 0.34]),
      stones: PATH_POINTS.map((p, i) => ({ x: p.x + Math.sin(i * 5) * 0.06, z: p.z, y: groundAt(p.x, p.z), size: 0.85 + Math.sin(i * 3) * 0.15, turn: i * 1.3, order: i / PATH_POINTS.length })),
      fence: pickets(),
    }),
    [],
  );

  useLayoutEffect(() => {
    const palette = ["#f6e7b0", "#f2b36b", "#ffffff", "#e9867a"].map((c) => new THREE.Color(c));
    data.flowers.forEach((_, i) => flowers.current!.setColorAt(i, palette[i % palette.length]));
  }, [data]);

  useFrame(() => {
    const s = clock.s;
    if (boat.current) {
      boat.current.position.y = 0.1 + Math.sin(clock.t * 1.4) * 0.05;
      boat.current.rotation.z = Math.sin(clock.t * 1.1) * 0.05;
    }
    if (jetty.current) {
      const k = overshoot(range(s, 0.86, 1.05));
      jetty.current.scale.setScalar(Math.max(0.001, k));
      jetty.current.visible = s > 0.86;
    }
    if (Math.abs(s - drawn.current) < 0.002) return;
    drawn.current = s;

    const object = new THREE.Object3D();
    const place = (mesh: THREE.InstancedMesh | null, items: Item[], from: number, spread: number, lift: number) => {
      if (!mesh) return;
      items.forEach((item, i) => {
        const start = from + item.order * spread;
        const k = range(s, start, start + 0.14);
        const size = k > 0 ? overshoot(k) * item.size : 0;
        object.position.set(item.x, item.y + lift * size, item.z);
        object.rotation.set(0, item.turn, 0);
        object.scale.setScalar(size);
        object.updateMatrix();
        mesh.setMatrixAt(i, object.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };
    place(stones.current, data.stones, 0.82, 0.16, 0.02);
    place(fence.current, data.fence, 0.86, 0.16, 0.19);
    place(tufts.current, data.tufts, 0.68, 0.42, 0.07);
    place(flowers.current, data.flowers, 0.8, 0.5, 0.12);
    place(bushes.current, data.bushes, 0.76, 0.4, 0.6);
  });

  const jettyFrom = -3.05;
  return (
    <>
      <instancedMesh ref={tufts} args={[undefined, materials.tuft, TUFTS]} frustumCulled={false}>
        <coneGeometry args={[0.07, 0.2, 4]} />
      </instancedMesh>
      <instancedMesh ref={flowers} args={[undefined, materials.leaf, FLOWERS]} frustumCulled={false}>
        <icosahedronGeometry args={[0.055, 0]} />
      </instancedMesh>
      <instancedMesh ref={bushes} args={[undefined, materials.bush, BUSHES]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 0]} />
      </instancedMesh>
      <instancedMesh ref={stones} args={[undefined, materials.path, data.stones.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.2, 0.22, 0.07, 7]} />
      </instancedMesh>
      <instancedMesh ref={fence} args={[undefined, materials.cream, data.fence.length]} frustumCulled={false}>
        <boxGeometry args={[0.07, 0.4, 0.07]} />
      </instancedMesh>

      <group ref={jetty} position={[jettyFrom, 0, 5.1]} rotation-y={-0.22}>
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} material={materials.wood} position={[0, 0.16, i * 0.27]}>
            <boxGeometry args={[0.85, 0.07, 0.22]} />
          </mesh>
        ))}
        {[0.5, 2.1].flatMap((z) =>
          [-0.4, 0.4].map((x) => (
            <mesh key={`${x}${z}`} material={materials.trunk} position={[x, 0, z]}>
              <cylinderGeometry args={[0.06, 0.06, 0.6, 6]} />
            </mesh>
          )),
        )}
        <group ref={boat} position={[0.95, 0.1, 1.7]} rotation-y={0.25}>
          <mesh material={materials.coral} scale={[0.34, 0.2, 0.85]}>
            <sphereGeometry args={[1, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
          </mesh>
          <mesh material={materials.wood} scale={[0.32, 0.02, 0.8]}>
            <sphereGeometry args={[1, 10, 2]} />
          </mesh>
        </group>
      </group>
    </>
  );
}
