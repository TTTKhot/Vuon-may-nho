/**
 * Shared Canvas 2D Game Widgets for Option B:
 * - Act 1: Chunky 3D Wooden/Candy Progress Bar (Cut the Rope / Toca Boca style)
 * - Act 3: Warm Cream Watercolor Paper (Florence style)
 */

export function drawRoundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function drawWoodenProgressBar(ctx, {
  x = 34,
  y = 56,
  w = 322,
  h = 40,
  progress = 0,
  iconImg = null,
  rightOrbColor = null,
  time = 0
} = {}) {
  const p = Math.max(0, Math.min(1, progress));
  ctx.save();

  // Subtle decorative little leaves on ends (like concept_style_1_chubby_glow)
  ctx.fillStyle = '#7bd354';
  ctx.strokeStyle = '#3d2516';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(x + 4, y + h - 4, 11, 6, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(x + w - 6, y + 6, 10, 5.5, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Drop shadow under wooden bar
  ctx.fillStyle = 'rgba(61, 30, 54, 0.2)';
  drawRoundRect(ctx, x, y + 5, w, h, h / 2);
  ctx.fill();

  // Outer warm wooden rim
  const woodGrad = ctx.createLinearGradient(x, y, x, y + h);
  woodGrad.addColorStop(0, '#c68b59');
  woodGrad.addColorStop(0.5, '#9c6644');
  woodGrad.addColorStop(1, '#7f4f24');
  ctx.fillStyle = woodGrad;
  ctx.strokeStyle = '#4f2b0d';
  ctx.lineWidth = 3;
  drawRoundRect(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.stroke();

  // Inner carved trough
  const innerX = x + 36;
  const innerY = y + 9;
  const innerW = w - (rightOrbColor ? 76 : 48);
  const innerH = h - 18;

  ctx.fillStyle = '#5c3416';
  drawRoundRect(ctx, innerX, innerY, innerW, innerH, innerH / 2);
  ctx.fill();

  // Glossy jelly fill inside trough
  if (p > 0.01) {
    const fillW = Math.max(innerH, innerW * p);
    const fillGrad = ctx.createLinearGradient(innerX, innerY, innerX + innerW, innerY);
    fillGrad.addColorStop(0, '#ff85a1');
    fillGrad.addColorStop(0.55, '#ff5d8f');
    fillGrad.addColorStop(1, '#ffd166');
    ctx.fillStyle = fillGrad;
    drawRoundRect(ctx, innerX + 2, innerY + 2, Math.max(innerH - 4, fillW - 4), innerH - 4, (innerH - 4) / 2);
    ctx.fill();

    // Candy highlight streak
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    drawRoundRect(ctx, innerX + 6, innerY + 4, Math.max(8, fillW - 14), 5, 2.5);
    ctx.fill();
  }

  // Left circular wooden/gold badge with sprite or glowing heart
  const badgeR = h * 0.56;
  const bx = x + badgeR - 4;
  const by = y + h / 2;

  ctx.fillStyle = '#fff5d6';
  ctx.strokeStyle = '#7f4f24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(bx, by, badgeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (iconImg) {
    ctx.drawImage(iconImg, bx - badgeR * 0.72, by - badgeR * 0.72, badgeR * 1.44, badgeR * 1.44);
  } else {
    const pulse = 1 + Math.sin(time * 4) * 0.08;
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#ff5d8f';
    ctx.beginPath();
    ctx.arc(-4.5, -2, 5.5, 0, Math.PI * 2);
    ctx.arc(4.5, -2, 5.5, 0, Math.PI * 2);
    ctx.moveTo(-9.5, 0);
    ctx.lineTo(0, 10);
    ctx.lineTo(9.5, 0);
    ctx.fill();
    ctx.restore();
  }

  // Optional right traffic light gem (used in SneakyFarmer)
  if (rightOrbColor) {
    const ox = x + w - 20;
    const oy = y + h / 2;
    ctx.fillStyle = rightOrbColor;
    ctx.strokeStyle = '#fffafb';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(ox, oy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

export function drawFlorencePaper(ctx, width = 390, height = 844, time = 0) {
  ctx.save();
  const base = ctx.createLinearGradient(0, 0, 0, height);
  base.addColorStop(0, '#fcf7ef');
  base.addColorStop(0.55, '#faf1e6');
  base.addColorStop(1, '#f7ebdc');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);

  // Gentle watercolor washes
  const washes = [
    { x: width * 0.2, y: height * 0.22, r: 160, c: 'rgba(255, 198, 212, 0.22)' },
    { x: width * 0.82, y: height * 0.36, r: 150, c: 'rgba(255, 224, 178, 0.24)' },
    { x: width * 0.35, y: height * 0.78, r: 175, c: 'rgba(255, 214, 224, 0.2)' }
  ];
  washes.forEach((w, idx) => {
    const dx = Math.sin(time * 0.4 + idx) * 8;
    const dy = Math.cos(time * 0.35 + idx) * 8;
    const grad = ctx.createRadialGradient(w.x + dx, w.y + dy, 10, w.x + dx, w.y + dy, w.r);
    grad.addColorStop(0, w.c);
    grad.addColorStop(1, 'rgba(252, 247, 239, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(w.x + dx, w.y + dy, w.r, 0, Math.PI * 2);
    ctx.fill();
  });

  // Subtle paper frame margin
  ctx.strokeStyle = 'rgba(182, 148, 122, 0.22)';
  ctx.lineWidth = 2;
  drawRoundRect(ctx, 14, 14, width - 28, height - 28, 22);
  ctx.stroke();

  ctx.restore();
}
