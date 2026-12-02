// Draws every crop at each of its five stages (seed, sprout, young, budding, ripe) and wilted,
// so a glance at a bed shows what is growing and how close it is.
import { stageOf } from '../logic/crops.js';
import { circle, ellipse, roundRect } from './canvas-kit.js';
import { drawProduce, leaf } from './icons.js';

const PLANT_SCALE = 1.7;

function stem(ctx, x, y, height, colour = '#4c8f34', width = 2.4, bend = 0) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + bend, y - height * 0.5, x + bend * 0.6, y - height);
  ctx.stroke();
}

function rosette(ctx, x, y, count, len, width, colours, spread = 1.0, lift = -Math.PI / 2) {
  for (let i = 0; i < count; i += 1) {
    const a = lift + (i - (count - 1) / 2) * ((spread * Math.PI) / Math.max(1, count - 1));
    leaf(ctx, x, y, len, width, a, colours[i % colours.length]);
  }
}

function seedMound(ctx, x, y) {
  ellipse(ctx, x, y - 2, 11, 5, 'rgba(70, 44, 22, 0.55)');
  for (const [dx, dy] of [[-4, -3], [1, -1], [5, -3]]) ellipse(ctx, x + dx, y + dy, 1.8, 1.2, '#e8d6a0');
}

function sprout(ctx, x, y, colour = '#6cbf4b') {
  stem(ctx, x, y, 9, '#5aa33f', 2);
  leaf(ctx, x, y - 9, 8, 3.6, -2.5, colour);
  leaf(ctx, x, y - 9, 8, 3.6, -0.6, colour);
}

function flower(ctx, x, y, r, petal, centre = '#f5d33a') {
  for (let i = 0; i < 5; i += 1) {
    const a = (i * Math.PI * 2) / 5;
    circle(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.8, petal);
  }
  circle(ctx, x, y, r * 0.6, centre);
}

function trellis(ctx, x, y, height) {
  ctx.strokeStyle = '#a5794a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x - 14, y);
  ctx.lineTo(x - 14, y - height);
  ctx.moveTo(x + 14, y);
  ctx.lineTo(x + 14, y - height);
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(214, 190, 150, 0.9)';
  for (let k = 1; k <= 3; k += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 14, y - (height * k) / 4);
    ctx.lineTo(x + 14, y - (height * k) / 4 - 3);
    ctx.stroke();
  }
}

function wilted(ctx, x, y) {
  ctx.strokeStyle = '#7d6240';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 2, y - 14, x + 10, y - 10);
  ctx.stroke();
  leaf(ctx, x + 2, y - 8, 10, 3.4, 2.6, '#9a7a4a');
  leaf(ctx, x + 4, y - 11, 10, 3.4, 0.6, '#8a6a3c');
  leaf(ctx, x - 1, y - 4, 9, 3, 2.9, '#a88a58');
}

