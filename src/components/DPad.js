import React, { useCallback } from "react";
import { View, TouchableOpacity, StyleSheet, Text } from "react-native";
import * as Haptics from "expo-haptics";

const D = 44; // dpad button size
const A = 48; // action button size

export default function DPad({ onMove, onAction, onInventory, onCraft }) {
  const move = useCallback(
    (dx, dy) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onMove(dx, dy);
    },
    [onMove],
  );

  const tap = useCallback((fn) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    fn();
  }, []);

  return (
    <View style={styles.root}>
      {/* ── D-PAD ── */}
      <View style={styles.dpad}>
        {/* Row: UP */}
        <View style={styles.dRow}>
          <View style={styles.gap} />
          <DBtn icon="▲" onPress={() => move(0, -1)} />
          <View style={styles.gap} />
        </View>
        {/* Row: LEFT · MID · RIGHT */}
        <View style={styles.dRow}>
          <DBtn icon="◄" onPress={() => move(-1, 0)} />
          <View style={styles.dMid} />
          <DBtn icon="►" onPress={() => move(1, 0)} />
        </View>
        {/* Row: DOWN */}
        <View style={styles.dRow}>
          <View style={styles.gap} />
          <DBtn icon="▼" onPress={() => move(0, 1)} />
          <View style={styles.gap} />
        </View>
      </View>

      {/* ── DIVIDER ── */}
      {/* <View style={styles.divider} /> */}

      {/* ── ACTION BUTTONS ── */}
      <View style={styles.actions}>
        <View style={styles.aRow}>
          <ABtn
            emoji="⚡"
            label="ACT"
            color="#44cc77"
            onPress={() => tap(onAction)}
          />
          <ABtn
            emoji="🎒"
            label="BAG"
            color="#3388ff"
            onPress={() => tap(onInventory)}
          />
        </View>
        <View style={styles.aRow}>
          <ABtn
            emoji="⚒️"
            label="CRAFT"
            color="#aa55ff"
            onPress={() => tap(onCraft)}
          />
        </View>
      </View>
    </View>
  );
}

function DBtn({ icon, onPress }) {
  return (
    <TouchableOpacity style={styles.dBtn} onPress={onPress} activeOpacity={0.4}>
      <Text style={styles.dIcon}>{icon}</Text>
    </TouchableOpacity>
  );
}

function ABtn({ emoji, label, color, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.aBtn, { borderColor: color + "aa" }]}
      onPress={onPress}
      activeOpacity={0.5}
    >
      <Text style={styles.aEmoji}>{emoji}</Text>
      <Text style={[styles.aLabel, { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
    gap: 10,
  },

  // D-pad
  dpad: { alignItems: "center" },
  dRow: { flexDirection: "row", alignItems: "center" },
  gap: { width: D, height: D },
  dMid: { width: D * 0.5, height: D },
  dBtn: {
    width: D,
    height: D,
    backgroundColor: "#111122",
    borderWidth: 1.5,
    borderColor: "#1e1e36",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  dIcon: { color: "#7777aa", fontSize: 14, fontWeight: "900" },

  divider: { width: "80%", height: 1, backgroundColor: "#111128" },

  // Action buttons
  actions: { alignItems: "flex-end", gap: 10 },
  aRow: { flexDirection: "row", gap: 8 },
  aBtn: {
    width: A,
    height: A,
    borderRadius: A / 2,
    borderWidth: 2,
    backgroundColor: "#0c0c1c",
    alignItems: "center",
    justifyContent: "center",
  },
  aEmoji: { fontSize: 17 },
  aLabel: { fontSize: 6, fontWeight: "900", letterSpacing: 0.5, marginTop: 1 },
});
