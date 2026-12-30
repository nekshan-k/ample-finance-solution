import * as THREE from "three";

/** Shared uniforms for the midnight-navy + champagne-gold world. */
export function createAtmosphere() {
  return {
    uTime: { value: 0 },
    uStage: { value: 0 },
    uGold: { value: new THREE.Color("#D6B77B") },
    uFog: { value: new THREE.Color("#071426") },
  };
}

export type Atmosphere = ReturnType<typeof createAtmosphere>;

export const NOISE_GLSL = /* glsl */ `
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}`;
