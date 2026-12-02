// Small pictures used by the interface: each crop's produce, seed packets, weather, tools, coins.
import { CROPS } from '../logic/crops.js';
import { circle, ellipse, roundRect, text, INK, WATER, UI_FONT } from './canvas-kit.js';

function leaf(ctx, x, y, len, width, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -width, len, 0);
  ctx.quadraticCurveTo(len * 0.5, width, 0, 0);
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.restore();
}

export { leaf };

/** One piece of a crop's produce, centred on (x, y), about s pixels across. */
export function drawProduce(ctx, id, x, y, s) {
  const u = s / 32;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(u, u);
  switch (id) {
    case 'radish':
      leaf(ctx, 0, -6, 14, 5, -2.1, '#4f9a37');
      leaf(ctx, 0, -6, 14, 5, -1.0, '#62b046');
      ellipse(ctx, 0, 4, 10, 10, '#e0476b');
      ellipse(ctx, -3, 1, 3.5, 4, 'rgba(255,255,255,0.35)');
      ctx.beginPath();
      ctx.moveTo(-3, 12);
      ctx.lineTo(0, 18);
      ctx.lineTo(3, 12);
      ctx.fillStyle = '#f4e6e8';
      ctx.fill();
      break;
    case 'lettuce':
      circle(ctx, 0, 2, 13, '#6fb44a');
      circle(ctx, 0, 1, 10, '#93cf63');
      circle(ctx, 0, 0, 6.5, '#b9e48a');
      circle(ctx, -1, -1, 3, '#d8f2b0');
      break;
    case 'pea':
      ctx.rotate(-0.5);
      ellipse(ctx, 0, 0, 15, 6.5, '#5fae3f');
      for (const px of [-7, 0, 7]) circle(ctx, px, -0.5, 3.6, '#8fd667');
      ellipse(ctx, -15, -2, 3, 1.6, '#3f7f2a');
      break;
    case 'strawberry':
      ctx.beginPath();
      ctx.moveTo(-11, -4);
      ctx.quadraticCurveTo(-12, 8, 0, 15);
      ctx.quadraticCurveTo(12, 8, 11, -4);
      ctx.quadraticCurveTo(0, -9, -11, -4);
      ctx.fillStyle = '#e8323c';
      ctx.fill();
      for (const [sx, sy] of [[-5, 0], [0, 2], [5, 0], [-3, 6], [3, 6], [0, 10], [-7, 4], [7, 4]]) ellipse(ctx, sx, sy, 0.9, 1.4, '#ffe27a');
      for (let i = 0; i < 5; i += 1) leaf(ctx, 0, -6, 8, 2.6, -Math.PI + (i * Math.PI) / 4, '#3f9a35');
      break;
    case 'carrot':
      ctx.beginPath();
      ctx.moveTo(-7, -6);
      ctx.quadraticCurveTo(-3, 10, 1, 17);
      ctx.quadraticCurveTo(5, 8, 8, -6);
      ctx.closePath();
      ctx.fillStyle = '#f08a24';
      ctx.fill();
      ctx.strokeStyle = '#c86a14';
      ctx.lineWidth = 1.2;
      for (const ly of [0, 5, 10]) {
        ctx.beginPath();
        ctx.moveTo(-3, ly);
        ctx.lineTo(2, ly + 1);
        ctx.stroke();
      }
      for (const a of [-2.3, -1.6, -0.9]) leaf(ctx, 0, -6, 12, 2.4, a, '#4f9a37');
      break;
    case 'tomato':
      circle(ctx, 0, 2, 12, '#e5452f');
      ellipse(ctx, -4, -2, 4, 3, 'rgba(255,255,255,0.3)');
      for (let i = 0; i < 5; i += 1) leaf(ctx, 0, -9, 7, 2.4, (i * Math.PI * 2) / 5, '#3f8a2e');
      break;
    case 'sunflower':
      for (let i = 0; i < 12; i += 1) leaf(ctx, 0, 0, 15, 4.4, (i * Math.PI) / 6, i % 2 ? '#f6c628' : '#f2b01e');
      circle(ctx, 0, 0, 7.5, '#6b3e1e');
      circle(ctx, -1.5, -1.5, 3, '#8a5530');
      break;
    case 'beet':
      leaf(ctx, 0, -6, 14, 5, -2.0, '#5a9b3a');
      leaf(ctx, 0, -6, 14, 5, -1.1, '#4c8a31');
      ctx.strokeStyle = '#b5234f';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(-7, -17);
      ctx.moveTo(0, -6);
      ctx.lineTo(5, -18);
      ctx.stroke();
      circle(ctx, 0, 4, 10.5, '#a3204f');
      ellipse(ctx, -3.5, 1, 3, 4, 'rgba(255,255,255,0.22)');
      ctx.beginPath();
      ctx.moveTo(-2, 13);
      ctx.lineTo(0, 19);
      ctx.lineTo(2, 13);
      ctx.fillStyle = '#7d1840';
      ctx.fill();
      break;
    case 'pumpkin':
      ellipse(ctx, 0, 3, 15, 12, '#d9661a');
      ellipse(ctx, -6, 3, 7, 11.5, '#ef7d1a');
      ellipse(ctx, 6, 3, 7, 11.5, '#ef7d1a');
      ellipse(ctx, 0, 3, 6, 12, '#f59a3a');
      roundRect(ctx, -2, -13, 4, 7, 1.5);
      ctx.fillStyle = '#5c7a2b';
      ctx.fill();
      break;
    default:
      circle(ctx, 0, 0, 10, CROPS[id]?.colour ?? '#999');
  }
  ctx.restore();
}

