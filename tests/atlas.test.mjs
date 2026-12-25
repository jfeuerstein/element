// what is known of more than one sheet: over the border, into the save and back, and in the picture the shaders read
import assert from 'node:assert/strict'; import test, { after } from 'node:test'; import { createServer } from 'vite';
const blank = (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }), pen = new Proxy({}, { get: (_, k) => (k === 'createImageData' ? blank : k === 'getImageData' ? (_x, _y, w, h) => blank(w, h) : () => ({ addColorStop() {} })), set: () => true }); globalThis.document = { createElement: () => ({ getContext: () => pen, style: {} }) };
const v = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } }), load = f => v.ssrLoadModule('/src/' + f); after(() => v.close());
const { Survey, packed, unpacked } = await load('game/survey.ts'), { fresh, mend } = await load('game/state.ts'), O = await load('core/origin.ts'), { U, surveyData } = await load('render/ink.ts'), { Maker } = await load('world/tile.ts'), { MADE } = await load('world/made.ts');
const T3 = await v.ssrLoadModule('three'); O.root(new T3.Scene(), new T3.PerspectiveCamera()); const land = { height: () => 0 }, seen = (x, z) => { const [u, w] = O.inWin(O.WIN.survey, x, z), t = U.uSurvey.value.image, i = Math.min(t.width - 1, Math.max(0, Math.floor(u * t.width))), j = Math.min(t.height - 1, Math.max(0, Math.floor(w * t.height))); return t.data[j * t.width + i] / 255; };

test('the delta alone: one square, and beyond it nothing', () => {
  const s = new Survey(land, fresh()); s.restore(); s.reveal(600, -600, 100); s.update(1, 0, 0, true); assert.ok(s.colour(600, -600) > 0.99); assert.equal(s.colour(600, -650), 0); assert.ok(seen(600, -600) > 0.99); assert.deepEqual(Object.keys(s.s.seen), []); assert.equal(O.WIN.survey.size, 1280);
});
test('bits in the save: small, and the same again after another day', () => {
  const s = new Survey(land, fresh()); s.beside(['6,4']); for (const [x, z, r] of [[100, -900, 80], [-300, -700, 40], [140, -960, 15]]) s.reveal(x, z, r); s.update(1, 0, 0, true); s.keep(); const t = s.s.seen['6,4']; assert.ok(t.length < 2800, `${t.length} letters`); let g = new Float32Array(256 * 256), n = t; for (let i = 0; i < 4; i++) { unpacked(n, g); n = packed(g); assert.equal(n, t); }
});
test('land on both sides of a border is known without a step, kept in the save, and in the picture wherever its middle lies', () => {
  O.pin(false); const s = new Survey(land, fresh()); s.beside(['6,4', '6,3']); s.reveal(50, -640, 120); s.update(1, 50, -640, true); for (const z of [-560, -639, -641, -720]) assert.ok(s.colour(50, z) > 0.95, `at ${z}: ${s.colour(50, z)}`); assert.equal(s.colour(700, -640), 0);
  const look = () => { for (const [x, z] of [[50, -600], [50, -639], [50, -641], [50, -700], [300, -700], [-47, 352]]) assert.ok(Math.abs(seen(x, z) - s.colour(x, z)) < 0.01, `${x}, ${z}: ${seen(x, z)} and ${s.colour(x, z)}`); };
  look(); O.shift(0, -1280); s.update(0.01, 0, -1300); look(); assert.equal(O.WIN.survey.z, -1280); assert.ok('6,4' in s.s.seen && !('6,3' in s.s.seen)); s.keep();
  const t = new Survey(land, mend(JSON.parse(JSON.stringify(s.s)))); t.beside(['6,4', '6,3']); t.restore(); for (const z of [-650, -700, -735]) assert.ok(Math.abs(t.colour(50, z) - s.colour(50, z)) < 0.3, `after loading at ${z}`); assert.ok(t.colour(50, -900) === 0); O.shift(0, 0);
});
test('beside a sea nobody draws, the edge of the delta goes on as it does without neighbours', () => {
  const s = new Survey(land, fresh()); s.beside(['6,4']); s.restore(); s.reveal(0, 600, 200); s.update(1, 0, 0, true); assert.ok(seen(0, 700) > 0.95); assert.equal(seen(500, 700), 0);
});
test('a tile as the map shows it', () => {
  const m = new Maker(); m.know('6,4', MADE['6,4']); const t0 = performance.now(), k = m.sketch('6,4', 1, 1), ms = performance.now() - t0; assert.equal(k.ink.length, 320 * 320 * 4); let blue = 0, line = 0; for (let o = 0; o < k.col.length; o += 4) { assert.equal(k.col[o + 3], 255); if (k.col[o + 2] > k.col[o] + 20) blue++; if (k.ink[o] < 160) line++; } assert.ok(blue > 1500 && blue < 20000, `${blue} of water`); assert.ok(line > 300, `${line} dark points`); console.log(`# drawn in ${ms.toFixed(0)} ms, water ${blue}, dark ${line}`);
});
