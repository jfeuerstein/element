// The twelve tubs, played without a picture: whoever thinks one tub ahead, whoever does not, whoever lifts whatever is nearest. All of them get there, nothing is lost, and nothing starts again.
import test from 'node:test'; import assert from 'node:assert/strict'; import { createServer } from 'vite';
globalThis.addEventListener = () => {}; globalThis.document = { addEventListener() {} };
const v = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } }); test.after(() => v.close());
const { Tubs, TOP, SILL, LOW, BRIM, BIG, HOLDS, SWARM, FIRST, PIM } = await v.ssrLoadModule('/src/game/tubs.ts'); const DT = 1 / 120, STEP = 1.1, none = () => false;
const seed = n => () => (n = (n * 16807) % 2147483647) / 2147483647;
/** Somebody with legs: he has to walk from one board to the next. `says(T, held, k)`: whether he lets go. */
class Hand { constructor(at = 0) { this.T = new Tubs(at); this.at = Math.max(1, at); this.log = []; this.sound(); }
  sound() { this.T.events.splice(0).forEach(e => this.log.push(e.what + e.i)); const T = this.T, all = T.fish.reduce((a, b) => a + b, 0); assert.ok(Math.abs(all - 1) < 1e-6, 'one of them is gone'); T.level.forEach((l, i) => assert.ok(i > TOP ? l === 0 : l > SILL - 1e-9 && l < BRIM + 0.1, `tub ${i} stands at ${l}`)); const low = T.low; assert.ok(low >= (this.last ?? 0), 'one has gone down'); this.last = low; }
  wait(s) { for (let t = 0; t < s && !this.T.done; t += DT) this.T.step(DT, none); this.sound(); }
  lift(k, lets) { this.wait(0.4 + Math.abs(k - this.at) * STEP); this.at = k; let h = 0; for (; h < 15 && !this.T.done && !lets(h); h += DT) this.T.step(DT, q => q === k); this.sound(); return h; } }
const tidy = H => { const T = H.T; while (!T.done && T.t < 900) { const { k, why } = T.next, i = T.low; if (!k) { H.wait(1); continue; } H.lift(k, why === 'fish' ? () => T.low > i && T.whole || T.level[i] >= BRIM : why === 'room' ? () => T.level[k] < LOW + 0.03 : () => T.level[k - 1] > 0.8 || T.level[k] < 0.3); } return T.t; };

