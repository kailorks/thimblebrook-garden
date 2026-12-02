// Full-screen moments: the title card, the market stall's buy-and-sell sheet, the night report
// that closes each day, and the evening light. Each returns its clickable buttons.
import { CROPS } from '../logic/crops.js';
import { DAYS_PER_SEASON, WEATHER, dateOf } from '../logic/calendar.js';
import { basketCrops, harvestCount, seedCount } from '../logic/inventory.js';
import { SUPPLIES, demandCrop, seedsForSale, sellPrice } from '../logic/market.js';
import { orderProgress } from '../logic/fair-orders.js';
import { CROP_IDS } from '../logic/crops.js';
import { GARDEN_W, GOLD, H, INK, LEAF, TITLE_FONT, WARN, panel, roundRect, text } from './canvas-kit.js';
import { drawCoin, drawProduce, drawSeedPacket, drawWeather } from './icons.js';

function button(ctx, buttons, x, y, w, h, label, action, { enabled = true, tone = 'leaf' } = {}) {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = !enabled ? '#cdbf9f' : tone === 'gold' ? '#e8a91e' : tone === 'blue' ? '#3d86c6' : '#5f9e3f';
  ctx.fill();
  text(ctx, label, x + w / 2, y + h / 2 + 5, { size: 13, colour: enabled ? '#ffffff' : '#8a7a5a', align: 'center' });
  if (enabled) buttons.push({ x, y, w, h, action });
}

/** The evening light: warm at dusk, blue at night. */
export function drawDaylight(ctx, minutes) {
  const hour = minutes / 60;
  let tint = null;
  if (hour >= 17 && hour < 20) tint = `rgba(255, 140, 60, ${((hour - 17) / 3) * 0.22})`;
  if (hour >= 20) tint = `rgba(30, 40, 110, ${Math.min(0.42, 0.18 + ((hour - 20) / 4) * 0.3)})`;
  if (hour < 7) tint = `rgba(255, 190, 150, ${(7 - hour) * 0.12})`;
  if (!tint) return;
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, GARDEN_W, H);
}

export function drawTitle(ctx, buttons) {
  ctx.fillStyle = 'rgba(30, 40, 20, 0.45)';
  ctx.fillRect(0, 0, GARDEN_W, H);
  panel(ctx, 170, 120, 620, 440, { radius: 22 });
  text(ctx, 'Thimblebrook', 480, 196, { size: 54, font: TITLE_FONT, colour: '#3f7f2a', align: 'center', glow: '#fff8e6' });
  text(ctx, 'a three-season kitchen garden', 480, 228, { size: 18, font: TITLE_FONT, colour: '#8a5a2b', align: 'center', weight: 'italic' });
  const help = [
    ['WASD / arrows', 'walk the garden paths'],
    ['Click a tile', 'walk there and use the tool in hand'],
    ['1–5 or wheel', 'hoe, watering can, seeds, compost, basket'],
    ['Q / E', 'choose which seed to sow'],
    ['Space', 'use the tool on the tile in front of you'],
    ['Well · Cart · Door', 'refill the can · market (M) · sleep (N)'],
  ];
  help.forEach(([key, what], i) => {
    text(ctx, key, 340, 280 + i * 30, { size: 15, align: 'right', colour: '#7a3a1c' });
    text(ctx, what, 356, 280 + i * 30, { size: 15, weight: 'normal' });
  });
  text(ctx, 'Damp soil grows a crop one day each night. Dry soil stalls it; three dry nights wilt it.', 480, 470, { size: 13, align: 'center', colour: '#2f6f9c' });
  button(ctx, buttons, 390, 492, 180, 40, 'Start the season', 'start', { tone: 'gold' });
}

