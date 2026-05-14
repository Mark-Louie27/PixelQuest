import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import {
  TILE_SIZE, VIEWPORT_COLS, VIEWPORT_ROWS,
  TILE_COLORS, TILE_ACCENT, TILES,
  WORLD_COLS, WORLD_ROWS,
} from '../data/constants';
import { getEffectiveTile } from '../engine/worldGen';

const { width: SW } = Dimensions.get('window');
const T = Math.floor(SW / VIEWPORT_COLS); // tile px

const TILE_EMOJI = {
  [TILES.TREE]:           '🌲',
  [TILES.ROCK]:           '🪨',
  [TILES.IRON_ORE]:       '⛏',
  [TILES.GOLD_ORE]:       '💛',
  [TILES.CHEST]:          '📦',
  [TILES.CRAFTING_TABLE]: '⚒️',
  [TILES.FURNACE]:        '🔥',
  [TILES.TALL_GRASS]:     '🌿',
  [TILES.FLOWER]:         '🌸',
  [TILES.MUSHROOM]:       '🍄',
  [TILES.SNOW]:           '❄️',
  [TILES.LAVA]:           '🌋',
  [TILES.WATER]:          null,
  [TILES.SAND]:           null,
  [TILES.GRASS]:          null,
  [TILES.DIRT]:           null,
};

// Player direction emoji
const PLAYER_EMOJI = { up:'🧍', down:'🧍', left:'🧍', right:'🧍' };

// Enemy type emoji
const ENEMY_EMOJI = {
  slime: '🟢', goblin: '👺', bat: '🦇', troll: '👹',
};

