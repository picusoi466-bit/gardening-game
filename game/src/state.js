// Sunpatch Garden — state.js
// The garden's whole state and its rules: planting, watering, harvesting
// and the day cycle. Rendering never mutates state; input calls these
// functions and they answer with what happened, so the same rules drive
// real play and the staged screenshot scenes.

import { CROPS, ECONOMY, GARDEN, SEASON, TOOL } from './config.js';
import { mulberry32 } from './random.js';

export const STAGE = { SEED: 0, SPROUT: 1, BUSH: 2, FLOWER: 3, RIPE: 4 };

export function cropById(id) {
  return CROPS.find((c) => c.id === id) ?? null;
}

/** A fresh bed: empty soil, half damp from the morning dew. */
export function emptyBed() {
  return { crop: null, growth: 0, moisture: 50, thirsty: false };
}

/** A fresh game: day 1 of Spring, a pocket of coins, a full watering can. */
export function createGame(seed = 1) {
  const beds = [];
  for (let i = 0; i < GARDEN.cols * GARDEN.rows; i += 1) beds.push(emptyBed());
  return {
    seed,
    rng: mulberry32(seed),
    day: 1,
    coins: ECONOMY.startCoins,
    waterLeft: ECONOMY.waterPerDay,
    beds,
    selectedCrop: 'pippea',
    tool: TOOL.SEED,
    basket: { pippea: 0, sunberry: 0, moonmelon: 0, starblossom: 0 },
    earned: 0,
    harvestedCount: 0,
    plantedCount: 0,
    wateredCount: 0,
    // Particles and toasts live here so render.js stays pure drawing.
    drops: [],
    coinsFx: [],
    sparkles: [],
    toast: 'Welcome to Sunpatch Garden! Plant a seed to begin.',
    toastAge: 0,
    daySummary: null, // set by endDay: what grew, what dried, what sold
    seasonOver: false,
    bestDay: 0,
  };
}

export function resetGame(game) {
  const fresh = createGame(game.seed);
  for (const key of Object.keys(fresh)) game[key] = fresh[key];
}

/** Growth stage of a bed, from its growth in days against its crop. */
export function bedStage(bed) {
  if (!bed.crop) return null;
  const crop = cropById(bed.crop);
  const f = bed.growth / crop.growDays;
  if (f >= 1) return STAGE.RIPE;
  if (f >= 0.75) return STAGE.FLOWER;
  if (f >= 0.45) return STAGE.BUSH;
  if (f >= 0.15) return STAGE.SPROUT;
  return STAGE.SEED;
}

export function isRipe(bed) {
  return bed.crop !== null && bedStage(bed) === STAGE.RIPE;
}

/** Is the season bonus live on this day? */
export function bonusLive(game) {
  return game.day >= SEASON.bonusStartDay && game.day <= SEASON.bonusEndDay;
}

/** What one harvest of this crop pays today (bonus doubles Starblossom). */
export function harvestPayout(game, cropId) {
  const crop = cropById(cropId);
  if (cropId === 'starblossom' && bonusLive(game)) return crop.payout * 2;
  return crop.payout;
}

function say(game, text) {
  game.toast = text;
  game.toastAge = 0;
}

/** Plant the selected seed in an empty bed. Returns true when planted. */
export function plantBed(game, index) {
  const bed = game.beds[index];
  if (!bed || bed.crop) return false;
  const crop = cropById(game.selectedCrop);
  if (game.coins < crop.cost) {
    say(game, `Not enough coins for ${crop.name} — it costs ${crop.cost}.`);
    return false;
  }
  game.coins -= crop.cost;
  bed.crop = crop.id;
  bed.growth = 0;
  bed.thirsty = bed.moisture < ECONOMY.moistureNeed;
  game.plantedCount += 1;
  say(game, `Planted ${crop.name} — keep it watered for ${crop.growDays} days.`);
  return true;
}

/** Water a bed with the can. Returns true when watered. */
export function waterBed(game, index) {
  const bed = game.beds[index];
  if (!bed) return false;
  if (game.waterLeft <= 0) {
    say(game, 'The can is empty — it refills tomorrow morning.');
    return false;
  }
  game.waterLeft -= 1;
  bed.moisture = Math.min(100, bed.moisture + ECONOMY.waterAmount);
  bed.thirsty = false;
  game.wateredCount += 1;
  const bx = bedX(index) + 30 + game.rng() * 170;
  const by = bedY(index) + 20 + game.rng() * 40;
  for (let i = 0; i < 9; i += 1) {
    game.drops.push({
      x: bx + (game.rng() - 0.5) * 90,
      y: by + game.rng() * 24,
      vy: 90 + game.rng() * 60,
      life: 0.7 + game.rng() * 0.3,
      age: 0,
    });
  }
  say(game, bed.crop ? `Watered the ${cropById(bed.crop).name}.` : 'Watered the soil — plant a seed here!');
  return true;
}

