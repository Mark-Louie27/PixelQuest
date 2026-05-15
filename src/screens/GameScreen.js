import React, { useEffect, useCallback, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useGame } from "../engine/gameState";
import { generateWorld, getEffectiveTile } from "../engine/worldGen";
import { PALETTE, TILE_HARVESTABLE, TILES } from "../data/constants";
import { ITEMS } from "../data/items";
import HUD from "../components/HUD";
import DPad from "../components/DPad";
import PixelWorldView from "../components/PixelWorldView";

export default function GameScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useGame();
  const tickRef = useRef(null);
  const gameOverShownRef = useRef(false);
  const prevEnemiesRef = useRef([]);
  const prevHpRef = useRef(100);

  const [paused, setPaused] = useState(false);
  const [lastAction, setLastAction] = useState(null);
  const [worldSize, setWorldSize] = useState({ width: 0, height: 0 });

  // ── Init ─────────────────────────────────────────────────
  useEffect(() => {
    gameOverShownRef.current = false;
    prevEnemiesRef.current = [];
    prevHpRef.current = 100;
    dispatch({
      type: "INIT_WORLD",
      world: generateWorld(Math.floor(Math.random() * 99999)),
    });
  }, []);

  // ── Game loop ────────────────────────────────────────────
  useEffect(() => {
    tickRef.current = setInterval(() => dispatch({ type: "GAME_TICK" }), 100);
    return () => clearInterval(tickRef.current);
  }, []);

  // ── Game over (show once) ────────────────────────────────
  useEffect(() => {
    if (state.gameOver && !gameOverShownRef.current) {
      gameOverShownRef.current = true;
      clearInterval(tickRef.current);
      Alert.alert(
        "💀 GAME OVER",
        `Day ${state.day}  ·  Level ${state.player.level}`,
        [
          {
            text: "↺ Try Again",
            onPress: () => {
              gameOverShownRef.current = false;
              navigation.replace("Game");
            },
          },
          {
            text: "⌂ Menu",
            onPress: () => {
              gameOverShownRef.current = false;
              navigation.navigate("Title");
            },
          },
        ],
        { cancelable: false },
      );
    }
  }, [state.gameOver]);

  // ── Kill detection ───────────────────────────────────────
  useEffect(() => {
    prevEnemiesRef.current.forEach((pe) => {
      if (!state.enemies.find((e) => e.id === pe.id)) {
        setLastAction({
          type: "kill",
          data: { x: pe.x, y: pe.y, xp: pe.xpReward },
          _id: Date.now() + Math.random(),
        });
      }
    });
    prevEnemiesRef.current = state.enemies;
  }, [state.enemies]);

  // ── Player damage detection ──────────────────────────────
  useEffect(() => {
    const prev = prevHpRef.current;
    const curr = state.player.hp;
    if (curr < prev && prev - curr > 0.5) {
      setLastAction({
        type: "damage_player",
        data: { amount: Math.round(prev - curr) },
        _id: Date.now() + Math.random(),
      });
    }
    prevHpRef.current = curr;
  }, [state.player.hp]);

  // ── Handlers ─────────────────────────────────────────────
  const handleMove = useCallback(
    (dx, dy) => dispatch({ type: "MOVE_PLAYER", dx, dy }),
    [dispatch],
  );

  const handleAction = useCallback(() => {
    if (!state.world) return;
    const { player } = state;
    const dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    const [ddx, ddy] = dirs[player.direction] || [0, 1];
    const tx = player.x + ddx,
      ty = player.y + ddy;

    // Attack
    const enemy = state.enemies.find(
      (e) =>
        (e.x === tx && e.y === ty) ||
        Math.abs(e.x - player.x) + Math.abs(e.y - player.y) <= 1,
    );
    if (enemy) {
      dispatch({ type: "ATTACK_ENEMY", enemyId: enemy.id });
      return;
    }

    const tile = getEffectiveTile(state.world, tx, ty);

    if (TILE_HARVESTABLE[tile]) {
      const harv = TILE_HARVESTABLE[tile];
      const itm = ITEMS[harv.item];
      setLastAction({
        type: "pickup",
        data: {
          x: 7,
          y: 5,
          emoji: itm?.emoji || "📦",
          name: itm?.name || harv.item,
          qty: harv.min,
        },
        _id: Date.now() + Math.random(),
      });
      dispatch({ type: "HARVEST", x: tx, y: ty });
      return;
    }
    if (tile === TILES.CRAFTING_TABLE) {
      navigation.navigate("Crafting", { station: "crafting_table" });
      return;
    }
    if (tile === TILES.FURNACE) {
      navigation.navigate("Crafting", { station: "furnace" });
      return;
    }
    if (tile === TILES.CHEST) {
      dispatch({
        type: "ADD_MESSAGE",
        text: "📦 Chest is empty.",
        color: PALETTE.amber,
      });
      return;
    }

    // Self tile
    const selfTile = getEffectiveTile(state.world, player.x, player.y);
    if (TILE_HARVESTABLE[selfTile]) {
      const harv = TILE_HARVESTABLE[selfTile];
      const itm = ITEMS[harv.item];
      setLastAction({
        type: "pickup",
        data: {
          x: 7,
          y: 5,
          emoji: itm?.emoji || "🌿",
          name: itm?.name || harv.item,
          qty: harv.min,
        },
        _id: Date.now() + Math.random(),
      });
      dispatch({ type: "HARVEST", x: player.x, y: player.y });
      return;
    }

    const selId = state.hotbar[state.selectedHotbar];
    if (selId) dispatch({ type: "USE_ITEM", itemId: selId });
  }, [state, dispatch, navigation]);

  const handleInventory = useCallback(
    () => navigation.navigate("Inventory"),
    [navigation],
  );
  const handleCraft = useCallback(
    () => navigation.navigate("Crafting", { station: null }),
    [navigation],
  );
  const handleHotbar = useCallback(
    (i) => dispatch({ type: "SELECT_HOTBAR", index: i }),
    [dispatch],
  );
  const handlePause = () => {
    setPaused(true);
    dispatch({ type: "TOGGLE_PAUSE" });
  };
  const handleResume = () => {
    setPaused(false);
    dispatch({ type: "TOGGLE_PAUSE" });
  };

  const skyBg = getSkyColor(state.timeOfDay || 0);

  if (!state.world) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadEmoji}>⚙️</Text>
        <Text style={styles.loadText}>GENERATING WORLD...</Text>
        <View style={styles.loadBar}>
          <View style={styles.loadFill} />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: "#0c0c18" }]}>
      {/* ── TOP: Gameboy label ── */}
      <View style={styles.gbTop}>
        <View style={styles.gbDot} />
        <Text style={styles.gbLabel}>PIXEL QUEST</Text>
        <View style={styles.gbDot} />
      </View>

      {/* ── HUD ── */}
      <HUD
        player={state.player}
        hotbar={state.hotbar}
        selectedHotbar={state.selectedHotbar}
        inventory={state.inventory}
        messages={state.messages}
        day={state.day}
        isNight={state.isNight}
        onSelectHotbar={handleHotbar}
        onPause={handlePause}
      />

      {/* ── MAIN ROW ── */}
      <View style={styles.mainRow}>
        {/* LEFT PANEL — controls */}
        <View
          style={[styles.leftPanel, { paddingLeft: Math.max(insets.left, 6) }]}
        >
          <DPad
            onMove={handleMove}
            onAction={handleAction}
            onInventory={handleInventory}
            onCraft={handleCraft}
          />
        </View>

        {/* CENTER — world, measured so PixelWorldView can fill it exactly */}
        <View
          style={[styles.worldWrap, { backgroundColor: skyBg }]}
          onLayout={(e) => {
            const { width, height } = e.nativeEvent.layout;
            setWorldSize({ width, height });
          }}
        >
          <PixelWorldView
            world={state.world}
            player={state.player}
            enemies={state.enemies}
            isNight={state.isNight}
            timeOfDay={state.timeOfDay}
            lastAction={lastAction}
            containerWidth={worldSize.width}
            containerHeight={worldSize.height}
          />
        </View>

        {/* RIGHT PANEL — info */}
        <View
          style={[
            styles.rightPanel,
            { paddingRight: Math.max(insets.right, 6) },
          ]}
        >
          {/* LED */}
          <View style={styles.ledRow}>
            <View
              style={[
                styles.led,
                { backgroundColor: state.isNight ? "#4455ff" : "#44ff66" },
              ]}
            />
            <Text style={styles.ledText}>
              {state.isNight ? "NIGHT" : "DAY"}
            </Text>
          </View>

          {/* Enemies */}
          <InfoCard title="ENEMIES">
            {state.enemies.length === 0 ? (
              <Text style={styles.dimText}>NONE</Text>
            ) : (
              state.enemies.slice(0, 4).map((e) => (
                <View key={e.id} style={styles.enemyRow}>
                  <Text style={{ fontSize: 11 }}>
                    {
                      { slime: "🟢", goblin: "👺", bat: "🦇", troll: "👹" }[
                        e.type
                      ]
                    }
                  </Text>
                  <View style={styles.hpBg}>
                    <View
                      style={[
                        styles.hpFill,
                        {
                          width: `${(e.hp / e.maxHp) * 100}%`,
                          backgroundColor:
                            e.hp / e.maxHp > 0.5 ? "#44cc66" : "#ee3344",
                        },
                      ]}
                    />
                  </View>
                </View>
              ))
            )}
          </InfoCard>

          {/* Quests */}
          <InfoCard title="QUESTS">
            {state.quests
              .filter((q) => !q.claimed)
              .slice(0, 3)
              .map((q) => (
                <View key={q.id} style={styles.questRow}>
                  <Text
                    style={{
                      fontSize: 6,
                      color: q.done ? "#44cc66" : "#2a2a4a",
                    }}
                  >
                    ■
                  </Text>
                  <Text style={styles.questName} numberOfLines={1}>
                    {q.title}
                  </Text>
                  <Text style={styles.questProg}>
                    {q.progress}/{q.goal.amount}
                  </Text>
                </View>
              ))}
            {state.quests.some((q) => q.done && !q.claimed) && (
              <TouchableOpacity onPress={() => navigation.navigate("Quests")}>
                <Text style={styles.claimText}>▶ CLAIM REWARDS</Text>
              </TouchableOpacity>
            )}
          </InfoCard>

          {/* Stats */}
          <InfoCard title="STATS">
            <Text style={styles.statRow}>
              LVL {String(state.player.level).padStart(3, "0")}
            </Text>
            <Text style={styles.statRow}>
              ITM {String(Object.keys(state.inventory).length).padStart(3, "0")}
            </Text>
            <Text style={styles.statRow}>
              KIL{" "}
              {String(
                state.quests.find((q) => q.id === "q5")?.progress || 0,
              ).padStart(3, "0")}
            </Text>
          </InfoCard>
        </View>
      </View>

      {/* ── BOTTOM: Gameboy bar ── */}
      <View style={styles.gbBottom}>
        <View style={styles.gbBottomL}>
          <View style={styles.abBtn}>
            <Text style={styles.abTxt}>B</Text>
          </View>
          <View style={[styles.abBtn, { marginBottom: 6 }]}>
            <Text style={styles.abTxt}>A</Text>
          </View>
        </View>
        <View style={styles.gbBottomC}>
          <View style={styles.gbLogo}>
            <Text style={styles.gbLogoTxt}>● GAME ●</Text>
          </View>
        </View>
        <View style={styles.gbBottomR}>
          <TouchableOpacity style={styles.startBtn} onPress={handlePause}>
            <Text style={styles.startTxt}>START</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Pause Modal */}
      <Modal visible={paused} transparent animationType="fade">
        <View style={styles.pauseBg}>
          <View style={styles.pauseBox}>
            <Text style={styles.pauseTitle}>// PAUSED //</Text>
            <Text style={styles.pauseSub}>
              DAY {state.day} · LV{state.player.level}
            </Text>
            <View style={{ gap: 6, marginTop: 4 }}>
              <PItem label="▶  RESUME" color="#44cc66" onPress={handleResume} />
              <PItem
                label="📋  QUESTS"
                color="#aa55ff"
                onPress={() => {
                  handleResume();
                  navigation.navigate("Quests");
                }}
              />
              <PItem
                label="🗺️  ATLAS"
                color="#3388ff"
                onPress={() => {
                  handleResume();
                  navigation.navigate("Map");
                }}
              />
              <PItem
                label="⌂   MAIN MENU"
                color="#ee3344"
                onPress={() => {
                  handleResume();
                  navigation.navigate("Title");
                }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function InfoCard({ title, children }) {
  return (
    <View style={styles.infoCard}>
      <Text style={styles.infoTitle}>{title}</Text>
      {children}
    </View>
  );
}

function PItem({ label, onPress, color }) {
  return (
    <TouchableOpacity
      style={[styles.pItem, { borderLeftColor: color }]}
      onPress={onPress}
    >
      <Text style={[styles.pItemTxt, { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

function getSkyColor(t) {
  if (t < 0.08 || t > 0.92) return "#03030a";
  if (t < 0.18) return "#0d0d22";
  if (t < 0.32) return "#8b4010";
  if (t < 0.58) return "#2a6080";
  if (t < 0.68) return "#882808";
  return "#0a0518";
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#03030a",
    gap: 16,
  },
  loadEmoji: { fontSize: 40 },
  loadText: {
    color: "#2a2a6a",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 4,
    fontFamily: "monospace",
  },
  loadBar: {
    width: 160,
    height: 6,
    backgroundColor: "#111126",
    borderRadius: 3,
    overflow: "hidden",
  },
  loadFill: {
    width: "60%",
    height: "100%",
    backgroundColor: "#7c4dff",
    borderRadius: 3,
  },

  gbTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#0c0c18",
    paddingHorizontal: 14,
    paddingVertical: 3,
    borderBottomWidth: 1,
    borderBottomColor: "#111126",
  },
  gbDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#1a1a30" },
  gbLabel: {
    color: "#1e1e3a",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 4,
    fontFamily: "monospace",
  },

  mainRow: { flex: 1, flexDirection: "row" },

  leftPanel: {
    width: 160,
    backgroundColor: "#0c0c18",
    borderRightWidth: 2,
    borderRightColor: "#111126",
    alignItems: "center",
    justifyContent: "center",
  },

  worldWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },

  rightPanel: {
    width: 130,
    backgroundColor: "#0c0c18",
    borderLeftWidth: 2,
    borderLeftColor: "#111126",
    paddingVertical: 6,
    paddingHorizontal: 5,
    gap: 6,
  },
  ledRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 2,
  },
  led: { width: 8, height: 8, borderRadius: 4 },
  ledText: {
    color: "#2a2a4a",
    fontSize: 7,
    fontWeight: "900",
    letterSpacing: 1,
    fontFamily: "monospace",
  },

  infoCard: {
    backgroundColor: "#060610",
    borderRadius: 3,
    borderWidth: 1,
    borderColor: "#111126",
    padding: 5,
    gap: 3,
  },
  infoTitle: {
    color: "#2a2a4a",
    fontSize: 6,
    fontWeight: "900",
    letterSpacing: 2,
    fontFamily: "monospace",
    marginBottom: 2,
  },
  dimText: {
    color: "#1a1a2e",
    fontSize: 7,
    fontFamily: "monospace",
    textAlign: "center",
  },
  enemyRow: { flexDirection: "row", alignItems: "center", gap: 3 },
  hpBg: {
    flex: 1,
    height: 3,
    backgroundColor: "#111122",
    borderRadius: 1,
    overflow: "hidden",
  },
  hpFill: { height: "100%", borderRadius: 1 },
  questRow: { flexDirection: "row", alignItems: "center", gap: 2 },
  questName: {
    flex: 1,
    color: "#3a3a5a",
    fontSize: 6,
    fontFamily: "monospace",
  },
  questProg: {
    color: "#22ccbb",
    fontSize: 6,
    fontWeight: "700",
    fontFamily: "monospace",
  },
  claimText: {
    color: "#ffaa22",
    fontSize: 6,
    fontWeight: "900",
    letterSpacing: 0.5,
    fontFamily: "monospace",
    marginTop: 2,
  },
  statRow: {
    color: "#2a2a4a",
    fontSize: 7,
    fontFamily: "monospace",
    letterSpacing: 1,
  },

  gbBottom: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0c0c18",
    borderTopWidth: 1,
    borderTopColor: "#111126",
    paddingHorizontal: 20,
    paddingVertical: 5,
  },
  gbBottomL: { flex: 1, flexDirection: "row", gap: 8, alignItems: "center" },
  gbBottomC: { flex: 1, alignItems: "center" },
  gbBottomR: { flex: 1, alignItems: "flex-end" },
  abBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#111126",
    borderWidth: 1,
    borderColor: "#1e1e36",
    alignItems: "center",
    justifyContent: "center",
  },
  abTxt: {
    color: "#1e1e36",
    fontSize: 8,
    fontWeight: "900",
    fontFamily: "monospace",
  },
  gbLogo: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: "#111126",
    borderRadius: 2,
  },
  gbLogoTxt: {
    color: "#1a1a30",
    fontSize: 7,
    fontWeight: "900",
    letterSpacing: 2,
    fontFamily: "monospace",
  },
  startBtn: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    backgroundColor: "#111126",
    borderWidth: 1,
    borderColor: "#1e1e36",
    borderRadius: 2,
  },
  startTxt: {
    color: "#2a2a4a",
    fontSize: 7,
    fontWeight: "900",
    letterSpacing: 2,
    fontFamily: "monospace",
  },

  pauseBg: {
    flex: 1,
    backgroundColor: "rgba(0,0,5,0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  pauseBox: {
    backgroundColor: "#080812",
    borderWidth: 2,
    borderColor: "#7c4dff",
    borderRadius: 4,
    padding: 24,
    width: 260,
    gap: 10,
  },
  pauseTitle: {
    color: "#7c4dff",
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 3,
    textAlign: "center",
    fontFamily: "monospace",
  },
  pauseSub: {
    color: "#2a2a4a",
    fontSize: 9,
    textAlign: "center",
    letterSpacing: 2,
    fontFamily: "monospace",
  },
  pItem: {
    borderLeftWidth: 3,
    paddingLeft: 10,
    paddingVertical: 8,
    backgroundColor: "#0c0c18",
  },
  pItemTxt: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1,
    fontFamily: "monospace",
  },
});
