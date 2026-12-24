import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Atmosphere } from "./atmosphere";
import { groundAt, range, seeded, smooth, type Clock } from "./clock";

/** The struck face: a raised rupee, a ring of beads and the legend, as a height picture. */
function face() {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const c = canvas.getContext("2d")!;
  c.fillStyle = "#808080";
  c.fillRect(0, 0, size, size);
  c.translate(size / 2, size / 2);
  const ring = (r: number, width: number, shade: string) => {
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.lineWidth = width;
    c.strokeStyle = shade;
    c.stroke();
  };
  ring(486, 30, "#e8e8e8");
  ring(356, 8, "#c8c8c8");
  c.fillStyle = "#d8d8d8";
  for (let i = 0; i < 88; i++) {
    const a = (i / 88) * Math.PI * 2;
    c.beginPath();
    c.arc(Math.cos(a) * 455, Math.sin(a) * 455, 10, 0, Math.PI * 2);
    c.fill();
  }
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = '700 54px Georgia, "Times New Roman", serif';
  const legend = "AMPL WEALTH  •  EVERY RUPEE HAS A JOB  •  ";
  const step = (Math.PI * 2) / legend.length;
  for (let i = 0; i < legend.length; i++) {
    c.save();
    c.rotate(i * step);
    c.fillText(legend[i], 0, -403);
    c.restore();
  }
  c.font = '700 440px system-ui, "Segoe UI", Roboto, sans-serif';
  c.shadowColor = "#ffffff";
  c.shadowBlur = 14;
  c.fillStyle = "#f4f4f4";
  c.fillText("₹", 0, 22);
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  return texture;
}

/** A coin's rim, with the fine ridges of a milled edge. */
function edge(radius: number, height: number, ridges: number) {
  const geometry = new THREE.CylinderGeometry(radius, radius, height, ridges * 2, 1, true);
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    const column = i % (ridges * 2 + 1);
    if (column % 2) position.setXYZ(i, position.getX(i) * 0.982, position.getY(i), position.getZ(i) * 0.982);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function gold() {
  const bump = face();
  const base = { color: "#ffc862", metalness: 1, envMapIntensity: 1.35, emissive: "#1f1300" };
  return {
    bump,
    rim: new THREE.MeshStandardMaterial({ ...base, roughness: 0.24 }),
    edge: new THREE.MeshStandardMaterial({ ...base, roughness: 0.3, flatShading: true }),
    face: new THREE.MeshStandardMaterial({ ...base, roughness: 0.3, bumpMap: bump, bumpScale: 5, roughnessMap: bump }),
  };
}

/* Where the coin keeps watch at each beat after it resurfaces. */
const PERCH = [
  [1.8, 3.2, 0.6, 0.55],
  [1.6, 3.9, 0.5, 0.55],
  [0, 4.5, 0.2, 0.62],
  [0, 5.1, 0, 0.95],
] as const;

const STACKS = [3, 5, 8, 11, 16];
const COINS = STACKS.reduce((sum, n) => sum + n, 0);
const stackAt = (k: number) => [0.55 + k * 0.6, 2.25 - k * 0.14] as const;

const splashVertex = /* glsl */ `
uniform float uSplash;
attribute vec3 aVelocity;
void main() {
  vec3 p = aVelocity * uSplash * 2.2;
  p.y -= uSplash * uSplash * 6.0;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = (1.0 - uSplash) * (20.0 + 60.0 * fract(aVelocity.x * 37.0)) / -mv.z;
}`;

const drop = /* glsl */ `
uniform float uAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  gl_FragColor = vec4(0.92, 0.96, 1.0, smoothstep(0.5, 0.2, d) * uAlpha * 0.85);
  #include <colorspace_fragment>
}`;

function burst() {
  const random = seeded(31);
  const velocity: number[] = [];
  for (let i = 0; i < 260; i++) {
    const angle = random() * Math.PI * 2;
    const spread = 0.2 + random() * 1.1;
    velocity.push(Math.cos(angle) * spread, 0.6 + random() * 2.6, Math.sin(angle) * spread);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(velocity.length), 3));
  geometry.setAttribute("aVelocity", new THREE.Float32BufferAttribute(velocity, 3));
  return geometry;
}

