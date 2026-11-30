'use strict';
const fs = require('fs');
const vm = require('vm');

function makeCtx(canvas) {
  return new Proxy({}, {
    get(t, p) {
      if (p === 'canvas') return canvas;
      if (p === 'measureText') return () => ({ width: 10 });
      if (p === 'createLinearGradient' || p === 'createRadialGradient') return () => ({ addColorStop() {} });
      if (p === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
      if (typeof p === 'string') return function () {};
      return undefined;
    },
    set() { return true; },
  });
}

function makeCanvas() {
  const c = {
    width: 960, height: 600, style: {},
    listeners: {},
    addEventListener(ev, fn) { (this.listeners[ev] = this.listeners[ev] || []).push(fn); },
    getBoundingClientRect() { return { width: 960, height: 600 }; },
  };
  c.getContext = () => makeCtx(c);
  return c;
}

function makeEl() {
  return {
    textContent: '', innerHTML: '', style: {}, classList: { add() {}, remove() {}, toggle() {} },
    addEventListener() {}, appendChild() {},
  };
}

const elements = {};
const canvases = { game: makeCanvas(), minimap: makeCanvas() };

const sandbox = {
  console,
  Math, JSON, Date, Uint8Array, Uint8ClampedArray, Array, Object, parseInt, parseFloat, isNaN,
  window: null,
  document: {
    readyState: 'complete',
    getElementById: (id) => elements[id] || (elements[id] = canvases[id] || makeEl()),
    createElement: (tag) => (tag === 'canvas' ? makeCanvas() : makeEl()),
    addEventListener() {},
  },
  localStorage: { getItem: () => null, setItem() {} },
  requestAnimationFrame: () => 0,
  performance: { now: () => Date.now() },
  AudioContext: function () {
    return {
      resume() {}, currentTime: 0, destination: {},
      createOscillator: () => ({ type: '', frequency: { value: 0 }, connect() {}, start() {}, stop() {} }),
      createGain: () => ({ gain: { value: 0, exponentialRampToValueAtTime() {} }, connect() {} }),
    };
  },
};
sandbox.window = sandbox;
sandbox.window.innerWidth = 960;
sandbox.window.innerHeight = 600;
sandbox.window.addEventListener = () => {};
sandbox.window.matchMedia = () => ({ matches: false });
sandbox.globalThis = sandbox;

vm.createContext(sandbox);
const code = fs.readFileSync(__dirname + '/game.js', 'utf8');
vm.runInContext(code, sandbox, { filename: 'game.js' });

const g = sandbox.window.__game;
if (!g) throw new Error('__game not exported');

g.start();

const s0 = g.getState();
const px0 = s0.player.x, py0 = s0.player.y;
console.log('spawn:', px0.toFixed(1), py0.toFixed(1), 'zone:', s0.lastZone);

if (!s0.mission) throw new Error('no mission generated');
if (s0.colis.length < 20) throw new Error('too few colis: ' + s0.colis.length);
if (s0.traffic.length === 0) throw new Error('no traffic');

g.press('ArrowUp', true);
for (let i = 0; i < 120; i++) g.step(1 / 60);
g.press('ArrowUp', false);
const s1 = g.getState();
const moved = Math.hypot(s1.player.x - px0, s1.player.y - py0);
console.log('moved after 2s throttle:', moved.toFixed(1), 'px, vF=', s1.player.vF.toFixed(1));
if (moved < 50) throw new Error('car did not move');

g.press('ArrowLeft', true);
for (let i = 0; i < 60; i++) g.step(1 / 60);
g.press('ArrowLeft', false);
const s2 = g.getState();
console.log('angle after steering:', s2.player.angle.toFixed(2));
if (Math.abs(s2.player.angle) < 0.05) throw new Error('car did not turn');

for (let i = 0; i < 600; i++) { g.step(1 / 60); g.draw(); }
console.log('600 steps + draws OK, pos:', g.getState().player.x.toFixed(0), g.getState().player.y.toFixed(0));

const st = g.getState();
const target = st.mission.pickup;
g.setPos(target.x, target.y);
g.step(1 / 60);
const st2 = g.getState();
if (st2.score < 1) throw new Error('colis pickup failed, score=' + st2.score);
if (!st2.mission.active) throw new Error('mission did not activate after pickup');
console.log('pickup OK, mission active, dest zone:', st2.mission.dest.zoneName);

g.setPos(st2.mission.dest.x, st2.mission.dest.y);
g.step(1 / 60);
const st3 = g.getState();
if (st3.deliveries < 1) throw new Error('delivery failed');
if (!st3.mission || st3.mission.active) throw new Error('new mission not created');
console.log('delivery OK, deliveries:', st3.deliveries, 'score:', st3.score);

const z = g.zoneAtPx(110 * 48, 110 * 48);
if (z.id !== 'centre') throw new Error('zoneAtPx wrong: ' + z.id);
const sea = g.zoneAtPx(10 * 48, 200 * 48);
if (sea.id !== 'sea') throw new Error('sea zone wrong: ' + sea.id);

for (let i = 0; i < 300; i++) { g.press('ArrowUp', i % 2 === 0); g.step(1 / 60); }
const st4 = g.getState();
if (!(st4.player.x >= 0 && st4.player.x <= 220 * 48 && st4.player.y >= 0 && st4.player.y <= 220 * 48)) {
  throw new Error('player out of world');
}

g.press('ArrowUp', true);
for (let i = 0; i < 240; i++) g.step(1 / 60);
g.press('ArrowUp', false);
const a0 = g.getState().player.angle;
g.setPad({ active: true, steer: 1, up: true });
for (let i = 0; i < 60; i++) g.step(1 / 60);
g.setPad({ active: true, steer: 0, up: false });
const a1 = g.getState().player.angle;
console.log('gamepad steer: angle', a0.toFixed(2), '->', a1.toFixed(2));
if (Math.abs(a1 - a0) < 0.05) throw new Error('gamepad steering failed');

g.setPos(100.5 * 48, 150.5 * 48);
g.setAngle(0);
g.setVel(300, 0);
g.setPad({ active: true, steer: 1, hand: true });
const skidBefore = g.getState().skidMarks;
for (let i = 0; i < 40; i++) g.step(1 / 60);
g.setPad({ active: false, steer: 0, hand: false });
const skidAfter = g.getState().skidMarks;
console.log('skid marks:', skidBefore, '->', skidAfter);
if (skidAfter <= skidBefore) throw new Error('no skid marks while handbrake drifting');
console.log('ALL SMOKE TESTS PASSED');
