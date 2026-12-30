import { useMemo } from "react";
import * as THREE from "three";
import type { Atmosphere } from "./atmosphere";

const vertex = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  gl_Position = (projectionMatrix * modelViewMatrix * vec4(position, 1.0)).xyww;
}`;

const fragment = /* glsl */ `
uniform float uTime;
uniform float uStage;
uniform vec3 uGold;
varying vec3 vDir;

float hash3(vec3 p) {
  p = fract(p * vec3(443.897, 441.423, 437.195));
  p += dot(p, p.yzx + 19.19);
  return fract((p.x + p.y) * p.z);
}
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), f.x), f.y);
}

void main() {
  vec3 d = normalize(vDir);
  float y = d.y * 0.5 + 0.5;

  // base gradient: midnight navy
  vec3 top     = vec3(0.015, 0.04, 0.08);
  vec3 mid     = vec3(0.027, 0.06, 0.12);
  vec3 horizon = vec3(0.04, 0.078, 0.15);
  vec3 sky = mix(horizon, mix(mid, top, smoothstep(0.3, 0.8, y)), smoothstep(0.0, 0.3, y));

  // scene 6 sunrise warmth — golden horizon glow
  float sunrise = smoothstep(4.0, 5.0, uStage);
  vec3 warmHorizon = mix(vec3(0.06, 0.04, 0.02), uGold * 0.15, smoothstep(0.0, 0.15, d.y));
  sky += warmHorizon * (1.0 - smoothstep(0.0, 0.25, d.y)) * sunrise;

  // stars — fade during sunrise
  vec3 starGrid = d * 320.0;
  float star = hash3(floor(starGrid));
  float brightness = smoothstep(0.995, 0.999, star);
  float twinkle = sin(uTime * 1.4 + star * 628.0) * 0.3 + 0.7;
  sky += brightness * twinkle * vec3(0.75, 0.8, 1.0) * step(0.08, d.y) * (1.0 - sunrise * 0.6);

  // slow-moving cloud wisps
  vec2 cloudUv = d.xz / max(d.y, 0.08) * 0.4 + uTime * vec2(0.003, 0.001);
  float cloud = noise(cloudUv * 3.0) * noise(cloudUv * 6.0 + 1.3);
  cloud = smoothstep(0.12, 0.28, cloud) * 0.08 * smoothstep(0.02, 0.2, d.y) * (1.0 - smoothstep(0.5, 0.8, d.y));
  sky += vec3(0.06, 0.08, 0.14) * cloud;

  // warm city-light glow from below
  float glow = max(0.0, 1.0 - d.y * 3.5);
  sky += glow * glow * uGold * (0.07 + sunrise * 0.06);

  // let the CSS background photos show through
  float alpha = 0.35 + cloud * 2.0 + sunrise * 0.15;
  gl_FragColor = vec4(sky, alpha);
  #include <colorspace_fragment>
}`;

export function Sky({ atmosphere }: { atmosphere: Atmosphere }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        uniforms: atmosphere as never,
        side: THREE.BackSide,
        depthWrite: false,
        transparent: true,
      }),
    [atmosphere],
  );
  return (
    <mesh material={material} frustumCulled={false} renderOrder={-1}>
      <sphereGeometry args={[500, 48, 24]} />
    </mesh>
  );
}
