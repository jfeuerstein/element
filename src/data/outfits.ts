// What the townspeople wear: outfits modelled in Blender (tools/blender/cast/body/town.py), each with pieces that can be left off, and who wears which in what colours.
import type { Look } from '../models/people';
import type { Who } from './cast';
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
const WOOL = [0x7a5941, 0x44536b, 0x5b6e5e, 0x884f40, 0xa6803f, 0x407169, 0x664b5d, 0x707a5a, 0x4a6786, 0xa65c47, 0x8a7a5c, 0x5e5a6a], HEMP = [0x5b4e40, 0x4b4f58, 0x66604a, 0x564856, 0x75654e, 0x44504e], LINEN = [0xefe4ca, 0xe2dac6, 0xd9cdb2, 0xe9e2d6], ROBE = [0xc9b48a, 0xb9a99a, 0xa9b0a0, 0xc2a08a, 0x9fa9b0, 0xb3a27c], WRAP = [0xcbb98f, 0x7d705c, 0xa89c84, 0x5e5a56, 0x8a7a5c], OVER = [0x6b4a36, 0x3f4f5a, 0x5a5a42, 0x7a6a50, 0x5c3f4a, 0x4a4240], SHAWL = [0xa85a44, 0xbf9a50, 0x5a7a86, 0x7d8a5a, 0xb8a98c, 0x86586a], SASH = [0x8a4a38, 0x4a5a6e, 0xa98548, 0x5e6a4a, 0x6a4a5e, 0x4a3a34];
export const away = (a: number, b: number) => [16, 8, 0].reduce((s, k) => s + Math.abs(((a >> k) & 255) - ((b >> k) & 255)), 0);
/** Metres within which two people never wear one outfit in nearly one colour. */
export const NEXT = 15, ALIKE = 90;
const suits = (o: Outfit, l: Look) => !!o.kid === (l.age === 'child') && (o.fem === undefined || o.fem === (l.fem ?? 0) > 0.5);
/** The n-th of the colours that stand well clear of the others in the same clothes. */
const beside = (pool: number[], n: number, ...near: number[]) => { const q = [...pool].map(c => ({ c, d: Math.min(...near.map(o => away(c, o))) })).sort((a, b) => b.d - a.d).slice(0, Math.ceil(pool.length / 2)); return q[n % q.length].c; };
function put(l: Look, o: Outfit, way: Way, n: number, coat: number): Look {
  const pants = beside(HEMP, n, coat), over = beside(OVER, n * 3 + 1, coat, pants), shawl = l.scarf || beside(SHAWL, n * 5 + 2, coat, over), sash = beside(SASH, n * 7 + 1, coat, over), layer = beside(ROBE, n * 3 + 2, coat);
  return { ...l, ...o.is, coat, pants, sash, under: LINEN[n % 4], wrap: WRAP[(n * 3) % 5], fore: 'bare', scarf: way.warm ? 0 : l.scarf ?? 0, gear: l.gear === 'satchel' && way.bag ? 'none' : l.gear ?? 'none', edge: l.edge ?? (['all', 'hem', 'neck', 'all', 'none'] as const)[n % 5], dress: { id: o.id, on: way.on, over, shawl, layer } };
}
/** The garrison: the short coat, and over it a quilted jack with plates on the shoulders and hips. */
const drill = (l: Look): Look => { const q = put(l, OUTFITS[0], { on: [2, 7] }, 0, l.coat!); return { ...q, edge: 'all', pants: 0x3a3f4a, sash: 0x6a3a34, wrap: 0x5e5a56, dress: { ...q.dress!, guard: true } }; };
/** Somebody in one of the ways to wear an outfit. */
export const dressAs = (l: Look, id: string, way = 0): Look => { const o = OUTFITS.find(o => o.id === id)!, n = l.seed ?? 1; return put({ ...l, scarf: 0 }, o, o.ways[way % o.ways.length], n, l.coat ?? WOOL[n % WOOL.length]); };
/** Clothes for people who stand somewhere. */
export function giveDress(all: Who[]): void {
  const done: { w: Who; o: Outfit; way: Way }[] = [], used = new Map<Outfit, number>();
  const both = (a: Who, b: Who) => { if (!a.when || !b.when) return true; const [p, c] = a.when.split(':'), [q, d] = b.when.split(':'); return p !== q || c === d; };
  for (const w of all) {
    const l = w.look; if (l.armor) { w.look = drill(l); continue; } const at = w.at!, met = done.filter(q => both(w, q.w)).map(q => ({ ...q, d: Math.hypot(q.w.at![0] - at[0], q.w.at![1] - at[1]) - (w.walk ?? 0) - (q.w.walk ?? 0) }));
    const mine = OUTFITS.filter(o => suits(o, l)); if (!mine.length) continue;
    const cost = (o: Outfit) => met.filter(q => q.o === o).reduce((s, q) => s + (q.d < 40 ? 3 / Math.max(1, q.d / 6) : 0), 0) + (used.get(o) ?? 0) * 0.12 + (!!o.old === (l.age === 'elder') ? 0 : 0.8), o = [...mine].sort((a, b) => cost(a) - cost(b))[0], n = used.get(o) ?? 0; used.set(o, n + 1);
    const same = met.filter(q => q.o === o), near = same.filter(q => q.d < NEXT), sits = /^sit/.test(w.pose ?? ''), fits = o.ways.filter(q => (l.gear === 'satchel' ? !!q.bag : !q.bag || !sits) && (l.scarf ? !!q.warm : !l.fur || !q.warm)), ways = fits.length ? fits : o.ways;
    const way = [...ways].sort((a, b) => clash(a) - clash(b))[0]; function clash(q: Way) { return same.filter(z => z.way === q && z.d < 60).length * 10 + ((ways.indexOf(q) - n) % ways.length + ways.length) % ways.length; }
    const far = (c: number) => Math.min(999, ...near.map(q => away(q.w.look.coat!, c))), pool = [l.coat!, ...WOOL.map((_, i) => WOOL[(i + n * 5) % WOOL.length])], coat = pool.find(c => far(c) >= ALIKE) ?? pool.sort((a, b) => far(b) - far(a))[0];
    w.look = put(l, o, way, n, coat); done.push({ w, o, way });
  }
}
/** Clothes for somebody who has no place in the lists. */
export function dressUp(l: Look): Look { const mine = OUTFITS.filter(o => suits(o, l) && (!o.old || l.age === 'elder')), n = l.seed ?? 1, o = mine[n % mine.length]; if (l.armor) return l.age === 'child' ? l : drill(l); if (!o) return l; const ways = o.ways.filter(q => !q.bag); return put(l, o, ways[n % ways.length], n, l.coat ?? WOOL[n % WOOL.length]); }
