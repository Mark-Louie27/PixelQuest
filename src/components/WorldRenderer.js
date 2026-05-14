import React, { useRef, useEffect, useCallback } from "react";
import { View, StyleSheet } from "react-native";
import {
  Canvas,
  Rect,
  Paint,
  Group,
  Skia,
  Text as SkText,
} from "@shopify/react-native-skia";

import {
  TILE_SIZE,
  VIEWPORT_COLS,
  VIEWPORT_ROWS,
  TILE_COLORS,
  TILE_ACCENT,
  TILES,
} from "../data/constants";
import { getEffectiveTile } from "../engine/worldGen";

// ── Pixel art tile drawing helper ─────────────────────────
// We render tiles as colored squares with pixel-art detail strokes.
// No external image assets needed — pure procedural pixel art.

const PLAYER_COLORS = {
  body: "#4a90d9",
  hair: "#3a2010",
  skin: "#f5c5a0",
  shirt: "#44aaff",
  pants: "#2244aa",
};

export default function WorldRenderer({ world, player, style }) {
  if (!world) return null;

  const { x: px, y: py, direction } = player;
  const halfCols = Math.floor(VIEWPORT_COLS / 2);
  const halfRows = Math.floor(VIEWPORT_ROWS / 2);

  const startX = Math.max(0, px - halfCols);
  const startY = Math.max(0, py - halfRows);

  const width = VIEWPORT_COLS * TILE_SIZE;
  const height = VIEWPORT_ROWS * TILE_SIZE;

  const tiles = [];

  for (let vy = 0; vy < VIEWPORT_ROWS; vy++) {
    for (let vx = 0; vx < VIEWPORT_COLS; vx++) {
      const wx = startX + vx;
      const wy = startY + vy;
      const tile = getEffectiveTile(world, wx, wy);

      const sx = vx * TILE_SIZE;
      const sy = vy * TILE_SIZE;
      const color = TILE_COLORS[tile] || "#0a0a0f";
      const accent = TILE_ACCENT[tile];

      tiles.push({ tile, sx, sy, color, accent, wx, wy });
    }
  }

  const playerVX = (px - startX) * TILE_SIZE;
  const playerVY = (py - startY) * TILE_SIZE;

  return (
    <View style={[styles.container, { width, height }, style]}>
      <Canvas style={{ width, height }}>
        {tiles.map(({ tile, sx, sy, color, accent, wx, wy }) => (
          <TileCell
            key={`${wx},${wy}`}
            tile={tile}
            sx={sx}
            sy={sy}
            color={color}
            accent={accent}
          />
        ))}
        <PlayerSprite x={playerVX} y={playerVY} direction={direction} />
      </Canvas>
    </View>
  );
}

