import { useMemo } from "react";
import * as THREE from "three";
import { NOISE, type Atmosphere } from "./atmosphere";

const vertex = /* glsl */ `
varying vec3 vDir;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vDir = world.xyz - cameraPosition;
  gl_Position = (projectionMatrix * viewMatrix * world).xyww;
}`;

const fragment = /* glsl */ `
uniform vec3 uTop, uHorizon, uSunColor, uSunDir;
uniform float uTime, uNight, uStorm, uFlash;
varying vec3 vDir;
${NOISE}
void main() {
  vec3 d = normalize(vDir);
  float h = max(d.y, 0.0);
  vec3 col = mix(uHorizon, uTop, pow(h, 0.42));

  float sun = max(dot(d, uSunDir), 0.0);
  col += uSunColor * (pow(sun, 60.0) * 0.2 + pow(sun, 6.0) * 0.09) * (1.0 - uStorm * 0.7);
  col = mix(col, vec3(1.0, 0.9, 0.74), smoothstep(0.35, 0.75, pow(sun, 1400.0)) * (1.0 - uStorm * 0.75));

  // drifting clouds that thicken in the storm
  vec2 uv = d.xz / (h + 0.16);
  float c = fbm(uv * 1.1 + vec2(uTime * 0.014, 0.0));
  float cover = smoothstep(0.54 - uStorm * 0.26, 0.86, c) * smoothstep(0.015, 0.16, h);
  vec3 cloud = mix(uHorizon * 1.15 + uSunColor * 0.12, uTop * 0.55 + uHorizon * 0.25, uStorm);
  col = mix(col, cloud, cover * 0.6);

  // stars and aurora at night
  if (uNight > 0.01) {
    vec2 sv = d.xz / (h + 0.45) * 110.0;
    float seed = hash(floor(sv));
    float star = step(0.992, seed) * max(0.0, 1.0 - length(fract(sv) - 0.5) * 2.2);
    col += star * uNight * (0.7 + 0.3 * sin(uTime * 2.0 + seed * 90.0)) * smoothstep(0.03, 0.2, h) * (1.0 - cover);
    float around = atan(d.x, -d.z);
    float band = fbm(vec2(around * 5.0 + uTime * 0.05, h * 1.5 - uTime * 0.025));
    float curtain = smoothstep(0.05, 0.16, h) * (1.0 - smoothstep(0.2, 0.55, h)) * smoothstep(0.45, 0.78, band);
    col += mix(vec3(0.02, 0.5, 0.4), vec3(0.6, 0.45, 0.14), smoothstep(0.16, 0.42, h)) * curtain * uNight * 0.75;
  }

  col += vec3(0.25, 0.34, 0.45) * uFlash;
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

export function Sky({ atmosphere }: { atmosphere: Atmosphere }) {
  const material = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms: atmosphere, side: THREE.BackSide, depthWrite: false }),
    [atmosphere],
  );
  return (
    <mesh material={material} frustumCulled={false} renderOrder={-1}>
      <sphereGeometry args={[400, 32, 16]} />
    </mesh>
  );
}
