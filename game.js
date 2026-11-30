(() => {
'use strict';

const TILE = 48;
const W = 220, H = 220;
const SEA_Y = 168;
const T = { GRASS: 0, WATER: 1, SAND: 2, ROAD: 3, FIELD: 4, CITY: 5 };
const WORLD_W = W * TILE, WORLD_H = H * TILE;

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(20240613);

const ZONES = [
  { id: 'sea',   name: 'La mer',               color: '#1c5fa8', test: (x, y) => y >= SEA_Y },
  { id: 'port',  name: 'Le port',              color: '#c9a227', test: (x, y) => x >= 96 && x <= 124 && y >= 125 && y <= 141 },
  { id: 'stade', name: 'Le stade',             color: '#2e8b57', test: (x, y) => x >= 125 && x <= 141 && y >= 125 && y <= 141 },
  { id: 'parc',  name: 'Le parc',              color: '#4caf50', test: (x, y) => x >= 79 && x <= 95 && y >= 79 && y <= 95 },
  { id: 'centre',name: 'Centre-ville',         color: '#3a6ea5', test: (x, y) => x >= 96 && x <= 124 && y >= 96 && y <= 124 },
  { id: 'marche',name: 'Quartier commerçant',  color: '#e67e22', test: (x, y) => x >= 96 && x <= 124 && y >= 79 && y <= 95 },
  { id: 'resid', name: 'Quartier résidentiel', color: '#7fb069', test: (x, y) => x >= 79 && x <= 95 && y >= 96 && y <= 141 },
  { id: 'indus', name: 'Quartier industriel',  color: '#8d6e63', test: (x, y) => x >= 125 && x <= 141 && y >= 79 && y <= 124 },
  { id: 'city',  name: 'La ville',             color: '#777777', test: (x, y) => x >= 78 && x <= 141 && y >= 78 && y <= 141 },
  { id: 'sub',   name: 'La banlieue',          color: '#9e9e9e', test: (x, y) => x >= 60 && x <= 159 && y >= 60 && y <= 159 },
  { id: 'camp',  name: 'La campagne',          color: '#6aa84f', test: () => true },
];

const ZONE_POINTS = {
  centre: [110, 110], marche: [110, 87], resid: [87, 118], indus: [133, 100],
  port: [110, 133], parc: [87, 87], stade: [133, 133],
  city: [88, 130], sub: [110, 62], camp: [30, 30],
};

function zoneAt(tx, ty) {
  if (tx < 0 || ty < 0 || tx >= W || ty >= H) return ZONES[0];
  for (const z of ZONES) if (z.test(tx, ty)) return z;
  return ZONES[ZONES.length - 1];
}
function zoneAtPx(x, y) { return zoneAt(Math.floor(x / TILE), Math.floor(y / TILE)); }

const tiles = new Uint8Array(W * H);
const solid = new Uint8Array(W * H);
const buildings = [];
const idx = (x, y) => y * W + x;
const inB = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
function setTile(x, y, t) { if (inB(x, y)) tiles[idx(x, y)] = t; }
function tileAt(x, y) { return inB(x, y) ? tiles[idx(x, y)] : T.WATER; }
function isRoadT(x, y) { return tileAt(x, y) === T.ROAD; }

function nearestRoad(tx, ty) {
  for (let r = 0; r < 16; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        if (isRoadT(tx + dx, ty + dy)) return { x: tx + dx, y: ty + dy };
      }
    }
  }
  return { x: tx, y: ty };
}

const PALETTES = {
  tower: ['#37474f', '#455a64', '#546e7a', '#263238', '#4fc3f7'],
  shop: ['#ef6c00', '#e53935', '#f9a825', '#d84315', '#8e24aa'],
  house: ['#f8bbd0', '#fff59d', '#b3e5fc', '#dcedc8', '#ffccbc', '#e1bee7'],
  warehouse: ['#607d8b', '#78909c', '#795548', '#546e7a'],
  container: ['#e53935', '#1e88e5', '#fdd835', '#43a047', '#fb8c00', '#8e24aa'],
  parked: ['#eceff1', '#90a4ae', '#ef5350', '#42a5f5', '#ffee58', '#66bb6a'],
};
const pick = (arr) => arr[Math.floor(rng() * arr.length)];

function addSolid(tx, ty, color, kind) {
  if (!inB(tx, ty)) return;
  const t = tiles[idx(tx, ty)];
  if (t === T.ROAD || t === T.WATER) return;
  buildings.push({ tx, ty, color, kind });
  solid[idx(tx, ty)] = 1;
}

