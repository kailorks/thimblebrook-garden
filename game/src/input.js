// Keyboard and mouse, mapped to the 1280x720 canvas whatever its size on screen.
import { W, H } from './render/canvas-kit.js';

export function makeInput(canvas) {
  const held = new Set();
  const input = { held, presses: [], mouse: { x: -1, y: -1 }, clicks: [], wheel: 0 };
  const toCanvas = (event) => {
    const rect = canvas.getBoundingClientRect();
    return { x: ((event.clientX - rect.left) / rect.width) * W, y: ((event.clientY - rect.top) / rect.height) * H };
  };
  window.addEventListener('keydown', (event) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(event.code)) event.preventDefault();
    if (!held.has(event.code)) input.presses.push(event.code);
    held.add(event.code);
  });
  window.addEventListener('keyup', (event) => held.delete(event.code));
  window.addEventListener('blur', () => held.clear());
  canvas.addEventListener('mousemove', (event) => Object.assign(input.mouse, toCanvas(event)));
  canvas.addEventListener('mouseleave', () => Object.assign(input.mouse, { x: -1, y: -1 }));
  canvas.addEventListener('mousedown', (event) => {
    event.preventDefault();
    input.clicks.push(toCanvas(event));
  });
  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    input.wheel += Math.sign(event.deltaY);
  }, { passive: false });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  return input;
}

/** The walking direction from the held keys. */
export function moveVector(input) {
  const h = input.held;
  return {
    x: (h.has('KeyD') || h.has('ArrowRight') ? 1 : 0) - (h.has('KeyA') || h.has('ArrowLeft') ? 1 : 0),
    y: (h.has('KeyS') || h.has('ArrowDown') ? 1 : 0) - (h.has('KeyW') || h.has('ArrowUp') ? 1 : 0),
  };
}

export function endFrame(input) {
  input.presses.length = 0;
  input.clicks.length = 0;
  input.wheel = 0;
}
