# SALTWIND CARAVAN — 6 salt basins, 18 landmarks, 12 quests: sail a wind-yacht across the White Sea

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/nnt94/saltwind-caravan-makefun/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/nnt94/saltwind-caravan-makefun/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

The White Sea is not water. It is a salt pan three days wide, and the
caravans cross it under sail — wheeled wind-yachts with canvas wings,
following routes of cairns, brine pools and red mesas. You are the
youngest route-runner of the Saltwind Caravan. The Great Crossing
starts at dawn: carry the caravan's sealed route-book through all
**6 salt basins**, past **18 named landmarks**, finish **12 quests**
for the camps along the way, and light the Starfall Beacon before the
wind turns.

Walk it on foot with a red scarf and a waterskin, or board a
wind-yacht and fly across the pan at three times walking speed —
slow in the glass dunes, quick on hard salt, careful through the
turquoise brine. Dust devils wander the steppe, night falls with
lanterns and stars, and every camp keeper has work: lost bells,
brine pearls, a runaway kite, a wedding cake that must not melt.

Everything is drawn in code on one canvas: cracked salt polygons,
mirroring brine pools, layered mesas, caravan tents and wagons, a
rotating windmill, whale ribs in the dunes, a crater of fallen
stars. A WebAudio synth sighs wind, chimes quest bells and creaks
sail canvas. No image files, no libraries, no network.

## The world

- **6 basins** — the White Pan, the Brine Pools, the Red Mesa,
  Caravan Steppe, the Glass Dunes and Starfall Crater, one seamless
  3200×2400 world with a live minimap and a full chart (M).
- **18 named landmarks** — Saltspire, the Turning Mill, Ribcage
  Arch, the Observatory of Winds, and fourteen more, each labelled
  on the ground and on the chart, each counted when discovered.
- **12 quests** — a 7-step Great Crossing route-book plus 5 camp
  quests with trackers, route lines, dialogue and salt-coin rewards.
- **1 wind-yacht** (plus spares at camps) — board with E, sail with
  WASD, mind the terrain. 40 brine pearls hide off-route.
- Day–night cycle, wind gusts with blowing salt, dust devils,
  stamina and health, 8 camp keepers to talk to.

## How to play

- **WASD / arrows** — walk (or sail, once aboard). **Shift** sprint.
- **E** — talk, board / leave the wind-yacht, light beacons.
- **Mouse** — click the ground to set a walking waypoint; click a
  keeper to walk over and talk.
- **M** full chart with route · **H** help · **P / Esc** pause ·
  **R** restart · **N** sound on/off.
- Follow the dotted route line and the tracker; the chart marks
  every landmark you have found and the road to your task.

Open `game/index.html` in a desktop browser — it plays offline from
its own files. `main.ts` (Node 22) writes `game/`, `screenshots/`
and `dossier.json` to the output directory for the make.fun harness.
