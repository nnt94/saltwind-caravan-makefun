// SALTWIND CARAVAN — world data and terrain painting.
//
// The White Sea is a salt pan crossed under sail. Six basins share one
// seamless 3200x2400 world; 18 named landmarks, 8 camp keepers and
// 12 quests (7 legs of the Great Crossing + 5 camp quests) are placed
// by hand so every route reads clearly, while ground texture, brine
// pools, grass, rocks and the 40 brine pearls are scattered from a
// fixed seed — the same world on every load, no assets, no network.

export const W = 3200;
export const H = 2400;

// Deterministic RNG (mulberry32) so terrain and pearls never shuffle.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const REGIONS = [
  { id: 'pan',     name: 'The White Pan',     cx: 720,  cy: 1680, rx: 880, ry: 760, base: '#ecd9b2', light: '#f7ecd0', dark: '#d9c69e', map: '#efe3c8' },
  { id: 'brine',   name: 'The Brine Pools',   cx: 640,  cy: 580,  rx: 820, ry: 660, base: '#cfe8d8', light: '#e6f4e4', dark: '#9fc9ae', map: '#bfe3d2' },
  { id: 'mesa',    name: 'The Red Mesa',      cx: 1780, cy: 500,  rx: 880, ry: 620, base: '#c96f4a', light: '#e08a5c', dark: '#9c4c2e', map: '#cf7a52' },
  { id: 'steppe',  name: 'Caravan Steppe',    cx: 1620, cy: 1400, rx: 940, ry: 720, base: '#cdb26a', light: '#e3cd8d', dark: '#a98f4c', map: '#d6bd76' },
  { id: 'dunes',   name: 'The Glass Dunes',   cx: 2620, cy: 1780, rx: 820, ry: 760, base: '#ecd9a8', light: '#f7ead0', dark: '#cdb27e', map: '#eedcae' },
  { id: 'crater',  name: 'Starfall Crater',   cx: 2720, cy: 460,  rx: 720, ry: 560, base: '#4a4368', light: '#635b8a', dark: '#322c4c', map: '#554e78' },
];

// Which basin owns a point: smallest normalised ellipse distance.
export function regionAt(x, y) {
  let best = REGIONS[3], bd = Infinity;
  for (const r of REGIONS) {
    const dx = (x - r.cx) / r.rx, dy = (y - r.cy) / r.ry;
    const d = dx * dx + dy * dy;
    if (d < bd) { bd = d; best = r; }
  }
  return best;
}

