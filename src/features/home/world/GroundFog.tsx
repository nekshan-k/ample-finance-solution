import { useMemo } from "react";
import * as THREE from "three";
import type { Atmosphere } from "./atmosphere";

const vert = /* glsl */ `
varying vec2 vUv;
varying float vDist;
void main() {
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

const frag = /* glsl */ `
uniform float uTime;
uniform float uStage;
uniform vec3 uGold;
uniform vec3 uFog;
varying vec2 vUv;
varying float vDist;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x),
             mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  v += noise(p) * 0.5;
  v += noise(p * 2.1) * 0.25;
  v += noise(p * 4.3) * 0.125;
  return v;
}

void main() {
  vec2 uv = vUv * vec2(24.0, 18.0);
  float t = uTime * 0.02;

  // animated fog density
  float density = fbm(uv + vec2(t, t * 0.6));
  density *= fbm(uv * 0.7 - vec2(t * 0.3, t * 0.5));
  density = smoothstep(0.04, 0.16, density);

  // fade at edges
  float edgeX = smoothstep(0.0, 0.15, vUv.x) * smoothstep(1.0, 0.85, vUv.x);
  float edgeY = smoothstep(0.0, 0.15, vUv.y) * smoothstep(1.0, 0.85, vUv.y);
  density *= edgeX * edgeY;

  // distance fade
  float fog = smoothstep(80.0, 10.0, vDist);
  density *= fog;

  // color: subtle blue-grey fog with gold tint near ground paths
  vec3 fogColor = mix(vec3(0.03, 0.05, 0.1), uFog * 1.3 + vec3(0.02, 0.03, 0.06), 0.5);

  // golden tint during warmer scenes
  float warm = smoothstep(3.0, 4.5, uStage) * 0.3;
  fogColor += uGold * warm * 0.1;

  // sunrise scene
  float sunrise = smoothstep(4.5, 5.0, uStage);
  fogColor += uGold * sunrise * 0.08;

  float alpha = density * 0.42;
  gl_FragColor = vec4(fogColor, alpha);
  #include <colorspace_fragment>
}`;

export function GroundFog({ atmosphere }: { atmosphere: Atmosphere }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        uniforms: atmosphere as never,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [atmosphere],
  );

  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 1.2, -20]} material={material}>
      <planeGeometry args={[240, 180]} />
    </mesh>
  );
}
