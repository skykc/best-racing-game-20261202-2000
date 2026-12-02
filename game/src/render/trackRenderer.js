// APEX RUSH — track rendering: ground, asphalt ribbon with curbs, start/finish
// line, corner decorations and crowd dots. One job: paint the world, not the cars.
import { CONFIG } from '../config.js';
import { pointAtS } from '../tracks/trackGeometry.js';

function tracePath(ctx, geo, offset) {
  ctx.beginPath();
  const n = geo.n;
  for (let i = 0; i <= n; i++) {
    const idx = i % n;
    const a = geo.samples[idx], b = geo.samples[(idx + 1) % n];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const x = a[0] + nx * offset, y = a[1] + ny * offset;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export function drawGround(ctx, track, view) {
  const { camX, camY, zoom, w, h } = view;
  ctx.fillStyle = track.ground;
  ctx.fillRect(0, 0, w, h);
  // Ground texture: seeded patches so the world does not look flat.
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-camX, -camY);
  for (let i = 0; i < 90; i++) {
    const gx = ((i * 397) % 2400) - 100, gy = ((i * 631) % 1600) - 100;
    ctx.fillStyle = i % 3 === 0 ? track.groundAlt : track.ground;
    ctx.globalAlpha = 0.22;
    ctx.beginPath(); ctx.arc(gx, gy, 26 + (i % 4) * 10, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

export function drawTrack(ctx, track, geo, view) {
  const { camX, camY, zoom, w, h } = view;
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-camX, -camY);

  // Outer grass/runoff edge, then asphalt, then centre dashed line.
  tracePath(ctx, geo, CONFIG.trackHalfWidth + 14);
  ctx.fillStyle = track.theme === 'night' ? '#0d1119' : '#20242c';
  ctx.fill();
  tracePath(ctx, geo, CONFIG.trackHalfWidth);
  ctx.fillStyle = track.asphalt;
  ctx.fill();

  // Curbs: alternating blocks hugging both edges (dashed strokes, offset by half a period).
  const curb = (offset) => {
    for (const [color, dashOffset] of [[track.curbA, 0], [track.curbB, 16]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 7;
      ctx.setLineDash([16, 16]);
      ctx.lineDashOffset = dashOffset;
      tracePath(ctx, geo, offset);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
  };
  curb(CONFIG.trackHalfWidth);
  curb(-CONFIG.trackHalfWidth);

  // Centre dashed line.
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([26, 30]);
  ctx.beginPath();
  geo.samples.forEach((p, i) => { if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); });
  ctx.closePath();
  ctx.stroke();
  ctx.setLineDash([]);

  drawStartLine(ctx, geo);
  drawCrowd(ctx, track, geo);
  ctx.restore();
}

function drawStartLine(ctx, geo) {
  const p = pointAtS(geo, 0);
  const hx = Math.cos(p.heading), hy = Math.sin(p.heading);
  const nx = -hy, ny = hx;
  const half = CONFIG.trackHalfWidth;
  const rows = 2, cols = 8;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const along = (r - 0.5) * 9;
      const across = -half + (c + 0.5) * ((half * 2) / cols);
      const x = p.x + hx * along + nx * across;
      const y = p.y + hy * along + ny * across;
      ctx.fillStyle = (r + c) % 2 === 0 ? '#ffffff' : '#111111';
      ctx.fillRect(x - 4, y - 4, 8, 8);
    }
  }
  // FINISH gantry banner above the line.
  ctx.save();
  ctx.translate(p.x + nx * 0, p.y + ny * 0);
  ctx.rotate(p.heading);
  ctx.fillStyle = '#111';
  ctx.fillRect(-6, -half - 26, 12, 10);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 15px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('FINISH', 0, -half - 32);
  ctx.restore();
}

function drawCrowd(ctx, track, geo) {
  // Spectator dots in grandstands at three corners.
  const spots = [0.18, 0.47, 0.78];
  for (const f of spots) {
    const p = pointAtS(geo, geo.total * f);
    // Grandstand base first, crowd dots on top of it.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(p.x - 70, p.y + 40, 140, 34);
    for (let i = 0; i < 46; i++) {
      const ox = ((i * 53) % 130) - 65, oy = 44 + ((i * 29) % 26);
      ctx.fillStyle = ['#ff5d5d', '#ffd23f', '#7df9ff', '#ffffff', '#ff9f1c'][i % 5];
      ctx.beginPath();
      ctx.arc(p.x + ox, p.y + oy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
