// Sunpatch Garden — render.js
// Every pixel the game draws: the top bar with coins and the season
// calendar, the sidebar with the seed pouch and harvest basket, the beds
// with their crops at every stage of growth, and the watering can in hand.
// It only reads state; it never changes it.

import { CROPS, GARDEN, PALETTE, SEASON, SIDEBAR, TOOL, VIEW } from './config.js';
import { bedStage, bedX, bedY, bonusLive, cropById, harvestPayout, isRipe } from './state.js';
import { STAGE } from './state.js';

const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function coinIcon(ctx, x, y, r) {
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '¢', x, y + r * 0.45, r * 1.1, '#8a6100', 'bold', 'center');
}

function droplet(ctx, x, y, s, color = '#4aa8e0') {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x + s, y + s * 0.2, x, y + s);
  ctx.quadraticCurveTo(x - s, y + s * 0.2, x, y - s);
  ctx.fill();
}

function drawCan(ctx, x, y, s) {
  // A watering can, drawn in canvas: body, spout, handle, rose head.
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#3f8fbf';
  ctx.strokeStyle = '#2b6a8f';
  ctx.lineWidth = 2;
  // body
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.lineTo(14, -6);
  ctx.lineTo(18, 12);
  ctx.lineTo(-18, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // spout
  ctx.beginPath();
  ctx.moveTo(14, -2);
  ctx.lineTo(30, -14);
  ctx.lineTo(34, -10);
  ctx.lineTo(18, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // rose head
  ctx.fillStyle = '#2b6a8f';
  ctx.beginPath();
  ctx.arc(33, -13, 5, 0, Math.PI * 2);
  ctx.fill();
  // handle
  ctx.beginPath();
  ctx.arc(-14, 2, 9, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  // water band
  ctx.fillStyle = '#7cc4e8';
  ctx.fillRect(-14, 2, 28, 4);
  ctx.restore();
}

/** One plant, drawn at (cx, baseY) with the crop's own shape at its stage. */
function drawPlant(ctx, crop, stage, cx, baseY, size, bedIndex) {
  const sway = Math.sin(bedIndex * 1.7) * 2;
  const s = size / 60;
  ctx.save();
  ctx.translate(cx + sway, baseY);
  ctx.scale(s, s);
  ctx.lineWidth = 3;
  if (stage === STAGE.SEED) {
    ctx.fillStyle = '#8a5a2b';
    for (const [dx, dy] of [[-10, -4], [0, -8], [10, -3]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  // stem
  ctx.strokeStyle = '#3e7d32';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(4, -22, 0, -38);
  ctx.stroke();
  if (stage === STAGE.SPROUT) {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(-9, -30, 11, 6, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(9, -34, 11, 6, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  // bush: a cluster of leaves
  ctx.fillStyle = crop.leaf;
  for (const [dx, dy, r] of [[-16, -22, 13], [0, -34, 16], [16, -22, 13], [-8, -14, 12], [9, -15, 12]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === STAGE.BUSH) {
    ctx.restore();
    return;
  }
  // flowers
  ctx.fillStyle = crop.flower;
  for (const [dx, dy] of [[-14, -34], [2, -44], [15, -30]]) {
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(dx + Math.cos(a) * 5, dy + Math.sin(a) * 5, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f2b705';
    ctx.beginPath();
    ctx.arc(dx, dy, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.flower;
  }
  if (stage === STAGE.FLOWER) {
    ctx.restore();
    return;
  }
  // ripe fruit, a different shape for every crop
  ctx.fillStyle = crop.fruit;
  if (crop.id === 'pippea') {
    for (const [dx, dy] of [[-16, -20], [0, -30], [16, -20]]) {
      ctx.beginPath();
      ctx.ellipse(dx, dy, 6, 11, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a8e063';
      ctx.beginPath();
      ctx.arc(dx - 1, dy - 3, 2, 0, Math.PI * 2);
      ctx.arc(dx - 1, dy + 3, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
    }
  } else if (crop.id === 'sunberry') {
    for (const [dx, dy] of [[-16, -24], [-2, -36], [13, -26], [4, -16]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath();
      ctx.arc(dx - 2, dy - 2, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
    }
  } else if (crop.id === 'moonmelon') {
    ctx.beginPath();
    ctx.ellipse(0, -22, 20, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1d7a4a';
    ctx.lineWidth = 3;
    for (const off of [-10, 0, 10]) {
      ctx.beginPath();
      ctx.moveTo(off, -36);
      ctx.quadraticCurveTo(off + 3, -22, off, -8);
      ctx.stroke();
    }
  } else {
    // starblossom: five-pointed star flowers
    ctx.fillStyle = crop.flower;
    for (const [dx, dy] of [[-15, -30], [0, -42], [15, -28]]) {
      ctx.beginPath();
      for (let p = 0; p < 10; p += 1) {
        const a = (p / 10) * Math.PI * 2 - Math.PI / 2;
        const r = p % 2 === 0 ? 11 : 5;
        const px = dx + Math.cos(a) * r;
        const py = dy + Math.sin(a) * r;
        if (p === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.arc(dx, dy, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.flower;
    }
  }
  ctx.restore();
}

function drawBed(ctx, game, index) {
  const bed = game.beds[index];
  const x = bedX(index);
  const y = bedY(index);
  const w = GARDEN.bedWidth;
  const h = GARDEN.bedHeight;
  const hovered = game.mouse.inside && game.mouse.bed === index;

  // grass frame, then soil that darkens with moisture
  ctx.fillStyle = hovered ? '#a5dd7a' : PALETTE.grass;
  roundRect(ctx, x - 6, y - 6, w + 12, h + 12, 14);
  ctx.fill();
  const wet = bed.moisture / 100;
  const soil = mixSoil(wet);
  ctx.fillStyle = soil;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.soilEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  // furrows
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 3;
  for (let r = 0; r < 4; r += 1) {
    const fy = y + 34 + r * 34;
    ctx.beginPath();
    ctx.moveTo(x + 14, fy);
    ctx.lineTo(x + w - 14, fy);
    ctx.stroke();
  }

  const cx = x + w / 2;
  if (bed.crop) {
    const crop = cropById(bed.crop);
    const stage = bedStage(bed);
    drawPlant(ctx, crop, stage, cx, y + h - 58, 74, index);
    // label: crop name + progress, or a big RIPE! callout
    if (stage === STAGE.RIPE) {
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      roundRect(ctx, cx - 78, y + 10, 156, 30, 15);
      ctx.fill();
      text(ctx, 'RIPE! Click to pick', cx, y + 30, 13, '#c0392b', 'bold', 'center');
    } else {
      text(ctx, crop.name, cx, y + 26, 15, '#fff', 'bold', 'center');
      text(ctx, `Day ${Math.floor(bed.growth) + 1} of ${crop.growDays}`, cx, y + 44, 12, 'rgba(255,255,255,0.85)', 'normal', 'center');
    }
  } else {
    text(ctx, 'Empty bed', cx, y + 30, 14, 'rgba(255,255,255,0.75)', 'bold', 'center');
    text(ctx, 'Click to plant', cx, y + 50, 12, 'rgba(255,255,255,0.6)', 'normal', 'center');
  }

  // moisture bar at the foot of the bed
  const barW = w - 28;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, x + 14, y + h - 26, barW, 12, 6);
  ctx.fill();
  ctx.fillStyle = bed.moisture >= 25 ? '#4aa8e0' : '#e07840';
  roundRect(ctx, x + 14, y + h - 26, Math.max(12, barW * (bed.moisture / 100)), 12, 6);
  ctx.fill();
  if (bed.crop && bed.thirsty) {
    droplet(ctx, x + w - 22, y + h - 42, 7, '#ffb347');
    text(ctx, 'thirsty!', x + w - 34, y + h - 38, 12, '#ffd23e', 'bold', 'right');
  }
}

function mixSoil(wet) {
  // dry #b98a5a -> wet #6e4426
  const dry = [185, 138, 90];
  const wetC = [110, 68, 38];
  const c = dry.map((d, i) => Math.round(d + (wetC[i] - d) * wet));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function drawTopBar(ctx, game) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, VIEW.width, 80);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 80, VIEW.width, 4);

  // sun logo + title
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(44, 40, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(44 + Math.cos(a) * 25, 40 + Math.sin(a) * 25);
    ctx.lineTo(44 + Math.cos(a) * 32, 40 + Math.sin(a) * 32);
    ctx.stroke();
  }
  text(ctx, 'Sunpatch Garden', 76, 42, 30, PALETTE.ink);
  text(ctx, 'Grow it. Water it. Sell it.', 78, 66, 13, PALETTE.softInk, 'normal');

  // coins
  coinIcon(ctx, 470, 40, 15);
  text(ctx, `${game.coins}`, 492, 48, 26, PALETTE.ink);
  text(ctx, 'coins', 492 + String(game.coins).length * 15, 48, 14, PALETTE.softInk, 'normal');
  text(ctx, `earned ${game.earned}`, 470, 70, 12, PALETTE.softInk, 'normal');

  // season calendar: Spring, 10 day cells, bonus window starred
  const calX = 700;
  text(ctx, `${SEASON.name.toUpperCase()}  •  Day ${Math.min(game.day, SEASON.days)} of ${SEASON.days}`, calX, 30, 15, PALETTE.ink);
  if (bonusLive(game)) text(ctx, '★ Spring Bloom! Starblossom pays ×2', calX + 330, 30, 12, '#8e44ad', 'bold');
  else text(ctx, 'Spring Bloom Day 7–10: Starblossom ×2', calX + 330, 30, 12, PALETTE.softInk, 'normal');
  const cell = 40;
  for (let d = 1; d <= SEASON.days; d += 1) {
    const cx = calX + (d - 1) * (cell + 6);
    const cy = 38;
    const isCurrent = d === game.day && !game.seasonOver;
    const isPast = d < game.day;
    const isBonus = d >= SEASON.bonusStartDay;
    ctx.fillStyle = isCurrent ? PALETTE.gold : isBonus ? '#e9c6ff' : '#ffffff';
    roundRect(ctx, cx, cy, cell, 30, 7);
    ctx.fill();
    ctx.strokeStyle = isCurrent ? '#b8860b' : PALETTE.panelEdge;
    ctx.lineWidth = isCurrent ? 3 : 1.5;
    ctx.stroke();
    text(ctx, `${d}`, cx + cell / 2, cy + 21, 15, isPast ? '#9a8a6a' : PALETTE.ink, isCurrent ? 'bold' : 'normal', 'center');
    if (isPast) {
      ctx.strokeStyle = '#58a34a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx + 12, cy + 15);
      ctx.lineTo(cx + 18, cy + 21);
      ctx.lineTo(cx + 29, cy + 9);
      ctx.stroke();
    }
    if (isBonus && !isPast) text(ctx, '★', cx + cell / 2, cy - 4, 11, '#8e44ad', 'bold', 'center');
  }
}

function drawSidebar(ctx, game) {
  const x = SIDEBAR.x;
  const w = SIDEBAR.width;
  let y = SIDEBAR.y;

  // Watering can card — the tool in hand
  const canSelected = game.tool === TOOL.CAN;
  ctx.fillStyle = canSelected ? '#dff0ff' : PALETTE.panel;
  roundRect(ctx, x, y, w, 92, 12);
  ctx.fill();
  ctx.strokeStyle = canSelected ? '#3f8fbf' : PALETTE.panelEdge;
  ctx.lineWidth = canSelected ? 3 : 1.5;
  ctx.stroke();
  drawCan(ctx, x + 40, y + 46, 1.15);
  text(ctx, 'Watering Can', x + 78, y + 30, 16, PALETTE.ink);
  text(ctx, 'Click a bed to water it', x + 78, y + 50, 11, PALETTE.softInk, 'normal');
  for (let i = 0; i < 6; i += 1) {
    droplet(ctx, x + 84 + i * 20, y + 72, 7, i < game.waterLeft ? '#4aa8e0' : '#d8cbb0');
  }
  text(ctx, '[5]', x + w - 16, y + 24, 12, PALETTE.softInk, 'bold', 'right');
  y += 104;

  // Seed pouch
  text(ctx, 'SEED POUCH — click to pick a seed', x, y + 2, 13, PALETTE.ink);
  y += 14;
  for (const crop of CROPS) {
    const selected = game.tool === TOOL.SEED && game.selectedCrop === crop.id;
    const h = 62;
    ctx.fillStyle = selected ? '#e8f5d8' : PALETTE.panel;
    roundRect(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.button : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(x + 26, y + h / 2, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(x + 26, y + h / 2, 6, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, x + 48, y + 24, 15, PALETTE.ink);
    text(ctx, `${crop.blurb}`, x + 48, y + 42, 11, PALETTE.softInk, 'normal');
    text(ctx, `${crop.cost}¢  •  ${crop.growDays} days  •  pays ${crop.payout}¢`, x + 48, y + 56, 11, PALETTE.softInk, 'normal');
    text(ctx, `[${crop.key}]`, x + w - 12, y + 22, 12, PALETTE.softInk, 'bold', 'right');
    y += h + 8;
  }

  // Harvest basket
  text(ctx, 'HARVEST BASKET', x, y + 2, 13, PALETTE.ink);
  y += 14;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, 108, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  let by = y + 22;
  for (const crop of CROPS) {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(x + 20, by - 4, 7, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, x + 36, by, 13, PALETTE.ink, 'normal');
    text(ctx, `× ${game.basket[crop.id]}`, x + w - 16, by, 13, PALETTE.ink, 'bold', 'right');
    by += 24;
  }
  text(ctx, `Harvested ${game.harvestedCount} crops`, x + 16, by + 2, 12, PALETTE.softInk, 'normal');
  y += 120;

  // End Day button
  const btnY = 668;
  ctx.fillStyle = game.seasonOver ? '#b9a98a' : PALETTE.button;
  roundRect(ctx, x, btnY, w, 52, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.buttonEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, game.seasonOver ? 'Season complete!' : 'End Day  →', x + w / 2, btnY + 33, 19, PALETTE.buttonText, 'bold', 'center');
  text(ctx, 'press Space', x + w / 2, btnY + 68, 12, PALETTE.softInk, 'normal', 'center');
}

function drawToast(ctx, game) {
  ctx.fillStyle = 'rgba(74,50,32,0.92)';
  roundRect(ctx, 268, 736, 996, 48, 12);
  ctx.fill();
  let toast = game.toast;
  ctx.font = `normal 16px ${FONT}`;
  while (toast.length > 4 && ctx.measureText(toast).width > 640) toast = toast.slice(0, -1);
  if (toast !== game.toast) toast = toast.slice(0, -1) + '…';
  text(ctx, toast, 292, 766, 16, '#fff6dd', 'normal');
  text(ctx, '1-4 seeds  •  5 can  •  click a bed to plant / water  •  click a ripe crop to harvest  •  Space ends the day', 1252, 766, 12, '#d9c9a8', 'normal', 'right');
}

function drawFx(ctx, game) {
  for (const d of game.drops) {
    const a = 1 - d.age / d.life;
    ctx.fillStyle = `rgba(74,168,224,${a})`;
    droplet(ctx, d.x, d.y, 5);
  }
  for (const c of game.coinsFx) {
    const a = 1 - c.age / c.life;
    ctx.globalAlpha = a;
    coinIcon(ctx, c.x, c.y, 10);
    ctx.globalAlpha = 1;
  }
  for (const s of game.sparkles) {
    const a = 1 - s.age / s.life;
    ctx.globalAlpha = a;
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawSeasonSummary(ctx, game) {
  ctx.fillStyle = 'rgba(40,26,12,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const w = 620;
  const h = 380;
  const x = (VIEW.width - w) / 2;
  const y = 170;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 4;
  ctx.stroke();
  text(ctx, 'Spring Season Complete!', x + w / 2, y + 56, 30, PALETTE.ink, 'bold', 'center');
  text(ctx, 'The garden rests. Here is your harvest:', x + w / 2, y + 92, 15, PALETTE.softInk, 'normal', 'center');
  const rows = [
    ['Coins earned', `${game.earned} ¢`],
    ['Crops harvested', `${game.harvestedCount}`],
    ['Seeds planted', `${game.plantedCount}`],
    ['Beds watered', `${game.wateredCount}`],
  ];
  let ry = y + 140;
  for (const [label, value] of rows) {
    text(ctx, label, x + 60, ry, 18, PALETTE.ink, 'normal');
    text(ctx, value, x + w - 60, ry, 18, PALETTE.ink, 'bold', 'right');
    ry += 40;
  }
  // best crop by basket count
  let best = null;
  for (const crop of CROPS) {
    if (!best || game.basket[crop.id] > game.basket[best.id]) best = crop;
  }
  if (best && game.basket[best.id] > 0) {
    text(ctx, `Star crop: ${best.name} × ${game.basket[best.id]}`, x + w / 2, ry + 8, 16, '#8e44ad', 'bold', 'center');
  }
  text(ctx, 'Press R to play another season', x + w / 2, y + h - 24, 14, PALETTE.softInk, 'normal', 'center');
}

/** Draw the watering can (or seed packet) following the mouse. */
function drawHeldTool(ctx, game) {
  if (!game.mouse.inside || game.seasonOver) return;
  const { x, y } = game.mouse;
  if (game.tool === TOOL.CAN) {
    drawCan(ctx, x + 18, y + 8, 0.9);
  } else {
    const crop = cropById(game.selectedCrop);
    ctx.fillStyle = '#fff6dd';
    roundRect(ctx, x + 14, y + 6, 92, 30, 8);
    ctx.fill();
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(x + 30, y + 21, 7, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, x + 44, y + 26, 13, PALETTE.ink);
  }
}

/** The whole frame. */
export function drawGame(ctx, game) {
  ctx.fillStyle = PALETTE.page;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // lawn edge behind the beds
  ctx.fillStyle = PALETTE.grassDark;
  ctx.fillRect(252, 88, 1012, 640);
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(252, 88, 1012, 8);

  drawTopBar(ctx, game);
  drawSidebar(ctx, game);
  for (let i = 0; i < game.beds.length; i += 1) drawBed(ctx, game, i);
  drawFx(ctx, game);
  drawToast(ctx, game);
  drawHeldTool(ctx, game);
  if (game.seasonOver) drawSeasonSummary(ctx, game);
}
