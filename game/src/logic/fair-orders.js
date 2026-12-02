// The season's fair order: a basket the village fair wants by the season's last day, paid as a
// lump bonus. It pulls the planting plan toward crops the season rewards.
import { harvestCount, takeHarvest } from './inventory.js';

export const FAIR_ORDERS = {
  spring: { title: 'Blossom Fair', reward: 520, items: [['radish', 8], ['lettuce', 5], ['strawberry', 6]] },
  summer: { title: 'Midsummer Fete', reward: 980, items: [['tomato', 10], ['pea', 12], ['sunflower', 4]] },
  autumn: { title: 'Lantern Harvest', reward: 1600, items: [['pumpkin', 3], ['beet', 8], ['carrot', 8]] },
};

export function orderFor(season) {
  return FAIR_ORDERS[season];
}

/** How much of each item has been delivered, and whether the order is complete. */
export function orderProgress(game, season) {
  const order = FAIR_ORDERS[season];
  const delivered = (game.delivered[season] ??= {});
  const rows = order.items.map(([crop, need]) => ({ crop, need, have: delivered[crop] ?? 0 }));
  return { order, rows, done: game.ordersPaid.includes(season) };
}

/** Hands over what the basket can spare toward the order; pays the reward once it is full. */
export function deliverToOrder(game, season) {
  const progress = orderProgress(game, season);
  if (progress.done) return { moved: 0, paid: 0 };
  const delivered = game.delivered[season];
  let moved = 0;
  for (const row of progress.rows) {
    const want = row.need - row.have;
    if (want <= 0 || harvestCount(game.inv, row.crop) <= 0) continue;
    const got = takeHarvest(game.inv, row.crop, want);
    delivered[row.crop] = row.have + got;
    moved += got;
  }
  const complete = progress.order.items.every(([crop, need]) => (delivered[crop] ?? 0) >= need);
  let paid = 0;
  if (complete) {
    paid = progress.order.reward;
    game.inv.coins += paid;
    game.stats.earned += paid;
    game.ordersPaid.push(season);
  }
  return { moved, paid };
}
