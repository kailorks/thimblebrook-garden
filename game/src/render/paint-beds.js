// The raised beds: wooden frames, soil that darkens as it gets wetter and furrows once tilled,
// compost specks for rich soil, a thirsty marker on dry plants, and the hovered-tile highlight.
import { BEDS, BED_COLS, BED_ROWS, DAMP, TILE } from '../logic/garden.js';
import { cellNoise } from '../logic/rng.js';
import { circle, ellipse, roundRect } from './canvas-kit.js';
import { drawDrop } from './icons.js';

function mix(a, b, share) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * share)).join(',')})`;
}

export function drawBedFrames(ctx) {
  for (const bed of BEDS) {
    const w = BED_COLS * TILE;
    const h = BED_ROWS * TILE;
    ctx.fillStyle = 'rgba(40, 30, 10, 0.28)';
    roundRect(ctx, bed.x - 6, bed.y - 2, w + 18, h + 18, 8);
    ctx.fill();
    roundRect(ctx, bed.x - 10, bed.y - 10, w + 20, h + 26, 7);
    ctx.fillStyle = '#7a4c26';
    ctx.fill();
    roundRect(ctx, bed.x - 10, bed.y - 10, w + 20, h + 20, 7);
    ctx.fillStyle = '#b07a42';
    ctx.fill();
    ctx.strokeStyle = '#8a5a2b';
    ctx.lineWidth = 1.2;
    for (let px = bed.x + 30; px < bed.x + w; px += 64) {
      ctx.beginPath();
      ctx.moveTo(px, bed.y - 10);
      ctx.lineTo(px, bed.y - 1);
      ctx.moveTo(px - 20, bed.y + h + 1);
      ctx.lineTo(px - 20, bed.y + h + 10);
      ctx.stroke();
    }
    for (const [cx, cy] of [[bed.x - 5, bed.y - 5], [bed.x + w + 5, bed.y - 5], [bed.x - 5, bed.y + h + 5], [bed.x + w + 5, bed.y + h + 5]]) {
      circle(ctx, cx, cy, 2, '#6e4220');
    }
  }
}

/** Every soil tile: its tilled furrows, its wetness and its richness. */
export function drawSoil(ctx, garden) {
  for (const tile of garden.tiles) {
    const { x, y } = tile;
    const wet = tile.moisture / 100;
    let base;
    if (!tile.tilled) base = mix('#a48056', '#6d4a2c', wet * 0.8);
    else base = mix('#94643c', '#4e3220', Math.min(1, wet * 1.05));
    ctx.fillStyle = base;
    ctx.fillRect(x, y, TILE, TILE);
    if (tile.tilled) {
      ctx.strokeStyle = tile.moisture >= DAMP ? 'rgba(25, 14, 6, 0.45)' : 'rgba(70, 44, 22, 0.55)';
      ctx.lineWidth = 3;
      for (const fy of [11, 24, 37]) {
        ctx.beginPath();
        ctx.moveTo(x + 4, y + fy);
        ctx.quadraticCurveTo(x + TILE / 2, y + fy + 2, x + TILE - 4, y + fy);
        ctx.stroke();
      }
      ctx.strokeStyle = tile.moisture >= DAMP ? 'rgba(120, 170, 220, 0.25)' : 'rgba(210, 170, 120, 0.35)';
      ctx.lineWidth = 1.2;
      for (const fy of [8, 21, 34]) {
        ctx.beginPath();
        ctx.moveTo(x + 6, y + fy);
        ctx.lineTo(x + TILE - 6, y + fy);
        ctx.stroke();
      }
    } else {
      for (let i = 0; i < 4; i += 1) {
        const px = x + 6 + cellNoise(tile.id, i, 31) * (TILE - 12);
        const py = y + 6 + cellNoise(tile.id, i, 32) * (TILE - 12);
        ellipse(ctx, px, py, 2.2, 1.6, '#c4a57a');
      }
      ctx.strokeStyle = '#7da34a';
      ctx.lineWidth = 1.4;
      const gx = x + 10 + cellNoise(tile.id, 1, 33) * 28;
      const gy = y + 14 + cellNoise(tile.id, 2, 34) * 26;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx - 3, gy - 6);
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + 3, gy - 7);
      ctx.stroke();
    }
    if (tile.moisture >= 45) {
      ctx.fillStyle = `rgba(150, 200, 240, ${0.1 + wet * 0.12})`;
      ellipse(ctx, x + 14 + cellNoise(tile.id, 3, 35) * 18, y + 14 + cellNoise(tile.id, 4, 36) * 18, 7, 3, ctx.fillStyle);
    }
    for (let i = 0; i < tile.fertility * 3; i += 1) {
      ellipse(ctx, x + 5 + cellNoise(tile.id, i, 41) * (TILE - 10), y + 5 + cellNoise(tile.id, i, 42) * (TILE - 10), 1.6, 1.2, '#2a1c0e');
    }
    ctx.strokeStyle = 'rgba(40, 24, 10, 0.25)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);
  }
}

/** A small orange drop over a plant whose soil has dried out. */
export function drawThirst(ctx, tile, t) {
  if (!tile.plant || tile.plant.wilted || tile.moisture >= DAMP) return;
  const bob = Math.sin(t * 4 + tile.id) * 2;
  circle(ctx, tile.x + TILE - 9, tile.y + 9 + bob, 8, 'rgba(255, 248, 230, 0.92)');
  drawDrop(ctx, tile.x + TILE - 9, tile.y + 9 + bob, 5.5, '#e0802a');
}

export function drawHover(ctx, tile, usable, t) {
  const pulse = 0.6 + 0.4 * Math.sin(t * 6);
  ctx.save();
  ctx.lineWidth = 3;
  ctx.strokeStyle = usable ? `rgba(255, 246, 190, ${pulse})` : `rgba(230, 110, 80, ${pulse})`;
  roundRect(ctx, tile.x + 2, tile.y + 2, TILE - 4, TILE - 4, 6);
  ctx.stroke();
  ctx.restore();
}
