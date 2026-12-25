// The case under the map table: what is seen goes by the words of the story. When a line there is written anew and nothing is shown with it any more, this says so.
import test from 'node:test'; import assert from 'node:assert/strict'; import { createServer } from 'vite';
const v = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true }, logLevel: 'error' }), S = await v.ssrLoadModule('/src/data/story.ts'), K = await v.ssrLoadModule('/src/game/tales/case.ts'), P = await v.ssrLoadModule('/src/models/parts.ts'); test.after(() => v.close());
const all = Object.keys(S.LOCKS), read = (f, keys) => { const it = S.theCase({ f, pages: 2 }, keys), out = []; for (let r = it.next(); !r.done; r = it.next(0)) out.push(r.value); return out; }, /* what Ruyen says is his own business */ shown = (f, keys) => read(f, keys).map(K.seenWith).filter(k => k !== 'said');
test('The case shows what is said', () => {
  const f = {}; assert.deepEqual(shown(f, []), ['wide']); assert.deepEqual(shown(f, []), ['wide']);
  assert.deepEqual(shown(f, all.slice(0, 1)), ['turn0', 'wide']); assert.deepEqual(shown(f, all.slice(0, 4)), ['turn1', 'turn2', 'turn3', 'gap', 'back']); assert.deepEqual(shown(f, all.slice(0, 4)), ['wide']);
  assert.deepEqual(shown(f, all), ['turn4', 'open', 'covers', 'covers', 'covers', 'covers', 'covers', 'page']); assert.equal(f.case_open, 1); for (let i = 0; i < 9; i++) assert.deepEqual(shown(f, all), ['covers']);
  const h = { fin: 2, t_case: 1 }; assert.equal(shown(h, all).at(-1), 'covers', 'after "Divide it" there is no page to lay in');
});
test('The case is there: its parts, small', () => { let n = 0; for (const k of ['casebody', 'caselid', 'casecovers', 'casekey1', 'casekey2', 'casekey3', 'casekey4', 'casekey5']) n += P.part(k).m[0]; assert.ok(n < 4000, n + ' triangles'); });
