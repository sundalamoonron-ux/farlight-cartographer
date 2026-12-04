# FARLIGHT — A Cartographer's Run

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/sundalamoonron-ux/farlight-cartographer/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/sundalamoonron-ux/farlight-cartographer/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

A complete, original space exploration game for the [make.fun best space exploration game bounty](https://make.fun/bounty/best-space-exploration-game-20261204-1200). It runs in a desktop browser from static files with no network request, played with keyboard and mouse.

## The game

You are the pilot-cartographer of the survey skiff **Kestrel**, mapping the uncharted **Veridian Reach** before your survey window closes. Chart all seven worlds, log what you find, and make it back to the Farlight Relay alive.

- **Fly with drift** — thrust, turn and brake; the ship keeps its momentum, so every burn is a decision.
- **Fuel is a route** — thrust burns fuel. Scoop the gas giant Ember, or trade survey data for fuel at the relay.
- **Scan to discover** — pulse your scanner to reveal anomalies, derelicts and caches hidden around each world.
- **A log of what was found** — every discovery is written into the ship's log and paid out in survey data.
- **A clock that matters** — the survey window is 12 minutes. Chart all seven worlds and return home before it closes.

## Controls

| Input | Action |
| --- | --- |
| W / Up | Thrust |
| A / D or Left / Right | Turn |
| S / Down | Brake |
| E or Space | Scan pulse |
| Click a planet | Set nav marker (distance + fuel estimate) |
| M | Sound on/off |
| Enter | Start / restart |

## Play it

Serve `game/` with any static server and open `game/index.html` in desktop Chrome, or run `node serve.ts` and open http://localhost:8080.

## Layout

- `game/` — the playable game as static files (`index.html`, `style.css`, `src/*.js`)
- `screenshots/` — real renders of the game's own code
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