function TileCell({ tile, sx, sy, color, accent }) {
  const T = TILE_SIZE;
  const isWater = tile === TILES.WATER;
  const isTree = tile === TILES.TREE;
  const isRock = tile === TILES.ROCK || tile === TILES.STONE;
  const isIronOre = tile === TILES.IRON_ORE;
  const isGoldOre = tile === TILES.GOLD_ORE;
  const isCraft = tile === TILES.CRAFTING_TABLE;
  const isFurnace = tile === TILES.FURNACE;
  const isChest = tile === TILES.CHEST;
  const isTallGrass = tile === TILES.TALL_GRASS;
  const isFlower = tile === TILES.FLOWER;
  const isMushroom = tile === TILES.MUSHROOM;
  const isSnow = tile === TILES.SNOW;

  return (
    <Group>
      {/* Base tile */}
      <Rect x={sx} y={sy} width={T} height={T} color={color} />

      {/* Pixel details */}
      {accent && !isTree && !isRock && !isCraft && !isFurnace && !isChest && (
        <Rect
          x={sx + 2}
          y={sy + 2}
          width={4}
          height={4}
          color={accent}
          opacity={0.5}
        />
      )}

      {/* Water shimmer */}
      {isWater && (
        <>
          <Rect
            x={sx + 4}
            y={sy + 6}
            width={T - 8}
            height={2}
            color="#4477cc"
            opacity={0.5}
          />
          <Rect
            x={sx + 6}
            y={sy + 12}
            width={T - 12}
            height={2}
            color="#4477cc"
            opacity={0.4}
          />
        </>
      )}

      {/* Tree */}
      {isTree && (
        <>
          <Rect
            x={sx + T / 2 - 3}
            y={sy + T - 10}
            width={6}
            height={10}
            color="#5c3d1e"
          />
          <Rect
            x={sx + 4}
            y={sy + 2}
            width={T - 8}
            height={T - 8}
            color="#1e5c28"
          />
          <Rect
            x={sx + 6}
            y={sy + 4}
            width={T - 12}
            height={4}
            color="#2d7a38"
            opacity={0.6}
          />
        </>
      )}

      {/* Rock / Stone */}
      {isRock && (
        <>
          <Rect
            x={sx + 4}
            y={sy + 6}
            width={T - 8}
            height={T - 10}
            color="#666677"
          />
          <Rect
            x={sx + 6}
            y={sy + 8}
            width={8}
            height={4}
            color="#888899"
            opacity={0.6}
          />
        </>
      )}

      {/* Iron Ore */}
      {isIronOre && (
        <>
          <Rect
            x={sx + 4}
            y={sy + 6}
            width={T - 8}
            height={T - 10}
            color="#666677"
          />
          <Rect x={sx + 8} y={sy + 10} width={6} height={6} color="#b87d55" />
          <Rect x={sx + 16} y={sy + 8} width={4} height={4} color="#b87d55" />
        </>
      )}

      {/* Gold Ore */}
      {isGoldOre && (
        <>
          <Rect
            x={sx + 4}
            y={sy + 6}
            width={T - 8}
            height={T - 10}
            color="#666677"
          />
          <Rect x={sx + 8} y={sy + 10} width={6} height={6} color="#ffb830" />
          <Rect x={sx + 16} y={sy + 8} width={4} height={4} color="#ffb830" />
        </>
      )}

      {/* Crafting Table */}
      {isCraft && (
        <>
          <Rect
            x={sx + 2}
            y={sy + 2}
            width={T - 4}
            height={T - 4}
            color="#5c3d1e"
          />
          <Rect
            x={sx + 4}
            y={sy + 4}
            width={T - 8}
            height={4}
            color="#7c5c3a"
          />
          <Rect x={sx + 6} y={sy + 10} width={8} height={6} color="#3a2010" />
          <Rect x={sx + 16} y={sy + 10} width={8} height={6} color="#3a2010" />
        </>
      )}

      {/* Furnace */}
      {isFurnace && (
        <>
          <Rect
            x={sx + 2}
            y={sy + 2}
            width={T - 4}
            height={T - 4}
            color="#333344"
          />
          <Rect
            x={sx + 8}
            y={sy + 12}
            width={12}
            height={8}
            color="#cc3300"
            opacity={0.8}
          />
          <Rect
            x={sx + 10}
            y={sy + 14}
            width={8}
            height={4}
            color="#ff6600"
            opacity={0.9}
          />
        </>
      )}

      {/* Chest */}
      {isChest && (
        <>
          <Rect
            x={sx + 2}
            y={sy + 6}
            width={T - 4}
            height={T - 10}
            color="#a07830"
          />
          <Rect
            x={sx + 2}
            y={sy + 6}
            width={T - 4}
            height={6}
            color="#c8952a"
          />
          <Rect
            x={sx + T / 2 - 3}
            y={sy + 8}
            width={6}
            height={6}
            color="#ffcc44"
          />
        </>
      )}

      {/* Tall Grass */}
      {isTallGrass && (
        <>
          <Rect
            x={sx + 6}
            y={sy + 8}
            width={3}
            height={T - 10}
            color="#2d6e38"
          />
          <Rect
            x={sx + 12}
            y={sy + 4}
            width={3}
            height={T - 8}
            color="#3a7d44"
          />
          <Rect
            x={sx + 20}
            y={sy + 10}
            width={3}
            height={T - 12}
            color="#2d6e38"
          />
        </>
      )}

      {/* Flower */}
      {isFlower && (
        <>
          <Rect
            x={sx + T / 2 - 1}
            y={sy + 8}
            width={2}
            height={T - 10}
            color="#2d6e38"
          />
          <Rect
            x={sx + T / 2 - 4}
            y={sy + 6}
            width={8}
            height={6}
            color="#e84393"
          />
          <Rect
            x={sx + T / 2 - 2}
            y={sy + 8}
            width={4}
            height={2}
            color="#ffcc44"
          />
        </>
      )}

      {/* Mushroom */}
      {isMushroom && (
        <>
          <Rect
            x={sx + T / 2 - 2}
            y={sy + 12}
            width={4}
            height={8}
            color="#ddccbb"
          />
          <Rect
            x={sx + T / 2 - 6}
            y={sy + 6}
            width={12}
            height={8}
            color="#cc4422"
          />
          <Rect
            x={sx + T / 2 - 3}
            y={sy + 8}
            width={2}
            height={2}
            color="#ffffff"
            opacity={0.6}
          />
        </>
      )}

      {/* Snow sparkles */}
      {isSnow && (
        <>
          <Rect
            x={sx + 4}
            y={sy + 4}
            width={3}
            height={3}
            color="#ffffff"
            opacity={0.5}
          />
          <Rect
            x={sx + 18}
            y={sy + 10}
            width={2}
            height={2}
            color="#ffffff"
            opacity={0.4}
          />
        </>
      )}

      {/* Tile border for depth */}
      <Rect x={sx} y={sy} width={T} height={1} color="#ffffff" opacity={0.06} />
      <Rect x={sx} y={sy} width={1} height={T} color="#ffffff" opacity={0.04} />
      <Rect
        x={sx}
        y={sy + T - 1}
        width={T}
        height={1}
        color="#000000"
        opacity={0.15}
      />
    </Group>
  );
}