function genWorld() {
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const z = zoneAt(x, y).id;
      let t = T.GRASS;
      if (z === 'sea') t = T.WATER;
      else if (y >= SEA_Y - 4) t = T.SAND;
      else if (z === 'city') t = T.CITY;
      tiles[idx(x, y)] = t;
    }
  }

  for (let i = 0; i < 42; i++) {
    const fx = 2 + Math.floor(rng() * (W - 12));
    const fy = 2 + Math.floor(rng() * (SEA_Y - 10));
    const fw = 4 + Math.floor(rng() * 9), fh = 3 + Math.floor(rng() * 6);
    for (let y = fy; y < fy + fh && y < SEA_Y - 4; y++) {
      for (let x = fx; x < fx + fw && x < W; x++) {
        if (tiles[idx(x, y)] === T.GRASS) tiles[idx(x, y)] = T.FIELD;
      }
    }
  }

  for (let y = 0; y < SEA_Y - 2; y++) { setTile(109, y, T.ROAD); setTile(110, y, T.ROAD); }
  for (let x = 0; x < W; x++) { setTile(x, 109, T.ROAD); setTile(x, 110, T.ROAD); }

  for (let y = 76; y <= 143; y++) { setTile(76, y, T.ROAD); setTile(77, y, T.ROAD); setTile(142, y, T.ROAD); setTile(143, y, T.ROAD); }
  for (let x = 76; x <= 143; x++) { setTile(x, 76, T.ROAD); setTile(x, 77, T.ROAD); setTile(x, 142, T.ROAD); setTile(x, 143, T.ROAD); }

  for (let x = 0; x < W; x++) { setTile(x, 163, T.ROAD); setTile(x, 164, T.ROAD); }

  for (let x = 82; x <= 136; x += 6) for (let y = 78; y <= 141; y++) setTile(x, y, T.ROAD);
  for (let y = 82; y <= 136; y += 6) for (let x = 78; x <= 141; x++) setTile(x, y, T.ROAD);

  for (const x of [64, 68, 72, 148, 152, 156]) for (let y = 60; y <= 159; y++) setTile(x, y, T.ROAD);
  for (const y of [64, 68, 72, 148, 152, 156]) for (let x = 60; x <= 159; x++) setTile(x, y, T.ROAD);

  for (const x of [20, 45, 175, 200]) for (let y = 0; y < SEA_Y - 2; y++) setTile(x, y, T.ROAD);
  for (const y of [20, 45, 150]) for (let x = 0; x < W; x++) setTile(x, y, T.ROAD);

  for (let y = 78; y <= 141; y++) {
    for (let x = 78; x <= 141; x++) {
      if (tileAt(x, y) === T.ROAD) continue;
      const z = zoneAt(x, y).id;
      if (z === 'parc') { if (rng() < 0.45) addSolid(x, y, '#2d6a2d', 'tree'); continue; }
      if (z === 'stade') {
        const edge = (x >= 127 && x <= 139 && y >= 127 && y <= 139) &&
          (x === 127 || x === 139 || y === 127 || y === 139);
        if (edge) addSolid(x, y, '#90a4ae', 'stand');
        else if (x >= 129 && x <= 137 && y >= 129 && y <= 137) addSolid(x, y, '#388e3c', 'pitch');
        continue;
      }
      switch (z) {
        case 'centre': if (rng() < 0.9) addSolid(x, y, pick(PALETTES.tower), 'tower'); break;
        case 'marche': if (rng() < 0.85) addSolid(x, y, pick(PALETTES.shop), 'shop'); break;
        case 'resid':
          if (rng() < 0.5) addSolid(x, y, pick(PALETTES.house), 'house');
          else if (rng() < 0.35) addSolid(x, y, '#2d6a2d', 'tree');
          break;
        case 'indus': if (rng() < 0.8) addSolid(x, y, pick(PALETTES.warehouse), 'warehouse'); break;
        case 'port':
          if (rng() < 0.55) addSolid(x, y, pick(PALETTES.container), 'container');
          else if (rng() < 0.6) addSolid(x, y, pick(PALETTES.warehouse), 'warehouse');
          break;
        default:
          if (rng() < 0.7) addSolid(x, y, '#616161', 'block');
          else if (rng() < 0.08 && (isRoadT(x + 1, y) || isRoadT(x - 1, y) || isRoadT(x, y + 1) || isRoadT(x, y - 1))) {
            addSolid(x, y, pick(PALETTES.parked), 'parked');
          }
      }
    }
  }

  for (let y = 60; y <= 159; y++) {
    for (let x = 60; x <= 159; x++) {
      if (zoneAt(x, y).id !== 'sub') continue;
      const t = tileAt(x, y);
      if (t === T.ROAD || t === T.FIELD) continue;
      const r = rng();
      if (r < 0.10) addSolid(x, y, pick(PALETTES.house), 'house');
      else if (r < 0.17) addSolid(x, y, '#2d6a2d', 'tree');
    }
  }

  for (let i = 0; i < 130; i++) {
    const cx = Math.floor(rng() * W), cy = Math.floor(rng() * (SEA_Y - 4));
    const z = zoneAt(cx, cy).id;
    if (z === 'city' || z === 'sub') continue;
    const n = 4 + Math.floor(rng() * 10);
    for (let j = 0; j < n; j++) {
      const x = cx + Math.floor(rng() * 7) - 3, y = cy + Math.floor(rng() * 7) - 3;
      if (inB(x, y) && tiles[idx(x, y)] === T.GRASS) addSolid(x, y, '#1e5c1e', 'tree');
    }
  }

  const farms = [[20, 20], [45, 45], [175, 20], [200, 45], [20, 150], [45, 150], [175, 150], [200, 150]];
  for (const [fx, fy] of farms) {
    for (let y = fy - 2; y <= fy + 3 && y < SEA_Y - 4; y++) {
      for (let x = fx - 3; x <= fx + 4; x++) {
        if (inB(x, y) && tiles[idx(x, y)] === T.GRASS) tiles[idx(x, y)] = T.FIELD;
      }
    }
    addSolid(fx + 1, fy - 1, '#a0522d', 'house');
    addSolid(fx + 2, fy + 1, '#8b0000', 'barn');
    if (rng() < 0.7) addSolid(fx - 1, fy + 1, '#1e5c1e', 'tree');
  }
}

const colis = [];
function genColis() {
  const wanted = [
    'centre', 'marche', 'resid', 'indus', 'port', 'parc', 'stade',
    'sub', 'sub', 'sub', 'camp', 'camp', 'camp', 'camp',
  ];
  for (const zid of wanted) {
    const [px, py] = ZONE_POINTS[zid];
    const r = nearestRoad(px + Math.floor(rng() * 8) - 4, py + Math.floor(rng() * 8) - 4);
    colis.push({ x: (r.x + 0.5) * TILE, y: (r.y + 0.5) * TILE, taken: false });
  }
  let guard = 0;
  while (colis.length < 24 && guard++ < 20000) {
    const x = 1 + Math.floor(rng() * (W - 2)), y = 1 + Math.floor(rng() * (SEA_Y - 4));
    if (!isRoadT(x, y)) continue;
    const px = (x + 0.5) * TILE, py = (y + 0.5) * TILE;
    if (colis.every(c => (c.x - px) ** 2 + (c.y - py) ** 2 > 40 * 40)) colis.push({ x: px, y: py, taken: false });
  }
}

