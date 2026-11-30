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
    addEventListener() {},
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

vm.createContext(sandbox);
const code = fs.readFileSync(__dirname + '/game3d.js', 'utf8');
vm.runInContext(code, sandbox, { filename: 'game3d.js' });

const g = sandbox.window.__game3d;
if (!g) throw new Error('__game3d not exported');

g.start();
const s0 = g.getState();
console.log('spawn:', s0.player.x.toFixed(1), s0.player.y.toFixed(1), 'zone:', s0.lastZone);
if (!s0.mission) throw new Error('no mission');
if (s0.colis.length < 20) throw new Error('too few colis');
if (s0.traffic.length === 0) throw new Error('no traffic');

g.press('ArrowUp', true);
for (let i = 0; i < 120; i++) g.step(1 / 60);
g.press('ArrowUp', false);
const s1 = g.getState();
const moved = Math.hypot(s1.player.x - s0.player.x, s1.player.y - s0.player.y);
console.log('moved:', moved.toFixed(1), 'vF=', s1.player.vF.toFixed(1));
if (moved < 50) throw new Error('car did not move');

for (let i = 0; i < 600; i++) { g.step(1 / 60); g.draw(); }
console.log('600 steps + 3D draws OK');

const sCur = g.getState();
const cam = g.cam();
const ahead = g.project(sCur.player.x + Math.cos(sCur.player.angle) * 200, sCur.player.y + Math.sin(sCur.player.angle) * 200, 0);
console.log('cam:', cam.x.toFixed(0), cam.y.toFixed(0), 'yaw', cam.yaw.toFixed(2), '| ahead proj:', ahead ? ahead.x.toFixed(0) + ',' + ahead.y.toFixed(0) + ' z=' + ahead.z.toFixed(0) : 'null');
if (!ahead || ahead.z <= 0) throw new Error('projection failed for point ahead');
if (Math.abs(ahead.x - 480) > 250) throw new Error('point ahead not near screen center: ' + ahead.x);

const behind = g.project(sCur.player.x - Math.cos(sCur.player.angle) * 200, sCur.player.y - Math.sin(sCur.player.angle) * 200, 0);
if (behind && behind.z > 0 && Math.abs(behind.x - 480) < 60) throw new Error('point behind projected to center?');

const st = g.getState();
g.setPos(st.mission.pickup.x, st.mission.pickup.y);
g.step(1 / 60);
const st2 = g.getState();
if (st2.score < 1 || !st2.mission.active) throw new Error('pickup/mission failed');
console.log('pickup OK, dest:', st2.mission.dest.zoneName);

g.setPos(st2.mission.dest.x, st2.mission.dest.y);
g.step(1 / 60);
const st3 = g.getState();
if (st3.deliveries < 1) throw new Error('delivery failed');
console.log('delivery OK, score:', st3.score);

g.setPos(100.5 * 48, 150.5 * 48);
g.setAngle(0);
g.setVel(300, 0);
g.setPad({ active: true, steer: 1, hand: true });
const sk0 = g.getState().skidMarks;
for (let i = 0; i < 40; i++) g.step(1 / 60);
g.setPad({ active: false, steer: 0, hand: false });
const sk1 = g.getState().skidMarks;
console.log('skid marks:', sk0, '->', sk1);
if (sk1 <= sk0) throw new Error('no skid marks');

g.setPad({ active: true, steer: 1, up: true });
const a0 = g.getState().player.angle;
for (let i = 0; i < 60; i++) g.step(1 / 60);
g.setPad({ active: false, steer: 0, up: false });
const a1 = g.getState().player.angle;
if (Math.abs(a1 - a0) < 0.05) throw new Error('gamepad steering failed');
console.log('gamepad steering OK');

for (let i = 0; i < 300; i++) { g.press('ArrowUp', i % 2 === 0); g.step(1 / 60); g.draw(); }
const st4 = g.getState();
if (!(st4.player.x >= 0 && st4.player.x <= 220 * 48 && st4.player.y >= 0 && st4.player.y <= 220 * 48)) throw new Error('out of world');

console.log('ALL 3D SMOKE TESTS PASSED');
