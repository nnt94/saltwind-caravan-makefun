// SALTWIND CARAVAN — game logic.
//
// You are the youngest route-runner of the Saltwind Caravan. Carry the
// sealed route-book through 6 salt basins and 18 named landmarks,
// finish 12 quests (7 legs of the Great Crossing + 5 camp quests),
// on foot or aboard a wheeled wind-yacht, and light the Starfall
// Beacon. Static files only: no network, no assets, WebAudio synth.
//
// Controls: WASD/arrows walk or sail · Shift sprint · E talk/board ·
// mouse click waypoint · M chart · H help · P/Esc pause · R restart ·
// N sound. `?shot=1..4` stages deterministic scenes for screenshots.

import { W, H, LANDMARKS, NPCS, QUESTS, PEARLS, landmark, npc, regionAt, paintTerrain, rng } from './world.js';
import { draw, VW, VH } from './render.js';

const cv = document.getElementById('game');
const g = cv.getContext('2d');
const statusEl = document.getElementById('status');
const terrain = paintTerrain();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const MAIN = QUESTS.filter((q) => q.main);
const SIDE = QUESTS.filter((q) => !q.main);

let S;
function freshState() {
  for (const p of PEARLS) p.taken = false;
  const r = rng(777);
  return {
    t: 0, dayT: 0.36, paused: false, mapOpen: false, helpOpen: false,
    player: { x: 655, y: 1845, dir: 1, walk: 0, vx: 0, vy: 0 },
    yachts: [
      { x: 845, y: 1905, heading: -0.5, speed: 0, vx: 0, vy: 0 },
      { x: 760, y: 820, heading: 0.4, speed: 0, vx: 0, vy: 0 },
      { x: 1605, y: 1505, heading: -0.9, speed: 0, vx: 0, vy: 0 },
    ],
    yacht: null, aboard: false,
    cam: { x: 720, y: 1800 }, view: { camX: 0, camY: 0 },
    keys: new Set(), waypoint: null, talkTarget: null,
    discovered: new Set(['dawn-camp']), basinsSeen: new Set(['pan']),
    questsDone: new Set(), mainIdx: 0,
    sideState: Object.fromEntries(SIDE.map((q) => [q.giver, 'open'])),
    sideActive: null, pearlsAtAccept: 0,
    pearlsGot: 0, coins: 12, hearts: 5, stamina: 1, hurtCd: 0,
    dialogue: null, toast: null, banner: null, regionId: 'pan',
    objective: null, tracker: [], particles: [], windLabel: 'fair',
    devils: Array.from({ length: 5 }, (_, i) => ({
      x: 1250 + r() * 1500, y: 1050 + r() * 1000,
      a: r() * 6.28, sp: 46 + r() * 40, phase: i * 1.7,
    })),
    beaconLit: false, won: false, winShown: false, startedAt: performance.now(),
  };
}
S = freshState();
S.yacht = S.yachts[0];

function toast(text, secs = 4.2) {
  S.toast = { text, until: S.t + secs };
  if (statusEl) statusEl.textContent = text;
}
function banner(reg) {
  const subs = {
    pan: 'Basin 1 of 6 — hard salt, fast sailing, cracked white earth',
    brine: 'Basin 2 of 6 — turquoise pools and brine pearls',
    mesa: 'Basin 3 of 6 — red towers, bronze bells, thin wind',
    steppe: 'Basin 4 of 6 — golden grass and the caravan track',
    dunes: 'Basin 5 of 6 — glass sand; yachts slow, feet sink',
    crater: 'Basin 6 of 6 — fallen stars still hum in the ground',
  };
  S.banner = { name: reg.name, sub: subs[reg.id], until: S.t + 3.6 };
}

