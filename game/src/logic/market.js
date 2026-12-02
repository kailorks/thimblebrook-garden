// Mossgate Market: buys the harvest (better stars pay more, the crop in demand this week pays
// half again) and sells seeds, compost and can upgrades.
import { CROPS, CROP_IDS, inSeason } from './crops.js';
import { seasonOf } from './calendar.js';
import { makeRng } from './rng.js';
import { addSeeds, takeHarvest } from './inventory.js';

export const QUALITY_BONUS = [1, 1.25, 1.6];
export const DEMAND_BONUS = 1.5;

export const SUPPLIES = [
  { id: 'compost', name: 'Compost sack', note: '+1 soil richness', cost: 30 },
  { id: 'bigcan', name: 'Tall tin can', note: 'holds 20 pours', cost: 280 },
  { id: 'rose', name: 'Copper rose', note: 'waters a cross of 5', cost: 450 },
];

/** The crop the market wants this week: one that grows this season, drawn from the seed. */
export function demandCrop(day, seed) {
  const season = seasonOf(day);
  const choices = CROP_IDS.filter((id) => inSeason(id, season));
  const week = Math.floor(day / 7);
  return choices[makeRng(seed * 131 + week * 977).int(choices.length)];
}

export function sellPrice(cropId, quality, day, seed) {
  const demand = demandCrop(day, seed) === cropId ? DEMAND_BONUS : 1;
  return Math.round(CROPS[cropId].price * QUALITY_BONUS[quality - 1] * demand);
}

/** Sells every crop of one kind in the basket; returns the coins it made. */
export function sellCrop(game, cropId) {
  const slot = game.inv.harvest[cropId];
  if (!slot) return 0;
  let coins = 0;
  for (let q = 1; q <= 3; q += 1) coins += slot[q - 1] * sellPrice(cropId, q, game.day, game.seed);
  game.inv.harvest[cropId] = [0, 0, 0];
  game.inv.coins += coins;
  game.stats.earned += coins;
  game.earnedToday += coins;
  return coins;
}

export function seedsForSale(day) {
  const season = seasonOf(day);
  return CROP_IDS.filter((id) => inSeason(id, season));
}

export function buySeeds(game, cropId, count) {
  const cost = CROPS[cropId].seedCost * count;
  if (game.inv.coins < cost) return false;
  game.inv.coins -= cost;
  addSeeds(game.inv, cropId, count);
  return true;
}

export function buySupply(game, id) {
  const item = SUPPLIES.find((s) => s.id === id);
  if (!item || game.inv.coins < item.cost) return false;
  const can = game.inv.can;
  if (id === 'bigcan' && can.capacity >= 20) return false;
  if (id === 'rose' && can.rose) return false;
  game.inv.coins -= item.cost;
  if (id === 'compost') game.inv.compost += 1;
  if (id === 'bigcan') can.capacity = 20;
  if (id === 'rose') can.rose = true;
  return true;
}

export { takeHarvest };
