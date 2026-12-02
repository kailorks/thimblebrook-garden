// Small drawing helpers shared by every painter: the palette, fonts, rounded panels and text.

export const W = 1280;
export const H = 720;
export const GARDEN_W = 960;

export const INK = '#3b2a1a';
export const PAPER = '#f8eed6';
export const PAPER_DARK = '#ead8ad';
export const WOOD = '#7a5230';
export const LEAF = '#5f9e3f';
export const GOLD = '#e8b730';
export const WATER = '#3d9be0';
export const WARN = '#c9502f';

export const UI_FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';
export const TITLE_FONT = 'Georgia, "Palatino Linotype", "Times New Roman", serif';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A parchment card with a wooden edge and a soft drop shadow. */
export function panel(ctx, x, y, w, h, { fill = PAPER, edge = WOOD, radius = 12, shadow = true } = {}) {
  ctx.save();
  if (shadow) {
    ctx.fillStyle = 'rgba(40, 28, 12, 0.28)';
    roundRect(ctx, x + 3, y + 5, w, h, radius);
    ctx.fill();
  }
  roundRect(ctx, x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = edge;
  ctx.stroke();
  roundRect(ctx, x + 5, y + 5, w - 10, h - 10, Math.max(2, radius - 5));
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(122, 82, 48, 0.25)';
  ctx.stroke();
  ctx.restore();
}

export function text(ctx, str, x, y, { size = 16, weight = 'bold', colour = INK, align = 'left', font = UI_FONT, base = 'alphabetic', glow = null } = {}) {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = base;
  if (glow) {
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = glow;
    ctx.strokeText(str, x, y);
  }
  ctx.fillStyle = colour;
  ctx.fillText(str, x, y);
}

export function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function circle(ctx, x, y, r, fill) {
  ellipse(ctx, x, y, r, r, fill);
}

/** A progress bar with a rounded track. */
export function bar(ctx, x, y, w, h, share, fill, track = 'rgba(59, 42, 26, 0.18)') {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = track;
  ctx.fill();
  const filled = Math.max(0, Math.min(1, share)) * w;
  if (filled > 0) {
    roundRect(ctx, x, y, Math.max(h, filled), h, h / 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }
}
