import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PALETTE, WORLD_COLS, WORLD_ROWS } from "../data/constants";

const BIOME_INFO = [
  {
    emoji: "🌲",
    name: "Forest",
    desc: "Rich in wood, fiber, and berries. Home to wildlife.",
    color: "#1e5c28",
  },
  {
    emoji: "🏔️",
    name: "Mountains",
    desc: "Stone, iron ore, and gold wait in these peaks.",
    color: "#555566",
  },
  {
    emoji: "🌵",
    name: "Desert",
    desc: "Harsh and hot. Ancient ruins hide treasures here.",
    color: "#8b6914",
  },
  {
    emoji: "❄️",
    name: "Tundra",
    desc: "Frozen but beautiful. Rare crystals buried in snow.",
    color: "#4488aa",
  },
  {
    emoji: "🌊",
    name: "Ocean",
    desc: "Impassable water. Fish and sea creatures abound.",
    color: "#1a4490",
  },
  {
    emoji: "🍄",
    name: "Mushroom Fields",
    desc: "Strange glowing mushrooms. Good for potions.",
    color: "#553388",
  },
];

const RESOURCE_LIST = [
  { emoji: "🪵", name: "Wood", where: "Forest & Plains", rarity: "Common" },
  { emoji: "🪨", name: "Stone", where: "Mountains", rarity: "Common" },
  {
    emoji: "⛏️",
    name: "Iron Ore",
    where: "Mountains & Caves",
    rarity: "Uncommon",
  },
  { emoji: "💛", name: "Gold Ore", where: "Deep Mountains", rarity: "Rare" },
  {
    emoji: "💎",
    name: "Crystal",
    where: "Tundra & Deep Caves",
    rarity: "Very Rare",
  },
  { emoji: "🌿", name: "Fiber", where: "Plains & Forest", rarity: "Common" },
  { emoji: "🍄", name: "Mushroom", where: "Cave & Forest", rarity: "Uncommon" },
  { emoji: "🌸", name: "Wildflower", where: "Plains", rarity: "Common" },
];

const RARITY_COLOR = {
  Common: PALETTE.textSec,
  Uncommon: PALETTE.green,
  Rare: PALETTE.blue,
  "Very Rare": PALETTE.accent,
};

