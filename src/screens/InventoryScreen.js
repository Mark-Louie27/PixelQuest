import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Modal,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGame } from "../engine/gameState";
import { PALETTE } from "../data/constants";

const TABS = ["All", "Resources", "Tools", "Weapons", "Armor", "Food"];

export default function InventoryScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { state, dispatch } = useGame();
  const [tab, setTab] = useState("All");
  const [selected, setSelected] = useState(null);

  const items = Object.values(state.inventory);

  const filtered =
    tab === "All"
      ? items
      : items.filter((slot) => {
          const type = slot.item.type;
          if (tab === "Resources") return type === "resource";
          if (tab === "Tools") return type === "tool";
          if (tab === "Weapons") return type === "weapon";
          if (tab === "Armor") return type === "armor";
          if (tab === "Food") return type === "consumable";
          return true;
        });

  const handleUse = (slot) => {
    if (slot.item.type === "consumable") {
      dispatch({ type: "USE_ITEM", itemId: slot.item.id });
      setSelected(null);
    } else if (slot.item.type === "weapon" || slot.item.type === "armor") {
      dispatch({ type: "EQUIP_ITEM", itemId: slot.item.id });
      setSelected(null);
    }
  };

  const handleHotbar = (slot, index) => {
    dispatch({ type: "SET_HOTBAR", index, itemId: slot.item.id });
    setSelected(null);
  };

  const eq = state.equipment;

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>🎒 Inventory</Text>
        <Text style={styles.itemCount}>{items.length} items</Text>
      </View>

      {/* Equipment Slots */}
      <View style={styles.equipRow}>
        <EquipSlot label="Head" itemId={eq.head} inventory={state.inventory} />
        <EquipSlot
          label="Chest"
          itemId={eq.chest}
          inventory={state.inventory}
        />
        <EquipSlot
          label="Weapon"
          itemId={eq.weapon}
          inventory={state.inventory}
        />
      </View>

      {/* Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabBar}
      >
        {TABS.map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.tab, tab === t && styles.tabActive]}
            onPress={() => setTab(t)}
          >
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Grid */}
      <FlatList
        data={filtered}
        numColumns={4}
        keyExtractor={(s) => s.item.id}
        contentContainerStyle={styles.grid}
        renderItem={({ item: slot }) => (
          <TouchableOpacity
            style={[
              styles.itemCell,
              selected?.item.id === slot.item.id && styles.itemCellSelected,
            ]}
            onPress={() => setSelected(slot)}
            activeOpacity={0.8}
          >
            <Text style={styles.itemEmoji}>{slot.item.emoji}</Text>
            {slot.item.stackable && slot.quantity > 1 && (
              <Text style={styles.itemQty}>{slot.quantity}</Text>
            )}
            {slot.durability !== undefined && (
              <View style={styles.durabilityBar}>
                <View
                  style={[
                    styles.durabilityFill,
                    {
                      width: `${(slot.durability / slot.item.durability) * 100}%`,
                      backgroundColor:
                        slot.durability > 50
                          ? PALETTE.green
                          : slot.durability > 20
                            ? PALETTE.amber
                            : PALETTE.red,
                    },
                  ]}
                />
              </View>
            )}
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No items in this category</Text>
        }
      />

      {/* Item Detail Modal */}
      <Modal visible={!!selected} transparent animationType="slide">
        <TouchableOpacity
          style={styles.modalBg}
          onPress={() => setSelected(null)}
          activeOpacity={1}
        >
          {selected && (
            <View style={styles.detailPanel}>
              <Text style={styles.detailEmoji}>{selected.item.emoji}</Text>
              <Text style={styles.detailName}>{selected.item.name}</Text>
              <Text style={styles.detailType}>
                {selected.item.type.toUpperCase()}
              </Text>
              <Text style={styles.detailDesc}>{selected.item.desc}</Text>

              {selected.item.effect && (
                <View style={styles.effectRow}>
                  {selected.item.effect.hp && (
                    <EffectTag
                      label={`+${selected.item.effect.hp} HP`}
                      color={PALETTE.red}
                    />
                  )}
                  {selected.item.effect.hunger && (
                    <EffectTag
                      label={`+${selected.item.effect.hunger} Hunger`}
                      color={PALETTE.amber}
                    />
                  )}
                  {selected.item.effect.stamina && (
                    <EffectTag
                      label={`+${selected.item.effect.stamina} Stamina`}
                      color={PALETTE.cyan}
                    />
                  )}
                </View>
              )}

              {selected.item.damage && (
                <EffectTag
                  label={`⚔️ ${selected.item.damage} DMG`}
                  color={PALETTE.red}
                />
              )}
              {selected.item.defense && (
                <EffectTag
                  label={`🛡️ ${selected.item.defense} DEF`}
                  color={PALETTE.blue}
                />
              )}

              <Text style={styles.detailQty}>
                x{selected.quantity} · 💰 {selected.item.value} each
              </Text>

              <View style={styles.actionRow}>
                {selected.item.type === "consumable" && (
                  <ActionButton
                    label="USE"
                    color={PALETTE.green}
                    onPress={() => handleUse(selected)}
                  />
                )}
                {(selected.item.type === "weapon" ||
                  selected.item.type === "armor") && (
                  <ActionButton
                    label="EQUIP"
                    color={PALETTE.blue}
                    onPress={() => handleUse(selected)}
                  />
                )}
                <ActionButton
                  label="HOTBAR 1"
                  color={PALETTE.accent}
                  onPress={() => handleHotbar(selected, 0)}
                />
                <ActionButton
                  label="HOTBAR 2"
                  color={PALETTE.accent}
                  onPress={() => handleHotbar(selected, 1)}
                />
              </View>
            </View>
          )}
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

function EquipSlot({ label, itemId, inventory }) {
  const slot = itemId ? inventory[itemId] : null;
  return (
    <View style={styles.equipSlot}>
      <Text style={styles.equipIcon}>{slot ? slot.item.emoji : "·"}</Text>
      <Text style={styles.equipLabel}>{label}</Text>
    </View>
  );
}

function EffectTag({ label, color }) {
  return (
    <View style={[styles.effectTag, { borderColor: color }]}>
      <Text style={[styles.effectText, { color }]}>{label}</Text>
    </View>
  );
}

function ActionButton({ label, color, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.actionBtn, { borderColor: color }]}
      onPress={onPress}
    >
      <Text style={[styles.actionText, { color }]}>{label}</Text>
    </TouchableOpacity>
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
  itemCount: { color: PALETTE.textSec, fontSize: 12 },
  equipRow: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: PALETTE.border,
  },
  equipSlot: {
    flex: 1,
    backgroundColor: PALETTE.bgCard,
    borderWidth: 1,
    borderColor: PALETTE.border,
    borderRadius: 8,
    padding: 10,
    alignItems: "center",
  },
  equipIcon: { fontSize: 28 },
  equipLabel: {
    color: PALETTE.textSec,
    fontSize: 9,
    letterSpacing: 1,
    marginTop: 4,
  },
  tabBar: { paddingHorizontal: 12, paddingVertical: 8, maxHeight: 50 },
  tab: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginRight: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: PALETTE.border,
  },
  tabActive: { backgroundColor: PALETTE.accent, borderColor: PALETTE.accent },
  tabText: { color: PALETTE.textSec, fontSize: 12 },
  tabTextActive: { color: "#fff", fontWeight: "700" },
  grid: { padding: 12, gap: 8 },
  itemCell: {
    flex: 1,
    aspectRatio: 1,
    backgroundColor: PALETTE.bgCard,
    borderWidth: 1,
    borderColor: PALETTE.border,
    borderRadius: 8,
    margin: 4,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  itemCellSelected: {
    borderColor: PALETTE.accent,
    borderWidth: 2,
    backgroundColor: "rgba(124,77,255,0.15)",
  },
  itemEmoji: { fontSize: 28 },
  itemQty: {
    position: "absolute",
    bottom: 2,
    right: 4,
    color: "#fff",
    fontSize: 9,
    fontWeight: "700",
  },
  durabilityBar: {
    position: "absolute",
    bottom: 2,
    left: 4,
    right: 4,
    height: 2,
    backgroundColor: PALETTE.bgPanel,
    borderRadius: 1,
  },
  durabilityFill: { height: "100%", borderRadius: 1 },
  emptyText: {
    color: PALETTE.textSec,
    textAlign: "center",
    padding: 40,
    fontSize: 14,
  },
  modalBg: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.7)",
  },
  detailPanel: {
    backgroundColor: PALETTE.bgPanel,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    borderColor: PALETTE.border,
    padding: 24,
    alignItems: "center",
  },
  detailEmoji: { fontSize: 52, marginBottom: 8 },
  detailName: {
    color: PALETTE.textPrim,
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 4,
  },
  detailType: {
    color: PALETTE.accent,
    fontSize: 10,
    letterSpacing: 2,
    marginBottom: 12,
  },
  detailDesc: {
    color: PALETTE.textSec,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 16,
  },
  effectRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
    flexWrap: "wrap",
    justifyContent: "center",
  },
  effectTag: {
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  effectText: { fontSize: 12, fontWeight: "700" },
  detailQty: { color: PALETTE.textSec, fontSize: 12, marginBottom: 20 },
  actionRow: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
    justifyContent: "center",
  },
  actionBtn: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  actionText: { fontSize: 12, fontWeight: "700", letterSpacing: 1 },
});
