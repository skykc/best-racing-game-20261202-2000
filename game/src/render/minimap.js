// APEX RUSH — minimap: the whole track loop, start line and every car as a dot.
import { CONFIG } from '../config.js';

export function drawMinimap(canvas, geo, cars, playerIndex, track) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(10,14,22,0.9)';
  ctx.fillRect(0, 0, w, h);
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of geo.samples) {
    if (p[0] < minX) minX = p[0];
    if (p[0] > maxX) maxX = p[0];
    if (p[1] < minY) minY = p[1];
    if (p[1] > maxY) maxY = p[1];
  }
  const scale = Math.min((w - 24) / (maxX - minX), (h - 24) / (maxY - minY));
  const ox = (w - (maxX - minX) * scale) / 2 - minX * scale;
  const oy = (h - (maxY - minY) * scale) / 2 - minY * scale;
  const X = (x) => x * scale + ox, Y = (y) => y * scale + oy;
  ctx.strokeStyle = track.asphalt;
  ctx.lineWidth = 7;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  geo.samples.forEach((p, i) => { if (i === 0) ctx.moveTo(X(p[0]), Y(p[1])); else ctx.lineTo(X(p[0]), Y(p[1])); });
  ctx.closePath();
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Start line.
  const s0 = geo.samples[0];
  ctx.fillStyle = '#ffd23f';
  ctx.fillRect(X(s0[0]) - 4, Y(s0[1]) - 4, 8, 8);
  // Cars.
  cars.forEach((c, i) => {
    ctx.fillStyle = i === playerIndex ? '#ffd23f' : c.car.color;
    ctx.beginPath();
    ctx.arc(X(c.x), Y(c.y), i === playerIndex ? 5 : 3.5, 0, Math.PI * 2);
    ctx.fill();
    if (i === playerIndex) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke(); }
  });
}
