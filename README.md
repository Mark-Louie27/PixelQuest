# PixelQuest 🎮
A 2D pixel art adventure, crafting, and collection mobile game built with React Native + Expo.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start Expo development server
npx expo start

# 3. Scan QR code with Expo Go app (iOS / Android)
#    OR press 'a' for Android emulator / 'i' for iOS simulator
```

---

## 📁 Folder Structure

```
PixelQuest/
├── App.js                        # Root entry — Navigation setup
├── app.json                      # Expo config
├── babel.config.js
├── package.json
│
└── src/
    ├── screens/
    │   ├── TitleScreen.js        # Main menu with pixel art UI
    │   ├── GameScreen.js         # Core gameplay loop
    │   ├── InventoryScreen.js    # Item grid + equip/use
    │   ├── CraftingScreen.js     # Recipe browser + crafting
    │   └── MapScreen.js          # World atlas + tips
    │
    ├── components/
    │   ├── PixelWorldView.js     # Tile grid renderer (pure RN Views)
    │   ├── HUD.js                # HP/hunger/stamina bars + hotbar
    │   └── DPad.js               # Touch d-pad + action buttons
    │
    ├── engine/
    │   ├── gameState.js          # Global state (useReducer + Context)
    │   └── worldGen.js           # Procedural world generator (noise)
    │
    ├── data/
    │   ├── constants.js          # Tile types, colors, game config
    │   ├── items.js              # Full item database (~30 items)
    │   └── recipes.js            # Crafting recipes (hand/table/furnace)
    │
    └── utils/
        └── saveLoad.js           # AsyncStorage save/load
```

---

## 🎮 Game Features

### Core Loop
- **Explore** a procedurally generated 40×40 tile world
- **Harvest** resources: wood, stone, ore, fiber, flowers, mushrooms
- **Craft** tools, weapons, armor, food, and potions
- **Survive**: manage HP, hunger, and stamina

### World Generation
- Seed-based noise algorithm → unique world every run
- Multiple biomes: Forest, Mountains, Desert, Tundra, Plains, Ocean
- Objects placed procedurally: trees, rocks, ores, flowers, mushrooms
- Fixed structures near spawn: Crafting Table, Furnace, Chest

### Items (30+ total)
| Category     | Items |
|-------------|-------|
| Resources    | Wood, Stone, Iron/Gold Ore & Bar, Fiber, Flower, Mushroom, Coal, Rope, Leather, Crystal |
| Food         | Berry, Bread, Mushroom Stew |
| Potions      | Health Potion, Stamina Potion |
| Tools        | Wood/Iron/Gold Axe, Wood/Iron/Gold Pickaxe |
| Weapons      | Wood/Iron/Gold Sword |
| Armor        | Leather/Iron Helmet & Chestplate |
| Special      | Map Fragment, Ancient Key, Torch, Seeds |

### Crafting Stations
| Station        | Unlocks |
|---------------|---------|
| Hand           | Rope, Wood tools, Torch |
| Crafting Table | Iron tools, Swords, Armor, Potions, Food |
| Furnace        | Iron Bar, Gold Bar (smelting) |

### Player Progression
- XP system with level-ups
- Equipment slots (head, chest, weapon)
- 6-slot hotbar for quick access
- Direction-aware interaction (face then act)

---

## 🎨 Rendering Architecture

The world renderer (`PixelWorldView.js`) uses **pure React Native Views** — no native canvas or Skia required. Each tile is a `<View>` with emoji overlays for objects like trees, ores, and structures.

### For Production Performance
Replace `PixelWorldView.js` with one of:
- **`@shopify/react-native-skia`** — GPU canvas, draw pixel art with proper canvas API
- **`expo-gl`** — WebGL renderer for 60fps tile maps
- **`react-native-game-engine`** — Entity-component game loop

---

## 📦 Key Dependencies

| Package | Purpose |
|---------|---------|
| `expo` | Cross-platform RN build toolchain |
| `@react-navigation/native` | Screen navigation |
| `react-native-gesture-handler` | Touch gesture support |
| `react-native-reanimated` | Smooth animations |
| `expo-haptics` | Touch feedback on d-pad |
| `expo-keep-awake` | Prevent screen sleep during gameplay |
| `@react-native-async-storage/async-storage` | Save/load game data |

---

## 🆓 Free Pixel Art Resources

Use these to replace emoji tiles with real sprite sheets:

### Sprite Sheets (Free / Open License)
| Resource | URL | License |
|----------|-----|---------|
| **Kenney.nl** | https://kenney.nl/assets | CC0 (Public Domain) |
| **OpenGameArt** | https://opengameart.org | Various (CC0, CC-BY) |
| **LPC Sprite Sheet** | https://lpc.opengameart.org | CC-BY-SA |
| **Itch.io Free Assets** | https://itch.io/game-assets/free | Varies per pack |
| **16x16 Dungeon Tileset** | https://0x72.itch.io/16x16-dungeon-tileset | CC0 |
| **RPG Nature Tileset** | https://stealthix.itch.io/rpg-nature-tileset | Free |

### Recommended Kenney Packs (all CC0)
- `Tiny Town` — buildings and environment tiles
- `Roguelike/RPG pack` — characters, items, UI
- `Pixel Platformer` — terrain tiles
- `1-Bit Pack` — 1-bit pixel art everything

### Loading Sprites in React Native
```js
// In your component
<Image
  source={require('../assets/sprites/tree.png')}
  style={{ width: 32, height: 32, imageRendering: 'pixelated' }}
  resizeMode="contain"
/>

// For sprite sheets, use react-native-sprite-sheet or
// manually calculate source rectangles
```

---

## 🔊 Free Sound Resources

| Resource | URL |
|----------|-----|
| **Freesound.org** | https://freesound.org |
| **OpenGameArt Audio** | https://opengameart.org/content/level-up-sound-effects |
| **Kenney Audio** | https://kenney.nl/assets?q=audio |
| **Mixkit** | https://mixkit.co/free-sound-effects/game |

Add sounds using `expo-av`:
```js
import { Audio } from 'expo-av';
const { sound } = await Audio.Sound.createAsync(require('../assets/sounds/harvest.mp3'));
await sound.playAsync();
```

---

## 🗺️ Roadmap / Expansion Ideas

- [ ] Enemy mobs (slimes, goblins, cave bats)
- [ ] Day/night cycle with lighting effects
- [ ] Inventory drag-and-drop
- [ ] Building system (place tiles)
- [ ] Quest system with NPCs
- [ ] Multiplayer via WebSocket
- [ ] Biome-specific music
- [ ] Chest loot tables
- [ ] Farming system (plant seeds, water crops)
- [ ] Mini-map overlay
- [ ] Cloud save via Firebase

---

## 📱 Device Requirements

- iOS 13+ / Android 8+
- Expo Go for development
- ~50MB installed size (without sprites)

---

Made with ❤️ using React Native + Expo