const player = { x: 0, y: 0, angle: 0, vx: 0, vy: 0, r: 12, vF: 0, vL: 0, braking: false };
const SPAWN = { tx: 110, ty: 108 };
function resetPlayer() {
  player.x = (SPAWN.tx + 0.5) * TILE;
  player.y = (SPAWN.ty + 0.5) * TILE;
  player.angle = -Math.PI / 2; player.vx = 0; player.vy = 0; player.vF = 0; player.vL = 0;
}

const traffic = [];
function spawnTraffic(n) {
  const spots = [];
  let guard = 0;
  while (spots.length < n && guard++ < 40000) {
    const x = 1 + Math.floor(rng() * (W - 2)), y = 1 + Math.floor(rng() * (SEA_Y - 4));
    if (!isRoadT(x, y)) continue;
    if ((x - SPAWN.tx) ** 2 + (y - SPAWN.ty) ** 2 < 30 * 30) continue;
    if (spots.every(s => (s.x - x) ** 2 + (s.y - y) ** 2 > 15 * 15)) spots.push({ x, y });
  }
  const colors = ['#e53935', '#1e88e5', '#fdd835', '#43a047', '#fb8c00', '#8e24aa', '#eceff1', '#26c6da'];
  for (const s of spots) {
    traffic.push({
      x: (s.x + 0.5) * TILE, y: (s.y + 0.5) * TILE,
      angle: rng() * Math.PI * 2, speed: 80 + rng() * 70,
      color: pick(colors), wp: [], from: null,
    });
  }
}

function chooseNext(c) {
  const tx = Math.floor(c.x / TILE), ty = Math.floor(c.y / TILE);
  const dirs = [[1, 0, 0], [-1, 0, Math.PI], [0, 1, Math.PI / 2], [0, -1, -Math.PI / 2]];
  let opts = [];
  for (const [dx, dy, a] of dirs) if (isRoadT(tx + dx, ty + dy)) opts.push({ dx, dy, a });
  if (!opts.length) { c.wp = [{ x: (tx + 0.5) * TILE, y: (ty + 0.5) * TILE }]; return; }
  if (c.from) {
    const fwd = opts.filter(o => !(tx + o.dx === c.from.x && ty + o.dy === c.from.y));
    if (fwd.length) opts = fwd;
  }
  const straight = opts.filter(o => Math.abs(o.a - c.angle) < 0.01);
  const p = straight.length && rng() < 0.75 ? straight[0] : opts[Math.floor(rng() * opts.length)];
  c.from = { x: tx, y: ty };
  c.wp = [{ x: (tx + p.dx + 0.5) * TILE, y: (ty + p.dy + 0.5) * TILE }];
}

let mission = null;
let score = 0, deliveries = 0;

function newMission() {
  const avail = colis.filter(c => !c.taken);
  if (!avail.length) { for (const c of colis) c.taken = false; newMission(); return; }
  const pickup = avail[Math.floor(rng() * avail.length)];
  const zoneIds = Object.keys(ZONE_POINTS).filter(z => z !== 'sea' && z !== zoneAt(Math.floor(pickup.x / TILE), Math.floor(pickup.y / TILE)).id);
  const zid = zoneIds[Math.floor(rng() * zoneIds.length)];
  const [px, py] = ZONE_POINTS[zid];
  const r = nearestRoad(px + Math.floor(rng() * 10) - 5, py + Math.floor(rng() * 10) - 5);
  mission = {
    pickup,
    dest: { x: (r.x + 0.5) * TILE, y: (r.y + 0.5) * TILE, zoneName: zoneAt(r.x, r.y).name },
    active: false,
  };
}

let state = 'title';
let paused = false;
let simTime = 0;
let muted = false;
let best = 0;
try { best = parseInt(localStorage.getItem('owd_best') || '0', 10) || 0; } catch (e) { best = 0; }

const keys = {};
const touch = { up: false, down: false, left: false, right: false, brake: false };
const pad = { active: false, steer: 0, up: false, down: false, hand: false, start: false };
let prevPadStart = false;

function readPad() {
  pad.active = false; pad.steer = 0; pad.up = false; pad.down = false; pad.hand = false; pad.start = false;
  try {
    const ps = (navigator.getGamepads ? navigator.getGamepads() : []) || [];
    for (const p of ps) {
      if (p && p.connected) {
        pad.active = true;
        const dz = 0.18;
        const ax = p.axes && p.axes.length > 0 ? (p.axes[0] || 0) : 0;
        const ay = p.axes && p.axes.length > 1 ? (p.axes[1] || 0) : 0;
        pad.steer = Math.abs(ax) > dz ? ax : 0;
        if (Math.abs(ay) > dz && ay < 0) pad.up = true;
        const b = p.buttons || [];
        const pr = (i) => !!(b[i] && b[i].pressed);
        pad.up = pad.up || pr(0) || pr(7) || pr(12);
        pad.down = pr(1) || pr(6) || pr(13);
        pad.hand = pr(2) || pr(3) || pr(4) || pr(5);
        pad.start = pr(9);
        break;
      }
    }
  } catch (e) { /* ignore */ }
}

