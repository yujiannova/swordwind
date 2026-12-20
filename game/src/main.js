// Swordwind 《御剑听风》: ride a flying sword over the cloud sea, thread
// twelve lantern gates to the Cloud Gate, gather spirit orbs, and lean
// against the storm gusts that try to shove you into the floating rocks.

import {
  VIEW, drawSky, drawTerrain, drawCloudSea, drawFloatingIsle,
  drawLanternGate, drawSpiritOrb, drawStormRock,
} from './world.js';
import { drawSwordRider, drawSwordTrail } from './sword.js';
import { drawFlightHud, drawBanner, drawGustWarning, drawFloatingText } from './hud.js';
import { createAudio } from './audio.js';

const canvas = document.getElementById('sky');
const ctx = canvas.getContext('2d');
const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const audio = createAudio();

const GATES_TOTAL = 12;
const STAGES = [
  { until: 4, name: '青冥初程', gustEvery: 11, gustForce: 150, rockChance: 0.35 },
  { until: 8, name: '罡风带', gustEvery: 8, gustForce: 215, rockChance: 0.55 },
  { until: 12, name: '云阙近', gustEvery: 6.5, gustForce: 270, rockChance: 0.75 },
];

let seed = Number(params.get('seed') || 20261219);
const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

const game = {
  mode: 'title', // title | play | paused | win | loss
  time: 0,
  px: 640, py: 520, vx: 0, vy: 0, bank: 0, pitch: 0,
  throttle: 0.55, dashing: false,
  gates: 0, score: 0, combo: 0, bestCombo: 0, perfects: 0,
  spirit: 100, hull: 3, invuln: 0, shake: 0,
  entities: [], isles: [], trail: [], texts: [], streaks: [],
  spawnIn: 0.4, gustIn: 7, gust: null, banner: null, flash: 0,
};

const stage = () => STAGES.find((s) => game.gates < s.until) || STAGES[2];
const cruise = () => 175 + game.throttle * 215 + (game.dashing ? 165 : 0);
const altitude = () => 1180 + (560 - game.py) * 2.1;
const speedKt = () => cruise() * 0.58;
const heading = () => 42 + (game.px - 640) / 7.5 + game.bank * 14;

function project(e) {
  const p = 150 / (150 + e.z);
  return {
    x: VIEW.cx + (e.x - (game.px - VIEW.cx) * 0.42) * p,
    y: VIEW.cy + (e.y - (game.py - VIEW.cy) * 0.3) * p,
    p,
  };
}

function resetIsles() {
  game.isles = [];
  for (let i = 0; i < 5; i++) {
    game.isles.push({
      side: i % 2 === 0 ? -1 : 1,
      z: 260 + i * 235,
      lift: rand() * 130 - 40,
      seed: 1 + i * 1.37,
    });
  }
}

function spawnWave() {
  // One lantern gate per wave, placed where a pilot can reach it in time.
  const reach = 300;
  const gx = clamp((rand() * 2 - 1) * reach, -360, 360);
  const gy = clamp((rand() * 2 - 1) * 175, -215, 190);
  game.entities.push({ kind: 'gate', x: gx, y: gy, z: 1050, state: 'open' });
  if (rand() < 0.72) {
    game.entities.push({
      kind: 'orb',
      x: clamp(gx + (rand() * 2 - 1) * 210, -420, 420),
      y: clamp(gy + (rand() * 2 - 1) * 150, -235, 215),
      z: 1050 - 190 - rand() * 160,
    });
  }
  if (rand() < stage().rockChance) {
    // Rocks threaten the line to the gate but never sit on its centre.
    let rx = clamp(gx + (rand() < 0.5 ? -1 : 1) * (215 + rand() * 150), -460, 460);
    const ry = clamp(gy + (rand() * 2 - 1) * 190, -240, 225);
    if (Math.hypot(rx - gx, ry - gy) < 205) rx = clamp(gx - Math.sign(rx - gx || 1) * 240, -460, 460);
    game.entities.push({ kind: 'rock', x: rx, y: ry, z: 1050 - 330 - rand() * 220, seed: 40 + rand() * 900 });
  }
}

