import React, { createContext, useContext, useReducer } from "react";
import {
  PLAYER_MAX_HP,
  PLAYER_MAX_HUNGER,
  PLAYER_MAX_STAMINA,
  HUNGER_DRAIN_RATE,
  STAMINA_REGEN_RATE,
  TILE_SOLID,
  TILE_HARVESTABLE,
  WORLD_COLS,
  WORLD_ROWS,
  TILES,
} from "../data/constants";
import { getEffectiveTile, removeObject } from "./worldGen";
import { ITEMS } from "../data/items";
import { canCraft } from "../data/recipes";

// ── Enemy templates ───────────────────────────────────────
const ENEMY_TYPES = {
  slime: {
    emoji: "🟢",
    name: "Slime",
    hp: 20,
    damage: 5,
    speed: 0.3,
    xpReward: 15,
  },
  goblin: {
    emoji: "👺",
    name: "Goblin",
    hp: 35,
    damage: 12,
    speed: 0.4,
    xpReward: 30,
  },
  bat: {
    emoji: "🦇",
    name: "Cave Bat",
    hp: 15,
    damage: 8,
    speed: 0.5,
    xpReward: 20,
  },
  troll: {
    emoji: "👹",
    name: "Troll",
    hp: 80,
    damage: 20,
    speed: 0.2,
    xpReward: 80,
  },
};

let _enemyId = 1;

// ── Initial State ─────────────────────────────────────────
const initialState = {
  world: null,
  player: {
    x: 20,
    y: 20,
    hp: PLAYER_MAX_HP,
    maxHp: PLAYER_MAX_HP,
    hunger: PLAYER_MAX_HUNGER,
    stamina: PLAYER_MAX_STAMINA,
    xp: 0,
    level: 1,
    direction: "down",
    moving: false,
  },
  inventory: {
    food: { item: ITEMS.food, quantity: 5 },
    fiber: { item: ITEMS.fiber, quantity: 3 },
    wood: { item: ITEMS.wood, quantity: 2 },
    wood_axe: { item: ITEMS.wood_axe, quantity: 1, durability: 60 },
  },
  hotbar: ["food", "wood_axe", null, null, null, null],
  selectedHotbar: 0,
  equipment: { head: null, chest: null, weapon: null },
  enemies: [],
  particles: [],
  messages: [],
  day: 1,
  tick: 0,
  timeOfDay: 0,
  isNight: false,
  paused: false,
  gameOver: false,
  quests: [
    {
      id: "q1",
      title: "First Harvest",
      desc: "Collect 5 wood from trees.",
      goal: { type: "collect", item: "wood", amount: 5 },
      progress: 0,
      done: false,
      claimed: false,
      reward: { xp: 50, item: "rope", qty: 3 },
    },
    {
      id: "q2",
      title: "Tool Up",
      desc: "Craft a Wood Axe.",
      goal: { type: "craft", item: "wood_axe", amount: 1 },
      progress: 0,
      done: false,
      claimed: false,
      reward: { xp: 75, item: "iron_ore", qty: 2 },
    },
    {
      id: "q3",
      title: "Miner's Start",
      desc: "Mine 3 stone.",
      goal: { type: "collect", item: "stone", amount: 3 },
      progress: 0,
      done: false,
      claimed: false,
      reward: { xp: 60, item: "coal", qty: 2 },
    },
    {
      id: "q4",
      title: "Night Survivor",
      desc: "Survive 1 night.",
      goal: { type: "night", item: null, amount: 1 },
      progress: 0,
      done: false,
      claimed: false,
      reward: { xp: 100, item: "health_potion", qty: 2 },
    },
    {
      id: "q5",
      title: "Monster Slayer",
      desc: "Defeat 3 enemies.",
      goal: { type: "kill", item: "any", amount: 3 },
      progress: 0,
      done: false,
      claimed: false,
      reward: { xp: 120, item: "leather", qty: 3 },
    },
  ],
};

