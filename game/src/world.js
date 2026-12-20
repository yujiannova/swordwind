// Swordwind world painting: dawn sky, layered ridges, cloud sea, river
// valley, floating isles with pavilions, lantern gates, orbs and storm rocks.
// Everything is drawn with canvas paths — no images, no network.

export const VIEW = { w: 1280, h: 800, horizon: 336, cx: 640, cy: 402 };

function seeded(seed) {
  let s = seed;
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
}

// Fixed ridge silhouettes so the terrain reads the same on every flight.
function ridgePoints(seed, base, amp, step) {
  const rand = seeded(seed);
  const pts = [];
  for (let x = -80; x <= VIEW.w + 80; x += step) {
    pts.push([x, base - amp * (0.35 + rand() * 0.85) - Math.sin(x / 190 + seed) * amp * 0.22]);
  }
  return pts;
}
const FAR_RIDGE = ridgePoints(731, 352, 128, 92);
const MID_RIDGE = ridgePoints(419, 392, 104, 74);
const NEAR_RIDGE = ridgePoints(977, 452, 88, 58);

function paintRidge(ctx, pts, fill, snow) {
  ctx.beginPath();
  ctx.moveTo(-80, VIEW.horizon + 160);
  for (const [x, y] of pts) ctx.lineTo(x, y);
  ctx.lineTo(VIEW.w + 80, VIEW.horizon + 160);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (!snow) return;
  ctx.fillStyle = snow;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    if (y > pts[i - 1][1] || y > pts[i + 1][1]) continue;
    ctx.beginPath();
    ctx.moveTo(x - 26, y + 30);
    ctx.lineTo(x, y + 2);
    ctx.lineTo(x + 26, y + 30);
    ctx.lineTo(x + 9, y + 21);
    ctx.lineTo(x, y + 31);
    ctx.lineTo(x - 11, y + 20);
    ctx.closePath();
    ctx.fill();
  }
}

