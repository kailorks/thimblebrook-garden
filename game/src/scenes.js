// Set-piece moments of a season, built from the game's own rules, for the screenshots
// (?shot=summer|spring|autumn|night): the same state play reaches, laid out at one instant.
import { makeGame } from './logic/game.js';
import { passNight, sowTile, tillTile } from './logic/garden.js';
import { CROPS } from './logic/crops.js';
import { addHarvest } from './logic/inventory.js';
import { morningLine } from './controls.js';
import { DAYS_PER_SEASON } from './logic/calendar.js';
import { burst, stepParticles } from './render/particles.js';
import { spoutOf } from './render/draw-frame.js';
import { tileCentre } from './logic/garden.js';

const tileOf = (game, bed, col, row) => game.garden.tiles[bed * 12 + row * 4 + col];

/** Plants a crop already grown `progress` days, in soil of the given moisture and richness. */
function grow(game, bed, col, row, crop, progress, { moisture = 70, fertility = 1, thirsty = 0, wilted = false } = {}) {
  const tile = tileOf(game, bed, col, row);
  tillTile(tile);
  sowTile(tile, crop);
  Object.assign(tile.plant, { progress, thirstyNights: thirsty, dryNights: thirsty, wilted });
  tile.moisture = moisture;
  tile.fertility = fertility;
  return tile;
}

function till(game, bed, col, row, moisture = 0, fertility = 1) {
  const tile = tileOf(game, bed, col, row);
  tillTile(tile);
  tile.moisture = moisture;
  tile.fertility = fertility;
  return tile;
}

function fillBed(game, bed, rows) {
  rows.forEach((row, r) => row.forEach((cell, c) => {
    if (!cell) return;
    if (cell === 'tilled') till(game, bed, c, r, 30);
    else grow(game, bed, c, r, cell[0], cell[1], cell[2]);
  }));
}

