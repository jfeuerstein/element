// The bed of the sea (src/game/seabed.ts): what lies where comes from the number of each square alone. That it is the same every time, that no sort runs over its number of copies wherever the sea is opened, and that a bed is neither empty nor a thicket.
import test, { after } from 'node:test'; import assert from 'node:assert/strict';
import { ssr } from '../tools/stair/ssr.mjs';
const { load, close } = await ssr(); after(() => close());
const { lying } = await load('/src/game/seabed.ts'), CELL = 1.25, FAR = 17.5, CAP = 130;
test('every opening of the sea shows a bed with something on it, and never too much', () => {
  const all = new Array(8).fill(0); let least = 1e9, most = 0;
  for (let cx = -600; cx <= 600; cx += 75) for (let cz = -600; cz <= 600; cz += 75) {
    const n = new Array(8).fill(0), R = Math.ceil(FAR / CELL), i0 = Math.round(cx / CELL), j0 = Math.round(cz / CELL);
    for (let i = i0 - R; i <= i0 + R; i++) for (let j = j0 - R; j <= j0 + R; j++) { const o = lying(i, j); if (!o || Math.hypot(o.x - cx, o.z - cz) > FAR) continue; assert.deepEqual(o, lying(i, j)); assert.ok(o.s > 0.35 && o.s < 1.6); n[o.k]++; }
    n.forEach((v, k) => { all[k] += v; assert.ok(v <= CAP, `sort ${k}: ${v} at ${cx}, ${cz}`); }); const s = n.reduce((a, b) => a + b); least = Math.min(least, s); most = Math.max(most, s);
  }
  assert.ok(least >= 40, 'the emptiest bed: ' + least); assert.ok(most <= 480, 'the fullest: ' + most); assert.ok(all.every(v => v > 200), all.join());
});