function addText(x, y, text, color) {
  game.texts.push({ x, y, text, color, life: 1.5 });
}

function showBanner(text, sub, seconds = 2.2) {
  game.banner = { text, sub, until: game.time + seconds };
}

function startFlight() {
  Object.assign(game, {
    mode: 'play', time: 0, px: 640, py: 520, vx: 0, vy: 0, bank: 0, pitch: 0,
    throttle: 0.55, dashing: false, gates: 0, score: 0, combo: 0, bestCombo: 0,
    perfects: 0, spirit: 100, hull: 3, invuln: 0, shake: 0,
    entities: [], trail: [], texts: [], streaks: [],
    spawnIn: 0.3, gustIn: 8, gust: null, banner: null, flash: 0,
  });
  seed = Number(params.get('seed') || 20261219);
  resetIsles();
  $('titleScreen').classList.add('hidden');
  $('endScreen').classList.add('hidden');
  showBanner('青冥初程', 'Thread the lantern gates — 12 to the Cloud Gate 云阙');
  audio.unlock();
}

function endFlight(won, reason) {
  game.mode = won ? 'win' : 'loss';
  $('endTitle').textContent = won ? '云阙已至' : '剑落云海';
  $('endSub').textContent = won ? 'THE CLOUD GATE OPENS' : 'THE SWORD FALLS TO THE CLOUD SEA';
  $('endText').innerHTML =
    `${reason}<br>灯门 Gates <b>${game.gates}/${GATES_TOTAL}</b> · 分数 Score <b>${game.score}</b> · ` +
    `正中 Perfect <b>${game.perfects}</b> · 连穿 Best combo <b>×${game.bestCombo}</b>`;
  $('endScreen').classList.remove('hidden');
  if (won) audio.win(); else audio.loss();
}

function resolveGate(e) {
  const gx = VIEW.cx + e.x, gy = VIEW.cy + e.y;
  const dist = Math.hypot(game.px - gx, game.py - gy);
  if (dist <= 108) {
    const perfect = dist <= 46;
    e.state = 'passed';
    game.gates += 1;
    game.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    if (perfect) game.perfects += 1;
    const points = (perfect ? 260 : 160) + (game.combo - 1) * 30;
    game.score += points;
    game.spirit = clamp(game.spirit + (perfect ? 9 : 5), 0, 100);
    game.flash = perfect ? 0.5 : 0.28;
    addText(gx, gy - 120, perfect ? `正中 PERFECT +${points}` : `穿门 +${points}`, perfect ? '#a8f0d8' : '#ffd98a');
    audio.gate(game.combo, perfect);
    const st = stage();
    if (game.gates === 4 || game.gates === 8) showBanner(st.name, 'The gusts grow stronger — lean into them');
    if (game.gates >= GATES_TOTAL) {
      game.score += Math.round(game.spirit) * 4 + game.hull * 150;
      endFlight(true, 'Twelve lantern gates threaded. The pavilions of 云阙 light their lamps for you.');
    }
  } else {
    e.state = 'missed';
    game.combo = 0;
    game.spirit = clamp(game.spirit - 7, 0, 100);
    addText(gx, gy - 110, '擦门而过 MISSED', '#ffb3a0');
    audio.miss();
  }
}

function resolvePickup(e) {
  const ex = VIEW.cx + e.x, ey = VIEW.cy + e.y;
  const dist = Math.hypot(game.px - ex, game.py - ey);
  if (e.kind === 'orb' && dist <= 92) {
    game.spirit = clamp(game.spirit + 20, 0, 100);
    game.score += 60;
    addText(ex, ey - 56, '灵珠 +灵力', '#a8f0d8');
    audio.orb();
    return true;
  }
  if (e.kind === 'rock' && dist <= 78 && game.invuln <= 0) {
    game.hull -= 1;
    game.combo = 0;
    game.invuln = 1.6;
    game.shake = 14;
    game.vx += (game.px < ex ? -1 : 1) * 190;
    addText(game.px, game.py - 130, '撞岩！剑气 -1', '#ffb3a0');
    audio.crash();
    if (game.hull <= 0) endFlight(false, 'The third rock shattered your sword aura 剑气.');
    return true;
  }
  return false;
}

