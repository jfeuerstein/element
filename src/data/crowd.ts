// The eight heads of the crowd, and who wears which. They are modelled in Blender like the heads of the named people (tools/blender/cast, designs in crowd.py),
// each with pieces that can be left off: a knot, a tail, a beard. Eyes, brows, colours, side and proportions are each person's own.
import type { Look } from '../models/people';
import type { Who } from './cast';
/** One way to wear a head: which loose pieces are on, what kind of beard that is, and whether a hat fits over it. */
interface Wear { on: number[]; beard?: Look['beard']; hat?: boolean; /** for girls only */ girl?: boolean }
export interface Head { id: string; look: Look; wear: Wear[]; /** whom it suits */ kid?: boolean; old?: boolean; broad?: boolean }
/** What a person of the crowd has on their shoulders: the head, turned over or not, how much wider and longer than it was modelled, and the loose pieces that are on. */
export interface Seat { id: string; side: 1 | -1; wide: number; tall: number; on: number[] }
const base = { coat: 0x5a7a6a, trim: 0xe0cc92, seed: 5, eye: 0x4a3a2c, build: 'plain' } as const;
export const HEADS: Head[] = [
  { id: 'c_lad', look: { ...base, face: 0, own: { wd: -0.02, len: 0.025, ck: 0.002, jw: 0.004, jy: -0.002, ch: 0.002, nl: 0.0032, nw: 0.0006, np: 0.2, er: 0.14, eh: -0.1, et: 0.0008, mc: 0.6, ms: 1, mp: -1.2 }, skin: 0xb87a50, hair: 0x3a2418 }, wear: [{ on: [], hat: true }, { on: [1] }, { on: [2], beard: 'goatee', hat: true }, { on: [1, 2], beard: 'goatee' }] },
  { id: 'c_clerk', look: { ...base, face: 2, own: { wd: -0.05, len: 0.035, ck: 0.004, jw: 0.004, ch: 0.003, cd: 0.002, nl: 0.0062, hump: 0.3, nw: 0.0016, nt: -0.002, hol: 0.7, mid: 1, eh: -0.16, et: -0.001, mc: -0.3, ms: -0.7, mp: 0.4 }, skin: 0xe0b088, hair: 0x4a3020 }, wear: [{ on: [], hat: true }, { on: [2], beard: 'moustache', hat: true }, { on: [1] }, { on: [3], beard: 'full', hat: true }] },
  { id: 'c_porter', broad: true, look: { ...base, face: 4, stout: 1.16, own: { wd: 0.045, len: -0.02, jw: 0.013, jy: -0.001, ch: 0.01, cd: 0.003, fat: 0.006, nl: 0.0022, nw: 0.0042, np: 0.4, nk: 0.008, mid: 0.5, eh: -0.14, ew: -0.04, bt: 0.0008, mc: 0.4, ms: 0.6, mp: -0.8 }, skin: 0x8a5a3c, hair: 0x1c1416 }, wear: [{ on: [1], beard: 'full', hat: true }, { on: [], hat: true }, { on: [2], beard: 'moustache', hat: true }] },
  { id: 'c_lass', look: { ...base, face: 0, fem: 1, own: { wd: -0.012, len: 0.005, ck: 0.0035, jw: -0.003, ch: -0.001, nl: 0.0004, np: 0.45, nt: 0.001, ew: 0.03, eh: -0.06, et: 0.0014, lip: 0.1, mc: 0.9, ms: -0.6, mp: -1.6 }, skin: 0xd8a47a, hair: 0x5a3220 }, wear: [{ on: [1] }, { on: [2], hat: true }, { on: [3], hat: true }] },
  { id: 'c_weaver', broad: true, look: { ...base, face: 1, fem: 1, stout: 1.1, own: { wd: 0.03, len: 0, fat: 0.007, ck: 0.003, jw: 0.006, ch: 0.005, nl: 0.0024, nw: 0.0022, np: 0.4, nk: 0.003, mid: 0.9, eh: -0.2, ew: -0.02, mw: 0.05, mc: 1.2, ms: 0.8, mp: -1.4 }, skin: 0xc98d62, hair: 0x2a1d1c }, wear: [{ on: [1], hat: true }, { on: [2], hat: true }, { on: [3] }] },
  { id: 'c_gran', old: true, look: { ...base, face: 3, fem: 1, age: 'elder', own: { wd: 0.012, len: 0.01, jw: 0.004, ch: 0.002, ck: 0.003, hol: 0.5, nl: 0.0045, hump: 0.35, nt: -0.002, eh: -0.22, et: -0.002, er: 0.18, mc: 0.8, ms: 0.9, mp: -1 }, skin: 0xcf9668, hair: 0xd8d2c8 }, wear: [{ on: [1], hat: true }, { on: [2] }] },
  { id: 'c_gaffer', old: true, look: { ...base, face: 0, age: 'elder', own: { wd: -0.005, len: 0.05, ck: 0.003, hol: 0.8, jw: 0.004, ch: 0.002, nl: 0.0058, nw: 0.003, nt: -0.003, hump: 0.2, eh: -0.24, et: -0.002, er: 0.3, by: 0.001, mc: 0.6, ms: -0.9, mp: -0.8 }, skin: 0xa8704a, hair: 0xe0dcd2 }, wear: [{ on: [1], beard: 'long', hat: true }, { on: [2], beard: 'moustache', hat: true }, { on: [], hat: true }] },
  { id: 'c_kid', kid: true, look: { ...base, face: 0, fem: 0.5, age: 'child', length: 'short', own: { wd: 0.012, ck: 0.002, er: 0.18, nl: 0.0008, nw: 0.0008, mc: 1.2, ms: 1, mp: -1.8 }, skin: 0xb87a50, hair: 0x3a2418 }, wear: [{ on: [], hat: true }, { on: [1], girl: true }, { on: [2] }] },
];
const EYES = [0x4a3a2c, 0x6b4a2c, 0x7a6a34, 0x5a4030, 0x6a7a4a, 0x5e6a78, 0x8a6a34, 0x3a2a22], LOCKS = [0x2a1d1c, 0x5a3220, 0x7a3a24, 0x4a3020, 0x8a5e34, 0x1c1416, 0x6a5a4c], WHITE = [0xd8d2c8, 0xa49c94, 0xe8e2d6, 0x8a8278];
const fract = (x: number) => x - Math.floor(x), away = (a: number, b: number) => [16, 8, 0].reduce((s, k) => s + Math.abs(((a >> k) & 255) - ((b >> k) & 255)), 0);
/** Ash and grey are for people with some years behind them. */
const ash = (c: number) => { const q = [16, 8, 0].map(k => (c >> k) & 255); return Math.max(...q) > 100 && Math.max(...q) - Math.min(...q) < 40; }, young = (h: Head) => !h.old && !h.look.own?.mid;
const suits = (h: Head, l: Look) => (l.age === 'child') === !!h.kid && (l.age === 'elder') === !!h.old && (!!h.kid || (h.look.fem ?? 0) > 0.5 === (l.fem ?? 0) > 0.5);
/** The n-th wearer of a head: turned over every other time, and never as wide or as long as the one before. Eyes, brows and mouth move a little too. */
function put(l: Look, h: Head, n: number, wear: Wear, hair: number): Look {
  const r = (k: number, a: number) => (fract(Math.sin((l.seed ?? 1) * 12.9898 + k * 78.233) * 43758.5453) * 2 - 1) * a, g = l.fem ?? 0, o = h.look.own!, fit = (l.stout ?? 1) > 1.08 ? 0.02 : 0;
  // a boy's head on a girl: the drawing puts nose and mouth by `fem`, the mesh has them where they were cut
  const len = h.kid ? (((1 + (o.len ?? 0)) * 0.5 + 0.5) * (0.905 - 0.025 * (h.look.fem ?? 0)) / (0.905 - 0.025 * g) - 0.5) * 2 - 1 : o.len ?? 0;
  return { ...l, eye: l.eye ?? EYES[Math.floor(fract(n * 0.381 + 0.1) * EYES.length)], brow: l.brow ?? 0.55 + r(1, 0.3) - 0.12 * g, hair, face: h.look.face, beard: wear.beard ?? 'none',
    own: { ...o, len, ew: (o.ew ?? 0) + r(2, 0.05), eh: (o.eh ?? 0) + r(3, 0.09), et: (o.et ?? 0) + r(4, 0.0014), by: (o.by ?? 0) + r(5, 0.0013), ba: (o.ba ?? 0) + r(6, 0.0014), bt: (o.bt ?? 0) + r(7, 0.0009), mw: (o.mw ?? 0) + r(8, 0.06), mc: (o.mc ?? 0) + r(9, 1), ms: r(10, 1.6), mp: (o.mp ?? 0) + r(11, 0.9) },
    head: { id: h.id, side: n % 2 ? -1 : 1, wide: 1 + fit + (fract(n * 0.618 + 0.3) - 0.5) * 0.085, tall: 1 + (fract(n * 0.414 + 0.6) - 0.5) * 0.06, on: wear.on } };
}
const under = (l: Look) => !!l.hat && l.hat !== 'none', fits = (h: Head, l: Look) => h.wear.filter(q => (!under(l) || q.hat) && (!q.girl || (l.fem ?? 0) > 0.5) && (!l.beard || l.beard === 'none' || q.beard === l.beard || !h.wear.some(z => z.beard === l.beard)));
/** Heads for people who stand somewhere. Two who can be there together never have one head within NEAR metres of each other; further off, but still in one view, the hair is another colour. */
export const NEAR = 8;
export function giveHeads(all: Who[]): void {
  const done: { w: Who; h: Head; at: Who['at'] & object; walk: number; on: string }[] = [], used = new Map<Head, number>();
  const both = (a: Who, b: Who) => { if (!a.when || !b.when) return true; const [p, c] = a.when.split(':'), [q, d] = b.when.split(':'); return p !== q || c === d; };
  for (const w of all) {
    const l = w.look, at = w.at!, mine = HEADS.filter(h => suits(h, l)), met = done.filter(o => both(w, o.w)).map(o => ({ ...o, d: Math.hypot(o.at[0] - at[0], o.at[1] - at[1]) - (w.walk ?? 0) - o.walk }));
    const cost = (h: Head) => { const same = met.filter(o => o.h === h), d = Math.min(200, ...same.map(o => o.d)); return (d < NEAR ? 1000 : 0) - d * 0.05 + (used.get(h) ?? 0) * 0.6 + (h.broad === true && !h.old && !h.kid && (l.stout ?? 1) <= 1.08 ? 1.5 : 0) + (!h.broad && (l.stout ?? 1) > 1.08 ? 30 : 0) + (l.beard && l.beard !== 'none' && !h.wear.some(q => q.beard === l.beard) ? 40 : 0); };
    const h = mine.sort((a, b) => cost(a) - cost(b))[0], n = used.get(h) ?? 0, seen = met.filter(o => o.h === h && o.d < 60); used.set(h, n + 1);
    const ways = fits(h, l), wear = [...ways].sort((a, b) => clash(a) - clash(b))[0]; function clash(q: Wear) { return seen.filter(o => o.on === q.on.join()).length * 10 + ((ways.indexOf(q) - n) % ways.length + ways.length) % ways.length; }
    const pool = l.age === 'elder' ? WHITE : LOCKS.filter(c => !(young(h) && ash(c))), far = (c: number) => Math.min(999, ...seen.map(o => away(o.w.look.hair ?? 0, c))), own = l.hair ?? pool[n % pool.length], hair = far(own) > 70 && !(young(h) && ash(own)) ? own : [...pool].sort((a, b) => far(b) - far(a))[0];
    w.look = put(l, h, n, wear, hair); done.push({ w, h, at, walk: w.walk ?? 0, on: wear.on.join() });
  }
}
/** A head for somebody who has no place in the lists: a figure in a scene of the past. */
export function pick(l: Look): Look { const mine = HEADS.filter(h => suits(h, l) && (!!h.broad === (l.stout ?? 1) > 1.08 || !!h.kid || !!h.old)), h = mine[(l.seed ?? 1) % mine.length] ?? HEADS[0], ways = fits(h, l); return put(l, h, l.seed ?? 1, ways[(l.seed ?? 1) % ways.length], l.hair ?? LOCKS[(l.seed ?? 1) % 7]); }
