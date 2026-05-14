import React, { useEffect, useCallback, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Alert,
  Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GameProvider, useGame } from "../engine/gameState";
import { generateWorld, getEffectiveTile } from "../engine/worldGen";
import { PALETTE, TILE_HARVESTABLE, TILES } from "../data/constants";
import HUD from "../components/HUD";
import DPad from "../components/DPad";
import PixelWorldView from "../components/PixelWorldView";

const { width: SW, height: SH } = Dimensions.get("window");

export default function GameScreenWrapper({ navigation }) {
  return (
    <GameProvider>
      <GameScreenInner navigation={navigation} />
    </GameProvider>
  );
}

function GameScreenInner({ navigation }) {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useGame();
  const tickRef = useRef(null);
  const [paused, setPaused] = useState(false);

  // Init world
  useEffect(() => {
    const world = generateWorld(Math.floor(Math.random() * 99999));
    dispatch({ type: "INIT_WORLD", world });
  }, []);

  // Game loop — 100ms tick
  useEffect(() => {
    tickRef.current = setInterval(() => dispatch({ type: "GAME_TICK" }), 100);
    return () => clearInterval(tickRef.current);
  }, []);

  // Game over alert
  useEffect(() => {
    if (state.gameOver) {
      clearInterval(tickRef.current);
      Alert.alert(
        "💀 Game Over",
        `Day ${state.day}  ·  Level ${state.player.level}`,
        [
          { text: "↺ Try Again", onPress: () => navigation.replace("Game") },
          { text: "⌂ Main Menu", onPress: () => navigation.navigate("Title") },
        ],
      );
    }
  }, [state.gameOver]);

  const handleMove = useCallback(
    (dx, dy) => {
      dispatch({ type: "MOVE_PLAYER", dx, dy });
    },
    [dispatch],
  );

  const handleAction = useCallback(() => {
    if (!state.world) return;
    const { player } = state;
    const dirs = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    const [ddx, ddy] = dirs[player.direction] || [0, 1];
    const tx = player.x + ddx,
      ty = player.y + ddy;

    // Attack adjacent enemy first
    const adjEnemy = state.enemies.find(
      (e) =>
        (e.x === tx && e.y === ty) ||
        Math.abs(e.x - player.x) + Math.abs(e.y - player.y) <= 1,
    );
    if (adjEnemy) {
      dispatch({ type: "ATTACK_ENEMY", enemyId: adjEnemy.id });
      return;
    }

    const tile = getEffectiveTile(state.world, tx, ty);
    if (TILE_HARVESTABLE[tile]) {
      dispatch({ type: "HARVEST", x: tx, y: ty });
    } else if (tile === TILES.CRAFTING_TABLE) {
      navigation.navigate("Crafting", { station: "crafting_table" });
    } else if (tile === TILES.FURNACE) {
      navigation.navigate("Crafting", { station: "furnace" });
    } else if (tile === TILES.CHEST) {
      dispatch({
        type: "ADD_MESSAGE",
        text: "📦 Chest is empty.",
        color: PALETTE.amber,
      });
    } else {
      const selfTile = getEffectiveTile(state.world, player.x, player.y);
      if (TILE_HARVESTABLE[selfTile]) {
        dispatch({ type: "HARVEST", x: player.x, y: player.y });
      } else {
        const selId = state.hotbar[state.selectedHotbar];
        if (selId) dispatch({ type: "USE_ITEM", itemId: selId });
        else
          dispatch({
            type: "ADD_MESSAGE",
            text: "Nothing to do here.",
            color: PALETTE.textSec,
          });
      }
    }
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

  const { timeOfDay, isNight } = state;
  const skyColor = getSkyColor(timeOfDay || 0);

  if (!state.world) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadEmoji}>⚙️</Text>
        <Text style={styles.loadText}>Generating world...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: skyColor }]}>
      {/* TOP HUD — full width */}
      <HUD
        player={state.player}
        hotbar={state.hotbar}
        selectedHotbar={state.selectedHotbar}
        inventory={state.inventory}
        messages={state.messages}
        day={state.day}
        isNight={isNight}
        onSelectHotbar={handleHotbar}
        onPause={handlePause}
      />

      {/* MAIN ROW: DPad | World | Side Panel */}
      <View style={styles.mainRow}>
        {/* LEFT — D-Pad */}
        <View style={[styles.leftPanel, { paddingLeft: insets.left + 6 }]}>
          <DPad
            onMove={handleMove}
            onAction={handleAction}
            onInventory={handleInventory}
            onCraft={handleCraft}
          />
        </View>

        {/* CENTER — World */}
        <View style={styles.worldWrap}>
          <PixelWorldView
            world={state.world}
            player={state.player}
            enemies={state.enemies}
            particles={state.particles}
            isNight={isNight}
            timeOfDay={timeOfDay}
          />
          {isNight && <View style={styles.nightOverlay} pointerEvents="none" />}
        </View>

        {/* RIGHT — Mini info panel */}
        <View style={[styles.rightPanel, { paddingRight: insets.right + 6 }]}>
          <MiniPanel state={state} navigation={navigation} />
        </View>
      </View>

      {/* Pause Modal */}
      <Modal visible={paused} transparent animationType="fade">
        <View style={styles.pauseBg}>
          <View style={styles.pauseBox}>
            <Text style={styles.pauseTitle}>⏸ PAUSED</Text>
            <Text style={styles.pauseSub}>
              Day {state.day} · Level {state.player.level}
            </Text>
            <PauseBtn
              label="▶  Resume"
              onPress={handleResume}
              color={PALETTE.green}
            />
            <PauseBtn
              label="📋  Quests"
              onPress={() => {
                handleResume();
                navigation.navigate("Quests");
              }}
              color={PALETTE.accent}
            />
            <PauseBtn
              label="🗺️  World Map"
              onPress={() => {
                handleResume();
                navigation.navigate("Map");
              }}
              color={PALETTE.blue}
            />
            <PauseBtn
              label="⌂  Main Menu"
              onPress={() => {
                handleResume();
                navigation.navigate("Title");
              }}
              color={PALETTE.red}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ── Mini right-side panel ────────────────────────────────
