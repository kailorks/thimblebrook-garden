// The garden's surroundings: seasonal lawn, gravel paths, the cottage, the well, the pond, the
// hedges and the market cart. The still parts are painted once per season and reused.
import { cellNoise } from '../logic/rng.js';
import { LANDMARKS } from '../logic/game.js';
import { GARDEN_W, H, circle, ellipse, roundRect, text, TITLE_FONT } from './canvas-kit.js';
import { drawProduce, leaf } from './icons.js';

const LAWN = {
  spring: { base: '#88bf5c', light: '#9fd06c', dark: '#6fa548', bloom: ['#f6b3c8', '#ffffff', '#f7d84a'] },
  summer: { base: '#7cb74a', light: '#93c95a', dark: '#5f9a36', bloom: ['#f7d84a', '#ffffff', '#e86a5a'] },
  autumn: { base: '#a2a64c', light: '#b8b45a', dark: '#86883a', bloom: ['#e88a2a', '#c9502f', '#f2c24a'] },
};

const cache = new Map();

function paintLawn(ctx, season) {
  const pal = LAWN[season];
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, pal.light);
  grad.addColorStop(1, pal.base);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, GARDEN_W, H);
  for (let gy = 0; gy < H; gy += 14) {
    for (let gx = 0; gx < GARDEN_W; gx += 14) {
      const n = cellNoise(gx, gy, 3);
      if (n < 0.45) continue;
      const x = gx + cellNoise(gx, gy, 5) * 12;
      const y = gy + cellNoise(gx, gy, 6) * 12;
      ctx.strokeStyle = n > 0.8 ? pal.dark : pal.light;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 2, y - 5);
      ctx.moveTo(x + 2, y);
      ctx.lineTo(x + 3, y - 6);
      ctx.stroke();
      if (n > 0.975) circle(ctx, x, y - 4, 2.4, pal.bloom[Math.floor(cellNoise(gx, gy, 9) * 3)]);
    }
  }
}

function paintPaths(ctx) {
  const gravel = (x, y, w, h) => {
    roundRect(ctx, x, y, w, h, 14);
    ctx.fillStyle = '#d8c39a';
    ctx.fill();
    ctx.strokeStyle = 'rgba(120, 92, 56, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let i = 0; i < (w * h) / 90; i += 1) {
      const px = x + 6 + cellNoise(i, x, 11) * (w - 12);
      const py = y + 5 + cellNoise(i, y, 12) * (h - 10);
      ellipse(ctx, px, py, 1.8, 1.3, cellNoise(i, 4, 13) > 0.5 ? '#bfa57a' : '#e9d9b6');
    }
  };
  gravel(36, 134, 888, 30);
  gravel(36, 342, 888, 34);
  gravel(36, 556, 888, 30);
  gravel(322, 134, 46, 452);
  gravel(594, 134, 46, 452);
}

function paintCottage(ctx) {
  const x = 392;
  ctx.fillStyle = 'rgba(40, 30, 10, 0.25)';
  ctx.fillRect(x + 6, 118, 196, 12);
  roundRect(ctx, x, 40, 196, 84, 6);
  ctx.fillStyle = '#f1e2c2';
  ctx.fill();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#8a5a2b';
  for (const bx of [x + 4, x + 64, x + 132, x + 188]) ctx.fillRect(bx, 40, 5, 84);
  ctx.beginPath();
  ctx.moveTo(x - 16, 50);
  ctx.lineTo(x + 20, -20);
  ctx.lineTo(x + 176, -20);
  ctx.lineTo(x + 212, 50);
  ctx.closePath();
  ctx.fillStyle = '#3f7f7c';
  ctx.fill();
  ctx.strokeStyle = '#2c5a58';
  ctx.lineWidth = 2;
  for (let ry = -8; ry < 50; ry += 11) {
    ctx.beginPath();
    ctx.moveTo(x - 16 + (50 - ry) * -0.0, ry + 4);
    ctx.lineTo(x + 212, ry + 4);
    ctx.stroke();
  }
  ctx.fillStyle = '#2c5a58';
  ctx.fillRect(x - 18, 48, 232, 6);
  roundRect(ctx, x + 80, 70, 36, 54, 14);
  ctx.fillStyle = '#7a4a24';
  ctx.fill();
  circle(ctx, x + 108, 100, 2.6, '#f0c040');
  for (const wx of [x + 22, x + 144]) {
    roundRect(ctx, wx, 62, 32, 28, 4);
    ctx.fillStyle = '#ffeaa0';
    ctx.fill();
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wx + 16, 62);
    ctx.lineTo(wx + 16, 90);
    ctx.moveTo(wx, 76);
    ctx.lineTo(wx + 32, 76);
    ctx.stroke();
    roundRect(ctx, wx - 3, 90, 38, 9, 3);
    ctx.fillStyle = '#a0642e';
    ctx.fill();
    for (let f = 0; f < 5; f += 1) circle(ctx, wx + 3 + f * 7, 88, 3.2, ['#e8476b', '#f7d84a', '#ffffff', '#e8476b', '#c58ae8'][f]);
  }
  text(ctx, 'Thimblebrook', x + 98, 34, { size: 15, font: TITLE_FONT, colour: '#fff7dc', align: 'center', glow: '#2c5a58' });
}