// ------------------------------------------------------------- audio
// Tiny WebAudio synth: wind noise, quest bells, pearl chimes, sail
// creaks. Starts on first input (browser rule), N mutes.
let AC = null, master = null, muted = false;
function audio() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain(); master.gain.value = muted ? 0 : 0.5;
    master.connect(AC.destination);
    // Looping filtered noise = wind over the pan.
    const len = AC.sampleRate * 2, buf = AC.createBuffer(1, len, AC.sampleRate);
    const ch = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; ch[i] = last * 3.2; }
    const src = AC.createBufferSource(); src.buffer = buf; src.loop = true;
    const filt = AC.createBiquadFilter(); filt.type = 'bandpass'; filt.frequency.value = 480; filt.Q.value = 0.6;
    const wg = AC.createGain(); wg.gain.value = 0.16;
    const lfo = AC.createOscillator(); lfo.frequency.value = 0.09;
    const lfoG = AC.createGain(); lfoG.gain.value = 0.09;
    lfo.connect(lfoG); lfoG.connect(wg.gain);
    src.connect(filt); filt.connect(wg); wg.connect(master);
    src.start(); lfo.start();
  } catch { AC = null; }
}
function tone(freq, dur = 0.35, type = 'sine', gain = 0.22, slide = 0) {
  if (!AC || muted) return;
  const o = AC.createOscillator(), gn = AC.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), AC.currentTime + dur);
  gn.gain.setValueAtTime(gain, AC.currentTime);
  gn.gain.exponentialRampToValueAtTime(0.001, AC.currentTime + dur);
  o.connect(gn); gn.connect(master); o.start(); o.stop(AC.currentTime + dur);
}
const sfx = {
  pearl: () => { tone(1318, 0.28, 'sine', 0.16); tone(1975, 0.4, 'sine', 0.1); },
  discover: () => { tone(784, 0.4, 'triangle', 0.2); tone(1175, 0.55, 'triangle', 0.16); },
  quest: () => { [659, 880, 1318].forEach((f, i) => setTimeout(() => tone(f, 0.6, 'triangle', 0.22), i * 130)); },
  bell: () => { tone(392, 1.4, 'sine', 0.26); tone(587, 1.1, 'sine', 0.12); },
  hurt: () => tone(196, 0.35, 'sawtooth', 0.14, -90),
  board: () => { tone(330, 0.3, 'triangle', 0.18, 160); },
  talk: () => tone(523, 0.16, 'triangle', 0.1, 60),
};

// ------------------------------------------------------------- quests
function currentMain() { return S.mainIdx < MAIN.length ? MAIN[S.mainIdx] : null; }
function activeSide() { return SIDE.find((q) => q.id === S.sideActive) || null; }

function refreshObjective() {
  const main = currentMain();
  const side = activeSide();
  // Route line follows the crossing leg; a camp quest takes the line
  // only when the crossing is finished. Tracker shows both.
  const routeQ = main || side;
  S.objective = routeQ && routeQ.target
    ? { ...landmark(routeQ.target), label: landmark(routeQ.target).name }
    : (side && side.collect ? { ...npc(side.giver), label: npc(side.giver).name } : null);
  const me = S.aboard ? S.yacht : S.player;
  const fmt = (q) => {
    const tgt = q.target ? landmark(q.target) : npc(q.giver);
    const d = Math.round(dist(me, tgt) / 10);
    const extra = q.collect ? ` (${Math.min(q.collect, S.pearlsGot - S.pearlsAtAccept)}/${q.collect} pearls)` : '';
    return { title: q.title + extra, desc: q.desc, main: q.main, dist: `${d} paces` };
  };
  S.tracker = [main, side].filter(Boolean).map(fmt);
}

