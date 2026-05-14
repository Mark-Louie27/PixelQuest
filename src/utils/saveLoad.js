import AsyncStorage from "@react-native-async-storage/async-storage";

const SAVE_KEY = "pixelquest_save_v1";

export async function saveGame(state) {
  try {
    const data = {
      player: state.player,
      inventory: serializeInventory(state.inventory),
      hotbar: state.hotbar,
      equipment: state.equipment,
      day: state.day,
      tick: state.tick,
      worldSeed: state.world?.seed,
      worldObjects: state.world?.objects,
    };
    await AsyncStorage.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error("Save failed:", e);
    return false;
  }
}

export async function loadGame() {
  try {
    const raw = await AsyncStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    console.error("Load failed:", e);
    return null;
  }
}

export async function deleteSave() {
  await AsyncStorage.removeItem(SAVE_KEY);
}

export function hasSave() {
  return AsyncStorage.getItem(SAVE_KEY).then((v) => v !== null);
}

// Strip non-serializable refs from inventory
function serializeInventory(inventory) {
  const out = {};
  Object.entries(inventory).forEach(([id, slot]) => {
    out[id] = {
      itemId: id,
      quantity: slot.quantity,
      durability: slot.durability,
    };
  });
  return out;
}