function summer() {
  const game = makeGame(11);
  game.day = DAYS_PER_SEASON + 11;
  Object.assign(game.forecast, { [game.day]: 'sun', [game.day + 1]: 'rain', [game.day + 2]: 'heat' });
  const damp = { moisture: 72, fertility: 2 };
  fillBed(game, 0, [
    [['tomato', 9, damp], ['tomato', 9, damp], ['tomato', 8.4, damp], ['tomato', 9, damp]],
    [['tomato', 6.2, damp], ['tomato', 6.6, damp], ['tomato', 5.5, damp], ['tomato', 6.1, damp]],
    [['tomato', 3.4, damp], ['tomato', 2.6, damp], ['tomato', 3.1, damp], ['tomato', 2.3, damp]],
  ]);
  fillBed(game, 1, [
    [['sunflower', 9.5, damp], ['sunflower', 9.2, damp], ['sunflower', 9.8, damp], ['sunflower', 9.1, damp]],
    [['sunflower', 6.9, damp], ['sunflower', 7.4, damp], ['sunflower', 6.2, damp], ['sunflower', 7.1, damp]],
    [['sunflower', 3.1, damp], ['sunflower', 2.4, damp], ['sunflower', 3.6, damp], ['sunflower', 1.1, damp]],
  ]);
  fillBed(game, 2, [
    [['pea', 6.4, damp], ['pea', 6.1, damp], ['pea', 4.8, damp], ['pea', 5.1, damp]],
    [['strawberry', 7.2, damp], ['strawberry', 7.6, damp], ['strawberry', 5.6, damp], ['strawberry', 7.1, damp]],
    [['strawberry', 4.1, damp], ['strawberry', 2.2, damp], ['strawberry', 0.4, damp], ['strawberry', 7.3, damp]],
  ]);
  const rich = { moisture: 64, fertility: 3 };
  fillBed(game, 3, [
    [['pumpkin', 12.4, rich], ['pumpkin', 9.6, rich], ['pumpkin', 12.1, rich], ['pumpkin', 6.5, rich]],
    [['pumpkin', 4.2, rich], ['pumpkin', 12.6, rich], ['pumpkin', 9.1, rich], ['pumpkin', 3.3, rich]],
    [['pea', 2.5, rich], ['pea', 4.2, rich], ['pea', 3.7, rich], ['pea', 1.4, rich]],
  ]);
  fillBed(game, 4, [
    [['strawberry', 4.1, { moisture: 82 }], ['strawberry', 5.4, { moisture: 76 }], ['strawberry', 3.6, { moisture: 10, thirsty: 1 }], ['strawberry', 0.3, { moisture: 40 }]],
    [['pea', 3.4, { moisture: 88 }], ['pea', 2.2, { moisture: 14, thirsty: 1 }], ['pea', 3.1, { moisture: 62 }], 'tilled'],
    [['tomato', 4.3, { moisture: 78 }], ['tomato', 2.4, { moisture: 20, thirsty: 1 }], ['tomato', 0.4, { moisture: 70 }], 'tilled'],
  ]);
  fillBed(game, 5, [
    [['strawberry', 2.6, damp], ['strawberry', 3.1, damp], ['strawberry', 2.2, { moisture: 6, thirsty: 2 }], ['tomato', 2.1, { moisture: 0, thirsty: 3, wilted: true }]],
    [['sunflower', 4.4, damp], ['sunflower', 5.1, damp], ['sunflower', 4.9, damp], ['sunflower', 3.9, damp]],
    [['tomato', 4.6, damp], ['tomato', 5.2, damp], ['tomato', 3.9, damp], ['tomato', 4.4, damp]],
  ]);
  for (const tile of game.garden.tiles) if (!tile.tilled) tile.moisture = 20;
  Object.assign(game.inv, {
    coins: 1286, compost: 3,
    seeds: { tomato: 6, sunflower: 3, pea: 8, strawberry: 4, pumpkin: 2 },
    harvest: { tomato: [3, 5, 2], strawberry: [2, 6, 3], pea: [6, 4, 1], sunflower: [0, 1, 1], radish: [0, 2, 1] },
  });
  game.inv.can = { level: 13, capacity: 20, rose: false };
  game.delivered.summer = { tomato: 6, pea: 8, sunflower: 1 };
  game.ordersPaid.push('spring');
  game.minutes = 9 * 60 + 40;
  game.energy = 72;
  game.tool = 'can';
  game.seedChoice = 'tomato';
  game.mode = 'play';
  const target = tileOf(game, 4, 0, 1);
  Object.assign(game.gardener, { x: 326, y: 530, faceX: 1, faceY: -0.2, pour: 0.5 });
  return { game, effects: [{ kind: 'water', ...tileCentre(target) }], toast: ['Watered · soil 88%', tileCentre(target)], age: 0.16 };
}