function completeQuest(q) {
  if (S.questsDone.has(q.id)) return;
  S.questsDone.add(q.id);
  S.coins += q.reward;
  if (q.main) S.mainIdx++;
  if (S.sideActive === q.id) { S.sideActive = null; S.sideState[q.giver] = 'done'; }
  sfx.quest();
  burst((q.target ? landmark(q.target) : S.player).x,
        (q.target ? landmark(q.target) : S.player).y - 60, '#f2d492', 42);
  toast(`Quest complete: ${q.title}  (+${q.reward} salt-coin)`, 5);
  if (q.id === 'leg7') winGame();
  refreshObjective();
}
function winGame() {
  S.beaconLit = true; S.won = true; S.winShown = true;
  sfx.bell();
  const b = landmark('beacon');
  burst(b.x, b.y - 200, '#a8ecff', 90);
  burst(b.x, b.y - 120, '#f2d492', 60);
}
function burst(x, y, col, n) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, sp = 40 + Math.random() * 190;
    S.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70,
      r: 2.4 + Math.random() * 3.6, col, life: 1.1 + Math.random() * 0.9,
      maxLife: 2, grav: 130,
    });
  }
}

function checkQuests() {
  const me = S.aboard ? S.yacht : S.player;
  const main = currentMain();
  if (main && main.target && !main.interact && dist(me, landmark(main.target)) < 92) {
    completeQuest(main);
  }
  const side = activeSide();
  if (side) {
    if (side.collect && S.pearlsGot - S.pearlsAtAccept >= side.collect) completeQuest(side);
    else if (side.target && dist(me, landmark(side.target)) < 92) completeQuest(side);
  }
}

// ------------------------------------------------------------- interact
function nearestNpc(maxD = 96) {
  let best = null, bd = maxD;
  for (const n of NPCS) { const d = dist(S.player, n); if (d < bd) { bd = d; best = n; } }
  return best;
}
function nearestYacht(maxD = 120) {
  let best = null, bd = maxD;
  for (const y of S.yachts) { const d = dist(S.player, y); if (d < bd) { bd = d; best = y; } }
  return best;
}
function talkTo(n) {
  audio(); sfx.talk();
  const side = SIDE.find((q) => q.giver === n.id);
  let text = n.lines[(S.talkCount?.[n.id] || 0) % n.lines.length];
  S.talkCount = S.talkCount || {};
  S.talkCount[n.id] = (S.talkCount[n.id] || 0) + 1;
  if (side && S.sideState[n.id] === 'open' && !S.sideActive) {
    S.sideState[n.id] = 'active'; S.sideActive = side.id;
    S.pearlsAtAccept = S.pearlsGot;
    text = `${text}  [New quest: ${side.title} — ${side.desc} Reward ${side.reward} salt-coin.]`;
    refreshObjective();
  } else if (side && S.sideState[n.id] === 'done') {
    text = `${text}  [${side.title}: done, and well done.]`;
  }
  S.dialogue = { npc: n, text };
}
function interact() {
  audio();
  if (S.winShown) { S.winShown = false; return; }
  if (S.dialogue) { S.dialogue = null; return; }
  if (S.aboard) {
    S.aboard = false;
    S.player.x = S.yacht.x + Math.cos(S.yacht.heading + 1.57) * 56;
    S.player.y = S.yacht.y + Math.sin(S.yacht.heading + 1.57) * 56 + 18;
    S.yacht.speed = 0; S.yacht.vx = S.yacht.vy = 0;
    toast('You step down onto the salt. E near the yacht to sail again.');
    return;
  }
  const main = currentMain();
  if (main && main.interact && dist(S.player, landmark(main.target)) < 150) {
    completeQuest(main);
    return;
  }
  const n = nearestNpc();
  if (n) { talkTo(n); return; }
  const y = nearestYacht();
  if (y) {
    S.yacht = y; S.aboard = true; S.waypoint = null;
    sfx.board();
    toast('Under sail! WASD to steer — hard salt is fast, dunes are slow. E to step down.');
    return;
  }
  toast('Nothing to do here — follow the dotted route, or press M for the chart.', 3);
}

