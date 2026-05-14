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
import { generateWorld } from "../engine/worldGen";
import {
  PALETTE,
  TILE_HARVESTABLE,
  TILES,
  WORLD_COLS,
  WORLD_ROWS,
} from "../data/constants";
import { getEffectiveTile } from "../engine/worldGen";
import HUD from "../components/HUD";
import DPad from "../components/DPad";
import PixelWorldView from "../components/PixelWorldView";

const { width: SW } = Dimensions.get("window");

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

  // Game loop
  useEffect(() => {
    tickRef.current = setInterval(() => dispatch({ type: "GAME_TICK" }), 100);
    return () => clearInterval(tickRef.current);
  }, []);

  // Game over
  useEffect(() => {
    if (state.gameOver) {
      clearInterval(tickRef.current);
      Alert.alert(
        "💀 Game Over",
        `Day ${state.day} · Level ${state.player.level}`,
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

    // Check for adjacent enemy first
    const adjEnemy = state.enemies.find(
      (e) =>
        Math.abs(e.x - tx) + Math.abs(e.y - ty) <= 1 ||
        (e.x === tx && e.y === ty),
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
      // Try harvesting self tile or use hotbar item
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
  const handleSelectHotbar = useCallback(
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

  if (!state.world) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingAnim}>⚙️</Text>
        <Text style={styles.loadingText}>Generating world...</Text>
      </View>
    );
  }

  // Sky color based on time of day
  const { timeOfDay, isNight } = state;
  const skyColor = getSkyColor(timeOfDay);

  return (
    <View
      style={[
        styles.root,
        { paddingTop: insets.top, backgroundColor: skyColor },
      ]}
    >
      {/* HUD */}
      <HUD
        player={state.player}
        hotbar={state.hotbar}
        selectedHotbar={state.selectedHotbar}
        inventory={state.inventory}
        messages={state.messages}
        day={state.day}
        isNight={isNight}
        onSelectHotbar={handleSelectHotbar}
        onPause={handlePause}
      />

      {/* World */}
      <View style={styles.worldWrap}>
        <PixelWorldView
          world={state.world}
          player={state.player}
          enemies={state.enemies}
          particles={state.particles}
          isNight={isNight}
          timeOfDay={timeOfDay}
        />

        {/* Night overlay */}
        {isNight && <View style={styles.nightOverlay} pointerEvents="none" />}

        {/* Quest button */}
        <TouchableOpacity
          style={styles.questBtn}
          onPress={() => navigation.navigate("Quests")}
        >
          <Text style={styles.questBtnText}>📋</Text>
        </TouchableOpacity>

        {/* Pause button */}
        <TouchableOpacity style={styles.pauseBtn} onPress={handlePause}>
          <Text style={styles.pauseBtnText}>⏸</Text>
        </TouchableOpacity>
      </View>

      {/* D-Pad */}
      <DPad
        onMove={handleMove}
        onAction={handleAction}
        onInventory={handleInventory}
        onCraft={handleCraft}
      />

      {/* Pause Modal */}
      <Modal visible={paused} transparent animationType="fade">
        <View style={styles.pauseOverlay}>
          <View style={styles.pausePanel}>
            <Text style={styles.pauseTitle}>⏸ PAUSED</Text>
            <Text style={styles.pauseStats}>
              Day {state.day} · Level {state.player.level} · XP{" "}
              {state.player.xp}
            </Text>
            <TouchableOpacity style={styles.pauseBtn2} onPress={handleResume}>
              <Text style={styles.pauseBtn2Text}>▶ Resume</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.pauseBtn2, styles.pauseBtn2Red]}
              onPress={() => {
                handleResume();
                navigation.navigate("Title");
              }}
            >
              <Text style={[styles.pauseBtn2Text, { color: PALETTE.red }]}>
                ⌂ Main Menu
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function getSkyColor(t) {
  // t: 0=dawn, 0.25=morning, 0.5=noon, 0.75=dusk, 1=night
  if (t < 0.1 || t > 0.9) return "#0a0a1a"; // night
  if (t < 0.2) return "#1a1a3a"; // pre-dawn
  if (t < 0.35) return "#ffa040"; // sunrise
  if (t < 0.55) return "#87ceeb"; // day
  if (t < 0.65) return "#ff6030"; // sunset
  return "#1a0a2a"; // twilight
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: PALETTE.bg,
  },
  loadingAnim: { fontSize: 40, marginBottom: 12 },
  loadingText: {
    color: PALETTE.accent,
    fontSize: 16,
    letterSpacing: 2,
    fontWeight: "700",
  },
  worldWrap: { flex: 1, overflow: "hidden", position: "relative" },
  nightOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,30,0.45)",
  },
  questBtn: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(0,0,0,0.55)",
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: PALETTE.border,
  },
  questBtnText: { fontSize: 20 },
  pauseBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(0,0,0,0.55)",
    borderRadius: 20,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: PALETTE.border,
  },
  pauseBtnText: { fontSize: 18, color: PALETTE.textPrim },
  pauseOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    alignItems: "center",
    justifyContent: "center",
  },
  pausePanel: {
    backgroundColor: PALETTE.bgPanel,
    borderRadius: 16,
    padding: 28,
    borderWidth: 1,
    borderColor: PALETTE.border,
    width: 260,
    alignItems: "center",
    gap: 14,
  },
  pauseTitle: {
    color: PALETTE.textPrim,
    fontSize: 22,
    fontWeight: "900",
    letterSpacing: 3,
  },
  pauseStats: { color: PALETTE.textSec, fontSize: 12 },
  pauseBtn2: {
    borderWidth: 1,
    borderColor: PALETTE.borderBright,
    borderRadius: 8,
    paddingVertical: 12,
    width: "100%",
    alignItems: "center",
  },
  pauseBtn2Red: { borderColor: PALETTE.red + "66" },
  pauseBtn2Text: { color: PALETTE.textPrim, fontSize: 15, fontWeight: "700" },
});
