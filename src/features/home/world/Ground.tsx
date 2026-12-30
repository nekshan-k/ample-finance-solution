import { useMemo } from "react";
import * as THREE from "three";
import type { Atmosphere } from "./atmosphere";

const vert = /* glsl */ `
varying vec2 vUv;
varying vec3 vWorldPos;
varying float vDist;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vec4 mv = viewMatrix * wp;
  vDist = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;

const frag = /* glsl */ `
uniform float uTime;
uniform float uStage;
uniform vec3 uGold;
uniform vec3 uFog;
varying vec2 vUv;
varying vec3 vWorldPos;
varying float vDist;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x),
             mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}

void main() {
  vec2 wp = vWorldPos.xz;

  // base dark ground
  vec3 base = vec3(0.012, 0.025, 0.05);

  // street grid: major roads every 8 units, minor every 2 units
  float majorX = 1.0 - smoothstep(0.04, 0.09, abs(fract(wp.x / 8.0) - 0.5));
  float majorZ = 1.0 - smoothstep(0.04, 0.09, abs(fract(wp.y / 8.0) - 0.5));
  float minorX = 1.0 - smoothstep(0.08, 0.14, abs(fract(wp.x / 2.0) - 0.5));
  float minorZ = 1.0 - smoothstep(0.08, 0.14, abs(fract(wp.y / 2.0) - 0.5));

  float major = max(majorX, majorZ);
  float minor = max(minorX, minorZ) * 0.25;
  float grid = max(major * 0.5, minor);

  // road surface: slightly lighter than base
  vec3 road = vec3(0.02, 0.035, 0.065);
  vec3 color = mix(base, road, grid);

  // wet reflections: fake building reflections downward
  float wetness = smoothstep(0.3, 0.6, noise(wp * 0.4)) * 0.5 + 0.3;
  // simulated reflection: gold light from above
  float reflGold = max(0.0, noise(wp * 0.15 + vec2(0.0, uTime * 0.01))) * wetness;
  color += uGold * reflGold * 0.06;

  // puddle highlights: scattered bright spots
  float puddle = smoothstep(0.68, 0.72, noise(wp * 0.8));
  color += vec3(0.015, 0.025, 0.05) * puddle;
  color += uGold * 0.08 * puddle * wetness;

  // golden pathway glow on ground
  float pathDist = abs(wp.x - sin(wp.y * 0.08) * 2.0);
  float pathGlow = smoothstep(2.0, 0.0, pathDist) * 0.1;
  color += uGold * pathGlow;

  // scene warmth: insurance scene gets warmer ground
  float warmth = smoothstep(3.5, 4.5, uStage) * (1.0 - smoothstep(5.0, 5.5, uStage));
  color += uGold * 0.02 * warmth;

  // sunrise warmth in scene 6
  float sunrise = smoothstep(4.5, 5.0, uStage);
  color += uGold * 0.03 * sunrise;

  // fog + fade to transparent at edges
  float fog = smoothstep(15.0, 90.0, vDist);
  color = mix(color, uFog, fog);

  // fade out at distance and edges so photos show through
  float edgeFade = (1.0 - smoothstep(60.0, 120.0, length(wp)));
  float alpha = (grid * 0.3 + reflGold * 0.5 + pathGlow * 2.0 + puddle * 0.6 + 0.15) * edgeFade * (1.0 - fog);
  gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.7));
  #include <colorspace_fragment>
}`;

export function Ground({ atmosphere }: { atmosphere: Atmosphere }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        uniforms: atmosphere as never,
        transparent: true,
      }),
    [atmosphere],
  );

  return (
    <mesh rotation-x={-Math.PI / 2} material={material}>
      <planeGeometry args={[240, 180]} />
    </mesh>
  );
}