export default function PixelWorldView({ world, player, enemies = [], particles = [], isNight, timeOfDay }) {
  if (!world) return null;

  const { x: px, y: py, direction } = player;
  const halfC = Math.floor(VIEWPORT_COLS / 2);
  const halfR = Math.floor(VIEWPORT_ROWS / 2);
  const startX = Math.max(0, Math.min(px - halfC, WORLD_COLS - VIEWPORT_COLS));
  const startY = Math.max(0, Math.min(py - halfR, WORLD_ROWS - VIEWPORT_ROWS));

  const playerVX = px - startX;
  const playerVY = py - startY;

  // Build visible tile grid
  const grid = useMemo(() => {
    const rows = [];
    for (let vy = 0; vy < VIEWPORT_ROWS; vy++) {
      const cells = [];
      for (let vx = 0; vx < VIEWPORT_COLS; vx++) {
        const wx = startX + vx, wy = startY + vy;
        const tile = getEffectiveTile(world, wx, wy);
        const base = world.tiles[wy]?.[wx] ?? TILES.VOID;
        cells.push({ tile, base, vx, vy, wx, wy });
      }
      rows.push(cells);
    }
    return rows;
  }, [world, startX, startY]);

  // Map enemies to viewport coords
  const visibleEnemies = enemies
    .map(e => ({ ...e, vx: e.x - startX, vy: e.y - startY }))
    .filter(e => e.vx >= 0 && e.vy >= 0 && e.vx < VIEWPORT_COLS && e.vy < VIEWPORT_ROWS);

  // Map particles to viewport coords
  const visibleParticles = particles
    .map(p => ({ ...p, vx: p.x - startX, vy: p.y - startY }))
    .filter(p => p.vx >= 0 && p.vy >= 0 && p.vx < VIEWPORT_COLS && p.vy < VIEWPORT_ROWS);

  return (
    <View style={[styles.world, { width: VIEWPORT_COLS * T, height: VIEWPORT_ROWS * T }]}>
      {/* Tile grid */}
      {grid.map((row, ri) => (
        <View key={ri} style={styles.row}>
          {row.map(({ tile, base, vx, vy }) => {
            const bgColor = TILE_COLORS[base] || '#0a0a0f';
            const emoji   = TILE_EMOJI[tile];
            const isWater = base === TILES.WATER;
            const accent  = TILE_ACCENT[base];
            const hasPlayer  = vx === playerVX && vy === playerVY;
            const enemyHere  = visibleEnemies.find(e => e.vx === vx && e.vy === vy);

            return (
              <View key={vx} style={[styles.tile, { width: T, height: T, backgroundColor: bgColor }]}>
                {/* Accent dot */}
                {!emoji && accent && !hasPlayer && !enemyHere && (
                  <View style={[styles.dot, { backgroundColor: accent }]} />
                )}

                {/* Water shimmer */}
                {isWater && (
                  <View style={styles.waterShimmer} />
                )}

                {/* Sand grain */}
                {base === TILES.SAND && (
                  <View style={styles.sandGrain} />
                )}

                {/* Object emoji */}
                {emoji && !hasPlayer && !enemyHere && (
                  <Text style={[styles.tileEmoji, { fontSize: T * 0.6 }]}>{emoji}</Text>
                )}

                {/* Enemy */}
                {enemyHere && !hasPlayer && (
                  <View style={styles.entityCell}>
                    <Text style={[styles.entityEmoji, { fontSize: T * 0.55 }]}>
                      {ENEMY_EMOJI[enemyHere.type] || '👾'}
                    </Text>
                    {/* HP bar */}
                    <View style={styles.hpBarBg}>
                      <View style={[styles.hpBarFill, {
                        width: `${(enemyHere.hp / enemyHere.maxHp) * 100}%`,
                        backgroundColor: enemyHere.hp / enemyHere.maxHp > 0.5 ? '#44cc44' : enemyHere.hp / enemyHere.maxHp > 0.25 ? '#ffaa22' : '#ee4455',
                      }]} />
                    </View>
                  </View>
                )}

                {/* Player */}
                {hasPlayer && (
                  <View style={styles.entityCell}>
                    <Text style={[styles.entityEmoji, { fontSize: T * 0.62 }]}>
                      {direction === 'up' ? '🧍' : direction === 'left' ? '🚶' : '🧍'}
                    </Text>
                    {/* Player glow */}
                    <View style={styles.playerGlow} />
                  </View>
                )}

                {/* Tile top highlight */}
                <View style={styles.highlight} />
              </View>
            );
          })}
        </View>
      ))}

      {/* Particles overlay (absolute positioned) */}
      {visibleParticles.map(p => (
        <View
          key={p.id}
          pointerEvents="none"
          style={[styles.particle, { left: p.vx * T + T * 0.1, top: p.vy * T - 6 }]}
        >
          <Text style={[styles.particleText, { color: p.color }]}>{p.text}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  world: { position: 'relative', flexDirection: 'column' },
  row:   { flexDirection: 'row' },
  tile: {
    overflow: 'hidden',
    alignItems: 'center', justifyContent: 'center',
    position: 'relative',
    borderRightWidth: 0.5, borderBottomWidth: 0.5,
    borderColor: 'rgba(0,0,0,0.18)',
  },
  dot: { width: 4, height: 4, borderRadius: 2, opacity: 0.45 },
  waterShimmer: {
    position: 'absolute', bottom: 4, left: 4, right: 4, height: 2,
    backgroundColor: 'rgba(100,170,255,0.45)', borderRadius: 1,
  },
  sandGrain: {
    position: 'absolute', top: 5, right: 5,
    width: 3, height: 3, borderRadius: 1,
    backgroundColor: 'rgba(255,255,200,0.35)',
  },
  tileEmoji: { textAlign: 'center', lineHeight: undefined },
  entityCell: {
    position: 'absolute', inset: 0,
    alignItems: 'center', justifyContent: 'center',
  },
  entityEmoji: { textAlign: 'center' },
  hpBarBg: {
    position: 'absolute', bottom: 1, left: 2, right: 2, height: 2,
    backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 1,
  },
  hpBarFill: { height: '100%', borderRadius: 1 },
  playerGlow: {
    position: 'absolute', inset: -2,
    backgroundColor: 'rgba(100,180,255,0.12)',
    borderRadius: 4,
  },
  highlight: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  particle: {
    position: 'absolute',
    zIndex: 50,
  },
  particleText: {
    fontSize: 12, fontWeight: '900',
    textShadowColor: '#000', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2,
  },
});