test('whoever thinks one tub ahead needs less than three minutes, and hears of nothing but fish', () => {
  const H = new Hand(), t = tidy(H); assert.ok(H.T.done); assert.ok(t > 60 && t < 170, `${t} s`); assert.deepEqual(H.log.filter(e => /^all/.test(e)), Array.from({ length: 10 }, (_, i) => 'all' + (i + 1))); assert.ok(!H.log.some(e => /^(low|flood|pim|left)/.test(e)), H.log.join(' ')); assert.equal(H.log.at(-1), 'end10'); console.log(`tidy ${t.toFixed(0)} s, ${H.log.filter(e => /^up/.test(e)).length} boards`);
});
test('all of them in about four seconds, and Pim a second and a half after the others', () => {
  const T = new Tubs(); let rest = 0; for (; !T.whole || T.low < 1; ) { T.step(DT, k => k === 1); if (!rest && T.fish[0] === 0) rest = T.t; } assert.ok(rest > 3.6 && rest < 4.3, `${rest}`); assert.ok(Math.abs(T.t - rest - PIM.waits - PIM.swims) < 0.05); assert.ok(Math.abs(rest - FIRST - SWARM - 0.05) < 0.2);
});
test('whoever shuts too early leaves Pim behind, and lifts it once more', () => {
  const H = new Hand(), T = H.T; H.lift(1, h => h > 4.6); H.wait(0.5); assert.ok(H.log.includes('pim0')); assert.equal(T.pim, 0); assert.ok(T.fish[1] > 0.999); const t = T.t; H.lift(1, () => T.whole); assert.ok(T.t - t < 3.5); assert.equal(T.low, 1);
  /* and whoever shuts still earlier leaves some of the others */ const K = new Hand(); K.lift(1, h => h > 2); K.wait(0.5); assert.ok(K.log.includes('left0')); assert.ok(K.T.fish[0] > 0.3 && K.T.fish[1] > 0.3); tidy(K); assert.ok(K.T.done);
});
test('the sixth and the ninth flood the one below, unless there is room', () => {
  for (const k of BIG) { const i = k - 1, go = room => { const H = new Hand(i), T = H.T; T.level.set([0.98 - 0.36], i); if (room) H.lift(i, () => T.level[i] < LOW + 0.03); H.log.length = 0; const h = H.lift(k, h => h > 5.7 || T.low > i && T.whole); H.wait(0.3); return { H, T, h }; };
    const a = go(false); assert.ok(a.H.log.includes('flood' + i), `${k}: ${a.H.log}`); assert.ok(a.T.fish[i] > 0.15, `${a.T.fish[i]}`); assert.equal(a.T.pim, i); /* holding it longer does not help */ a.H.lift(k, h => h > 4); assert.equal(a.T.low, i); /* making room does */ a.H.lift(i, () => a.T.level[i] < 0.3); a.H.lift(k, h => h > 6 || a.T.whole); assert.equal(a.T.low, k);
    const b = go(true); assert.ok(!b.H.log.some(e => /^(flood|pim|left|low)/.test(e)), `${k}: ${b.H.log}`); assert.equal(b.T.low, k); }
  /* nowhere else */ for (let i = 0; i < TOP; i++) if (!BIG.includes(i + 1)) { const H = new Hand(i); H.lift(i + 1, h => h > 6 || H.T.whole && H.T.low > i); assert.equal(H.T.low, i + 1, `${i}`); assert.ok(!H.log.some(e => /^flood/.test(e))); }
});
test('a tub with fish in it is dry at its edge before it is empty, and one from above helps', () => {
  const H = new Hand(3), T = H.T; H.lift(3, h => h > 9); H.wait(0.2); assert.equal(H.log.filter(e => e === 'low3').length, 1, H.log.join(' ')); assert.ok(T.level[3] >= SILL); H.lift(4, () => T.whole && T.low > 3); assert.equal(T.low, 4); tidy(H); assert.ok(T.done);
});
/** Knows that one lifts the board above them, and nothing else: shuts when he thinks they are through, holds it too long when he looks at something else, makes room only when he has seen it run over twice. */
const careless = n => { const H = new Hand(), T = H.T, r = seed(n); let seen = 0; while (!T.done && T.t < 1200) { const i = T.low, u = r(); H.wait(0.6 + 1.6 * r()); if (T.level[i] > 0.9 && i && seen++ % 3 > 0) { const h = 2 + 5 * r(); H.lift(i, s => s > h); continue; } if (u < 0.12) { const h = 2 + 5 * r(); H.lift(1 + Math.floor(r() * TOP), s => s > h); continue; } const h = u < 0.55 ? 3.4 + 1.6 * r() : u < 0.85 ? 5.6 + r() : 8 + 2 * r(), up = Math.min(TOP, T.level[i + 1] < 0.3 && i + 2 <= TOP && r() < 0.7 ? i + 2 : i + 1); H.lift(up, s => s > h); } assert.ok(T.done, `${n}: still in ${T.low}`); return T.t; };
test('whoever is careless gets there too', () => { const t = Array.from({ length: 60 }, (_, i) => careless(i + 1)).sort((a, b) => a - b); console.log(`careless ${t[0].toFixed(0)}, half of them within ${t[30].toFixed(0)}, the last ${t[59].toFixed(0)} s`); assert.ok(t[30] > 150 && t[30] < 330, `${t[30]}`); assert.ok(t[59] < 700, `${t[59]}`); });
test('whoever lifts at random gets there', () => { const all = []; for (let n = 1; n <= 40; n++) { const H = new Hand(), T = H.T, r = seed(n * 77); while (!T.done && T.t < 7200) { const h = 1 + 8 * r(); H.lift(1 + Math.floor(r() * TOP), s => s > h); } assert.ok(T.done, `${n}: still in ${T.low}`); all.push(T.t); } all.sort((a, b) => a - b); console.log(`at random: half within ${(all[20] / 60).toFixed(0)}, the last ${(all[39] / 60).toFixed(0)} min`); });
test('from every state a tidy hand ends it: every board at once, everything run out, every tub to the brim, every tub to come back to', () => {
  for (const at of [0, 3, 4, 6, 7, 9]) { const H = new Hand(at); for (let t = 0; t < 60; t += DT) H.T.step(DT, () => true); H.sound(); const n = H.T.t; tidy(H); assert.ok(H.T.done); assert.ok(H.T.t - n < 420, `${at}: ${H.T.t - n}`); }
  for (const l of [SILL, 0.6, BRIM]) { const H = new Hand(); H.T.level.fill(l, 0, TOP + 1); const t = tidy(H); assert.ok(H.T.done && t < 420, `${l}: ${t}`); }
  for (let at = 0; at <= TOP; at++) { const H = new Hand(at); assert.equal(H.T.low, at); tidy(H); assert.ok(H.T.done); }
  /* every order of three boards, each held long or short */ for (let a = 1; a <= TOP; a++) for (let b = 1; b <= TOP; b++) for (let c = 1; c <= TOP; c += 3) { const H = new Hand(); H.lift(a, h => h > 6); H.lift(b, h => h > 3); H.lift(c, h => h > 8); tidy(H); assert.ok(H.T.done); }
});
