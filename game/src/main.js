// Sunpatch Garden — main.js
// Boots the game: sizes the canvas, wires input, runs the loop.
// With ?shot=<name> it stages a deterministic screenshot scene instead
// of opening day 1, and freezes the frame so the shot is stable.

import { VIEW } from './config.js';
import { createGame, tickFx } from './state.js';
import { attachInput } from './input.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? 1) || 1;

const game = createGame(seed);
game.mouse = { x: VIEW.width / 2, y: VIEW.height / 2, inside: false, bed: -1 };

let shotMode = false;
if (shotName) {
  shotMode = true;
  stageShot(shotName, game);
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(VIEW.width * dpr);
  canvas.height = Math.round(VIEW.height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener('resize', resize);
resize();
attachInput(canvas, game);

let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  // In shot mode the staged frame never advances: the screenshot is the
  // exact garden the rules produced, not a frame mid-animation.
  if (!shotMode) tickFx(game, dt);
  drawGame(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
