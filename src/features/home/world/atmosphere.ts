import * as THREE from "three";

/* One look per beat: dawn, morning, golden hour, storm at night, sunrise. */
const LOOKS = [
  { top: "#06222a", horizon: "#d99563", deep: "#041b20", sun: "#ffd39a", dir: [-0.25, 0.07, -1], light: 1.7, sky: 0.8, night: 0.15, storm: 0 },
  { top: "#2b7482", horizon: "#cfe6da", deep: "#0a454e", sun: "#fff1d2", dir: [-0.55, 0.42, -0.75], light: 2.3, sky: 1.15, night: 0, storm: 0 },
  { top: "#2a6468", horizon: "#efc583", deep: "#0a3b3a", sun: "#ffd386", dir: [-0.75, 0.2, -0.65], light: 2.6, sky: 1, night: 0, storm: 0 },
  { top: "#02080f", horizon: "#123340", deep: "#020d12", sun: "#8db4d4", dir: [0.45, 0.55, -0.7], light: 0.55, sky: 0.45, night: 1, storm: 1 },
  { top: "#1f4f66", horizon: "#f7b477", deep: "#082c36", sun: "#ffdca2", dir: [0.05, 0.09, -1], light: 2.2, sky: 1, night: 0.12, storm: 0 },
] as const;

const looks = LOOKS.map((l) => ({
  ...l,
  top: new THREE.Color(l.top),
  horizon: new THREE.Color(l.horizon),
  deep: new THREE.Color(l.deep),
  sun: new THREE.Color(l.sun),
  dir: new THREE.Vector3(...l.dir).normalize(),
}));

/** Uniforms shared by the sky, water and shelter shaders, plus the light levels. */
export function createAtmosphere() {
  return {
    uTop: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color() },
    uDeep: { value: new THREE.Color() },
    uSunColor: { value: new THREE.Color() },
    uSunDir: { value: new THREE.Vector3(0, 0.1, -1) },
    uTime: { value: 0 },
    uNight: { value: 0 },
    uStorm: { value: 0 },
    uFlash: { value: 0 },
    uRipple: { value: 0 },
    uLand: { value: 0 },
    uLight: { value: 1 },
    uSkylight: { value: 1 },
    /** where the mouse has touched the water: x, z, and when */
    uWake: { value: Array.from({ length: 8 }, () => new THREE.Vector3(0, 0, -100)) },
  };
}

export type Atmosphere = ReturnType<typeof createAtmosphere>;

export function blendAtmosphere(a: Atmosphere, stage: number) {
  const i = Math.min(looks.length - 2, Math.floor(stage));
  const f = stage - i;
  const from = looks[i];
  const to = looks[i + 1];
  const mix = THREE.MathUtils.lerp;
  a.uTop.value.lerpColors(from.top, to.top, f);
  a.uHorizon.value.lerpColors(from.horizon, to.horizon, f);
  a.uDeep.value.lerpColors(from.deep, to.deep, f);
  a.uSunColor.value.lerpColors(from.sun, to.sun, f);
  a.uSunDir.value.lerpVectors(from.dir, to.dir, f).normalize();
  a.uNight.value = mix(from.night, to.night, f);
  a.uStorm.value = mix(from.storm, to.storm, f);
  a.uLight.value = mix(from.light, to.light, f);
  a.uSkylight.value = mix(from.sky, to.sky, f);
}

export const NOISE = /* glsl */ `
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1) * 0.3 + noise(p * 4.3) * 0.15; }
`;