// 18 named landmarks. `kind` picks the drawing in drawLandmark below.
export const LANDMARKS = [
  { id: 'dawn-camp',   name: 'Dawn Camp',              x: 760,  y: 1700, kind: 'tents',    note: 'Where every crossing begins, with tea.' },
  { id: 'saltspire',   name: 'Saltspire',              x: 430,  y: 1970, kind: 'spire',    note: 'A needle of salt older than the routes.' },
  { id: 'first-cairn', name: 'Cairn of First Wind',    x: 1060, y: 1990, kind: 'cairn',    note: 'Stack a stone, borrow a tailwind.' },
  { id: 'mill',        name: 'The Turning Mill',       x: 1180, y: 1420, kind: 'windmill', note: 'Grinds salt, gossip and occasionally flour.' },
  { id: 'brine-mirror',name: 'The Brine Mirror',       x: 620,  y: 640,  kind: 'mirror',   note: 'On still mornings it shows yesterday.' },
  { id: 'raft',        name: "Pearl Divers' Raft",     x: 360,  y: 420,  kind: 'raft',     note: 'They dive for pearls in water knee-deep.' },
  { id: 'chapel',      name: 'The Salt Chapel',        x: 960,  y: 900,  kind: 'chapel',   note: 'Walls of salt blocks, roof of sailcloth.' },
  { id: 'observatory', name: 'Observatory of Winds',   x: 1480, y: 720,  kind: 'dome',     note: 'Charts every gust that ever crossed.' },
  { id: 'mesa-gate',   name: 'Red Mesa Gate',          x: 1980, y: 460,  kind: 'gate',     note: 'Two red towers and a bell of bronze.' },
  { id: 'lookout',     name: 'Mesa Lookout',           x: 2260, y: 770,  kind: 'tower',    note: 'You can see three basins from the top.' },
  { id: 'market',      name: 'Caravan Market',         x: 1720, y: 1380, kind: 'stalls',   note: 'Salt for silk, silk for stories.' },
  { id: 'well',        name: 'Well of Twelve Buckets', x: 1400, y: 1760, kind: 'well',     note: 'Bucket eleven is always missing.' },
  { id: 'kite-hill',   name: 'Kite Hill',              x: 2060, y: 1660, kind: 'kite',     note: 'The wind writes letters here.' },
  { id: 'ribcage',     name: 'Ribcage Arch',           x: 2480, y: 1620, kind: 'ribs',     note: 'Something huge once swam the White Sea.' },
  { id: 'dune-crown',  name: 'Glass Dune Crown',       x: 2830, y: 1990, kind: 'duneflag', note: 'Sand fused to glass by an old lightning.' },
  { id: 'wagon',       name: 'The Sunken Wagon',       x: 2620, y: 1270, kind: 'wagon',    note: 'Its cargo of bells still rings in storms.' },
  { id: 'crater-rim',  name: 'Starfall Crater Rim',    x: 2500, y: 300,  kind: 'crystals', note: 'The ground still hums at night.' },
  { id: 'beacon',      name: 'Starfall Beacon',        x: 2790, y: 480,  kind: 'beacon',   note: 'Light it, and the crossing is done.' },
];
export const landmark = (id) => LANDMARKS.find((l) => l.id === id);

// 8 camp keepers. Talking (E) cycles their lines; five of them also
// hand out the camp quests below.
export const NPCS = [
  { id: 'mira',  name: 'Mira the Route-Keeper', x: 720,  y: 1760, robe: '#b23a48', hat: '#f2d492',
    lines: ['The route-book is sealed, runner. Seven legs, six basins, one beacon.',
            'Board the wind-yacht with E. On hard salt she flies; in dunes she sulks.',
            'Follow the dotted route, or press M and read the chart like a keeper.'] },
  { id: 'odo',   name: 'Odo of the Mill',       x: 1245, y: 1470, robe: '#38618c', hat: '#e8e3d5',
    lines: ['Wind from the west, flour in my ears. A good day.',
            'The mill turns for whoever brings news. You brought some, I hope.'] },
  { id: 'saba',  name: 'Saba Pearl-Diver',      x: 665,  y: 700,  robe: '#1f7a6d', hat: '#f6ead2',
    lines: ['Brine pearls glow where the pools go quiet. Gather a few for me?',
            'Knee-deep water, sky-deep reflections. Mind you do not dive into yesterday.'] },
  { id: 'petr',  name: 'Petr the Wind-Reader',  x: 1540, y: 775,  robe: '#5b4a8a', hat: '#d9c8f2',
    lines: ['I have charted 10,000 gusts. Yours arrived this morning, smelling of tea.',
            'The Mesa Gate bell rings itself when a runner is near. Listen.'] },
  { id: 'zola',  name: 'Zola of the Market',    x: 1785, y: 1440, robe: '#c96a1e', hat: '#f2d492',
    lines: ['Salt for silk, silk for stories, stories for supper. What have you brought?',
            'A wedding cake must cross the dunes unmelted. The bride pays in salt-coin.'] },
  { id: 'tam',   name: 'Tam the Well-Keeper',   x: 1455, y: 1815, robe: '#4a7a3a', hat: '#e8e3d5',
    lines: ['Twelve buckets, eleven accounted for. The well keeps one as rent.',
            'Drink deep, runner. The steppe is thirsty work.'] },
  { id: 'ivo',   name: 'Ivo Kite-Wright',       x: 2115, y: 1715, robe: '#a03a6d', hat: '#f6ead2',
    lines: ['My best kite escaped toward the Ribcage Arch. She answers to whistling.',
            'A kite is just a sail that believed in itself.'] },
  { id: 'noor',  name: 'Noor Beacon-Tender',    x: 2735, y: 545,  robe: '#2c3e70', hat: '#f2d492',
    lines: ['The beacon drinks starlight and gives back roads.',
            'Light it with E when the route-book is full, runner. We will all see.'] },
];
export const npc = (id) => NPCS.find((n) => n.id === id);

