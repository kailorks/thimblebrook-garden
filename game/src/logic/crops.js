// The crop catalogue: what each crop costs, how long it takes, when it may grow and what it pays.
// Quick crops pay little and often; slow crops pay big once; regrowing crops keep giving.

export const STAGE_NAMES = ['Seed', 'Sprout', 'Young', 'Budding', 'Ripe'];

export const CROPS = {
  radish: { name: 'Radish', seasons: ['spring'], days: 3, regrow: 0, seedCost: 10, price: 24, feed: 0, colour: '#e0476b' },
  lettuce: { name: 'Butterleaf', seasons: ['spring', 'autumn'], days: 4, regrow: 0, seedCost: 14, price: 34, feed: 0, colour: '#9fd36a' },
  pea: { name: 'Sugar Pea', seasons: ['spring', 'summer'], days: 6, regrow: 2, seedCost: 20, price: 15, feed: -1, colour: '#6cbf4b' },
  strawberry: { name: 'Strawberry', seasons: ['spring', 'summer'], days: 7, regrow: 3, seedCost: 30, price: 27, feed: 0, colour: '#e8323c' },
  carrot: { name: 'Carrot', seasons: ['spring', 'autumn'], days: 5, regrow: 0, seedCost: 16, price: 42, feed: 0, colour: '#f08a24' },
  tomato: { name: 'Tomato', seasons: ['summer'], days: 8, regrow: 3, seedCost: 28, price: 33, feed: 1, colour: '#e5452f' },
  sunflower: { name: 'Sunflower', seasons: ['summer'], days: 9, regrow: 0, seedCost: 36, price: 125, feed: 1, colour: '#f6c628' },
  beet: { name: 'Ruby Beet', seasons: ['autumn'], days: 6, regrow: 0, seedCost: 18, price: 54, feed: 0, colour: '#a3204f' },
  pumpkin: { name: 'Pumpkin', seasons: ['summer', 'autumn'], days: 12, regrow: 0, seedCost: 60, price: 310, feed: 1, colour: '#ef7d1a' },
};

export const CROP_IDS = Object.keys(CROPS);

/** The growth stage a plant shows: 0 seed .. 4 ripe, or -1 when it has wilted. */
export function stageOf(plant) {
  if (plant.wilted) return -1;
  const crop = CROPS[plant.crop];
  if (plant.progress >= crop.days) return 4;
  return Math.min(3, Math.floor((plant.progress / crop.days) * 4));
}

export function inSeason(cropId, season) {
  return CROPS[cropId].seasons.includes(season);
}

/** Days left until a plant ripens (0 when ripe). */
export function daysToRipe(plant) {
  return Math.max(0, Math.ceil(CROPS[plant.crop].days - plant.progress));
}
