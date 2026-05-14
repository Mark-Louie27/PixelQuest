import React, { useCallback } from "react";
import { View, TouchableOpacity, StyleSheet, Text } from "react-native";
import * as Haptics from "expo-haptics";
import { PALETTE } from "../data/constants";

const BTN = 48;

export default function DPad({ onMove, onAction, onInventory, onCraft }) {
  const press = useCallback(
    (dx, dy) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onMove(dx, dy);
    },
    [onMove],
  );

  return (
    <View style={styles.container}>
      {/* LEFT — D-PAD */}
      <View style={styles.dpad}>
        <View style={styles.row}>
          <DBtn icon="▲" onPress={() => press(0, -1)} />
        </View>
        <View style={styles.row}>
          <DBtn icon="◄" onPress={() => press(-1, 0)} />
          <View style={styles.center} />
          <DBtn icon="►" onPress={() => press(1, 0)} />
        </View>
        <View style={styles.row}>
          <DBtn icon="▼" onPress={() => press(0, 1)} />
        </View>
      </View>

      {/* RIGHT — ACTION BUTTONS */}
      <View style={styles.actions}>
        <View style={styles.actionsRow}>
          <ABtn label="⚡" sub="ACT" color={PALETTE.green} onPress={onAction} />
          <ABtn
            label="🎒"
            sub="BAG"
            color={PALETTE.blue}
            onPress={onInventory}
          />
        </View>
        <View style={styles.actionsRow}>
          <ABtn
            label="⚒️"
            sub="CRAFT"
            color={PALETTE.accent}
            onPress={onCraft}
          />
        </View>
      </View>
    </View>
  );
}

function DBtn({ icon, onPress }) {
  return (
    <TouchableOpacity style={styles.dBtn} onPress={onPress} activeOpacity={0.6}>
      <Text style={styles.dIcon}>{icon}</Text>
    </TouchableOpacity>
  );
}

function ABtn({ label, sub, color, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.aBtn, { borderColor: color }]}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        onPress();
      }}
      activeOpacity={0.7}
    >
      <Text style={styles.aIcon}>{label}</Text>
      <Text style={[styles.aSub, { color }]}>{sub}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 12,
  },
  dpad: { alignItems: "center", gap: 2 },
  row: { flexDirection: "row", alignItems: "center", gap: 2 },
  center: { width: BTN, height: BTN },
  dBtn: {
    width: BTN,
    height: BTN,
    backgroundColor: PALETTE.bgCard,
    borderWidth: 1,
    borderColor: PALETTE.border,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  dIcon: { color: PALETTE.textPrim, fontSize: 16 },
  actions: { gap: 6 },
  actionsRow: { flexDirection: "row", gap: 6 },
  aBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1.5,
    backgroundColor: PALETTE.bgCard,
    alignItems: "center",
    justifyContent: "center",
  },
  aIcon: { fontSize: 18 },
  aSub: { fontSize: 7, fontWeight: "700", letterSpacing: 0.5 },
});
