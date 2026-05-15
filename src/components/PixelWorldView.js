import React, {
  useMemo,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import {
  TILE_COLORS,
  TILE_ACCENT,
  TILES,
  WORLD_COLS,
  WORLD_ROWS,
} from "../data/constants";
import { getEffectiveTile } from "../engine/worldGen";
import {
  PlayerSprite,
  EnemySprite,
  KillExplosion,
  ItemPickup,
  DamageNumber,
} from "./AnimatedSprites";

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

const ENEMY_EMOJI = { slime: "🟢", goblin: "👺", bat: "🦇", troll: "👹" };

let _animId = 1;

const VCOLS = 15;
const VROWS = 10;

export default function PixelWorldView({
  world,
  player,
  enemies = [],
  isNight,
  lastAction,
  containerWidth,
  containerHeight,
}) {
  if (!world || !containerWidth || !containerHeight) return null;

  // Tile size fills the container exactly
  const T = Math.floor(
    Math.min(containerWidth / VCOLS, containerHeight / VROWS),
  );
  const worldW = T * VCOLS;
  const worldH = T * VROWS;

  const { x: px, y: py, direction, moving } = player;
  const halfC = Math.floor(VCOLS / 2);
  const halfR = Math.floor(VROWS / 2);
  const startX = Math.max(0, Math.min(px - halfC, WORLD_COLS - VCOLS));
  const startY = Math.max(0, Math.min(py - halfR, WORLD_ROWS - VROWS));
  const playerVX = px - startX;
  const playerVY = py - startY;

  const [explosions, setExplosions] = useState([]);
  const [pickups, setPickups] = useState([]);
  const [damageNums, setDamageNums] = useState([]);
  const [hitEnemyIds, setHitEnemyIds] = useState(new Set());
  const [isAttacking, setIsAttacking] = useState(false);
  const prevHps = useRef({});
  const prevActionRef = useRef(null);

  const shakeX = useRef(new Animated.Value(0)).current;
  const shakeY = useRef(new Animated.Value(0)).current;

  const shake = useCallback((n = 5) => {
    Animated.sequence([
      Animated.timing(shakeX, {
        toValue: n,
        duration: 40,
        useNativeDriver: true,
      }),
      Animated.timing(shakeX, {
        toValue: -n,
        duration: 40,
        useNativeDriver: true,
      }),
      Animated.timing(shakeX, {
        toValue: n / 2,
        duration: 40,
        useNativeDriver: true,
      }),
      Animated.timing(shakeX, {
        toValue: 0,
        duration: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Detect HP changes on enemies
  useEffect(() => {
    const hits = new Set();
    enemies.forEach((e) => {
      const prev = prevHps.current[e.id];
      if (prev !== undefined && e.hp < prev) {
        const dmg = Math.round(prev - e.hp);
        hits.add(e.id);
        const vx = e.x - startX;
        const vy = e.y - startY;
        setDamageNums((d) => [
          ...d,
          { id: _animId++, x: vx, y: vy, value: `-${dmg}`, color: "#ff4444" },
        ]);
        shake(4);
        setIsAttacking(true);
        setTimeout(() => setIsAttacking(false), 200);
      }
      prevHps.current[e.id] = e.hp;
    });
    if (hits.size) {
      setHitEnemyIds(hits);
      setTimeout(() => setHitEnemyIds(new Set()), 200);
    }
  }, [enemies, startX, startY]);

  // lastAction events
  useEffect(() => {
    if (!lastAction || lastAction === prevActionRef.current) return;
    prevActionRef.current = lastAction;
    const { type, data } = lastAction;
    if (type === "kill") {
      const vx = data.x - startX;
      const vy = data.y - startY;
      setExplosions((e) => [...e, { id: _animId++, x: vx, y: vy }]);
      setPickups((p) => [
        ...p,
        {
          id: _animId++,
          x: vx,
          y: vy - 1,
          emoji: "⭐",
          text: `+${data.xp} XP`,
        },
      ]);
      shake(8);
    }
    if (type === "pickup") {
      setPickups((p) => [
        ...p,
        {
          id: _animId++,
          x: data.x,
          y: data.y,
          emoji: data.emoji,
          text: `+${data.qty} ${data.name}`,
        },
      ]);
    }
    if (type === "damage_player") {
      shake(10);
      setDamageNums((d) => [
        ...d,
        {
          id: _animId++,
          x: playerVX,
          y: playerVY,
          value: `-${data.amount} HP`,
          color: "#ff2222",
        },
      ]);
    }
  }, [lastAction]);

  const grid = useMemo(() => {
    const rows = [];
    for (let vy = 0; vy < VROWS; vy++) {
      const cells = [];
      for (let vx = 0; vx < VCOLS; vx++) {
        const wx = startX + vx,
          wy = startY + vy;
        const tile = getEffectiveTile(world, wx, wy);
        const base = world.tiles[wy]?.[wx] ?? TILES.VOID;
        cells.push({ tile, base, vx, vy });
      }
      rows.push(cells);
    }
    return rows;
  }, [world, startX, startY]);

  const visEnemy = enemies
    .map((e) => ({ ...e, vx: e.x - startX, vy: e.y - startY }))
    .filter((e) => e.vx >= 0 && e.vy >= 0 && e.vx < VCOLS && e.vy < VROWS);

  return (
    <View
      style={{
        width: worldW,
        height: worldH,
        overflow: "hidden",
        backgroundColor: "#0a0a0f",
      }}
    >
      <Animated.View
        style={[
          { width: worldW, height: worldH, position: "relative" },
          { transform: [{ translateX: shakeX }, { translateY: shakeY }] },
        ]}
      >
        {/* Tile rows */}
        {grid.map((row, ri) => (
          <View key={ri} style={{ flexDirection: "row" }}>
            {row.map(({ tile, base, vx, vy }) => {
              const bg = TILE_COLORS[base] || "#0a0a0f";
              const emoji = TILE_EMOJI[tile];
              const accent = TILE_ACCENT[base];
              const isWater = base === TILES.WATER;
              const isSand = base === TILES.SAND;
              const hasPlayer = vx === playerVX && vy === playerVY;
              const enemy = visEnemy.find((e) => e.vx === vx && e.vy === vy);

              return (
                <View
                  key={vx}
                  style={{
                    width: T,
                    height: T,
                    backgroundColor: bg,
                    overflow: "hidden",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRightWidth: 0.5,
                    borderBottomWidth: 0.5,
                    borderColor: "rgba(0,0,0,0.2)",
                  }}
                >
                  {/* Ground accent */}
                  {!emoji && accent && !hasPlayer && !enemy && (
                    <View
                      style={{
                        width: 4,
                        height: 4,
                        borderRadius: 2,
                        backgroundColor: accent,
                        opacity: 0.4,
                      }}
                    />
                  )}
                  {/* Water shimmer */}
                  {isWater && (
                    <View
                      style={{
                        position: "absolute",
                        bottom: 3,
                        left: 3,
                        right: 3,
                        height: 2,
                        backgroundColor: "rgba(100,170,255,0.45)",
                        borderRadius: 1,
                      }}
                    />
                  )}
                  {/* Sand grain */}
                  {isSand && (
                    <View
                      style={{
                        position: "absolute",
                        top: 4,
                        right: 4,
                        width: 3,
                        height: 3,
                        borderRadius: 1,
                        backgroundColor: "rgba(255,255,180,0.35)",
                      }}
                    />
                  )}
                  {/* Tile object */}
                  {emoji && !hasPlayer && !enemy && (
                    <Text style={{ fontSize: T * 0.58, textAlign: "center" }}>
                      {emoji}
                    </Text>
                  )}
                  {/* Enemy */}
                  {enemy && !hasPlayer && (
                    <View style={StyleSheet.absoluteFill}>
                      <EnemySprite
                        enemy={enemy}
                        tileSize={T}
                        justHit={hitEnemyIds.has(enemy.id)}
                      />
                    </View>
                  )}
                  {/* Player */}
                  {hasPlayer && (
                    <View
                      style={[
                        StyleSheet.absoluteFill,
                        { alignItems: "center", justifyContent: "center" },
                      ]}
                    >
                      <PlayerSprite
                        direction={direction}
                        moving={moving}
                        attacking={isAttacking}
                        tileSize={T}
                      />
                    </View>
                  )}
                  {/* Pixel highlight */}
                  <View
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: 1,
                      backgroundColor: "rgba(255,255,255,0.06)",
                    }}
                  />
                </View>
              );
            })}
          </View>
        ))}

        {/* Overlay animations */}
        {explosions.map((ex) => (
          <KillExplosion
            key={ex.id}
            x={ex.x}
            y={ex.y}
            tileSize={T}
            onDone={() => setExplosions((e) => e.filter((x) => x.id !== ex.id))}
          />
        ))}
        {pickups.map((p) => (
          <ItemPickup
            key={p.id}
            x={p.x}
            y={p.y}
            emoji={p.emoji}
            text={p.text}
            tileSize={T}
            onDone={() => setPickups((a) => a.filter((x) => x.id !== p.id))}
          />
        ))}
        {damageNums.map((d) => (
          <DamageNumber
            key={d.id}
            x={d.x}
            y={d.y}
            value={d.value}
            color={d.color}
            tileSize={T}
            onDone={() => setDamageNums((a) => a.filter((x) => x.id !== d.id))}
          />
        ))}
      </Animated.View>

      {/* Night overlay */}
      {isNight && (
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: "rgba(0,0,30,0.42)" },
          ]}
          pointerEvents="none"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({});