/** Harvest a ripe crop: coins fly, the basket fills, the bed empties. */
export function harvestBed(game, index) {
  const bed = game.beds[index];
  if (!bed || !isRipe(bed)) return false;
  const crop = cropById(bed.crop);
  const pay = harvestPayout(game, bed.crop);
  game.coins += pay;
  game.earned += pay;
  game.basket[bed.crop] += 1;
  game.harvestedCount += 1;
  celebrateHarvest(game, index);
  const bonus = bed.crop === 'starblossom' && bonusLive(game) ? ' — Spring Bloom bonus!' : '';
  bed.crop = null;
  bed.growth = 0;
  say(game, `Harvested ${crop.name} for ${pay} coins${bonus}`);
  return true;
}

/** Coin burst + sparkles over a bed, with no state change (fx only). */
export function celebrateHarvest(game, index) {
  const cx = bedX(index) + 119;
  const cy = bedY(index) + 90;
  for (let i = 0; i < 7; i += 1) {
    game.coinsFx.push({
      x: cx + (game.rng() - 0.5) * 70,
      y: cy + (game.rng() - 0.5) * 30,
      vx: (game.rng() - 0.5) * 120,
      vy: -140 - game.rng() * 90,
      life: 1.1,
      age: 0,
    });
  }
  for (let i = 0; i < 6; i += 1) {
    game.sparkles.push({
      x: cx + (game.rng() - 0.5) * 140,
      y: cy + (game.rng() - 0.5) * 90,
      life: 0.9,
      age: 0,
      size: 3 + game.rng() * 4,
    });
  }
}

/** A fresh shower of droplets over a bed, with no state change (fx only). */
export function sprinkle(game, index) {
  const bx = bedX(index) + 30 + game.rng() * 170;
  const by = bedY(index) + 20 + game.rng() * 40;
  for (let i = 0; i < 9; i += 1) {
    game.drops.push({
      x: bx + (game.rng() - 0.5) * 90,
      y: by + game.rng() * 24,
      vy: 90 + game.rng() * 60,
      life: 0.7 + game.rng() * 0.3,
      age: 0,
    });
  }
}

/** Drop every transient particle (staged scenes freeze time, so old fx never fade). */
export function clearFx(game) {
  game.drops.length = 0;
  game.coinsFx.length = 0;
  game.sparkles.length = 0;
}

/**
 * End the day: every planted bed that was damp enough grows one day,
 * every bed dries out a little, the can refills, and the calendar moves.
 * On the last day the season ends and a summary is kept for the screen.
 */
export function endDay(game) {
  if (game.seasonOver) return null;
  let grew = 0;
  let stalled = 0;
  let ripened = 0;
  for (const bed of game.beds) {
    if (!bed.crop) continue;
    const wasRipe = isRipe(bed);
    if (bed.moisture >= ECONOMY.moistureNeed) {
      bed.growth += 1;
      grew += 1;
    } else {
      stalled += 1;
    }
    bed.moisture = Math.max(0, bed.moisture - ECONOMY.moistureDryPerDay);
    bed.thirsty = bed.moisture < ECONOMY.moistureNeed;
    if (!wasRipe && isRipe(bed)) ripened += 1;
  }
  const summary = {
    day: game.day,
    grew,
    stalled,
    ripened,
    coins: game.coins,
    earned: game.earned,
    harvested: game.harvestedCount,
  };
  game.daySummary = summary;
  game.waterLeft = ECONOMY.waterPerDay;
  game.day += 1;
  if (game.day > SEASON.days) {
    game.seasonOver = true;
    game.bestDay = game.daySummary.day;
    say(game, `Season complete! You earned ${game.earned} coins.`);
  } else {
    const dry = game.beds.filter((b) => b.crop && b.thirsty).length;
    say(game, `Day ${game.day} of Spring. ${grew} crops grew${ripened ? `, ${ripened} ripened` : ''}${dry ? `, ${dry} thirsty` : ''}.`);
  }
  return summary;
}

/** Advance particles and toasts by dt seconds (render loop only). */
export function tickFx(game, dt) {
  game.toastAge += dt;
  for (const list of [game.drops, game.coinsFx, game.sparkles]) {
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const p = list[i];
      p.age += dt;
      if (p.vy !== undefined) p.y += p.vy * dt;
      if (p.vx !== undefined) p.x += p.vx * dt;
      if (p.age >= p.life) list.splice(i, 1);
    }
  }
}

/** Pixel geometry of a bed, shared by input hit-testing and rendering. */
export function bedX(index) {
  const col = index % GARDEN.cols;
  return GARDEN.x + col * (GARDEN.bedWidth + GARDEN.gapX);
}

export function bedY(index) {
  const row = Math.floor(index / GARDEN.cols);
  return GARDEN.y + row * (GARDEN.bedHeight + GARDEN.gapY);
}

export function bedAt(px, py) {
  for (let i = 0; i < GARDEN.cols * GARDEN.rows; i += 1) {
    const x = bedX(i);
    const y = bedY(i);
    if (px >= x && px <= x + GARDEN.bedWidth && py >= y && py <= y + GARDEN.bedHeight) return i;
  }
  return -1;
}
