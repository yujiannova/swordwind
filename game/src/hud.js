// Flight instruments: altitude / speed / heading readouts, a compass tape,
// round gauges with needles, spirit and hull bars, banners and the reticle.

const GOLD = '#ffd98a';
const PALE = '#eaf3f2';
const PANEL = 'rgba(8,20,40,0.78)';

function panel(ctx, x, y, w, h, r = 14) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = PANEL;
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,164,92,0.9)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function readout(ctx, x, y, label, value, unit) {
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9fc4bd';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(label, x, y);
  ctx.fillStyle = GOLD;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(value, x, y + 36);
  const w = ctx.measureText(value).width;
  ctx.fillStyle = PALE;
  ctx.font = '16px Georgia, serif';
  ctx.fillText(unit, x + w + 7, y + 36);
}

export function drawFlightHud(ctx, s) {
  // Left instrument block: altitude and speed.
  panel(ctx, 26, 22, 252, 104);
  readout(ctx, 46, 52, '高度 ALT', String(Math.round(s.altitude)), 'm');
  readout(ctx, 162, 52, '速度 SPD', String(Math.round(s.speedKt)), 'kt');
  ctx.fillStyle = '#9fc4bd';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`升降 ${s.climb >= 0 ? '+' : ''}${Math.round(s.climb)} m/min`, 46, 112);
  ctx.fillText(s.dashing ? '疾风 DASH' : `油门 ${Math.round(s.throttle * 100)}%`, 162, 112);

  // Right block: gates, score, combo.
  panel(ctx, 1002, 22, 252, 104);
  readout(ctx, 1022, 52, '灯门 GATES', `${s.gates}/${s.gatesTotal}`, '');
  readout(ctx, 1146, 52, '分数', String(s.score), '');
  ctx.fillStyle = s.combo > 1 ? GOLD : '#9fc4bd';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(s.combo > 1 ? `连穿 ×${s.combo} COMBO` : '连穿 —', 1022, 112);
  ctx.fillStyle = '#9fc4bd';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(s.stageName, 1146, 112);

  drawCompassTape(ctx, s.heading);
  drawSpiritBar(ctx, s);
  drawGauges(ctx, s);
  drawControlsHint(ctx);

  // Centre reticle the next gate should be threaded through.
  ctx.strokeStyle = 'rgba(255,233,184,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(640, 402, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  for (const [dx, dy] of [[-44, 0], [44, 0], [0, -44], [0, 44]]) {
    ctx.moveTo(640 + dx * 0.72, 402 + dy * 0.72);
    ctx.lineTo(640 + dx, 402 + dy);
  }
  ctx.stroke();
}

function drawCompassTape(ctx, heading) {
  const x = 440, y = 22, w = 400, h = 58;
  panel(ctx, x, y, w, h, 12);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 4, w - 8, h - 8, 10);
  ctx.clip();
  const pxPerDeg = 3.2;
  const names = { 0: '北 N', 45: '东北 NE', 90: '东 E', 135: '东南 SE', 180: '南 S', 225: '西南 SW', 270: '西 W', 315: '西北 NW' };
  ctx.textAlign = 'center';
  for (let d = -70; d <= 70; d += 5) {
    const deg = ((Math.round(heading / 5) * 5 + d) % 360 + 360) % 360;
    const tx = 640 + (deg - heading + (Math.abs(deg - heading) > 180 ? (deg > heading ? -360 : 360) : 0)) * pxPerDeg;
    if (tx < x + 8 || tx > x + w - 8) continue;
    const major = deg % 45 === 0;
    ctx.strokeStyle = major ? GOLD : 'rgba(234,243,242,0.55)';
    ctx.lineWidth = major ? 2.4 : 1.4;
    ctx.beginPath();
    ctx.moveTo(tx, y + h - 8);
    ctx.lineTo(tx, y + h - (major ? 24 : 16));
    ctx.stroke();
    if (major) {
      ctx.fillStyle = GOLD;
      ctx.font = 'bold 16px Georgia, serif';
      ctx.fillText(names[deg], tx, y + 24);
    } else if (deg % 15 === 0) {
      ctx.fillStyle = 'rgba(234,243,242,0.8)';
      ctx.font = '12px Georgia, serif';
      ctx.fillText(String(deg).padStart(3, '0'), tx, y + 22);
    }
  }
  ctx.restore();
  // Heading bug and numeric heading.
  ctx.fillStyle = '#e4572e';
  ctx.beginPath();
  ctx.moveTo(640, y + h - 4);
  ctx.lineTo(630, y + h - 20);
  ctx.lineTo(650, y + h - 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALE;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`航向 HDG ${String(Math.round(((heading % 360) + 360) % 360)).padStart(3, '0')}°`, 640, y + h + 26);
}