function MiniPanel({ state, navigation }) {
  const activeQuests = state.quests.filter((q) => !q.claimed);
  const readyQuests = state.quests.filter((q) => q.done && !q.claimed);
  const enemies = state.enemies;

  return (
    <View style={styles.miniPanel}>
      {/* Enemy counter */}
      <View style={styles.miniCard}>
        <Text style={styles.miniCardTitle}>⚔️ ENEMIES</Text>
        {enemies.length === 0 ? (
          <Text style={styles.miniDim}>None nearby</Text>
        ) : (
          enemies.slice(0, 4).map((e) => (
            <View key={e.id} style={styles.enemyRow}>
              <Text style={styles.enemyEmoji}>
                {{ slime: "🟢", goblin: "👺", bat: "🦇", troll: "👹" }[e.type]}
              </Text>
              <View style={styles.enemyHpTrack}>
                <View
                  style={[
                    styles.enemyHpFill,
                    {
                      width: `${(e.hp / e.maxHp) * 100}%`,
                      backgroundColor:
                        e.hp / e.maxHp > 0.5 ? PALETTE.green : PALETTE.red,
                    },
                  ]}
                />
              </View>
            </View>
          ))
        )}
      </View>

      {/* Quest tracker */}
      <View style={styles.miniCard}>
        <Text style={styles.miniCardTitle}>📋 QUESTS</Text>
        {readyQuests.length > 0 && (
          <Text style={[styles.miniDim, { color: PALETTE.amber }]}>
            ✅ {readyQuests.length} ready to claim!
          </Text>
        )}
        {activeQuests.slice(0, 2).map((q) => (
          <View key={q.id} style={styles.questRow}>
            <Text style={styles.questName} numberOfLines={1}>
              {q.title}
            </Text>
            <Text style={styles.questProg}>
              {q.progress}/{q.goal.amount}
            </Text>
          </View>
        ))}
      </View>

      {/* XP / Stats */}
      <View style={styles.miniCard}>
        <Text style={styles.miniCardTitle}>⭐ STATS</Text>
        <Text style={styles.miniStat}>🏆 Level {state.player.level}</Text>
        <Text style={styles.miniStat}>
          ⭐ XP {state.player.xp}/{state.player.level * 100}
        </Text>
        <Text style={styles.miniStat}>
          📦 Items {Object.keys(state.inventory).length}
        </Text>
      </View>
    </View>
  );
}