function paintWell(ctx) {
  const { x, y } = LANDMARKS.well;
  ellipse(ctx, x, y + 26, 40, 12, 'rgba(40, 30, 10, 0.25)');
  ellipse(ctx, x, y + 8, 34, 22, '#8d8f8c');
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2;
    ellipse(ctx, x + Math.cos(a) * 28, y + 8 + Math.sin(a) * 17, 8, 6, i % 2 ? '#a9aba6' : '#b9bbb4');
  }
  ellipse(ctx, x, y + 6, 22, 12, '#2f6f9c');
  ellipse(ctx, x - 6, y + 3, 8, 3, 'rgba(255,255,255,0.35)');
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(x - 32, y - 42, 6, 52);
  ctx.fillRect(x + 26, y - 42, 6, 52);
  ctx.beginPath();
  ctx.moveTo(x - 44, y - 34);
  ctx.lineTo(x, y - 62);
  ctx.lineTo(x + 44, y - 34);
  ctx.closePath();
  ctx.fillStyle = '#a0642e';
  ctx.fill();
  ctx.strokeStyle = '#6e4220';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = '#5a3b1c';
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 30);
  ctx.lineTo(x + 26, y - 30);
  ctx.stroke();
  roundRect(ctx, x + 8, y - 22, 14, 14, 3);
  ctx.fillStyle = '#8a6a44';
  ctx.fill();
}

function paintPond(ctx) {
  const x = 842;
  const y = 628;
  ellipse(ctx, x, y + 4, 92, 46, '#6c8f4a');
  ellipse(ctx, x, y, 84, 40, '#4b9ac8');
  ellipse(ctx, x - 10, y - 8, 60, 22, '#69b3dc');
  for (const [lx, ly] of [[x - 40, y + 6], [x + 30, y - 10], [x + 14, y + 18]]) {
    ellipse(ctx, lx, ly, 11, 7, '#4f9a37');
    circle(ctx, lx + 3, ly - 2, 3, '#f6b3c8');
  }
  for (const rx of [x - 78, x - 70, x + 70, x + 78]) {
    ctx.strokeStyle = '#4c7a2e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rx, y + 10);
    ctx.lineTo(rx + 2, y - 24);
    ctx.stroke();
    ellipse(ctx, rx + 2, y - 26, 2.6, 7, '#7a4a24');
  }
}

function paintHedges(ctx, season) {
  const leafy = season === 'autumn' ? ['#8a7a2e', '#b0802e', '#a0562a'] : ['#4f8a36', '#5f9e3f', '#3f7a2e'];
  for (let y = 150; y < H; y += 22) {
    for (const x of [8, GARDEN_W - 8]) {
      circle(ctx, x, y, 16, leafy[Math.floor(cellNoise(x, y, 21) * 3)]);
      circle(ctx, x + (x < 100 ? 6 : -6), y - 6, 10, leafy[(Math.floor(cellNoise(x, y, 22) * 3) + 1) % 3]);
    }
  }
}

