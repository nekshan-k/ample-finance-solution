import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { Atmosphere } from "./atmosphere";
import { coast, groundAt, overshoot, range, seeded, type Clock } from "./clock";

/* Cells of the plant picture sheet (2048 x 1024): four trees on top, small plants below. */
const tree = (i: number) => [i * 0.25, 0.5, 0.25, 0.5] as const;
const small = (i: number) => [(i % 8) * 0.125, i < 8 ? 0.25 : 0, 0.125, 0.25] as const;
const FERNS = [0, 1];
const SHRUBS = [2, 3, 4, 5];
const GRASSES = [6, 7, 8];
const FLOWERS = [9, 10, 11];

type Plant = { x: number; z: number; size: number; cell: readonly [number, number, number, number]; from: number; turn: number; tone: number };

/** x, z, height, picture, and when it grows */
const TREES: [number, number, number, number, number][] = [
  [-4.3, -1.6, 3.1, 0, 0.82],
  [0.7, -2.7, 2.9, 2, 1.04],
  [2.5, -1.5, 3.3, 1, 1.12],
  [-2.3, -3.2, 2.6, 3, 1.2],
  [4.1, 0.1, 2.5, 3, 1.3],
  [1.1, -0.6, 2.2, 0, 1.38],
  [-4.7, 1.1, 1.9, 2, 0.9],
  [3.4, -3, 2.3, 0, 1.46],
  [-0.3, -4.2, 2.1, 1, 1.54],
  [4.6, 1.8, 1.7, 2, 1.62],
];

/** Kept clear: the house, the path and the coin stacks. */
const blocked = (x: number, z: number) =>
  (Math.abs(x + 1.9) < 2.15 && z > -1.35 && z < 2.45) || (x > -3.3 && x < -1.9 && z > 2 && z < 6) || (x > 0.1 && x < 3.4 && z > 1.2 && z < 2.7);

function scatter(count: number, seed: number, cells: number[], size: [number, number], from: number, spread: number, reach = 0.8): Plant[] {
  const random = seeded(seed);
  const plants: Plant[] = [];
  while (plants.length < count) {
    // most plants gather in clumps
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random()) * coast(angle) * reach;
    const cx = Math.cos(angle) * radius;
    const cz = Math.sin(angle) * radius;
    const clump = 1 + Math.floor(random() * 5);
    const cell = small(cells[Math.floor(random() * cells.length)]);
    const when = from + random() * spread;
    for (let i = 0; i < clump && plants.length < count; i++) {
      const x = cx + (random() - 0.5) * 0.7;
      const z = cz + (random() - 0.5) * 0.7;
      if (blocked(x, z) || Math.hypot(x, z) > coast(Math.atan2(z, x)) * (reach + 0.03)) continue;
      plants.push({ x, z, cell, size: size[0] + random() * (size[1] - size[0]), from: when + random() * 0.08, turn: random() * Math.PI, tone: random() });
    }
  }
  return plants;
}

const vertex = /* glsl */ `
attribute vec4 aCell;
attribute float aTone;
uniform float uTime, uStorm;
varying vec2 vUvCell;
varying vec2 vLocal;
varying float vTone;
void main() {
  vLocal = uv;
  vUvCell = aCell.xy + uv * aCell.zw;
  vTone = aTone;
  vec3 p = position;
  vec4 world = instanceMatrix * vec4(p, 1.0);
  // tops sway, roots stay
  float bend = sin(uTime * (1.3 + uStorm * 2.2) + world.x * 0.7 + world.z * 0.9) * (0.012 + uStorm * 0.04);
  world.x += bend * p.y * p.y * length(instanceMatrix[1].xyz);
  gl_Position = projectionMatrix * modelViewMatrix * world;
}`;

