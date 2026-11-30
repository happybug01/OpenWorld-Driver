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
        default: if (rng() < 0.7) addSolid(x, y, '#616161', 'block');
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

const player = { x: 0, y: 0, angle: 0, vx: 0, vy: 0, r: 12, vF: 0 };
const SPAWN = { tx: 110, ty: 108 };
function resetPlayer() {
  player.x = (SPAWN.tx + 0.5) * TILE;
  player.y = (SPAWN.ty + 0.5) * TILE;
  player.angle = -Math.PI / 2; player.vx = 0; player.vy = 0; player.vF = 0;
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

let actx = null;
function ensureAudio() {
  if (!actx) {
    try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; }
  }
  if (actx && actx.resume) actx.resume();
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
          if (-vn > 150) sndCrash();
          player.vx -= vn * nx;
          player.vy -= vn * ny;
        }
      }
    }
  }
  player.x = Math.max(r, Math.min(WORLD_W - r, player.x));
  player.y = Math.max(r, Math.min(WORLD_H - r, player.y));
}

function step(dt) {
  if (state !== 'playing' || paused) return;
  simTime += dt;

  const up = keys['ArrowUp'] || keys['KeyW'] || touch.up;
  const down = keys['ArrowDown'] || keys['KeyS'] || touch.down;
  const left = keys['ArrowLeft'] || keys['KeyA'] || keys['KeyQ'] || touch.left;
  const right = keys['ArrowRight'] || keys['KeyD'] || touch.right;
  const hand = keys['Space'] || touch.brake;

  const tx = Math.floor(player.x / TILE), ty = Math.floor(player.y / TILE);
  const onRoad = isRoadT(tx, ty);
  const terr = tileAt(tx, ty);
  const offroad = !onRoad;

  const cos = Math.cos(player.angle), sin = Math.sin(player.angle);
  const rx = -sin, ry = cos;
  let vF = player.vx * cos + player.vy * sin;
  let vL = player.vx * rx + player.vy * ry;

  const MAXF = onRoad ? 340 : (terr === T.FIELD || terr === T.SAND ? 90 : 150);
  const MAXR = 120;
  if (up) vF += 260 * dt;
  if (down) vF -= (vF > 5 ? 520 : 230) * dt;
  vF = Math.max(-MAXR, Math.min(MAXF, vF));

  const drag = onRoad ? 0.55 : (terr === T.FIELD || terr === T.SAND ? 2.2 : 1.5);
  vF -= vF * drag * dt;
  if (hand) { vF -= vF * 2.2 * dt; vL -= vL * 6 * dt; }

  const steer = (left ? -1 : 0) + (right ? 1 : 0);
  const spd = Math.abs(vF);
  player.angle += steer * 2.9 * dt * Math.max(-1, Math.min(1, vF / 110)) * (spd > 4 ? 1 : 0);

  const c2 = Math.cos(player.angle), s2 = Math.sin(player.angle);
  const r2x = -s2, r2y = c2;
  vL -= vL * (hand ? 2.2 : 7.5) * dt;

  player.vx = c2 * vF + r2x * vL;
  player.vy = s2 * vF + r2y * vL;
  player.vF = vF;

  player.x += player.vx * dt;
  player.y += player.vy * dt;
  collide();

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
        if (-vn > 150) sndCrash();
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
}

let lastZone = zoneAt(SPAWN.tx, SPAWN.ty);
let bannerUntil = 0, bannerText = '';
function showBanner(text) {
  bannerText = text;
  bannerUntil = simTime + 2.6;
}

let canvas, ctx, mini, miniCtx, mmCanvas, mmCtx;
let camX = 0, camY = 0;

function hashShade(x, y) { return ((x * 73856093) ^ (y * 19349663)) >>> 0; }

const GROUND = {
  [T.GRASS]: ['#4e9a43', '#4a9440', '#529e46'],
  [T.WATER]: ['#1c5fa8'],
  [T.SAND]: ['#e0cf9a', '#dcc893', '#e6d6a4'],
  [T.ROAD]: ['#3a3a3a'],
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
      if (t === T.ROAD) mmCtx.fillStyle = '#e8e8e8';
      else mmCtx.fillStyle = zoneAt(x, y).color;
      mmCtx.fillRect(x, y, 1, 1);
    }
  }
}

function drawGround(x, y, sx, sy) {
  const t = tileAt(x, y);
  if (t === T.WATER) {
    ctx.fillStyle = '#1c5fa8';
    ctx.fillRect(sx, sy, TILE, TILE);
    if (((x * 3 + y * 7 + Math.floor(simTime * 2)) % 6) === 0) {
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(sx + 6, sy + 20, 16, 3);
      ctx.fillRect(sx + 26, sy + 34, 12, 3);
    }
    return;
  }
  const shades = GROUND[t] || GROUND[T.GRASS];
  ctx.fillStyle = shades[hashShade(x, y) % shades.length];
  ctx.fillRect(sx, sy, TILE, TILE);
  if (t === T.ROAD) {
    const horiz = isRoadT(x - 1, y) || isRoadT(x + 1, y);
    const vert = isRoadT(x, y - 1) || isRoadT(x, y + 1);
    ctx.fillStyle = '#cfcfcf';
    if (horiz && !vert) ctx.fillRect(sx + 4, sy + TILE / 2 - 2, TILE - 8, 4);
    else if (vert && !horiz) ctx.fillRect(sx + TILE / 2 - 2, sy + 4, 4, TILE - 8);
    else if ((x + y) % 2 === 0) ctx.fillRect(sx + TILE / 2 - 2, sy + TILE / 2 - 2, 4, 4);
  }
  if (t === T.CITY && !isRoadT(x, y)) {
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(sx, sy + TILE - 4, TILE, 4);
  }
}

