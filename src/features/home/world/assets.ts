import * as THREE from "three";

/* Photographed skies and surfaces (Poly Haven, CC0); plants are renders of Poly Haven scans. */
const BASE = "/island/";
const loader = new THREE.TextureLoader();

async function load(file: string, { colour = true, repeat = true, mipmaps = true } = {}) {
  const texture = await loader.loadAsync(BASE + file);
  if (colour) texture.colorSpace = THREE.SRGBColorSpace;
  if (repeat) texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  if (!mipmaps) {
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
  }
  texture.anisotropy = 4;
  return texture;
}

const sky = (name: string) => load(`sky-${name}.jpg`, { mipmaps: false });

/** Where the sun sits, left to right, in each sky photograph. */
export const SKY_SUN_U = [0.591, 0.595, 0.642, 0.583];

/** What the opening view needs: the dawn sky and the sea. */
export async function loadOpening() {
  const [dawn, sea] = await Promise.all([sky("dawn"), load("sea-normal.jpg", { colour: false })]);
  return { dawn, sea };
}

/** Everything that appears once the story moves on. */
export async function loadWorld() {
  const flat = { colour: false };
  const [day, gold, storm, plants, family, sand, sandN, grass, grassN, roof, roofN, plaster, wood, woodN, rock, rockN] = await Promise.all([
    sky("day"),
    sky("gold"),
    sky("storm"),
    load("plants.webp", { repeat: false }),
    load("family.webp", { repeat: false }),
    load("sand-diff.webp"),
    load("sand-nor.webp", flat),
    load("grass-diff.webp"),
    load("grass-nor.webp", flat),
    load("roof-diff.webp"),
    load("roof-nor.webp", flat),
    load("plaster-diff.webp"),
    load("wood-diff.webp"),
    load("wood-nor.webp", flat),
    load("rock-diff.webp"),
    load("rock-nor.webp", flat),
  ]);
  return { day, gold, storm, plants, family, sand, sandN, grass, grassN, roof, roofN, plaster, wood, woodN, rock, rockN };
}

export type Opening = Awaited<ReturnType<typeof loadOpening>>;
export type WorldAssets = Awaited<ReturnType<typeof loadWorld>>;
