// ─── CRAFTING RECIPES ─────────────────────────────────────
// Each recipe: id, result item, amount crafted, ingredients, station (null = hand), category

export const RECIPES = [
  // ── HAND CRAFTING ─────────────────────────────────────
  {
    id: 'craft_rope',
    result: 'rope', amount: 1,
    ingredients: { fiber: 3 },
    station: null, category: 'basics',
    name: 'Rope',
  },
  {
    id: 'craft_wood_axe',
    result: 'wood_axe', amount: 1,
    ingredients: { wood: 3, rope: 1 },
    station: null, category: 'tools',
    name: 'Wood Axe',
  },
  {
    id: 'craft_wood_pickaxe',
    result: 'wood_pickaxe', amount: 1,
    ingredients: { wood: 3, rope: 1 },
    station: null, category: 'tools',
    name: 'Wood Pickaxe',
  },
  {
    id: 'craft_wood_sword',
    result: 'wood_sword', amount: 1,
    ingredients: { wood: 4, rope: 1 },
    station: null, category: 'combat',
    name: 'Wood Sword',
  },
  {
    id: 'craft_torch',
    result: 'torch', amount: 4,
    ingredients: { wood: 1, coal: 1 },
    station: null, category: 'basics',
    name: 'Torch (x4)',
  },

  // ── CRAFTING TABLE ────────────────────────────────────
  {
    id: 'craft_iron_axe',
    result: 'iron_axe', amount: 1,
    ingredients: { iron_bar: 3, wood: 2 },
    station: 'crafting_table', category: 'tools',
    name: 'Iron Axe',
  },
  {
    id: 'craft_iron_pickaxe',
    result: 'iron_pickaxe', amount: 1,
    ingredients: { iron_bar: 3, wood: 2 },
    station: 'crafting_table', category: 'tools',
    name: 'Iron Pickaxe',
  },
  {
    id: 'craft_gold_pickaxe',
    result: 'gold_pickaxe', amount: 1,
    ingredients: { gold_bar: 3, iron_bar: 2, wood: 2 },
    station: 'crafting_table', category: 'tools',
    name: 'Gold Pickaxe',
  },
  {
    id: 'craft_iron_sword',
    result: 'iron_sword', amount: 1,
    ingredients: { iron_bar: 4, wood: 1 },
    station: 'crafting_table', category: 'combat',
    name: 'Iron Sword',
  },
  {
    id: 'craft_gold_sword',
    result: 'gold_sword', amount: 1,
    ingredients: { gold_bar: 4, crystal: 1 },
    station: 'crafting_table', category: 'combat',
    name: 'Gold Sword',
  },
  {
    id: 'craft_leather_helmet',
    result: 'leather_helmet', amount: 1,
    ingredients: { leather: 4, rope: 2 },
    station: 'crafting_table', category: 'armor',
    name: 'Leather Helmet',
  },
  {
    id: 'craft_leather_chest',
    result: 'leather_chest', amount: 1,
    ingredients: { leather: 8, rope: 3 },
    station: 'crafting_table', category: 'armor',
    name: 'Leather Chestplate',
  },
  {
    id: 'craft_iron_helmet',
    result: 'iron_helmet', amount: 1,
    ingredients: { iron_bar: 5, leather: 2 },
    station: 'crafting_table', category: 'armor',
    name: 'Iron Helmet',
  },
  {
    id: 'craft_iron_chest',
    result: 'iron_chest', amount: 1,
    ingredients: { iron_bar: 8, leather: 3 },
    station: 'crafting_table', category: 'armor',
    name: 'Iron Chestplate',
  },
  {
    id: 'craft_health_potion',
    result: 'health_potion', amount: 1,
    ingredients: { flower: 3, mushroom: 1 },
    station: 'crafting_table', category: 'consumables',
    name: 'Health Potion',
  },
  {
    id: 'craft_stamina_potion',
    result: 'stamina_potion', amount: 1,
    ingredients: { flower: 2, fiber: 3 },
    station: 'crafting_table', category: 'consumables',
    name: 'Stamina Potion',
  },
  {
    id: 'craft_bread',
    result: 'bread', amount: 2,
    ingredients: { food: 4, wood: 1 },
    station: 'crafting_table', category: 'consumables',
    name: 'Bread (x2)',
  },
  {
    id: 'craft_mushroom_stew',
    result: 'mushroom_stew', amount: 1,
    ingredients: { mushroom: 3, food: 2 },
    station: 'crafting_table', category: 'consumables',
    name: 'Mushroom Stew',
  },

  // ── FURNACE ───────────────────────────────────────────
  {
    id: 'smelt_iron',
    result: 'iron_bar', amount: 1,
    ingredients: { iron_ore: 2, coal: 1 },
    station: 'furnace', category: 'smelting',
    name: 'Iron Bar',
  },
  {
    id: 'smelt_gold',
    result: 'gold_bar', amount: 1,
    ingredients: { gold_ore: 2, coal: 2 },
    station: 'furnace', category: 'smelting',
    name: 'Gold Bar',
  },
];

export const getAvailableRecipes = (station = null, inventory = {}) => {
  return RECIPES.filter(r => r.station === station);
};

export const canCraft = (recipe, inventory) => {
  return Object.entries(recipe.ingredients).every(
    ([item, amount]) => (inventory[item]?.quantity || 0) >= amount
  );
};