// ------------------------------------------------------------- input
const KEYMAP = {
  KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down',
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
  ShiftLeft: 'sprint', ShiftRight: 'sprint',
};
addEventListener('keydown', (e) => {
  audio();
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  const k = KEYMAP[e.code];
  if (k) { S.keys.add(k); S.waypoint = null; S.talkTarget = null; }
  if (e.repeat) return;
  if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'Space') interact();
  else if (e.code === 'KeyM') { S.mapOpen = !S.mapOpen; S.helpOpen = false; }
  else if (e.code === 'KeyH') { S.helpOpen = !S.helpOpen; S.mapOpen = false; }
  else if (e.code === 'KeyP') S.paused = !S.paused;
  else if (e.code === 'Escape') {
    if (S.dialogue) S.dialogue = null;
    else if (S.mapOpen) S.mapOpen = false;
    else if (S.helpOpen) S.helpOpen = false;
    else if (S.winShown) S.winShown = false;
    else S.paused = !S.paused;
  } else if (e.code === 'KeyR') restart();
  else if (e.code === 'KeyN') {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.5;
    toast(muted ? 'Sound off.' : 'Sound on — wind, bells and sailcloth.');
  }
});
addEventListener('keyup', (e) => { const k = KEYMAP[e.code]; if (k) S.keys.delete(k); });

cv.addEventListener('pointerdown', (e) => {
  audio();
  if (S.winShown) { S.winShown = false; return; }
  if (S.dialogue) { S.dialogue = null; return; }
  if (S.mapOpen || S.helpOpen || S.paused) return;
  const rect = cv.getBoundingClientRect();
  const sx = (e.clientX - rect.left) * (VW / rect.width);
  const sy = (e.clientY - rect.top) * (VH / rect.height);
  const wx = sx + S.view.camX, wy = sy + S.view.camY;
  // Click a keeper: walk over and talk. Click elsewhere: waypoint.
  const n = NPCS.find((nn) => Math.hypot(nn.x - wx, nn.y - wy) < 64);
  if (n && !S.aboard) {
    S.talkTarget = n;
    S.waypoint = { x: n.x + (S.player.x < n.x ? -52 : 52), y: n.y + 26 };
  } else {
    S.talkTarget = null;
    S.waypoint = { x: clamp(wx, 50, W - 50), y: clamp(wy, 50, H - 50) };
  }
});

function restart() {
  const keepMuted = muted;
  S = freshState();
  S.yacht = S.yachts[0];
  muted = keepMuted;
  banner(regionAt(S.player.x, S.player.y));
  toast('Dawn at Dawn Camp. Mira has the route-book — talk to her (E), then sail north.');
  refreshObjective();
}

// ------------------------------------------------------------- update
const TERRAIN_SPEED = { pan: 640, brine: 440, mesa: 390, steppe: 530, dunes: 305, crater: 430 };
function inputVector() {
  let x = 0, y = 0;
  if (S.keys.has('left')) x -= 1;
  if (S.keys.has('right')) x += 1;
  if (S.keys.has('up')) y -= 1;
  if (S.keys.has('down')) y += 1;
  if (!x && !y && S.waypoint) {
    const me = S.aboard ? S.yacht : S.player;
    const dx = S.waypoint.x - me.x, dy = S.waypoint.y - me.y;
    const d = Math.hypot(dx, dy);
    if (d < (S.aboard ? 60 : 16)) {
      const talk = S.talkTarget;
      S.waypoint = null; S.talkTarget = null;
      if (talk && !S.aboard) talkTo(talk);
    } else { x = dx / d; y = dy / d; }
  }
  const m = Math.hypot(x, y);
  return m > 1 ? { x: x / m, y: y / m } : { x, y };
}