const PAINTERS = {
  radish(ctx, x, y, stage) {
    const size = [0, 0, 9, 12, 13][stage];
    if (stage === 4) {
      ellipse(ctx, x, y - 2, 9, 7, '#e0476b');
      ellipse(ctx, x - 3, y - 4, 3, 2, 'rgba(255,255,255,0.35)');
    }
    rosette(ctx, x, y - (stage === 4 ? 6 : 2), stage + 1, size, 4.5, ['#4f9a37', '#62b046'], 1.1);
  },
  lettuce(ctx, x, y, stage) {
    const r = [0, 0, 7, 11, 15][stage];
    circle(ctx, x, y - r * 0.6, r, '#5fa63e');
    circle(ctx, x, y - r * 0.65, r * 0.75, '#86c95a');
    circle(ctx, x, y - r * 0.7, r * 0.45, '#b4e081');
    if (stage === 4) circle(ctx, x - 2, y - r * 0.8, r * 0.22, '#dcf5b6');
  },
  pea(ctx, x, y, stage, t) {
    const h = [0, 0, 22, 36, 40][stage];
    trellis(ctx, x, y, 42);
    const sway = Math.sin(t * 1.4 + x) * 1.5;
    stem(ctx, x - 6, y, h, '#5aa33f', 2.2, 6 + sway);
    stem(ctx, x + 6, y, h * 0.9, '#5aa33f', 2.2, -6 + sway);
    for (let k = 0; k < stage + 1; k += 1) {
      leaf(ctx, x - 6 + (k % 2 ? 8 : -2), y - 8 - k * 8, 8, 3.4, k % 2 ? -0.4 : -2.7, '#6cbf4b');
    }
    if (stage === 3) {
      flower(ctx, x - 4, y - 26, 2.4, '#f3f0ff', '#c7a6e8');
      flower(ctx, x + 6, y - 34, 2.4, '#f3f0ff', '#c7a6e8');
    }
    if (stage === 4) {
      for (const [px, py, a] of [[-6, -22, 0.4], [7, -30, -0.4], [-2, -38, 0.5]]) {
        ctx.save();
        ctx.translate(x + px, y + py);
        ctx.rotate(a);
        ellipse(ctx, 0, 0, 7.5, 3.2, '#5fae3f');
        for (const d of [-3.5, 0, 3.5]) circle(ctx, d, -0.4, 1.8, '#9be070');
        ctx.restore();
      }
    }
  },
  strawberry(ctx, x, y, stage) {
    const len = [0, 0, 10, 13, 14][stage];
    for (const a of [-2.6, -1.57, -0.5, -2.1, -1.05]) {
      leaf(ctx, x, y - 3, len, 5, a, a === -1.57 ? '#3f9a35' : '#4fae3f');
    }
    if (stage === 3) {
      flower(ctx, x - 9, y - 6, 2.8, '#ffffff');
      flower(ctx, x + 9, y - 9, 2.8, '#ffffff');
    }
    if (stage === 4) {
      drawProduce(ctx, 'strawberry', x - 9, y - 3, 13);
      drawProduce(ctx, 'strawberry', x + 9, y - 5, 12);
      drawProduce(ctx, 'strawberry', x + 1, y + 1, 12);
    }
  },
  carrot(ctx, x, y, stage) {
    const len = [0, 0, 11, 16, 19][stage];
    ctx.strokeStyle = '#4f9a37';
    ctx.lineWidth = 1.6;
    for (let k = -2; k <= 2; k += 1) {
      ctx.beginPath();
      ctx.moveTo(x, y - 2);
      const tipX = x + k * 5;
      const tipY = y - len + Math.abs(k) * 3;
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      for (let f = 0.4; f < 1; f += 0.25) leaf(ctx, x + (tipX - x) * f, y - 2 + (tipY - y + 2) * f, 4, 1.6, k < 0 ? -2.4 : -0.7, '#62b046');
    }
    if (stage === 4) {
      ellipse(ctx, x, y - 1, 6.5, 4, '#f08a24');
      ellipse(ctx, x - 2, y - 2, 2, 1.2, 'rgba(255,255,255,0.3)');
    }
  },
  tomato(ctx, x, y, stage, t) {
    const h = [0, 0, 20, 34, 38][stage];
    ctx.strokeStyle = '#b08a5a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(x + 9, y + 2);
    ctx.lineTo(x + 9, y - 44);
    ctx.stroke();
    const sway = Math.sin(t * 1.2 + x * 0.1) * 1.2;
    stem(ctx, x, y, h, '#4c8f34', 2.8, sway);
    for (let k = 0; k < stage + 1; k += 1) {
      leaf(ctx, x, y - 8 - k * 8, 11, 4.6, k % 2 ? -0.35 : -2.8, k % 2 ? '#4a9638' : '#3f8a2e');
    }
    if (stage === 3) {
      flower(ctx, x - 6, y - 24, 2.2, '#f7d23a', '#e8a91e');
      flower(ctx, x + 4, y - 32, 2.2, '#f7d23a', '#e8a91e');
    }
    if (stage === 4) {
      drawProduce(ctx, 'tomato', x - 8, y - 16, 13);
      drawProduce(ctx, 'tomato', x + 3, y - 26, 12);
      drawProduce(ctx, 'tomato', x - 4, y - 34, 11);
    }
  },
  sunflower(ctx, x, y, stage, t) {
    const h = [0, 0, 18, 40, 58][stage];
    const sway = Math.sin(t * 0.9 + x * 0.05) * 2;
    stem(ctx, x, y, h, '#4c8f34', 3.4, sway);
    for (let k = 0; k < Math.min(stage + 1, 4); k += 1) {
      leaf(ctx, x + sway * (k / 4), y - 10 - k * 11, 13, 6, k % 2 ? -0.3 : -2.85, '#4a9638');
    }
    if (stage === 3) {
      circle(ctx, x + sway * 0.6, y - h, 6, '#5d9a3a');
      for (let i = 0; i < 6; i += 1) leaf(ctx, x + sway * 0.6, y - h, 6, 2, (i * Math.PI) / 3, '#f2c94a');
    }
    if (stage === 4) drawProduce(ctx, 'sunflower', x + sway * 0.6, y - h, 30);
  },
  beet(ctx, x, y, stage) {
    const len = [0, 0, 10, 14, 15][stage];
    if (stage === 4) {
      circle(ctx, x, y - 2, 8, '#a3204f');
      ellipse(ctx, x - 3, y - 4, 2.4, 2.6, 'rgba(255,255,255,0.2)');
    }
    for (const a of [-2.5, -1.9, -1.25, -0.65]) {
      leaf(ctx, x, y - 5, len, 5, a, a < -1.5 ? '#5a9b3a' : '#4c8a31');
      ctx.strokeStyle = '#b5234f';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x, y - 5);
      ctx.lineTo(x + Math.cos(a) * len * 0.8, y - 5 + Math.sin(a) * len * 0.8);
      ctx.stroke();
    }
  },
  pumpkin(ctx, x, y, stage) {
    const reach = [0, 0, 14, 20, 22][stage];
    ctx.strokeStyle = '#4c8f34';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x - reach, y - 2);
    ctx.bezierCurveTo(x - reach * 0.4, y - 12, x + reach * 0.4, y + 6, x + reach, y - 4);
    ctx.stroke();
    for (const [dx, dy, s] of [[-reach * 0.7, -8, 1], [reach * 0.1, -12, 1.2], [reach * 0.8, -9, 1]]) {
      circle(ctx, x + dx, y + dy, 6 * s, '#4f9a37');
      circle(ctx, x + dx - 1, y + dy - 1, 3.6 * s, '#64b048');
    }
    if (stage === 3) {
      circle(ctx, x + 6, y - 2, 6, '#8bbf4a');
      flower(ctx, x - 8, y - 16, 3, '#f6b51f', '#e07a14');
    }
    if (stage === 4) drawProduce(ctx, 'pumpkin', x + 2, y - 4, 36);
  },
};