function drawSpiritBar(ctx, s) {
  const x = 440, y = 118, w = 400;
  ctx.fillStyle = '#9fc4bd';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('灵力 SPIRIT', x, y - 6);
  ctx.textAlign = 'right';
  ctx.fillText('剑气', x + w - 88, y - 6);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < s.hull ? GOLD : 'rgba(120,130,140,0.5)';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText('剑', x + w - 8 - i * 26, y - 4);
  }
  panel(ctx, x, y, w, 17, 8);
  const frac = Math.max(0, Math.min(1, s.spirit / 100));
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, frac < 0.25 ? '#e4572e' : '#2e9a7c');
  g.addColorStop(1, frac < 0.25 ? '#f2a541' : '#a8f0d8');
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 3, Math.max(0, (w - 6) * frac), 11, 6);
  ctx.fillStyle = g;
  ctx.fill();
}

function gauge(ctx, x, y, r, frac, label, value) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(8,20,40,0.82)';
  ctx.fill();
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r - 7, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(159,196,189,0.4)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    const inner = i % 5 === 0 ? r - 17 : r - 13;
    ctx.strokeStyle = i >= 8 ? '#e4572e' : PALE;
    ctx.lineWidth = i % 5 === 0 ? 2.6 : 1.5;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * inner, y + Math.sin(a) * inner);
    ctx.lineTo(x + Math.cos(a) * (r - 8), y + Math.sin(a) * (r - 8));
    ctx.stroke();
  }
  const na = Math.PI * 0.75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(x - Math.cos(na) * 9, y - Math.sin(na) * 9);
  ctx.lineTo(x + Math.cos(na) * (r - 15), y + Math.sin(na) * (r - 15));
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, 5.5, 0, Math.PI * 2);
  ctx.fillStyle = GOLD;
  ctx.fill();
  ctx.fillStyle = '#9fc4bd';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x, y + r - 16);
  ctx.fillStyle = PALE;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(value, x, y + 24);
}

function drawGauges(ctx, s) {
  gauge(ctx, 86, 706, 58, s.speedKt / 320, '速度 KT', String(Math.round(s.speedKt)));
  gauge(ctx, 212, 706, 58, s.altitude / 2200, '高度 M', String(Math.round(s.altitude)));
  // Artificial horizon: banked sky/land split with a fixed sword mark.
  const x = 338, y = 706, r = 58;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(x, y);
  ctx.rotate(-s.bank * 0.55);
  ctx.fillStyle = '#2c5a7c';
  ctx.fillRect(-r - 8, -r - 30, (r + 8) * 2, r + 30 + s.pitch * 30);
  ctx.fillStyle = '#3d6b63';
  ctx.fillRect(-r - 8, s.pitch * 30, (r + 8) * 2, r + 40);
  ctx.strokeStyle = PALE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-r, s.pitch * 30);
  ctx.lineTo(r, s.pitch * 30);
  ctx.stroke();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(x - 30, y);
  ctx.lineTo(x - 9, y);
  ctx.lineTo(x, y + 8);
  ctx.lineTo(x + 9, y);
  ctx.lineTo(x + 30, y);
  ctx.stroke();
  ctx.fillStyle = '#9fc4bd';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('姿态', x, y + r - 16);
}

function drawControlsHint(ctx) {
  panel(ctx, 948, 700, 306, 72, 12);
  ctx.fillStyle = PALE;
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('WASD / 方向键 / 鼠标  御剑转向', 968, 728);
  ctx.fillText('Q·E 油门   Shift 疾风   P 暂停   M 静音', 968, 754);
}

export function drawBanner(ctx, text, sub, color = GOLD) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.65)';
  ctx.shadowBlur = 14;
  ctx.fillStyle = color;
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText(text, 640, 212);
  if (sub) {
    ctx.fillStyle = PALE;
    ctx.font = '21px Georgia, serif';
    ctx.fillText(sub, 640, 246);
  }
  ctx.restore();
}

export function drawGustWarning(ctx, dir, t) {
  const flash = Math.sin(t * 10) > -0.25;
  if (!flash) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#ffb3a0';
  ctx.font = 'bold 46px Georgia, serif';
  const arrow = dir > 0 ? '罡风来袭  >>>' : '<<<  罡风来袭';
  ctx.fillText(arrow, 640, 196);
  ctx.fillStyle = PALE;
  ctx.font = '20px Georgia, serif';
  ctx.fillText(dir > 0 ? 'STORM GUST — it will shove you right' : 'STORM GUST — it will shove you left', 640, 228);
  ctx.restore();
}

export function drawFloatingText(ctx, x, y, text, alpha, color = GOLD) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 8;
  ctx.fillStyle = color;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(text, x, y);
  ctx.restore();
}