function drawBuilding(b, sx, sy) {
  const px = b.tx * TILE, py = b.ty * TILE;
  const x = px - camX, y = py - camY;
  if (x < -TILE || y < -TILE || x > canvas.width + TILE || y > canvas.height + TILE) return;
  ctx.fillStyle = b.color;
  if (b.kind === 'tree') {
    ctx.beginPath();
    ctx.arc(x + TILE / 2, y + TILE / 2, TILE * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.arc(x + TILE / 2 + 4, y + TILE / 2 + 5, TILE * 0.2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 2, y + 2, TILE - 4, TILE - 4);
  if (b.kind === 'tower') {
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    for (let wy = y + 8; wy < y + TILE - 6; wy += 9) {
      for (let wx = x + 7; wx < x + TILE - 8; wx += 10) ctx.fillRect(wx, wy, 6, 5);
    }
  } else if (b.kind === 'container') {
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x + 5, y + TILE / 2 - 2, TILE - 10, 4);
  } else if (b.kind === 'pitch') {
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(x + 3, y + TILE / 2 - 1, TILE - 6, 2);
  }
}

function drawCar(x, y, angle, color, isPlayer) {
  ctx.save();
  ctx.translate(x - camX, y - camY);
  ctx.rotate(angle);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(-13, -7 + 3, 28, 16);
  ctx.fillStyle = color;
  ctx.fillRect(-14, -8, 28, 16);
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-14, -8, 28, 16);
  ctx.fillStyle = '#bfe6ff';
  ctx.fillRect(2, -6, 7, 12);
  ctx.fillStyle = '#222';
  ctx.fillRect(-11, -10, 5, 4); ctx.fillRect(-11, 6, 5, 4);
  ctx.fillRect(7, -10, 5, 4); ctx.fillRect(7, 6, 5, 4);
  if (isPlayer) {
    ctx.fillStyle = '#ffd54f';
    ctx.fillRect(-4, -8, 6, 3);
    ctx.fillRect(-4, 5, 6, 3);
  }
  ctx.restore();
}

function draw() {
  if (!canvas) return;
  const cw = canvas.width, ch = canvas.height;
  camX = Math.max(0, Math.min(WORLD_W - cw, player.x - cw / 2));
  camY = Math.max(0, Math.min(WORLD_H - ch, player.y - ch / 2));

  ctx.fillStyle = '#0b3d6e';
  ctx.fillRect(0, 0, cw, ch);

  const x0 = Math.max(0, Math.floor(camX / TILE)), x1 = Math.min(W - 1, Math.ceil((camX + cw) / TILE));
  const y0 = Math.max(0, Math.floor(camY / TILE)), y1 = Math.min(H - 1, Math.ceil((camY + ch) / TILE));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) drawGround(x, y, x * TILE - camX, y * TILE - camY);
  }
  for (const b of buildings) drawBuilding(b);

  for (let i = 0; i < colis.length; i++) {
    const c = colis[i];
    if (c.taken) continue;
    const x = c.x - camX, y = c.y - camY + Math.sin(simTime * 3 + i) * 3;
    if (x < -20 || y < -20 || x > cw + 20 || y > ch + 20) continue;
    const isMission = mission && !mission.active && mission.pickup === c;
    ctx.fillStyle = isMission ? '#ffd54f' : '#fff176';
    ctx.beginPath();
    ctx.arc(x, y, isMission ? 10 : 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b8860b';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('★', x, y + 1);
  }

  if (mission && mission.active) {
    const d = mission.dest;
    const x = d.x - camX, y = d.y - camY;
    const pulse = 12 + Math.sin(simTime * 5) * 4;
    if (x > -40 && y > -40 && x < cw + 40 && y < ch + 40) {
      ctx.fillStyle = 'rgba(105,240,174,0.35)';
      ctx.beginPath(); ctx.arc(x, y, pulse + 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#69f0ae';
      ctx.beginPath(); ctx.arc(x, y, pulse * 0.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#004d25';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('◆', x, y + 1);
    }
  }

  for (const c of traffic) drawCar(c.x, c.y, c.angle, c.color, false);
  drawCar(player.x, player.y, player.angle, '#d32f2f', true);

  const target = mission ? (mission.active ? mission.dest : mission.pickup) : null;
  if (target) {
    const x = target.x - camX, y = target.y - camY;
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
  if (simTime < bannerUntil) {
    el.banner.textContent = bannerText;
    el.banner.classList.add('show');
  } else {
    el.banner.classList.remove('show');
  }
}

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function bindInput() {
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    keys[e.code] = true;
    ensureAudio();
    if (e.code === 'Enter' && state === 'title') {
      state = 'playing';
      el.title.classList.add('hidden');
    }
    if (e.code === 'KeyP' && state === 'playing') paused = !paused;
    if (e.code === 'KeyM') muted = !muted;
    if (e.code === 'KeyR' && state === 'playing') resetPlayer();
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });
  window.addEventListener('resize', resize);

  const bindBtn = (id, prop) => {
    const b = document.getElementById(id);
    const on = (e) => { e.preventDefault(); touch[prop] = true; ensureAudio(); if (state === 'title') { state = 'playing'; el.title.classList.add('hidden'); } };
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
  setPos: (x, y) => { player.x = x; player.y = y; player.vx = 0; player.vy = 0; },
  getState: () => ({ state, score, deliveries, player: { ...player }, mission, colis, traffic, lastZone: lastZone.id }),
  zoneAtPx,
};

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
}

})();
