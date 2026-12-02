// APEX RUSH — central tuning constants. One job: every number the game balances on.
export const CONFIG = {
  laps: 5,
  racers: 8,
  trackHalfWidth: 30,
  // Physics (world units are ~metres; speeds stored in units/second, shown as km/h x 3.6 / 2.2).
  playerTopSpeed: 96,
  aiTopSpeed: 93,
  accel: 46,
  brake: 95,
  reverseTop: 22,
  grip: 3.4,
  offTrackGrip: 1.4,
  offTrackCap: 42,
  driftGrip: 1.15,
  nitroBoost: 34,
  nitroDrain: 55,
  nitroGainDrift: 34,
  slipstreamBonus: 7,
  // Camera + canvas
  canvasWidth: 1280,
  canvasHeight: 800,
  cameraZoom: 0.92,
  // Race
  countdownMs: 3000,
  bestLapBonusToast: 'REM AWAL! +KECEPATAN KELUAR',
};
export const kmh = (unitsPerSecond) => Math.round(unitsPerSecond * 3.1);
export function formatTime(ms) {
  if (ms == null || !isFinite(ms)) return '--:--.--';
  const total = Math.max(0, ms) / 1000;
  const m = Math.floor(total / 60);
  const s = total - m * 60;
  return `${m}:${s.toFixed(2).padStart(5, '0')}`;
}
