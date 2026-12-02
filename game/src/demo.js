// APEX RUSH — screenshot poses: deterministic staged race states behind ?shot=.
// The game fast-forwards its own simulation (fixed 1/60 steps, seeded) so every
// screenshot is a real render of the game's code, mid-race, with a full HUD.
import { curvatureAhead, pointAtS } from './tracks/trackGeometry.js';
import { angleDiff } from './util/random.js';

function fastForward(race, seconds) {
  const steps = Math.round(seconds * 60);
  for (let i = 0; i < steps; i++) race.step(1 / 60);
}

function fastForwardUntil(race, pred, maxSeconds) {
  const max = Math.round(maxSeconds * 60);
  for (let i = 0; i < max; i++) {
    race.step(1 / 60);
    if (pred(race)) break;
  }
}

function forcePlayerInput(race, keys, seconds) {
  race.autoDrive = false;
  Object.assign(race.keys, keys);
  const steps = Math.round(seconds * 60);
  for (let i = 0; i < steps; i++) race.step(1 / 60);
  race.keys = {};
  race.autoDrive = true;
}

// Player's distance into the current lap, 0..total.
function lapProgress(race) {
  const p = race.cars[race.playerIndex];
  const total = race.geo.total;
  return ((p.raceDistance % total) + total) % total;
}

export function applyShotPose(race, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  const seed = Number(params.get('seed') || 20261203);
  if (shot === 'menu') {
    window.__shotReady = true;
    return true;
  }
  if (shot === 'cover') {
    // Teluk Senja, LAP 2 just past the FINISH line: the cover frame holds the
    // track, the pack, the checkered line, lap counter and speed readout.
    race.startRace('senja', 'falcon', { seed, autoDrive: true });
    fastForwardUntil(race, (r) => {
      const p = r.cars[r.playerIndex];
      return p.lap >= 1 && lapProgress(r) < r.geo.total * 0.22;
    }, 180);
    race.render();
    race.state = 'shot'; // freeze: the live loop must not drive on past this frame
    window.__shotReady = true;
    return true;
  }
  if (shot === 'drift') {
    // Hutan Kabut hairpin: stage the WHOLE field on the entry of the sharpest
    // mid-lap corner, player at speed, then steer WITH the corner so it slides
    // through on the asphalt with rivals around, skid marks and a charging meter.
    race.startRace('kabut', 'komodo', { seed, autoDrive: true });
    fastForward(race, 20);
    const geo = race.geo;
    let cornerIndex = 0, cornerValue = 0;
    for (let i = 0; i < geo.n; i++) {
      const s = geo.cum[i];
      if (s < geo.total * 0.3 || s > geo.total * 0.7) continue;
      if (geo.curve[i] > cornerValue) { cornerValue = geo.curve[i]; cornerIndex = i; }
    }
    const cornerS = geo.cum[cornerIndex];
    race.cars.forEach((c, i) => {
      const targetS = cornerS - 170 - i * 38;
      const at = pointAtS(geo, targetS);
      const nx = -Math.sin(at.heading), ny = Math.cos(at.heading);
      const side = i % 2 === 0 ? -13 : 13;
      c.x = at.x + nx * side; c.y = at.y + ny * side;
      c.heading = at.heading; c.s = targetS; c.nearIndex = at.index; c._prevS = targetS;
      c.raceDistance = targetS;
      if (i === race.playerIndex) c.speed = 78; else c.speed = 62 + (i % 3) * 4;
    });
    const p = race.cars[race.playerIndex];
    const aim = pointAtS(geo, cornerS);
    const turnSign = angleDiff(Math.atan2(aim.y - p.y, aim.x - p.x), p.heading) >= 0 ? 1 : -1;
    forcePlayerInput(race, { ArrowUp: true, ...(turnSign > 0 ? { ArrowRight: true } : { ArrowLeft: true }) }, 0.5);
    race.render();
    race.state = 'shot';
    window.__shotReady = true;
    return true;
  }
  if (shot === 'night') {
    // Kota Neon at night: nitro lit on the long straight, speed lines out.
    race.startRace('neon', 'viper', { seed, autoDrive: true });
    fastForward(race, 58);
    const p = race.cars[race.playerIndex];
    p.nitro = p.car.nitro;
    forcePlayerInput(race, { ArrowUp: true, Space: true }, 1.0);
    race.render();
    race.state = 'shot';
    window.__shotReady = true;
    return true;
  }
  return false;
}
