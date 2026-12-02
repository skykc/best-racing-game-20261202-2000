// APEX RUSH — HUD: lap, position, speed, times, nitro/drift meters, toasts, banner.
import { CONFIG, kmh, formatTime } from '../config.js';

const $ = (id) => document.getElementById(id);
let toastTimer = null;

export function showHud(show) {
  $('hud').classList.toggle('hidden', !show);
}

export function updateHud(race) {
  const p = race.cars[race.playerIndex];
  const lapShown = Math.min(p.lap + 1, CONFIG.laps);
  $('hud-lap').textContent = `LAP ${lapShown}/${CONFIG.laps}`;
  $('hud-pos').textContent = `POS ${p.position}/${race.cars.length}`;
  const leader = [...race.cars].sort((a, b) => b.raceDistance - a.raceDistance)[0];
  const gap = (leader.raceDistance - p.raceDistance) / 60;
  $('hud-gap').textContent = leader === p ? 'P1 — MEMIMPIN' : `+${gap.toFixed(2)}s DARI P1`;
  $('hud-track').textContent = `${race.track.name} · ${race.track.lengthLabel}`;
  $('hud-time').textContent = formatTime(race.raceMs);
  $('hud-best').textContent = formatTime(p.bestLapMs);
  $('hud-speed').textContent = String(kmh(Math.abs(p.speed)));
  $('hud-car').textContent = p.car.name;
  $('hud-tyre').textContent = `BAN ${p.car.tyre}`;
  $('hud-gear').textContent = p.drifting ? 'DRIFT!' : p.offTrack ? 'OFF-TRACK!' : p.slipstream ? 'SLIPSTREAM!' : `GIGI ${Math.min(6, 1 + Math.floor(Math.abs(p.speed) / 17))}`;
  $('nitro-fill').style.width = `${Math.round((p.nitro / p.car.nitro) * 100)}%`;
  $('nitro-pct').textContent = `${Math.round((p.nitro / p.car.nitro) * 100)}%`;
  $('drift-fill').style.width = `${Math.round(p.drift)}%`;
  $('drift-pct').textContent = `${Math.round(p.drift)}%`;
}

export function toast(msg, ms = 1800) {
  const el = $('hud-toast');
  el.textContent = msg;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.textContent = ''; }, ms);
}

export function banner(text, ms = 0) {
  $('hud-banner').textContent = text;
  if (ms > 0) setTimeout(() => { if ($('hud-banner').textContent === text) $('hud-banner').textContent = ''; }, ms);
}

export function showResults(race) {
  const table = $('results-table');
  const rows = [...race.cars].sort((a, b) => (b.finished ? 1 : 0) - (a.finished ? 1 : 0) || b.raceDistance - a.raceDistance);
  table.innerHTML = rows.map((c, i) => {
    const time = c.finishTime != null ? formatTime(c.finishTime) : `LAP ${Math.min(c.lap + 1, CONFIG.laps)}/${CONFIG.laps}`;
    return `<div class="row${c === race.cars[race.playerIndex] ? ' me' : ''}"><span>${i + 1}. ${c.driver} — ${c.car.name}</span><span>${time}</span></div>`;
  }).join('');
  $('results-title').textContent = race.cars[race.playerIndex].position === 1 ? '🏆 MENANG! JUARA 1' : `FINISH — POSISI ${race.cars[race.playerIndex].position}`;
  $('results').classList.remove('hidden');
}

export function hideResults() {
  $('results').classList.add('hidden');
}