function update(dt) {
  S.t += dt;
  if (S.staged) {
    // Screenshot staging: hold the posed state, keep only the living
    // details (sail sway, flags, sparkles, particles) moving.
    S.particles = S.particles.filter((p) => (p.life -= dt) > 0);
    for (const p of S.particles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.grav || 0) * dt;
    }
    refreshObjective();
    return;
  }
  S.dayT = (S.dayT + dt / 300) % 1; // a full day in five minutes
  S.hurtCd = Math.max(0, S.hurtCd - dt);
  const gust = 0.5 + 0.5 * Math.sin(S.t * 0.35) * Math.sin(S.t * 0.13 + 2);
  S.windLabel = gust > 0.72 ? 'strong — sail!' : gust > 0.38 ? 'fair' : 'light';

  const iv = inputVector();
  if (S.aboard) {
    const y = S.yacht;
    const reg = regionAt(y.x, y.y);
    const top = TERRAIN_SPEED[reg.id] * (0.82 + gust * 0.36);
    const accel = 1 - Math.exp(-dt * 1.5);
    y.vx += (iv.x * top - y.vx) * accel;
    y.vy += (iv.y * top - y.vy) * accel;
    y.x = clamp(y.x + y.vx * dt, 60, W - 60);
    y.y = clamp(y.y + y.vy * dt, 60, H - 60);
    y.speed = Math.hypot(y.vx, y.vy);
    if (y.speed > 26) {
      const target = Math.atan2(y.vy, y.vx);
      let d = target - y.heading;
      while (d > Math.PI) d -= 6.283;
      while (d < -Math.PI) d += 6.283;
      y.heading += d * Math.min(1, dt * 3.2);
    }
    S.player.x = y.x; S.player.y = y.y;
    if (y.speed > 180 && Math.random() < 0.75) {
      S.particles.push({
        x: y.x - Math.cos(y.heading) * 46 + (Math.random() - 0.5) * 26,
        y: y.y - Math.sin(y.heading) * 46 + 16 + (Math.random() - 0.5) * 14,
        vx: -y.vx * 0.14, vy: -14 - Math.random() * 22,
        r: 3 + Math.random() * 6, col: 'rgba(250,243,223,0.9)',
        life: 0.8, maxLife: 0.8, grav: -6,
      });
    }
  } else {
    const p = S.player;
    const sprint = S.keys.has('sprint') && S.stamina > 0.02 && (iv.x || iv.y);
    const reg = regionAt(p.x, p.y);
    const base = reg.id === 'dunes' ? 196 : reg.id === 'brine' ? 218 : 242;
    const speed = sprint ? base * 1.48 : base;
    p.x = clamp(p.x + iv.x * speed * dt, 46, W - 46);
    p.y = clamp(p.y + iv.y * speed * dt, 46, H - 46);
    if (iv.x) p.dir = iv.x > 0 ? 1 : -1;
    if (iv.x || iv.y) p.walk += dt * (sprint ? 13 : 9.5);
    S.stamina = clamp(S.stamina + (sprint ? -dt * 0.34 : dt * 0.2), 0, 1);
  }

  // Camera glides after the runner (or yacht), looking ahead under sail.
  const focus = S.aboard
    ? { x: S.yacht.x + S.yacht.vx * 0.34, y: S.yacht.y + S.yacht.vy * 0.34 }
    : S.player;
  const ease = 1 - Math.exp(-dt * 4.2);
  S.cam.x += (focus.x - S.cam.x) * ease;
  S.cam.y += (focus.y - S.cam.y) * ease;

  // Basin entry banner + discovery.
  const me = S.aboard ? S.yacht : S.player;
  const reg = regionAt(me.x, me.y);
  if (reg.id !== S.regionId) {
    S.regionId = reg.id;
    if (!S.basinsSeen.has(reg.id)) { S.basinsSeen.add(reg.id); }
    banner(reg);
  }
  for (const lm of LANDMARKS) {
    if (!S.discovered.has(lm.id) && dist(me, lm) < 270) {
      S.discovered.add(lm.id);
      sfx.discover();
      toast(`Landmark found: ${lm.name} (${S.discovered.size}/18) — ${lm.note}`, 4.6);
      burst(lm.x, lm.y - 70, '#f2d492', 22);
    }
  }
  // Pearls.
  for (const p of PEARLS) {
    if (!p.taken && dist(me, p) < (S.aboard ? 52 : 38)) {
      p.taken = true; S.pearlsGot++;
      sfx.pearl();
      burst(p.x, p.y - 8, '#a8ecff', 14);
      toast(`Brine pearl ${S.pearlsGot}/40 — it hums faintly, like a held note.`, 2.8);
      refreshObjective();
    }
  }
  // Dust devils wander the steppe and dunes; a touch costs a heart.
  for (const d of S.devils) {
    d.a += Math.sin(S.t * 0.5 + d.phase) * dt * 0.9;
    d.x = clamp(d.x + Math.cos(d.a) * d.sp * dt, 900, W - 120);
    d.y = clamp(d.y + Math.sin(d.a) * d.sp * dt, 700, H - 120);
    if (!S.aboard && S.hurtCd <= 0 && dist(S.player, d) < 44) {
      S.hearts = Math.max(1, S.hearts - 1);
      S.hurtCd = 2.2;
      const a = Math.atan2(S.player.y - d.y, S.player.x - d.x);
      S.player.x += Math.cos(a) * 92; S.player.y += Math.sin(a) * 92;
      sfx.hurt();
      toast('A dust devil spins you round! Hearts mend at camps and wells.', 3.6);
    }
  }
  // Rest at camps, market and well mends hearts.
  if (S.hearts < 5 && ['dawn-camp', 'market', 'well', 'chapel']
      .some((id) => dist(me, landmark(id)) < 190)) {
    S.healT = (S.healT || 0) + dt;
    if (S.healT > 2.4) { S.healT = 0; S.hearts++; toast('Tea, shade and salt-bread. A heart mends.'); }
  }
  // Wind streak particles.
  if (Math.random() < gust * 0.55) {
    S.particles.push({
      x: S.cam.x - VW / 2 + Math.random() * VW, y: S.cam.y - VH / 2 + Math.random() * VH,
      vx: 190 + gust * 260, vy: 26, r: 1.6 + Math.random() * 2.2,
      col: 'rgba(255,252,240,0.85)', life: 1.5, maxLife: 1.5, grav: 0,
    });
  }
  S.particles = S.particles.filter((p) => (p.life -= dt) > 0);
  for (const p of S.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.grav || 0) * dt;
  }
  checkQuests();
  refreshObjective();
}

