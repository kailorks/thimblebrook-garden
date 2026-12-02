// The gardener in a straw sun hat and green overalls, walking, and holding the tool in use:
// the watering can tips and pours, the hoe swings.
import { circle, ellipse, roundRect } from './canvas-kit.js';
import { drawCan, drawToolIcon } from './icons.js';

export function drawGardener(ctx, g, tool, game, t) {
  const step = g.moving ? Math.sin(g.walkPhase) : 0;
  const bob = g.moving ? Math.abs(Math.cos(g.walkPhase)) * 2 : Math.sin(t * 2) * 0.6;
  const side = g.faceX >= 0 ? 1 : -1;
  const back = g.faceY < -0.6;
  const x = g.x;
  const y = g.y;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.55, 1.55);
  ctx.translate(-x, -y);
  ellipse(ctx, x, y + 2, 17, 6, 'rgba(30, 20, 8, 0.3)');
  // Legs and boots.
  ctx.fillStyle = '#3e5a7a';
  ctx.fillRect(x - 8, y - 16 + step * 2, 6, 14);
  ctx.fillRect(x + 2, y - 16 - step * 2, 6, 14);
  ellipse(ctx, x - 5, y - 1 + step * 2, 5, 3, '#5a3b1c');
  ellipse(ctx, x + 5, y - 1 - step * 2, 5, 3, '#5a3b1c');
  const by = y - 18 - bob;
  // The tool held behind the body when the gardener faces away.
  if (back) drawHeld(ctx, g, tool, game, x, by, side);
  // Body: shirt and overalls.
  roundRect(ctx, x - 12, by - 22, 24, 26, 8);
  ctx.fillStyle = '#f2d9a8';
  ctx.fill();
  roundRect(ctx, x - 11, by - 12, 22, 17, 6);
  ctx.fillStyle = '#4f8a5a';
  ctx.fill();
  ctx.fillStyle = '#3f7049';
  ctx.fillRect(x - 8, by - 22, 4, 12);
  ctx.fillRect(x + 4, by - 22, 4, 12);
  if (!back) {
    roundRect(ctx, x - 5, by - 8, 10, 7, 2);
    ctx.fillStyle = '#3f7049';
    ctx.fill();
  }
  // Head and hat.
  circle(ctx, x, by - 30, 10, '#f0c49a');
  if (!back) {
    circle(ctx, x - 3.5 + side * 1.5, by - 30, 1.4, '#3b2a1a');
    circle(ctx, x + 3.5 + side * 1.5, by - 30, 1.4, '#3b2a1a');
    ellipse(ctx, x - 6 + side, by - 26, 2.4, 1.4, 'rgba(230, 120, 110, 0.5)');
    ellipse(ctx, x + 6 + side, by - 26, 2.4, 1.4, 'rgba(230, 120, 110, 0.5)');
  } else {
    ellipse(ctx, x, by - 28, 9, 6, '#8a4a24');
  }
  ellipse(ctx, x, by - 36, 21, 8, '#e9c867');
  ellipse(ctx, x, by - 37, 21, 8, '#f3d77e');
  ellipse(ctx, x, by - 41, 11, 7, '#e9c867');
  ctx.fillStyle = '#d0573a';
  ctx.fillRect(x - 11, by - 40, 22, 3);
  circle(ctx, x + 9, by - 40, 3, '#f6b3c8');
  if (!back) drawHeld(ctx, g, tool, game, x, by, side);
  ctx.restore();
}

/** The arc of water falling from the can's rose while it pours (in the can's own frame). */
function drawStream(ctx, tilt, pour) {
  const u = 30 / 32;
  const tipX = 6 + (20 * Math.cos(tilt) + 10 * Math.sin(tilt)) * u;
  const tipY = (20 * Math.sin(tilt) - 10 * Math.cos(tilt)) * u;
  ctx.save();
  ctx.lineCap = 'round';
  for (const [spread, width, alpha] of [[0, 3.2, 0.85], [-4, 1.6, 0.6], [4, 1.6, 0.6]]) {
    ctx.strokeStyle = `rgba(120, 190, 245, ${alpha})`;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.quadraticCurveTo(tipX + 10 + spread, tipY + 2, tipX + 12 + spread * 2, tipY + 26);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(220, 240, 255, 0.9)';
  for (let i = 0; i < 5; i += 1) {
    const k = (i / 5 + pour * 2) % 1;
    ctx.beginPath();
    ctx.arc(tipX + 4 + k * 9, tipY + 2 + k * k * 24, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHeld(ctx, g, tool, game, x, by, side) {
  const hx = x + side * 16;
  const hy = by - 6;
  // Arm reaching to the tool.
  ctx.strokeStyle = '#f0c49a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + side * 9, by - 16);
  ctx.lineTo(hx, hy);
  ctx.stroke();
  if (tool === 'can') {
    const tilt = g.pour > 0 ? side * (0.55 + 0.15 * Math.sin(g.pour * 20)) : 0;
    ctx.save();
    ctx.translate(hx, hy + 4);
    ctx.scale(side, 1);
    drawCan(ctx, 6, 0, 30, Math.abs(tilt), game.inv.can.rose);
    if (g.pour > 0) drawStream(ctx, Math.abs(tilt), g.pour);
    ctx.restore();
  } else {
    const swing = g.swing > 0 ? Math.sin((g.swing / 0.35) * Math.PI) * 0.9 : 0;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(side * swing);
    drawToolIcon(ctx, tool, side * 8, -4, 26, game);
    ctx.restore();
  }
  circle(ctx, hx, hy, 3.6, '#f0c49a');
}
