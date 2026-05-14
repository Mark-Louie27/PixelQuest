import React, { useMemo } from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import {
  TILE_COLORS,
  TILE_ACCENT,
  TILES,
  WORLD_COLS,
  WORLD_ROWS,
} from "../data/constants";
import { getEffectiveTile } from "../engine/worldGen";

const { width: SW, height: SH } = Dimensions.get("window");

// Landscape: more columns, fewer rows
const VIEWPORT_COLS = 19;
const VIEWPORT_ROWS = 11;
const T = Math.floor(Math.min(SW, SH * 1.8) / VIEWPORT_COLS);

const TILE_EMOJI = {
  [TILES.TREE]: "🌲",
  [TILES.ROCK]: "🪨",
  [TILES.IRON_ORE]: "⛏",
  [TILES.GOLD_ORE]: "💛",
  [TILES.CHEST]: "📦",
  [TILES.CRAFTING_TABLE]: "⚒️",
  [TILES.FURNACE]: "🔥",
  [TILES.TALL_GRASS]: "🌿",
  [TILES.FLOWER]: "🌸",
  [TILES.MUSHROOM]: "🍄",
  [TILES.SNOW]: "❄️",
  [TILES.LAVA]: "🌋",
};

const ENEMY_EMOJI = {
  slime: "🟢",
  goblin: "👺",
  bat: "🦇",
  troll: "👹",
};

export default function PixelWorldView({
  world,
  player,
  enemies = [],
  particles = [],
  isNight,
}) {
  if (!world) return null;

  const { x: px, y: py, direction } = player;
  const halfC = Math.floor(VIEWPORT_COLS / 2);
  const halfR = Math.floor(VIEWPORT_ROWS / 2);
  const startX = Math.max(0, Math.min(px - halfC, WORLD_COLS - VIEWPORT_COLS));
  const startY = Math.max(0, Math.min(py - halfR, WORLD_ROWS - VIEWPORT_ROWS));

  const playerVX = px - startX;
  const playerVY = py - startY;

  const grid = useMemo(() => {
    const rows = [];
    for (let vy = 0; vy < VIEWPORT_ROWS; vy++) {
      const cells = [];
      for (let vx = 0; vx < VIEWPORT_COLS; vx++) {
        const wx = startX + vx,
          wy = startY + vy;
        const tile = getEffectiveTile(world, wx, wy);
        const base = world.tiles[wy]?.[wx] ?? TILES.VOID;
        cells.push({ tile, base, vx, vy, wx, wy });
      }
      rows.push(cells);
    }
    return rows;
  }, [world, startX, startY]);

  const visibleEnemies = enemies
    .map((e) => ({ ...e, vx: e.x - startX, vy: e.y - startY }))
    .filter(
      (e) =>
        e.vx >= 0 && e.vy >= 0 && e.vx < VIEWPORT_COLS && e.vy < VIEWPORT_ROWS,
    );

  const visibleParticles = particles
    .map((p) => ({ ...p, vx: p.x - startX, vy: p.y - startY }))
    .filter(
      (p) =>
        p.vx >= 0 && p.vy >= 0 && p.vx < VIEWPORT_COLS && p.vy < VIEWPORT_ROWS,
    );

  return (
    <View
      style={[
        styles.world,
        { width: VIEWPORT_COLS * T, height: VIEWPORT_ROWS * T },
      ]}
    >
      {grid.map((row, ri) => (
        <View key={ri} style={styles.row}>
          {row.map(({ tile, base, vx, vy }) => {
            const bgColor = TILE_COLORS[base] || "#0a0a0f";
            const emoji = TILE_EMOJI[tile];
            const isWater = base === TILES.WATER;
            const isSand = base === TILES.SAND;
            const accent = TILE_ACCENT[base];
            const hasPlayer = vx === playerVX && vy === playerVY;
            const enemy = visibleEnemies.find(
              (e) => e.vx === vx && e.vy === vy,
            );

            return (
              <View
                key={vx}
                style={[
                  styles.tile,
                  { width: T, height: T, backgroundColor: bgColor },
                ]}
              >
                {/* Ground detail */}
                {!emoji && accent && !hasPlayer && !enemy && (
                  <View style={[styles.dot, { backgroundColor: accent }]} />
                )}

                {/* Water shimmer */}
                {isWater && <View style={styles.waterShimmer} />}

                {/* Sand grain */}
                {isSand && <View style={styles.sandGrain} />}

                {/* Object emoji */}
                {emoji && !hasPlayer && !enemy && (
                  <Text style={[styles.emoji, { fontSize: T * 0.58 }]}>
                    {emoji}
                  </Text>
                )}

                {/* Enemy */}
                {enemy && !hasPlayer && (
                  <View style={styles.entityCell}>
                    <Text style={[styles.emoji, { fontSize: T * 0.55 }]}>
                      {ENEMY_EMOJI[enemy.type] || "👾"}
                    </Text>
                    <View style={styles.hpBg}>
                      <View
                        style={[
                          styles.hpFill,
                          {
                            width: `${(enemy.hp / enemy.maxHp) * 100}%`,
                            backgroundColor:
                              enemy.hp / enemy.maxHp > 0.5
                                ? "#44cc44"
                                : enemy.hp / enemy.maxHp > 0.25
                                  ? "#ffaa22"
                                  : "#ee4455",
                          },
                        ]}
                      />
                    </View>
                  </View>
                )}

                {/* Player */}
                {hasPlayer && (
                  <View style={styles.entityCell}>
                    <Text style={[styles.emoji, { fontSize: T * 0.62 }]}>
                      {direction === "left" ? "🚶" : "🧍"}
                    </Text>
                    <View style={styles.playerGlow} />
                  </View>
                )}

                {/* Top highlight */}
                <View style={styles.highlight} />
              </View>
            );
          })}
        </View>
      ))}

      {/* Damage particles */}
      {visibleParticles.map((p) => (
        <View
          key={p.id}
          pointerEvents="none"
          style={[
            styles.particle,
            { left: p.vx * T + T * 0.1, top: p.vy * T - 8 },
          ]}
        >
          <Text style={[styles.particleText, { color: p.color }]}>
            {p.text}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  world: { position: "relative", flexDirection: "column" },
  row: { flexDirection: "row" },
  tile: {
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    borderRightWidth: 0.5,
    borderBottomWidth: 0.5,
    borderColor: "rgba(0,0,0,0.2)",
  },
  dot: { width: 4, height: 4, borderRadius: 2, opacity: 0.4 },
  waterShimmer: {
    position: "absolute",
    bottom: 3,
    left: 3,
    right: 3,
    height: 2,
    backgroundColor: "rgba(100,170,255,0.45)",
    borderRadius: 1,
  },
  sandGrain: {
    position: "absolute",
    top: 4,
    right: 4,
    width: 3,
    height: 3,
    borderRadius: 1,
    backgroundColor: "rgba(255,255,180,0.35)",
  },
  emoji: { textAlign: "center" },
  entityCell: {
    position: "absolute",
    inset: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  hpBg: {
    position: "absolute",
    bottom: 1,
    left: 1,
    right: 1,
    height: 2,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 1,
  },
  hpFill: { height: "100%", borderRadius: 1 },
  playerGlow: {
    position: "absolute",
    inset: -2,
    backgroundColor: "rgba(100,180,255,0.1)",
    borderRadius: 4,
  },
  highlight: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  particle: { position: "absolute", zIndex: 50 },
  particleText: {
    fontSize: 11,
    fontWeight: "900",
    textShadowColor: "#000",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});
