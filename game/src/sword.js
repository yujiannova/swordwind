// The sword rider, seen from behind and slightly above: a robed figure
// standing on a long glowing blade, robes and ribbons streaming in the wind.

export function drawSwordTrail(ctx, trail) {
  for (let i = 0; i < trail.length; i++) {
    const p = trail[i];
    const f = i / trail.length;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, 30 * f + 3, 7 * f + 1.5, p.bank * 0.5, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(150,230,235,${0.13 * f})`;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(p.x + Math.sin(i * 2.7) * 26 * f, p.y + Math.cos(i * 3.1) * 12 * f, 2.6 * f + 0.6, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,233,184,${0.75 * f})`;
    ctx.fill();
  }
}

export function drawSwordRider(ctx, x, y, bank, t, dashing) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 2.6) * 4);
  ctx.rotate(bank * 0.34);
  const flutter = Math.sin(t * 9) * 5;
  const flutter2 = Math.cos(t * 7.3) * 6;

  // Blade glow and the long sword itself, tip pointing away from camera.
  const glow = ctx.createRadialGradient(0, 40, 4, 0, 40, 150);
  glow.addColorStop(0, dashing ? 'rgba(170,245,255,0.42)' : 'rgba(140,225,235,0.28)');
  glow.addColorStop(1, 'rgba(140,225,235,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.ellipse(0, 40, 150, 150, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, -164);
  ctx.quadraticCurveTo(17, -40, 13, 96);
  ctx.lineTo(5, 126);
  ctx.lineTo(-5, 126);
  ctx.lineTo(-13, 96);
  ctx.quadraticCurveTo(-17, -40, 0, -164);
  ctx.closePath();
  const steel = ctx.createLinearGradient(-14, 0, 14, 0);
  steel.addColorStop(0, '#7fa8bc');
  steel.addColorStop(0.42, '#eaf6fb');
  steel.addColorStop(0.55, '#ffffff');
  steel.addColorStop(1, '#5d86a0');
  ctx.fillStyle = steel;
  ctx.fill();
  ctx.strokeStyle = 'rgba(210,245,255,0.9)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -156);
  ctx.lineTo(0, 118);
  ctx.strokeStyle = 'rgba(90,150,180,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Etched cloud pattern near the tip.
  ctx.strokeStyle = 'rgba(201,164,92,0.85)';
  ctx.lineWidth = 2.4;
  for (const ey of [-132, -104]) {
    ctx.beginPath();
    ctx.arc(-4, ey, 6, Math.PI * 0.2, Math.PI * 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(5, ey + 8, 5, Math.PI * 1.1, Math.PI * 2.4);
    ctx.stroke();
  }
  // Guard and tassel at the near end.
  ctx.fillStyle = '#a87f3d';
  ctx.beginPath();
  ctx.ellipse(0, 124, 23, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 130);
  ctx.quadraticCurveTo(8 + flutter, 154, 2 + flutter2, 182);
  ctx.stroke();
  ctx.fillStyle = '#e8b84b';
  ctx.beginPath();
  ctx.arc(0, 132, 6, 0, Math.PI * 2);
  ctx.fill();

  // Streaming outer robe, two great sleeves of cloth either side.
  robeWing(ctx, -1, flutter, '#e9f2ef', '#9fc4bd');
  robeWing(ctx, 1, flutter2, '#f4f7f1', '#a9cbc2');

  // Torso robe tapering to the waist sash.
  ctx.beginPath();
  ctx.moveTo(-30, 66);
  ctx.quadraticCurveTo(-40, 6, -24, -38);
  ctx.quadraticCurveTo(0, -50, 24, -38);
  ctx.quadraticCurveTo(40, 6, 30, 66);
  ctx.quadraticCurveTo(0, 80, -30, 66);
  ctx.closePath();
  const robe = ctx.createLinearGradient(-40, 0, 40, 0);
  robe.addColorStop(0, '#b9d4cc');
  robe.addColorStop(0.5, '#f7faf4');
  robe.addColorStop(1, '#a3c6bc');
  ctx.fillStyle = robe;
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,120,115,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Teal collar V and a gold cloud motif on the back.
  ctx.beginPath();
  ctx.moveTo(-20, -42);
  ctx.lineTo(0, -12);
  ctx.lineTo(20, -42);
  ctx.lineTo(13, -46);
  ctx.lineTo(0, -24);
  ctx.lineTo(-13, -46);
  ctx.closePath();
  ctx.fillStyle = '#1e5a63';
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,164,92,0.9)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(-8, 22, 11, Math.PI * 0.15, Math.PI * 1.45);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(9, 30, 9, Math.PI * 1.05, Math.PI * 2.35);
  ctx.stroke();

  // Crimson sash with two ribbons whipping behind.
  ctx.fillStyle = '#b03a2a';
  ctx.fillRect(-31, 52, 62, 13);
  ctx.fillStyle = '#e8b84b';
  ctx.fillRect(-31, 52, 62, 3);
  ribbon(ctx, -16, 64, -52 - flutter * 2, 138, '#c0392b');
  ribbon(ctx, 14, 64, 46 + flutter2 * 2, 146, '#d3543a');

  // Arms held out for balance, wide sleeves falling from the wrists.
  arm(ctx, -1, flutter);
  arm(ctx, 1, flutter2);

  // Boots planted along the blade.
  boot(ctx, -13, 74);
  boot(ctx, 13, 66);

  // Head, topknot with a gold pin, and long hair streaming back.
  ctx.beginPath();
  ctx.moveTo(-13, -58);
  ctx.quadraticCurveTo(-22 - flutter, -6, -14 + flutter2, 38);
  ctx.quadraticCurveTo(-6, 14, -3, -34);
  ctx.quadraticCurveTo(3, 16, 12 - flutter, 36);
  ctx.quadraticCurveTo(21 + flutter2, -8, 13, -58);
  ctx.quadraticCurveTo(0, -70, -13, -58);
  ctx.closePath();
  ctx.fillStyle = '#1c2430';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -62, 17, 0, Math.PI * 2);
  ctx.fillStyle = '#f0c8a8';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -70, 17, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(0, -58, -17, -70);
  ctx.closePath();
  ctx.fillStyle = '#1c2430';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -86, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8b84b';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-20, -90);
  ctx.lineTo(22, -84);
  ctx.stroke();
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.arc(23, -84, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ribbon(ctx, 0, -82, -34 - flutter * 2, -30, '#2e7f8c');

  ctx.restore();
}

