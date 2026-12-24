import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { coast, groundAt, overshoot, range, seeded, smooth, type Clock } from "./clock";
import type { Materials } from "./materials";

const TREES = 90;
const STACKS = [2, 4, 6, 9, 13];
const COINS = STACKS.reduce((sum, n) => sum + n, 0);
const stackAt = (k: number) => [0.35 + k * 0.66, 2.35 - k * 0.14] as const;

/** Places kept clear of trees: the house, the coin stacks, the windmill and the family. */
const CLEARINGS = [
  [-1.9, 0.1, 2.5],
  [-2.5, 3.2, 0.9],
  [-2.9, 4.6, 1],
  [0.6, 2.3, 1],
  [1.9, 2, 1],
  [3, 1.7, 0.9],
  [2.3, -2, 1.1],
  [-0.9, 2.5, 1.2],
] as const;

function plant() {
  const random = seeded(7);
  const trees: { x: number; z: number; size: number; tone: number }[] = [];
  while (trees.length < TREES) {
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random()) * coast(angle) * 0.76;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    if (CLEARINGS.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r)) continue;
    trees.push({ x, z, size: 0.6 + random() * 0.65, tone: random() });
  }
  // the grove spreads outwards from the house
  return trees.sort((a, b) => Math.hypot(a.x + 1.9, a.z) - Math.hypot(b.x + 1.9, b.z));
}

/** Investments: a grove grows tree by tree, coins pile up in rising stacks, a windmill starts to turn. */
export function Growth({ clock, materials }: { clock: Clock; materials: Materials }) {
  const trunks = useRef<THREE.InstancedMesh>(null);
  const low = useRef<THREE.InstancedMesh>(null);
  const high = useRef<THREE.InstancedMesh>(null);
  const coins = useRef<THREE.InstancedMesh>(null);
  const mill = useRef<THREE.Group>(null);
  const blades = useRef<THREE.Group>(null);
  const drawn = useRef(-1);
  const trees = useMemo(plant, []);
  const object = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    const dark = new THREE.Color("#17705a");
    const light = new THREE.Color("#4aab6c");
    const gold = new THREE.Color("#d9b14f");
    const color = new THREE.Color();
    trees.forEach((tree, i) => {
      if (tree.tone > 0.9) color.copy(gold);
      else color.lerpColors(dark, light, tree.tone);
      low.current!.setColorAt(i, color);
      high.current!.setColorAt(i, color.offsetHSL(0, 0, 0.05));
    });
  }, [trees]);

  useFrame(() => {
    if (blades.current) blades.current.rotation.z -= clock.dt * (0.9 + range(clock.s, 2.3, 3) * range(4 - clock.s, 0, 0.6) * 4);
    if (Math.abs(clock.s - drawn.current) < 0.002) return;
    drawn.current = clock.s;
    const s = clock.s;

    trees.forEach((tree, i) => {
      const from = 1.02 + (i / TREES) * 0.75;
      const k = range(s, from, from + 0.22);
      const size = k > 0 ? overshoot(k) * tree.size : 0;
      const ground = groundAt(tree.x, tree.z);
      const put = (mesh: THREE.InstancedMesh, height: number) => {
        object.position.set(tree.x, ground + height * size, tree.z);
        object.scale.setScalar(size);
        object.updateMatrix();
        mesh.setMatrixAt(i, object.matrix);
      };
      put(trunks.current!, 0.14);
      put(low.current!, 0.52);
      put(high.current!, 0.86);
    });

    let n = 0;
    STACKS.forEach((count, k) => {
      const [x, z] = stackAt(k);
      const ground = groundAt(x, z);
      for (let j = 0; j < count; j++) {
        const from = 1.12 + k * 0.11 + j * 0.022;
        const fall = range(s, from, from + 0.16);
        object.position.set(x + Math.sin(j * 7) * 0.015, ground + 0.06 + j * 0.105 + (1 - smooth(fall)) * 2.4, z);
        object.scale.setScalar(fall > 0 ? 1 : 0);
        object.updateMatrix();
        coins.current!.setMatrixAt(n++, object.matrix);
      }
    });

    for (const mesh of [trunks, low, high, coins]) mesh.current!.instanceMatrix.needsUpdate = true;
    mill.current?.scale.setScalar(Math.max(0.001, overshoot(range(s, 1.3, 1.7))));
    if (mill.current) mill.current.visible = s > 1.3;
  });

  return (
    <>
      <instancedMesh ref={trunks} args={[undefined, materials.trunk, TREES]} frustumCulled={false}>
        <cylinderGeometry args={[0.05, 0.08, 0.3, 5]} />
      </instancedMesh>
      <instancedMesh ref={low} args={[undefined, materials.leaf, TREES]} frustumCulled={false}>
        <coneGeometry args={[0.36, 0.6, 7]} />
      </instancedMesh>
      <instancedMesh ref={high} args={[undefined, materials.leaf, TREES]} frustumCulled={false}>
        <coneGeometry args={[0.26, 0.5, 7]} />
      </instancedMesh>
      <instancedMesh ref={coins} args={[undefined, materials.gold, COINS]} frustumCulled={false}>
        <cylinderGeometry args={[0.27, 0.27, 0.085, 20]} />
      </instancedMesh>

      <group ref={mill} position={[2.3, groundAt(2.3, -2) - 0.05, -2]} rotation-y={-0.25}>
        <mesh material={materials.cream} position-y={0.85}>
          <cylinderGeometry args={[0.26, 0.44, 1.7, 8]} />
        </mesh>
        <mesh material={materials.teal} position-y={1.93}>
          <coneGeometry args={[0.36, 0.46, 8]} />
        </mesh>
        <group ref={blades} position={[0, 1.6, 0.4]}>
          {[0, 1, 2, 3].map((i) => (
            <group key={i} rotation-z={(i * Math.PI) / 2}>
              <mesh material={materials.cream} position-y={0.62}>
                <boxGeometry args={[0.2, 1.05, 0.03]} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </>
  );
}