export function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#1d3464');
  g.addColorStop(0.34, '#38688c');
  g.addColorStop(0.52, '#7fb0b4');
  g.addColorStop(0.62, '#f2c48d');
  g.addColorStop(0.72, '#e8a877');
  g.addColorStop(1, '#33566b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);

  // Low sun with a halo, sitting just above the far ridge.
  const sunX = 952, sunY = 292;
  const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 240);
  halo.addColorStop(0, 'rgba(255,236,190,0.95)');
  halo.addColorStop(0.22, 'rgba(255,205,140,0.55)');
  halo.addColorStop(1, 'rgba(255,190,120,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 260, sunY - 260, 520, 520);
  ctx.beginPath();
  ctx.arc(sunX, sunY, 42, 0, Math.PI * 2);
  ctx.fillStyle = '#fff0cd';
  ctx.fill();

  // Thin dawn stars fading near the top, plus a pale crescent.
  const rand = seeded(53);
  ctx.fillStyle = 'rgba(230,240,255,0.75)';
  for (let i = 0; i < 70; i++) {
    const x = rand() * VIEW.w, y = rand() * 190;
    ctx.globalAlpha = 0.25 + rand() * 0.6 * (1 - y / 220);
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.arc(360, 66, 24, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(240,246,255,0.92)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(373, 59, 21, 0, Math.PI * 2);
  ctx.fillStyle = '#233c6b';
  ctx.fill();

  // Slow drifting high cloud bands.
  ctx.fillStyle = 'rgba(255,226,196,0.20)';
  for (let i = 0; i < 6; i++) {
    const y = 96 + i * 44;
    const x = ((i * 317 + t * (4 + i * 1.6)) % (VIEW.w + 520)) - 260;
    cloudBand(ctx, x, y, 300 + i * 36, 15 + i * 2);
  }
}

function cloudBand(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.ellipse(x, y, w / 2, h, 0, 0, Math.PI * 2);
  ctx.ellipse(x - w / 4, y + h * 0.4, w / 3, h * 0.75, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w / 4, y + h * 0.35, w / 3.2, h * 0.7, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawTerrain(ctx, drift) {
  paintRidge(ctx, FAR_RIDGE, '#4a6d8f', 'rgba(244,248,255,0.92)');
  paintRidge(ctx, MID_RIDGE, '#2e5468', 'rgba(226,238,246,0.75)');

  // The valley floor: dark teal land falling away under the cloud sea,
  // with a river ribbon winding toward the horizon.
  const floor = ctx.createLinearGradient(0, VIEW.horizon, 0, VIEW.h);
  floor.addColorStop(0, '#7d9a8d');
  floor.addColorStop(0.35, '#3d6b63');
  floor.addColorStop(1, '#17382f');
  ctx.fillStyle = floor;
  ctx.fillRect(0, VIEW.horizon + 58, VIEW.w, VIEW.h - VIEW.horizon);

  ctx.beginPath();
  const sway = Math.sin(drift * 0.35) * 26;
  ctx.moveTo(VIEW.cx - 16 + sway, VIEW.horizon + 62);
  ctx.bezierCurveTo(VIEW.cx - 150, 520, VIEW.cx + 190, 620, VIEW.cx - 240, VIEW.h + 10);
  ctx.lineTo(VIEW.cx + 330, VIEW.h + 10);
  ctx.bezierCurveTo(VIEW.cx + 330, 620, VIEW.cx - 40, 515, VIEW.cx + 18 + sway, VIEW.horizon + 62);
  ctx.closePath();
  const river = ctx.createLinearGradient(0, VIEW.horizon, 0, VIEW.h);
  river.addColorStop(0, '#cfe8e2');
  river.addColorStop(0.5, '#7fb8bd');
  river.addColorStop(1, '#3f7f96');
  ctx.fillStyle = river;
  ctx.fill();

  // Field terraces either side of the river, scrolling with the flight.
  ctx.strokeStyle = 'rgba(214,232,190,0.30)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const y = 452 + i * 44 + (drift * 26 % 44);
    const spread = 120 + (y - 400) * 1.5;
    ctx.beginPath();
    ctx.moveTo(VIEW.cx - spread - 260, y);
    ctx.quadraticCurveTo(VIEW.cx - spread, y - 26, VIEW.cx - 70, y + 8);
    ctx.moveTo(VIEW.cx + 70, y + 8);
    ctx.quadraticCurveTo(VIEW.cx + spread, y - 26, VIEW.cx + spread + 260, y);
    ctx.stroke();
  }

  paintRidge(ctx, NEAR_RIDGE, 'rgba(24,52,58,0.88)', null);
}

export function drawCloudSea(ctx, t, speed) {
  // Rows of cloud puffs rushing past below; nearer rows are bigger/faster.
  for (let row = 0; row < 5; row++) {
    const yBase = 556 + row * 54;
    const scale = 0.42 + row * 0.26;
    const offset = (t * speed * (0.16 + row * 0.1)) % 340;
    ctx.fillStyle = row < 2 ? 'rgba(252,240,224,0.62)' : 'rgba(248,232,214,0.82)';
    for (let i = -1; i < 6; i++) {
      const x = i * 340 - offset + (row % 2) * 150;
      const y = yBase + Math.sin(i * 2.1 + row) * 9;
      cloudBand(ctx, x, y, 330 * scale, 30 * scale);
      cloudBand(ctx, x + 90 * scale, y + 14 * scale, 240 * scale, 24 * scale);
    }
  }
}

// A floating isle: inverted rock cone, pines, a red-roofed pavilion, lanterns.
export function drawFloatingIsle(ctx, x, y, s, t, seed) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 0.7 + seed) * 4 * s);
  ctx.scale(s, s);
  const rock = ctx.createLinearGradient(0, -30, 0, 150);
  rock.addColorStop(0, '#3c6a63');
  rock.addColorStop(0.4, '#274e4c');
  rock.addColorStop(1, '#12262e');
  ctx.beginPath();
  ctx.moveTo(-118, -18);
  ctx.quadraticCurveTo(-70, 60, -14, 138);
  ctx.quadraticCurveTo(2, 152, 16, 132);
  ctx.quadraticCurveTo(72, 52, 118, -18);
  ctx.quadraticCurveTo(0, -44, -118, -18);
  ctx.closePath();
  ctx.fillStyle = rock;
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,226,205,0.35)';
  ctx.lineWidth = 2;
  for (const fx of [-62, -26, 30, 66]) {
    ctx.beginPath();
    ctx.moveTo(fx, -6);
    ctx.quadraticCurveTo(fx * 0.55, 62, fx * 0.18, 122);
    ctx.stroke();
  }
  // Grassy crown.
  ctx.beginPath();
  ctx.ellipse(0, -22, 122, 30, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#4d8464';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -28, 104, 24, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#639a72';
  ctx.fill();

  drawPine(ctx, -78, -34, 1.0);
  drawPine(ctx, 84, -30, 0.8);
  drawPine(ctx, -44, -26, 0.62);

  // Pavilion: pillars, double-eaved vermilion roof, glowing lanterns.
  ctx.fillStyle = '#5a3b26';
  for (const px of [-34, -12, 12, 34]) ctx.fillRect(px - 3, -84, 6, 52);
  ctx.fillStyle = 'rgba(255,214,150,0.9)';
  ctx.fillRect(-30, -80, 60, 44);
  ctx.fillStyle = '#7c2d1c';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('云', 0, -50);
  roofTier(ctx, 0, -84, 118, 30);
  roofTier(ctx, 0, -112, 78, 24);
  ctx.fillStyle = '#c9a45c';
  ctx.fillRect(-2, -146, 4, 16);
  ctx.beginPath();
  ctx.arc(0, -150, 6, 0, Math.PI * 2);
  ctx.fill();
  lantern(ctx, -52, -64, 11, t);
  lantern(ctx, 52, -64, 11, t + 2);
  ctx.restore();
}

