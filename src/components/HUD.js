import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import {
  PALETTE,
  PLAYER_MAX_HP,
  PLAYER_MAX_HUNGER,
  PLAYER_MAX_STAMINA,
} from "../data/constants";

export default function HUD({
  player,
  hotbar,
  selectedHotbar,
  inventory,
  messages,
  day,
  isNight,
  onSelectHotbar,
  onPause,
}) {
  const hpPct = player.hp / (player.maxHp || PLAYER_MAX_HP);
  const hungPct = player.hunger / PLAYER_MAX_HUNGER;
  const stamPct = player.stamina / PLAYER_MAX_STAMINA;
  const xpPct = player.xp / (player.level * 100);

  return (
    <View style={styles.container}>
      {/* LEFT: Stats */}
      <View style={styles.statsBlock}>
        <MiniStat label="❤️" value={hpPct} color={PALETTE.red} />
        <MiniStat label="🍖" value={hungPct} color={PALETTE.amber} />
        <MiniStat label="⚡" value={stamPct} color={PALETTE.cyan} />
        <View style={styles.levelRow}>
          <Text style={styles.lvText}>LV{player.level}</Text>
          <View style={styles.xpTrack}>
            <View
              style={[styles.xpFill, { width: `${Math.min(1, xpPct) * 100}%` }]}
            />
          </View>
        </View>
      </View>

      {/* CENTER: Hotbar */}
      <View style={styles.hotbar}>
        {hotbar.map((itemId, i) => {
          const slot = itemId ? inventory[itemId] : null;
          const active = i === selectedHotbar;
          return (
            <TouchableOpacity
              key={i}
              style={[styles.hotSlot, active && styles.hotSlotActive]}
              onPress={() => onSelectHotbar(i)}
              activeOpacity={0.75}
            >
              {slot ? (
                <>
                  <Text style={styles.hotIcon}>{slot.item.emoji}</Text>
                  {slot.item.stackable && slot.quantity > 1 && (
                    <Text style={styles.hotQty}>{slot.quantity}</Text>
                  )}
                  {slot.durability !== undefined && slot.item.durability && (
                    <View style={styles.durBar}>
                      <View
                        style={[
                          styles.durFill,
                          {
                            width: `${(slot.durability / slot.item.durability) * 100}%`,
                            backgroundColor:
                              slot.durability / slot.item.durability > 0.5
                                ? PALETTE.green
                                : slot.durability / slot.item.durability > 0.2
                                  ? PALETTE.amber
                                  : PALETTE.red,
                          },
                        ]}
                      />
                    </View>
                  )}
                </>
              ) : (
                <Text style={styles.hotEmpty}>·</Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* RIGHT: Day + Messages + Pause */}
      <View style={styles.rightBlock}>
        <View style={styles.dayRow}>
          <Text style={styles.dayIcon}>{isNight ? "🌙" : "☀️"}</Text>
          <Text style={styles.dayText}>Day {day}</Text>
          <TouchableOpacity style={styles.pauseBtn} onPress={onPause}>
            <Text style={styles.pauseIcon}>⏸</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.messages}>
          {messages.slice(-2).map((m) => (
            <Text
              key={m.id}
              style={[styles.msg, { color: m.color }]}
              numberOfLines={1}
            >
              {m.text}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}

function MiniStat({ label, value, color }) {
  return (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>{label}</Text>
      <View style={styles.statTrack}>
        <View
          style={[
            styles.statFill,
            {
              width: `${Math.max(0, Math.min(1, value)) * 100}%`,
              backgroundColor: color,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(10,10,18,0.97)",
    borderBottomWidth: 1,
    borderBottomColor: PALETTE.border,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 10,
  },
  statsBlock: { gap: 3, minWidth: 130 },
  statRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  statLabel: { fontSize: 10, width: 16 },
  statTrack: {
    width: 90,
    height: 5,
    backgroundColor: PALETTE.bgCard,
    borderRadius: 3,
    overflow: "hidden",
    borderWidth: 0.5,
    borderColor: PALETTE.border,
  },
  statFill: { height: "100%", borderRadius: 3 },
  levelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 1,
  },
  lvText: { color: PALETTE.accent, fontSize: 9, fontWeight: "800", width: 24 },
  xpTrack: {
    width: 66,
    height: 3,
    backgroundColor: PALETTE.bgCard,
    borderRadius: 2,
    overflow: "hidden",
  },
  xpFill: { height: "100%", backgroundColor: PALETTE.accent, borderRadius: 2 },

  hotbar: { flexDirection: "row", gap: 4, flex: 1, justifyContent: "center" },
  hotSlot: {
    width: 38,
    height: 38,
    backgroundColor: PALETTE.bgCard,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: PALETTE.border,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  hotSlotActive: {
    borderColor: PALETTE.accent,
    borderWidth: 2,
    backgroundColor: "rgba(124,77,255,0.18)",
  },
  hotIcon: { fontSize: 20 },
  hotQty: {
    position: "absolute",
    bottom: 1,
    right: 3,
    color: "#fff",
    fontSize: 8,
    fontWeight: "800",
  },
  hotEmpty: { color: PALETTE.textDim, fontSize: 14 },
  durBar: {
    position: "absolute",
    bottom: 1,
    left: 3,
    right: 3,
    height: 2,
    backgroundColor: "rgba(0,0,0,0.4)",
    borderRadius: 1,
  },
  durFill: { height: "100%", borderRadius: 1 },

  rightBlock: { minWidth: 140, alignItems: "flex-end", gap: 2 },
  dayRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  dayIcon: { fontSize: 14 },
  dayText: { color: PALETTE.amber, fontSize: 11, fontWeight: "700" },
  pauseBtn: {
    backgroundColor: PALETTE.bgCard,
    borderRadius: 14,
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: PALETTE.border,
    marginLeft: 4,
  },
  pauseIcon: { fontSize: 12, color: PALETTE.textPrim },
  messages: { alignItems: "flex-end" },
  msg: { fontSize: 9, fontWeight: "600", letterSpacing: 0.2 },
});
