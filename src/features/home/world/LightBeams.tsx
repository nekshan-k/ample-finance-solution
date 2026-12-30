import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Atmosphere } from "./atmosphere";
import type { Clock } from "./clock";
import { range, smooth } from "./clock";

const BEAMS = [
  // international city — tall skyscraper beams
  { x: -6, z: 2, h: 55, r: 0.6, scene: [0, 1.5], intensity: 0.8 },
  { x: 8, z: -1, h: 65, r: 0.5, scene: [0, 1.5], intensity: 1.0 },
  { x: 2, z: 5, h: 48, r: 0.45, scene: [0, 1.5], intensity: 0.6 },
  { x: -12, z: -3, h: 42, r: 0.55, scene: [0, 1.5], intensity: 0.5 },
  // residential (loans)
  { x: -4, z: -22, h: 25, r: 0.4, scene: [1.8, 3.0], intensity: 0.5 },
  { x: 6, z: -25, h: 28, r: 0.35, scene: [1.8, 3.0], intensity: 0.4 },
  // financial district
  { x: -5, z: -38, h: 50, r: 0.5, scene: [2.8, 4.2], intensity: 0.9 },
  { x: 7, z: -36, h: 60, r: 0.55, scene: [2.8, 4.2], intensity: 0.7 },
  { x: 0, z: -42, h: 45, r: 0.4, scene: [2.8, 4.2], intensity: 0.6 },
  // insurance
  { x: 0, z: -52, h: 20, r: 0.8, scene: [3.8, 5.0], intensity: 0.4 },
];

const vert = /* glsl */ `
varying vec2 vUv;
varying float vY;
void main() {
  vUv = uv;
  vY = position.y;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const frag = /* glsl */ `
uniform float uTime;
uniform vec3 uGold;
uniform float uIntensity;
varying vec2 vUv;
varying float vY;

void main() {
  // fade toward top
  float topFade = 1.0 - vUv.y;
  topFade *= topFade;

  // cone falloff from center
  float center = 1.0 - abs(vUv.x - 0.5) * 2.0;
  center = center * center * center;

  // animated shimmer
  float shimmer = 0.8 + 0.2 * sin(uTime * 0.8 + vY * 0.3);

  // scanning light
  float scan = smoothstep(0.0, 0.1, fract(vY * 0.05 - uTime * 0.15));

  float alpha = topFade * center * shimmer * scan * uIntensity * 0.14;
  vec3 color = uGold;
  gl_FragColor = vec4(color, alpha);
  #include <colorspace_fragment>
}`;

function Beam({
  x, z, h, r, scene, intensity, atmosphere, clock,
}: (typeof BEAMS)[0] & { atmosphere: Atmosphere; clock: Clock }) {
  const ref = useRef<THREE.Mesh>(null);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        uniforms: {
          ...atmosphere,
          uIntensity: { value: intensity },
        } as never,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    [atmosphere, intensity],
  );

  useFrame(() => {
    if (!ref.current) return;
    const vis = smooth(range(clock.s, scene[0], scene[0] + 0.6)) * (1 - smooth(range(clock.s, scene[1] - 0.3, scene[1])));
    ref.current.visible = vis > 0.01;
    (material.uniforms as Record<string, { value: number }>).uIntensity.value = intensity * vis;
  });

  return (
    <mesh ref={ref} position={[x, h / 2, z]} material={material}>
      <cylinderGeometry args={[r * 0.15, r, h, 8, 1, true]} />
    </mesh>
  );
}

export function LightBeams({ atmosphere, clock }: { atmosphere: Atmosphere; clock: Clock }) {
  return (
    <group>
      {BEAMS.map((b, i) => (
        <Beam key={i} {...b} atmosphere={atmosphere} clock={clock} />
      ))}
    </group>
  );
}
