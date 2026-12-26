// What the townspeople wear: outfits modelled in Blender (tools/blender/cast/body/town.py), each with pieces that can be left off, and who wears which in what colours.
import type { Look } from '../models/people';
import type { Who } from './cast'; import { alike, away, gap, near, together } from './unlike'; export { away };
/** The clothes a person of the crowd wears, the loose pieces that are on, and colours no other clothes have: what goes over (waistcoat, apron), what is tied round the neck, and the long coat under a wrapped skirt. */
export interface Dress { id: string; on: number[]; over: number; shawl: number; layer: number; /** a uniform: all who wear it look alike on purpose */ guard?: boolean }
/** One way to wear an outfit: the pieces that are on. `bag`: one of them is a bag. `warm`: one of them is a cloth round the neck. */
interface Way { on: number[]; bag?: boolean; warm?: boolean }
export interface Outfit { id: string; /** the grown figure it was cut on */ look: Look; ways: Way[]; /** whom it suits */ fem?: boolean; kid?: boolean; old?: boolean; /** what the way somebody stands and sits has to know */ is: Look }
const base = { seed: 5, build: 'plain', coat: 0x5a7a6a, trim: 0xe0cc92, under: 0xf0e4c8, pants: 0x6a5540, sash: 0x8a5a34, edge: 'all' } as const;
export const OUTFITS: Outfit[] = [
  { id: 'o_tunic', fem: false, look: { ...base }, is: { length: 'short', cut: 'tunic', sleeve: 'tight', legs: 'wrap', foot: 'boot', neck: 'cross' }, ways: [{ on: [2] }, { on: [1, 3] }, { on: [2, 4] }, { on: [1, 2, 5], warm: true }, { on: [2, 6], bag: true }, { on: [1, 3, 4] }, { on: [3, 5], warm: true }, { on: [1, 3, 6], bag: true }] },
  { id: 'o_skirt', fem: true, look: { ...base, fem: 1 }, is: { length: 'long', cut: 'robe', sleeve: 'tight', legs: 'wrap', foot: 'boot', neck: 'cross' }, ways: [{ on: [2, 1] }, { on: [3, 5] }, { on: [2, 4], warm: true }, { on: [3, 1] }, { on: [2, 6], bag: true }, { on: [2, 5] }, { on: [3, 1, 4], warm: true }, { on: [3, 6, 1], bag: true }] },
  { id: 'o_smock', fem: true, look: { ...base, fem: 1 }, is: { length: 'knee', cut: 'tunic', sleeve: 'short', legs: 'wrap', foot: 'slipper', neck: 'cross' }, ways: [{ on: [1] }, { on: [4], warm: true }, { on: [5, 1] }, { on: [] }, { on: [6], bag: true }, { on: [1, 4], warm: true }, { on: [5] }, { on: [1, 6], bag: true }] },
  { id: 'o_robe', old: true, look: { ...base }, is: { length: 'long', cut: 'robe', sleeve: 'wide', legs: 'wrap', foot: 'boot', neck: 'cross' }, ways: [{ on: [1] }, { on: [4] }, { on: [5], warm: true }, { on: [1, 4] }, { on: [6], bag: true }, { on: [1, 5], warm: true }, { on: [] }] },
  { id: 'o_apron', look: { ...base }, is: { length: 'knee', cut: 'tunic', sleeve: 'short', legs: 'loose', foot: 'boot', neck: 'cross' }, ways: [{ on: [2] }, { on: [1] }, { on: [4], warm: true }, { on: [2, 1] }, { on: [2, 4], warm: true }, { on: [] }] },
  { id: 'o_child', kid: true, look: { ...base }, is: { length: 'short', cut: 'tunic', sleeve: 'tight', legs: 'loose', foot: 'boot', neck: 'cross' }, ways: [{ on: [1] }, { on: [4] }, { on: [5], warm: true }, { on: [] }, { on: [1, 4] }, { on: [1, 5], warm: true }] },
];
/** Cloth that is worn a lot in this country: wool dyed with plants, hemp, linen. */
const WOOL = [0x7a5941, 0x44536b, 0x5b6e5e, 0x884f40, 0xa6803f, 0x407169, 0x664b5d, 0x707a5a, 0x4a6786, 0xa65c47, 0x8a7a5c, 0x5e5a6a], HEMP = [0x5b4e40, 0x4b4f58, 0x66604a, 0x564856, 0x75654e, 0x44504e], LINEN = [0xefe4ca, 0xe2dac6, 0xd9cdb2, 0xe9e2d6], ROBE = [0xc9b48a, 0xb9a99a, 0xa9b0a0, 0xc2a08a, 0x9fa9b0, 0xb3a27c], WRAP = [0xcbb98f, 0x7d705c, 0xa89c84, 0x5e5a56, 0x8a7a5c], OVER = [0x6b4a36, 0x3f4f5a, 0x5a5a42, 0x7a6a50, 0x5c3f4a, 0x4a4240], SHAWL = [0xa85a44, 0xbf9a50, 0x5a7a86, 0x7d8a5a, 0xb8a98c, 0x86586a], EDGE = [0xccc0a1, 0xc6a266, 0x7a4038, 0x46596a, 0x5a6648, 0xb9c2ba, 0x4e3f3a], SASH = [0x8a4a38, 0x4a5a6e, 0xa98548, 0x5e6a4a, 0x6a4a5e, 0x4a3a34];
/** Metres within which two people never wear one outfit in nearly one colour. */
export const NEXT = 15, ALIKE = 90;
const suits = (o: Outfit, l: Look) => !!o.kid === (l.age === 'child') && (o.fem === undefined || o.fem === (l.fem ?? 0) > 0.5);
/** The n-th of the colours that stand well clear of the others in the same clothes. */
const beside = (pool: number[], n: number, ...near: number[]) => { const q = [...pool].map(c => ({ c, d: Math.min(...near.map(o => away(c, o))) })).sort((a, b) => b.d - a.d).slice(0, Math.ceil(pool.length / 2)); return q[n % q.length].c; };
function put(l: Look, o: Outfit, way: Way, n: number, coat: number, free = false): Look {
  const roll = (k: number) => Math.floor(Math.abs(Math.sin(n * 12.9898 + k * 78.233)) * 43758.5453) % 97; // over, belt, scarf and lower coat each go their own way: counted off together, everybody would have the same three
  const pants = beside(HEMP, n, coat), over = beside(OVER, roll(1), coat, pants), shawl = l.scarf || l.fur || beside(SHAWL, roll(2), coat, over), sash = beside(SASH, roll(3), coat, over), layer = beside(ROBE, roll(4), coat);
  return { ...l, ...o.is, coat, pants, sash, trim: free ? beside(EDGE, roll(5), coat) : l.trim, under: LINEN[n % 4], wrap: WRAP[(n * 3) % 5], fore: 'bare', scarf: way.warm ? 0 : l.scarf ?? 0, fur: way.warm ? 0 : l.fur ?? 0, gear: l.gear === 'satchel' && way.bag ? 'none' : l.gear ?? 'none', edge: l.edge ?? (['all', 'hem', 'neck', 'all', 'none'] as const)[n % 5], dress: { id: o.id, on: way.on, over, shawl, layer } };
}
/** The garrison: the short coat, and over it a quilted jack with plates on the shoulders and hips. */
const drill = (l: Look): Look => { const q = put(l, OUTFITS[0], { on: [2, 7] }, 0, l.coat!); return { ...q, edge: 'all', pants: 0x3a3f4a, sash: 0x6a3a34, wrap: 0x5e5a56, dress: { ...q.dress!, guard: true } }; };
/** Somebody in one of the ways to wear an outfit. */
export const dressAs = (l: Look, id: string, way = 0): Look => { const o = OUTFITS.find(o => o.id === id)!, n = l.seed ?? 1; return put({ ...l, scarf: 0 }, o, o.ways[way % o.ways.length], n, l.coat ?? WOOL[n % WOOL.length]); };
/** Clothes for people who stand somewhere. First each is dressed after the others, by what suits them; then, a few times over, whoever looks too much like somebody else in the same view changes. */
export function giveDress(all: Who[]): void { const g = dressing(all); while (!g.next().done); }
/** The same one by one, for whoever may not take long: several milliseconds each. */
export function* dressing(all: Who[]): Generator<void, void> {
  const done: { w: Who; o: Outfit; from: Look; ways: Way[]; coats: number[]; n: number }[] = [], used = new Map<Outfit, number>(), free = new Set(all.filter(w => w.when).map(w => w.id));
  for (const w of all) { yield;
    const l = w.look; if (l.armor) { w.look = drill(l); continue; } const mine = OUTFITS.filter(o => suits(o, l)); if (!mine.length) continue; const met = done.filter(q => together(w, q.w)).map(q => ({ o: q.o, d: gap(w, q.w) }));
    const cost = (o: Outfit) => met.filter(q => q.o === o).reduce((s, q) => s + (q.d < 40 ? 3 / Math.max(1, q.d / 6) : 0), 0) + (used.get(o) ?? 0) * 0.12 + age(o, l) * 4, o = [...mine].sort((a, b) => cost(a) - cost(b))[0], n = used.get(o) ?? 0; used.set(o, n + 1);
    done.push({ w, o, from: l, ways: [], coats: [l.coat!, ...WOOL], n }); w.look = put(l, o, waysOf(o, w, l)[n % waysOf(o, w, l).length], n, l.coat!, free.has(w.id));
  }
  function age(o: Outfit, l: Look) { return !!o.old === (l.age === 'elder') ? 0 : 0.2; }
  const seen = new Map(done.map(p => [p, all.filter(b => b !== p.w && b.look.dress && together(p.w, b)).map(b => ({ b, d: gap(p.w, b) })).filter(q => q.d < 60)]));
  const worst = (l: Look, p: (typeof done)[0]) => { let s = 0; for (const { b, d } of seen.get(p)!) { s += near(d) * Math.max(0, alike(l, b.look)) ** 4; if (d < NEXT && l.dress!.id === b.look.dress!.id && away(l.coat!, b.look.coat!) < ALIKE) s += 9; } return s; };
  for (let round = 0; round < 3; round++) for (const p of done) {
    const l = p.from; let best = worst(p.w.look, p), id = 0; if (best < 0.01) continue; let pick: [Outfit, Way, number, number] | null = null; best -= 0.004;
    for (const o of OUTFITS.filter(o => suits(o, l))) for (const way of (yield, waysOf(o, p.w, l))) for (const coat of p.coats) for (const n of [p.n + ++id * 3]) { const c = worst({ ...p.w.look, coat, dress: { ...p.w.look.dress!, id: o.id, on: way.on } }, p) + age(o, l) * 0.2 + (coat === l.coat ? 0 : free.has(p.w.id) ? 0.002 : 0.02); if (c < best) { best = c; pick = [o, way, n, coat]; } }
    if (pick) { const [o, way, n, coat] = pick, some = [0, 1, 2, 3, 4, 5].map(k => put(l, o, way, n + k, coat, free.has(p.w.id))); p.w.look = some.sort((a, b) => worst(a, p) - worst(b, p))[0]; p.o = o; }
  }
}
/** The ways to wear an outfit that go with what somebody has on already: no second bag, no second cloth round the neck, nothing hanging from who sits. */
const waysOf = (o: Outfit, w: Who, l: Look) => { const sits = /^sit/.test(w.pose ?? ''), laden = !!l.gear && !['none', 'cane', 'satchel'].includes(l.gear), q = o.ways.filter(q => (l.gear === 'satchel' ? !!q.bag : !q.bag || (!sits && !laden)) && (l.scarf || l.fur ? !!q.warm : true)); return q.length ? q : o.ways; };
/** Clothes for somebody who has no place in the lists. */
export function dressUp(l: Look): Look { const mine = OUTFITS.filter(o => suits(o, l) && (!o.old || l.age === 'elder')), n = l.seed ?? 1, o = mine[n % mine.length]; if (l.armor) return l.age === 'child' ? l : drill(l); if (!o) return l; const ways = o.ways.filter(q => !q.bag); return put(l, o, ways[n % ways.length], n, l.coat ?? WOOL[n % WOOL.length]); }