// 12 quests: 7 legs of the Great Crossing (main, in order) and 5 camp
// quests (side, accepted by talking to their keeper). Targets are
// landmark ids; `collect` counts brine pearls gathered after accepting.
export const QUESTS = [
  { id: 'leg1', main: true,  title: 'The Great Crossing I — News for the Mill',
    desc: 'Carry the route-book north to the Turning Mill.', target: 'mill', reward: 20 },
  { id: 'leg2', main: true,  title: 'The Great Crossing II — The Brine Mirror',
    desc: 'Sail northwest and read the Brine Mirror at dawn.', target: 'brine-mirror', reward: 25 },
  { id: 'leg3', main: true,  title: 'The Great Crossing III — Observatory of Winds',
    desc: 'Take the wind-chart east to the Observatory.', target: 'observatory', reward: 30 },
  { id: 'leg4', main: true,  title: 'The Great Crossing IV — Red Mesa Gate',
    desc: 'Ring yourself through the Red Mesa Gate.', target: 'mesa-gate', reward: 35 },
  { id: 'leg5', main: true,  title: 'The Great Crossing V — Caravan Market',
    desc: 'South to the Market: trade the route-book seal for silk.', target: 'market', reward: 40 },
  { id: 'leg6', main: true,  title: 'The Great Crossing VI — Ribcage Arch',
    desc: 'Cross the Glass Dunes under the Ribcage Arch.', target: 'ribcage', reward: 45 },
  { id: 'leg7', main: true,  title: 'The Great Crossing VII — Light the Beacon',
    desc: 'North to Starfall Crater. Press E at the Beacon to finish.', target: 'beacon', reward: 100, interact: true },
  { id: 'side-pearls', main: false, giver: 'saba', title: "Saba's Brine Pearls",
    desc: 'Gather 5 brine pearls from the quiet pools.', collect: 5, reward: 30 },
  { id: 'side-cake', main: false, giver: 'zola', title: 'The Unmelted Cake',
    desc: 'Carry Zola\'s wedding cake to the Glass Dune Crown.', target: 'dune-crown', reward: 45 },
  { id: 'side-kite', main: false, giver: 'ivo', title: "Ivo's Runaway Kite",
    desc: 'Find the runaway kite at the Sunken Wagon.', target: 'wagon', reward: 30 },
  { id: 'side-bucket', main: false, giver: 'tam', title: 'Bucket Eleven',
    desc: 'Search the Cairn of First Wind for the missing bucket.', target: 'first-cairn', reward: 25 },
  { id: 'side-bell', main: false, giver: 'odo', title: "Odo's News",
    desc: 'Take Odo\'s mill-news to Petr at the Observatory.', target: 'observatory', reward: 25 },
];

// The worn caravan track the route line follows between landmarks.
export const ROUTE = ['dawn-camp', 'mill', 'brine-mirror', 'observatory',
  'mesa-gate', 'market', 'ribcage', 'beacon'];

// 40 brine pearls, seeded, biased toward the pools and off-route spots.
export const PEARLS = (() => {
  const r = rng(20261224);
  const out = [];
  while (out.length < 40) {
    const nearPools = out.length < 22;
    const x = nearPools ? 140 + r() * 1100 : 160 + r() * (W - 320);
    const y = nearPools ? 120 + r() * 980 : 160 + r() * (H - 320);
    if (LANDMARKS.some((l) => Math.hypot(l.x - x, l.y - y) < 90)) continue;
    out.push({ x: Math.round(x), y: Math.round(y), taken: false, phase: r() * 6.28 });
  }
  return out;
})();