// ── Reducer ───────────────────────────────────────────────
function gameReducer(state, action) {
  switch (action.type) {
    case "INIT_WORLD": {
      return {
        ...state,
        world: action.world,
        player: {
          ...state.player,
          x: action.world.spawnX,
          y: action.world.spawnY,
        },
        enemies: [],
        tick: 0,
        day: 1,
        isNight: false,
      };
    }

    case "MOVE_PLAYER": {
      if (!state.world) return state;
      const { dx, dy } = action;
      const { x, y } = state.player;
      const nx = x + dx,
        ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= WORLD_COLS || ny >= WORLD_ROWS)
        return state;
      if (TILE_SOLID.has(getEffectiveTile(state.world, nx, ny)))
        return {
          ...state,
          player: { ...state.player, direction: dirStr(dx, dy) },
        };
      const inWater = state.world.tiles[ny]?.[nx] === TILES.WATER;
      return {
        ...state,
        player: {
          ...state.player,
          x: nx,
          y: ny,
          direction: dirStr(dx, dy),
          moving: true,
          stamina: Math.max(0, state.player.stamina - (inWater ? 0.8 : 0)),
        },
      };
    }

    case "GAME_TICK": {
      if (state.paused || state.gameOver || !state.world) return state;
      const DAY_LEN = 1200;
      const tick = state.tick + 1;
      const timeOfDay = (tick % DAY_LEN) / DAY_LEN;
      const isNight = timeOfDay > 0.6 || timeOfDay < 0.08;
      const day = Math.floor(tick / DAY_LEN) + 1;
      const nightJustFell = isNight && !state.isNight;
      const dawnJustBroke = !isNight && state.isNight;

      let { hp, hunger, stamina } = state.player;
      hunger = Math.max(0, hunger - HUNGER_DRAIN_RATE);
      if (hunger === 0) hp = Math.max(0, hp - 0.05);
      stamina = Math.min(PLAYER_MAX_STAMINA, stamina + STAMINA_REGEN_RATE);

      let ns = {
        ...state,
        tick,
        day,
        timeOfDay,
        isNight,
        player: { ...state.player, hp, hunger, stamina, moving: false },
        gameOver: hp <= 0,
        messages: state.messages.filter((m) => m.expires > tick),
        particles: state.particles.filter((p) => p.expires > tick),
      };

      ns = tickEnemies(ns);

      // Spawn logic
      const spawnChance = isNight ? 0.015 : 0.004;
      if (Math.random() < spawnChance) ns = spawnEnemy(ns);

      // Transition messages
      if (nightJustFell) ns = msg(ns, "🌙 Night falls — beware!", "#7744aa");
      if (dawnJustBroke)
        ns = msg(ns, "☀️ Dawn breaks. You survived.", "#ffaa22");

      // Night quest
      if (dawnJustBroke) ns = questProgress(ns, "night", null, 1);

      return ns;
    }

    case "HARVEST": {
      const { x, y } = action;
      const tile = getEffectiveTile(state.world, x, y);
      const harv = TILE_HARVESTABLE[tile];
      if (!harv) return state;
      const selId = state.hotbar[state.selectedHotbar];
      const tool = selId ? state.inventory[selId]?.item : null;
      if (harv.tool && tool?.toolType !== harv.tool)
        return msg(state, `Need a ${harv.tool}!`, "#ee4455");

      const qty =
        harv.min + Math.floor(Math.random() * (harv.max - harv.min + 1));
      const newWorld = removeObject(state.world, x, y);
      let inv = addToInv(state.inventory, harv.item, qty);

      // Damage tool durability
      if (harv.tool && selId && inv[selId]) {
        const slot = inv[selId];
        const dur = (slot.durability ?? slot.item.durability ?? 99) - 1;
        if (dur <= 0) {
          const copy = { ...inv };
          delete copy[selId];
          inv = copy;
          state = msg(state, `${slot.item.name} broke!`, "#ee4455");
        } else {
          inv = { ...inv, [selId]: { ...slot, durability: dur } };
        }
      }

      let ns = { ...state, world: newWorld, inventory: inv };
      ns = msg(ns, `+${qty} ${ITEMS[harv.item]?.name || harv.item}`, "#44cc77");
      ns = addXP(ns, qty * 2);
      ns = questProgress(ns, "collect", harv.item, qty);
      return ns;
    }

    case "ATTACK_ENEMY": {
      const enemy = state.enemies.find((e) => e.id === action.enemyId);
      if (!enemy) return state;
      const wId = state.equipment.weapon;
      const wDmg =
        wId && state.inventory[wId] ? state.inventory[wId].item.damage || 5 : 5;
      const dmg =
        wDmg + Math.floor(Math.random() * 4) - Math.floor(Math.random() * 2);
      const finalDmg = Math.max(1, dmg);
      let ns = addParticle(state, enemy.x, enemy.y, `-${finalDmg}`, "#ff4444");

      if (enemy.hp - finalDmg <= 0) {
        ns = { ...ns, enemies: ns.enemies.filter((e) => e.id !== enemy.id) };
        ns = msg(
          ns,
          `${enemy.name} defeated! +${enemy.xpReward} XP`,
          "#ffaa22",
        );
        ns = addXP(ns, enemy.xpReward);
        ns = questProgress(ns, "kill", "any", 1);
        const loot = enemyLoot(enemy.type);
        if (loot) {
          ns = {
            ...ns,
            inventory: addToInv(ns.inventory, loot.item, loot.qty),
          };
          ns = msg(
            ns,
            `Dropped: ${ITEMS[loot.item]?.name} ×${loot.qty}`,
            "#44cc77",
          );
        }
      } else {
        ns = {
          ...ns,
          enemies: ns.enemies.map((e) =>
            e.id === enemy.id ? { ...e, hp: e.hp - finalDmg } : e,
          ),
        };
      }
      return ns;
    }

    case "USE_ITEM": {
      const slot = state.inventory[action.itemId];
      if (!slot || slot.item.type !== "consumable") return state;
      const fx = slot.item.effect || {};
      let { hp, hunger, stamina } = state.player;
      if (fx.hp) hp = Math.min(state.player.maxHp, hp + fx.hp);
      if (fx.hunger) hunger = Math.min(PLAYER_MAX_HUNGER, hunger + fx.hunger);
      if (fx.stamina)
        stamina = Math.min(PLAYER_MAX_STAMINA, stamina + fx.stamina);
      const qty = slot.quantity - 1;
      const inv = { ...state.inventory };
      if (qty <= 0) delete inv[action.itemId];
      else inv[action.itemId] = { ...slot, quantity: qty };
      return msg(
        {
          ...state,
          player: { ...state.player, hp, hunger, stamina },
          inventory: inv,
        },
        `Used ${slot.item.name}`,
        "#44cc77",
      );
    }

    case "CRAFT_ITEM": {
      const { recipe } = action;
      if (!canCraft(recipe, state.inventory)) return state;
      let inv = { ...state.inventory };
      Object.entries(recipe.ingredients).forEach(([id, qty]) => {
        if (!inv[id]) return;
        const rem = inv[id].quantity - qty;
        if (rem <= 0) delete inv[id];
        else inv[id] = { ...inv[id], quantity: rem };
      });
      inv = addToInv(inv, recipe.result, recipe.amount);
      let ns = msg(
        { ...state, inventory: inv },
        `Crafted ${recipe.name}!`,
        "#7c4dff",
      );
      ns = addXP(ns, 15);
      ns = questProgress(ns, "craft", recipe.result, recipe.amount);
      return ns;
    }

    case "EQUIP_ITEM": {
      const slot = state.inventory[action.itemId];
      if (!slot) return state;
      const item = slot.item;
      const eq = { ...state.equipment };
      if (item.type === "weapon") eq.weapon = action.itemId;
      else if (item.type === "armor") eq[item.slot] = action.itemId;
      else return state;
      return msg(
        { ...state, equipment: eq },
        `Equipped ${item.name}`,
        "#3388ff",
      );
    }

    case "SELECT_HOTBAR":
      return { ...state, selectedHotbar: action.index };

    case "SET_HOTBAR": {
      const h = [...state.hotbar];
      h[action.index] = action.itemId;
      return { ...state, hotbar: h };
    }

    case "ADD_MESSAGE":
      return msg(state, action.text, action.color);

    case "TOGGLE_PAUSE":
      return { ...state, paused: !state.paused };

    case "CLAIM_QUEST": {
      const quest = state.quests.find((q) => q.id === action.questId);
      if (!quest || !quest.done || quest.claimed) return state;
      const quests = state.quests.map((q) =>
        q.id === action.questId ? { ...q, claimed: true } : q,
      );
      let ns = { ...state, quests };
      ns = addXP(ns, quest.reward.xp);
      if (quest.reward.item)
        ns = {
          ...ns,
          inventory: addToInv(
            ns.inventory,
            quest.reward.item,
            quest.reward.qty,
          ),
        };
      return msg(ns, `Quest claimed! +${quest.reward.xp} XP`, "#ffaa22");
    }

    default:
      return state;
  }
}