const keys = new Set();
let mouse = null;
addEventListener('keydown', (ev) => {
  const k = ev.key.toLowerCase();
  keys.add(k);
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) ev.preventDefault();
  if (k === 'enter' && game.mode !== 'play') startFlight();
  if (k === 'p' && (game.mode === 'play' || game.mode === 'paused')) {
    game.mode = game.mode === 'play' ? 'paused' : 'play';
  }
  if (k === 'm') audio.toggleMute();
});
addEventListener('keyup', (ev) => keys.delete(ev.key.toLowerCase()));
canvas.addEventListener('pointermove', (ev) => {
  const r = canvas.getBoundingClientRect();
  mouse = { x: (ev.clientX - r.left) * (VIEW.w / r.width), y: (ev.clientY - r.top) * (VIEW.h / r.height) };
});
canvas.addEventListener('pointerleave', () => { mouse = null; });
$('startBtn').addEventListener('click', startFlight);
$('againBtn').addEventListener('click', startFlight);

function steer(dt) {
  let ax = 0, ay = 0;
  if (keys.has('a') || keys.has('arrowleft')) ax -= 1;
  if (keys.has('d') || keys.has('arrowright')) ax += 1;
  if (keys.has('w') || keys.has('arrowup')) ay -= 1;
  if (keys.has('s') || keys.has('arrowdown')) ay += 1;
  if (mouse && ax === 0 && ay === 0) {
    ax = clamp((mouse.x - game.px) / 130, -1, 1);
    ay = clamp((mouse.y - game.py) / 130, -1, 1);
  }
  if (keys.has('q')) game.throttle = clamp(game.throttle - dt * 0.55, 0.1, 1);
  if (keys.has('e')) game.throttle = clamp(game.throttle + dt * 0.55, 0.1, 1);
  const wantDash = keys.has('shift') && game.spirit > 4;
  if (wantDash && !game.dashing) audio.dash();
  game.dashing = wantDash;

  const gustPush = game.gust && game.gust.phase === 'blow' ? game.gust.dir * stage().gustForce : 0;
  game.vx += (ax * 980 + gustPush) * dt;
  game.vy += ay * 860 * dt;
  const drag = Math.exp(-2.6 * dt);
  game.vx *= drag;
  game.vy *= drag;
  game.px = clamp(game.px + game.vx * dt, 120, 1160);
  game.py = clamp(game.py + game.vy * dt, 190, 668);
  if (game.px <= 120 || game.px >= 1160) game.vx *= 0.4;
  if (game.py <= 190 || game.py >= 668) game.vy *= 0.4;
  game.bank += (clamp(game.vx / 430, -1, 1) - game.bank) * Math.min(1, dt * 6);
  game.pitch += (clamp(-game.vy / 460, -1, 1) - game.pitch) * Math.min(1, dt * 6);
}

function updateGust(dt) {
  if (!game.gust) {
    game.gustIn -= dt;
    if (game.gustIn <= 0) {
      game.gust = { dir: rand() < 0.5 ? -1 : 1, phase: 'warn', left: 1.25 };
    }
    return;
  }
  game.gust.left -= dt;
  if (game.gust.phase === 'warn' && game.gust.left <= 0) {
    game.gust.phase = 'blow';
    game.gust.left = 2.6;
    audio.gust();
  } else if (game.gust.phase === 'blow') {
    for (let i = 0; i < 3; i++) {
      game.streaks.push({
        x: game.gust.dir > 0 ? -40 : VIEW.w + 40,
        y: 140 + rand() * 560,
        len: 90 + rand() * 170,
        speed: game.gust.dir * (760 + rand() * 420),
      });
    }
    if (game.gust.left <= 0) {
      game.gust = null;
      game.gustIn = stage().gustEvery * (0.8 + rand() * 0.5);
    }
  }
}