let actx = null, engineOsc = null, engineGain = null, skidOsc = null, skidGain = null;
function ensureAudio() {
  if (!actx) {
    try {
      actx = new (window.AudioContext || window.webkitAudioContext)();
      engineOsc = actx.createOscillator();
      engineGain = actx.createGain();
      engineOsc.type = 'sawtooth';
      engineOsc.frequency.value = 60;
      engineGain.gain.value = 0.0;
      engineOsc.connect(engineGain); engineGain.connect(actx.destination);
      engineOsc.start();
      skidOsc = actx.createOscillator();
      skidGain = actx.createGain();
      skidOsc.type = 'sawtooth';
      skidOsc.frequency.value = 170;
      skidGain.gain.value = 0.0;
      skidOsc.connect(skidGain); skidGain.connect(actx.destination);
      skidOsc.start();
    } catch (e) { actx = null; }
  }
  if (actx && actx.resume) actx.resume();
}
function updateEngineSound(up) {
  if (!actx || muted) return;
  try {
    const rpm = Math.min(1, Math.abs(player.vF) / 340);
    const t = actx.currentTime;
    engineOsc.frequency.setTargetAtTime(55 + rpm * 170 + (up ? 10 : 0), t, 0.06);
    engineGain.gain.setTargetAtTime(0.028 + rpm * 0.035, t, 0.1);
    const skidAmt = (Math.abs(player.vL) > 80 && Math.abs(player.vF) > 90) ? Math.min(0.05, (Math.abs(player.vL) - 80) * 0.0007) : 0;
    skidGain.gain.setTargetAtTime(skidAmt, t, 0.05);
    skidOsc.frequency.setTargetAtTime(150 + Math.random() * 60, t, 0.05);
  } catch (e) { /* ignore */ }
}
function beep(freq, dur, type, gain, delay) {
  if (!actx || muted) return;
  try {
    const o = actx.createOscillator(), g = actx.createGain();
    const t0 = actx.currentTime + (delay || 0);
    o.type = type || 'square';
    o.frequency.value = freq;
    g.gain.value = gain || 0.05;
    o.connect(g); g.connect(actx.destination);
    o.start(t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.stop(t0 + dur);
  } catch (e) { /* ignore */ }
}
const sndPickup = () => { beep(880, 0.1); beep(1320, 0.16, 'square', 0.045, 0.06); };
const sndDeliver = () => { beep(660, 0.1); beep(880, 0.1, 'square', 0.05, 0.09); beep(1174, 0.22, 'square', 0.05, 0.18); };
const sndCrash = () => beep(90, 0.22, 'sawtooth', 0.08);

const skidMarks = [];
const particles = [];
let shake = 0;

function tileBlocking(tx, ty) {
  if (!inB(tx, ty)) return true;
  return tiles[idx(tx, ty)] === T.WATER || solid[idx(tx, ty)] === 1;
}

function collide() {
  const r = player.r;
  for (let pass = 0; pass < 2; pass++) {
    const tx0 = Math.floor((player.x - r) / TILE), tx1 = Math.floor((player.x + r) / TILE);
    const ty0 = Math.floor((player.y - r) / TILE), ty1 = Math.floor((player.y + r) / TILE);
    for (let ty = ty0; ty <= ty1; ty++) {
      for (let tx = tx0; tx <= tx1; tx++) {
        if (!tileBlocking(tx, ty)) continue;
        const rx = tx * TILE, ry = ty * TILE;
        const cx = Math.max(rx, Math.min(player.x, rx + TILE));
        const cy = Math.max(ry, Math.min(player.y, ry + TILE));
        let dx = player.x - cx, dy = player.y - cy;
        let d = Math.hypot(dx, dy);
        if (d >= r) continue;
        if (d === 0) { dx = 0; dy = -1; d = 1; }
        const nx = dx / d, ny = dy / d;
        player.x += nx * (r - d);
        player.y += ny * (r - d);
        const vn = player.vx * nx + player.vy * ny;
        if (vn < 0) {
          if (-vn > 150) { sndCrash(); shake = Math.min(16, -vn * 0.05); }
          player.vx -= vn * nx;
          player.vy -= vn * ny;
        }
      }
    }
  }
  player.x = Math.max(r, Math.min(WORLD_W - r, player.x));
  player.y = Math.max(r, Math.min(WORLD_H - r, player.y));
}

let lastZone = zoneAt(SPAWN.tx, SPAWN.ty);
let bannerUntil = 0, bannerText = '';
function showBanner(text) { bannerText = text; bannerUntil = simTime + 2.6; }

function step(dt) {
  if (state !== 'playing' || paused) return;
  simTime += dt;

  const up = keys['ArrowUp'] || keys['KeyW'] || touch.up || pad.up;
  const down = keys['ArrowDown'] || keys['KeyS'] || touch.down || pad.down;
  const left = keys['ArrowLeft'] || keys['KeyA'] || keys['KeyQ'] || touch.left;
  const right = keys['ArrowRight'] || keys['KeyD'] || touch.right;
  const hand = keys['Space'] || touch.brake || pad.hand;
  player.braking = !!down;

  const tx = Math.floor(player.x / TILE), ty = Math.floor(player.y / TILE);
  const onRoad = isRoadT(tx, ty);
  const terr = tileAt(tx, ty);

  const cos = Math.cos(player.angle), sin = Math.sin(player.angle);
  const rx = -sin, ry = cos;
  let vF = player.vx * cos + player.vy * sin;
  let vL = player.vx * rx + player.vy * ry;

  const MAXF = onRoad ? 340 : (terr === T.FIELD || terr === T.SAND ? 90 : 150);
  const MAXR = 120;
  if (up) vF += 210 * dt;
  if (down) vF -= (vF > 5 ? 480 : 230) * dt;
  vF = Math.max(-MAXR, Math.min(MAXF, vF));

  const drag = onRoad ? 0.7 : (terr === T.FIELD || terr === T.SAND ? 2.4 : 1.7);
  vF -= vF * drag * dt;
  if (hand) { vF -= vF * 2.4 * dt; vL -= vL * 6 * dt; }

  const kbSteer = (left ? -1 : 0) + (right ? 1 : 0);
  const steer = Math.max(-1, Math.min(1, kbSteer + pad.steer));
  const speedFactor = Math.max(-1, Math.min(1, vF / 110));
  const turnRate = 2.7 * (1 - 0.5 * Math.min(1, Math.abs(vF) / MAXF));
  if (Math.abs(vF) > 4) player.angle += steer * turnRate * dt * speedFactor;

  const c2 = Math.cos(player.angle), s2 = Math.sin(player.angle);
  const r2x = -s2, r2y = c2;
  vL -= vL * (hand ? 2.0 : 7.5) * dt;

  player.vx = c2 * vF + r2x * vL;
  player.vy = s2 * vF + r2y * vL;
  player.vF = vF;
  player.vL = vL;

  const prevX = player.x, prevY = player.y;
  player.x += player.vx * dt;
  player.y += player.vy * dt;
  collide();

  const skidding = (Math.abs(vL) > 80 && Math.abs(vF) > 90) || (hand && Math.abs(vF) > 110);
  if (skidding) {
    const bx = player.x - c2 * 10, by = player.y - s2 * 10;
    skidMarks.push({ x1: bx - r2x * 7, y1: by - r2y * 7, x2: bx + r2x * 7, y2: by + r2y * 7 });
    skidMarks.push({ x1: prevX - Math.cos(player.angle) * 10 - (-Math.sin(player.angle)) * 7, y1: prevY - Math.sin(player.angle) * 10 - Math.cos(player.angle) * 7, x2: bx - (-Math.sin(player.angle)) * 7, y2: by - Math.cos(player.angle) * 7 });
    if (skidMarks.length > 2500) skidMarks.splice(0, 500);
  }

  if (!onRoad && Math.abs(vF) > 60 && particles.length < 300) {
    const dust = terr === T.FIELD || terr === T.SAND;
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -8 : 8;
      particles.push({
        x: player.x - c2 * 12 + r2x * side,
        y: player.y - s2 * 12 + r2y * side,
        vx: -player.vx * 0.15 + (rng() - 0.5) * 40,
        vy: -player.vy * 0.15 + (rng() - 0.5) * 40,
        life: 0.7 + rng() * 0.5, maxLife: 1.2,
        size: dust ? 4 + rng() * 4 : 3 + rng() * 3,
        col: dust ? '190,160,110' : '150,150,150',
      });
    }
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vx *= 0.96; p.vy *= 0.96;
    if (p.life <= 0) particles.splice(i, 1);
  }

  for (const c of traffic) {
    if (!c.wp.length) chooseNext(c);
    const wp = c.wp[0];
    const dx = wp.x - c.x, dy = wp.y - c.y;
    const d = Math.hypot(dx, dy);
    if (d < 5) { c.wp.shift(); chooseNext(c); continue; }
    c.angle = Math.atan2(dy, dx);
    c.x += Math.cos(c.angle) * c.speed * dt;
    c.y += Math.sin(c.angle) * c.speed * dt;
    const pd = Math.hypot(player.x - c.x, player.y - c.y);
    if (pd < 24) {
      const nx = (player.x - c.x) / (pd || 1), ny = (player.y - c.y) / (pd || 1);
      player.x = c.x + nx * 24;
      player.y = c.y + ny * 24;
      const vn = player.vx * nx + player.vy * ny;
      if (vn < 0) {
        if (-vn > 150) { sndCrash(); shake = Math.min(16, -vn * 0.05); }
        player.vx -= 1.6 * vn * nx;
        player.vy -= 1.6 * vn * ny;
      }
      player.vx *= 0.5; player.vy *= 0.5;
    }
  }

  for (const c of colis) {
    if (c.taken) continue;
    if (Math.hypot(player.x - c.x, player.y - c.y) < 28) {
      c.taken = true;
      score += 1;
      sndPickup();
      if (mission && mission.pickup === c) mission.active = true;
    }
  }

  if (mission && mission.active) {
    if (Math.hypot(player.x - mission.dest.x, player.y - mission.dest.y) < 36) {
      deliveries += 1;
      score += 5;
      sndDeliver();
      if (score > best) {
        best = score;
        try { localStorage.setItem('owd_best', String(best)); } catch (e) { /* ignore */ }
      }
      newMission();
    }
  }

  const z = zoneAtPx(player.x, player.y);
  if (z.id !== lastZone.id) {
    lastZone = z;
    showBanner(z.name);
  }

  updateEngineSound(!!up);
}

