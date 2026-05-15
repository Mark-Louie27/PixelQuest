import React, { useEffect, useRef } from "react";
import { Animated, View, Text, StyleSheet } from "react-native";

// ── Player sprite ─────────────────────────────────────────
export function PlayerSprite({ direction, moving, attacking, tileSize: T }) {
  const bobAnim = useRef(new Animated.Value(0)).current;
  const attackAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (moving) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(bobAnim, {
            toValue: -3,
            duration: 130,
            useNativeDriver: true,
          }),
          Animated.timing(bobAnim, {
            toValue: 2,
            duration: 130,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    } else {
      bobAnim.stopAnimation();
      Animated.spring(bobAnim, { toValue: 0, useNativeDriver: true }).start();
    }
  }, [moving]);

  useEffect(() => {
    if (attacking) {
      Animated.sequence([
        Animated.timing(attackAnim, {
          toValue: 1,
          duration: 60,
          useNativeDriver: true,
        }),
        Animated.timing(attackAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [attacking]);

  const nudge = attackAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, direction === "left" ? -6 : 6],
  });

  return (
    <Animated.View
      style={[
        styles.playerWrap,
        { transform: [{ translateY: bobAnim }, { translateX: nudge }] },
      ]}
    >
      <Text style={{ fontSize: T * 0.65, textAlign: "center" }}>
        {direction === "left" ? "🚶" : "🧍"}
      </Text>
    </Animated.View>
  );
}

// ── Enemy sprite ──────────────────────────────────────────
export function EnemySprite({ enemy, tileSize: T, justHit }) {
  const hoverAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const flashAnim = useRef(new Animated.Value(0)).current; // 0=normal 1=hit (opacity of red overlay)
  const hpWidth = useRef(new Animated.Value(enemy.hp / enemy.maxHp)).current;

  // Idle hover — native driver OK (transform only)
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(hoverAnim, {
          toValue: -2,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(hoverAnim, {
          toValue: 2,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  // Hit shake — native driver OK (transform only)
  // Hit flash — NOT native driver (opacity of absolutely-positioned red View)
  useEffect(() => {
    if (justHit) {
      Animated.sequence([
        Animated.timing(shakeAnim, {
          toValue: -5,
          duration: 40,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 5,
          duration: 40,
          useNativeDriver: true,
        }),
        Animated.timing(shakeAnim, {
          toValue: 0,
          duration: 40,
          useNativeDriver: true,
        }),
      ]).start();
      // Flash uses useNativeDriver: false because it drives a plain View backgroundColor
      Animated.sequence([
        Animated.timing(flashAnim, {
          toValue: 1,
          duration: 60,
          useNativeDriver: false,
        }),
        Animated.timing(flashAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: false,
        }),
      ]).start();
    }
  }, [justHit]);

  // Animate HP bar width (non-native, drives layout)
  useEffect(() => {
    Animated.timing(hpWidth, {
      toValue: enemy.hp / enemy.maxHp,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [enemy.hp]);

  const EMOJI = { slime: "🟢", goblin: "👺", bat: "🦇", troll: "👹" };
  const hpColor =
    enemy.hp / enemy.maxHp > 0.6
      ? "#44dd66"
      : enemy.hp / enemy.maxHp > 0.3
        ? "#ffaa22"
        : "#ee3344";

  // HP bar animated width as percentage of (T-4)
  const hpBarWidth = hpWidth.interpolate({
    inputRange: [0, 1],
    outputRange: [0, T - 6],
  });

  return (
    <Animated.View
      style={[
        styles.enemyWrap,
        { transform: [{ translateY: hoverAnim }, { translateX: shakeAnim }] },
      ]}
    >
      {/* Red hit flash overlay — useNativeDriver:false here */}
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: "rgba(255,60,60,1)",
            borderRadius: 4,
            opacity: flashAnim,
          },
        ]}
      />

      <Text style={{ fontSize: T * 0.58, textAlign: "center" }}>
        {EMOJI[enemy.type] || "👾"}
      </Text>

      {/* HP bar — fixed container, animated inner width */}
      <View style={[styles.hpBg, { width: T - 6 }]}>
        <Animated.View
          style={[
            styles.hpFill,
            { width: hpBarWidth, backgroundColor: hpColor },
          ]}
        />
      </View>
    </Animated.View>
  );
}

// ── Kill explosion ────────────────────────────────────────
export function KillExplosion({ x, y, tileSize: T, onDone }) {
  const scale = useRef(new Animated.Value(0.3)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(scale, {
        toValue: 2.5,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start(() => onDone?.());
  }, []);

  return (
    <Animated.View
      style={[
        styles.explosion,
        {
          left: x * T - T * 0.6,
          top: y * T - T * 0.6,
          width: T * 2,
          height: T * 2,
          transform: [{ scale }],
          opacity,
        },
      ]}
    >
      <Text style={{ fontSize: T * 0.9, textAlign: "center" }}>💥</Text>
    </Animated.View>
  );
}

// ── Item pickup float ─────────────────────────────────────
export function ItemPickup({ x, y, emoji, text, tileSize: T, onDone }) {
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -T * 2.5,
        duration: 900,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.2,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1.0,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.delay(350),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => onDone?.());
  }, []);

  return (
    <Animated.View
      style={[
        styles.pickup,
        {
          left: x * T - T * 0.4,
          top: y * T - T * 0.3,
          transform: [{ translateY }, { scale }],
          opacity,
        },
      ]}
    >
      <Text style={styles.pickupEmoji}>{emoji}</Text>
      <Text style={styles.pickupText}>{text}</Text>
    </Animated.View>
  );
}

// ── Damage number ─────────────────────────────────────────
export function DamageNumber({ x, y, value, color, tileSize: T, onDone }) {
  const translateY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const scale = useRef(new Animated.Value(1.4)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -T * 2,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.timing(scale, {
        toValue: 0.9,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(250),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 450,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => onDone?.());
  }, []);

  return (
    <Animated.View
      style={[
        styles.dmgNum,
        {
          left: x * T,
          top: y * T,
          transform: [{ translateY }, { scale }],
          opacity,
        },
      ]}
    >
      <Text style={[styles.dmgText, { color }]}>{value}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  playerWrap: { alignItems: "center", justifyContent: "center" },
  enemyWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  hpBg: {
    height: 3,
    backgroundColor: "rgba(0,0,0,0.55)",
    borderRadius: 2,
    overflow: "hidden",
    marginTop: 1,
  },
  hpFill: { height: "100%", borderRadius: 2 },
  explosion: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 100,
  },
  pickup: {
    position: "absolute",
    zIndex: 90,
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.7)",
    borderRadius: 8,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  pickupEmoji: { fontSize: 13 },
  pickupText: {
    color: "#44ff88",
    fontSize: 9,
    fontWeight: "900",
    letterSpacing: 0.3,
  },
  dmgNum: { position: "absolute", zIndex: 95 },
  dmgText: {
    fontSize: 15,
    fontWeight: "900",
    textShadowColor: "#000",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
});