// ---------------------------------------------------------------- terrain
// Paint the whole ground once into an offscreen canvas; the frame loop
// blits the camera slice and draws only living things on top.
export function paintTerrain() {
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const r = rng(112358);

  // Base: steppe gold under everything, then each basin as a wobbly blob.
  g.fillStyle = '#c9ad63'; g.fillRect(0, 0, W, H);
  for (const reg of REGIONS) {
    blob(g, reg.cx, reg.cy, reg.rx, reg.ry, reg.base, r);
    blob(g, reg.cx, reg.cy, reg.rx * 0.72, reg.ry * 0.72, reg.light, r, 0.55);
  }

  // Worn caravan track joining the crossing route.
  g.lineCap = 'round'; g.lineJoin = 'round';
  const pts = ROUTE.map((id) => landmark(id));
  for (const [wdt, col] of [[34, 'rgba(146,110,64,0.35)'], [18, 'rgba(120,88,48,0.30)']]) {
    g.strokeStyle = col; g.lineWidth = wdt; g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
    g.stroke();
  }
  g.strokeStyle = 'rgba(90,64,32,0.5)'; g.lineWidth = 3; g.setLineDash([2, 26]);
  g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.stroke();
  g.setLineDash([]);

  // Warm mineral stains under the cracks, so the pan is not flat.
  for (let i = 0; i < 90; i++) {
    const x = 60 + r() * 1500, y = 980 + r() * 1340;
    if (regionAt(x, y).id !== 'pan') continue;
    g.fillStyle = r() < 0.5 ? 'rgba(216,178,116,0.20)' : 'rgba(255,250,232,0.35)';
    g.beginPath(); g.ellipse(x, y, 60 + r() * 150, 30 + r() * 70, r() * 3, 0, 6.283); g.fill();
  }
  // Salt cracks: pale polygons webbing the White Pan.
  g.strokeStyle = 'rgba(170,140,92,0.42)'; g.lineWidth = 1.8;
  for (let i = 0; i < 520; i++) {
    const x = 60 + r() * 1500, y = 980 + r() * 1340;
    if (regionAt(x, y).id !== 'pan') continue;
    const rad = 15 + r() * 34, n = 5 + (r() * 3 | 0);
    g.beginPath();
    for (let k = 0; k <= n; k++) {
      const a = (k / n) * 6.283 + r() * 0.3;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad * 0.72;
      k ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.stroke();
  }

  // Brine pools: turquoise mirrors with white salt rims.
  for (let i = 0; i < 72; i++) {
    const x = 90 + r() * 1250, y = 80 + r() * 1120;
    if (regionAt(x, y).id !== 'brine') continue;
    const rx = 30 + r() * 76, ry = rx * (0.42 + r() * 0.25);
    g.fillStyle = 'rgba(250,246,230,0.9)';
    g.beginPath(); g.ellipse(x, y, rx + 9, ry + 7, r() * 0.6 - 0.3, 0, 6.283); g.fill();
    const grad = g.createRadialGradient(x - rx * 0.3, y - ry * 0.4, 6, x, y, rx);
    grad.addColorStop(0, '#a8ecdc'); grad.addColorStop(0.55, '#3fbfae'); grad.addColorStop(1, '#1d7f86');
    g.fillStyle = grad;
    g.beginPath(); g.ellipse(x, y, rx, ry, r() * 0.6 - 0.3, 0, 6.283); g.fill();
    g.strokeStyle = 'rgba(230,255,248,0.65)'; g.lineWidth = 3;
    g.beginPath(); g.ellipse(x, y, rx * 0.72, ry * 0.66, r() * 0.6 - 0.3, 0.4, 2.6); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.75)';
    for (let s = 0; s < 7; s++) g.fillRect(x + (r() - 0.5) * rx * 1.5, y + (r() - 0.5) * ry, 3, 2);
  }

  // Red Mesa plateaus: flat tops, strata bands, long shadows.
  for (let i = 0; i < 26; i++) {
    const x = 1050 + r() * 1500, y = 60 + r() * 950;
    if (regionAt(x, y).id !== 'mesa') continue;
    mesa(g, x, y, 70 + r() * 150, 34 + r() * 60, r);
  }
  // Steppe grass tufts and shrubs.
  for (let i = 0; i < 1500; i++) {
    const x = r() * W, y = r() * H, id = regionAt(x, y).id;
    if (id === 'steppe') tuft(g, x, y, r, '#8a7a34');
    else if (id === 'pan' && r() < 0.25) tuft(g, x, y, r, '#b3a06a');
    else if (id === 'dunes' && r() < 0.3) tuft(g, x, y, r, '#c2a15e');
  }
  // Glass dune ridges: sweeping light curves with shadow sides.
  for (let i = 0; i < 34; i++) {
    const x = 1950 + r() * 1180, y = 1050 + r() * 1280;
    if (regionAt(x, y).id !== 'dunes') continue;
    const len = 180 + r() * 320, bend = 30 + r() * 60;
    g.strokeStyle = 'rgba(255,250,232,0.85)'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(x - len / 2, y);
    g.quadraticCurveTo(x, y - bend, x + len / 2, y - bend * 0.3); g.stroke();
    g.strokeStyle = 'rgba(190,152,88,0.45)'; g.lineWidth = 12;
    g.beginPath(); g.moveTo(x - len / 2, y + 12);
    g.quadraticCurveTo(x, y - bend + 14, x + len / 2, y - bend * 0.3 + 12); g.stroke();
  }
  // Starfall Crater: dark bowl, glowing cracks, fallen-star sparkle.
  const cr = REGIONS[5];
  const cg = g.createRadialGradient(cr.cx, cr.cy, 60, cr.cx, cr.cy, 560);
  cg.addColorStop(0, '#2e2947'); cg.addColorStop(0.7, '#453e66'); cg.addColorStop(1, 'rgba(69,62,102,0)');
  g.fillStyle = cg; g.beginPath(); g.ellipse(cr.cx, cr.cy, 600, 470, 0, 0, 6.283); g.fill();
  g.strokeStyle = 'rgba(140,220,255,0.55)'; g.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    let x = cr.cx + (r() - 0.5) * 900, y = cr.cy + (r() - 0.5) * 680;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 60; g.lineTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 260; i++) {
    const x = cr.cx + (r() - 0.5) * 1250, y = cr.cy + (r() - 0.5) * 950;
    g.fillStyle = r() < 0.3 ? '#bfe9ff' : 'rgba(230,235,255,0.8)';
    g.fillRect(x, y, 2.4, 2.4);
  }
  // Rocks and cacti scattered by basin.
  for (let i = 0; i < 420; i++) {
    const x = 40 + r() * (W - 80), y = 40 + r() * (H - 80), id = regionAt(x, y).id;
    if (id === 'mesa' || id === 'crater') rock(g, x, y, 6 + r() * 16, id === 'mesa' ? '#8a4526' : '#5d5684', r);
    else if ((id === 'steppe' || id === 'dunes') && r() < 0.4) cactus(g, x, y, 0.7 + r() * 0.7);
    else if (r() < 0.5) rock(g, x, y, 4 + r() * 10, '#b8a888', r);
  }
  // World edge: a ring of salt cliffs so the pan feels bounded.
  g.strokeStyle = 'rgba(120,96,60,0.8)'; g.lineWidth = 26; g.strokeRect(6, 6, W - 12, H - 12);
  g.strokeStyle = 'rgba(250,243,223,0.9)'; g.lineWidth = 6; g.strokeRect(22, 22, W - 44, H - 44);
  return cv;
}

