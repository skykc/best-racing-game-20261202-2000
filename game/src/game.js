// APEX RUSH — race orchestration: grid, countdown, timing, positions, finish.
// One job: the race itself. Rendering lives in render/, physics in physics/.
import { CONFIG } from './config.js';
import { mulberry32 } from './util/random.js';
import { getTrack } from './tracks/trackData.js';
import { getCar, CARS, DRIVERS } from './cars/carData.js';
import { buildTrackGeometry, pointAtS } from './tracks/trackGeometry.js';
import { makeCarState, updateCarPhysics, updateLapProgress } from './physics/racePhysics.js';
import { makeAiDriver, aiInput, applySlipstream } from './physics/aiDriver.js';
import { drawGround, drawTrack } from './render/trackRenderer.js';
import { drawCars } from './render/carRenderer.js';
import { drawMinimap } from './render/minimap.js';
import { updateHud, toast, banner, showHud, showResults, hideResults } from './hud/hud.js';
import { showMenu } from './hud/menu.js';
import { initAudio, engineSound, beep, finishJingle } from './audio/sound.js';

export class Race {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.minimap = document.getElementById('minimap');
    this.state = 'menu';
    this.cars = [];
    this.playerIndex = 0;
    this.raceMs = 0;
    this.countdownLeft = 0;
    this.lastTick = 0;
    this.keys = {};
    this.autoDrive = false;
    this.onRaceEnd = null;
  }

  startRace(trackId, carId, opts = {}) {
    const track = getTrack(trackId);
    const geo = buildTrackGeometry(track);
    this.track = track;
    this.geo = geo;
    this.seed = opts.seed ?? 20261203;
    const rand = mulberry32(this.seed);
    // Grid: 8 cars — the 6 garage cars plus 2 extra liveries — player at the
    // back so the race is a fight to the front.
    const carPool = [...CARS];
    const playerCar = getCar(carId);
    const others = carPool.filter((c) => c.id !== playerCar.id);
    const gridCars = [playerCar, ...others];
    gridCars.push({ ...getCar('viper'), color: '#ff5d8f', name: 'VIPER S-2' });
    gridCars.push({ ...getCar('kancil'), color: '#2ec4b6', name: 'KANCIL R-2' });
    const gridOrder = [...gridCars].reverse();
    this.cars = gridOrder.map((car, i) => {
      const back = Math.floor(i / 2);
      const side = i % 2 === 0 ? -14 : 14;
      const start = pointAtS(geo, -26 - back * 52);
      const nx = -Math.sin(start.heading), ny = Math.cos(start.heading);
      const st = makeCarState(car, start.x + nx * side, start.y + ny * side, start.heading);
      st.driver = car === playerCar ? 'KAMU' : DRIVERS[i % DRIVERS.length];
      st.skill = 0.55 + rand() * 0.4;
      st.ai = makeAiDriver(st.skill);
      st._prevS = start.s ?? geo.total - 26 - back * 52;
      st.raceDistance = -(26 + back * 52);
      return st;
    });
    this.playerIndex = this.cars.findIndex((c) => c.driver === 'KAMU');
    this.raceMs = 0;
    this.state = 'countdown';
    this.countdownLeft = CONFIG.countdownMs;
    this._counted = 4;
    this.finishedCount = 0;
    this.autoDrive = !!opts.autoDrive;
    showMenu(false);
    hideResults();
    showHud(true);
    banner('3');
    initAudio();
  }

  step(dt) {
    if (this.state === 'countdown') {
      this.countdownLeft -= dt * 1000;
      const n = Math.ceil(this.countdownLeft / 1000);
      if (n !== this._counted && n > 0) { this._counted = n; banner(String(n)); beep(440); }
      if (this.countdownLeft <= 0) {
        this.state = 'racing';
        banner('GO!', 900);
        beep(880, 300);
        this.cars.forEach((c) => { c.lapStartMs = 0; });
      }
      return;
    }
    if (this.state !== 'racing') return;
    this.raceMs += dt * 1000;
    applySlipstream(this.cars);
    const p = this.cars[this.playerIndex];
    this.cars.forEach((c, i) => {
      let input;
      if (i === this.playerIndex && !this.autoDrive) input = this.playerInput();
      else input = aiInput(c.ai, c, this.geo, this.raceMs);
      c._nitroFlame = input.nitro && c.nitro > 0 && Math.abs(c.speed) > 20;
      const events = updateCarPhysics(c, input, dt, this.geo, this.raceMs);
      const lapEvent = updateLapProgress(c, this.geo, this.raceMs);
      if (i === this.playerIndex) {
        if (events.includes('drift')) toast('DRIFT! NITRO +20');
        if (lapEvent === 'lap') {
          if (c.lap >= CONFIG.laps) this.finishCar(c);
          else {
            const best = c.lastLapMs != null && c.lastLapMs === c.bestLapMs;
            toast(best ? `LAP ${c.lap}/${CONFIG.laps} — BEST LAP!` : `LAP ${c.lap}/${CONFIG.laps} — ${c.lastLapMs != null ? (c.lastLapMs / 1000).toFixed(2) + 's' : ''}`);
            if (best) toast(CONFIG.bestLapBonusToast);
          }
        }
        if (c.slipstream && !c._slipToasted) { c._slipToasted = true; toast('SLIPSTREAM! +KECEPATAN'); }
        if (!c.slipstream) c._slipToasted = false;
      }
      if (lapEvent === 'lap' && c.lap >= CONFIG.laps && !c.finished) this.finishCar(c);
    });
    // Positions by race distance.
    const order = [...this.cars].sort((a, b) => b.raceDistance - a.raceDistance);
    order.forEach((c, i) => { c.position = i + 1; });
    engineSound(p.speed, true);
    updateHud(this);
    if (p.finished) this.endRace();
  }

  finishCar(c) {
    c.finished = true;
    c.finishTime = this.raceMs;
    this.finishedCount++;
  }

  endRace() {
    this.state = 'finished';
    engineSound(0, false);
    finishJingle();
    showResults(this);
    if (this.onRaceEnd) this.onRaceEnd(this);
  }

  playerInput() {
    const k = this.keys;
    return {
      throttle: !!(k.ArrowUp || k.KeyW),
      brake: !!(k.ArrowDown || k.KeyS),
      steer: (k.ArrowLeft || k.KeyA ? -1 : 0) + (k.ArrowRight || k.KeyD ? 1 : 0),
      nitro: !!k.Space,
    };
  }

  render() {
    const ctx = this.ctx;
    const p = this.cars[this.playerIndex];
    if (!p) return;
    const view = { camX: p.x, camY: p.y, zoom: CONFIG.cameraZoom, w: this.canvas.width, h: this.canvas.height };
    drawGround(ctx, this.track, view);
    drawTrack(ctx, this.track, this.geo, view);
    drawCars(ctx, this.cars, view, this.playerIndex);
    drawMinimap(this.minimap, this.geo, this.cars, this.playerIndex, this.track);
    // Night track: headlight glow around the player.
    if (this.track.theme === 'night' && this.state !== 'menu') {
      const g = ctx.createRadialGradient(this.canvas.width / 2, this.canvas.height / 2, 60, this.canvas.width / 2, this.canvas.height / 2, 420);
      g.addColorStop(0, 'rgba(255,240,180,0.10)');
      g.addColorStop(1, 'rgba(0,0,20,0.28)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  frame(now) {
    const dt = Math.min(0.05, (now - this.lastTick) / 1000 || 0.016);
    this.lastTick = now;
    if (this.state === 'racing' || this.state === 'countdown') this.step(dt);
    if (this.state !== 'menu') this.render();
    requestAnimationFrame((t) => this.frame(t));
  }

  backToMenu() {
    this.state = 'menu';
    engineSound(0, false);
    showHud(false);
    hideResults();
    showMenu(true);
  }
}