export default function MapScreen({ navigation }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>🗺️ World Atlas</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Mini pixel map */}
        <View style={styles.mapContainer}>
          <Text style={styles.sectionTitle}>KNOWN WORLD</Text>
          <View style={styles.pixelMap}>
            {/* Decorative pixel map using emoji tiles */}
            {[
              ["🌊", "🌊", "🏖️", "🌿", "🌲", "🌲", "🌲", "🏔️"],
              ["🌊", "🌊", "🌿", "🌿", "🌲", "🌲", "🏔️", "🏔️"],
              ["🏖️", "🌿", "🌿", "🏘️", "🌿", "🌲", "🏔️", "❄️"],
              ["🌿", "🌿", "🌿", "🌿", "🌿", "🌲", "❄️", "❄️"],
              ["🌵", "🌵", "🌿", "🌿", "🌲", "🌲", "❄️", "❄️"],
              ["🌵", "🌵", "🌵", "🌿", "🌿", "🌲", "🌲", "❄️"],
            ].map((row, ri) => (
              <View key={ri} style={styles.mapRow}>
                {row.map((cell, ci) => (
                  <View key={ci} style={styles.mapCell}>
                    <Text style={styles.mapCellText}>{cell}</Text>
                  </View>
                ))}
              </View>
            ))}
            {/* You are here */}
            <View style={styles.youAreHere} pointerEvents="none">
              <Text style={styles.youEmoji}>⭐</Text>
              <Text style={styles.youLabel}>YOU</Text>
            </View>
          </View>
          <Text style={styles.mapNote}>
            World size: {WORLD_COLS}×{WORLD_ROWS} tiles · Procedurally generated
          </Text>
        </View>

        {/* Biomes */}
        <Text style={styles.sectionTitle}>BIOMES</Text>
        <View style={styles.biomeGrid}>
          {BIOME_INFO.map((b) => (
            <View
              key={b.name}
              style={[styles.biomeCard, { borderColor: b.color + "66" }]}
            >
              <Text style={styles.biomeEmoji}>{b.emoji}</Text>
              <Text style={styles.biomeName}>{b.name}</Text>
              <Text style={styles.biomeDesc}>{b.desc}</Text>
            </View>
          ))}
        </View>

        {/* Resources */}
        <Text style={styles.sectionTitle}>RESOURCE GUIDE</Text>
        {RESOURCE_LIST.map((r) => (
          <View key={r.name} style={styles.resourceRow}>
            <Text style={styles.resourceEmoji}>{r.emoji}</Text>
            <View style={styles.resourceInfo}>
              <Text style={styles.resourceName}>{r.name}</Text>
              <Text style={styles.resourceWhere}>{r.where}</Text>
            </View>
            <Text
              style={[styles.resourceRarity, { color: RARITY_COLOR[r.rarity] }]}
            >
              {r.rarity}
            </Text>
          </View>
        ))}

        {/* Tips */}
        <Text style={styles.sectionTitle}>SURVIVAL TIPS</Text>
        <View style={styles.tipsBox}>
          {[
            "⚒️  Punch trees to get wood — your first resource.",
            "🌿  Collect fiber from tall grass to craft rope.",
            "🔥  Build a furnace to smelt ore into bars.",
            "❤️  Eat food to restore hunger before HP drops.",
            "⭐  Gain XP by harvesting, crafting, and exploring.",
            "📦  Chest near spawn might have starter loot!",
            "🗡️  Craft weapons to fight off monsters at night.",
            "💎  Find crystals in the tundra for end-game gear.",
          ].map((tip, i) => (
            <Text key={i} style={styles.tip}>
              {tip}
            </Text>
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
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
  content: { padding: 16 },
  sectionTitle: {
    color: PALETTE.accent,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 2,
    marginTop: 20,
    marginBottom: 10,
  },
  mapContainer: {
    backgroundColor: PALETTE.bgCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: PALETTE.border,
    padding: 16,
    marginBottom: 8,
    alignItems: "center",
  },
  pixelMap: {
    marginVertical: 12,
    borderWidth: 2,
    borderColor: PALETTE.border,
    borderRadius: 4,
    overflow: "hidden",
    position: "relative",
  },
  mapRow: { flexDirection: "row" },
  mapCell: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0.5,
    borderColor: "rgba(255,255,255,0.05)",
  },
  mapCellText: { fontSize: 20 },
  youAreHere: {
    position: "absolute",
    top: 72,
    left: 104,
    alignItems: "center",
  },
  youEmoji: { fontSize: 18 },
  youLabel: {
    color: PALETTE.amber,
    fontSize: 7,
    fontWeight: "800",
    letterSpacing: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 3,
  },
  mapNote: {
    color: PALETTE.textDim,
    fontSize: 10,
    marginTop: 8,
    letterSpacing: 0.5,
  },
  biomeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 8,
  },
  biomeCard: {
    width: "47%",
    backgroundColor: PALETTE.bgCard,
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
  },
  biomeEmoji: { fontSize: 24, marginBottom: 4 },
  biomeName: {
    color: PALETTE.textPrim,
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 4,
  },
  biomeDesc: { color: PALETTE.textSec, fontSize: 10, lineHeight: 14 },
  resourceRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: PALETTE.bgCard,
    borderWidth: 1,
    borderColor: PALETTE.border,
    borderRadius: 8,
    padding: 10,
    marginBottom: 6,
  },
  resourceEmoji: { fontSize: 24, marginRight: 12 },
  resourceInfo: { flex: 1 },
  resourceName: { color: PALETTE.textPrim, fontSize: 13, fontWeight: "700" },
  resourceWhere: { color: PALETTE.textSec, fontSize: 10, marginTop: 2 },
  resourceRarity: { fontSize: 10, fontWeight: "700", letterSpacing: 0.5 },
  tipsBox: {
    backgroundColor: PALETTE.bgCard,
    borderWidth: 1,
    borderColor: PALETTE.border,
    borderRadius: 10,
    padding: 14,
    gap: 8,
  },
  tip: { color: PALETTE.textSec, fontSize: 12, lineHeight: 18 },
});
