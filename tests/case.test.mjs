// The case under the map table: what is seen goes by the words of the story. When a line there is written anew and nothing is shown with it any more, this says so.
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs'; import { createServer } from 'vite';
globalThis.localStorage ??= (() => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; })();
const v = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true }, logLevel: 'error' }), S = await v.ssrLoadModule('/src/data/story.ts'), K = await v.ssrLoadModule('/src/game/tales/case.ts'), P = await v.ssrLoadModule('/src/models/parts.ts'); test.after(() => v.close());
const all = Object.keys(S.LOCKS), read = (f, keys) => { const it = S.theCase({ f, pages: 2 }, keys), out = []; for (let r = it.next(); !r.done; r = it.next(0)) out.push(r.value); return out; }, /* what Ruyen says is his own business */ shown = (f, keys) => read(f, keys).map(K.seenWith).filter(k => k !== 'said');
test('The case shows what is said', () => {
  const f = {}; assert.deepEqual(shown(f, []), ['wide']); assert.deepEqual(shown(f, []), ['wide']);
  assert.deepEqual(shown(f, all.slice(0, 1)), ['turn0', 'wide']); assert.deepEqual(shown(f, all.slice(0, 4)), ['turn1', 'turn2', 'turn3', 'gap', 'back']); assert.deepEqual(shown(f, all.slice(0, 4)), ['wide']);
  assert.deepEqual(shown(f, all), ['turn4', 'open', 'covers', 'covers', 'covers', 'covers', 'covers', 'page']); assert.equal(f.case_open, 1); for (let i = 0; i < 9; i++) assert.deepEqual(shown(f, all), ['covers']);
  const h = { fin: 2, t_case: 1 }; assert.equal(shown(h, all).at(-1), 'covers', 'after "Divide it" there is no page to lay in');
});
test('The case is there: its parts, small', () => { let n = 0; for (const k of ['casebody', 'caselid', 'casecovers', 'casekey1', 'casekey2', 'casekey3', 'casekey4', 'casekey5']) n += P.part(k).m[0]; assert.ok(n < 4000, n + ' triangles'); });
test('An old save with a finished bell and an opened case comes back whole', async () => {
  const St = await v.ssrLoadModule('/src/game/state.ts'), { TALES } = await v.ssrLoadModule('/src/data/tales.ts'), K0 = 'unfinished-atlas-0', old = JSON.parse(readFileSync(new URL('./fixtures/save-v3-end.json', import.meta.url), 'utf8')); assert.equal(old.v, 3);
  /* the case, as its own words leave it, and the bell at its second ending, with everything its side of the world remembers */ old.keys = [...all]; read(old.flags, all);
  Object.assign(old.flags, { tale_bell: 2, tale_rung: 0, tale_n_noro: 3, tale_n_ommi: 2, t_bell_mind: 1, t_bell_pup: 1, t_bell_red2: 1, t_bell_pays: 1, w_bell_odd: 1, w_bell_seen: 1, w_bell_lamps: 24 * 9 + 23, w_bell_met: 11, w_bell_sent_s: 4, w_bell_off: 24 * 19 + 11.4 }); old.day = 24;
  localStorage.setItem(K0, JSON.stringify(old)); const s = St.loadSave(); assert.equal(s.v, 4); assert.deepEqual(s.flags, old.flags); assert.deepEqual(s.keys, all); assert.equal(s.day, 24);
  /* written as version 4 and read again */ assert.ok(St.writeSave(s)); const n = St.loadSave(); assert.deepEqual(n, s); assert.equal(n.flags.case_open, 1);
  /* and the words know it: the case lies open and shows its covers, the notebook has the ending */ assert.deepEqual(shown(n.flags, n.keys), ['covers']); const b = TALES.find(t => t.id === 'bell'), c = { f: n.flags, day: n.day, is: q => q === 'ten_days' || q === 'bell_right' }; assert.match(b.note(c), /The lamps go on anyway/); for (const q of [K0, K0 + '-v3']) localStorage.removeItem(q);
});
