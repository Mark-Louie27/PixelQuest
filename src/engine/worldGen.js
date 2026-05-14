import { TILES, WORLD_COLS, WORLD_ROWS, BIOMES } from '../data/constants';

// ── Simple seeded pseudo-random (mulberry32) ──────────────
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = t + Math.imul(t ^ (t >>> 7), 61 | t) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── Simple 2D value noise ─────────────────────────────────
function makeNoise(seed) {
  const rand = mulberry32(seed);
  const size = 256;
  const table = Array.from({ length: size * size }, () => rand());

  return (x, y, scale = 1) => {
    const sx = (x / scale) % size;
    const sy = (y / scale) % size;
    const xi = Math.floor(sx) & (size - 1);
    const yi = Math.floor(sy) & (size - 1);
    const xf = sx - Math.floor(sx);
    const yf = sy - Math.floor(sy);

    const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
    const lerp = (a, b, t) => a + t * (b - a);

    const aa = table[(xi + yi * size) % (size * size)];
    const ba = table[((xi + 1) + yi * size) % (size * size)];
    const ab = table[(xi + (yi + 1) * size) % (size * size)];
    const bb = table[((xi + 1) + (yi + 1) * size) % (size * size)];

    return lerp(
      lerp(aa, ba, fade(xf)),
      lerp(ab, bb, fade(xf)),
      fade(yf)
    );
  };
}

// ── World generator ───────────────────────────────────────
export function generateWorld(seed = 42) {
  const noise = makeNoise(seed);
  const rand = mulberry32(seed + 1);

  const tiles = [];
  const objects = {}; // "x,y" -> tile type for harvestables

  for (let y = 0; y < WORLD_ROWS; y++) {
    const row = [];
    for (let x = 0; x < WORLD_COLS; x++) {
      const elevation = noise(x, y, 8) * 0.6 + noise(x, y, 4) * 0.3 + noise(x, y, 2) * 0.1;
      const moisture  = noise(x + 100, y + 100, 10);
      const temperature = 1 - (y / WORLD_ROWS); // north = colder

      let tile;

      if (elevation < 0.22) {
        tile = TILES.WATER;
      } else if (elevation < 0.28) {
        tile = TILES.SAND;
      } else if (temperature < 0.25) {
        tile = TILES.SNOW;
      } else if (elevation > 0.72) {
        tile = TILES.STONE;
      } else if (moisture > 0.65 && elevation > 0.35) {
        tile = TILES.GRASS;
      } else {
        tile = TILES.DIRT;
      }

      row.push(tile);
    }
    tiles.push(row);
  }

  // Place objects on top of passable tiles
  for (let y = 0; y < WORLD_ROWS; y++) {
    for (let x = 0; x < WORLD_COLS; x++) {
      const base = tiles[y][x];
      const r = rand();
      const key = `${x},${y}`;

      if (base === TILES.GRASS) {
        if (r < 0.12) objects[key] = TILES.TREE;
        else if (r < 0.20) objects[key] = TILES.TALL_GRASS;
        else if (r < 0.23) objects[key] = TILES.FLOWER;
        else if (r < 0.25) objects[key] = TILES.MUSHROOM;
      } else if (base === TILES.STONE) {
        if (r < 0.18) objects[key] = TILES.ROCK;
        else if (r < 0.24) objects[key] = TILES.IRON_ORE;
        else if (r < 0.27) objects[key] = TILES.GOLD_ORE;
      } else if (base === TILES.SNOW) {
        if (r < 0.08) objects[key] = TILES.ROCK;
      } else if (base === TILES.DIRT) {
        if (r < 0.06) objects[key] = TILES.ROCK;
      }
    }
  }

  // Place fixed structures near center
  const cx = Math.floor(WORLD_COLS / 2);
  const cy = Math.floor(WORLD_ROWS / 2);

  // Clear spawn area
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      tiles[cy + dy][cx + dx] = TILES.GRASS;
      delete objects[`${cx + dx},${cy + dy}`];
    }
  }

  // Place crafting table and furnace near spawn
  objects[`${cx + 2},${cy}`] = TILES.CRAFTING_TABLE;
  objects[`${cx + 3},${cy}`] = TILES.FURNACE;
  objects[`${cx},${cy + 2}`] = TILES.CHEST;

  return { tiles, objects, spawnX: cx, spawnY: cy, seed };
}

// ── Get effective tile at position (base or object) ───────
export function getEffectiveTile(world, x, y) {
  if (x < 0 || y < 0 || x >= WORLD_COLS || y >= WORLD_ROWS) return TILES.VOID;
  const obj = world.objects[`${x},${y}`];
  if (obj !== undefined) return obj;
  return world.tiles[y][x];
}

export function removeObject(world, x, y) {
  const key = `${x},${y}`;
  if (world.objects[key] !== undefined) {
    const updated = { ...world.objects };
    delete updated[key];
    return { ...world, objects: updated };
  }
  return world;
}

export function setObject(world, x, y, tile) {
  return { ...world, objects: { ...world.objects, [`${x},${y}`]: tile } };
}
