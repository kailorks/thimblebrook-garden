// The game state and the day's flow: using tools on tiles, refilling the can at the well, the
// market cart, the clock and energy, and the night that grows the garden and starts the next day.
import { makeForecast, seasonOf, weatherOn } from './calendar.js';
import { makeGarden, passNight, tileAt, tileCentre } from './garden.js';
import { makeInventory, pouchCrops } from './inventory.js';
import { inSeason } from './crops.js';
import { applyTool, toolById } from './tools.js';
import { face, inReach, makeGardener, stepGardener } from './gardener.js';

export const DAY_START = 6 * 60;
export const DAY_END = 24 * 60;
export const MAX_ENERGY = 100;
export const LANDMARKS = {
  well: { x: 800, y: 104, radius: 44, label: 'Well · refill the can' },
  cart: { x: 112, y: 650, radius: 66, label: 'Mossgate Market' },
  door: { x: 490, y: 124, radius: 36, label: 'Cottage · sleep' },
};

export function makeGame(seed = 7) {
  return {
    seed, day: 0, minutes: DAY_START, energy: MAX_ENERGY,
    garden: makeGarden(), inv: makeInventory(), forecast: makeForecast(seed), gardener: makeGardener(),
    tool: 'hoe', seedChoice: 'radish', mode: 'title',
    toasts: [], morningNote: null, effects: [], sounds: [], report: null, hover: null,
    delivered: {}, ordersPaid: [], stats: { harvested: 0, earned: 0 }, earnedToday: 0, clock: 0,
  };
}

export const todayWeather = (game) => weatherOn(game.forecast, game.day);
export const tomorrowWeather = (game) => weatherOn(game.forecast, game.day + 1);

export function toast(game, text, x, y, tone = 'good') {
  const stacked = game.toasts.filter((t) => t.age < 1.2 && Math.abs(t.x - x) < 120 && Math.abs(t.y - y) < 60).length;
  game.toasts.push({ text, x, y: y - stacked * 28, tone, age: 0 });
  if (game.toasts.length > 6) game.toasts.shift();
}

export function passTime(game, minutes) {
  game.minutes += minutes;
  if (game.minutes >= DAY_END) startNight(game, true);
}

/** Uses the held tool on a tile the gardener can reach. */
export function useToolOn(game, tile) {
  const tool = toolById(game.tool);
  const at = tileCentre(tile);
  face(game.gardener, at);
  if (game.energy < tool.energy) {
    toast(game, 'Too tired: sleep at the cottage (N)', at.x, at.y, 'warn');
    return false;
  }
  const result = applyTool(game, tile);
  if (!result.ok) {
    if (result.text) toast(game, result.text, at.x, at.y, 'warn');
    game.sounds.push('bump');
    return false;
  }
  game.energy -= tool.energy;
  if (game.tool === 'can') game.gardener.pour = 0.7;
  else game.gardener.swing = 0.35;
  toast(game, result.text, at.x, at.y - 10, 'good');
  game.effects.push({ kind: result.fx, x: at.x, y: at.y, crop: result.crop });
  game.sounds.push(result.sound);
  passTime(game, tool.minutes);
  return true;
}

export function refillCan(game) {
  const can = game.inv.can;
  if (can.level >= can.capacity) {
    toast(game, 'The can is already full', LANDMARKS.well.x, LANDMARKS.well.y - 30, 'warn');
    return;
  }
  can.level = can.capacity;
  toast(game, `Can refilled · ${can.capacity} pours`, LANDMARKS.well.x, LANDMARKS.well.y - 30, 'good');
  game.effects.push({ kind: 'splash', x: LANDMARKS.well.x, y: LANDMARKS.well.y });
  game.sounds.push('fill');
  passTime(game, 10);
}

export function useLandmark(game, id) {
  if (id === 'well') refillCan(game);
  if (id === 'cart') {
    game.mode = 'market';
    game.sounds.push('open');
  }
  if (id === 'door') startNight(game, false);
}

/** A click in the garden: act at once when in reach, otherwise walk over and act on arrival. */
export function clickWorld(game, x, y) {
  const g = game.gardener;
  for (const [id, mark] of Object.entries(LANDMARKS)) {
    if (Math.hypot(x - mark.x, y - mark.y) <= mark.radius) {
      if (Math.hypot(mark.x - g.x, mark.y - g.y) <= mark.radius + 70) useLandmark(game, id);
      else {
        g.target = { x: mark.x, y: Math.max(mark.y + mark.radius + 18, 150) };
        g.pending = { landmark: id };
      }
      return;
    }
  }
  const tile = tileAt(game.garden, x, y);
  if (!tile) {
    g.target = { x, y };
    g.pending = null;
    return;
  }
  const centre = tileCentre(tile);
  if (inReach(g, centre)) useToolOn(game, tile);
  else {
    const below = centre.y + 64;
    g.target = { x: centre.x + (g.x < centre.x ? -40 : 40), y: below };
    g.pending = { tile: tile.id };
  }
}

/** Ends the day: the garden grows overnight and the night report opens. */
export function startNight(game, late) {
  const nextDay = game.day + 1;
  const report = passNight(game.garden, todayWeather(game), weatherOn(game.forecast, nextDay), seasonOf(nextDay));
  report.day = game.day;
  report.nextDay = nextDay;
  report.tomorrow = weatherOn(game.forecast, nextDay);
  report.late = late;
  report.earned = game.earnedToday;
  report.newSeason = seasonOf(nextDay) !== seasonOf(game.day);
  game.report = report;
  game.day = nextDay;
  game.minutes = DAY_START;
  game.energy = late ? 70 : MAX_ENERGY;
  game.earnedToday = 0;
  game.gardener.x = LANDMARKS.door.x;
  game.gardener.y = LANDMARKS.door.y + 40;
  game.gardener.target = null;
  game.gardener.pending = null;
  game.toasts = [];
  if (report.newSeason && !inSeason(game.seedChoice, seasonOf(nextDay))) game.seedChoice = pouchCrops(game.inv, seasonOf(nextDay))[0];
  game.mode = 'night';
  game.sounds.push('night');
}

/** One frame of play: the gardener walks, a pending action fires on arrival and the clock runs. */
export function updateGame(game, dt, move) {
  game.clock += dt;
  for (const t of game.toasts) t.age += dt;
  if (game.morningNote) {
    game.morningNote.age += dt;
    if (game.morningNote.age > 7) game.morningNote = null;
  }
  game.toasts = game.toasts.filter((t) => t.age < 2.2);
  if (game.mode !== 'play') return;
  const g = game.gardener;
  const hadTarget = g.target !== null;
  stepGardener(g, move, dt);
  if (hadTarget && g.target === null && g.pending) {
    const pending = g.pending;
    g.pending = null;
    if (pending.landmark) useLandmark(game, pending.landmark);
    if (pending.tile !== undefined) {
      const tile = game.garden.tiles[pending.tile];
      if (inReach(g, tileCentre(tile))) useToolOn(game, tile);
    }
  }
  if (move.x !== 0 || move.y !== 0) g.pending = null;
  passTime(game, dt * 1.2);
}

/** The tile in front of the gardener, for the keyboard's Space action. */
export function facingTile(game) {
  const g = game.gardener;
  for (let reach = 30; reach <= 110; reach += 12) {
    const tile = tileAt(game.garden, g.x + g.faceX * reach, g.y - 12 + g.faceY * reach);
    if (tile) return tile;
  }
  return null;
}