function roofTier(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.quadraticCurveTo(x - w / 4, y - h * 0.9, x, y - h);
  ctx.quadraticCurveTo(x + w / 4, y - h * 0.9, x + w / 2, y);
  ctx.quadraticCurveTo(x + w / 2 - 14, y - h * 0.28, x + w / 4, y - 2);
  ctx.lineTo(x - w / 4, y - 2);
  ctx.quadraticCurveTo(x - w / 2 + 14, y - h * 0.28, x - w / 2, y);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, y - h, 0, y);
  g.addColorStop(0, '#b84a2a');
  g.addColorStop(1, '#7c2d1c');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#e8b06a';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawPine(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#3d2c1e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(6, -34, 2, -62);
  ctx.stroke();
  ctx.fillStyle = '#1e4d3a';
  for (const [cx, cy, r] of [[-26, -58, 30], [24, -66, 34], [0, -88, 30], [-8, -44, 26]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, r, r * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(240,248,240,0.5)';
  for (const [cx, cy, r] of [[-26, -64, 17], [24, -72, 19], [0, -94, 16]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, r, r * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function lantern(ctx, x, y, r, t) {
  const glow = ctx.createRadialGradient(x, y, 1, x, y, r * 3.4);
  glow.addColorStop(0, 'rgba(255,214,140,0.85)');
  glow.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r * 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
  const body = ctx.createRadialGradient(x, y - r * 0.3, 1, x, y, r);
  body.addColorStop(0, '#ffe9a8');
  body.addColorStop(0.65, '#f2a541');
  body.addColorStop(1, '#b85c1e');
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = 'rgba(124,45,28,0.8)';
  ctx.lineWidth = Math.max(1, r * 0.09);
  for (const f of [-0.5, 0, 0.5]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r * 0.82 + 1, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#7c2d1c';
  ctx.font = `bold ${Math.round(r * 1.05)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('福', x, y + 1);
  ctx.textBaseline = 'alphabetic';
  // Tassel swaying under the lantern.
  const sway = Math.sin(t * 2.2 + x * 0.05) * r * 0.22;
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = Math.max(1.4, r * 0.14);
  ctx.beginPath();
  ctx.moveTo(x, y + r);
  ctx.quadraticCurveTo(x + sway, y + r * 1.5, x + sway * 1.4, y + r * 1.9);
  ctx.stroke();
}

// The target: a great golden ring hung with lanterns and a 云阙 plaque.
export function drawLanternGate(ctx, x, y, r, t, state) {
  const passed = state === 'passed';
  const missed = state === 'missed';
  ctx.save();
  ctx.translate(x, y);
  const ringGlow = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 1.55);
  ringGlow.addColorStop(0, 'rgba(255,220,150,0)');
  ringGlow.addColorStop(0.72, passed ? 'rgba(140,255,190,0.34)' : 'rgba(255,205,120,0.30)');
  ringGlow.addColorStop(1, 'rgba(255,190,100,0)');
  ctx.fillStyle = ringGlow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.strokeStyle = missed ? 'rgba(150,150,160,0.75)' : passed ? '#8ff0b2' : '#e8b84b';
  ctx.lineWidth = Math.max(3, r * 0.075);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
  ctx.strokeStyle = missed ? 'rgba(150,150,160,0.4)' : 'rgba(255,233,184,0.85)';
  ctx.lineWidth = Math.max(1.5, r * 0.028);
  ctx.setLineDash([r * 0.14, r * 0.1]);
  ctx.lineDashOffset = -t * r * 0.35;
  ctx.stroke();
  ctx.setLineDash([]);

  // Beads of light travelling around the ring.
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + t * 0.5;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r, Math.sin(a) * r, Math.max(2, r * 0.035), 0, Math.PI * 2);
    ctx.fillStyle = passed ? '#c9ffd9' : '#ffe9b8';
    ctx.fill();
  }

  // Plaque across the top of the ring.
  const pw = r * 0.92, ph = r * 0.3;
  ctx.fillStyle = '#173a4d';
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = Math.max(1.5, r * 0.03);
  ctx.beginPath();
  ctx.roundRect(-pw / 2, -r - ph * 0.72, pw, ph, ph * 0.24);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffe9b8';
  ctx.font = `bold ${Math.round(ph * 0.66)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('云 阙', 0, -r - ph * 0.2);
  ctx.textBaseline = 'alphabetic';

  lantern(ctx, -r * 0.98, -r * 0.42, Math.max(5, r * 0.17), t);
  lantern(ctx, r * 0.98, -r * 0.42, Math.max(5, r * 0.17), t + 1.7);
  lantern(ctx, 0, r * 1.04, Math.max(4, r * 0.13), t + 3.1);
  ctx.restore();
}

export function drawSpiritOrb(ctx, x, y, r, t) {
  const pulse = 1 + Math.sin(t * 4.4) * 0.1;
  const glow = ctx.createRadialGradient(x, y, 1, x, y, r * 3.2 * pulse);
  glow.addColorStop(0, 'rgba(190,255,230,0.95)');
  glow.addColorStop(0.4, 'rgba(110,230,200,0.45)');
  glow.addColorStop(1, 'rgba(110,230,200,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, r * 3.2 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, r * pulse, 0, Math.PI * 2);
  const core = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r);
  core.addColorStop(0, '#ffffff');
  core.addColorStop(0.55, '#a8f0d8');
  core.addColorStop(1, '#2e9a7c');
  ctx.fillStyle = core;
  ctx.fill();
  ctx.fillStyle = '#0d4d3a';
  ctx.font = `bold ${Math.round(r * 1.05)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('灵', x, y + 1);
  ctx.textBaseline = 'alphabetic';
}

// A jagged storm rock, dark with a violet charge crawling over it.
export function drawStormRock(ctx, x, y, r, t, seed) {
  const rand = seeded(seed);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 0.4 + seed) * 0.06);
  ctx.beginPath();
  const spikes = 9;
  for (let i = 0; i < spikes; i++) {
    const a = (i / spikes) * Math.PI * 2;
    const rr = r * (0.68 + rand() * 0.5);
    const px = Math.cos(a) * rr, py = Math.sin(a) * rr * 0.88;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -r, 0, r);
  g.addColorStop(0, '#4a4458');
  g.addColorStop(0.55, '#2c2838');
  g.addColorStop(1, '#17141f');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = 'rgba(170,150,220,0.55)';
  ctx.lineWidth = Math.max(1.5, r * 0.04);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(200,180,255,0.8)';
  ctx.lineWidth = Math.max(1, r * 0.03);
  for (let i = 0; i < 3; i++) {
    const sx = (rand() - 0.5) * r, sy = (rand() - 0.5) * r;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + r * 0.24, sy + r * 0.2);
    ctx.lineTo(sx + r * 0.1, sy + r * 0.34);
    ctx.lineTo(sx + r * 0.34, sy + r * 0.52);
    ctx.stroke();
  }
  ctx.restore();
}