// ── Enemy AI ─────────────────────────────────────────────
function spawnEnemy(state) {
  if (state.enemies.length >= 8 || !state.world) return state;
  const { x: px, y: py } = state.player;
  const angle = Math.random() * Math.PI * 2;
  const dist = 8 + Math.floor(Math.random() * 6);
  const ex = Math.round(px + Math.cos(angle) * dist);
  const ey = Math.round(py + Math.sin(angle) * dist);
  if (ex < 1 || ey < 1 || ex >= WORLD_COLS - 1 || ey >= WORLD_ROWS - 1)
    return state;
  if (TILE_SOLID.has(getEffectiveTile(state.world, ex, ey))) return state;

  const pool = state.isNight
    ? ["goblin", "bat", "goblin", "troll"]
    : ["slime", "slime", "goblin"];
  const typeKey = pool[Math.floor(Math.random() * pool.length)];
  const tmpl = ENEMY_TYPES[typeKey];
  const enemy = {
    id: _enemyId++,
    type: typeKey,
    ...tmpl,
    maxHp: tmpl.hp,
    x: ex,
    y: ey,
    cooldown: 0,
  };
  return { ...state, enemies: [...state.enemies, enemy] };
}

function tickEnemies(state) {
  if (!state.world) return state;
  const { x: px, y: py } = state.player;
  let totalDmg = 0;
  const newEnemies = state.enemies.map((e) => {
    const dx = px - e.x,
      dy = py - e.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (e.cooldown > 0) return { ...e, cooldown: e.cooldown - 1 };
    if (dist <= 1.5) {
      // Attack
      const def = getDefense(state);
      totalDmg += Math.max(1, e.damage - Math.floor(def / 3));
      return { ...e, cooldown: 10 };
    }
    // Move
    if (Math.random() < e.speed) {
      const mx = Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : 0;
      const my = Math.abs(dy) > Math.abs(dx) ? Math.sign(dy) : 0;
      const nx = e.x + mx,
        ny = e.y + my;
      if (
        !TILE_SOLID.has(getEffectiveTile(state.world, nx, ny)) &&
        nx >= 0 &&
        ny >= 0
      )
        return { ...e, x: nx, y: ny, cooldown: 2 };
    }
    return e;
  });

  let ns = { ...state, enemies: newEnemies };
  if (totalDmg > 0) {
    const hp = Math.max(0, state.player.hp - totalDmg);
    ns = { ...ns, player: { ...ns.player, hp }, gameOver: hp <= 0 };
    ns = msg(ns, `⚔️ -${totalDmg} HP!`, "#ee4455");
  }
  return ns;
}