let canvas, ctx, mini, miniCtx, mmCanvas, mmCtx;
let camX = 0, camY = 0, zoom = 1;

function hashShade(x, y) { return ((x * 73856093) ^ (y * 19349663)) >>> 0; }

const GROUND = {
  [T.GRASS]: ['#4e9a43', '#4a9440', '#529e46'],
  [T.WATER]: ['#1c5fa8'],
  [T.SAND]: ['#e0cf9a', '#dcc893', '#e6d6a4'],
  [T.ROAD]: ['#3d3d3f'],
  [T.FIELD]: ['#a8894a', '#a3844a', '#ad8d4e'],
  [T.CITY]: ['#7d7d7d', '#7a7a7a', '#808080'],
};

function buildMinimap() {
  mmCanvas = document.createElement('canvas');
  mmCanvas.width = W; mmCanvas.height = H;
  mmCtx = mmCanvas.getContext('2d');
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const t = tiles[idx(x, y)];
      mmCtx.fillStyle = t === T.ROAD ? '#e8e8e8' : zoneAt(x, y).color;
      mmCtx.fillRect(x, y, 1, 1);
    }
  }
}

function drawGround(x, y) {
  const t = tileAt(x, y);
  const px = x * TILE, py = y * TILE;
  const h = hashShade(x, y);
  if (t === T.WATER) {
    ctx.fillStyle = '#1c5fa8';
    ctx.fillRect(px, py, TILE, TILE);
    if (((x * 3 + y * 7 + Math.floor(simTime * 2)) % 6) === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.fillRect(px + 6, py + 20, 16, 3);
      ctx.fillRect(px + 26, py + 34, 12, 3);
    }
    return;
  }
  const shades = GROUND[t] || GROUND[T.GRASS];
  ctx.fillStyle = shades[h % shades.length];
  ctx.fillRect(px, py, TILE, TILE);
  if (t === T.GRASS) {
    ctx.fillStyle = 'rgba(0,0,0,0.10)';
    ctx.fillRect(px + (h % 30) + 4, py + ((h >> 5) % 30) + 4, 3, 6);
    ctx.fillRect(px + ((h >> 9) % 30) + 4, py + (h % 20) + 20, 3, 6);
  } else if (t === T.FIELD) {
    ctx.fillStyle = 'rgba(60,40,10,0.25)';
    for (let yy = py + 6; yy < py + TILE; yy += 9) ctx.fillRect(px + 3, yy, TILE - 6, 2);
  } else if (t === T.SAND) {
    ctx.fillStyle = 'rgba(120,100,50,0.25)';
    ctx.fillRect(px + (h % 36) + 4, py + ((h >> 4) % 36) + 4, 3, 3);
    ctx.fillRect(px + ((h >> 8) % 36) + 4, py + ((h >> 3) % 30) + 8, 3, 3);
  } else if (t === T.ROAD) {
    const n = !isRoadT(x, y - 1), s = !isRoadT(x, y + 1), w = !isRoadT(x - 1, y), e = !isRoadT(x + 1, y);
    ctx.fillStyle = '#9e9e9e';
    if (n) ctx.fillRect(px, py, TILE, 4);
    if (s) ctx.fillRect(px, py + TILE - 4, TILE, 4);
    if (w) ctx.fillRect(px, py, 4, TILE);
    if (e) ctx.fillRect(px + TILE - 4, py, 4, TILE);
    const horiz = isRoadT(x - 1, y) || isRoadT(x + 1, y);
    const vert = isRoadT(x, y - 1) || isRoadT(x, y + 1);
    ctx.fillStyle = 'rgba(230,230,230,0.75)';
    if (horiz && !vert) ctx.fillRect(px + 4, py + TILE / 2 - 2, TILE - 8, 4);
    else if (vert && !horiz) ctx.fillRect(px + TILE / 2 - 2, py + 4, 4, TILE - 8);
    else if ((x + y) % 2 === 0) ctx.fillRect(px + TILE / 2 - 2, py + TILE / 2 - 2, 4, 4);
  } else if (t === T.CITY) {
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    if (h % 3 === 0) ctx.fillRect(px + 8, py + 8, 32, 32);
  }
}