/** The protagonist: hovers over still water, drops in, and returns to watch over what it built. */
export function Coin({ clock, atmosphere, landed }: { clock: Clock; atmosphere: Atmosphere; landed: boolean }) {
  const body = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const lamp = useRef<THREE.PointLight>(null);
  const splash = useRef<THREE.Points>(null);
  const stacks = useRef<THREE.InstancedMesh>(null);
  const drawn = useRef(-1);
  const m = useMemo(gold, []);
  const shapes = useMemo(
    () => ({
      edge: edge(1, 0.17, 90),
      face: new THREE.CircleGeometry(0.985, 90),
      rim: new THREE.TorusGeometry(0.955, 0.035, 12, 90),
      stack: new THREE.CylinderGeometry(0.25, 0.25, 0.062, 64),
    }),
    [],
  );
  const splashGeometry = useMemo(burst, []);
  const uniforms = useMemo(() => ({ uSplash: { value: 0 }, uAlpha: { value: 0 } }), []);
  const splashMaterial = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: splashVertex, fragmentShader: drop, uniforms, transparent: true, depthWrite: false }),
    [uniforms],
  );
  const object = useMemo(() => new THREE.Object3D(), []);

  // gold needs bright studio reflections to shine; the sky alone leaves it dull
  const gl = useThree((state) => state.gl);
  useLayoutEffect(() => {
    const generator = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = generator.fromScene(room, 0.03);
    for (const material of [m.rim, m.edge, m.face]) material.envMap = target.texture;
    return () => {
      target.dispose();
      generator.dispose();
      room.dispose();
    };
  }, [gl, m]);

  useLayoutEffect(() => {
    drawn.current = -1;
  }, [landed]);
  useEffect(
    () => () => {
      m.bump.dispose();
      m.rim.dispose();
      m.edge.dispose();
      m.face.dispose();
    },
    [m],
  );

  useFrame(() => {
    const { s, t } = clock;
    const group = body.current;
    if (!group) return;

    const fall = range(s, 0.08, 0.42);
    if (s < 0.6) {
      group.position.set(0, THREE.MathUtils.lerp(2.15 + Math.sin(t * 1.3) * 0.1, -1.6, fall * fall), 0);
      group.scale.setScalar(1.15);
      group.visible = group.position.y > -1.2;
    } else {
      const i = Math.min(PERCH.length - 2, Math.floor(Math.max(0, s - 1)));
      const f = smooth(range(s, i + 1, i + 2));
      const rise = smooth(range(s, 0.6, 0.98));
      const at = (k: number) => THREE.MathUtils.lerp(PERCH[i][k], PERCH[i + 1][k], f);
      group.position.set(at(0), at(1) - (1 - rise) * 3.4 + Math.sin(t * 1.3) * 0.08, at(2));
      group.scale.setScalar(at(3) * rise + 0.001);
      group.visible = true;
    }
    if (spin.current) spin.current.rotation.y = Math.sin(t * 0.7) * 0.45 + s * Math.PI * 2;
    // dimmed, never hidden: a change in the number of lights would rebuild every shader mid-scroll
    if (lamp.current) {
      lamp.current.position.copy(group.position);
      lamp.current.intensity = group.visible ? 1 + atmosphere.uNight.value * 16 : 0;
    }

    const k = range(s, 0.34, 0.66);
    uniforms.uSplash.value = k;
    uniforms.uAlpha.value = 1 - k;
    if (splash.current) splash.current.visible = k > 0 && k < 1;

    // investments: stacks of coins that drop into place one by one
    const mesh = stacks.current;
    if (!mesh || Math.abs(s - drawn.current) < 0.002) return;
    drawn.current = s;
    let n = 0;
    STACKS.forEach((count, stack) => {
      const [x, z] = stackAt(stack);
      const ground = groundAt(x, z);
      for (let j = 0; j < count; j++) {
        const from = 1.12 + stack * 0.11 + j * 0.018;
        const down = range(s, from, from + 0.16);
        object.position.set(x + Math.sin(j * 7 + stack) * 0.018, ground + 0.04 + j * 0.064 + (1 - smooth(down)) * 2.4, z + Math.cos(j * 5) * 0.015);
        object.rotation.set(0, j * 1.7, 0);
        object.scale.setScalar(down > 0 ? 1 : 0);
        object.updateMatrix();
        mesh.setMatrixAt(n++, object.matrix);
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <group ref={body}>
        <group ref={spin}>
          <mesh geometry={shapes.edge} material={m.edge} rotation-x={Math.PI / 2} castShadow />
          {[0, Math.PI].map((turn) => (
            <group key={turn} rotation-y={turn}>
              <mesh geometry={shapes.face} material={m.face} position-z={0.078} />
              <mesh geometry={shapes.rim} material={m.rim} position-z={0.076} />
            </group>
          ))}
        </group>
      </group>
      <pointLight ref={lamp} color="#ffc869" distance={16} decay={1.7} />
      <points ref={splash} geometry={splashGeometry} material={splashMaterial} frustumCulled={false} />
      {landed && <instancedMesh ref={stacks} args={[shapes.stack, [m.edge, m.face, m.face], COINS]} castShadow receiveShadow frustumCulled={false} />}
    </>
  );
}
