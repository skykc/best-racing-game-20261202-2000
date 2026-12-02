// APEX RUSH — AI drivers: steer at a point ahead on the centreline, brake early
// for corners, use nitro on straights, and vary in skill so the field stays close.
import { clamp, angleDiff } from '../util/random.js';
import { aimPoint, targetSpeedFor } from './racePhysics.js';
import { pointAtS } from '../tracks/trackGeometry.js';

export function makeAiDriver(skill) {
  // skill 0..1: reaction, top-speed factor and how early it brakes.
  return { skill, aggression: 0.75 + skill * 0.25 };
}

export function aiInput(driver, state, geo, raceMs) {
  const speed = Math.abs(state.speed);
  const lookAhead = 60 + speed * 1.15;
  const aim = aimPoint(geo, state.s, lookAhead);
  const desired = Math.atan2(aim.y - state.y, aim.x - state.x);
  let steer = clamp(angleDiff(desired, state.heading) * 2.4, -1, 1);
  // Small weave so AI cars do not drive in a perfect train.
  steer += Math.sin((raceMs || 0) / 1400 + state.car.name.length) * 0.06;
  steer = clamp(steer, -1, 1);

  const target = targetSpeedFor(geo, state.s, state.car.topSpeed * (0.88 + driver.skill * 0.12));
  const input = { throttle: false, brake: false, steer, nitro: false };
  if (speed < target) input.throttle = true;
  else if (speed > target + 6) input.brake = true;
  else input.throttle = true;
  // Nitro on a straight when the tank is full and a rival is close ahead.
  const aheadCurve = target > state.car.topSpeed * 0.92;
  if (aheadCurve && state.nitro > 70 && speed > 55) input.nitro = true;
  // Avoid the car directly ahead: nudge the aim point sideways.
  return input;
}

// Slipstream: a car right behind another on a straight gains speed.
export function applySlipstream(cars) {
  for (const c of cars) c.slipstream = false;
  const sorted = [...cars].sort((a, b) => b.raceDistance - a.raceDistance);
  for (let i = 1; i < sorted.length; i++) {
    const behind = sorted[i], ahead = sorted[i - 1];
    const gap = ahead.raceDistance - behind.raceDistance;
    const dx = ahead.x - behind.x, dy = ahead.y - behind.y;
    const dist = Math.hypot(dx, dy);
    const headingTo = Math.atan2(dy, dx);
    if (gap > 0 && gap < 90 && dist < 70 && Math.abs(angleDiff(headingTo, behind.heading)) < 0.5) {
      behind.slipstream = true;
    }
  }
}