function paintTrees(ctx, season) {
  const crowns = { spring: ['#6fae4a', '#f4b8cc'], summer: ['#4f9a37', '#5fae3f'], autumn: ['#d9822a', '#c9502f'] }[season];
  for (const [x, y, r] of [[70, 40, 46], [890, 30, 40], [330, 20, 30], [640, 24, 30]]) {
    ellipse(ctx, x + 6, y + r * 0.9, r * 0.9, r * 0.3, 'rgba(40, 30, 10, 0.22)');
    ctx.fillStyle = '#6e4a2a';
    ctx.fillRect(x - 6, y, 12, r * 0.9);
    circle(ctx, x, y - r * 0.1, r, crowns[0]);
    circle(ctx, x - r * 0.4, y - r * 0.4, r * 0.6, crowns[1]);
    circle(ctx, x + r * 0.35, y - r * 0.2, r * 0.55, crowns[0]);
    if (season === 'spring') for (let i = 0; i < 9; i += 1) circle(ctx, x + (cellNoise(i, x, 2) - 0.5) * r * 1.5, y + (cellNoise(i, y, 3) - 0.6) * r * 1.4, 3, '#ffffff');
  }
}

/** The lawn, paths, hedges, trees, cottage, well and pond for a season, cached as one bitmap. */
export function drawWorld(ctx, season) {
  let canvas = cache.get(season);
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.width = GARDEN_W;
    canvas.height = H;
    const c = canvas.getContext('2d');
    paintLawn(c, season);
    paintPaths(c);
    paintHedges(c, season);
    paintPond(c);
    paintTrees(c, season);
    paintCottage(c);
    paintWell(c);
    cache.set(season, canvas);
  }
  ctx.drawImage(canvas, 0, 0);
}

/** The market cart: drawn with the people and plants so the gardener can stand in front of it. */
export function drawCart(ctx, t, demand) {
  const { x, y } = LANDMARKS.cart;
  ellipse(ctx, x, y + 34, 74, 12, 'rgba(40, 30, 10, 0.25)');
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x - 58, y - 52, 6, 70);
  ctx.fillRect(x + 52, y - 52, 6, 70);
  ctx.beginPath();
  ctx.moveTo(x - 70, y - 50);
  for (let i = 0; i <= 7; i += 1) ctx.lineTo(x - 70 + i * 20, y - 66 + (i % 2) * 4);
  ctx.lineTo(x + 70, y - 50);
  ctx.closePath();
  ctx.fillStyle = '#e8574a';
  ctx.fill();
  for (let i = 0; i < 7; i += 2) {
    ctx.fillStyle = '#fff3e0';
    ctx.fillRect(x - 70 + i * 20, y - 62, 20, 12);
  }
  roundRect(ctx, x - 66, y - 8, 132, 34, 5);
  ctx.fillStyle = '#b37a42';
  ctx.fill();
  ctx.strokeStyle = '#7a4a24';
  ctx.lineWidth = 2;
  ctx.stroke();
  for (const [i, id] of ['tomato', 'carrot', 'pumpkin', 'lettuce'].entries()) drawProduce(ctx, id, x - 46 + i * 31, y - 10, 22);
  for (const wx of [x - 44, x + 44]) {
    circle(ctx, wx, y + 28, 12, '#6e4220');
    circle(ctx, wx, y + 28, 5, '#c4904f');
  }
  roundRect(ctx, x - 64, y - 46, 128, 22, 5);
  ctx.fillStyle = '#fff3d6';
  ctx.fill();
  text(ctx, 'MOSSGATE MARKET', x, y - 30, { size: 12, colour: '#7a3a1c', align: 'center' });
  if (demand) {
    const bob = Math.sin(t * 2.5) * 2;
    const bx = x + 74;
    const by = y - 20 + bob;
    roundRect(ctx, bx, by, 70, 30, 8);
    ctx.fillStyle = '#fff8e6';
    ctx.fill();
    ctx.strokeStyle = '#e8a91e';
    ctx.lineWidth = 2;
    ctx.stroke();
    drawProduce(ctx, demand, bx + 16, by + 15, 18);
    text(ctx, '×1.5', bx + 48, by + 20, { size: 13, colour: '#b3541e', align: 'center' });
  }
}

export { leaf };