function PlayerSprite({ x, y, direction }) {
  const T = TILE_SIZE;
  const hx = x;
  const hy = y;

  const facingLeft = direction === "left";
  const facingUp = direction === "up";

  return (
    <Group>
      {/* Shadow */}
      <Rect
        x={hx + 4}
        y={hy + T - 4}
        width={T - 8}
        height={4}
        color="#000000"
        opacity={0.3}
      />

      {/* Legs */}
      <Rect
        x={hx + 8}
        y={hy + 20}
        width={6}
        height={10}
        color={PLAYER_COLORS.pants}
      />
      <Rect
        x={hx + 16}
        y={hy + 20}
        width={6}
        height={10}
        color={PLAYER_COLORS.pants}
      />

      {/* Body */}
      <Rect
        x={hx + 6}
        y={hy + 12}
        width={T - 12}
        height={10}
        color={PLAYER_COLORS.shirt}
      />

      {/* Head */}
      <Rect
        x={hx + 8}
        y={hy + 4}
        width={T - 16}
        height={10}
        color={PLAYER_COLORS.skin}
      />

      {/* Hair */}
      <Rect
        x={hx + 8}
        y={hy + 4}
        width={T - 16}
        height={4}
        color={PLAYER_COLORS.hair}
      />

      {/* Eyes */}
      {!facingUp && (
        <>
          <Rect x={hx + 10} y={hy + 9} width={2} height={2} color="#1a0a00" />
          <Rect x={hx + 18} y={hy + 9} width={2} height={2} color="#1a0a00" />
        </>
      )}

      {/* Arms */}
      <Rect
        x={hx + 2}
        y={hy + 12}
        width={4}
        height={8}
        color={PLAYER_COLORS.skin}
      />
      <Rect
        x={hx + T - 6}
        y={hy + 12}
        width={4}
        height={8}
        color={PLAYER_COLORS.skin}
      />

      {/* Weapon/tool (right hand) */}
      <Rect
        x={hx + T - 4}
        y={hy + 8}
        width={3}
        height={12}
        color="#888899"
        opacity={0.7}
      />
    </Group>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
  },
});