export function drawMarket(ctx, game, buttons) {
  ctx.fillStyle = 'rgba(30, 24, 10, 0.5)';
  ctx.fillRect(0, 0, GARDEN_W, H);
  const x = 60;
  const y = 70;
  const w = 840;
  const h = 560;
  panel(ctx, x, y, w, h, { radius: 18 });
  text(ctx, 'Mossgate Market', x + 24, y + 42, { size: 28, font: TITLE_FONT, colour: '#7a3a1c' });
  const demand = demandCrop(game.day, game.seed);
  text(ctx, `This week everyone wants ${CROPS[demand].name}: ×1.5`, x + 300, y + 38, { size: 14, colour: '#b3541e' });
  drawCoin(ctx, x + w - 128, y + 32, 12);
  text(ctx, String(game.inv.coins), x + w - 110, y + 39, { size: 20, font: TITLE_FONT });
  button(ctx, buttons, x + w - 52, y + 16, 34, 34, '✕', 'close', { tone: 'blue' });

  // Selling: one row per crop in the basket.
  text(ctx, 'Sell the harvest', x + 24, y + 82, { size: 17, font: TITLE_FONT });
  const basket = basketCrops(game.inv, CROP_IDS);
  if (basket.length === 0) text(ctx, 'Your basket is empty.', x + 24, y + 112, { size: 13, weight: 'normal', colour: '#8a6a44' });
  basket.slice(0, 6).forEach((id, i) => {
    const ry = y + 96 + i * 46;
    roundRect(ctx, x + 18, ry, 380, 40, 8);
    ctx.fillStyle = id === demand ? '#fde7b0' : '#fffaf0';
    ctx.fill();
    drawProduce(ctx, id, x + 40, ry + 20, 28);
    text(ctx, `${CROPS[id].name} ×${harvestCount(game.inv, id)}`, x + 62, ry + 18, { size: 14 });
    const slot = game.inv.harvest[id];
    let worth = 0;
    for (let q = 1; q <= 3; q += 1) worth += slot[q - 1] * sellPrice(id, q, game.day, game.seed);
    text(ctx, `${sellPrice(id, 1, game.day, game.seed)}c each · ★★★ ${sellPrice(id, 3, game.day, game.seed)}c`, x + 62, ry + 34, { size: 11, weight: 'normal', colour: '#6b5236' });
    button(ctx, buttons, x + 290, ry + 7, 100, 26, `Sell ${worth}c`, `sell:${id}`, { tone: 'gold' });
  });

  // Buying seeds for the season.
  text(ctx, `Seeds for ${dateOf(game.day).seasonName}`, x + 430, y + 82, { size: 17, font: TITLE_FONT });
  seedsForSale(game.day).slice(0, 6).forEach((id, i) => {
    const ry = y + 96 + i * 46;
    const crop = CROPS[id];
    roundRect(ctx, x + 424, ry, 398, 40, 8);
    ctx.fillStyle = '#fffaf0';
    ctx.fill();
    drawSeedPacket(ctx, id, x + 432, ry + 3, 28, 34);
    text(ctx, `${crop.name} (have ${seedCount(game.inv, id)})`, x + 468, ry + 18, { size: 14 });
    const pace = crop.regrow ? `${crop.days}d, then every ${crop.regrow}d` : `${crop.days} days`;
    text(ctx, `${pace} · sells ${crop.price}c`, x + 468, ry + 34, { size: 11, weight: 'normal', colour: '#6b5236' });
    button(ctx, buttons, x + 662, ry + 7, 72, 26, `1 · ${crop.seedCost}c`, `buy:${id}:1`, { enabled: game.inv.coins >= crop.seedCost });
    button(ctx, buttons, x + 740, ry + 7, 76, 26, `5 · ${crop.seedCost * 5}c`, `buy:${id}:5`, { enabled: game.inv.coins >= crop.seedCost * 5 });
  });

  // Supplies and the fair order.
  const sy = y + 390;
  text(ctx, 'Supplies', x + 24, sy, { size: 17, font: TITLE_FONT });
  SUPPLIES.forEach((item, i) => {
    const bx = x + 18 + i * 134;
    roundRect(ctx, bx, sy + 12, 126, 92, 10);
    ctx.fillStyle = '#fffaf0';
    ctx.fill();
    text(ctx, item.name, bx + 10, sy + 34, { size: 13 });
    text(ctx, item.note, bx + 10, sy + 52, { size: 11, weight: 'normal', colour: '#6b5236' });
    const owned = (item.id === 'bigcan' && game.inv.can.capacity >= 20) || (item.id === 'rose' && game.inv.can.rose);
    button(ctx, buttons, bx + 10, sy + 66, 106, 28, owned ? 'Owned' : `${item.cost}c`, `supply:${item.id}`, { enabled: !owned && game.inv.coins >= item.cost, tone: 'blue' });
  });
  const season = dateOf(game.day).season;
  const { order, rows, done } = orderProgress(game, season);
  const ox = x + 430;
  text(ctx, `Fair order · ${order.title}`, ox, sy, { size: 17, font: TITLE_FONT });
  rows.forEach((row, i) => {
    drawProduce(ctx, row.crop, ox + 14 + i * 104, sy + 36, 26);
    text(ctx, `${row.have}/${row.need}`, ox + 32 + i * 104, sy + 42, { size: 14, colour: row.have >= row.need ? LEAF : INK });
  });
  text(ctx, done ? 'Delivered: thank you!' : `Pays ${order.reward}c when full · due day ${DAYS_PER_SEASON}`, ox, sy + 74, { size: 12, weight: 'normal', colour: '#6b5236' });
  button(ctx, buttons, ox + 250, sy + 56, 130, 30, 'Deliver', 'deliver', { enabled: !done, tone: 'gold' });
}

