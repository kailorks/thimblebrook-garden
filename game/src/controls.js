// Turns keys, clicks and the mouse wheel into game actions: tools, seeds, the market's buttons,
// sleeping and waking.
import { CROPS } from './logic/crops.js';
import { dateOf } from './logic/calendar.js';
import { tileAt } from './logic/garden.js';
import { pouchCrops } from './logic/inventory.js';
import { buySeeds, buySupply, sellCrop } from './logic/market.js';
import { deliverToOrder } from './logic/fair-orders.js';
import { TOOLS } from './logic/tools.js';
import { clickWorld, facingTile, startNight, toast, useToolOn } from './logic/game.js';
import { GARDEN_W, H } from './render/canvas-kit.js';

const HOTBAR = { slot: 62, gap: 8 };

function hotbarSlotAt(x, y) {
  const total = TOOLS.length * HOTBAR.slot + (TOOLS.length - 1) * HOTBAR.gap;
  const x0 = GARDEN_W / 2 - total / 2;
  const top = H - HOTBAR.slot - 10;
  if (y < top || y > top + HOTBAR.slot) return -1;
  const i = Math.floor((x - x0) / (HOTBAR.slot + HOTBAR.gap));
  return i >= 0 && i < TOOLS.length && x - x0 - i * (HOTBAR.slot + HOTBAR.gap) <= HOTBAR.slot ? i : -1;
}

function pouchSlotAt(game, x, y) {
  if (y < 290 || y > 356) return null;
  const list = pouchCrops(game.inv, dateOf(game.day).season);
  const i = Math.floor((x - (GARDEN_W + 24)) / 54);
  return i >= 0 && i < list.length ? list[i] : null;
}

function cycleSeed(game, step) {
  const list = pouchCrops(game.inv, dateOf(game.day).season);
  const at = Math.max(0, list.indexOf(game.seedChoice));
  game.seedChoice = list[(at + step + list.length) % list.length];
  game.tool = 'seeds';
}

/** The one-line summary of the night shown as the new day begins. */
export function morningLine(report) {
  const parts = [`Overnight: ${report.grew} grew`];
  if (report.ripe) parts.push(`${report.ripe} ripe`);
  if (report.thirsty) parts.push(`${report.thirsty} thirsty`);
  if (report.rain) parts.push('rain watered every bed');
  return parts.join(' · ');
}

function runAction(game, action, sounds) {
  const [kind, id, count] = action.split(':');
  if (kind === 'start' || kind === 'close' || kind === 'wake') {
    if (kind === 'wake' && game.report) game.morningNote = { text: morningLine(game.report), age: 0 };
    game.mode = 'play';
    sounds.push('open');
  }
  if (kind === 'sell' && sellCrop(game, id) > 0) sounds.push('coins');
  if (kind === 'buy') sounds.push(buySeeds(game, id, Number(count)) ? 'coins' : 'bump');
  if (kind === 'supply') sounds.push(buySupply(game, id) ? 'coins' : 'bump');
  if (kind === 'deliver') {
    const result = deliverToOrder(game, dateOf(game.day).season);
    sounds.push(result.moved > 0 ? 'pick' : 'bump');
    if (result.paid) sounds.push('coins');
  }
}

export function handleInput(game, input, buttons) {
  for (const code of input.presses) {
    if (game.mode === 'title' && (code === 'Space' || code === 'Enter')) runAction(game, 'start', game.sounds);
    else if (game.mode === 'night' && (code === 'Space' || code === 'Enter')) runAction(game, 'wake', game.sounds);
    else if (game.mode === 'market' && (code === 'Escape' || code === 'KeyM')) runAction(game, 'close', game.sounds);
    else if (game.mode === 'play') {
      const digit = TOOLS.findIndex((t) => code === `Digit${t.key}` || code === `Numpad${t.key}`);
      if (digit >= 0) game.tool = TOOLS[digit].id;
      if (code === 'KeyQ') cycleSeed(game, -1);
      if (code === 'KeyE') cycleSeed(game, 1);
      if (code === 'KeyM') {
        game.mode = 'market';
        game.sounds.push('open');
      }
      if (code === 'KeyN') startNight(game, false);
      if (code === 'Space') {
        const tile = facingTile(game);
        if (tile) useToolOn(game, tile);
        else toast(game, `Stand next to a bed to use the ${TOOLS.find((t) => t.id === game.tool).name}`, game.gardener.x, game.gardener.y - 40, 'warn');
      }
    }
  }
  for (const click of input.clicks) {
    const hit = buttons.find((b) => click.x >= b.x && click.x <= b.x + b.w && click.y >= b.y && click.y <= b.y + b.h);
    if (hit) {
      runAction(game, hit.action, game.sounds);
      continue;
    }
    if (game.mode !== 'play') continue;
    const slot = hotbarSlotAt(click.x, click.y);
    if (slot >= 0) {
      game.tool = TOOLS[slot].id;
      continue;
    }
    const seed = pouchSlotAt(game, click.x, click.y);
    if (seed) {
      game.seedChoice = seed;
      game.tool = 'seeds';
      continue;
    }
    if (click.x < GARDEN_W) clickWorld(game, click.x, click.y);
  }

  if (game.mode === 'play' && input.wheel !== 0) {
    const at = TOOLS.findIndex((t) => t.id === game.tool);
    game.tool = TOOLS[(at + input.wheel + TOOLS.length) % TOOLS.length].id;
  }
  game.hover = game.mode === 'play' && input.mouse.x >= 0 && input.mouse.x < GARDEN_W ? tileAt(game.garden, input.mouse.x, input.mouse.y) : null;
}

export { CROPS };
