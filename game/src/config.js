// Sunpatch Garden — config.js
// Every tunable number of the game lives here: the crops, the season,
// the garden layout and the palette. Nothing else in the game hard-codes
// a crop's cost, grow time or payout; state.js and render.js read it here.

export const VIEW = { width: 1280, height: 800 };

export const SEASON = {
  name: 'Spring',
  days: 10,
  // Starblossom pays double when harvested inside this day window.
  bonusStartDay: 7,
  bonusEndDay: 10,
  bonusLabel: 'Spring Bloom',
};

export const ECONOMY = {
  startCoins: 60,
  waterPerDay: 6,      // watering-can charges, refilled every morning
  waterAmount: 45,     // moisture added by one watering
  moistureNeed: 25,    // a bed below this at dawn does not grow that day
  moistureDryPerDay: 30,
};

// Four crops, each with its own schedule, water appetite and payout.
// growDays is how many watered dawns a seed needs before it is ripe.
export const CROPS = [
  {
    id: 'pippea',
    name: 'Pippea',
    key: '1',
    cost: 3,
    growDays: 2,
    payout: 8,
    blurb: 'Quick and cheap',
    leaf: '#4da34a',
    fruit: '#7ed957',
    flower: '#d8f7a0',
  },
  {
    id: 'sunberry',
    name: 'Sunberry',
    key: '2',
    cost: 6,
    growDays: 3,
    payout: 18,
    blurb: 'Sweet orange berries',
    leaf: '#3e8e41',
    fruit: '#ff7b2f',
    flower: '#ffd23e',
  },
  {
    id: 'moonmelon',
    name: 'Moonmelon',
    key: '3',
    cost: 14,
    growDays: 5,
    payout: 48,
    blurb: 'Slow, heavy, rich',
    leaf: '#2f7d32',
    fruit: '#2fae6e',
    flower: '#fff3b0',
  },
  {
    id: 'starblossom',
    name: 'Starblossom',
    key: '4',
    cost: 10,
    growDays: 4,
    payout: 30,
    blurb: 'Blooms for the Spring Bloom',
    leaf: '#5b7c3a',
    fruit: '#b678e0',
    flower: '#e9c6ff',
  },
];

export const TOOL = { SEED: 'seed', CAN: 'can' };

// Garden geometry: 4 columns by 3 rows of beds, the hero of the screen.
export const GARDEN = {
  x: 268,
  y: 96,
  cols: 4,
  rows: 3,
  bedWidth: 238,
  bedHeight: 196,
  gapX: 16,
  gapY: 18,
};

export const SIDEBAR = { x: 16, y: 96, width: 232 };

export const PALETTE = {
  page: '#f6e8c8',
  panel: '#fff6dd',
  panelEdge: '#d9b96a',
  ink: '#4a3220',
  softInk: '#7a5c3e',
  grass: '#8fce62',
  grassDark: '#6db34a',
  soilDry: '#b98a5a',
  soilWet: '#6e4426',
  soilEdge: '#5d3a1e',
  gold: '#f2b705',
  button: '#58a34a',
  buttonEdge: '#3c7a33',
  buttonText: '#ffffff',
  danger: '#c0392b',
};
