// The last four houses without the game: what the shadow play tells (it is the game's own "what has happened so far", so it has to be right), and the signs of the swallows.
import test from 'node:test'; import assert from 'node:assert/strict'; import { createServer } from 'vite';
globalThis.localStorage = { getItem: () => null, setItem() {} };
const v = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } }); test.after(() => v.close());
const H = await v.ssrLoadModule('/src/data/houses3.ts'), N = await v.ssrLoadModule('/src/data/near.ts');
const PAGES = ['harbour', 'flats', 'magpie', 'terns', 'tollgate', 'mirror', 'fold', 'windharp'], HOW = ['publish', 'seal', 'amend'], sec = S => S.reduce((a, s) => a + s.sec, 0);
test('at the start of the game the play knows nothing yet', () => { const S = H.play({ pages: [], flags: {}, ally: '', next: '', begun: true }); assert.equal(S.length, 2); assert.match(S[0].text, /over the hill/); assert.match(S[1].text, /do not know yet/); });
test('whatever was done, it is told rightly and in time', () => {
  for (let n = 1; n <= 8; n++) for (const how of HOW) for (const ally of ['', 'dao', 'tavik', 'hanzei', 'wick']) for (const f of [{}, { guo: 1 }, { guo: 1, tenpa: 1 }, { guo: 1, tenpa: 1, fin: 2, home_goose: 2 }]) {
    const pages = PAGES.slice(0, n).map((p, i) => [p, i === n - 1 ? how : HOW[i % 3]]), S = H.play({ pages, flags: f, ally, next: 'Talk to Pell', begun: true }), t = sec(S), all = S.map(s => s.text).join(' '), id = JSON.stringify([n, how, ally, f]);
    assert.ok(t <= 40.01, `${id}: ${t} s`); if (n > 3) assert.ok(t >= 24, `${id}: ${t} s`); assert.doesNotMatch(all, /undefined|NaN|~|\*/, id);
    const last = S.filter(s => PAGES.includes(s.set)); assert.deepEqual([last.at(-1).set, last.at(-1).how], pages.at(-1), id + ': the page sent last is shown, as it was sent'); for (const s of last) assert.equal(pages.find(p => p[0] === s.set)[1], s.how, id);
    assert.equal(S.some(s => s.how === 'ally'), !!ally, id); assert.equal(/broke his own bridge/.test(all), !!f.guo, id); assert.equal(/fly out over the sea/.test(all), !!f.tenpa, id);
    const old = n - last.length, sum = S.find(s => /^First there (was|were)/.test(s.text)); assert.equal(!!sum, old > 0, id); if (sum) { const words = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'], tail = sum.text.split(': ')[1], got = [...tail.matchAll(/(\w+) (shown|kept|drawn)/g)].reduce((a, m) => a + words.indexOf(m[1]), 0); assert.equal(got, old, id + ' ' + sum.text); }
  }
});
test('the birds know a sign for each of the twelve small places, and never say its name as a pin', () => { assert.deepEqual(Object.keys(H.SIGNS).sort(), N.NEAR.map(n => n.id).sort()); for (const t of Object.values(H.SIGNS)) assert.match(t, /north|west|south|east|Tollgate|Mirrormere|Magpie|bell|between/); });
test('any three of the five notes are a tune', () => { for (let a = 1; a <= 5; a++) for (let b = 1; b <= 5; b++) for (let c = 1; c <= 5; c++) { const t = H.tuneOf({ tune: `${a}${b}${c}` }); assert.deepEqual([...t], [a, b, c]); assert.doesNotMatch(H.verdict(t), /undefined|wrong/); } assert.equal(H.tuneOf({}).length, 0); });