function robeWing(ctx, side, flutter, light, shade) {
  ctx.beginPath();
  ctx.moveTo(side * 16, -30);
  ctx.quadraticCurveTo(side * 72, -8 + flutter, side * 94, 44 + flutter * 1.6);
  ctx.quadraticCurveTo(side * 60, 54, side * 46, 34);
  ctx.quadraticCurveTo(side * 56, 72 + flutter, side * 30, 84);
  ctx.quadraticCurveTo(side * 18, 60, side * 14, 8);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -30, side * 120, 90);
  g.addColorStop(0, light);
  g.addColorStop(1, shade);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,120,115,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function arm(ctx, side, flutter) {
  ctx.strokeStyle = '#eef5f0';
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(side * 22, -30);
  ctx.quadraticCurveTo(side * 62, -22 + flutter * 0.5, side * 92, -2 + flutter);
  ctx.stroke();
  ctx.strokeStyle = '#1e5a63';
  ctx.lineWidth = 15;
  ctx.beginPath();
  ctx.moveTo(side * 80, -8 + flutter * 0.8);
  ctx.lineTo(side * 92, -2 + flutter);
  ctx.stroke();
  ctx.fillStyle = '#f0c8a8';
  ctx.beginPath();
  ctx.arc(side * 98, 0 + flutter, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineCap = 'butt';
}

function boot(ctx, x, y) {
  ctx.fillStyle = '#22303e';
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 18);
  ctx.lineTo(x + 8, y - 18);
  ctx.lineTo(x + 9, y + 8);
  ctx.quadraticCurveTo(x + 16, y + 12, x + 8, y + 15);
  ctx.lineTo(x - 9, y + 15);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(x - 8, y - 20, 16, 4);
}

function ribbon(ctx, x, y, endX, endY, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo((x + endX) / 2 + 12, (y + endY) / 2, endX, endY);
  ctx.stroke();
  ctx.lineCap = 'butt';
}
