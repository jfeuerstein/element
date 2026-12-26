// What the four who come along can do, and the twelve places where one of them wants to stop (src/data/near.ts), without the game.
import test from 'node:test'; import assert from 'node:assert/strict'; import { createServer } from 'vite'; import { readFileSync } from 'node:fs';
globalThis.document = { createElement: () => ({ getContext: () => null, style: {} }), addEventListener() {} }; globalThis.addEventListener = () => {}; globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const v = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } }); test.after(() => v.close());
const N = await v.ssrLoadModule('/src/data/near.ts'), F = await v.ssrLoadModule('/src/models/finds.ts'), S = await v.ssrLoadModule('/src/data/story.ts'), G = await v.ssrLoadModule('/src/models/geo.ts');
const FOUR = ['dao', 'tavik', 'hanzei', 'wick'], DIRECT = readFileSync('src/models/face.ts', 'utf8').match(/const DIRECT = '(.*?)'/)[1], CUE = /~([a-zA-Z!]) /g;
/** Every way through a talk: a list of [lines, flags at the end]. */
function ways(say, f) { const out = [], go = picks => { const c = { f: { ...f }, ally: '' }, it = say(c), lines = []; let r = it.next(), k = 0; while (!r.done) { if (Array.isArray(r.value)) { if (k === picks.length) { for (let i = 0; i < r.value.length; i++) go([...picks, i]); return; } lines.push('> ' + r.value[picks[k]]); r = it.next(picks[k++]); } else { assert.equal(typeof r.value, 'string'); lines.push(r.value); r = it.next(); } } out.push([lines, c.f]); }; go([]); return out; }
test('each of the four has three places, and what is said about them is complete', () => {
  for (const id of FOUR) { assert.equal(N.NEAR.filter(n => n.who === id).length, 3, id); for (const T of [N.FOR, N.HELP, N.GROWN, N.SAYS]) assert.ok(T[id], id); assert.ok(N.SAYS[id].stop?.length); }
  assert.equal(new Set(N.NEAR.map(n => n.id)).size, 12); assert.equal(new Set(Object.values(N.HELP).flatMap(h => [h.ally, h.rise, h.sprint])).size, 12, 'no two of them do the same');
});
test('the places lie on the map, apart from each other and from what one finds alone', () => {
  const all = N.NEAR.map(n => [n.id, ...n.at]), old = [...S.INKSTONES.map(([x, z], i) => ['ink' + i, x, z]), ...S.PINS.map(p => [p.id, p.x, p.z]), ...S.CLUES.filter(c => c.x || c.z).map(c => [c.id, c.x, c.z])];
  for (const [i, a] of all.entries()) { assert.ok(Math.hypot(a[1], a[2]) < 760 && Math.abs(a[1]) < 566 && Math.abs(a[2]) < 566, a[0] + ' lies where the sheet ends'); for (const b of all.slice(i + 1)) assert.ok(Math.hypot(a[1] - b[1], a[2] - b[2]) > 25, `${a[0]} and ${b[0]}`); for (const b of old) assert.ok(Math.hypot(a[1] - b[1], a[2] - b[2]) > 3.4, `${a[0]} and ${b[0]}`); }
});
test('every talk ends, whatever one answers, and is spoken by whoever it belongs to', () => {
  for (const n of N.NEAR) { const lines = new Set(); for (const f of [{}, { dao_read: 1 }, { dao_read: 1, dao_letters: 1 }, { taken: -1 }, { taken: 2 }]) for (const [l] of ways(n.say, f)) { assert.ok(l.length >= 4 && l.length <= 14, n.id + ' ' + l.length); assert.ok(l[0].startsWith('*'), n.id + ' begins with what one sees'); l.forEach(q => lines.add(q)); }
    for (const l of lines) { if (l.startsWith('> ')) { assert.ok(l.length <= 44, l); continue; } assert.ok(l.startsWith('*') || l.startsWith(`@${n.who} `), `${n.id}: ${l}`); for (const [, q] of l.matchAll(CUE)) assert.ok(DIRECT.includes(q.toLowerCase()), l); assert.ok(l.replace(CUE, '').length < 240, l); assert.doesNotMatch(l, /—|–|\.\.\.\./, l); }
    assert.ok(/^~[a-z] /.test(n.need) && n.label.length < 32, n.id); }
});
test('what the talk with Dao Mei says agrees with what she has said before', () => {
  const edge = N.NEAR.find(n => n.id === 'edge').say, has = (f, re) => ways(edge, f).every(([l]) => l.some(q => re.test(q))); assert.ok(has({ dao_letters: 1, dao_read: 1 }, /E\. D\. G\. E\./)); assert.ok(ways(edge, { dao_read: 1 }).every(([l]) => !l.some(q => /cannot read/.test(q)))); assert.ok(ways(edge, {}).every(([, f]) => f.dao_read === 1), 'afterwards one knows'); assert.ok(ways(edge, {}).every(([, f]) => !f.dao_letters));
});
test('something lies at every place, and it is small', () => { for (const n of N.NEAR) { assert.ok(F.FINDS[n.id], n.id); if (n.id === 'hull') continue; const q = new G.Geo(); const seen = []; q.part = (name, ...a) => seen.push(name); F.FINDS[n.id](q); if (q.empty) { assert.ok(seen.length, n.id); continue; } const g = q.build(); g.computeBoundingBox(); const b = g.boundingBox, t = (g.index?.count ?? g.attributes.position.count) / 3; assert.ok(t < 2600, `${n.id} ${t} triangles`); assert.ok(b.max.x - b.min.x < 7 && b.max.y < 2.4, n.id); for (const x of g.attributes.position.array) assert.ok(Number.isFinite(x), n.id); } });
