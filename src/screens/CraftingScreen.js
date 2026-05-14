import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGame } from '../engine/gameState';
import { RECIPES, canCraft } from '../data/recipes';
import { ITEMS } from '../data/items';
import { PALETTE } from '../data/constants';

const CATEGORIES = ['All', 'basics', 'tools', 'combat', 'armor', 'consumables', 'smelting'];
const CAT_EMOJI = {
  All: '⚒️', basics: '🔧', tools: '🛠️', combat: '⚔️',
  armor: '🛡️', consumables: '🍲', smelting: '🔥',
};

export default function CraftingScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useGame();
  const station = route.params?.station || null;
  const [category, setCategory] = useState('All');

  const recipes = useMemo(() => {
    return RECIPES.filter(r => {
      if (r.station !== station) return false;
      if (category !== 'All' && r.category !== category) return false;
      return true;
    });
  }, [station, category]);

  const stationName = station
    ? station === 'crafting_table' ? '⚒️ Crafting Table' : '🔥 Furnace'
    : '🤲 Hand Crafting';

  const handleCraft = (recipe) => {
    if (canCraft(recipe, state.inventory)) {
      dispatch({ type: 'CRAFT_ITEM', recipe });
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{stationName}</Text>
        <Text style={styles.recipeCount}>{recipes.length} recipes</Text>
      </View>

      {/* Category tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabBar}>
        {CATEGORIES.filter(c => c === 'All' || RECIPES.some(r => r.station === station && r.category === c)).map(c => (
          <TouchableOpacity
            key={c}
            style={[styles.tab, category === c && styles.tabActive]}
            onPress={() => setCategory(c)}
          >
            <Text style={styles.tabEmoji}>{CAT_EMOJI[c]}</Text>
            <Text style={[styles.tabText, category === c && styles.tabTextActive]}>
              {c.charAt(0).toUpperCase() + c.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Recipe list */}
      <FlatList
        data={recipes}
        keyExtractor={r => r.id}
        contentContainerStyle={styles.list}
        renderItem={({ item: recipe }) => {
          const craftable = canCraft(recipe, state.inventory);
          const resultItem = ITEMS[recipe.result];

          return (
            <View style={[styles.recipeCard, craftable && styles.recipeCardReady]}>
              <View style={styles.recipeLeft}>
                <Text style={styles.recipeEmoji}>{resultItem?.emoji || '?'}</Text>
                <View>
                  <Text style={styles.recipeName}>{recipe.name}</Text>
                  <Text style={styles.recipeDesc}>{resultItem?.desc}</Text>
                </View>
              </View>

              {/* Ingredients */}
              <View style={styles.ingredients}>
                {Object.entries(recipe.ingredients).map(([id, qty]) => {
                  const have = state.inventory[id]?.quantity || 0;
                  const enough = have >= qty;
                  return (
                    <View key={id} style={styles.ingredient}>
                      <Text style={styles.ingredEmoji}>{ITEMS[id]?.emoji || '?'}</Text>
                      <Text style={[styles.ingredCount, { color: enough ? PALETTE.green : PALETTE.red }]}>
                        {have}/{qty}
                      </Text>
                    </View>
                  );
                })}
              </View>

              {/* Craft button */}
              <TouchableOpacity
                style={[styles.craftBtn, !craftable && styles.craftBtnDisabled]}
                onPress={() => handleCraft(recipe)}
                disabled={!craftable}
                activeOpacity={0.8}
              >
                <Text style={[styles.craftBtnText, !craftable && styles.craftBtnTextDisabled]}>
                  {craftable ? `CRAFT\n×${recipe.amount}` : 'NEED\nMORE'}
                </Text>
              </TouchableOpacity>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🔧</Text>
            <Text style={styles.emptyText}>
              No recipes available{station ? ' at this station' : ' by hand'}.
            </Text>
            {!station && (
              <Text style={styles.emptyHint}>
                Find a Crafting Table or Furnace in the world for more recipes!
              </Text>
            )}
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PALETTE.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: PALETTE.border,
  },
  backBtn: { padding: 4 },
  backText: { color: PALETTE.accent, fontSize: 14, fontWeight: '600' },
  title: { color: PALETTE.textPrim, fontSize: 16, fontWeight: '800' },
  recipeCount: { color: PALETTE.textSec, fontSize: 12 },
  tabBar: { paddingHorizontal: 12, paddingVertical: 8, maxHeight: 56 },
  tab: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 12, paddingVertical: 6,
    marginRight: 6, borderRadius: 20,
    borderWidth: 1, borderColor: PALETTE.border,
  },
  tabActive: { backgroundColor: PALETTE.accent, borderColor: PALETTE.accent },
  tabEmoji: { fontSize: 13 },
  tabText: { color: PALETTE.textSec, fontSize: 11 },
  tabTextActive: { color: '#fff', fontWeight: '700' },
  list: { padding: 12, gap: 10 },
  recipeCard: {
    backgroundColor: PALETTE.bgCard,
    borderWidth: 1, borderColor: PALETTE.border,
    borderRadius: 12, padding: 12,
    flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  recipeCardReady: {
    borderColor: 'rgba(124,77,255,0.4)',
    backgroundColor: 'rgba(124,77,255,0.05)',
  },
  recipeLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  recipeEmoji: { fontSize: 32 },
  recipeName: { color: PALETTE.textPrim, fontSize: 14, fontWeight: '700', marginBottom: 2 },
  recipeDesc: { color: PALETTE.textSec, fontSize: 10, lineHeight: 14 },
  ingredients: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 6,
    justifyContent: 'center', maxWidth: 90,
  },
  ingredient: { alignItems: 'center' },
  ingredEmoji: { fontSize: 16 },
  ingredCount: { fontSize: 9, fontWeight: '700', marginTop: 1 },
  craftBtn: {
    backgroundColor: PALETTE.accent,
    borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8,
    alignItems: 'center', minWidth: 56,
    shadowColor: PALETTE.accent, shadowOpacity: 0.4, shadowRadius: 8, elevation: 4,
  },
  craftBtnDisabled: {
    backgroundColor: PALETTE.bgPanel,
    borderWidth: 1, borderColor: PALETTE.border,
    shadowOpacity: 0,
  },
  craftBtnText: {
    color: '#fff', fontSize: 10, fontWeight: '800',
    letterSpacing: 0.5, textAlign: 'center',
  },
  craftBtnTextDisabled: { color: PALETTE.textDim },
  empty: { alignItems: 'center', padding: 48 },
  emptyEmoji: { fontSize: 40, marginBottom: 12 },
  emptyText: { color: PALETTE.textSec, fontSize: 14, textAlign: 'center', marginBottom: 8 },
  emptyHint: { color: PALETTE.textDim, fontSize: 12, textAlign: 'center', fontStyle: 'italic' },
});
