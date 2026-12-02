// Paints one whole frame in layers: the world, the beds and soil, the plants, gardener and cart
// sorted by depth, effects, the evening light, the interface and any open overlay.
import { seasonOf, weatherOn } from '../logic/calendar.js';
import { stageOf } from '../logic/crops.js';
import { TILE, tileCentre } from '../logic/garden.js';
import { inReach } from '../logic/gardener.js';
import { demandCrop } from '../logic/market.js';
import { GARDEN_W, H } from './canvas-kit.js';
import { drawWorld, drawCart } from './paint-world.js';
import { drawBedFrames, drawHover, drawSoil, drawThirst } from './paint-beds.js';
import { drawPlant, drawRipeGlint } from './paint-crops.js';
import { drawGardener } from './paint-gardener.js';
import { drawParticles } from './particles.js';
import { drawHud, drawTileTip, drawToasts } from './paint-hud.js';
import { drawDaylight, drawMarket, drawNight, drawTitle } from './paint-overlays.js';

function drawRain(ctx, t) {
  ctx.save();
  ctx.strokeStyle = 'rgba(200, 225, 255, 0.45)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 140; i += 1) {
    const x = (i * 131 + t * 90) % GARDEN_W;
    const y = (i * 71 + t * 620) % H;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5, y + 14);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(60, 80, 110, 0.12)';
  ctx.fillRect(0, 0, GARDEN_W, H);
  ctx.restore();
}

/** Where the can's spout is, for the water particles. */
export function spoutOf(g) {
  const side = g.faceX >= 0 ? 1 : -1;
  return { x: g.x + side * 40, y: g.y - 36 };
}

export function drawFrame(ctx, game, particles, t) {
  const buttons = [];
  drawWorld(ctx, seasonOf(game.day));
  drawBedFrames(ctx);
  drawSoil(ctx, game.garden);
  const hover = game.mode === 'play' ? game.hover : null;
  if (hover) drawHover(ctx, hover, inReach(game.gardener, tileCentre(hover)), t);

  const layers = [];
  for (const tile of game.garden.tiles) {
    if (tile.plant) layers.push({ y: tile.y + TILE - 8, draw: () => drawPlant(ctx, tile.plant, tile.x + TILE / 2, tile.y + TILE - 8, t) });
  }
  layers.push({ y: game.gardener.y, draw: () => drawGardener(ctx, game.gardener, game.tool, game, t) });
  layers.push({ y: 626, draw: () => drawCart(ctx, t, demandCrop(game.day, game.seed)) });
  layers.sort((a, b) => a.y - b.y);
  for (const layer of layers) layer.draw();

  for (const tile of game.garden.tiles) {
    if (tile.plant && stageOf(tile.plant) === 4) drawRipeGlint(ctx, tile.x + 10, tile.y + 8, t);
    drawThirst(ctx, tile, t);
  }
  drawParticles(ctx, particles);
  if (weatherOn(game.forecast, game.day) === 'rain' && game.mode !== 'night') drawRain(ctx, t);
  drawDaylight(ctx, game.minutes);
  drawToasts(ctx, game);
  drawHud(ctx, game);
  if (hover) drawTileTip(ctx, game, hover);
  if (game.mode === 'title') drawTitle(ctx, buttons);
  if (game.mode === 'market') drawMarket(ctx, game, buttons);
  if (game.mode === 'night') drawNight(ctx, game, buttons);
  return buttons;
}