function PauseBtn({ label, onPress, color }) {
  return (
    <TouchableOpacity
      style={[styles.pauseBtn, { borderColor: color + "88" }]}
      onPress={onPress}
    >
      <Text style={[styles.pauseBtnText, { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

function getSkyColor(t) {
  if (t < 0.08 || t > 0.92) return "#050510";
  if (t < 0.18) return "#1a1a3a";
  if (t < 0.32) return "#ff8833";
  if (t < 0.58) return "#5ba0d0";
  if (t < 0.68) return "#ff5522";
  return "#120820";
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: PALETTE.bg,
  },
  loadEmoji: { fontSize: 40, marginBottom: 12 },
  loadText: {
    color: PALETTE.accent,
    fontSize: 16,
    letterSpacing: 2,
    fontWeight: "700",
  },

  mainRow: { flex: 1, flexDirection: "row" },

  leftPanel: {
    justifyContent: "center",
    backgroundColor: "rgba(10,10,18,0.85)",
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRightWidth: 1,
    borderRightColor: PALETTE.border,
  },

  worldWrap: {
    flex: 1,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  nightOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,30,0.42)",
  },

  rightPanel: {
    width: 150,
    backgroundColor: "rgba(10,10,18,0.88)",
    borderLeftWidth: 1,
    borderLeftColor: PALETTE.border,
    paddingVertical: 8,
    paddingHorizontal: 6,
    gap: 8,
  },
  miniPanel: { flex: 1, gap: 8 },
  miniCard: {
    backgroundColor: PALETTE.bgCard,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: PALETTE.border,
    padding: 7,
    gap: 4,
  },
  miniCardTitle: {
    color: PALETTE.accent,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  miniDim: { color: PALETTE.textDim, fontSize: 9 },
  enemyRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  enemyEmoji: { fontSize: 12 },
  enemyHpTrack: {
    flex: 1,
    height: 4,
    backgroundColor: PALETTE.bgPanel,
    borderRadius: 2,
    overflow: "hidden",
  },
  enemyHpFill: { height: "100%", borderRadius: 2 },
  questRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  questName: { color: PALETTE.textSec, fontSize: 9, flex: 1 },
  questProg: { color: PALETTE.cyan, fontSize: 9, fontWeight: "700" },
  miniStat: { color: PALETTE.textSec, fontSize: 9 },

  pauseBg: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    alignItems: "center",
    justifyContent: "center",
  },
  pauseBox: {
    backgroundColor: PALETTE.bgPanel,
    borderRadius: 16,
    padding: 28,
    borderWidth: 1,
    borderColor: PALETTE.border,
    width: 280,
    alignItems: "center",
    gap: 10,
  },
  pauseTitle: {
    color: PALETTE.textPrim,
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: 3,
  },
  pauseSub: { color: PALETTE.textSec, fontSize: 12, marginBottom: 4 },
  pauseBtn: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 11,
    width: "100%",
    alignItems: "center",
  },
  pauseBtnText: { fontSize: 14, fontWeight: "700" },
});