function blob(g, cx, cy, rx, ry, col, r, alpha = 1) {
  g.globalAlpha = alpha; g.fillStyle = col; g.beginPath();
  const n = 26;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * 6.283;
    const wob = 0.88 + 0.16 * Math.sin(a * 3 + cx * 0.01) + (r() - 0.5) * 0.05;
    const x = cx + Math.cos(a) * rx * wob, y = cy + Math.sin(a) * ry * wob;
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.closePath(); g.fill(); g.globalAlpha = 1;
}
function mesa(g, x, y, w, h, r) {
  g.fillStyle = 'rgba(90,40,20,0.35)';
  g.beginPath(); g.ellipse(x + w * 0.24, y + h * 0.95, w * 0.62, h * 0.34, 0, 0, 6.283); g.fill();
  const top = [[-0.5, 0], [-0.34, -h], [0.36, -h], [0.52, 0]];
  g.fillStyle = '#a8552f'; g.beginPath();
  top.forEach(([dx, dy], i) => { const px = x + dx * w, py = y + dy; i ? g.lineTo(px, py) : g.moveTo(px, py); });
  g.closePath(); g.fill();
  g.fillStyle = '#d97e4e'; g.beginPath();
  g.moveTo(x - w * 0.34, y - h); g.lineTo(x + w * 0.36, y - h);
  g.lineTo(x + w * 0.44, y - h * 0.72); g.lineTo(x - w * 0.42, y - h * 0.72);
  g.closePath(); g.fill();
  g.strokeStyle = 'rgba(255,205,160,0.6)'; g.lineWidth = 3;
  for (const f of [0.55, 0.34]) {
    g.beginPath(); g.moveTo(x - w * (0.5 - f * 0.14), y - h * f);
    g.lineTo(x + w * (0.52 - f * 0.14), y - h * f); g.stroke();
  }
  if (r() < 0.5) cactus(g, x + (r() - 0.5) * w * 0.5, y - h - 2, 0.8);
}
function tuft(g, x, y, r, col) {
  g.strokeStyle = col; g.lineWidth = 2; g.beginPath();
  for (let k = -2; k <= 2; k++) {
    g.moveTo(x, y); g.quadraticCurveTo(x + k * 3, y - 8, x + k * 5 + (r() - 0.5) * 4, y - 13 - r() * 7);
  }
  g.stroke();
}
function rock(g, x, y, s, col, r) {
  g.fillStyle = 'rgba(60,44,28,0.25)';
  g.beginPath(); g.ellipse(x + s * 0.4, y + s * 0.4, s, s * 0.4, 0, 0, 6.283); g.fill();
  g.fillStyle = col; g.beginPath();
  g.moveTo(x - s, y); g.lineTo(x - s * 0.4, y - s * (0.7 + r() * 0.5));
  g.lineTo(x + s * 0.5, y - s * 0.8); g.lineTo(x + s, y); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.28)';
  g.beginPath(); g.moveTo(x - s * 0.4, y - s * 0.9); g.lineTo(x + s * 0.5, y - s * 0.8);
  g.lineTo(x + s * 0.1, y - s * 0.2); g.closePath(); g.fill();
}
function cactus(g, x, y, s) {
  g.strokeStyle = '#3f7a44'; g.lineCap = 'round';
  g.lineWidth = 9 * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 42 * s); g.stroke();
  g.lineWidth = 6 * s;
  g.beginPath(); g.moveTo(x, y - 26 * s); g.lineTo(x - 14 * s, y - 26 * s); g.lineTo(x - 14 * s, y - 38 * s); g.stroke();
  g.beginPath(); g.moveTo(x, y - 18 * s); g.lineTo(x + 14 * s, y - 18 * s); g.lineTo(x + 14 * s, y - 32 * s); g.stroke();
  g.fillStyle = '#e86a92'; g.beginPath(); g.arc(x, y - 46 * s, 4.5 * s, 0, 6.283); g.fill();
}
