// Sunpatch Garden — shots.js
// The four screenshot scenes behind ?shot=cover|plant|harvest|season.
// Each one plays the real game forward from a fresh garden with a fixed
// script of legal moves (plant, water, harvest, end the day), so the
// frame is exactly what real play looks like — mixed growth stages, a
// watering can in hand, a full seed pouch and basket, the calendar on
// screen — and the same seed always gives the same frame.

import { TOOL } from './config.js';
import { bedX, bedY, clearFx, celebrateHarvest, endDay, harvestBed, plantBed, resetGame, sprinkle, waterBed } from './state.js';
import { selectCan, selectSeed } from './input.js';

function putMouse(game, bedIndex, dx = 60, dy = 40) {
  game.mouse.x = bedX(bedIndex) + dx;
  game.mouse.y = bedY(bedIndex) + dy;
  game.mouse.inside = true;
  game.mouse.bed = bedIndex;
}

function plant(game, cropId, bedIndex) {
  selectSeed(game, cropId);
  plantBed(game, bedIndex);
}

function water(game, bedIndex) {
  selectCan(game);
  waterBed(game, bedIndex);
}

/** Day 1: fresh planting — a few beds sown, the first watering done. */
function stagePlant(game) {
  plant(game, 'pippea', 0);
  plant(game, 'pippea', 1);
  plant(game, 'sunberry', 4);
  plant(game, 'moonmelon', 5);
  water(game, 0);
  water(game, 4);
  selectSeed(game, 'sunberry');
  putMouse(game, 6);
  game.toast = 'Day 1 of Spring — plant your seeds, then water them!';
}

/**
 * Day 5: a thriving mid-season garden. Four days of real play: quick
 * Pippeas already picked and sold, Sunberries ripening, a Moonmelon in
 * flower and a Starblossom about to bloom — every stage on screen.
 */
function stageCover(game) {
  // Day 1
  plant(game, 'pippea', 0);
  plant(game, 'pippea', 1);
  plant(game, 'sunberry', 4);
  plant(game, 'moonmelon', 5);
  plant(game, 'starblossom', 8);
  water(game, 0);
  water(game, 1);
  water(game, 4);
  water(game, 5);
  water(game, 8);
  endDay(game);
  // Day 2
  plant(game, 'pippea', 2);
  plant(game, 'sunberry', 6);
  water(game, 0);
  water(game, 1);
  water(game, 2);
  water(game, 4);
  water(game, 5);
  water(game, 6);
  endDay(game);
  // Day 3 — the first Pippeas are ripe
  harvestBed(game, 0);
  harvestBed(game, 1);
  plant(game, 'moonmelon', 9);
  plant(game, 'starblossom', 10);
  water(game, 2);
  water(game, 4);
  water(game, 5);
  water(game, 6);
  water(game, 8);
  water(game, 9);
  endDay(game);
  // Day 4 — Sunberry and Pippea come in
  harvestBed(game, 4);
  harvestBed(game, 2);
  plant(game, 'pippea', 3);
  plant(game, 'sunberry', 7);
  water(game, 3);
  water(game, 5);
  water(game, 6);
  water(game, 7);
  water(game, 8);
  water(game, 9);
  endDay(game);
  // Day 5: water the tall Moonmelon, can in hand, garden in full swing.
  water(game, 5);
  putMouse(game, 5, 150, 30);
  game.toast = 'Day 5 of Spring — the garden is thriving!';
}

/**
 * Day 8: harvest time inside the Spring Bloom window. Ripe Moonmelons
 * and Sunberries wait to be picked, and a Starblossom has just been
 * picked for double coins — the coins are still in the air.
 */
function stageHarvest(game) {
  stageCover(game);
  // Day 5 -> 6
  water(game, 5);
  water(game, 6);
  water(game, 8);
  water(game, 9);
  water(game, 10);
  water(game, 3);
  endDay(game);
  // Day 6 — a Pippea ripens
  harvestBed(game, 3);
  water(game, 7);
  water(game, 9);
  water(game, 10);
  endDay(game);
  // Day 7 — Spring Bloom begins; the Starblossom pays double
  harvestBed(game, 10);
  plant(game, 'pippea', 0);
  plant(game, 'sunberry', 1);
  water(game, 9);
  water(game, 0);
  water(game, 1);
  endDay(game);
  // Day 8: pick the Starblossom — coins fly, basket full.
  harvestBed(game, 8);
  water(game, 9);
  putMouse(game, 9, 150, 30);
  game.toast = 'Day 8 — Spring Bloom! Starblossom pays DOUBLE.';
}

/** Day 10 ends: the season summary over the garden that made it. */
function stageSeason(game) {
  stageHarvest(game);
  harvestBed(game, 5);
  harvestBed(game, 6);
  endDay(game);
  endDay(game);
  endDay(game);
  game.toast = 'Season complete! You earned ' + game.earned + ' coins.';
}

/** Set `game` to the named scene; any other name is the cover. */
export function stageShot(name, game) {
  resetGame(game);
  if (name === 'plant') stagePlant(game);
  else if (name === 'harvest') stageHarvest(game);
  else if (name === 'season') stageSeason(game);
  else stageCover(game);
  // Staged scenes freeze time, so particles from days of play would hang
  // in the air forever: clear them, then re-stage only the final moment.
  clearFx(game);
  if (name === 'plant') sprinkle(game, 0);
  else if (name === 'cover') sprinkle(game, 5);
  else if (name === 'harvest') {
    celebrateHarvest(game, 8);
    sprinkle(game, 9);
  }
}