function getDefense(state) {
  let d = 0;
  ["head", "chest"].forEach((slot) => {
    const id = state.equipment[slot];
    if (id && state.inventory[id]) d += state.inventory[id].item.defense || 0;
  });
  return d;
}

function enemyLoot(type) {
  const t = {
    slime: [[null], [{ item: "fiber", qty: 1 }]],
    goblin: [
      [{ item: "stone", qty: 2 }],
      [{ item: "iron_ore", qty: 1 }],
      [null],
    ],
    bat: [[{ item: "leather", qty: 1 }], [null], [null]],
    troll: [
      [{ item: "iron_ore", qty: 2 }],
      [{ item: "leather", qty: 2 }],
      [{ item: "gold_ore", qty: 1 }],
    ],
  };
  const pool = t[type] || [[null]];
  return pool[Math.floor(Math.random() * pool.length)][0];
}

// ── Helpers ───────────────────────────────────────────────
function dirStr(dx, dy) {
  if (dy < 0) return "up";
  if (dy > 0) return "down";
  if (dx < 0) return "left";
  return "right";
}

function addToInv(inv, itemId, qty) {
  const item = ITEMS[itemId];
  if (!item) return inv;
  const ex = inv[itemId];
  if (ex && item.stackable)
    return {
      ...inv,
      [itemId]: { ...ex, quantity: Math.min(ex.quantity + qty, item.maxStack) },
    };
  return {
    ...inv,
    [itemId]: { item, quantity: qty, durability: item.durability },
  };
}

function msg(state, text, color = "#e8e0ff") {
  const id = Date.now() + Math.random();
  return {
    ...state,
    messages: [
      ...state.messages.slice(-4),
      { text, color, id, expires: state.tick + 55 },
    ],
  };
}

function addParticle(state, x, y, text, color) {
  const id = Date.now() + Math.random();
  return {
    ...state,
    particles: [
      ...state.particles.slice(-10),
      { id, x, y, text, color, expires: state.tick + 12 },
    ],
  };
}

function addXP(state, amount) {
  const xp = state.player.xp + amount;
  const need = state.player.level * 100;
  if (xp >= need) {
    const level = state.player.level + 1;
    const maxHp = PLAYER_MAX_HP + (level - 1) * 10;
    let s = {
      ...state,
      player: { ...state.player, xp: xp - need, level, maxHp, hp: maxHp },
    };
    return msg(s, `⭐ Level ${level}! Max HP ↑`, "#ffaa22");
  }
  return { ...state, player: { ...state.player, xp } };
}

function questProgress(state, type, item, amount) {
  let notified = false;
  const quests = state.quests.map((q) => {
    if (q.done || q.claimed) return q;
    const g = q.goal;
    const match =
      g.type === type && (g.item === item || g.item === "any" || item === null);
    if (!match) return q;
    const progress = Math.min(g.amount, q.progress + amount);
    const done = progress >= g.amount;
    if (done && !q.done) notified = true;
    return { ...q, progress, done };
  });
  let ns = { ...state, quests };
  if (notified) {
    const done = quests.find(
      (q) => q.done && !state.quests.find((o) => o.id === q.id)?.done,
    );
    if (done) ns = msg(ns, `✅ Quest done: ${done.title}!`, "#ffaa22");
  }
  return ns;
}

// ── Context ───────────────────────────────────────────────
export const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be inside GameProvider");
  return ctx;
}