function spring() {
  const game = makeGame(5);
  game.day = 4;
  Object.assign(game.forecast, { 4: 'cloud', 5: 'rain', 6: 'sun' });
  const damp = { moisture: 68, fertility: 1 };
  fillBed(game, 0, [
    [['radish', 3.2, damp], ['radish', 3.4, damp], ['radish', 3.1, damp], ['radish', 2.4, damp]],
    [['radish', 2.2, damp], ['radish', 2.6, damp], ['radish', 1.6, damp], ['radish', 2.1, damp]],
    [['radish', 1.2, damp], ['radish', 0.6, damp], ['radish', 1.1, damp], ['radish', 0.3, damp]],
  ]);
  fillBed(game, 1, [
    [['lettuce', 3.2, damp], ['lettuce', 2.6, damp], ['lettuce', 3.1, damp], ['lettuce', 2.2, damp]],
    [['lettuce', 1.6, damp], ['lettuce', 2.1, damp], ['lettuce', 1.2, damp], ['lettuce', 1.4, damp]],
    [['carrot', 2.4, damp], ['carrot', 2.1, damp], ['carrot', 1.3, damp], ['carrot', 0.4, damp]],
  ]);
  fillBed(game, 2, [
    [['strawberry', 1.3, damp], ['strawberry', 1.9, damp], ['strawberry', 2.2, damp], ['strawberry', 1.1, damp]],
    [['pea', 1.4, damp], ['pea', 2.2, damp], ['pea', 1.2, damp], ['pea', 1.9, damp]],
    ['tilled', 'tilled', 'tilled', null],
  ]);
  fillBed(game, 4, [
    ['tilled', 'tilled', null, null],
    [['carrot', 0.3, { moisture: 14 }], 'tilled', null, null],
    [null, null, null, null],
  ]);
  fillBed(game, 3, [
    [['radish', 0.2, { moisture: 74 }], ['radish', 0.1, { moisture: 74 }], ['lettuce', 0.4, { moisture: 70 }], 'tilled'],
    [['carrot', 0.9, { moisture: 66 }], ['carrot', 1.2, { moisture: 60 }], 'tilled', null],
    [null, null, null, null],
  ]);
  fillBed(game, 5, [
    ['tilled', null, null, null],
    [null, null, null, null],
    [null, null, null, null],
  ]);
  Object.assign(game.inv, {
    coins: 214, compost: 2,
    seeds: { radish: 5, lettuce: 2, pea: 6, strawberry: 3, carrot: 4 },
    harvest: { radish: [4, 3, 0] },
  });
  game.minutes = 7 * 60 + 50;
  game.energy = 88;
  game.tool = 'hoe';
  game.mode = 'play';
  const target = tileOf(game, 4, 2, 0);
  Object.assign(game.gardener, { x: 470, y: 386, faceX: 0.3, faceY: 1, swing: 0.2 });
  tillTile(target);
  game.hover = tileOf(game, 0, 1, 0);
  return { game, effects: [{ kind: 'dirt', ...tileCentre(target) }], toast: ['Tilled', tileCentre(target)], age: 0.12 };
}

function autumn() {
  const game = makeGame(3);
  game.day = DAYS_PER_SEASON * 2 + 21;
  Object.assign(game.forecast, { [game.day]: 'cloud', [game.day + 1]: 'sun', [game.day + 2]: 'rain' });
  const rich = { moisture: 66, fertility: 3 };
  const damp = { moisture: 58, fertility: 2 };
  fillBed(game, 0, [
    [['pumpkin', 12.5, rich], ['pumpkin', 12.2, rich], ['pumpkin', 12.8, rich], ['pumpkin', 11.1, rich]],
    [['pumpkin', 12.1, rich], ['pumpkin', 9.4, rich], ['pumpkin', 12.6, rich], ['pumpkin', 12.3, rich]],
    [['pumpkin', 8.2, rich], ['pumpkin', 12.4, rich], ['pumpkin', 6.3, rich], ['pumpkin', 12.2, rich]],
  ]);
  fillBed(game, 1, [
    [['beet', 6.2, damp], ['beet', 6.6, damp], ['beet', 6.1, damp], ['beet', 4.9, damp]],
    [['beet', 6.3, damp], ['beet', 4.2, damp], ['beet', 6.4, damp], ['beet', 3.1, damp]],
    [['beet', 2.1, damp], ['beet', 1.6, damp], ['beet', 2.5, damp], ['beet', 0.8, damp]],
  ]);
  fillBed(game, 2, [
    [['carrot', 5.3, damp], ['carrot', 5.6, damp], ['carrot', 5.1, damp], ['carrot', 4.1, damp]],
    [['carrot', 3.3, damp], ['carrot', 5.2, damp], ['carrot', 2.9, damp], ['carrot', 5.4, damp]],
    [['carrot', 1.2, damp], ['carrot', 2.2, damp], ['carrot', 0.3, damp], ['carrot', 1.6, damp]],
  ]);
  fillBed(game, 3, [
    [['lettuce', 4.2, damp], ['lettuce', 4.4, damp], ['lettuce', 3.1, damp], ['lettuce', 2.2, damp]],
    [['lettuce', 1.5, damp], ['lettuce', 2.6, damp], ['lettuce', 1.1, damp], ['lettuce', 3.4, damp]],
    [['lettuce', 0.4, damp], 'tilled', 'tilled', ['lettuce', 0.2, damp]],
  ]);
  fillBed(game, 4, [
    [['pumpkin', 9.6, rich], ['pumpkin', 7.2, rich], ['pumpkin', 10.4, rich], ['pumpkin', 5.5, rich]],
    [['beet', 3.6, damp], ['beet', 4.1, damp], ['beet', 2.7, damp], ['beet', 3.3, damp]],
    [['carrot', 3.6, damp], ['carrot', 4.4, damp], ['carrot', 2.1, { moisture: 12, thirsty: 1 }], ['carrot', 3.1, damp]],
  ]);
  fillBed(game, 5, [
    [['beet', 5.1, damp], ['beet', 5.6, damp], ['beet', 4.4, damp], ['beet', 6.2, damp]],
    [['lettuce', 2.6, damp], ['lettuce', 3.1, damp], ['lettuce', 4.1, damp], ['lettuce', 2.2, damp]],
    [['carrot', 4.6, damp], ['carrot', 1.4, damp], 'tilled', ['carrot', 5.2, damp]],
  ]);
  const picked = tileOf(game, 0, 1, 2);
  picked.plant = null;
  Object.assign(game.inv, {
    coins: 3412, compost: 4,
    seeds: { beet: 4, carrot: 6, lettuce: 3, pumpkin: 1 },
    harvest: { pumpkin: [0, 2, 3], beet: [2, 5, 2], carrot: [3, 6, 1], lettuce: [2, 3, 0], sunflower: [0, 1, 2] },
  });
  game.inv.can = { level: 9, capacity: 20, rose: true };
  game.delivered.autumn = { pumpkin: 2, beet: 6, carrot: 5 };
  game.ordersPaid.push('spring', 'summer');
  game.minutes = 17 * 60 + 40;
  game.energy = 41;
  game.tool = 'basket';
  game.seedChoice = 'beet';
  game.mode = 'play';
  Object.assign(game.gardener, { x: 196, y: 386, faceX: -0.2, faceY: 1, swing: 0.25 });
  return { game, effects: [{ kind: 'sparkle', crop: 'pumpkin', ...tileCentre(picked) }], toast: ['+1 Pumpkin ★★★', tileCentre(picked)], age: 0.22 };
}

