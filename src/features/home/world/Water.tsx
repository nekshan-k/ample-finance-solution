import { useMemo } from "react";
import * as THREE from "three";
import { SKY_GLSL, type Atmosphere } from "./atmosphere";

const vertex = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

/* The sea mirrors the photographed sky through a moving wave map. It turns clear over the
   island's shallows, breaks into foam on the shore, and rings where it is touched. */
const fragment = /* glsl */ `
${SKY_GLSL}
uniform sampler2D uSea;
uniform vec3 uDeep, uSunColor, uSunDir;
uniform float uTime, uStorm, uFlash, uRipple, uLand, uNight;
uniform vec3 uWake[8];
varying vec3 vWorld;

vec2 slope(vec2 p, float scale, vec2 flow) {
  return texture2D(uSea, p * scale + flow * uTime).xy * 2.0 - 1.0;
}

void main() {
  vec2 p = vWorld.xz;
  vec3 toEye = cameraPosition - vWorld;
  float dist = length(toEye);
  vec3 v = toEye / dist;
  float r = length(p);

  float rough = (0.2 + uStorm * 0.75) * (1.0 - smoothstep(30.0, 220.0, dist) * 0.8);
  vec2 g = (slope(p, 0.031, vec2(0.007, 0.005)) + slope(p, 0.082, vec2(-0.011, 0.013)) * 0.7 + slope(p, 0.23, vec2(0.018, -0.014)) * 0.3) * rough;

  float rings = 0.0;
  if (uRipple > 0.0 && uRipple < 1.0) {
    for (int k = 0; k < 3; k++) {
      float front = uRipple * 13.0 - float(k) * 1.4;
      if (front > 0.0) rings += exp(-pow((r - front) * 2.6, 2.0));
    }
    rings *= 1.0 - uRipple;
    g += normalize(p + 0.0001) * rings * 0.5;
  }
  for (int i = 0; i < 8; i++) {
    float age = uTime - uWake[i].z;
    if (age <= 0.0 || age >= 2.4) continue;
    vec2 from = p - uWake[i].xy;
    float ring = exp(-pow((length(from) - age * 2.6) * 3.2, 2.0)) * (1.0 - age / 2.4);
    g += normalize(from + 0.0001) * ring * 0.45;
  }

  vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
  vec3 refl = reflect(-v, n);
  refl.y = abs(refl.y) + 0.012;
  refl = normalize(refl);
  float fresnel = 0.025 + 0.975 * pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 5.0);
  vec3 body = uDeep * (0.75 + 0.25 * clamp(dot(n, v), 0.0, 1.0));
  vec3 col = mix(body, skyAt(refl), clamp(fresnel * 1.15, 0.0, 1.0));
  float glint = max(dot(refl, uSunDir), 0.0);
  col += uSunColor * (pow(glint, 500.0) * 3.0 + pow(glint, 70.0) * 0.22) * (1.0 - uStorm * 0.7);
  col += uSunColor * rings * 0.2;

  float alpha = 1.0;
  if (uLand > 0.0) {
    float a = atan(p.y, p.x);
    float q = r / (6.0 * (1.0 + 0.1 * sin(3.0 * a + 0.6) + 0.06 * sin(5.0 * a + 2.0)));
    float shallow = (1.0 - smoothstep(0.95, 1.55, q)) * uLand;
    col = mix(col, vec3(0.03, 0.27, 0.24) * (1.0 - uNight * 0.8), shallow * (1.0 - fresnel) * 0.7);
    alpha = mix(1.0, 0.42 + fresnel * 0.5, (1.0 - smoothstep(0.9, 1.3, q)) * uLand);
    // lace of foam that runs up the sand and drains back
    float lace = texture2D(uSea, p * 0.34 + vec2(uTime * 0.02, -uTime * 0.015)).x * texture2D(uSea, p * 0.19 - uTime * 0.018).y;
    float reach = 0.945 + 0.018 * sin(uTime * 1.1 + a * 5.0);
    float edge = exp(-pow((q - reach) * 38.0, 2.0)) + exp(-pow((q - reach - 0.07) * 24.0, 2.0)) * 0.45;
    float foam = clamp(edge * smoothstep(0.16, 0.34, lace) * 1.5, 0.0, 1.0) * uLand;
    col = mix(col, vec3(0.86, 0.9, 0.9) * (1.0 - uNight * 0.6), foam);
    alpha = max(alpha, foam);
  }

  vec3 flat_ = normalize(vec3(-v.x, 0.006, -v.z));
  col = mix(col, skyAt(flat_), smoothstep(60.0, 340.0, dist));
  col += vec3(0.08, 0.12, 0.18) * uFlash;
  gl_FragColor = vec4(col, alpha);
  #include <colorspace_fragment>
}`;

export function Water({ atmosphere }: { atmosphere: Atmosphere }) {
  const material = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms: atmosphere as never, transparent: true }),
    [atmosphere],
  );
  return (
    <mesh material={material} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[800, 800]} />
    </mesh>
  );
}
