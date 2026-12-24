import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { coast, groundAt, range, seeded, smooth, type Clock } from "./clock";
import type { Materials } from "./materials";

/** Low-poly ground: a polar grid coloured face by face, sand at the shore and grass inland. */
function terrain() {
  const rings = 26;
  const spokes = 90;
  const point = (ring: number, spoke: number) => {
    const angle = (spoke / spokes) * Math.PI * 2;
    const radius = (ring / rings) * coast(angle) * 1.16;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    return [x, groundAt(x, z), z];
  };
  const positions: number[] = [];
  const colors: number[] = [];
  const random = seeded(3);
  const sand = new THREE.Color("#e2c992");
  const wet = new THREE.Color("#b99f6d");
  const grass = new THREE.Color("#347f55");
  const meadow = new THREE.Color("#6ba85e");
  const color = new THREE.Color();
  const face = (...corners: number[][]) => {
    const [x, z] = [0, 2].map((axis) => corners.reduce((sum, c) => sum + c[axis], 0) / 3);
    const q = Math.hypot(x, z) / coast(Math.atan2(z, x));
    // broad soft patches with just a little grain
    const patch = 0.5 + 0.3 * Math.sin(x * 0.9 + Math.sin(z * 0.7) * 1.8) + 0.2 * Math.sin(z * 1.4 - x * 0.5);
    color.lerpColors(grass, meadow, patch).offsetHSL(0, 0, random() * 0.025 - 0.012);
    if (q > 0.78 + random() * 0.025) color.copy(q > 0.95 ? wet : sand).offsetHSL(0, 0, random() * 0.02 - 0.01);
    for (const c of corners) {
      positions.push(...c);
      colors.push(color.r, color.g, color.b);
    }
  };
  for (let ring = 0; ring < rings; ring++) {
    for (let spoke = 0; spoke < spokes; spoke++) {
      const a = point(ring, spoke);
      const b = point(ring + 1, spoke);
      const c = point(ring + 1, spoke + 1);
      const d = point(ring, spoke + 1);
      face(a, c, b);
      if (ring > 0) face(a, d, c);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

const ROCKS = 16;

/** Everything on land rises out of the sea together. */
export function Island({ clock, materials, children }: { clock: Clock; materials: Materials; children: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const rocks = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(terrain, []);

  useLayoutEffect(() => {
    const random = seeded(11);
    const object = new THREE.Object3D();
    for (let i = 0; i < ROCKS; i++) {
      const angle = random() * Math.PI * 2;
      const radius = coast(angle) * (0.9 + random() * 0.3);
      object.position.set(Math.cos(angle) * radius, -0.05, Math.sin(angle) * radius);
      object.rotation.set(random() * 3, random() * 3, random() * 3);
      object.scale.setScalar(0.12 + random() * 0.3);
      object.updateMatrix();
      rocks.current!.setMatrixAt(i, object.matrix);
    }
    rocks.current!.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame(() => {
    if (!group.current) return;
    const rise = smooth(range(clock.s, 0.36, 0.92));
    group.current.visible = rise > 0;
    group.current.position.y = (1 - rise) * -2.8;
  });

  return (
    <group ref={group}>
      <mesh geometry={geometry} material={materials.ground} />
      <instancedMesh ref={rocks} args={[undefined, materials.rock, ROCKS]}>
        <dodecahedronGeometry args={[1, 0]} />
      </instancedMesh>
      {children}
    </group>
  );
}
