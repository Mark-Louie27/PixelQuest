import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Animated, Dimensions, StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PALETTE } from '../data/constants';

const { width: SW, height: SH } = Dimensions.get('window');

const PIXEL_STARS = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 70,
  size: Math.random() < 0.3 ? 3 : Math.random() < 0.6 ? 2 : 1,
  color: ['#7c4dff', '#44cc77', '#ffaa22', '#3388ff', '#ffffff'][Math.floor(Math.random() * 5)],
}));

export default function TitleScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const [blinkOn, setBlinkOn] = useState(true);

  useEffect(() => {
    // Entrance animation
    Animated.parallel([
      Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 60 }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();

    // Logo pulse
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.04, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
      ])
    ).start();

    // Blink
    const interval = setInterval(() => setBlinkOn(b => !b), 600);
    return () => clearInterval(interval);
  }, []);

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* Pixel starfield */}
      <View style={styles.starfield} pointerEvents="none">
        {PIXEL_STARS.map(s => (
          <View
            key={s.id}
            style={[styles.star, {
              left: `${s.x}%`, top: `${s.y}%`,
              width: s.size, height: s.size,
              backgroundColor: s.color,
            }]}
          />
        ))}
      </View>

      {/* Pixel ground decoration */}
      <View style={styles.groundRow} pointerEvents="none">
        {['🌲','🌿','🌲','🌸','🌲','🍄','🌲','🌿','🌲'].map((e, i) => (
          <Text key={i} style={styles.groundEmoji}>{e}</Text>
        ))}
      </View>

      <Animated.View style={[styles.content, {
        transform: [{ translateY: slideAnim }],
        opacity: fadeAnim,
      }]}>
        {/* Game logo */}
        <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
          <Text style={styles.pixelTitle}>PIXEL</Text>
          <Text style={styles.pixelQuest}>QUEST</Text>
        </Animated.View>

        <Text style={styles.subtitle}>⚔️  Explore · Collect · Craft · Survive  ⚔️</Text>

        <View style={styles.featureRow}>
          {[['🗺️','Open World'], ['⚒️','Crafting'], ['🎒','Inventory'], ['⚡','Adventure']].map(([e, label]) => (
            <View key={label} style={styles.featureChip}>
              <Text style={styles.featureIcon}>{e}</Text>
              <Text style={styles.featureLabel}>{label}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={styles.startBtn}
          onPress={() => navigation.navigate('Game')}
          activeOpacity={0.85}
        >
          <Text style={styles.startText}>▶  NEW ADVENTURE</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={() => navigation.navigate('Map')}
          activeOpacity={0.85}
        >
          <Text style={styles.secondaryText}>🗺️  WORLD MAP</Text>
        </TouchableOpacity>

        <Text style={[styles.blinkText, { opacity: blinkOn ? 0.7 : 0.2 }]}>
          TAP TO BEGIN YOUR QUEST
        </Text>

        <View style={styles.versionRow}>
          <View style={styles.pixelBadge}><Text style={styles.badgeText}>PIXEL RPG</Text></View>
          <Text style={styles.versionText}>v1.0.0</Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: PALETTE.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  starfield: {
    ...StyleSheet.absoluteFillObject,
  },
  star: {
    position: 'absolute',
  },
  groundRow: {
    position: 'absolute',
    bottom: 0,
    left: 0, right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    paddingBottom: 8,
    opacity: 0.5,
  },
  groundEmoji: { fontSize: 24 },
  content: {
    alignItems: 'center',
    paddingHorizontal: 32,
    width: '100%',
  },
  pixelTitle: {
    fontFamily: 'monospace',
    fontSize: 52,
    fontWeight: '900',
    color: PALETTE.accent,
    letterSpacing: 12,
    textAlign: 'center',
    textShadowColor: PALETTE.accent,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  pixelQuest: {
    fontFamily: 'monospace',
    fontSize: 38,
    fontWeight: '900',
    color: PALETTE.green,
    letterSpacing: 16,
    textAlign: 'center',
    marginTop: -8,
    textShadowColor: PALETTE.green,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 15,
  },
  subtitle: {
    color: PALETTE.textSec,
    fontSize: 12,
    letterSpacing: 1,
    marginTop: 12,
    marginBottom: 24,
    textAlign: 'center',
  },
  featureRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 32,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  featureChip: {
    backgroundColor: PALETTE.bgCard,
    borderWidth: 1,
    borderColor: PALETTE.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: 'center',
  },
  featureIcon: { fontSize: 18 },
  featureLabel: { color: PALETTE.textSec, fontSize: 9, letterSpacing: 0.5, marginTop: 2 },
  startBtn: {
    backgroundColor: PALETTE.accent,
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 4,
    marginBottom: 12,
    width: '100%',
    alignItems: 'center',
    shadowColor: PALETTE.accent,
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 8,
  },
  startText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 2,
    fontFamily: 'monospace',
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: PALETTE.borderBright,
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 4,
    marginBottom: 24,
    width: '100%',
    alignItems: 'center',
  },
  secondaryText: {
    color: PALETTE.textSec,
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 1,
  },
  blinkText: {
    color: PALETTE.textSec,
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: 16,
  },
  versionRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
  },
  pixelBadge: {
    backgroundColor: PALETTE.bgCard,
    borderWidth: 1, borderColor: PALETTE.green,
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 3,
  },
  badgeText: { color: PALETTE.green, fontSize: 8, fontWeight: '700', letterSpacing: 2 },
  versionText: { color: PALETTE.textDim, fontSize: 10 },
});
