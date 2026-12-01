# Sunpatch Garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/picusoi466-bit/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/picusoi466-bit/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A complete, original gardening game in plain HTML5 canvas — no build
step, no network, no library. Plant seeds, water the beds, harvest ripe
crops and sell them over a 10-day Spring season.

## How to play

- **1–4** pick a seed (Pippea, Sunberry, Moonmelon, Starblossom), **5** picks
  up the watering can. Click a bed to plant or water; click a ripe crop
  to harvest it. **Space** ends the day.
- Crops grow only on days their soil stays damp, so water carries between
  days. The watering can holds 6 charges a day and refills each morning.
- **Starblossom pays double** when harvested during the Spring Bloom
  (days 7–10) — plant it early or plant quick Pippeas now? That choice
  is the game.

## Play it

```sh
node serve.ts   # then open http://localhost:8080
```

## Layout

- `game/index.html` + `game/src/*.js` — the game (config, state, render,
  input, shots, main; all canvas-drawn, no assets).
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — 4 real renders of the game's own code.
