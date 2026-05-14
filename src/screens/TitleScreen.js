import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PALETTE } from "../data/constants";

const { width: SW, height: SH } = Dimensions.get("window");

const STARS = Array.from({ length: 60 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  size: Math.random() < 0.2 ? 3 : 2,
  color: ["#7c4dff", "#44cc77", "#ffaa22", "#3388ff", "#ffffff"][
    Math.floor(Math.random() * 5)
  ],
}));

const SCENE_EMOJI = [
  { e: "🌲", x: 8, y: 62 },
  { e: "🌲", x: 14, y: 65 },
  { e: "🪨", x: 22, y: 68 },
  { e: "🌸", x: 30, y: 70 },
  { e: "🌿", x: 38, y: 67 },
  { e: "🍄", x: 48, y: 69 },
  { e: "🌲", x: 58, y: 63 },
  { e: "🌲", x: 66, y: 66 },
  { e: "🪨", x: 75, y: 68 },
  { e: "🌲", x: 82, y: 64 },
  { e: "🌸", x: 90, y: 70 },
  { e: "☁️", x: 10, y: 12 },
  { e: "☁️", x: 40, y: 8 },
  { e: "☁️", x: 70, y: 14 },
  { e: "⭐", x: 25, y: 5 },
  { e: "⭐", x: 60, y: 3 },
  { e: "🌙", x: 85, y: 6 },
];

export default function TitleScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const [blink, setBlink] = useState(true);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 55,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1400,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1.0,
          duration: 1400,
          useNativeDriver: true,
        }),
      ]),
    ).start();

    const t = setInterval(() => setBlink((b) => !b), 600);
    return () => clearInterval(t);
  }, []);

  return (
    <View
      style={[
        styles.root,
        { paddingLeft: insets.left, paddingRight: insets.right },
      ]}
    >
      {/* Starfield */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        {STARS.map((s) => (
          <View
            key={s.id}
            style={[
              styles.star,
              {
                left: `${s.x}%`,
                top: `${s.y}%`,
                width: s.size,
                height: s.size,
                backgroundColor: s.color,
              },
            ]}
          />
        ))}
        {SCENE_EMOJI.map((s, i) => (
          <Text
            key={i}
            style={[styles.sceneEmoji, { left: `${s.x}%`, top: `${s.y}%` }]}
          >
            {s.e}
          </Text>
        ))}
      </View>

      {/* Horizon glow */}
      <View style={styles.horizonGlow} pointerEvents="none" />

      <Animated.View
        style={[
          styles.content,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
        ]}
      >
        {/* LEFT — Logo + tagline */}
        <View style={styles.left}>
          <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
            <Text style={styles.logo}>PIXEL</Text>
            <Text style={styles.logoQuest}>QUEST</Text>
          </Animated.View>
          <Text style={styles.tagline}>
            Explore · Collect · Craft · Survive
          </Text>

          <View style={styles.featureRow}>
            {[
              ["🗺️", "Open World"],
              ["⚒️", "Crafting"],
              ["⚔️", "Combat"],
              ["🌙", "Day/Night"],
            ].map(([e, l]) => (
              <View key={l} style={styles.chip}>
                <Text style={styles.chipEmoji}>{e}</Text>
                <Text style={styles.chipLabel}>{l}</Text>
              </View>
            ))}
          </View>

          <Text style={[styles.blinkHint, { opacity: blink ? 0.6 : 0.15 }]}>
            ▶ TAP TO START YOUR QUEST
          </Text>
        </View>

        {/* RIGHT — Buttons */}
        <View style={styles.right}>
          <TouchableOpacity
            style={styles.startBtn}
            onPress={() => navigation.navigate("Game")}
            activeOpacity={0.85}
          >
            <Text style={styles.startText}>▶ NEW GAME</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondBtn}
            onPress={() => navigation.navigate("Map")}
            activeOpacity={0.85}
          >
            <Text style={styles.secondText}>🗺️ World Atlas</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondBtn}
            onPress={() => navigation.navigate("Quests")}
            activeOpacity={0.85}
          >
            <Text style={styles.secondText}>📋 Quests</Text>
          </TouchableOpacity>

          <View style={styles.versionRow}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>PIXEL RPG</Text>
            </View>
            <Text style={styles.versionText}>v1.0.0 · SDK 54</Text>
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#060a14",
    justifyContent: "center",
  },
  star: { position: "absolute" },
  sceneEmoji: { position: "absolute", fontSize: 18 },
  horizonGlow: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "35%",
    backgroundColor: "rgba(30,80,30,0.18)",
  },
  content: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 32,
    paddingVertical: 20,
  },
  left: { flex: 1, alignItems: "flex-start", paddingRight: 20 },
  logo: {
    fontFamily: "monospace",
    fontSize: 56,
    fontWeight: "900",
    color: PALETTE.accent,
    letterSpacing: 10,
    textShadowColor: PALETTE.accent,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  logoQuest: {
    fontFamily: "monospace",
    fontSize: 40,
    fontWeight: "900",
    color: PALETTE.green,
    letterSpacing: 14,
    marginTop: -8,
    textShadowColor: PALETTE.green,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 16,
  },
  tagline: {
    color: PALETTE.textSec,
    fontSize: 12,
    letterSpacing: 1.5,
    marginTop: 10,
    marginBottom: 16,
  },
  featureRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 20,
  },
  chip: {
    backgroundColor: PALETTE.bgCard,
    borderWidth: 1,
    borderColor: PALETTE.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  chipEmoji: { fontSize: 14 },
  chipLabel: { color: PALETTE.textSec, fontSize: 10 },
  blinkHint: { color: PALETTE.textSec, fontSize: 10, letterSpacing: 2 },

  right: { width: 220, gap: 10 },
  startBtn: {
    backgroundColor: PALETTE.accent,
    paddingVertical: 16,
    borderRadius: 6,
    alignItems: "center",
    shadowColor: PALETTE.accent,
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 8,
  },
  startText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "900",
    letterSpacing: 2,
  },
  secondBtn: {
    borderWidth: 1,
    borderColor: PALETTE.borderBright,
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
  },
  secondText: { color: PALETTE.textSec, fontSize: 13, fontWeight: "600" },
  versionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  badge: {
    backgroundColor: PALETTE.bgCard,
    borderWidth: 1,
    borderColor: PALETTE.green,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 3,
  },
  badgeText: {
    color: PALETTE.green,
    fontSize: 7,
    fontWeight: "700",
    letterSpacing: 2,
  },
  versionText: { color: PALETTE.textDim, fontSize: 9 },
});
