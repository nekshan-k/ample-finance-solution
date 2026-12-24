import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { coast, groundAt, range, seeded, smooth, type Clock } from "./clock";
import type { Materials } from "./materials";

/** A smooth mound whose edge slides under the sea. */
function terrain() {
  const rings = 64;
  const spokes = 180;
  const positions: number[] = [];
  const index: number[] = [];
  for (let ring = 0; ring <= rings; ring++) {
    for (let spoke = 0; spoke <= spokes; spoke++) {
      const angle = (spoke / spokes) * Math.PI * 2;
      const radius = (ring / rings) * coast(angle) * 1.2;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const grain = 0.022 * Math.sin(x * 5.3 + z * 2.1) * Math.sin(z * 4.7 - x * 1.9);
      positions.push(x, groundAt(x, z) + grain, z);
    }
  }
  const row = spokes + 1;
  for (let ring = 0; ring < rings; ring++) {
    for (let spoke = 0; spoke < spokes; spoke++) {
      const a = ring * row + spoke;
      index.push(a, a + row + 1, a + row, a, a + 1, a + row + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((positions.length / 3) * 2), 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

/** A weathered boulder: a ball pushed in and out by a few overlapping waves. */
export function boulder(seed: number, detail = 4) {
  const random = seeded(seed);
  const waves = Array.from({ length: 7 }, (_, i) => ({
    dir: new THREE.Vector3(random() - 0.5, random() - 0.5, random() - 0.5).normalize(),
    f: 1.6 + i * 0.9,
    phase: random() * 6.3,
    amp: 0.2 / (1 + i * 0.7),
  }));
  const geometry = new THREE.IcosahedronGeometry(1, detail);
  const position = geometry.getAttribute("position");
  const v = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i);
    let r = 1;
    for (const w of waves) r += w.amp * Math.asin(Math.sin(v.dot(w.dir) * w.f * 2 + w.phase));
    v.multiplyScalar(r * 0.82);
    position.setXYZ(i, v.x, v.y * 0.66, v.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

const ROCKS = 14;

/** Everything on land rises out of the sea together. */
export function Island({ clock, materials, children }: { clock: Clock; materials: Materials; children: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const rocks = [useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null), useRef<THREE.InstancedMesh>(null)];
  const geometry = useMemo(terrain, []);
  const shapes = useMemo(() => [boulder(5), boulder(12), boulder(27)], []);

  useLayoutEffect(() => {
    const random = seeded(19);
    const object = new THREE.Object3D();
    rocks.forEach((ref) => {
      // rocks gather in clusters along the shore
      for (let i = 0; i < ROCKS; i++) {
        const cluster = Math.floor(random() * 6) * 1.07 + 0.3;
        const angle = cluster + (random() - 0.5) * 0.55;
        const radius = coast(angle) * (0.9 + random() * 0.24);
        const size = 0.08 + Math.pow(random(), 2.2) * 0.62;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        object.position.set(x, Math.max(-0.05, groundAt(x, z)) - size * 0.12, z);
        object.rotation.set(random() * 0.5, random() * 6.3, random() * 0.5);
        object.scale.setScalar(size);
        object.updateMatrix();
        ref.current!.setMatrixAt(i, object.matrix);
      }
      ref.current!.instanceMatrix.needsUpdate = true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- placed once
  }, []);

  useFrame(() => {
    if (!group.current) return;
    const rise = smooth(range(clock.s, 0.36, 0.92));
    group.current.visible = rise > 0;
    group.current.position.y = (1 - rise) * -3.4;
  });

  return (
    <group ref={group}>
      <mesh geometry={geometry} material={materials.ground} receiveShadow />
      {shapes.map((shape, i) => (
        <instancedMesh key={i} ref={rocks[i]} args={[shape, materials.rock, ROCKS]} castShadow receiveShadow frustumCulled={false} />
      ))}
      {children}
    </group>
  );
}
