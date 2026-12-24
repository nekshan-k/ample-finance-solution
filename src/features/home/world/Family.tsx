import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { groundAt, overshoot, range, type Clock } from "./clock";
import type { Materials } from "./materials";

const PEOPLE = [
  { x: -1.35, z: 2.3, size: 1, coat: "teal" },
  { x: -0.85, z: 2.55, size: 0.92, coat: "gold" },
  { x: -1.1, z: 2.9, size: 0.58, coat: "cream" },
  { x: -0.5, z: 2.95, size: 0.52, coat: "teal" },
] as const;

/** Insurance: the people being protected, and a lamp that stays lit through the storm. */
export function Family({ clock, materials }: { clock: Clock; materials: Materials }) {
  const people = useRef<(THREE.Group | null)[]>([]);
  const lamp = useRef<THREE.Group>(null);

  useFrame(() => {
    people.current.forEach((person, i) => {
      if (!person) return;
      const k = range(clock.s, 2.02 + i * 0.09, 2.3 + i * 0.09);
      person.visible = k > 0;
      person.scale.setScalar(Math.max(0.001, overshoot(k) * PEOPLE[i].size));
      person.position.y = groundAt(PEOPLE[i].x, PEOPLE[i].z) + Math.abs(Math.sin(clock.t * 2 + i)) * 0.02;
    });
    lamp.current?.scale.setScalar(Math.max(0.001, overshoot(range(clock.s, 1.95, 2.25))));
  });

  return (
    <>
      {PEOPLE.map((p, i) => (
        <group key={i} ref={(el) => void (people.current[i] = el)} position={[p.x, 0, p.z]}>
          <mesh material={materials[p.coat]} position-y={0.36}>
            <capsuleGeometry args={[0.16, 0.34, 4, 10]} />
          </mesh>
          <mesh material={materials.skin} position-y={0.8}>
            <icosahedronGeometry args={[0.15, 1]} />
          </mesh>
        </group>
      ))}
      <group ref={lamp} position={[-0.2, groundAt(-0.2, 2.6), 2.6]}>
        <mesh material={materials.deepTeal} position-y={0.6}>
          <cylinderGeometry args={[0.035, 0.05, 1.2, 6]} />
        </mesh>
        <mesh material={materials.glow} position-y={1.28}>
          <icosahedronGeometry args={[0.13, 1]} />
        </mesh>
      </group>
    </>
  );
}