function update(dt) {
  game.time += dt;
  if (game.mode !== 'play') return;
  steer(dt);
  updateGust(dt);
  game.invuln = Math.max(0, game.invuln - dt);
  game.shake = Math.max(0, game.shake - dt * 26);
  game.flash = Math.max(0, game.flash - dt);

  game.spirit -= dt * (1.55 + (game.dashing ? 7.5 : 0));
  if (game.spirit <= 0) {
    game.spirit = 0;
    endFlight(false, 'Your spirit 灵力 ran dry above the cloud sea.');
    return;
  }

  game.spawnIn -= dt;
  if (game.spawnIn <= 0) {
    spawnWave();
    game.spawnIn = 1050 / cruise() * 0.94;
  }

  const dz = cruise() * dt;
  for (const e of game.entities) e.z -= dz;
  for (const e of [...game.entities]) {
    if (e.z > 0) continue;
    if (e.kind === 'gate' && e.state === 'open') resolveGate(e);
    else if (e.kind !== 'gate') resolvePickup(e);
    if (e.z < -130) game.entities.splice(game.entities.indexOf(e), 1);
    if (game.mode !== 'play') return;
  }

  for (const isle of game.isles) {
    isle.z -= dz * 0.92;
    if (isle.z < -160) {
      isle.z += 5 * 235;
      isle.side = rand() < 0.5 ? -1 : 1;
      isle.lift = rand() * 130 - 40;
    }
  }

  game.trail.push({ x: game.px, y: game.py + 92, bank: game.bank });
  if (game.trail.length > 22) game.trail.shift();
  for (const p of game.trail) p.y += dt * (game.dashing ? 190 : 120);

  for (const t of game.texts) { t.y -= dt * 44; t.life -= dt; }
  game.texts = game.texts.filter((t) => t.life > 0);
  for (const s of game.streaks) s.x += s.speed * dt;
  game.streaks = game.streaks.filter((s) => s.x > -320 && s.x < VIEW.w + 320);
}

function render() {
  ctx.save();
  if (game.shake > 0) {
    ctx.translate((rand() - 0.5) * game.shake, (rand() - 0.5) * game.shake);
  }
  drawSky(ctx, game.time);
  drawTerrain(ctx, game.time * (cruise() / 260));
  drawCloudSea(ctx, game.time, cruise());

  const sorted = [...game.entities].sort((a, b) => b.z - a.z);
  const isles = [...game.isles].sort((a, b) => b.z - a.z);
  for (const isle of isles) {
    const p = 150 / (150 + Math.max(0, isle.z));
    const x = VIEW.cx + isle.side * (640 - (game.px - VIEW.cx) * 0.3) * p + isle.side * 170 * p;
    const y = 486 + isle.lift * p - (game.py - VIEW.cy) * 0.16 * p;
    if (x > -260 && x < VIEW.w + 260) drawFloatingIsle(ctx, x, y, 1.12 * p + 0.08, game.time, isle.seed);
  }
  for (const e of sorted) {
    const { x, y, p } = project(e);
    if (e.kind === 'gate') drawLanternGate(ctx, x, y, 118 * p + 6, game.time, e.state);
    else if (e.kind === 'orb') drawSpiritOrb(ctx, x, y, 30 * p + 3, game.time);
    else drawStormRock(ctx, x, y, 74 * p + 5, game.time, e.seed);
  }

  drawSwordTrail(ctx, game.trail);
  const blink = game.invuln > 0 && Math.sin(game.time * 22) > 0.35;
  if (!blink) drawSwordRider(ctx, game.px, game.py, game.bank, game.time, game.dashing);

  // Wind streaks over everything while a gust blows.
  ctx.strokeStyle = 'rgba(235,248,255,0.65)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  for (const s of game.streaks) {
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x - Math.sign(s.speed) * s.len, s.y + 7);
    ctx.stroke();
  }
  ctx.lineCap = 'butt';

  if (game.flash > 0) {
    ctx.fillStyle = `rgba(190,255,225,${game.flash * 0.34})`;
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  }
  ctx.restore();

  drawFlightHud(ctx, {
    altitude: altitude(), speedKt: speedKt(), heading: heading(),
    climb: -game.vy * 3.4, throttle: game.throttle, dashing: game.dashing,
    gates: game.gates, gatesTotal: GATES_TOTAL, score: game.score,
    combo: game.combo, spirit: game.spirit, hull: game.hull,
    stageName: stage().name, bank: game.bank, pitch: game.pitch,
  });
  for (const t of game.texts) drawFloatingText(ctx, t.x, t.y, t.text, t.life / 1.1, t.color);
  if (game.gust && game.gust.phase === 'warn') drawGustWarning(ctx, game.gust.dir, game.time);
  else if (game.gust) drawBanner(ctx, '罡风正盛', 'Lean against the gust — do not fight it head-on', '#ffb3a0');
  else if (game.banner && game.time < game.banner.until) drawBanner(ctx, game.banner.text, game.banner.sub);
  if (game.mode === 'paused') drawBanner(ctx, '暂歇云端', 'Paused — press P to fly on');
}

