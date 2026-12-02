// The interface around the beds: the clock and energy, the season calendar with its forecast,
// the seed pouch and harvest basket, the fair order, the tool hotbar, tile tips and toasts.
import { CROPS, CROP_IDS, STAGE_NAMES, daysToRipe, inSeason, stageOf } from '../logic/crops.js';
import { DAYS_PER_SEASON, WEATHER, WEEKDAYS, clockLabel, dateOf, weatherOn } from '../logic/calendar.js';
import { moistureWord } from '../logic/garden.js';
import { harvestCount, pouchCrops, seedCount } from '../logic/inventory.js';
import { demandCrop, sellPrice } from '../logic/market.js';
import { orderProgress } from '../logic/fair-orders.js';
import { TOOLS } from '../logic/tools.js';
import { DAY_END, DAY_START, MAX_ENERGY } from '../logic/game.js';
import { GARDEN_W, GOLD, H, INK, LEAF, PAPER, PAPER_DARK, TITLE_FONT, W, WARN, WATER, bar, panel, roundRect, text } from './canvas-kit.js';
import { drawCoin, drawDrop, drawProduce, drawSeedPacket, drawStars, drawToolIcon, drawWeather } from './icons.js';

const SIDE_X = GARDEN_W + 12;
const SIDE_W = W - GARDEN_W - 24;

