// Sunpatch Garden — input.js
// Mouse and keyboard: which bed the pointer is over, which tool is in
// hand, and what a click does. All game effects go through state.js,
// so input never grows a crop itself.

import { CROPS, GARDEN, SIDEBAR, TOOL, VIEW } from './config.js';
import { bedAt, endDay, harvestBed, isRipe, plantBed, resetGame, waterBed } from './state.js';

function toGameCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW.width,
    y: ((clientY - rect.top) / rect.height) * VIEW.height,
  };
}

function seedCardAt(px, py) {
  // Seed cards start under the can card: can 92 + gap 104 + heading 14.
  const top = SIDEBAR.y + 104 + 14;
  const h = 62;
  const gap = 8;
  for (let i = 0; i < CROPS.length; i += 1) {
    const y = top + i * (h + gap);
    if (px >= SIDEBAR.x && px <= SIDEBAR.x + SIDEBAR.width && py >= y && py <= y + h) return i;
  }
  return -1;
}

function canCardAt(px, py) {
  return px >= SIDEBAR.x && px <= SIDEBAR.x + SIDEBAR.width && py >= SIDEBAR.y && py <= SIDEBAR.y + 92;
}

function endDayButtonAt(px, py) {
  return px >= SIDEBAR.x && px <= SIDEBAR.x + SIDEBAR.width && py >= 668 && py <= 720;
}

export function selectSeed(game, cropId) {
  game.selectedCrop = cropId;
  game.tool = TOOL.SEED;
}

export function selectCan(game) {
  game.tool = TOOL.CAN;
}

/** Attach mouse + keyboard handlers to the canvas. Returns a detach fn. */
export function attachInput(canvas, game) {
  function onMove(event) {
    const p = toGameCoords(canvas, event.clientX, event.clientY);
    game.mouse.x = p.x;
    game.mouse.y = p.y;
    game.mouse.inside = true;
    game.mouse.bed = bedAt(p.x, p.y);
  }

  function onLeave() {
    game.mouse.inside = false;
    game.mouse.bed = -1;
  }

  function onClick(event) {
    const p = toGameCoords(canvas, event.clientX, event.clientY);
    if (game.seasonOver) {
      resetGame(game);
      return;
    }
    if (canCardAt(p.x, p.y)) {
      selectCan(game);
      game.toast = 'Watering can in hand — click a bed to water it.';
      game.toastAge = 0;
      return;
    }
    const seedIndex = seedCardAt(p.x, p.y);
    if (seedIndex >= 0) {
      selectSeed(game, CROPS[seedIndex].id);
      game.toast = `${CROPS[seedIndex].name} selected — click an empty bed to plant it.`;
      game.toastAge = 0;
      return;
    }
    if (endDayButtonAt(p.x, p.y)) {
      endDay(game);
      return;
    }
    const bedIndex = bedAt(p.x, p.y);
    if (bedIndex < 0) return;
    const bed = game.beds[bedIndex];
    // A ripe crop is always picked first, whatever the tool in hand.
    if (bed.crop && isRipe(bed)) {
      harvestBed(game, bedIndex);
      return;
    }
    if (game.tool === TOOL.CAN) waterBed(game, bedIndex);
    else plantBed(game, bedIndex);
  }

  function onKey(event) {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (game.seasonOver && (key === 'r' || key === ' ' || key === 'enter')) {
      resetGame(game);
      return;
    }
    if (key === ' ') {
      event.preventDefault();
      endDay(game);
      return;
    }
    if (key === '5' || key === 'w') {
      selectCan(game);
      return;
    }
    const crop = CROPS.find((c) => c.key === event.key);
    if (crop) selectSeed(game, crop.id);
  }

  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('mouseleave', onLeave);
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKey);
  return () => {
    canvas.removeEventListener('mousemove', onMove);
    canvas.removeEventListener('mouseleave', onLeave);
    canvas.removeEventListener('click', onClick);
    window.removeEventListener('keydown', onKey);
  };
}
