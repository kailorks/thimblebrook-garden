// The gardener's pockets: coins, seed packets, the harvest basket (counted by quality star),
// compost sacks and the watering can.
import { CROP_IDS, inSeason } from './crops.js';

/** The seed packets shown in the pouch: those in season, then any others still held (five at most). */
export function pouchCrops(inv, season) {
  const fresh = CROP_IDS.filter((id) => inSeason(id, season));
  const leftover = CROP_IDS.filter((id) => !inSeason(id, season) && (inv.seeds[id] ?? 0) > 0);
  return [...fresh, ...leftover].slice(0, 5);
}

export function makeInventory() {
  return {
    coins: 150,
    seeds: { radish: 8, lettuce: 4, carrot: 3 },
    harvest: {},
    compost: 2,
    can: { level: 12, capacity: 12, rose: false },
  };
}

export function seedCount(inv, cropId) {
  return inv.seeds[cropId] ?? 0;
}

export function useSeed(inv, cropId) {
  if (seedCount(inv, cropId) <= 0) return false;
  inv.seeds[cropId] -= 1;
  return true;
}

export function addSeeds(inv, cropId, count) {
  inv.seeds[cropId] = seedCount(inv, cropId) + count;
}

export function addHarvest(inv, cropId, quality) {
  const slot = (inv.harvest[cropId] ??= [0, 0, 0]);
  slot[quality - 1] += 1;
}

export function harvestCount(inv, cropId) {
  const slot = inv.harvest[cropId];
  return slot ? slot[0] + slot[1] + slot[2] : 0;
}

/** Takes up to n of a crop from the basket, plainest first; returns how many it took. */
export function takeHarvest(inv, cropId, n) {
  const slot = inv.harvest[cropId];
  if (!slot) return 0;
  let taken = 0;
  for (let q = 0; q < 3 && taken < n; q += 1) {
    const take = Math.min(slot[q], n - taken);
    slot[q] -= take;
    taken += take;
  }
  return taken;
}

/** The basket's crops with at least one item, in catalogue order. */
export function basketCrops(inv, order) {
  return order.filter((id) => harvestCount(inv, id) > 0);
}
