import * as THREE from "three";
import { SKY_SUN_U } from "./assets";

/* One look per beat: dawn, day, golden hour, storm at night, evening. */
const LOOKS = [
  { sky: 0, azimuth: -0.34, elevation: 0.19, sun: "#ffc590", power: 2, env: 0.8, tint: "#ffffff", deep: "#0a2c34", night: 0, storm: 0, exposure: 1 },
  { sky: 1, azimuth: -2.2, elevation: 0.72, sun: "#fff2da", power: 4.2, env: 1.3, tint: "#ffffff", deep: "#0c5563", night: 0, storm: 0, exposure: 1.22 },
  { sky: 2, azimuth: -1.9, elevation: 0.42, sun: "#ffc580", power: 4.4, env: 1.3, tint: "#fff1df", deep: "#10444a", night: 0, storm: 0, exposure: 1.22 },
  { sky: 3, azimuth: 2.2, elevation: 0.75, sun: "#93b4e8", power: 1, env: 0.34, tint: "#31435f", deep: "#031019", night: 1, storm: 1, exposure: 1 },
  { sky: 2, azimuth: -0.8, elevation: 0.24, sun: "#ffc98c", power: 3.4, env: 1.15, tint: "#ffe9d6", deep: "#0b3039", night: 0.35, storm: 0, exposure: 1.15 },
] as const;

const looks = LOOKS.map((l) => ({
  ...l,
  sun: new THREE.Color(l.sun),
  tint: new THREE.Color(l.tint),
  deep: new THREE.Color(l.deep),
  dir: new THREE.Vector3(Math.sin(l.azimuth) * Math.cos(l.elevation), Math.sin(l.elevation), -Math.cos(l.azimuth) * Math.cos(l.elevation)),
  /** turns the photograph so that its sun sits where the light comes from */
  offset: SKY_SUN_U[l.sky] - 0.5 - l.azimuth / (Math.PI * 2),
}));

/** Uniforms shared by the sky, sea, plants and shield, plus the light levels. */
export function createAtmosphere() {
  return {
    uSkyA: { value: null as THREE.Texture | null },
    uSkyB: { value: null as THREE.Texture | null },
    uSea: { value: null as THREE.Texture | null },
    uMix: { value: 0 },
    uOffA: { value: 0 },
    uOffB: { value: 0 },
    uTint: { value: new THREE.Color(1, 1, 1) },
    uDeep: { value: new THREE.Color() },
    uSunColor: { value: new THREE.Color() },
    uSunDir: { value: new THREE.Vector3(0, 0.2, -1) },
    uTime: { value: 0 },
    uNight: { value: 0 },
    uStorm: { value: 0 },
    uFlash: { value: 0 },
    uRipple: { value: 0 },
    uLand: { value: 0 },
    /** where the mouse has touched the water: x, z, and when */
    uWake: { value: Array.from({ length: 8 }, () => new THREE.Vector3(0, 0, -100)) },
    skies: [] as (THREE.Texture | null)[],
    sunPower: 2,
    envPower: 0.8,
    exposure: 1,
    /** which sky lights the surfaces right now */
    lightSky: 0,
    lightOffset: 0,
  };
}

export type Atmosphere = ReturnType<typeof createAtmosphere>;

export function blendAtmosphere(a: Atmosphere, stage: number) {
  const i = Math.min(looks.length - 2, Math.floor(stage));
  const f = stage - i;
  const from = looks[i];
  const to = looks[i + 1];
  const mix = THREE.MathUtils.lerp;
  a.uSkyA.value = a.skies[from.sky] ?? a.skies[0] ?? null;
  a.uSkyB.value = a.skies[to.sky] ?? a.skies[0] ?? null;
  a.uMix.value = f;
  a.uOffA.value = from.offset;
  a.uOffB.value = to.offset;
  a.uTint.value.lerpColors(from.tint, to.tint, f);
  a.uDeep.value.lerpColors(from.deep, to.deep, f);
  a.uSunColor.value.lerpColors(from.sun, to.sun, f);
  a.uSunDir.value.lerpVectors(from.dir, to.dir, f).normalize();
  a.uNight.value = mix(from.night, to.night, f);
  a.uStorm.value = mix(from.storm, to.storm, f);
  a.sunPower = mix(from.power, to.power, f);
  a.envPower = mix(from.env, to.env, f);
  a.exposure = mix(from.exposure, to.exposure, f);
  const near = f < 0.5 ? from : to;
  a.lightSky = near.sky;
  a.lightOffset = near.offset;
}

/** Looks up the two photographed skies in a given direction and blends them. */
export const SKY_GLSL = /* glsl */ `
uniform sampler2D uSkyA, uSkyB;
uniform float uMix, uOffA, uOffB;
uniform vec3 uTint;
vec3 skyAt(vec3 d) {
  float u = atan(d.x, -d.z) / 6.2831853 + 0.5;
  float v = 1.0 - acos(clamp(d.y, -1.0, 1.0)) / 3.14159265;
  return mix(texture2D(uSkyA, vec2(u + uOffA, v)).rgb, texture2D(uSkyB, vec2(u + uOffB, v)).rgb, uMix) * uTint;
}`;

export const NOISE = /* glsl */ `
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}`;