/** A paper seed packet with the crop's produce printed on its face. */
export function drawSeedPacket(ctx, id, x, y, w, h) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 4);
  ctx.fillStyle = '#fff8e6';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#b08a5a';
  ctx.stroke();
  ctx.fillStyle = CROPS[id].colour;
  ctx.globalAlpha = 0.25;
  ctx.fillRect(x + 3, y + h * 0.62, w - 6, h * 0.34);
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.moveTo(x, y + 6);
  for (let i = 0; i <= 6; i += 1) ctx.lineTo(x + (w * i) / 6, y + (i % 2 ? 1 : 5));
  ctx.lineTo(x + w, y + 6);
  ctx.strokeStyle = '#b08a5a';
  ctx.stroke();
  drawProduce(ctx, id, x + w / 2, y + h * 0.46, Math.min(w, h) * 0.62);
  ctx.restore();
}

export function drawWeather(ctx, kind, x, y, s) {
  const u = s / 32;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(u, u);
  const sun = (r, colour) => {
    ctx.strokeStyle = colour;
    ctx.lineWidth = 2.6;
    for (let i = 0; i < 8; i += 1) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r + 3), Math.sin(a) * (r + 3));
      ctx.lineTo(Math.cos(a) * (r + 8), Math.sin(a) * (r + 8));
      ctx.stroke();
    }
    circle(ctx, 0, 0, r, colour);
  };
  const cloud = (cx, cy, fill) => {
    circle(ctx, cx - 7, cy + 2, 7, fill);
    circle(ctx, cx + 1, cy - 3, 9, fill);
    circle(ctx, cx + 9, cy + 2, 7, fill);
    ellipse(ctx, cx + 1, cy + 5, 15, 5, fill);
  };
  if (kind === 'sun') sun(8, '#f2b31e');
  if (kind === 'heat') {
    sun(9, '#f07a1e');
    circle(ctx, 0, 0, 5, '#ffcf4a');
  }
  if (kind === 'cloud') {
    ctx.translate(-4, -4);
    sun(6, '#f2b31e');
    ctx.translate(4, 4);
    cloud(3, 4, '#e9eef3');
  }
  if (kind === 'rain') {
    cloud(0, -3, '#c9d3de');
    ctx.strokeStyle = WATER;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(dx, 8);
      ctx.lineTo(dx - 3, 15);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawCoin(ctx, x, y, r) {
  circle(ctx, x, y + 1, r, '#b9821b');
  circle(ctx, x, y, r, '#f3c642');
  circle(ctx, x, y, r * 0.68, '#e3ac25');
  text(ctx, '✿', x, y + r * 0.42, { size: r * 1.15, colour: '#fff1b8', align: 'center' });
}

export function drawDrop(ctx, x, y, s, fill = WATER) {
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.bezierCurveTo(x + s * 0.9, y - s * 0.1, x + s * 0.7, y + s * 0.8, x, y + s * 0.8);
  ctx.bezierCurveTo(x - s * 0.7, y + s * 0.8, x - s * 0.9, y - s * 0.1, x, y - s);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** The watering can, drawn side on; tilt pours it. */
export function drawCan(ctx, x, y, s, tilt = 0, copper = false) {
  const u = s / 32;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(u, u);
  const body = copper ? '#cf7a3c' : '#4fa3a5';
  const dark = copper ? '#9c5526' : '#357c7e';
  ctx.strokeStyle = dark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-1, -10, 8, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8, 2);
  ctx.lineTo(19, -9);
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ellipse(ctx, 20, -10, 3.4, 2.4, dark, -0.8);
  roundRect(ctx, -11, -8, 20, 18, 4);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(-8, -5, 4, 12);
  ctx.fillStyle = dark;
  ctx.fillRect(-11, 6, 20, 3);
  ctx.restore();
}

export function drawToolIcon(ctx, id, x, y, s, game) {
  const u = s / 32;
  if (id === 'can') {
    drawCan(ctx, x, y + 2, s, 0, game?.inv.can.rose);
    return;
  }
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(u, u);
  ctx.lineCap = 'round';
  if (id === 'hoe') {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(-10, 14);
    ctx.lineTo(9, -11);
    ctx.stroke();
    ctx.fillStyle = '#9aa3a8';
    ctx.beginPath();
    ctx.moveTo(5, -15);
    ctx.lineTo(15, -7);
    ctx.lineTo(12, -3);
    ctx.lineTo(3, -10);
    ctx.fill();
  }
  if (id === 'seeds') {
    ellipse(ctx, 0, 4, 12, 11, '#c99b5e');
    ellipse(ctx, 0, -6, 7, 3, '#a87a42');
    ctx.strokeStyle = '#7a5230';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, -4);
    ctx.lineTo(6, -4);
    ctx.stroke();
    for (const [sx, sy] of [[-4, 4], [2, 7], [5, 1], [-1, 0]]) ellipse(ctx, sx, sy, 1.8, 1.2, '#5a3b1c');
  }
  if (id === 'compost') {
    roundRect(ctx, -11, -10, 22, 24, 4);
    ctx.fillStyle = '#8f6a3e';
    ctx.fill();
    ellipse(ctx, 0, -10, 11, 4, '#4a3320');
    leaf(ctx, -2, -11, 9, 3, -0.8, '#6aa845');
    leaf(ctx, 2, -11, 8, 3, -2.4, '#88c25a');
    text(ctx, '+', 0, 8, { size: 14, colour: '#f8eed6', align: 'center' });
  }
  if (id === 'basket') {
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, -2, 11, Math.PI, 0);
    ctx.stroke();
    circle(ctx, -5, -2, 5, '#e5452f');
    circle(ctx, 4, -3, 5, '#f08a24');
    ctx.beginPath();
    ctx.moveTo(-14, -1);
    ctx.lineTo(14, -1);
    ctx.lineTo(10, 13);
    ctx.lineTo(-10, 13);
    ctx.closePath();
    ctx.fillStyle = '#c4904f';
    ctx.fill();
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 1.2;
    for (const ly of [4, 9]) {
      ctx.beginPath();
      ctx.moveTo(-12, ly);
      ctx.lineTo(12, ly);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawStars(ctx, x, y, count, size = 10) {
  for (let i = 0; i < count; i += 1) text(ctx, '★', x + i * size * 0.9, y, { size, colour: '#e8a91e', font: UI_FONT, glow: 'rgba(255,255,255,0.7)' });
}

export { INK };
