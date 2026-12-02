// Short-lived bits that make actions answer at once: water drops, dirt clods, seeds, harvest
// sparkles and a picked crop hopping into the basket.
import { makeRng } from '../logic/rng.js';
import { circle, ellipse } from './canvas-kit.js';
import { drawDrop, drawProduce } from './icons.js';

const rng = makeRng(99);

export function makeParticles() {
  return [];
}

/** Turns a game effect (water, dirt, seed, sparkle, splash) into particles. */
export function burst(list, effect, from) {
  const { kind, x, y } = effect;
  const add = (p) => list.push({ age: 0, life: 0.8, gravity: 600, ...p });
  if (kind === 'water') {
    const sx = from ? from.x : x;
    const sy = from ? from.y : y - 40;
    for (let i = 0; i < 18; i += 1) {
      add({ kind: 'drop', x: sx + rng.range(-4, 4), y: sy, vx: (x - sx) * 1.8 + rng.range(-40, 40), vy: rng.range(-60, 10), life: rng.range(0.35, 0.6), size: rng.range(2.5, 4) });
    }
    for (let i = 0; i < 6; i += 1) add({ kind: 'ring', x: x + rng.range(-14, 14), y: y + rng.range(-10, 12), vx: 0, vy: 0, gravity: 0, life: 0.7, size: 2 });
  }
  if (kind === 'splash') {
    for (let i = 0; i < 16; i += 1) add({ kind: 'drop', x, y, vx: rng.range(-90, 90), vy: rng.range(-220, -80), life: 0.6, size: 3 });
  }
  if (kind === 'dirt') {
    for (let i = 0; i < 12; i += 1) add({ kind: 'clod', x, y: y + 6, vx: rng.range(-110, 110), vy: rng.range(-220, -90), life: 0.55, size: rng.range(2, 4.5) });
  }
  if (kind === 'seed') {
    for (let i = 0; i < 6; i += 1) add({ kind: 'seed', x: x + rng.range(-6, 6), y: y - 26, vx: rng.range(-30, 30), vy: rng.range(-40, 20), life: 0.5, size: 2 });
  }
  if (kind === 'sparkle') {
    for (let i = 0; i < 12; i += 1) add({ kind: 'star', x, y: y - 8, vx: rng.range(-120, 120), vy: rng.range(-200, -60), gravity: 260, life: 0.8, size: rng.range(2, 4) });
    add({ kind: 'crop', crop: effect.crop, x, y: y - 10, vx: 0, vy: -220, gravity: 380, life: 0.9, size: 26 });
  }
}

export function stepParticles(list, dt) {
  for (const p of list) {
    p.age += dt;
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  for (let i = list.length - 1; i >= 0; i -= 1) if (list[i].age >= list[i].life) list.splice(i, 1);
}

export function drawParticles(ctx, list) {
  for (const p of list) {
    const fade = 1 - p.age / p.life;
    ctx.save();
    ctx.globalAlpha = Math.max(0, fade);
    if (p.kind === 'drop') drawDrop(ctx, p.x, p.y, p.size, '#5fb4ee');
    if (p.kind === 'ring') {
      ctx.strokeStyle = 'rgba(200, 230, 255, 0.9)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 3 + p.age * 18, 1.5 + p.age * 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (p.kind === 'clod') circle(ctx, p.x, p.y, p.size, '#6d4a2c');
    if (p.kind === 'seed') ellipse(ctx, p.x, p.y, p.size, p.size * 0.6, '#e8d6a0');
    if (p.kind === 'star') circle(ctx, p.x, p.y, p.size, '#fff3a0');
    if (p.kind === 'crop') drawProduce(ctx, p.crop, p.x, p.y, p.size);
    ctx.restore();
  }
}
