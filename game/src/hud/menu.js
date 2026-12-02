// APEX RUSH — menu: track picker, garage car picker with stats, start button.
import { TRACKS } from '../tracks/trackData.js';
import { CARS } from '../cars/carData.js';

let selectedTrack = TRACKS[0].id;
let selectedCar = CARS[0].id;

export function getSelection() {
  return { trackId: selectedTrack, carId: selectedCar };
}
export function setSelection(trackId, carId) {
  if (trackId) selectedTrack = trackId;
  if (carId) selectedCar = carId;
}

function statBar(v, max) {
  return `<span class="stat-bar"><i style="width:${Math.round((v / max) * 100)}%"></i></span>`;
}

export function buildMenu(onStart) {
  const trackList = document.getElementById('track-list');
  trackList.innerHTML = TRACKS.map((t) => `
    <div class="track-card${t.id === selectedTrack ? ' selected' : ''}" data-track="${t.id}">
      <b>${t.name}</b> &nbsp;·&nbsp; ${t.lengthLabel} &nbsp;·&nbsp; ${t.difficulty}<br>
      <span class="desc">${t.tagline}<br>${t.corners}</span>
    </div>`).join('');
  const carList = document.getElementById('car-list');
  const renderCars = () => {
    carList.innerHTML = CARS.map((c) => `
      <div class="car-card${c.id === selectedCar ? ' selected' : ''}" data-car="${c.id}">
        <span class="car-swatch" style="background:${c.color}"></span><b>${c.name}</b> &nbsp;·&nbsp; BAN ${c.tyre}<br>
        <span class="desc">${c.desc}</span>
      </div>`).join('');
  };
  const renderStats = () => {
    const c = CARS.find((x) => x.id === selectedCar);
    document.getElementById('car-stats').innerHTML =
      `<b>${c.name}</b> — ${c.desc}<br>` +
      `TOP SPEED ${statBar(c.topSpeed, 105)} ${Math.round(c.topSpeed * 3.1)} km/h<br>` +
      `AKSELERASI ${statBar(c.accel, 56)}<br>` +
      `GRIP ${statBar(c.grip, 4.2)}<br>` +
      `TANGKI NITRO ${statBar(c.nitro, 110)}`;
  };
  renderCars();
  renderStats();
  trackList.querySelectorAll('.track-card').forEach((el) => {
    el.addEventListener('click', () => {
      selectedTrack = el.dataset.track;
      trackList.querySelectorAll('.track-card').forEach((x) => x.classList.toggle('selected', x === el));
    });
  });
  carList.querySelectorAll('.car-card').forEach((el) => {
    el.addEventListener('click', () => {
      selectedCar = el.dataset.car;
      renderCars();
      renderStats();
      carList.querySelectorAll('.car-card').forEach((x) => {
        x.addEventListener('click', () => {
          selectedCar = x.dataset.car;
          renderCars();
          renderStats();
        });
      });
    });
  });
  document.getElementById('start-btn').addEventListener('click', onStart);
}

export function showMenu(show) {
  document.getElementById('menu').classList.toggle('hidden', !show);
}
