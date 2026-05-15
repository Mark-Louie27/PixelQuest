import React, { useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from "react-native";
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

  // Flash HP bar when low
  const hpFlash = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (hpPct < 0.3) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(hpFlash, {
            toValue: 0.3,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(hpFlash, {
            toValue: 1.0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    } else {
      hpFlash.stopAnimation();
      hpFlash.setValue(1);
    }
  }, [hpPct < 0.3]);

  return (
    <View style={styles.hud}>
      {/* ── LEFT: Stats panel (Gameboy style) ── */}
      <View style={styles.statsPanel}>
        <View style={styles.statsPanelInner}>
          <PixelStatBar
            label="HP"
            value={hpPct}
            color="#ee3344"
            flashAnim={hpFlash}
          />
          <PixelStatBar label="FD" value={hungPct} color="#ffaa22" />
          <PixelStatBar label="SP" value={stamPct} color="#22ddbb" />
          <View style={styles.xpRow}>
            <Text style={styles.lvLabel}>
              LV{String(player.level).padStart(2, "0")}
            </Text>
            <View style={styles.xpTrack}>
              <View
                style={[
                  styles.xpFill,
                  { width: `${Math.min(1, xpPct) * 100}%` },
                ]}
              />
            </View>
          </View>
        </View>
      </View>

      {/* ── CENTER: Hotbar (Gameboy cartridge slots) ── */}
      <View style={styles.hotbarPanel}>
        <View style={styles.hotbarInner}>
          {hotbar.map((itemId, i) => {
            const slot = itemId ? inventory[itemId] : null;
            const active = i === selectedHotbar;
            return (
              <TouchableOpacity
                key={i}
                style={[styles.hotSlot, active && styles.hotSlotActive]}
                onPress={() => onSelectHotbar(i)}
                activeOpacity={0.7}
              >
                {/* Slot number */}
                <Text style={[styles.slotNum, active && styles.slotNumActive]}>
                  {i + 1}
                </Text>
                {slot ? (
                  <>
                    <Text style={styles.hotIcon}>{slot.item.emoji}</Text>
                    {slot.item.stackable && slot.quantity > 1 && (
                      <Text style={styles.hotQty}>×{slot.quantity}</Text>
                    )}
                    {slot.durability !== undefined && slot.item.durability && (
                      <View style={styles.durTrack}>
                        <View
                          style={[
                            styles.durFill,
                            {
                              width: `${(slot.durability / slot.item.durability) * 100}%`,
                              backgroundColor:
                                slot.durability / slot.item.durability > 0.5
                                  ? "#44cc66"
                                  : slot.durability / slot.item.durability > 0.2
                                    ? "#ffaa22"
                                    : "#ee3344",
                            },
                          ]}
                        />
                      </View>
                    )}
                  </>
                ) : (
                  <Text style={styles.hotEmpty}>—</Text>
                )}
                {active && <View style={styles.activeGlow} />}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* ── RIGHT: Status + Messages + Pause ── */}
      <View style={styles.rightPanel}>
        <View style={styles.rightPanelInner}>
          <View style={styles.dayRow}>
            <Text style={styles.dayIcon}>{isNight ? "🌙" : "☀️"}</Text>
            <View>
              <Text style={styles.dayLabel}>DAY</Text>
              <Text style={styles.dayNum}>{String(day).padStart(3, "0")}</Text>
            </View>
            <TouchableOpacity style={styles.pauseBtn} onPress={onPause}>
              <Text style={styles.pauseIcon}>II</Text>
            </TouchableOpacity>
          </View>

          {/* Messages */}
          <View style={styles.messageBox}>
            {messages.slice(-2).map((m) => (
              <Text
                key={m.id}
                numberOfLines={1}
                style={[styles.msgText, { color: m.color || "#aaffaa" }]}
              >
                {m.text}
              </Text>
            ))}
            {messages.length === 0 && (
              <Text style={styles.msgIdle}>— Ready —</Text>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

function PixelStatBar({ label, value, color, flashAnim }) {
  const clamp = Math.max(0, Math.min(1, value));
  const barContent = (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>{label}</Text>
      <View style={styles.statTrack}>
        {/* Segmented Gameboy-style bar */}
        {Array.from({ length: 10 }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.statSegment,
              {
                backgroundColor:
                  i / 10 < clamp ? color : "rgba(255,255,255,0.06)",
                borderColor: i / 10 < clamp ? color : "rgba(255,255,255,0.04)",
              },
            ]}
          />
        ))}
      </View>
      <Text style={[styles.statPct, { color }]}>{Math.round(clamp * 100)}</Text>
    </View>
  );

  if (flashAnim) {
    return (
      <Animated.View style={{ opacity: flashAnim }}>{barContent}</Animated.View>
    );
  }
  return barContent;
}

const styles = StyleSheet.create({
  hud: {
    flexDirection: "row",
    backgroundColor: "#0c0c14",
    borderBottomWidth: 2,
    borderBottomColor: "#1a1a2e",
    paddingHorizontal: 0,
  },

  // Stats panel — left
  statsPanel: {
    borderRightWidth: 2,
    borderRightColor: "#1a1a2e",
    paddingHorizontal: 8,
    paddingVertical: 5,
    justifyContent: "center",
    minWidth: 150,
    backgroundColor: "#080810",
  },
  statsPanelInner: { gap: 3 },
  statRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  statLabel: {
    color: "#4a4a6a",
    fontSize: 7,
    fontWeight: "900",
    letterSpacing: 1,
    width: 16,
    fontFamily: "monospace",
  },
  statTrack: { flexDirection: "row", gap: 1.5, flex: 1 },
  statSegment: {
    flex: 1,
    height: 7,
    borderRadius: 1,
    borderWidth: 0.5,
  },
  statPct: {
    fontSize: 7,
    fontWeight: "700",
    width: 22,
    textAlign: "right",
    fontFamily: "monospace",
  },
  xpRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 2 },
  lvLabel: {
    color: "#7c4dff",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 0.5,
    fontFamily: "monospace",
  },
  xpTrack: {
    flex: 1,
    height: 4,
    backgroundColor: "#111122",
    borderRadius: 2,
    overflow: "hidden",
    borderWidth: 0.5,
    borderColor: "#333355",
  },
  xpFill: { height: "100%", backgroundColor: "#7c4dff", borderRadius: 2 },

  // Hotbar panel — center
  hotbarPanel: {
    flex: 1,
    borderRightWidth: 2,
    borderRightColor: "#1a1a2e",
    paddingHorizontal: 6,
    paddingVertical: 4,
    justifyContent: "center",
  },
  hotbarInner: { flexDirection: "row", gap: 4, justifyContent: "center" },
  hotSlot: {
    width: 40,
    height: 42,
    backgroundColor: "#111120",
    borderRadius: 3,
    borderWidth: 1,
    borderColor: "#222238",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    overflow: "hidden",
  },
  hotSlotActive: {
    borderColor: "#7c4dff",
    borderWidth: 2,
    backgroundColor: "#18182e",
  },
  activeGlow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(124,77,255,0.12)",
  },
  slotNum: {
    position: "absolute",
    top: 1,
    left: 3,
    color: "#2a2a4a",
    fontSize: 7,
    fontWeight: "700",
    fontFamily: "monospace",
  },
  slotNumActive: { color: "#7c4dff" },
  hotIcon: { fontSize: 20, marginTop: 2 },
  hotQty: {
    position: "absolute",
    bottom: 1,
    right: 2,
    color: "#ffffff",
    fontSize: 7,
    fontWeight: "900",
    fontFamily: "monospace",
  },
  hotEmpty: { color: "#1a1a2e", fontSize: 16, fontWeight: "900" },
  durTrack: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: "#000",
  },
  durFill: { height: "100%" },

  // Right panel
  rightPanel: {
    minWidth: 130,
    paddingHorizontal: 8,
    paddingVertical: 5,
    justifyContent: "center",
    backgroundColor: "#080810",
  },
  rightPanelInner: { gap: 4 },
  dayRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  dayIcon: { fontSize: 16 },
  dayLabel: {
    color: "#2a2a4a",
    fontSize: 6,
    letterSpacing: 2,
    fontFamily: "monospace",
  },
  dayNum: {
    color: "#ffaa22",
    fontSize: 12,
    fontWeight: "900",
    fontFamily: "monospace",
    letterSpacing: 1,
  },
  pauseBtn: {
    marginLeft: "auto",
    backgroundColor: "#111120",
    borderWidth: 1,
    borderColor: "#2a2a4a",
    borderRadius: 3,
    width: 26,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  pauseIcon: {
    color: "#4a4a6a",
    fontSize: 8,
    fontWeight: "900",
    letterSpacing: 2,
  },
  messageBox: {
    backgroundColor: "#060610",
    borderRadius: 3,
    borderWidth: 1,
    borderColor: "#111128",
    padding: 4,
    minHeight: 28,
    justifyContent: "center",
  },
  msgText: {
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 0.3,
    fontFamily: "monospace",
  },
  msgIdle: {
    color: "#1a1a3a",
    fontSize: 8,
    fontFamily: "monospace",
    textAlign: "center",
  },
});
