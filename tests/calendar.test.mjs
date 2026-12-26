// The water of the Fifth has the colour of the day of the week, and a save knows which day it is.
import test from 'node:test'; import assert from 'node:assert/strict'; import { createServer } from 'vite';
globalThis.document = { createElement: () => ({ getContext: () => null, style: {} }), addEventListener() {} }; globalThis.addEventListener = () => {}; globalThis.window ??= globalThis; globalThis.localStorage = (() => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) }; })();
const v = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } }); test.after(() => v.close()); const load = p => v.ssrLoadModule(p);
const { Game } = await load('/src/game/game.ts'), { calendar, DAY } = await load('/src/render/ink.ts'), St = await load('/src/game/state.ts'), { Blueing, DYES } = await load('/src/regions/stair/places/fifth.ts');
/** The colour the water of the Fifth has at first sight. */
const water = () => { let got = null; const b = new Blueing({ mover: () => ({ to() {} }), t: { waters: { dye: (_, ...c) => (got = c) } } }); b.step({ level: () => 114 }, 1 / 60); return got; }, near = (a, b) => a.every((q, i) => Math.abs(q - b[i]) < 0.006);
/** What stands round the game here answers everything and does nothing. */
const mute = () => new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : k === Symbol.iterator ? function* () {} : mute()), apply: () => mute(), set: () => true });
const open = s => { const own = { s, w: { hour: 12, ph: {}, regions: { ready: () => true, things: null } }, clean() {}, adopt(q) { own.s = q; }, checkEnd() {}, setAlly() {}, sendButton() {}, away: () => ({ title: '' }) }, g = new Proxy(own, { get: (o, k) => (k in o ? o[k] : mute()), set: (o, k, q) => ((o[k] = q), true) }); Game.prototype.load.call(g, s); return own; };
test('saved on a Thursday, loaded, and the water has the colour of Thursday', () => {
  for (const [day, hour, d] of [[4, 14, 4], [11, 14, 4], [5, 2, 4], [1, 9, 1], [7, 12, 0]]) { const s = St.fresh(); s.day = day; s.hour = hour; assert.ok(St.writeSave(s)); calendar(1, 12); assert.ok(near(water(), DYES[1])); const g = open(St.loadSave()); assert.equal(g.w.hour, hour); assert.equal(DAY.day, day); assert.ok(near(water(), DYES[d]), `day ${day}, ${hour} o'clock: ${water()}`); }
});