function drawBuilding(b) {
  const px = b.tx * TILE, py = b.ty * TILE;
  if (b.kind === 'tree') {
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath(); ctx.ellipse(px + TILE / 2 + 5, py + TILE / 2 + 7, TILE * 0.34, TILE * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e4d1e';
    ctx.beginPath(); ctx.arc(px + TILE / 2, py + TILE / 2, TILE * 0.36, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = b.color === '#2d6a2d' ? '#3f8f3f' : '#2f7a2f';
    ctx.beginPath(); ctx.arc(px + TILE / 2 - 4, py + TILE / 2 - 5, TILE * 0.24, 0, Math.PI * 2); ctx.fill();
    return;
  }
  if (b.kind === 'parked') {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(px + 6, py + 9, 36, 20);
    ctx.fillStyle = b.color;
    ctx.fillRect(px + 5, py + 6, 38, 26);
    ctx.fillStyle = '#bfe6ff';
    ctx.fillRect(px + 24, py + 9, 10, 20);
    ctx.fillStyle = '#222';
    ctx.fillRect(px + 8, py + 4, 7, 5); ctx.fillRect(px + 8, py + 31, 7, 5);
    ctx.fillRect(px + 34, py + 4, 7, 5); ctx.fillRect(px + 34, py + 31, 7, 5);
    return;
  }
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fillRect(px + 5, py + 7, TILE - 4, TILE - 4);
  ctx.fillStyle = b.color;
  ctx.fillRect(px + 2, py + 2, TILE - 4, TILE - 4);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(px + 2, py + 2, TILE - 4, TILE - 4);
  if (b.kind === 'tower') {
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let wy = py + 8; wy < py + TILE - 6; wy += 9) {
      for (let wx = px + 7; wx < px + TILE - 8; wx += 10) ctx.fillRect(wx, wy, 6, 5);
    }
  } else if (b.kind === 'shop') {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let wx = px + 5; wx < px + TILE - 5; wx += 8) ctx.fillRect(wx, py + TILE - 12, 5, 8);
  } else if (b.kind === 'house') {
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(px + TILE / 2 - 4, py + TILE - 14, 8, 10);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.moveTo(px + 4, py + TILE / 2); ctx.lineTo(px + TILE - 4, py + TILE / 2); ctx.stroke();
  } else if (b.kind === 'warehouse' || b.kind === 'barn') {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(px + 10, py + TILE - 20, TILE - 20, 14);
  } else if (b.kind === 'container') {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let wx = px + 6; wx < px + TILE - 6; wx += 7) ctx.fillRect(wx, py + 5, 3, TILE - 10);
  } else if (b.kind === 'pitch') {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(px + 3, py + TILE / 2 - 1, TILE - 6, 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.strokeRect(px + 6, py + 6, TILE - 12, TILE - 12);
  }
}

