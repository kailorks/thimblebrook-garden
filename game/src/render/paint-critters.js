// Garden life that answers the season: butterflies and bees drifting over flowering and ripe
// plants by day, fireflies at dusk. Purely visual; positions follow the clock.
import { stageOf } from '../logic/crops.js';
import { TILE } from '../logic/garden.js';
import { circle, ellipse } from './canvas-kit.js';

const WINGS = ['#f6b3c8', '#ffd84a', '#a8d8f0', '#ffffff'];

function butterfly(ctx, x, y, flap, colour) {
  const open = 0.35 + 0.65 * Math.abs(Math.sin(flap));
  ellipse(ctx, x - 4 * open, y - 2, 4.5 * open, 3.6, colour, -0.4);
  ellipse(ctx, x + 4 * open, y - 2, 4.5 * open, 3.6, colour, 0.4);
  ellipse(ctx, x - 3 * open, y + 2, 3 * open, 2.4, colour, 0.4);
  ellipse(ctx, x + 3 * open, y + 2, 3 * open, 2.4, colour, -0.4);
  ellipse(ctx, x, y, 1, 4, '#3b2a1a');
}

function bee(ctx, x, y, flap) {
  ellipse(ctx, x - 1, y - 4, 3, 2 + Math.abs(Math.sin(flap)) * 1.5, 'rgba(255, 255, 255, 0.8)');
  ellipse(ctx, x + 2, y - 4, 3, 2 + Math.abs(Math.cos(flap)) * 1.5, 'rgba(255, 255, 255, 0.8)');
  ellipse(ctx, x, y, 5, 3.4, '#f2b01e');
  ctx.fillStyle = '#3b2a1a';
  ctx.fillRect(x - 1.5, y - 3.2, 1.6, 6.4);
  ctx.fillRect(x + 1.8, y - 3, 1.4, 6);
}

/** Butterflies and bees over the plants that are budding or ripe; fireflies after dusk. */
export function drawCritters(ctx, garden, minutes, t) {
  const blooming = garden.tiles.filter((tile) => tile.plant && stageOf(tile.plant) >= 3);
  const night = minutes >= 20 * 60;
  ctx.save();
  if (night) {
    for (let i = 0; i < 14; i += 1) {
      const x = 80 + ((i * 173 + t * 14) % 800);
      const y = 170 + ((i * 97) % 420) + Math.sin(t * 1.3 + i) * 10;
      const glow = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i * 1.7));
      circle(ctx, x, y, 6, `rgba(255, 240, 120, ${glow * 0.25})`);
      circle(ctx, x, y, 2, `rgba(255, 250, 180, ${glow})`);
    }
  } else {
    const count = Math.min(7, Math.ceil(blooming.length / 6));
    for (let i = 0; i < count; i += 1) {
      const home = blooming[(i * 7) % blooming.length];
      const x = home.x + TILE / 2 + Math.sin(t * 0.9 + i * 2.1) * 26;
      const y = home.y + 4 + Math.cos(t * 1.3 + i) * 12;
      if (i % 3 === 2) bee(ctx, x, y, t * 30 + i);
      else butterfly(ctx, x, y, t * 9 + i, WINGS[i % WINGS.length]);
    }
  }
  ctx.restore();
}
