// A hand of water, without a picture: how long one has for it, what happens to whoever lifts it all the way, and what one loses on the way to the rick.
import test from 'node:test'; import assert from 'node:assert/strict'; import { createServer } from 'vite';
globalThis.addEventListener = () => {}; globalThis.document = { addEventListener() {} };
const v = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } }); test.after(() => v.close());
const { Hand, HANDS, CURVES } = await v.ssrLoadModule('/src/game/ladle.ts'), DT = 1 / 120;
const run = (W, s, o = {}) => { for (let t = 0; t < s; t += DT) W.step(DT, typeof o === 'function' ? o(t) : o); return W; }, full = c => { const W = new Hand(c); W.fill(); return run(W, 0.4); }, took = (c, h) => { const W = full(c); let t = 0; while (W.h < h && W.phase !== 'empty') { W.step(DT, { hold: true }); t += DT; } return t; };

test('a hand takes more than a second, and all the way less than four: there is time to see it stand, and hardly any to stop once it runs away', () => {
  for (const c in CURVES) console.log(c, [0.42, 0.9, 1.1, HANDS.back, HANDS.most].map(h => took(c, h).toFixed(2)).join(' '));
  const hand = took('clings', 0.9), over = took('clings', HANDS.back), all = took('clings', HANDS.most); assert.ok(hand > 0.9 && hand < 1.8, `${hand}`); assert.ok(over - hand > 0.8, `only ${over - hand} s to let go in`); assert.ok(all > 2.4 && all < 4, `${all}`); assert.ok(all - over < 1.2);
});
test('let go at a hand: it stands, comes to rest there, and nobody has to do anything', () => {
  for (const h of [0.5, 0.95, 1.2, 1.7]) { const W = full(); while (W.h < h) W.step(DT, { hold: true }); run(W, 6); assert.equal(W.phase, 'stands'); assert.ok(Math.abs(W.h - Math.min(1, Math.max(0.6, h))) < 0.02, `${h}: ${W.h}`); assert.ok(W.shake > 0.05 && W.shake < 0.15, 'it never stands quite still'); assert.equal(W.full, 1); assert.ok(!W.events.includes('apart')); }
});
test('let go too early: it is back in the bowl, and not lost', () => { const W = full(); while (W.h < 0.2) W.step(DT, { hold: true }); run(W, 1); assert.equal(W.phase, 'bowl'); assert.equal(W.h, 0); assert.equal(W.full, 1); assert.deepEqual(W.events, ['back']); });
test('all the way: thirty drops, as much water as there was, and some of it on his shoes', () => {
  const W = full(); run(W, 5, { hold: true }); assert.equal(W.phase, 'empty'); assert.equal(W.events.filter(e => e === 'apart').length, 1); assert.equal(W.rain.length, 30); const vol = W.rain.reduce((a, d) => a + d.r ** 3, 0); assert.ok(Math.abs(vol - 0.066 ** 3) < 1e-9);
  let shoes = 0, last = 0; for (const d of W.rain) { const y = d.y + 1.01, t = (d.vy + Math.sqrt(d.vy ** 2 + 2 * 9.8 * y)) / 9.8, x = d.x + d.vx * t, z = d.z + d.vz * t + 1.03; last = Math.max(last, t); assert.ok(Math.hypot(x, z - 0.6) < 1.5, `one flies ${x.toFixed(2)} ${z.toFixed(2)}`); if (Math.hypot(x, z) < 0.55) shoes++; } assert.ok(shoes >= 3, `${shoes} on his shoes`); assert.ok(last < 1);
});
test('once her hand has been under it, it goes no higher than a hand, however long one holds', () => { const W = full(); run(W, 8, { hold: true, sure: true }); assert.equal(W.phase, 'stands'); assert.ok(Math.abs(W.h - 1) < 0.03); assert.ok(!W.events.includes('apart')); });
test('carried at a walk nothing is lost, and it leans; at a run half of it goes, and then the rest', () => {
  const up = () => { const W = full(); while (W.h < 1) W.step(DT, { hold: true }); return run(W, 0.6); }; let far = 0, W = up(), v = 0; run(W, 22, t => { const to = t < 0.2 || t > 19 ? 0 : 1.2, was = v; v += Math.sign(to - v) * Math.min(Math.abs(to - v), 5 * DT); far = Math.max(far, -W.lean[1]); return { pace: v, push: [0.1 * Math.sin(t * 4) * DT, v - was] }; }); assert.equal(W.full, 1); assert.equal(W.phase, 'stands'); assert.ok(far > 0.02 && far < 0.09, `it leans ${far}`); assert.ok(Math.hypot(...W.lean) < 0.004, 'and comes upright again');
  W = up(); run(W, 0.2, { pace: 2.6, runs: true }); assert.equal(W.full, 1, 'a step in a hurry does nothing'); run(W, 0.4, { pace: 2.6, runs: true }); assert.equal(W.full, 0.5); assert.equal(W.phase, 'stands'); run(W, 20, { pace: 1.2 }); assert.equal(W.full, 0.5); run(W, 2.5, { pace: 2.6, runs: true }); assert.equal(W.phase, 'empty'); assert.deepEqual(W.events.slice(-2), ['half', 'gone']);
});
test('water that nobody has lifted slops out of the bowl before one is anywhere', () => { const W = full(); let t = 0; while (W.phase !== 'empty' && t < 20) { W.step(DT, { pace: 1.2 }); t += DT; } assert.ok(t > 1 && t * 1.2 < 4, `${(t * 1.2).toFixed(1)} m`); });
test('whatever one does with the key, there is never more than was in it, and it never hangs below the bowl', () => {
  let n = 11; const r = () => (n = (n * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 60; i++) { const W = full(); let on = false; for (let t = 0; t < 20 && W.phase !== 'empty'; t += DT) { if (r() < 0.03) on = !on; W.step(DT, { hold: on, sure: i % 3 === 0, pace: r() < 0.3 ? 1 : 0, runs: r() < 0.1, push: [(r() - 0.5) * 0.4, (r() - 0.5) * 0.4] }); assert.ok(W.full <= 1 && W.full >= 0 && W.h >= 0 && W.h <= HANDS.most + 0.1 && Math.hypot(...W.lean) <= 0.0851 && W.shake <= 1.05); } }
});
