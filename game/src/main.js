// Starts Thimblebrook: sets up the canvas, runs the frame loop (input, garden update, effects,
// sounds, painting), and renders a still scene instead when the page is opened with ?shot=<name>.
import { makeGame, updateGame } from './logic/game.js';
import { W, H } from './render/canvas-kit.js';
import { drawFrame, spoutOf } from './render/draw-frame.js';
import { burst, makeParticles, stepParticles } from './render/particles.js';
import { makeInput, moveVector, endFrame } from './input.js';
import { handleInput } from './controls.js';
import { makeAudio } from './audio.js';
import { buildScene } from './scenes.js';

const canvas = document.getElementById('garden');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

function fit() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fit);
fit();

if (shot) {
  const particles = makeParticles();
  const game = buildScene(shot, particles);
  drawFrame(ctx, game, particles, 1.3);
  document.body.dataset.ready = '1';
} else {
  const game = makeGame(Number(params.get('seed')) || 7);
  const particles = makeParticles();
  const input = makeInput(canvas);
  const audio = makeAudio();
  window.addEventListener('pointerdown', audio.wake);
  window.addEventListener('keydown', audio.wake);
  let buttons = [];
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    handleInput(game, input, buttons);
    updateGame(game, dt, moveVector(input));
    for (const effect of game.effects) burst(particles, effect, effect.kind === 'water' ? spoutOf(game.gardener) : null);
    game.effects.length = 0;
    for (const name of game.sounds) audio.play(name);
    game.sounds.length = 0;
    stepParticles(particles, dt);
    buttons = drawFrame(ctx, game, particles, now / 1000);
    endFrame(input);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  document.body.dataset.ready = '1';
}
