import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { groundAt, range, smooth, type Clock } from "./clock";

const X = -0.55;
const Z = 3.05;
const HEIGHT = 1.75;

/** Insurance: the people being protected, silhouetted by the lamp. Cut from a photograph. */
export function Family({ clock, map }: { clock: Clock; map: THREE.Texture }) {
  const figure = useRef<THREE.Mesh>(null);
  const image = map.image as { width: number; height: number };

  useFrame(({ camera }) => {
    const mesh = figure.current;
    if (!mesh) return;
    const k = smooth(range(clock.s, 2.04, 2.4));
    mesh.visible = k > 0;
    (mesh.material as THREE.MeshBasicMaterial).opacity = k;
    mesh.position.y = groundAt(X, Z) + HEIGHT / 2 - 0.03;
    mesh.rotation.y = Math.atan2(camera.position.x - X, camera.position.z - Z);
  });

  return (
    <mesh ref={figure} position={[X, 0, Z]}>
      <planeGeometry args={[(HEIGHT * image.width) / image.height, HEIGHT]} />
      <meshBasicMaterial map={map} transparent alphaTest={0.02} />
    </mesh>
  );
}