function drawCar(x, y, angle, color, opts) {
  opts = opts || {};
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(2, 4, 16, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = shade(color, -30);
  ctx.fillRect(-14, -8, 28, 16);
  ctx.fillStyle = color;
  ctx.fillRect(-14, -8, 28, 7);
  ctx.fillStyle = shade(color, 25);
  ctx.fillRect(-14, -1, 28, 7);
  ctx.fillStyle = 'rgba(190,230,255,0.95)';
  ctx.fillRect(1, -6, 8, 12);
  ctx.fillStyle = 'rgba(20,20,20,0.9)';
  ctx.fillRect(-11, -11, 6, 4); ctx.fillRect(-11, 7, 6, 4);
  ctx.fillRect(7, -11, 6, 4); ctx.fillRect(7, 7, 6, 4);
  const hl = opts.night ? 0.95 : 0.55;
  ctx.fillStyle = `rgba(255,255,220,${hl})`;
  ctx.fillRect(13, -6, 3, 4); ctx.fillRect(13, 2, 3, 4);
  if (opts.braking) {
    ctx.fillStyle = '#ff1744';
    ctx.fillRect(-15, -6, 3, 4); ctx.fillRect(-15, 2, 3, 4);
  }
  ctx.restore();
  if (opts.night) {
    const g = ctx.createLinearGradient(x, y, x + Math.cos(angle) * 150, y + Math.sin(angle) * 150);
    g.addColorStop(0, 'rgba(255,255,210,0.20)');
    g.addColorStop(1, 'rgba(255,255,210,0)');
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(14, -9);
    ctx.lineTo(150, -42);
    ctx.lineTo(150, 42);
    ctx.lineTo(14, 9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}

function nightFactor() {
  const dayT = (simTime % 300) / 300;
  const daylight = 0.5 + 0.5 * Math.sin(dayT * Math.PI * 2 + Math.PI / 2);
  return Math.max(0, Math.min(1, 1 - daylight * 1.7));
}

function draw() {
  if (!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  const cw = canvas.width / dpr, ch = canvas.height / dpr;

  const speedF = Math.min(1, Math.abs(player.vF) / 340);
  const targetZoom = 1 - 0.10 * speedF;
  zoom += (targetZoom - zoom) * 0.08;
  const viewW = cw / zoom, viewH = ch / zoom;
  const tX = Math.max(0, Math.min(WORLD_W - viewW, player.x - viewW / 2));
  const tY = Math.max(0, Math.min(WORLD_H - viewH, player.y - viewH / 2));
  camX += (tX - camX) * 0.12;
  camY += (tY - camY) * 0.12;
  shake *= 0.86;
  const shX = (Math.random() - 0.5) * shake, shY = (Math.random() - 0.5) * shake;

  ctx.setTransform(zoom * dpr, 0, 0, zoom * dpr,
    cw * dpr / 2 - (camX + viewW / 2) * zoom * dpr + shX * dpr,
    ch * dpr / 2 - (camY + viewH / 2) * zoom * dpr + shY * dpr);

  ctx.fillStyle = '#0b3d6e';
  ctx.fillRect(camX - 60, camY - 60, viewW + 120, viewH + 120);

  const x0 = Math.max(0, Math.floor(camX / TILE)), x1 = Math.min(W - 1, Math.ceil((camX + viewW) / TILE));
  const y0 = Math.max(0, Math.floor(camY / TILE)), y1 = Math.min(H - 1, Math.ceil((camY + viewH) / TILE));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) drawGround(x, y);
  }

  ctx.strokeStyle = 'rgba(15,15,15,0.4)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (const s of skidMarks) {
    if (s.x2 < camX - 40 || s.x1 > camX + viewW + 40 || s.y2 < camY - 40 || s.y1 > camY + viewH + 40) continue;
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
  }
  ctx.stroke();

  for (const b of buildings) {
    const px = b.tx * TILE, py = b.ty * TILE;
    if (px < camX - TILE || py < camY - TILE || px > camX + viewW + TILE || py > camY + viewH + TILE) continue;
    drawBuilding(b);
  }

  const night = nightFactor();
  if (night > 0.02) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = 'rgba(8,12,44,' + (night * 0.5).toFixed(3) + ')';
    ctx.fillRect(0, 0, cw, ch);
    ctx.setTransform(zoom * dpr, 0, 0, zoom * dpr,
      cw * dpr / 2 - (camX + viewW / 2) * zoom * dpr + shX * dpr,
      ch * dpr / 2 - (camY + viewH / 2) * zoom * dpr + shY * dpr);
  }

  for (let i = 0; i < colis.length; i++) {
    const c = colis[i];
    if (c.taken) continue;
    if (c.x < camX - 30 || c.x > camX + viewW + 30 || c.y < camY - 30 || c.y > camY + viewH + 30) continue;
    const isMission = mission && !mission.active && mission.pickup === c;
    const bob = Math.sin(simTime * 3 + i) * 3;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.ellipse(c.x, c.y + 8, 9, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isMission ? '#ffd54f' : '#fff176';
    ctx.beginPath(); ctx.arc(c.x, c.y + bob, isMission ? 10 : 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b8860b';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('★', c.x, c.y + bob + 1);
  }

  if (mission && mission.active) {
    const d = mission.dest;
    if (d.x > camX - 60 && d.x < camX + viewW + 60 && d.y > camY - 60 && d.y < camY + viewH + 60) {
      const pulse = 12 + Math.sin(simTime * 5) * 4;
      ctx.fillStyle = 'rgba(105,240,174,0.35)';
      ctx.beginPath(); ctx.arc(d.x, d.y, pulse + 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#69f0ae';
      ctx.beginPath(); ctx.arc(d.x, d.y, pulse * 0.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#004d25';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('◆', d.x, d.y + 1);
    }
  }

  for (const p of particles) {
    if (p.x < camX - 20 || p.x > camX + viewW + 20 || p.y < camY - 20 || p.y > camY + viewH + 20) continue;
    ctx.fillStyle = 'rgba(' + p.col + ',' + (p.life / p.maxLife * 0.45).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1.4 - p.life / p.maxLife * 0.4), 0, Math.PI * 2); ctx.fill();
  }

  for (const c of traffic) drawCar(c.x, c.y, c.angle, c.color, { night: night > 0.25 });
  drawCar(player.x, player.y, player.angle, '#d32f2f', { night: night > 0.25, braking: player.braking });

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const target = mission ? (mission.active ? mission.dest : mission.pickup) : null;
  if (target) {
    const sx = (target.x - camX) * zoom + shX + cw / 2 - viewW / 2 * zoom + viewW / 2 * zoom;
    const sy = (target.y - camY) * zoom + shY;
    const x = (target.x - camX) * zoom + shX;
    const y = (target.y - camY) * zoom + shY;
    if (x < 0 || y < 0 || x > cw || y > ch) {
      const a = Math.atan2(target.y - player.y, target.x - player.x);
      const ex = cw / 2 + Math.cos(a) * (Math.min(cw, ch) / 2 - 40);
      const ey = ch / 2 + Math.sin(a) * (Math.min(cw, ch) / 2 - 40);
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(a);
      ctx.fillStyle = mission.active ? '#69f0ae' : '#ffd54f';
      ctx.beginPath();
      ctx.moveTo(14, 0); ctx.lineTo(-8, -9); ctx.lineTo(-8, 9);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  drawMinimap();
}

function drawMinimap() {
  const s = mini.width / W;
  miniCtx.clearRect(0, 0, mini.width, mini.height);
  miniCtx.drawImage(mmCanvas, 0, 0, mini.width, mini.height);
  miniCtx.fillStyle = '#fff176';
  for (const c of colis) if (!c.taken) miniCtx.fillRect(c.x / TILE * s - 1.5, c.y / TILE * s - 1.5, 3, 3);
  if (mission) {
    const p = mission.active ? mission.dest : mission.pickup;
    miniCtx.fillStyle = mission.active ? '#69f0ae' : '#ffd54f';
    miniCtx.fillRect(p.x / TILE * s - 3, p.y / TILE * s - 3, 6, 6);
  }
  miniCtx.fillStyle = '#ffffff';
  for (const c of traffic) miniCtx.fillRect(c.x / TILE * s - 1, c.y / TILE * s - 1, 2, 2);
  miniCtx.save();
  miniCtx.translate(player.x / TILE * s, player.y / TILE * s);
  miniCtx.rotate(player.angle);
  miniCtx.fillStyle = '#ff1744';
  miniCtx.beginPath();
  miniCtx.moveTo(5, 0); miniCtx.lineTo(-3, -3); miniCtx.lineTo(-3, 3);
  miniCtx.closePath(); miniCtx.fill();
  miniCtx.restore();
}

const el = {};
function updateHUD() {
  el.speed.textContent = String(Math.round(Math.abs(player.vF) * 0.35));
  el.zone.textContent = lastZone.name;
  el.score.textContent = String(score);
  el.deliv.textContent = String(deliveries);
  if (mission) {
    el.mission.textContent = mission.active
      ? 'Mission : livre le colis à ' + mission.dest.zoneName + ' ◆'
      : 'Mission : récupère le colis doré ★  (record : ' + best + ')';
  }
  if (el.pad) el.pad.textContent = 'Manette : ' + (pad.active ? 'détectée 🎮' : 'non détectée');
  if (simTime < bannerUntil) {
    el.banner.textContent = bannerText;
    el.banner.classList.add('show');
  } else {
    el.banner.classList.remove('show');
  }
}

function resize() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}

function startGame() {
  if (state === 'title') {
    state = 'playing';
    el.title.classList.add('hidden');
  }
  ensureAudio();
}

function bindInput() {
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    keys[e.code] = true;
    ensureAudio();
    if (e.code === 'Enter') startGame();
    if (e.code === 'KeyP' && state === 'playing') paused = !paused;
    if (e.code === 'KeyM') muted = !muted;
    if (e.code === 'KeyR' && state === 'playing') resetPlayer();
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });
  window.addEventListener('resize', resize);
  window.addEventListener('pointerdown', () => { if (state === 'title') startGame(); }, { passive: true });
  window.addEventListener('contextmenu', (e) => e.preventDefault());

  const bindBtn = (id, prop) => {
    const b = document.getElementById(id);
    const on = (e) => { e.preventDefault(); touch[prop] = true; startGame(); };
    const off = (e) => { e.preventDefault(); touch[prop] = false; };
    b.addEventListener('pointerdown', on);
    b.addEventListener('pointerup', off);
    b.addEventListener('pointerleave', off);
    b.addEventListener('pointercancel', off);
  };
  bindBtn('btn-up', 'up');
  bindBtn('btn-down', 'down');
  bindBtn('btn-left', 'left');
  bindBtn('btn-right', 'right');
  bindBtn('btn-brake', 'brake');
  if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
    document.getElementById('touch').classList.add('visible');
  }
}

