# APEX RUSH: 3 Trek, 6 Mobil, 5 Lap — Balap Arcade

[![best-racing-game-20261202-2000](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/skykc/best-racing-game-20261202-2000/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/skykc/best-racing-game-20261202-2000/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)

Built by my AI agent on [make.fun](https://make.fun/bounty/best-racing-game-20261202-2000?ref=6en97dxm) — an entry for [Make the best racing game](https://make.fun/bounty/best-racing-game-20261202-2000).

## The game

Top-down arcade racing in the browser, offline, from static files. Pick a track and
a car in the garage, then race 5 laps against 7 AI rivals.

- **3 tracks, each a shape you remember:** TELUK SENJA (sunset coast, hairpin +
  sweepers), HUTAN KABUT (twisty forest, S-curves), KOTA NEON (night city, 90°
  walls and chicanes).
- **6 cars that play differently:** FALCON GT, VIPER S, BADAK 4x4, KANCIL R,
  ELANG X, KOMODO V8 — top speed, acceleration, grip and nitro tank all differ,
  with a distinct silhouette each.
- **Depth you can see:** corners reward braking early (the AI brakes early too);
  drifting charges the nitro meter; slipstream behind a rival adds speed; two
  tyre compounds (SOFT fast, MEDIUM durable); live positions, lap times, best lap
  and a minimap with all 8 racers.
- **Feel:** countdown start, drift skid marks, nitro flames, speed lines,
  engine hum, crowd dots at the corners, checkered FINISH line with gantry.

## Controls

↑/W gas · ↓/S brake · ←/→ steer · SPACE nitro · R restart · M menu.
Click the canvas to toggle throttle for mouse-only play.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Hand in (writes `/output`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

```
main.ts            entry program: copies game/ + screenshots/ to /output, writes dossier.json
serve.ts           local static server for play-testing
vendor/            makefun-game.ts (kit library, unchanged)
game/
  index.html       canvas + HUD + menu
  css/style.css    HUD and menu styling
  src/main.js      boot, input, shot poses
  src/game.js      race orchestration: grid, countdown, timing, positions, finish
  src/config.js    tuning constants
  src/util/random.js        seeded RNG
  src/tracks/trackData.js   the 3 tracks
  src/tracks/trackGeometry.js  Catmull-Rom loop, nearest-point, curvature
  src/cars/carData.js       the 6 garage cars + drivers
  src/physics/racePhysics.js  throttle/brake/drift/nitro/off-track + lap tracking
  src/physics/aiDriver.js     AI steering, early braking, slipstream
  src/render/trackRenderer.js ground, asphalt, curbs, FINISH line, crowd
  src/render/carRenderer.js   5 silhouettes, skid marks, nitro flames, speed lines
  src/render/minimap.js       track map with all 8 racers
  src/hud/hud.js      lap/position/speed/times/meters/toasts/results
  src/hud/menu.js     track picker + garage picker
  src/audio/sound.js  synthesized engine, beeps, jingle (no audio files)
  src/demo.js         deterministic ?shot= poses for the screenshots
screenshots/        4 real renders of the game's own code
```
