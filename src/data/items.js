// ─── ITEMS DATABASE ───────────────────────────────────────
// Each item: id, name, emoji, description, stackable, maxStack, type, value

export const ITEMS = {
  // Resources
  wood: {
    id: 'wood', name: 'Wood', emoji: '🪵',
    desc: 'Cut from trees. Used in many crafts.',
    type: 'resource', stackable: true, maxStack: 99, value: 2,
  },
  stone: {
    id: 'stone', name: 'Stone', emoji: '🪨',
    desc: 'Mined from rocks. Basic building material.',
    type: 'resource', stackable: true, maxStack: 99, value: 2,
  },
  iron_ore: {
    id: 'iron_ore', name: 'Iron Ore', emoji: '⛏️',
    desc: 'Raw ore. Smelt it into iron bars.',
    type: 'resource', stackable: true, maxStack: 64, value: 5,
  },
  iron_bar: {
    id: 'iron_bar', name: 'Iron Bar', emoji: '🔩',
    desc: 'Smelted iron. Crafts strong tools.',
    type: 'resource', stackable: true, maxStack: 64, value: 10,
  },
  gold_ore: {
    id: 'gold_ore', name: 'Gold Ore', emoji: '💛',
    desc: 'Rare ore found deep underground.',
    type: 'resource', stackable: true, maxStack: 64, value: 15,
  },
  gold_bar: {
    id: 'gold_bar', name: 'Gold Bar', emoji: '🥇',
    desc: 'Pure gold. Makes legendary gear.',
    type: 'resource', stackable: true, maxStack: 64, value: 30,
  },
  fiber: {
    id: 'fiber', name: 'Fiber', emoji: '🌿',
    desc: 'Harvested from tall grass. Used for rope and cloth.',
    type: 'resource', stackable: true, maxStack: 99, value: 1,
  },
  flower: {
    id: 'flower', name: 'Wildflower', emoji: '🌸',
    desc: 'Pretty and useful. Used in potions.',
    type: 'resource', stackable: true, maxStack: 99, value: 3,
  },
  mushroom: {
    id: 'mushroom', name: 'Mushroom', emoji: '🍄',
    desc: 'Found in dark places. Edible and alchemical.',
    type: 'resource', stackable: true, maxStack: 99, value: 4,
  },
  coal: {
    id: 'coal', name: 'Coal', emoji: '🪨',
    desc: 'Fuel for the furnace.',
    type: 'resource', stackable: true, maxStack: 64, value: 3,
  },
  rope: {
    id: 'rope', name: 'Rope', emoji: '🧵',
    desc: 'Twisted fiber. Used in crafting.',
    type: 'resource', stackable: true, maxStack: 99, value: 4,
  },
  leather: {
    id: 'leather', name: 'Leather', emoji: '🟫',
    desc: 'From animal drops. Used for armor.',
    type: 'resource', stackable: true, maxStack: 64, value: 6,
  },
  crystal: {
    id: 'crystal', name: 'Crystal', emoji: '💎',
    desc: 'Rare magical crystal. Needed for enchantments.',
    type: 'resource', stackable: true, maxStack: 32, value: 25,
  },

  // Food
  food: {
    id: 'food', name: 'Berry', emoji: '🍒',
    desc: 'Restores 10 hunger.',
    type: 'consumable', stackable: true, maxStack: 20, value: 3,
    effect: { hunger: 10 },
  },
  mushroom_stew: {
    id: 'mushroom_stew', name: 'Mushroom Stew', emoji: '🍲',
    desc: 'Restores 35 hunger and 10 HP.',
    type: 'consumable', stackable: true, maxStack: 10, value: 12,
    effect: { hunger: 35, hp: 10 },
  },
  bread: {
    id: 'bread', name: 'Bread', emoji: '🍞',
    desc: 'Restores 25 hunger.',
    type: 'consumable', stackable: true, maxStack: 10, value: 8,
    effect: { hunger: 25 },
  },

  // Potions
  health_potion: {
    id: 'health_potion', name: 'Health Potion', emoji: '🧪',
    desc: 'Restores 50 HP instantly.',
    type: 'consumable', stackable: true, maxStack: 10, value: 20,
    effect: { hp: 50 },
  },
  stamina_potion: {
    id: 'stamina_potion', name: 'Stamina Potion', emoji: '💧',
    desc: 'Restores full stamina.',
    type: 'consumable', stackable: true, maxStack: 10, value: 15,
    effect: { stamina: 100 },
  },

  // Tools
  wood_axe: {
    id: 'wood_axe', name: 'Wood Axe', emoji: '🪓',
    desc: 'Chops trees. Weak but reliable.',
    type: 'tool', toolType: 'axe', power: 1,
    stackable: false, maxStack: 1, value: 8, durability: 60,
  },
  iron_axe: {
    id: 'iron_axe', name: 'Iron Axe', emoji: '🪓',
    desc: 'Strong axe. Harvests more wood.',
    type: 'tool', toolType: 'axe', power: 2,
    stackable: false, maxStack: 1, value: 25, durability: 150,
  },
  wood_pickaxe: {
    id: 'wood_pickaxe', name: 'Wood Pickaxe', emoji: '⛏️',
    desc: 'Mines stone and ore. Breaks easily.',
    type: 'tool', toolType: 'pickaxe', power: 1,
    stackable: false, maxStack: 1, value: 8, durability: 60,
  },
  iron_pickaxe: {
    id: 'iron_pickaxe', name: 'Iron Pickaxe', emoji: '⛏️',
    desc: 'Mines faster and deeper.',
    type: 'tool', toolType: 'pickaxe', power: 2,
    stackable: false, maxStack: 1, value: 30, durability: 150,
  },
  gold_pickaxe: {
    id: 'gold_pickaxe', name: 'Gold Pickaxe', emoji: '⛏️',
    desc: 'The fastest pickaxe. Mines gold ore too.',
    type: 'tool', toolType: 'pickaxe', power: 3,
    stackable: false, maxStack: 1, value: 80, durability: 80,
  },

  // Weapons
  wood_sword: {
    id: 'wood_sword', name: 'Wood Sword', emoji: '🗡️',
    desc: 'Basic sword. Better than nothing.',
    type: 'weapon', damage: 8,
    stackable: false, maxStack: 1, value: 10, durability: 50,
  },
  iron_sword: {
    id: 'iron_sword', name: 'Iron Sword', emoji: '⚔️',
    desc: 'Sharp and reliable. Standard adventurer weapon.',
    type: 'weapon', damage: 18,
    stackable: false, maxStack: 1, value: 40, durability: 120,
  },
  gold_sword: {
    id: 'gold_sword', name: 'Gold Sword', emoji: '🌟',
    desc: 'Legendary blade imbued with power.',
    type: 'weapon', damage: 30,
    stackable: false, maxStack: 1, value: 120, durability: 80,
  },

  // Armor
  leather_helmet: {
    id: 'leather_helmet', name: 'Leather Helmet', emoji: '⛑️',
    desc: 'Basic head protection. +5 defense.',
    type: 'armor', slot: 'head', defense: 5,
    stackable: false, maxStack: 1, value: 18,
  },
  leather_chest: {
    id: 'leather_chest', name: 'Leather Chestplate', emoji: '🦺',
    desc: 'Protects your torso. +10 defense.',
    type: 'armor', slot: 'chest', defense: 10,
    stackable: false, maxStack: 1, value: 28,
  },
  iron_helmet: {
    id: 'iron_helmet', name: 'Iron Helmet', emoji: '⛑️',
    desc: 'Iron forged defense. +12 defense.',
    type: 'armor', slot: 'head', defense: 12,
    stackable: false, maxStack: 1, value: 45,
  },
  iron_chest: {
    id: 'iron_chest', name: 'Iron Chestplate', emoji: '🛡️',
    desc: 'Heavy iron armor. +20 defense.',
    type: 'armor', slot: 'chest', defense: 20,
    stackable: false, maxStack: 1, value: 70,
  },

  // Special
  map_fragment: {
    id: 'map_fragment', name: 'Map Fragment', emoji: '🗺️',
    desc: 'A piece of an ancient map. Collect all 4.',
    type: 'quest', stackable: true, maxStack: 4, value: 50,
  },
  ancient_key: {
    id: 'ancient_key', name: 'Ancient Key', emoji: '🗝️',
    desc: 'Opens the old dungeon chest.',
    type: 'quest', stackable: false, maxStack: 1, value: 100,
  },
  torch: {
    id: 'torch', name: 'Torch', emoji: '🔥',
    desc: 'Lights up dark caves.',
    type: 'placeable', stackable: true, maxStack: 20, value: 3,
  },
  seed: {
    id: 'seed', name: 'Seeds', emoji: '🌱',
    desc: 'Plant on dirt to grow crops.',
    type: 'placeable', stackable: true, maxStack: 20, value: 2,
  },
};

export const getItem = (id) => ITEMS[id] || null;