export function drawNight(ctx, game, buttons) {
  const report = game.report;
  ctx.fillStyle = 'rgba(16, 24, 64, 0.62)';
  ctx.fillRect(0, 0, GARDEN_W, H);
  for (let i = 0; i < 40; i += 1) {
    const sx = (i * 197) % GARDEN_W;
    const sy = (i * 83) % 260;
    ctx.fillStyle = `rgba(255, 250, 220, ${0.4 + ((i * 37) % 10) / 20})`;
    ctx.fillRect(sx, sy, 2, 2);
  }
  const x = 200;
  const y = 150;
  panel(ctx, x, y, 560, 380, { radius: 20, fill: '#f6ecd4' });
  ctx.fillStyle = '#f7e9a8';
  ctx.beginPath();
  ctx.arc(x + 52, y + 50, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6ecd4';
  ctx.beginPath();
  ctx.arc(x + 62, y + 44, 19, 0, Math.PI * 2);
  ctx.fill();
  const ended = dateOf(report.day);
  text(ctx, `${ended.seasonName} Day ${ended.dayOfSeason} is done`, x + 90, y + 52, { size: 26, font: TITLE_FONT });
  text(ctx, report.late ? 'You worked past midnight: you wake a little tired.' : 'You slept well in the cottage.', x + 90, y + 76, { size: 13, weight: 'normal', colour: '#6b5236' });
  const rows = [
    ['#5f9e3f', `${report.grew} plant${report.grew === 1 ? '' : 's'} grew overnight in damp soil`],
    ['#e8a91e', `${report.ripe} came ripe: pick them with the basket`],
    ['#e0802a', `${report.thirsty} stood in dry soil and did not grow`],
    ['#8a6a44', `${report.wilted} wilted (clear them for compost)`],
  ];
  rows.forEach(([colour, line], i) => {
    roundRect(ctx, x + 30, y + 104 + i * 40, 500, 32, 8);
    ctx.fillStyle = '#fffaf0';
    ctx.fill();
    ctx.fillStyle = colour;
    roundRect(ctx, x + 30, y + 104 + i * 40, 8, 32, 4);
    ctx.fill();
    text(ctx, line, x + 52, y + 125 + i * 40, { size: 15 });
  });
  const next = dateOf(report.nextDay);
  drawWeather(ctx, report.tomorrow, x + 52, y + 286, 30);
  text(ctx, `${next.weekday}, ${next.seasonName} Day ${next.dayOfSeason} · ${WEATHER[report.tomorrow].name}`, x + 80, y + 284, { size: 17, font: TITLE_FONT });
  const hint = report.tomorrow === 'rain' ? 'Rain soaked every bed: no watering needed this morning.' : report.tomorrow === 'heat' ? 'Heatwave: soil will dry fast tonight, water deeply.' : 'Soil keeps today\'s water: check the dry tiles first.';
  text(ctx, report.newSeason ? `A new season! Out-of-season crops have wilted. ${hint}` : hint, x + 80, y + 304, { size: 12, weight: 'normal', colour: report.tomorrow === 'heat' ? WARN : '#2f6f9c' });
  button(ctx, buttons, x + 190, y + 326, 180, 38, 'Wake up (Space)', 'wake', { tone: 'gold' });
}

export { GOLD };
