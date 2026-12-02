// The gardener: walks with WASD or the arrows, or walks to a clicked tile, and turns to face it.

export const REACH = 140;
export const WALK_SPEED = 230;
export const BOUNDS = { left: 30, right: 930, top: 140, bottom: 640 };

export function makeGardener() {
  return { x: 490, y: 150, faceX: 0, faceY: 1, walkPhase: 0, moving: false, target: null, pending: null, pour: 0, swing: 0 };
}

/** Moves the gardener one frame by keyboard direction, or toward a click target. */
export function stepGardener(g, move, dt) {
  let dx = move.x;
  let dy = move.y;
  if (dx !== 0 || dy !== 0) g.target = null;
  else if (g.target) {
    const tx = g.target.x - g.x;
    const ty = g.target.y - g.y;
    const dist = Math.hypot(tx, ty);
    if (dist < 6) g.target = null;
    else {
      dx = tx / dist;
      dy = ty / dist;
    }
  }
  const len = Math.hypot(dx, dy);
  g.moving = len > 0;
  if (g.moving) {
    dx /= len;
    dy /= len;
    g.x = Math.min(BOUNDS.right, Math.max(BOUNDS.left, g.x + dx * WALK_SPEED * dt));
    g.y = Math.min(BOUNDS.bottom, Math.max(BOUNDS.top, g.y + dy * WALK_SPEED * dt));
    g.faceX = dx;
    g.faceY = dy;
    g.walkPhase += dt * 11;
  }
  g.pour = Math.max(0, g.pour - dt);
  g.swing = Math.max(0, g.swing - dt);
  return g.moving;
}

export function inReach(g, point) {
  return Math.hypot(point.x - g.x, point.y - (g.y - 10)) <= REACH;
}

export function face(g, point) {
  const dx = point.x - g.x;
  const dy = point.y - g.y;
  const len = Math.hypot(dx, dy) || 1;
  g.faceX = dx / len;
  g.faceY = dy / len;
}
