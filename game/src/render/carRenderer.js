// APEX RUSH — car rendering: five distinct silhouettes, skid marks, nitro flames,
// speed lines and position badges. One job: paint the cars and their motion.
function drawBody(ctx, car, isPlayer) {
  const L = 46, W = 24;
  ctx.save();
  if (car.silhouette === 'f1') {
    // Open-wheel: narrow body, exposed wheels, big rear wing.
    ctx.fillStyle = car.dark; ctx.fillRect(-L / 2 - 4, -W / 2 - 2, 10, 6); ctx.fillRect(-L / 2 - 4, W / 2 - 4, 10, 6);
    ctx.fillRect(L / 2 - 8, -W / 2 - 2, 10, 6); ctx.fillRect(L / 2 - 8, W / 2 - 4, 10, 6);
    ctx.fillStyle = car.color;
    ctx.beginPath(); ctx.moveTo(L / 2, 0); ctx.lineTo(L / 2 - 14, -7); ctx.lineTo(-L / 2 + 6, -6); ctx.lineTo(-L / 2 + 6, 6); ctx.lineTo(L / 2 - 14, 7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = car.dark; ctx.fillRect(-L / 2 - 2, -W / 2 - 1, 5, W + 2);
  } else if (car.silhouette === 'truck') {
    ctx.fillStyle = car.color; ctx.fillRect(-L / 2, -W / 2, L, W);
    ctx.fillStyle = '#dfe6f2'; ctx.fillRect(L / 2 - 14, -W / 2 + 4, 10, W - 8);
    ctx.fillStyle = car.dark; ctx.fillRect(-L / 2, -W / 2 + 3, 12, W - 6);
  } else if (car.silhouette === 'hatch') {
    ctx.fillStyle = car.color;
    ctx.beginPath(); ctx.moveTo(L / 2 - 4, -W / 2 + 3); ctx.quadraticCurveTo(L / 2 + 2, 0, L / 2 - 4, W / 2 - 3);
    ctx.lineTo(-L / 2 + 4, W / 2 - 2); ctx.quadraticCurveTo(-L / 2 - 3, 0, -L / 2 + 4, -W / 2 + 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1b2436'; ctx.fillRect(-2, -W / 2 + 4, 12, W - 8);
  } else if (car.silhouette === 'muscle') {
    ctx.fillStyle = car.color;
    ctx.beginPath(); ctx.moveTo(L / 2, -4); ctx.lineTo(L / 2 - 8, -W / 2 + 2); ctx.lineTo(-L / 2 + 8, -W / 2 + 2);
    ctx.lineTo(-L / 2, 0); ctx.lineTo(-L / 2 + 8, W / 2 - 2); ctx.lineTo(L / 2 - 8, W / 2 - 2); ctx.lineTo(L / 2, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1b2436'; ctx.fillRect(-6, -W / 2 + 5, 16, W - 10);
    ctx.fillStyle = car.dark; ctx.fillRect(L / 2 - 12, -3, 8, 6);
  } else {
    // GT coupe (default): long bonnet, cabin, rear wing.
    ctx.fillStyle = car.color;
    ctx.beginPath(); ctx.moveTo(L / 2, 0); ctx.lineTo(L / 2 - 10, -W / 2 + 3); ctx.lineTo(-L / 2 + 10, -W / 2 + 3);
    ctx.lineTo(-L / 2, 0); ctx.lineTo(-L / 2 + 10, W / 2 - 3); ctx.lineTo(L / 2 - 10, W / 2 - 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1b2436'; ctx.fillRect(-4, -W / 2 + 5, 14, W - 10);
    ctx.fillStyle = car.dark; ctx.fillRect(-L / 2 - 1, -W / 2, 4, W);
  }
  // Windshield + headlights.
  ctx.fillStyle = '#bfe9ff'; ctx.fillRect(L / 2 - 6, -3, 4, 6);
  ctx.fillStyle = isPlayer ? '#ffd23f' : 'rgba(255,255,255,0.85)';
  ctx.beginPath(); ctx.arc(L / 2 - 2, 0, isPlayer ? 5 : 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawCars(ctx, cars, view, playerIndex) {
  const { camX, camY, zoom, w, h } = view;
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-camX, -camY);

  // Skid marks first (under the cars).
  ctx.strokeStyle = 'rgba(20,20,20,0.55)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const c of cars) {
    for (const s of c.skids) {
      ctx.globalAlpha = Math.max(0, s.life) * 0.6;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + 2, s.y + 2); ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;

  // Speed lines behind fast cars.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (const c of cars) {
    if (Math.abs(c.speed) < 55) continue;
    const hx = Math.cos(c.heading), hy = Math.sin(c.heading);
    for (let k = 0; k < 3; k++) {
      const bx = c.x - hx * (30 + k * 14), by = c.y - hy * (30 + k * 14) + (k - 1) * 10;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - hx * 22, by - hy * 22); ctx.stroke();
    }
  }

  cars.forEach((c, i) => {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.heading);
    // Nitro flame: longer and brighter so it reads in a still frame.
    if (c._nitroFlame) {
      ctx.fillStyle = '#ff9f1c';
      ctx.beginPath(); ctx.moveTo(-24, -7); ctx.lineTo(-46, 0); ctx.lineTo(-24, 7); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7df9ff';
      ctx.beginPath(); ctx.moveTo(-24, -4); ctx.lineTo(-38, 0); ctx.lineTo(-24, 4); ctx.closePath(); ctx.fill();
    }
    // Player outline so the eye finds its car instantly.
    if (i === playerIndex) {
      ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, 30, 18, 0, 0, Math.PI * 2); ctx.stroke();
    }
    drawBody(ctx, c.car, i === playerIndex);
    ctx.restore();
    // Position badge above each car.
    ctx.fillStyle = i === playerIndex ? '#ffd23f' : 'rgba(255,255,255,0.9)';
    ctx.font = 'bold 15px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`P${c.position || i + 1}`, c.x, c.y - 30);
  });
  ctx.restore();
}
