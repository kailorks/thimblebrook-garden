// The five tools in the hotbar and what each does to the soil tile it is used on.
import { CROPS, inSeason, stageOf } from './crops.js';
import { clearWilted, compostTile, harvestTile, pourTargets, sowTile, tillTile, waterTile } from './garden.js';
import { addHarvest, useSeed } from './inventory.js';
import { seasonOf } from './calendar.js';

export const TOOLS = [
  { id: 'hoe', name: 'Hoe', key: '1', energy: 4, minutes: 10 },
  { id: 'can', name: 'Watering Can', key: '2', energy: 2, minutes: 5 },
  { id: 'seeds', name: 'Seed Pouch', key: '3', energy: 1, minutes: 5 },
  { id: 'compost', name: 'Compost', key: '4', energy: 2, minutes: 5 },
  { id: 'basket', name: 'Basket', key: '5', energy: 1, minutes: 5 },
];

export function toolById(id) {
  return TOOLS.find((t) => t.id === id);
}

/** Uses the held tool on a tile. Returns what happened: ok, a short line to show, and a sound. */
export function applyTool(game, tile) {
  const inv = game.inv;
  switch (game.tool) {
    case 'hoe': {
      if (tile.plant?.wilted) {
        tillTile(tile);
        return { ok: true, text: 'Cleared the wilted plant', sound: 'dig', fx: 'dirt' };
      }
      if (tile.plant) return { ok: false, text: 'Something is growing here' };
      if (tile.tilled) return { ok: false, text: 'Already tilled' };
      tillTile(tile);
      return { ok: true, text: 'Tilled', sound: 'dig', fx: 'dirt' };
    }
    case 'can': {
      if (inv.can.level <= 0) return { ok: false, text: 'The can is empty: refill it at the well' };
      const targets = pourTargets(game.garden, tile, inv.can.rose);
      let wetted = 0;
      for (const t of targets) if (waterTile(t)) wetted += 1;
      if (wetted === 0) return { ok: false, text: 'The soil is already soaked' };
      inv.can.level -= 1;
      return { ok: true, text: `Watered · soil ${tile.moisture}%`, sound: 'pour', fx: 'water' };
    }
    case 'seeds': {
      const cropId = game.seedChoice;
      const crop = CROPS[cropId];
      if (!inSeason(cropId, seasonOf(game.day))) return { ok: false, text: `${crop.name} will not grow this season` };
      if (!tile.tilled) return { ok: false, text: 'Till the soil first' };
      if (tile.plant) return { ok: false, text: 'This tile is planted' };
      if (!useSeed(inv, cropId)) return { ok: false, text: `No ${crop.name} seeds left: buy some at the market` };
      sowTile(tile, cropId);
      return { ok: true, text: `Sowed ${crop.name} · ripe in ${crop.days} days`, sound: 'sow', fx: 'seed' };
    }
    case 'compost': {
      if (inv.compost <= 0) return { ok: false, text: 'No compost: clear wilted plants or buy a sack' };
      if (!compostTile(tile)) return { ok: false, text: 'This soil is as rich as it gets' };
      inv.compost -= 1;
      return { ok: true, text: `Composted · richness ${tile.fertility}/3`, sound: 'dig', fx: 'dirt' };
    }
    case 'basket': {
      if (tile.plant?.wilted) {
        clearWilted(tile);
        inv.compost += 1;
        return { ok: true, text: 'Wilted plant into compost (+1)', sound: 'dig', fx: 'dirt' };
      }
      if (!tile.plant) return { ok: false, text: 'Nothing to pick' };
      if (stageOf(tile.plant) !== 4) return { ok: false, text: 'Not ripe yet' };
      const picked = harvestTile(tile);
      addHarvest(inv, picked.crop, picked.quality);
      game.stats.harvested += 1;
      return { ok: true, text: `+1 ${CROPS[picked.crop].name} ${'★'.repeat(picked.quality)}`, sound: 'pick', fx: 'sparkle', crop: picked.crop };
    }
    default:
      return { ok: false, text: '' };
  }
}
