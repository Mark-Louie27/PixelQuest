import { useMemo } from 'react';
import { getEffectiveTile } from '../engine/worldGen';
import { TILE_HARVESTABLE, TILES } from '../data/constants';

/**
 * useNearbyTile
 * Returns info about the tile the player is facing.
 * Used to show context hints in the UI (e.g. "Press A to chop tree").
 */
export default function useNearbyTile(world, player) {
  return useMemo(() => {
    if (!world || !player) return null;
    const dirs = { up:[0,-1], down:[0,1], left:[-1,0], right:[1,0] };
    const [dx, dy] = dirs[player.direction] || [0, 1];
    const tx = player.x + dx;
    const ty = player.y + dy;
    const tile = getEffectiveTile(world, tx, ty);
    const harvestable = TILE_HARVESTABLE[tile];

    let hint = null;
    if (harvestable) hint = `⚡ Harvest ${harvestable.item}`;
    else if (tile === TILES.CRAFTING_TABLE) hint = '⚒️ Open Crafting Table';
    else if (tile === TILES.FURNACE)        hint = '🔥 Open Furnace';
    else if (tile === TILES.CHEST)          hint = '📦 Open Chest';

    return { tile, tx, ty, harvestable, hint };
  }, [world, player?.x, player?.y, player?.direction]);
}