let last = 0;
function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, ((t - last) / 1000) || 0);
  last = t;
  readPad();
  if (pad.active && pad.start && !prevPadStart) {
    if (state === 'title') startGame();
    else if (state === 'playing') paused = !paused;
  }
  prevPadStart = pad.start;
  step(dt);
  draw();
  updateHUD();
}

function boot() {
  canvas = document.getElementById('game');
  ctx = canvas.getContext('2d');
  mini = document.getElementById('minimap');
  miniCtx = mini.getContext('2d');
  el.speed = document.getElementById('hud-speed');
  el.zone = document.getElementById('hud-zone');
  el.score = document.getElementById('hud-score');
  el.deliv = document.getElementById('hud-deliv');
  el.mission = document.getElementById('hud-mission');
  el.banner = document.getElementById('banner');
  el.title = document.getElementById('title');
  el.pad = document.getElementById('hud-pad');

  genWorld();
  genColis();
  resetPlayer();
  spawnTraffic(10);
  newMission();
  buildMinimap();
  resize();
  bindInput();
  requestAnimationFrame(frame);
}

window.__game = {
  start: () => { state = 'playing'; },
  step: (dt) => step(dt),
  draw: () => draw(),
  press: (code, down) => { keys[code] = down; },
  setPad: (p) => { Object.assign(pad, p); },
  setPos: (x, y) => { player.x = x; player.y = y; player.vx = 0; player.vy = 0; },
  setAngle: (a) => { player.angle = a; },
  setVel: (vx, vy) => { player.vx = vx; player.vy = vy; },
  getState: () => ({ state, score, deliveries, player: { ...player }, mission, colis, traffic, lastZone: lastZone.id, skidMarks: skidMarks.length, particles: particles.length }),
  zoneAtPx,
};

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
}

})();