function drawSideBoard(ctx) {
  const grad = ctx.createLinearGradient(GARDEN_W, 0, W, 0);
  grad.addColorStop(0, '#6e4628');
  grad.addColorStop(1, '#5c3a20');
  ctx.fillStyle = grad;
  ctx.fillRect(GARDEN_W, 0, W - GARDEN_W, H);
  ctx.strokeStyle = 'rgba(30, 18, 8, 0.4)';
  ctx.lineWidth = 2;
  for (let y = 90; y < H; y += 90) {
    ctx.beginPath();
    ctx.moveTo(GARDEN_W, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(30, 18, 8, 0.45)';
  ctx.fillRect(GARDEN_W, 0, 5, H);
}

function drawStatus(ctx, game) {
  panel(ctx, 12, 10, 318, 66, { radius: 14 });
  const sky = game.minutes < 17 * 60 ? '#f2b31e' : '#f07a3a';
  const share = (game.minutes - DAY_START) / (DAY_END - DAY_START);
  ctx.save();
  ctx.beginPath();
  ctx.arc(46, 54, 26, Math.PI, 0);
  ctx.fillStyle = '#cfe6f2';
  ctx.fill();
  const a = Math.PI + share * Math.PI;
  ctx.fillStyle = sky;
  ctx.beginPath();
  ctx.arc(46 + Math.cos(a) * 18, 54 + Math.sin(a) * 18, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  text(ctx, clockLabel(game.minutes), 82, 38, { size: 20, font: TITLE_FONT });
  text(ctx, 'Energy', 82, 62, { size: 12, colour: '#6b5236' });
  bar(ctx, 130, 52, 92, 12, game.energy / MAX_ENERGY, game.energy > 25 ? LEAF : WARN);
  drawCoin(ctx, 252, 38, 11);
  text(ctx, String(game.inv.coins), 268, 44, { size: 20, font: TITLE_FONT });
  drawToolIcon(ctx, 'compost', 250, 60, 14, game);
  text(ctx, `${game.inv.compost} compost`, 262, 65, { size: 11, colour: '#6b5236' });
}

function drawCalendar(ctx, game) {
  const x = SIDE_X;
  const y = 10;
  const w = SIDE_W;
  panel(ctx, x, y, w, 236);
  const date = dateOf(game.day);
  const seasonColour = { spring: '#d9607e', summer: '#d4911a', autumn: '#b5541e' }[date.season];
  roundRect(ctx, x + 10, y + 10, w - 20, 34, 8);
  ctx.fillStyle = seasonColour;
  ctx.fill();
  text(ctx, `${date.seasonName.toUpperCase()} · YEAR ${date.year}`, x + w / 2, y + 33, { size: 17, font: TITLE_FONT, colour: '#fff8e6', align: 'center' });
  text(ctx, `${date.weekday}, Day ${date.dayOfSeason} of ${DAYS_PER_SEASON}`, x + 14, y + 66, { size: 16 });
  drawWeather(ctx, weatherOn(game.forecast, game.day), x + w - 30, y + 60, 24);
  const cellW = (w - 24) / 7;
  const cellH = 20;
  const gx = x + 12;
  const gy = y + 78;
  WEEKDAYS.forEach((d, i) => text(ctx, d[0], gx + cellW * i + cellW / 2, gy + 10, { size: 10, colour: '#8a6a44', align: 'center' }));
  const seasonStart = game.day - (date.dayOfSeason - 1);
  const demandWeek = Math.floor((game.day % DAYS_PER_SEASON) / 7);
  for (let d = 0; d < DAYS_PER_SEASON; d += 1) {
    const col = (seasonStart + d) % 7;
    const row = Math.floor(d / 7);
    const cx = gx + col * cellW;
    const cy = gy + 15 + row * (cellH + 3);
    const abs = seasonStart + d;
    const past = abs < game.day;
    const today = abs === game.day;
    roundRect(ctx, cx + 1, cy, cellW - 2, cellH, 4);
    ctx.fillStyle = today ? GOLD : past ? '#e2d2ad' : row === demandWeek ? '#fbf3dc' : '#fffaf0';
    ctx.fill();
    if (today) {
      ctx.strokeStyle = '#9a6a10';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    const known = abs >= game.day && abs <= game.day + 2;
    if (known) drawWeather(ctx, weatherOn(game.forecast, abs), cx + cellW - 10, cy + 10, 13);
    text(ctx, String(d + 1), cx + 5, cy + 14, { size: 11, colour: past ? '#a08a66' : INK, weight: today ? 'bold' : 'normal' });
    if (past) {
      ctx.strokeStyle = 'rgba(120, 90, 50, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(cx + 4, cy + cellH - 4);
      ctx.lineTo(cx + cellW - 5, cy + 4);
      ctx.stroke();
    }
    if (d === DAYS_PER_SEASON - 1) text(ctx, '✦', cx + cellW - 10, cy + 15, { size: 12, colour: '#c2410c', align: 'center' });
  }
  const tomorrow = weatherOn(game.forecast, game.day + 1);
  const line = tomorrow === 'rain' ? 'Rain will water every bed' : tomorrow === 'heat' ? 'Heatwave: soil dries fast' : `${WEATHER[tomorrow].name}: water what you sow`;
  text(ctx, `Tomorrow · ${line}`, x + 14, y + 224, { size: 12, colour: tomorrow === 'heat' ? WARN : '#2f6f9c' });
}

function drawPouch(ctx, game) {
  const x = SIDE_X;
  const y = 254;
  const w = SIDE_W;
  panel(ctx, x, y, w, 266);
  text(ctx, 'Seed Pouch', x + 14, y + 26, { size: 17, font: TITLE_FONT });
  text(ctx, 'Q / E to choose', x + w - 14, y + 25, { size: 11, colour: '#8a6a44', align: 'right' });
  const season = dateOf(game.day).season;
  const owned = pouchCrops(game.inv, season);
  owned.forEach((id, i) => {
    const px = x + 12 + i * 54;
    const py = y + 36;
    const chosen = game.seedChoice === id;
    if (chosen) {
      roundRect(ctx, px - 3, py - 3, 52, 70, 7);
      ctx.fillStyle = 'rgba(232, 183, 48, 0.45)';
      ctx.fill();
      ctx.strokeStyle = '#c2860e';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.globalAlpha = inSeason(id, season) ? 1 : 0.45;
    drawSeedPacket(ctx, id, px, py, 46, 52);
    ctx.globalAlpha = 1;
    text(ctx, `×${seedCount(game.inv, id)}`, px + 23, py + 64, { size: 12, align: 'center', colour: seedCount(game.inv, id) ? INK : WARN });
  });
  const pick = CROPS[game.seedChoice];
  text(ctx, `${pick.name}: ${pick.days} days${pick.regrow ? `, regrows every ${pick.regrow}` : ''}`, x + 14, y + 124, { size: 12, colour: '#5a4026' });
  ctx.fillStyle = PAPER_DARK;
  ctx.fillRect(x + 12, y + 134, w - 24, 2);
  text(ctx, 'Harvest Basket', x + 14, y + 158, { size: 17, font: TITLE_FONT });
  const demand = demandCrop(game.day, game.seed);
  const basket = CROP_IDS.filter((id) => harvestCount(game.inv, id) > 0);
  if (basket.length === 0) text(ctx, 'Empty: pick ripe crops with the basket (5)', x + 14, y + 186, { size: 12, colour: '#8a6a44', weight: 'normal' });
  basket.slice(0, 8).forEach((id, i) => {
    const px = x + 12 + (i % 4) * 66;
    const py = y + 168 + Math.floor(i / 4) * 46;
    roundRect(ctx, px, py, 60, 40, 7);
    ctx.fillStyle = id === demand ? '#fde7b0' : '#fffaf0';
    ctx.fill();
    ctx.strokeStyle = id === demand ? '#e8a91e' : '#d8c39a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    drawProduce(ctx, id, px + 18, py + 20, 26);
    text(ctx, String(harvestCount(game.inv, id)), px + 44, py + 26, { size: 16, align: 'center' });
    const best = game.inv.harvest[id][2] > 0 ? 3 : game.inv.harvest[id][1] > 0 ? 2 : 1;
    drawStars(ctx, px + 34, py + 38, best, 8);
  });
}

function drawOrder(ctx, game) {
  const x = SIDE_X;
  const y = 528;
  const w = SIDE_W;
  panel(ctx, x, y, w, 182);
  const season = dateOf(game.day).season;
  const { order, rows, done } = orderProgress(game, season);
  text(ctx, `Fair: ${order.title}`, x + 14, y + 26, { size: 16, font: TITLE_FONT });
  drawCoin(ctx, x + w - 58, y + 20, 8);
  text(ctx, String(order.reward), x + w - 46, y + 25, { size: 13 });
  rows.forEach((row, i) => {
    const ry = y + 40 + i * 36;
    drawProduce(ctx, row.crop, x + 28, ry + 14, 24);
    const inBasket = harvestCount(game.inv, row.crop);
    text(ctx, `${CROPS[row.crop].name}`, x + 48, ry + 12, { size: 12 });
    text(ctx, `${row.have}/${row.need}${inBasket ? ` (+${inBasket} in basket)` : ''}`, x + w - 14, ry + 12, { size: 11, align: 'right', colour: '#6b5236', weight: 'normal' });
    bar(ctx, x + 48, ry + 18, w - 64, 8, row.have / row.need, '#e8a91e');
  });
  const date = dateOf(game.day);
  text(ctx, done ? 'Delivered! Bonus paid.' : `Deliver at the market · ${DAYS_PER_SEASON - date.dayOfSeason} days left`, x + 14, y + 168, { size: 11, colour: done ? LEAF : '#8a5a2b' });
}

function drawHotbar(ctx, game) {
  const slot = 62;
  const gap = 8;
  const total = TOOLS.length * slot + (TOOLS.length - 1) * gap;
  const x0 = GARDEN_W / 2 - total / 2;
  const y = H - slot - 10;
  panel(ctx, x0 - 10, y - 10, total + 20, slot + 20, { radius: 16, fill: '#f3e3bd' });
  TOOLS.forEach((tool, i) => {
    const x = x0 + i * (slot + gap);
    const active = game.tool === tool.id;
    roundRect(ctx, x, y, slot, slot, 10);
    ctx.fillStyle = active ? '#ffe9a8' : '#fffaf0';
    ctx.fill();
    ctx.lineWidth = active ? 3.5 : 1.5;
    ctx.strokeStyle = active ? '#c2860e' : '#c9b08a';
    ctx.stroke();
    if (tool.id === 'seeds') drawSeedPacket(ctx, game.seedChoice, x + 15, y + 8, 32, 36);
    else drawToolIcon(ctx, tool.id, x + slot / 2, y + slot / 2 - 3, 36, game);
    text(ctx, tool.key, x + 7, y + 15, { size: 12, colour: '#8a6a44' });
    if (tool.id === 'can') {
      const can = game.inv.can;
      bar(ctx, x + 7, y + slot - 12, slot - 14, 7, can.level / can.capacity, WATER);
      text(ctx, `${can.level}`, x + slot - 7, y + 15, { size: 12, colour: '#2f6f9c', align: 'right' });
    }
    if (tool.id === 'seeds') text(ctx, `${seedCount(game.inv, game.seedChoice)}`, x + slot - 7, y + 15, { size: 12, align: 'right' });
    if (tool.id === 'compost') text(ctx, `${game.inv.compost}`, x + slot - 7, y + 15, { size: 12, align: 'right' });
  });
  const held = TOOLS.find((t) => t.id === game.tool);
  roundRect(ctx, GARDEN_W / 2 - 80, y - 38, 160, 22, 11);
  ctx.fillStyle = 'rgba(59, 42, 26, 0.78)';
  ctx.fill();
  text(ctx, `In hand: ${held.name}`, GARDEN_W / 2, y - 22, { size: 13, colour: '#fff3d6', align: 'center' });
}

/** The tip card beside the hovered tile: what grows there, its soil and its richness. */
export function drawTileTip(ctx, game, tile) {
  if (!tile) return;
  const lines = [];
  const plant = tile.plant;
  let title = tile.tilled ? 'Tilled soil' : 'Untilled soil';
  if (plant) {
    const crop = CROPS[plant.crop];
    const stage = stageOf(plant);
    title = stage === -1 ? `${crop.name} · wilted` : `${crop.name} · ${STAGE_NAMES[stage]}`;
    if (stage === 4) lines.push(`Ripe! Worth ${sellPrice(plant.crop, 1, game.day, game.seed)}+ coins`);
    else if (stage >= 0) lines.push(`Ripe in ${daysToRipe(plant)} day${daysToRipe(plant) === 1 ? '' : 's'} if kept damp`);
    else lines.push('Clear it for compost');
  }
  lines.push(`Moisture ${Math.round(tile.moisture)}% · ${moistureWord(tile.moisture)}`);
  lines.push(`Richness ${'●'.repeat(tile.fertility)}${'○'.repeat(3 - tile.fertility)}`);
  const w = 214;
  const h = 30 + lines.length * 18;
  let x = tile.x + 56;
  if (x + w > GARDEN_W - 8) x = tile.x - w - 8;
  const y = Math.max(8, tile.y - 10);
  panel(ctx, x, y, w, h, { radius: 10, fill: '#fffaf0' });
  text(ctx, title, x + 12, y + 22, { size: 14, font: TITLE_FONT });
  lines.forEach((line, i) => text(ctx, line, x + 12, y + 42 + i * 18, { size: 12, weight: 'normal', colour: i === lines.length - 2 ? '#2f6f9c' : '#5a4026' }));
  drawDrop(ctx, x + w - 18, y + 16, 6, WATER);
}

export function drawToasts(ctx, game) {
  for (const t of game.toasts) {
    const rise = t.age * 26;
    ctx.save();
    ctx.globalAlpha = Math.min(1, 2.2 - t.age);
    ctx.font = `bold 14px "Trebuchet MS", sans-serif`;
    const width = ctx.measureText(t.text).width + 20;
    roundRect(ctx, t.x - width / 2, t.y - 44 - rise, width, 24, 12);
    ctx.fillStyle = t.tone === 'warn' ? 'rgba(120, 40, 20, 0.88)' : 'rgba(40, 70, 30, 0.88)';
    ctx.fill();
    text(ctx, t.text, t.x, t.y - 27 - rise, { size: 14, colour: '#fffbe8', align: 'center' });
    ctx.restore();
  }
}

/** The ribbon that opens each day with what happened overnight. */
export function drawMorningNote(ctx, game) {
  const note = game.morningNote;
  if (!note) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, 7 - note.age);
  ctx.font = `bold 16px "Trebuchet MS", sans-serif`;
  const w = ctx.measureText(note.text).width + 64;
  const x = GARDEN_W / 2 - w / 2;
  roundRect(ctx, x, 82, w, 34, 17);
  ctx.fillStyle = 'rgba(47, 92, 40, 0.92)';
  ctx.fill();
  ctx.strokeStyle = '#f3d77e';
  ctx.lineWidth = 2;
  ctx.stroke();
  drawWeather(ctx, 'sun', x + 22, 99, 18);
  text(ctx, note.text, x + 40, 105, { size: 16, colour: '#fffbe8' });
  ctx.restore();
}

export function drawHud(ctx, game) {
  drawSideBoard(ctx);
  drawStatus(ctx, game);
  drawCalendar(ctx, game);
  drawPouch(ctx, game);
  drawOrder(ctx, game);
  drawHotbar(ctx, game);
}

export { PAPER };