// ------------------------------------------------- screenshot staging
// ?shot=1..4 places the runner in a real, reachable game state (same
// code paths, fixed clock) so screenshots are honest renders:
//   1 Dawn Camp cover: runner, yacht, tents, Saltspire, route north
//   2 Under sail through the Brine Pools, Saba's dialogue open
//   3 The full chart mid-crossing (11 landmarks, 5 quests done)
//   4 Starfall Beacon lit at night, crossing complete
function stage(shot) {
  const discover = (ids) => ids.forEach((id) => S.discovered.add(id));
  if (shot === 1) {
    S.dayT = 0.37;
    discover(['saltspire', 'first-cairn']);
    S.pearlsGot = 2; S.coins = 12;
    S.cam = { x: 700, y: 1810 };
    toast('Mira: "Seven legs, six basins, one beacon. Board the yacht (E) and sail north!"', 30);
  } else if (shot === 2) {
    S.dayT = 0.44;
    S.mainIdx = 2;
    S.questsDone = new Set(['leg1', 'leg2']);
    discover(['saltspire', 'first-cairn', 'mill', 'brine-mirror', 'raft', 'chapel']);
    S.basinsSeen = new Set(['pan', 'brine', 'steppe']);
    S.sideState.saba = 'active'; S.sideActive = 'side-pearls'; S.pearlsAtAccept = 4;
    S.pearlsGot = 7; S.coins = 87;
    S.yacht = S.yachts[1];
    Object.assign(S.yacht, { x: 505, y: 790, heading: -0.72, speed: 430, vx: 320, vy: -285 });
    S.aboard = true;
    S.player.x = S.yacht.x; S.player.y = S.yacht.y;
    S.cam = { x: 585, y: 715 };
    S.regionId = 'brine';
    S.dialogue = { npc: npc('saba'),
      text: 'Brine pearls glow where the pools go quiet. Gather 5 for me — and mind the Mirror: on still mornings it shows yesterday. [Saba\'s Brine Pearls 3/5]' };
  } else if (shot === 3) {
    S.dayT = 0.5;
    S.mainIdx = 5;
    S.questsDone = new Set(['leg1', 'leg2', 'leg3', 'leg4', 'leg5']);
    discover(['saltspire', 'first-cairn', 'mill', 'brine-mirror', 'raft', 'chapel',
      'observatory', 'mesa-gate', 'lookout', 'market', 'well']);
    S.basinsSeen = new Set(['pan', 'brine', 'mesa', 'steppe']);
    S.pearlsGot = 17; S.coins = 214;
    S.player.x = 1720; S.player.y = 1465;
    S.cam = { x: 1720, y: 1420 };
    S.regionId = 'steppe';
    S.mapOpen = true;
  } else if (shot === 4) {
    S.dayT = 0.93;
    S.mainIdx = 7;
    S.questsDone = new Set(QUESTS.map((q) => q.id));
    discover(LANDMARKS.map((l) => l.id));
    S.basinsSeen = new Set(['pan', 'brine', 'mesa', 'steppe', 'dunes', 'crater']);
    S.pearlsGot = 31; S.coins = 486;
    S.beaconLit = true; S.won = true; S.winShown = true;
    S.player.x = 2826; S.player.y = 588;
    S.player.dir = 1;
    Object.assign(S.yachts[0], { x: 2912, y: 648, heading: -0.4, speed: 0 });
    S.yacht = S.yachts[0];
    S.cam = { x: 2760, y: 432 };
    S.regionId = 'crater';
    const b = landmark('beacon');
    burst(b.x, b.y - 210, '#a8ecff', 46);
    burst(b.x - 90, b.y - 130, '#f2d492', 30);
  }
  refreshObjective();
}