// Staged scenes for the entry screenshots: real renders of the game code
// with a fixed flight state, so each shot shows a different moment.
function stageShot(n) {
  resetIsles();
  game.mode = 'play';
  game.time = 14.6;
  game.px = 618; game.py = 512; game.bank = -0.32; game.pitch = 0.18;
  game.throttle = 0.62;
  game.entities = [
    { kind: 'gate', x: -30, y: -72, z: 165, state: 'open' },
    { kind: 'gate', x: 170, y: -130, z: 640, state: 'open' },
    { kind: 'orb', x: -255, y: 30, z: 330 },
    { kind: 'rock', x: 300, y: 66, z: 420, seed: 317 },
  ];
  game.trail = Array.from({ length: 20 }, (_, i) => ({
    x: game.px + (20 - i) * 3.4, y: game.py + 92 + i * 5.2, bank: game.bank,
  }));
  if (n === 1) {
    game.mode = 'title';
    game.gates = 0; game.score = 0; game.spirit = 100; game.hull = 3;
  } else if (n === 2) {
    $('titleScreen').classList.add('hidden');
    game.gates = 5; game.score = 1240; game.combo = 3; game.bestCombo = 3;
    game.spirit = 76; game.hull = 3;
    game.texts = [{ x: 604, y: 236, text: '正中 PERFECT +320', color: '#a8f0d8', life: 1.4 }];
  } else if (n === 3) {
    $('titleScreen').classList.add('hidden');
    game.gates = 8; game.score = 2310; game.combo = 0; game.spirit = 52; game.hull = 2;
    game.px = 548; game.bank = 0.62; game.throttle = 0.8;
    game.gust = { dir: 1, phase: 'warn', left: 1 };
    game.entities[0] = { kind: 'gate', x: 150, y: -46, z: 175, state: 'open' };
    game.entities.push({ kind: 'rock', x: 350, y: 128, z: 300, seed: 733 });
    game.streaks = Array.from({ length: 16 }, (_, i) => ({
      x: 90 + (i * 173) % 1120, y: 168 + (i * 67) % 520, len: 120 + (i % 4) * 42, speed: 900,
    }));
  } else if (n === 4) {
    $('titleScreen').classList.add('hidden');
    game.gates = 12; game.score = 3680; game.combo = 6; game.bestCombo = 6;
    game.perfects = 5; game.spirit = 68; game.hull = 3;
    game.entities = [
      { kind: 'gate', x: 0, y: -92, z: 150, state: 'passed' },
      { kind: 'orb', x: -285, y: -36, z: 380 },
      { kind: 'orb', x: 288, y: 16, z: 480 },
    ];
    game.mode = 'win';
    $('endTitle').textContent = '云阙已至';
    $('endSub').textContent = 'THE CLOUD GATE OPENS';
    $('endText').innerHTML =
      'Twelve lantern gates threaded. The pavilions of 云阙 light their lamps for you.<br>' +
      '灯门 Gates <b>12/12</b> · 分数 Score <b>3680</b> · 正中 Perfect <b>5</b> · 连穿 Best combo <b>×6</b>';
    $('endScreen').classList.remove('hidden');
  }
}

if (SHOT) stageShot(Number(SHOT));
else resetIsles();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!SHOT) update(dt);
  else game.time += 0; // staged shot: hold the moment still
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
