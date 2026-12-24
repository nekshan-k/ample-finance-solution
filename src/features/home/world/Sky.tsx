import { useMemo } from "react";
import * as THREE from "three";
import { SKY_GLSL, type Atmosphere } from "./atmosphere";

const vertex = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  gl_Position = (projectionMatrix * modelViewMatrix * vec4(position, 1.0)).xyww;
}`;

const fragment = /* glsl */ `
${SKY_GLSL}
uniform float uFlash;
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  d.y = max(d.y, 0.004);
  gl_FragColor = vec4(skyAt(normalize(d)) + vec3(0.12, 0.16, 0.24) * uFlash, 1.0);
  #include <colorspace_fragment>
}`;

export function Sky({ atmosphere }: { atmosphere: Atmosphere }) {
  const material = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms: atmosphere as never, side: THREE.BackSide, depthWrite: false }),
    [atmosphere],
  );
  return (
    <mesh material={material} frustumCulled={false} renderOrder={-1}>
      <sphereGeometry args={[400, 48, 24]} />
    </mesh>
  );
}
