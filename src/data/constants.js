// ─── DISPLAY ──────────────────────────────────────────────
export const TILE_SIZE = 32;          // px per tile on screen
export const VIEWPORT_COLS = 11;      // tiles visible horizontally
export const VIEWPORT_ROWS = 15;      // tiles visible vertically
export const PIXEL_SCALE = 2;        // pixel art upscale factor

// ─── WORLD ────────────────────────────────────────────────
export const WORLD_COLS = 40;
export const WORLD_ROWS = 40;
export const CHUNK_SIZE = 16;

// ─── GAME TIMING ──────────────────────────────────────────
export const TICK_MS = 100;           // game logic tick (ms)
export const ANIM_FRAME_MS = 200;     // sprite animation frame (ms)
export const DAY_TICKS = 1200;        // ticks per in-game day (~2 min)
export const SAVE_INTERVAL_MS = 30000;

// ─── PLAYER ───────────────────────────────────────────────
export const PLAYER_SPEED = 1;        // tiles per tick
export const PLAYER_MAX_HP = 100;
export const PLAYER_MAX_HUNGER = 100;
export const PLAYER_MAX_STAMINA = 100;
export const HUNGER_DRAIN_RATE = 0.02; // per tick
export const STAMINA_REGEN_RATE = 0.5;

// ─── TILE TYPES ───────────────────────────────────────────
export const TILES = {
  VOID:       0,
  GRASS:      1,
  DIRT:       2,
  STONE:      3,
  WATER:      4,
  SAND:       5,
  WOOD:       6,
  TREE:       7,
  ROCK:       8,
  IRON_ORE:   9,
  GOLD_ORE:   10,
  CHEST:      11,
  CAVE_WALL:  12,
  CAVE_FLOOR: 13,
  SNOW:       14,
  LAVA:       15,
  CROP:       16,
  CRAFTING_TABLE: 17,
  FURNACE:    18,
  DOOR:       19,
  TALL_GRASS: 20,
  FLOWER:     21,
  MUSHROOM:   22,
};

// ─── TILE COLORS (pixel art palette) ─────────────────────
export const TILE_COLORS = {
  [TILES.VOID]:       '#0a0a0f',
  [TILES.GRASS]:      '#3a7d44',
  [TILES.DIRT]:       '#8b5e3c',
  [TILES.STONE]:      '#6b6b7a',
  [TILES.WATER]:      '#2255aa',
  [TILES.SAND]:       '#d4aa70',
  [TILES.WOOD]:       '#7c5c3a',
  [TILES.TREE]:       '#1e5c28',
  [TILES.ROCK]:       '#555566',
  [TILES.IRON_ORE]:   '#9e6b4a',
  [TILES.GOLD_ORE]:   '#c8952a',
  [TILES.CHEST]:      '#c8952a',
  [TILES.CAVE_WALL]:  '#2a2a38',
  [TILES.CAVE_FLOOR]: '#3a3a48',
  [TILES.SNOW]:       '#ddeeff',
  [TILES.LAVA]:       '#cc3300',
  [TILES.CROP]:       '#7abf40',
  [TILES.CRAFTING_TABLE]: '#5c3d1e',
  [TILES.FURNACE]:    '#444455',
  [TILES.DOOR]:       '#8b6914',
  [TILES.TALL_GRASS]: '#2d6e38',
  [TILES.FLOWER]:     '#e84393',
  [TILES.MUSHROOM]:   '#cc4422',
};

// ─── TILE ACCENT COLORS (pixel detail) ───────────────────
export const TILE_ACCENT = {
  [TILES.GRASS]:      '#2d6535',
  [TILES.DIRT]:       '#7a5230',
  [TILES.STONE]:      '#555566',
  [TILES.WATER]:      '#1a4490',
  [TILES.TREE]:       '#155220',
  [TILES.IRON_ORE]:   '#b87d55',
  [TILES.GOLD_ORE]:   '#ffb830',
  [TILES.SNOW]:       '#c0d8ee',
  [TILES.LAVA]:       '#ff6600',
};

// ─── TILE PROPERTIES ──────────────────────────────────────
export const TILE_SOLID = new Set([
  TILES.STONE, TILES.TREE, TILES.ROCK, TILES.CAVE_WALL,
  TILES.CRAFTING_TABLE, TILES.FURNACE, TILES.IRON_ORE, TILES.GOLD_ORE,
  TILES.CHEST, TILES.DOOR,
]);

export const TILE_HARVESTABLE = {
  [TILES.TREE]:     { item: 'wood', min: 2, max: 5, tool: 'axe' },
  [TILES.ROCK]:     { item: 'stone', min: 1, max: 3, tool: 'pickaxe' },
  [TILES.IRON_ORE]: { item: 'iron_ore', min: 1, max: 2, tool: 'pickaxe' },
  [TILES.GOLD_ORE]: { item: 'gold_ore', min: 1, max: 2, tool: 'pickaxe' },
  [TILES.TALL_GRASS]:{ item: 'fiber', min: 1, max: 3, tool: null },
  [TILES.FLOWER]:   { item: 'flower', min: 1, max: 2, tool: null },
  [TILES.MUSHROOM]: { item: 'mushroom', min: 1, max: 2, tool: null },
  [TILES.CROP]:     { item: 'food', min: 1, max: 3, tool: null },
};

// ─── BIOMES ───────────────────────────────────────────────
export const BIOMES = {
  FOREST:  'forest',
  DESERT:  'desert',
  SNOW:    'snow',
  CAVE:    'cave',
  PLAINS:  'plains',
};

// ─── PALETTE ──────────────────────────────────────────────
export const PALETTE = {
  bg:         '#0a0a0f',
  bgPanel:    '#12121a',
  bgCard:     '#1a1a26',
  border:     '#2a2a40',
  borderBright:'#3a3a60',
  textPrim:   '#e8e0ff',
  textSec:    '#7a6fa0',
  textDim:    '#3a3555',
  accent:     '#7c4dff',
  accentGlow: '#5c2ddf',
  green:      '#44cc77',
  red:        '#ee4455',
  amber:      '#ffaa22',
  blue:       '#3388ff',
  cyan:       '#22ddcc',
};