// ------------------------------------------------------------- loop
const shotParam = new URLSearchParams(location.search).get('shot');
if (shotParam) { stage(Number(shotParam)); S.staged = true; }
else {
  banner(regionAt(S.player.x, S.player.y));
  toast('Dawn at Dawn Camp. Talk to Mira (E), board the wind-yacht, sail north to the Turning Mill.', 6);
  refreshObjective();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!S.paused && !S.mapOpen && !S.helpOpen) update(dt);
  else { S.t += dt * 0.25; refreshObjective(); }
  draw(g, S, terrain);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test/debug handle: real state, plus a teleport for play-testing.
window.__game = {
  S: () => S,
  summary: () => ({
    player: { x: Math.round(S.player.x), y: Math.round(S.player.y) },
    aboard: S.aboard, yachtSpeed: Math.round(S.yacht.speed),
    mainIdx: S.mainIdx, questsDone: [...S.questsDone],
    discovered: S.discovered.size, basins: S.basinsSeen.size,
    pearls: S.pearlsGot, coins: S.coins, hearts: S.hearts,
    objective: S.objective ? S.objective.label : null,
    dialogue: S.dialogue ? S.dialogue.npc.id : null,
    mapOpen: S.mapOpen, won: S.won, beaconLit: S.beaconLit,
    region: regionAt(S.player.x, S.player.y).id,
  }),
  teleport: (x, y) => {
    S.player.x = x; S.player.y = y;
    if (S.aboard) { S.yacht.x = x; S.yacht.y = y; }
    S.cam.x = x; S.cam.y = y;
  },
  interact, restart,
  counts: { landmarks: LANDMARKS.length, quests: QUESTS.length, npcs: NPCS.length, pearls: PEARLS.length },
};
