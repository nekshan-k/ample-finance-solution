import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { Atmosphere } from "./atmosphere";
import type { Clock } from "./clock";
import { useFrame } from "@react-three/fiber";
import { range, smooth } from "./clock";

/* main golden artery connecting all scenes */
const mainPoints = [
  [0, 0.08, 10],
  [-2, 0.08, 4],
  [1, 0.08, -2],
  [-1, 0.08, -10],
  [2, 0.08, -18],
  [0, 0.08, -24],
  [-2, 0.08, -32],
  [1, 0.08, -40],
  [0, 0.08, -48],
  [0, 0.08, -54],
].map(([x, y, z]) => new THREE.Vector3(x, y, z));

/* branch paths to building clusters */
const branches = [
  // to left skyscrapers
  [[-2, 0.08, 4], [-8, 0.08, 2], [-14, 0.08, 1]],
  // to right skyscrapers
  [[1, 0.08, -2], [6, 0.08, -1], [12, 0.08, 0]],
  // to residential left
  [[2, 0.08, -18], [-4, 0.08, -22], [-8, 0.08, -24]],
  // to residential right
  [[0, 0.08, -24], [5, 0.08, -26], [10, 0.08, -27]],
  // to financial district left
  [[-2, 0.08, -32], [-8, 0.08, -36], [-12, 0.08, -38]],
  // to financial district right
  [[1, 0.08, -40], [6, 0.08, -42], [10, 0.08, -44]],
  // to insurance home
  [[0, 0.08, -48], [-5, 0.08, -50], [-8, 0.08, -52]],
].map((pts) => pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));

const vert = /* glsl */ `
varying vec2 vUv;
varying float vDist;
void main() {
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

const mainFrag = /* glsl */ `
uniform float uTime;
uniform float uStage;
uniform vec3 uGold;
uniform vec3 uFog;
varying vec2 vUv;
varying float vDist;

void main() {
  // flowing energy
  float flow = fract(vUv.x * 6.0 - uTime * 0.22);
  float glow = smoothstep(0.0, 0.2, flow) * smoothstep(1.0, 0.8, flow);

  // pulse bursts traveling along the path
  float pulse = smoothstep(0.0, 0.05, fract(vUv.x * 2.0 - uTime * 0.35));
  pulse *= smoothstep(0.1, 0.05, fract(vUv.x * 2.0 - uTime * 0.35));
  pulse *= 2.0;

  // edge glow: brighter at edges of tube
  float edge = abs(vUv.y - 0.5) * 2.0;
  float edgeGlow = smoothstep(0.3, 0.9, edge) * 0.5;

  vec3 color = uGold * (0.5 + glow * 1.8 + pulse * 0.6);
  color += vec3(1.0, 0.9, 0.7) * edgeGlow * 0.2;
  float alpha = 0.55 + glow * 0.45 + pulse * 0.3;

  // progressive reveal based on stage
  float reveal = smoothstep(0.0, 1.0, uStage * 0.2 - vUv.x + 1.0);
  alpha *= reveal;

  // fog
  float fog = smoothstep(16.0, 100.0, vDist);
  color = mix(color, uFog, fog);
  alpha *= 1.0 - fog;

  gl_FragColor = vec4(color, alpha);
  #include <colorspace_fragment>
}`;

const branchFrag = /* glsl */ `
uniform float uTime;
uniform float uStage;
uniform vec3 uGold;
uniform vec3 uFog;
varying vec2 vUv;
varying float vDist;

void main() {
  float flow = fract(vUv.x * 3.0 - uTime * 0.15);
  float glow = smoothstep(0.0, 0.3, flow) * smoothstep(1.0, 0.7, flow);
  vec3 color = uGold * (0.3 + glow * 0.9);
  float alpha = 0.3 + glow * 0.3;

  float fog = smoothstep(16.0, 90.0, vDist);
  color = mix(color, uFog, fog);
  alpha *= 1.0 - fog;

  gl_FragColor = vec4(color, alpha * 0.6);
  #include <colorspace_fragment>
}`;

export function Pathway({ clock, atmosphere }: { clock: Clock; atmosphere: Atmosphere }) {
  const ref = useRef<THREE.Group>(null);

  const { mainGeo, mainMat, branchGeos, branchMat } = useMemo(() => {
    const mainCurve = new THREE.CatmullRomCurve3(mainPoints);
    const mGeo = new THREE.TubeGeometry(mainCurve, 240, 0.08, 8, false);
    const mMat = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: mainFrag,
      uniforms: atmosphere as never,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });

    const bGeos = branches.map((pts) => {
      const curve = new THREE.CatmullRomCurve3(pts);
      return new THREE.TubeGeometry(curve, 60, 0.04, 6, false);
    });
    const bMat = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: branchFrag,
      uniforms: atmosphere as never,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });

    return { mainGeo: mGeo, mainMat: mMat, branchGeos: bGeos, branchMat: bMat };
  }, [atmosphere]);

  useFrame(() => {
    if (ref.current) ref.current.visible = clock.s > 0.08;
  });

  return (
    <group ref={ref}>
      <mesh geometry={mainGeo} material={mainMat} />
      {branchGeos.map((geo, i) => (
        <mesh key={i} geometry={geo} material={branchMat} />
      ))}
    </group>
  );
}
