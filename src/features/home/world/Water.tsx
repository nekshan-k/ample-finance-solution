import { useMemo } from "react";
import * as THREE from "three";
import type { Atmosphere } from "./atmosphere";

const vertex = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

/* A cheap sea: wave normals reflect the sky colours; rings spread where the coin
   lands; foam and shallows follow the island's coast. */
const fragment = /* glsl */ `
uniform vec3 uTop, uHorizon, uDeep, uSunColor, uSunDir;
uniform float uTime, uStorm, uFlash, uRipple, uLand, uNight;
uniform vec3 uWake[8];
varying vec3 vWorld;

vec2 wave(vec2 p, vec2 dir, float freq, float speed, float amp) {
  return dir * freq * amp * cos(dot(p, dir) * freq + uTime * speed);
}

void main() {
  vec2 p = vWorld.xz;
  float dist = length(cameraPosition.xz - p);
  float r = length(p);

  vec2 g = wave(p, vec2(0.8, 0.6), 0.9, 1.1, 0.028) + wave(p, vec2(-0.55, 0.83), 1.7, 1.5, 0.014)
         + wave(p, vec2(0.2, 0.98), 3.1, 2.1, 0.007) + wave(p, vec2(-0.96, -0.28), 5.3, 2.8, 0.004);
  g *= (1.0 + uStorm * 2.6) * (1.0 - smoothstep(25.0, 140.0, dist) * 0.85);

  // rings from the falling coin
  float rings = 0.0;
  if (uRipple > 0.0 && uRipple < 1.0) {
    for (int k = 0; k < 3; k++) {
      float front = uRipple * 13.0 - float(k) * 1.4;
      if (front > 0.0) rings += exp(-pow((r - front) * 2.6, 2.0));
    }
    rings *= 1.0 - uRipple;
    g += normalize(p + 0.0001) * rings * 0.55;
  }

  // ripples left by the liquid cursor
  float wake = 0.0;
  for (int i = 0; i < 8; i++) {
    float age = uTime - uWake[i].z;
    if (age <= 0.0 || age >= 2.4) continue;
    vec2 from = p - uWake[i].xy;
    float ring = exp(-pow((length(from) - age * 2.6) * 3.2, 2.0)) * (1.0 - age / 2.4);
    g += normalize(from + 0.0001) * ring * 0.55;
    wake += ring;
  }

  vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
  vec3 v = normalize(cameraPosition - vWorld);
  vec3 refl = reflect(-v, n);
  refl.y = abs(refl.y);
  float fresnel = 0.03 + 0.97 * pow(1.0 - max(dot(n, v), 0.0), 4.0);
  vec3 sky = mix(uHorizon, uTop, pow(refl.y, 0.42));
  vec3 col = mix(uDeep, sky, clamp(fresnel + 0.06, 0.0, 1.0));
  col += uSunColor * (pow(max(dot(refl, uSunDir), 0.0), 320.0) * 2.0 + pow(max(dot(refl, uSunDir), 0.0), 40.0) * 0.16) * (1.0 - uStorm * 0.6);
  col += uSunColor * (rings * 0.35 + wake * 0.22);

  if (uLand > 0.0) {
    float a = atan(p.y, p.x);
    float shore = 6.0 * (1.0 + 0.1 * sin(3.0 * a + 0.6) + 0.06 * sin(5.0 * a + 2.0));
    float q = r / shore;
    col = mix(col, vec3(0.03, 0.22, 0.2) * (1.0 - uNight * 0.7), uLand * (1.0 - smoothstep(0.95, 1.5, q)) * 0.75);
    float foam = smoothstep(0.9, 0.97, q) * (1.0 - smoothstep(0.97, 1.14, q));
    foam *= 0.55 + 0.45 * sin(r * 9.0 - uTime * 2.2 + a * 3.0);
    col = mix(col, vec3(0.62, 0.78, 0.74) * (1.0 - uNight * 0.55), foam * uLand * 0.7);
  }

  col = mix(col, uHorizon, smoothstep(45.0, 320.0, dist));
  col += vec3(0.1, 0.15, 0.2) * uFlash;
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

export function Water({ atmosphere }: { atmosphere: Atmosphere }) {
  const material = useMemo(() => new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms: atmosphere }), [atmosphere]);
  return (
    <mesh material={material} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[800, 800]} />
    </mesh>
  );
}
