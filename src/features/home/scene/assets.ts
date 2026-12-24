import * as THREE from "three";

/* Every geometry and material in the story, created once and disposed together. */

function box(width: number, height: number, depth: number) {
  return new THREE.BoxGeometry(width, height, depth);
}

function polygon(points: [number, number][]) {
  return new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
}

/** The rupee sign, built from strokes. */
function rupeeSymbol() {
  const bar = (y: number) => polygon([[-0.42, y], [0.42, y], [0.42, y + 0.13], [-0.42, y + 0.13]]);
  const bowl = new THREE.Shape();
  bowl.absarc(-0.08, 0.3, 0.33, Math.PI / 2, -Math.PI / 2, true);
  bowl.lineTo(-0.38, -0.03);
  bowl.lineTo(-0.38, 0.1);
  bowl.absarc(-0.08, 0.3, 0.2, -Math.PI / 2, Math.PI / 2, false);
  const leg = polygon([[-0.32, 0.03], [-0.12, 0.03], [0.34, -0.62], [0.13, -0.62]]);
  return new THREE.ExtrudeGeometry([bar(0.5), bar(0.25), bowl, leg], { depth: 0.05, bevelEnabled: false, curveSegments: 20 });
}

function shieldHalf() {
  const half = new THREE.Shape();
  half.moveTo(0, 1.5);
  half.quadraticCurveTo(0.6, 1.15, 1.3, 1.15);
  half.lineTo(1.3, 0.1);
  half.quadraticCurveTo(1.25, -0.85, 0, -1.35);
  half.closePath();
  return half;
}

export function createAssets() {
  const metal = (color: string, roughness: number, extra?: THREE.MeshStandardMaterialParameters) =>
    new THREE.MeshStandardMaterial({ color, metalness: 0.9, roughness, ...extra });
  const glassy = (color: string, opacity: number) =>
    new THREE.MeshStandardMaterial({ color, transparent: true, opacity, metalness: 0.2, roughness: 0.08, depthWrite: false, side: THREE.DoubleSide });

  const wallFront = box(2, 1.2, 0.05);
  const wallSide = box(0.05, 1.2, 1.4);
  const roof = new THREE.ConeGeometry(1.55, 0.85, 4);
  const curve = new THREE.CatmullRomCurve3(
    [[-1.55, -0.75], [-1.1, -0.3], [-0.6, -0.12], [0, 0.3], [0.6, 0.72], [1.2, 1.25], [1.6, 1.6]].map(([x, y]) => new THREE.Vector3(x, y, 0.4)),
  );
  const lineSegments = 90;
  const radial = 8;
  const bar = box(0.36, 1, 0.36);
  bar.translate(0, 0.5, 0);
  const half = shieldHalf();

  const assets = {
    coin: new THREE.CylinderGeometry(1, 1, 0.16, 56),
    rim: new THREE.TorusGeometry(0.9, 0.055, 10, 64),
    symbol: rupeeSymbol(),
    plinth: box(2.7, 0.14, 2),
    wall: { front: wallFront, side: wallSide },
    wallEdges: { front: new THREE.EdgesGeometry(wallFront), side: new THREE.EdgesGeometry(wallSide) },
    roof,
    roofEdges: new THREE.EdgesGeometry(roof),
    door: box(0.42, 0.7, 0.06),
    window: box(0.34, 0.3, 0.05),
    bar,
    curve,
    lineSegments,
    lineStride: radial * 6,
    line: new THREE.TubeGeometry(curve, lineSegments, 0.04, radial),
    body: new THREE.CapsuleGeometry(0.21, 0.5, 6, 16),
    head: new THREE.SphereGeometry(0.19, 24, 16),
    shield: new THREE.ShapeGeometry(half, 20),
    shieldOutline: new THREE.BufferGeometry().setFromPoints(half.getPoints(20)),

    gold: metal("#eab94f", 0.36, { metalness: 0.75, emissive: "#4a3206" }),
    goldLight: metal("#ffe2a0", 0.26, { metalness: 0.75, emissive: "#5c4210" }),
    goldGlow: metal("#f4d58c", 0.3, { emissive: "#8a6a20" }),
    teal: metal("#0b4f4b", 0.45, { metalness: 0.5 }),
    tealGlossy: metal("#0d8279", 0.25, { metalness: 0.55 }),
    aqua: metal("#2fbfae", 0.28, { metalness: 0.5 }),
    glow: new THREE.MeshStandardMaterial({ color: "#ffe2a0", emissive: "#d9a53c", emissiveIntensity: 0.9 }),
    glass: glassy("#55d6c6", 0.24),
    shieldGlass: glassy("#e8c56e", 0.22),
    edge: new THREE.LineBasicMaterial({ color: "#6fe0d2" }),
    goldEdge: new THREE.LineBasicMaterial({ color: "#e8c56e" }),
  };

  const dispose = () => {
    for (const value of Object.values(assets)) {
      const items = value instanceof THREE.BufferGeometry || value instanceof THREE.Material ? [value] : typeof value === "object" ? Object.values(value) : [];
      for (const item of items) if (item instanceof THREE.BufferGeometry || item instanceof THREE.Material) item.dispose();
    }
  };

  return { ...assets, dispose };
}

export type Assets = ReturnType<typeof createAssets>;