/** Draws one plant standing on its tile's soil line (x, y is the bottom centre). */
export function drawPlant(ctx, plant, x, y, t) {
  const stage = stageOf(plant);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(PLANT_SCALE, PLANT_SCALE);
  ctx.translate(-x, -y);
  if (stage >= 2) ellipse(ctx, x + 3, y + 1, 11 + stage * 2, 3.5, 'rgba(25, 14, 4, 0.28)');
  if (stage === -1) wilted(ctx, x, y);
  else if (stage === 0) seedMound(ctx, x, y);
  else if (stage === 1) sprout(ctx, x, y);
  else PAINTERS[plant.crop](ctx, x, y, stage, t);
  ctx.restore();
}

/** A small ripe sparkle over a plant ready to pick. */
export function drawRipeGlint(ctx, x, y, t) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 3 + x * 0.3);
  ctx.save();
  ctx.globalAlpha = 0.55 + 0.45 * pulse;
  ctx.fillStyle = '#fff6b0';
  ctx.beginPath();
  const s = 4 + pulse * 2;
  ctx.moveTo(x, y - s);
  ctx.lineTo(x + s * 0.3, y - s * 0.3);
  ctx.lineTo(x + s, y);
  ctx.lineTo(x + s * 0.3, y + s * 0.3);
  ctx.lineTo(x, y + s);
  ctx.lineTo(x - s * 0.3, y + s * 0.3);
  ctx.lineTo(x - s, y);
  ctx.lineTo(x - s * 0.3, y - s * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export { roundRect };
