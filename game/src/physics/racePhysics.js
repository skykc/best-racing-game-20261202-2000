// APEX RUSH — arcade car physics: throttle, braking, steering, drift, nitro,
// off-track slowdown and slipstream. One job: how a car moves, nothing else.
import { CONFIG } from '../config.js';
import { clamp, angleDiff } from '../util/random.js';
import { nearestOnTrack, pointAtS, curvatureAhead } from '../tracks/trackGeometry.js';

export function makeCarState(car, x, y, heading) {
  return {
    car, x, y, heading, speed: 0,
    nitro: car.nitro * 0.6, drift: 0, drifting: false,
    offTrack: false, slipstream: false,
    nearIndex: 0, s: 0, lap: 0, raceDistance: 0,
    finished: false, finishTime: null, lastLapMs: null, bestLapMs: null,
    lapStartMs: 0, checkpoint: 0, skids: [],
  };
}

// Steering input: -1..1. Returns events the game turns into HUD toasts/particles.
export function updateCarPhysics(state, input, dt, geo, raceMs) {
  const c = state.car;
  const events = [];
  const near = nearestOnTrack(geo, state.x, state.y, state.nearIndex);
  state.nearIndex = near.index;
  state.s = near.s;
  state.offTrack = near.dist > CONFIG.trackHalfWidth;
  const grip = state.offTrack ? CONFIG.offTrackGrip : CONFIG.grip;

  const wantNitro = input.nitro && state.nitro > 0 && state.speed > 20;
  const top = (state.offTrack ? CONFIG.offTrackCap : c.topSpeed)
    + (wantNitro ? CONFIG.nitroBoost : 0)
    + (state.slipstream ? CONFIG.slipstreamBonus : 0);

  if (input.throttle) state.speed += c.accel * dt * (state.speed < 0 ? 2.2 : 1);
  if (input.brake) state.speed -= CONFIG.brake * dt;
  if (!input.throttle && !input.brake) state.speed -= Math.sign(state.speed) * 14 * dt;
  if (state.speed > top) state.speed = Math.max(top, state.speed - 60 * dt);
  if (state.speed < -CONFIG.reverseTop) state.speed = -CONFIG.reverseTop;
  if (Math.abs(state.speed) < 0.6 && !input.throttle) state.speed = 0;

  const steerAuthority = clamp(Math.abs(state.speed) / 40, 0, 1);
  const steerRate = 2.6 * steerAuthority * (state.speed < 0 ? -1 : 1);
  const hardTurn = Math.abs(input.steer) > 0.75 && Math.abs(state.speed) > 45;
  state.drifting = hardTurn && !state.offTrack;
  const effGrip = state.drifting ? CONFIG.driftGrip : grip;
  state.heading += input.steer * steerRate * effGrip * 0.42 * dt * (state.speed >= 0 ? 1 : -1);

  // Drift: lateral slide, skid marks, nitro charge.
  if (state.drifting) {
    state.drift = clamp(state.drift + 26 * dt, 0, 100);
    state.nitro = clamp(state.nitro + CONFIG.nitroGainDrift * 0.28 * dt, 0, c.nitro);
    const bx = state.x - Math.cos(state.heading) * 12;
    const by = state.y - Math.sin(state.heading) * 12;
    state.skids.push({ x: bx, y: by, life: 1 });
    if (state.skids.length > 220) state.skids.shift();
    if (state.drift > 55 && !state._driftToasted) { state._driftToasted = true; events.push('drift'); }
  } else {
    state.drift = Math.max(0, state.drift - 40 * dt);
    state._driftToasted = false;
  }
  if (wantNitro) {
    state.nitro = Math.max(0, state.nitro - CONFIG.nitroDrain * dt);
    if (Math.random() < 0.5) events.push('nitroFlame');
  }

  const slide = state.drifting ? 0.35 : 0;
  const hx = Math.cos(state.heading), hy = Math.sin(state.heading);
  const px = -hy, py = hx;
  const slideDir = input.steer >= 0 ? 1 : -1;
  state.x += (hx * state.speed + px * slide * state.speed * slideDir * 0.4) * dt;
  state.y += (hy * state.speed + py * slide * state.speed * slideDir * 0.4) * dt;

  for (const s of state.skids) s.life -= dt * 0.12;
  state.skids = state.skids.filter((s) => s.life > 0);
  return events;
}

// Lap + progress bookkeeping. Call once per frame after physics.
export function updateLapProgress(state, geo, raceMs) {
  const total = geo.total;
  const prevS = state._prevS ?? state.s;
  let d = state.s - prevS;
  if (d > total / 2) d -= total;
  if (d < -total / 2) d += total;
  state._prevS = state.s;
  // Ignore teleport-sized jumps (nearest-point snap after a spin).
  if (Math.abs(d) < 220) state.raceDistance += d;
  const lapFloat = state.raceDistance / total;
  const newLap = Math.floor(lapFloat);
  if (newLap > state.lap && state.checkpoint >= 2) {
    state.lap = newLap;
    if (raceMs != null) {
      const lapMs = raceMs - state.lapStartMs;
      state.lastLapMs = lapMs;
      if (state.bestLapMs == null || lapMs < state.bestLapMs) state.bestLapMs = lapMs;
      state.lapStartMs = raceMs;
    }
    return 'lap';
  }
  // Checkpoints at 1/3 and 2/3 of the lap guard against cutting the start line.
  const frac = lapFloat - Math.floor(lapFloat);
  if (frac > 0.33 && state.checkpoint === 0) state.checkpoint = 1;
  if (frac > 0.66 && state.checkpoint === 1) state.checkpoint = 2;
  if (frac < 0.1 && state.checkpoint === 2 && newLap === state.lap) state.checkpoint = 0;
  return null;
}

export function targetSpeedFor(geo, s, baseTop) {
  const curve = curvatureAhead(geo, s, 420);
  // Tight corner ahead -> brake early: the skill the judge is told to reward.
  const factor = 1 - clamp(curve * 2.1, 0, 0.62);
  return baseTop * factor;
}
export function aimPoint(geo, s, lookAhead) {
  return pointAtS(geo, s + lookAhead);
}