const fragment = /* glsl */ `
uniform sampler2D uAtlas;
uniform vec3 uSunColor, uSunView, uAmbient;
uniform float uSunPower;
varying vec2 vUvCell;
varying vec2 vLocal;
varying float vTone;
void main() {
  vec4 tex = texture2D(uAtlas, vUvCell, -0.4);
  if (tex.a < 0.18) discard;
  // light the flat picture as if it were a rounded crown
  vec3 n = normalize(vec3((vLocal.x - 0.5) * 2.2, (vLocal.y - 0.45) * 1.8, 0.75));
  float sun = max(dot(n, uSunView), 0.0) * 0.8 + 0.2;
  float depth = mix(0.55, 1.08, smoothstep(0.0, 0.75, vLocal.y));
  vec3 col = tex.rgb * (uAmbient + uSunColor * sun * uSunPower * 0.42) * depth * (0.82 + vTone * 0.36);
  gl_FragColor = vec4(col, clamp(tex.a * 1.35, 0.0, 1.0));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** Crossed upright cards, standing on their base. */
function cards(count: number) {
  const planes = Array.from({ length: count }, (_, i) => {
    const plane = new THREE.PlaneGeometry(1, 1);
    plane.translate(0, 0.5, 0);
    plane.rotateY((i * Math.PI) / count);
    return plane;
  });
  const merged = new THREE.BufferGeometry();
  for (const name of ["position", "uv"] as const) {
    const size = planes[0].getAttribute(name).itemSize;
    merged.setAttribute(name, new THREE.Float32BufferAttribute(planes.flatMap((p) => Array.from(p.getAttribute(name).array)), size));
  }
  merged.setIndex(planes.flatMap((p, i) => Array.from(p.getIndex()!.array, (n) => n + i * 4)));
  return merged;
}

/** One draw call for a whole kind of plant. */
function Cards({ clock, atmosphere, atlas, plants, planes, shadow }: { clock: Clock; atmosphere: Atmosphere; atlas: THREE.Texture; plants: Plant[]; planes: number; shadow?: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const drawn = useRef(-1);
  const object = useMemo(() => new THREE.Object3D(), []);
  const geometry = useMemo(() => {
    const g = cards(planes);
    g.setAttribute("aCell", new THREE.InstancedBufferAttribute(new Float32Array(plants.flatMap((p) => [...p.cell])), 4));
    g.setAttribute("aTone", new THREE.InstancedBufferAttribute(new Float32Array(plants.map((p) => p.tone)), 1));
    return g;
  }, [plants, planes]);
  const material = useMemo(
    () => {
      const leaves = new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        side: THREE.DoubleSide,
        alphaToCoverage: true,
        uniforms: {
          uAtlas: { value: atlas },
          uTime: atmosphere.uTime,
          uStorm: atmosphere.uStorm,
          uSunColor: atmosphere.uSunColor,
          uSunView: { value: new THREE.Vector3() },
          uAmbient: { value: new THREE.Color() },
          uSunPower: { value: 1 },
        },
      });
      // the shadow pass copies these onto its own material, to cut shadows to the shape of the leaves
      return Object.assign(leaves, { map: atlas, alphaTest: 0.3 });
    },
    [atlas, atmosphere],
  );

  // shadows cut to the shape of the leaves
  useLayoutEffect(() => {
    if (!shadow || !mesh.current) return;
    const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: atlas, alphaTest: 0.3, side: THREE.DoubleSide });
    depth.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nattribute vec4 aCell;")
        .replace("#include <uv_vertex>", "#include <uv_vertex>\nvMapUv = aCell.xy + uv * aCell.zw;");
    };
    mesh.current.customDepthMaterial = depth;
    return () => depth.dispose();
  }, [atlas, shadow]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame(({ camera }) => {
    const u = material.uniforms;
    u.uSunView.value.copy(atmosphere.uSunDir.value).transformDirection(camera.matrixWorldInverse);
    u.uSunPower.value = atmosphere.sunPower;
    u.uAmbient.value.setScalar(0.4 + atmosphere.envPower * 0.7).lerp(atmosphere.uSunColor.value, 0.18);
    if (atmosphere.uStorm.value > 0) u.uAmbient.value.multiplyScalar(1 - atmosphere.uStorm.value * 0.35);

    if (!mesh.current || Math.abs(clock.s - drawn.current) < 0.002) return;
    drawn.current = clock.s;
    plants.forEach((plant, i) => {
      const k = range(clock.s, plant.from, plant.from + 0.24);
      const size = k > 0 ? Math.max(0.001, overshoot(k)) * plant.size : 0;
      // trees are tall pictures; small plants are sunk a little so their base is hidden
      object.position.set(plant.x, groundAt(plant.x, plant.z) - plant.size * (planes > 2 ? 0.015 : 0.08), plant.z);
      object.rotation.set(0, plant.turn, 0);
      object.scale.setScalar(size);
      object.updateMatrix();
      mesh.current!.setMatrixAt(i, object.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={mesh} args={[geometry, material, plants.length]} castShadow={shadow} frustumCulled={false} />;
}

/** Investments: trees rise one by one; grass, ferns, shrubs and flowers fill in around the house. */
export function Plants({ clock, atmosphere, atlas, sparse }: { clock: Clock; atmosphere: Atmosphere; atlas: THREE.Texture; sparse: boolean }) {
  const groups = useMemo(() => {
    const k = sparse ? 0.55 : 1;
    return {
      trees: TREES.map(([x, z, size, cell, from], i) => ({ x, z, size: size * 1.22, from, cell: tree(cell), turn: i * 0.9, tone: ((i * 37) % 10) / 10 })),
      shrubs: scatter(Math.round(120 * k), 61, SHRUBS, [0.38, 0.85], 0.8, 0.8, 0.82),
      ferns: scatter(Math.round(110 * k), 67, FERNS, [0.4, 0.75], 0.76, 0.7, 0.76),
      grass: scatter(Math.round(1500 * k), 71, GRASSES, [0.2, 0.44], 0.64, 0.5, 0.74),
      flowers: scatter(Math.round(150 * k), 73, FLOWERS, [0.24, 0.42], 0.86, 0.5, 0.74),
    };
  }, [sparse]);
  const shared = { clock, atmosphere, atlas };

  return (
    <>
      <Cards {...shared} plants={groups.trees} planes={3} shadow />
      <Cards {...shared} plants={groups.shrubs} planes={2} shadow />
      <Cards {...shared} plants={groups.ferns} planes={3} />
      <Cards {...shared} plants={groups.grass} planes={2} />
      <Cards {...shared} plants={groups.flowers} planes={2} />
    </>
  );
}
