import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGame } from "../engine/gameState";
import { ITEMS } from "../data/items";
import { PALETTE } from "../data/constants";

export default function QuestsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useGame();
  const { quests } = state;

  const active = quests.filter((q) => !q.done && !q.claimed);
  const completed = quests.filter((q) => q.done && !q.claimed);
  const claimed = quests.filter((q) => q.claimed);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>📋 Quests</Text>
        <View style={{ width: 60 }} />
      </View>

      <FlatList
        data={[
          ...(completed.length
            ? [
                {
                  type: "header",
                  label: `✅ READY TO CLAIM (${completed.length})`,
                },
              ]
            : []),
          ...completed.map((q) => ({ type: "quest", q })),
          ...(active.length
            ? [{ type: "header", label: `⚡ ACTIVE (${active.length})` }]
            : []),
          ...active.map((q) => ({ type: "quest", q })),
          ...(claimed.length
            ? [{ type: "header", label: `🏆 CLAIMED (${claimed.length})` }]
            : []),
          ...claimed.map((q) => ({ type: "quest", q })),
        ]}
        keyExtractor={(item, i) =>
          item.type === "header" ? `h${i}` : item.q.id
        }
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          if (item.type === "header") {
            return <Text style={styles.sectionLabel}>{item.label}</Text>;
          }
          const { q } = item;
          const rewardItem = q.reward.item ? ITEMS[q.reward.item] : null;
          const pct = Math.min(1, q.progress / q.goal.amount);

          return (
            <View
              style={[
                styles.card,
                q.done && !q.claimed && styles.cardReady,
                q.claimed && styles.cardClaimed,
              ]}
            >
              <View style={styles.cardTop}>
                <View style={styles.cardInfo}>
                  <Text style={styles.cardTitle}>{q.title}</Text>
                  <Text style={styles.cardDesc}>{q.desc}</Text>
                </View>
                {q.done && !q.claimed && (
                  <TouchableOpacity
                    style={styles.claimBtn}
                    onPress={() =>
                      dispatch({ type: "CLAIM_QUEST", questId: q.id })
                    }
                  >
                    <Text style={styles.claimText}>CLAIM</Text>
                  </TouchableOpacity>
                )}
                {q.claimed && <Text style={styles.claimedBadge}>✓</Text>}
              </View>

              {/* Progress bar */}
              {!q.claimed && (
                <View style={styles.progressWrap}>
                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${pct * 100}%`,
                          backgroundColor: q.done
                            ? PALETTE.green
                            : PALETTE.accent,
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.progressLabel}>
                    {q.progress} / {q.goal.amount}
                  </Text>
                </View>
              )}

              {/* Reward */}
              <View style={styles.rewardRow}>
                <Text style={styles.rewardLabel}>Reward:</Text>
                <Text style={styles.rewardXp}>+{q.reward.xp} XP</Text>
                {rewardItem && (
                  <Text style={styles.rewardItem}>
                    {rewardItem.emoji} {rewardItem.name} ×{q.reward.qty}
                  </Text>
                )}
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <Text style={styles.empty}>No quests yet. Explore the world!</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PALETTE.bg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: PALETTE.border,
  },
  backBtn: { padding: 4 },
  backText: { color: PALETTE.accent, fontSize: 14, fontWeight: "600" },
  title: { color: PALETTE.textPrim, fontSize: 18, fontWeight: "800" },
  list: { padding: 14, gap: 10 },
  sectionLabel: {
    color: PALETTE.accent,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    marginTop: 8,
    marginBottom: 4,
  },
  card: {
    backgroundColor: PALETTE.bgCard,
    borderWidth: 1,
    borderColor: PALETTE.border,
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  cardReady: {
    borderColor: PALETTE.green + "88",
    backgroundColor: "rgba(68,204,119,0.06)",
  },
  cardClaimed: { opacity: 0.5 },
  cardTop: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  cardInfo: { flex: 1 },
  cardTitle: {
    color: PALETTE.textPrim,
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 3,
  },
  cardDesc: { color: PALETTE.textSec, fontSize: 12, lineHeight: 17 },
  claimBtn: {
    backgroundColor: PALETTE.green,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  claimText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  claimedBadge: { color: PALETTE.green, fontSize: 22, fontWeight: "900" },
  progressWrap: { flexDirection: "row", alignItems: "center", gap: 8 },
  progressTrack: {
    flex: 1,
    height: 5,
    backgroundColor: PALETTE.bgPanel,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 3 },
  progressLabel: {
    color: PALETTE.textSec,
    fontSize: 10,
    minWidth: 36,
    textAlign: "right",
  },
  rewardRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  rewardLabel: { color: PALETTE.textDim, fontSize: 10, letterSpacing: 0.5 },
  rewardXp: { color: PALETTE.amber, fontSize: 11, fontWeight: "700" },
  rewardItem: { color: PALETTE.textSec, fontSize: 11 },
  empty: {
    color: PALETTE.textSec,
    textAlign: "center",
    padding: 40,
    fontSize: 14,
  },
});
