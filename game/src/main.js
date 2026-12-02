// APEX RUSH — boot: menu wiring, keyboard input, race start/restart, shot poses.
import { Race } from './game.js';
import { buildMenu, getSelection, showMenu } from './hud/menu.js';
import { showHud } from './hud/hud.js';
import { applyShotPose } from './demo.js';

const canvas = document.getElementById('game');
const race = new Race(canvas);
window.__race = race;

buildMenu(() => {
  const sel = getSelection();
  race.startRace(sel.trackId, sel.carId, { seed: (Date.now() % 100000) | 0 });
});

document.getElementById('again-btn').addEventListener('click', () => {
  const sel = getSelection();
  race.startRace(sel.trackId, sel.carId, { seed: (Date.now() % 100000) | 0 });
});
document.getElementById('menu-btn').addEventListener('click', () => race.backToMenu());

window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  race.keys[e.code] = true;
  if (e.code === 'KeyR' && race.state !== 'menu') {
    const sel = getSelection();
    race.startRace(sel.trackId, sel.carId, { seed: (Date.now() % 100000) | 0 });
  }
  if (e.code === 'KeyM') race.backToMenu();
});
window.addEventListener('keyup', (e) => { race.keys[e.code] = false; });
canvas.addEventListener('pointerdown', () => {
  // Click the canvas to toggle throttle for mouse-only players.
  race.keys.ArrowUp = !race.keys.ArrowUp;
});

// Screenshot poses (?shot=cover|drift|night|menu) run instead of the menu.
const params = new URLSearchParams(window.location.search);
const posed = applyShotPose(race, params);
if (!posed) {
  showMenu(true);
  showHud(false);
  window.__shotReady = true;
}

requestAnimationFrame((t) => race.frame(t));
