// APEX RUSH — track geometry: Catmull-Rom smoothing of the control points into a
// dense closed loop, plus the queries physics and AI need (nearest point, curvature).
import { CONFIG } from '../config.js';
import { clamp } from '../util/random.js';

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return [
    0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
    0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
  ];
}

export function buildTrackGeometry(track) {
  const pts = track.points;
  const samples = [];
  const perSeg = 26;
  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[(i - 1 + pts.length) % pts.length];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    const p3 = pts[(i + 2) % pts.length];
    for (let k = 0; k < perSeg; k++) samples.push(catmullRom(p0, p1, p2, p3, k / perSeg));
  }
  const n = samples.length;
  const cum = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) {
    const a = samples[i], b = samples[(i + 1) % n];
    cum[i + 1] = cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  const total = cum[n];
  // Curvature per sample: heading change over a look-ahead window.
  const curve = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const a = samples[(i - 6 + n) % n], b = samples[i], c = samples[(i + 6) % n];
    const h1 = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const h2 = Math.atan2(c[1] - b[1], c[0] - b[0]);
    let d = h2 - h1;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    curve[i] = Math.abs(d);
  }
  return { samples, cum, total, curve, n };
}

// Nearest centreline sample to (x, y). Returns { index, s (arc length), dist, nx, ny }.
export function nearestOnTrack(geo, x, y, hintIndex = 0) {
  // Local search around the hint first (cars move continuously), fall back to full scan.
  let best = -1, bestD = Infinity;
  const window = 60;
  for (let k = -window; k <= window; k++) {
    const i = (hintIndex + k + geo.n) % geo.n;
    const p = geo.samples[i];
    const d = (p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y);
    if (d < bestD) { bestD = d; best = i; }
  }
  if (bestD > (CONFIG.trackHalfWidth + 220) ** 2) {
    for (let i = 0; i < geo.n; i++) {
      const p = geo.samples[i];
      const d = (p[0] - x) * (p[0] - x) + (p[1] - y) * (p[1] - y);
      if (d < bestD) { bestD = d; best = i; }
    }
  }
  const p = geo.samples[best];
  return { index: best, s: geo.cum[best], dist: Math.sqrt(bestD), nx: p[0], ny: p[1] };
}

// Point on the centreline at arc length s (wraps around the loop).
export function pointAtS(geo, s) {
  const total = geo.total;
  let t = ((s % total) + total) % total;
  let lo = 0, hi = geo.n;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (geo.cum[mid] < t) lo = mid + 1; else hi = mid;
  }
  const i = Math.max(0, lo - 1);
  const segLen = geo.cum[i + 1] - geo.cum[i] || 1;
  const f = clamp((t - geo.cum[i]) / segLen, 0, 1);
  const a = geo.samples[i], b = geo.samples[(i + 1) % geo.n];
  return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, index: i, heading: Math.atan2(b[1] - a[1], b[0] - a[0]) };
}

// Max curvature ahead of arc length s, over the next `ahead` units: decides braking.
export function curvatureAhead(geo, s, ahead) {
  const total = geo.total;
  let max = 0;
  const steps = 14;
  for (let k = 0; k < steps; k++) {
    const idx = pointAtS(geo, s + (ahead * k) / steps).index;
    if (geo.curve[idx] > max) max = geo.curve[idx];
  }
  return max;
}
