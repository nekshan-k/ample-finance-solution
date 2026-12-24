import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { groundAt, overshoot, range, type Clock } from "./clock";
import type { Materials } from "./materials";

const X = -1.9;
const Z = 0.1;

/** Loans: walls rise, the roof drops into place, then the lights come on. */
export function House({ clock, materials }: { clock: Clock; materials: Materials }) {
  const walls = useRef<THREE.Group>(null);
  const roof = useRef<THREE.Group>(null);
  const chimney = useRef<THREE.Group>(null);
  const openings = useRef<THREE.Group>(null);

  const gable = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.3, 0);
    shape.lineTo(0, 1);
    shape.lineTo(1.3, 0);
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: 1.85, bevelEnabled: false });
    geometry.translate(0, 0, -0.925);
    return geometry;
  }, []);

  useFrame(() => {
    const build = range(clock.s, 0.62, 1.05);
    walls.current?.scale.setY(Math.max(0.001, overshoot(range(build, 0, 0.45))));
    if (walls.current) walls.current.visible = build > 0;
    if (roof.current) {
      const drop = range(build, 0.35, 0.78);
      roof.current.visible = drop > 0;
      roof.current.position.y = 1.3 + (1 - overshoot(drop)) * 3.4;
    }
    chimney.current?.scale.setScalar(Math.max(0.001, overshoot(range(build, 0.7, 0.9))));
    openings.current?.scale.setScalar(Math.max(0.001, overshoot(range(build, 0.72, 1))));
  });

  return (
    <group position={[X, groundAt(X, Z) - 0.08, Z]} rotation-y={0.45} scale={1.38}>
      <group ref={walls}>
        <mesh material={materials.cream} position-y={0.65}>
          <boxGeometry args={[2.2, 1.3, 1.6]} />
        </mesh>
      </group>
      <group ref={roof}>
        <mesh geometry={gable} material={materials.teal} />
        <mesh material={materials.gold} position-y={1}>
          <boxGeometry args={[0.1, 0.08, 1.95]} />
        </mesh>
      </group>
      <group ref={chimney} position={[0.65, 1.75, -0.3]}>
        <mesh material={materials.deepTeal}>
          <boxGeometry args={[0.28, 0.75, 0.28]} />
        </mesh>
      </group>
      <group ref={openings} position={[0, 0.6, 0.81]}>
        <mesh material={materials.gold} position={[-0.55, -0.2, 0]}>
          <boxGeometry args={[0.46, 0.8, 0.05]} />
        </mesh>
        {[0.15, 0.7].map((x) => (
          <mesh key={x} material={materials.glow} position={[x, 0.05, 0]}>
            <boxGeometry args={[0.36, 0.36, 0.05]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