function night() {
  const built = summer();
  const { game } = built;
  game.minutes = 21 * 60 + 30;
  game.mode = 'night';
  game.report = { day: game.day, nextDay: game.day + 1, tomorrow: 'rain', grew: 52, ripe: 9, thirsty: 3, wilted: 1, late: false, newSeason: false, earned: 0 };
  return { game, effects: [], toast: null, age: 0 };
}

/** The cover's garden the next morning: rain overnight, every plant a night further on. */
function rainyMorning() {
  const built = summer();
  const { game } = built;
  const report = passNight(game.garden, 'sun', 'rain', 'summer');
  game.day += 1;
  game.forecast[game.day] = 'rain';
  game.forecast[game.day + 1] = 'cloud';
  game.minutes = 6 * 60 + 50;
  game.energy = 100;
  game.inv.can.level = 20;
  game.tool = 'basket';
  game.morningNote = { text: morningLine({ ...report, rain: true }), age: 1 };
  const picked = tileOf(game, 0, 1, 0);
  picked.plant.progress = CROPS.tomato.days - CROPS.tomato.regrow;
  addHarvest(game.inv, 'tomato', 3);
  Object.assign(game.gardener, { x: 186, y: 372, faceX: 0.2, faceY: -1, swing: 0.2 });
  return { game, effects: [{ kind: 'sparkle', crop: 'tomato', ...tileCentre(picked) }], toast: ['+1 Tomato ★★★', tileCentre(picked)], age: 0.2 };
}

export const SCENES = { summer, spring, autumn, night, morning: rainyMorning };

/** Builds a scene: its game, and the particles in flight at the captured instant. */
export function buildScene(name, particles) {
  const scene = (SCENES[name] ?? summer)();
  const { game } = scene;
  for (const effect of scene.effects) burst(particles, effect, effect.kind === 'water' ? spoutOf(game.gardener) : null);
  stepParticles(particles, scene.age);
  if (scene.toast) {
    game.toasts.push({ text: scene.toast[0], x: scene.toast[1].x, y: scene.toast[1].y - 10, tone: 'good', age: 0.25 });
  }
  return game;
}
