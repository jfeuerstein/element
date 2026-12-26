// A proof: a sentence cut in a low grey stone, and the things beside it with which it can be shown to be true, or not. Data and logic only (docs/world/delta-stage1.md, part B).
// `open` sets one up, `pass` lets time go by in it. What somebody does to it by hand or by a gift is in solve.ts for the solver, and will be in the game for the player: both change the same few numbers and then let `pass` do the rest.
import { apply, BLACK, breezeAt, CREAK, DRAFT, DRIES, FIRE, fills, HOT, idle, LETTERS, MEADOWS, Meadow, need, next, night, OUT, PLUG, RED, settle, STRENGTH, swing, TENTH, tideAt, WADE, WARMS, type Air, type At, type Basin, type Land, type Lip, type Shelter, type Thing } from './rules';
import type { Goal, Link, Part, Piece, Proof } from '../world/contract';

export type { Goal, Link, Part, Piece, Proof };

/** Ice or damp on the ground, or in a gap. */
export interface Patch { x: number; z: number; t: number }
/** One proof as it stands at a moment. */
export interface Run {
  p: Proof; land: Land; /** seconds since it was opened, the hour then, and the world's clock then */ t: number; hour: number; clock: number;
  me: [number, number]; zone: string; parts: Part[]; ice: Patch[]; damp: Patch[]; up: Patch[]; /** when the torch in the hand goes out */ torch: number; grass: Meadow[]; held: number[]; done: boolean[]; solved: boolean;
  /** which of the twelve rules have answered so far, one bit each */ rules: number; /** goes up whenever something happens that one could see */ seen: number; sea: string; lips: string; wind: number; /** goes in steps of this many seconds, as in the game */ every?: number;
}
const bit = (c: string) => 1 << LETTERS.indexOf(c);
export const lettersOf = (n: number) => [...LETTERS].filter((_, i) => n & (1 << i)).join('');
export const hourOf = (r: Run) => r.hour + r.t / 60;
export const spotY = (r: Run, at: At) => at[3] ?? r.land.height(at[0], at[1]);
export const depthAt = (r: Run, at: At) => (r.p.sea ? tideAt(hourOf(r)) - spotY(r, at) : -9);
export const icy = (r: Run, at: At, reach = 2) => r.ice.some(q => Math.hypot(q.x - at[0], q.z - at[1]) <= reach);
const near = (a: At, b: At) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const flaming = (q: Part) => q.on && (q.fuel ?? 0) > 0 && !q.gone && q.kit !== 'cord';
export const note = (r: Run, letters = '') => { r.seen++; for (const c of letters) r.rules |= bit(c); };

/** What the things of a proof are to each other, looked up once. */
interface Plan { ix: Map<string, number>; basins: number[]; pipes: [number, number][]; flows: Link[]; /** cord, its ball, where that ends up, and the trough there */ falls: [cord: number, ball: number, to: string, trough: number][]; /** stones that split, and their holes */ rocks: [number, number[]][]; rolls: [number, string, string][]; burns: number[]; sights: [string, number[]][]; floors: string[]; /** each goal and the things that can meet it */ goals: [Goal, number[]][] }
const plans = new WeakMap<Proof, Plan>(), lands = new WeakMap<Land, Map<string, Meadow>>(), cells = new WeakMap<Float32Array, number[]>();
function plan(p: Proof): Plan {
  let w = plans.get(p); if (w) return w; const ix = new Map(p.parts.map((q, i) => [q.id, i])), at = (id: string) => ix.get(id)!, all = (f: (q: Part) => boolean) => p.parts.map((q, i) => (f(q) ? i : -1)).filter(i => i >= 0), of = (h: Link['how']) => p.links.filter(l => l.how === h), basins = all(q => q.kit === 'basin');
  w = { ix, basins, pipes: of('pipe').map(l => [basins.indexOf(at(l.from)), basins.indexOf(at(l.to))]), flows: of('flow'), falls: of('falls').map(l => [at(l.from), at(p.parts[at(l.from)].tied!), l.to, p.parts.findIndex(q => q.kit === 'trough' && q.spot === l.to)]),
    rocks: [...new Set(of('halves').map(l => l.from))].map(id => [at(id), all(q => q.kit === 'hole' && q.in === id)]), rolls: of('rolls').map(l => [at(l.from), l.to, l.stop!]), burns: all(q => q.kit === 'cord' || q.kit === 'sail'), sights: [...new Set(of('sight').map(l => l.to))].map(id => [id, of('sight').filter(l => l.to === id).map(l => at(l.from))]), floors: Object.keys(p.spots).filter(k => p.sea && p.spots[k][3] !== undefined), goals: p.goal.map(g => [g, g.part.split('|').map(at)]) };
  plans.set(p, w); return w;
}
export const part = (r: Run, id: string) => r.parts[plan(r.p).ix.get(id)!];

/** Sets a proof up as somebody finds it. `clock` is the world's own, which the wind goes by. */
export function open(p: Proof, land: Land = { height: () => 0 }, o: { hour?: number; clock?: number } = {}): Run {
  let laid = lands.get(land); if (!laid) lands.set(land, laid = new Map()); const field = (id: string) => { let m = laid.get(id); if (!m) laid.set(id, m = Meadow.lay(land, MEADOWS.find(q => q.id === id)!)); return m.copy(); };
  const r: Run = { p, land, t: 0, hour: o.hour ?? p.hour, clock: o.clock ?? 0, me: [p.at[0], p.at[1]], zone: p.zone ? Object.values(p.zone)[0] : '', parts: p.parts.map(q => ({ ...q, at: place(p, q) })), ice: [], damp: [], up: [], torch: -1, held: p.goal.map(() => 0), done: p.goal.map(() => false), solved: false, rules: 0, seen: 0, sea: '', lips: '', wind: 0, grass: (p.grass ?? []).map(field) };
  sight(r); r.sea = seaMarks(r); r.wind = windMark(r); return r;
}
const place = (p: Proof, q: Part): At => (q.spot && p.spots[q.spot]) || q.at;
export const copy = (r: Run): Run => ({ ...r, me: [r.me[0], r.me[1]], parts: r.parts.map(q => ({ ...q })), ice: r.ice.map(q => ({ ...q })), damp: r.damp.map(q => ({ ...q })), up: r.up.map(q => ({ ...q })), grass: r.grass.map(m => m.copy()), held: r.held.slice(), done: r.done.slice() });
/** Fresh straw where the old has burnt. */
export function strew(r: Run, id: string) { const i = r.p.grass!.indexOf(id), m = r.grass[i]; m.st.fill(0); m.left.fill(0); m.got.fill(0); m.wet.fill(0); m.damp = 0; m.lit = []; }
/** Loose things go home when somebody rests or goes far away; ice, heat, wet and pillars are gone too. What was burnt, split or settled stays. */
export function home(r: Run) {
  const p = r.p, w = plan(p), stays = new Set<number>(); for (const [b, holes] of w.rocks) if (r.parts[b].gone) { stays.add(b); for (const h of holes) stays.add(h); for (const l of p.links) if (l.how === 'halves' && w.ix.get(l.from) === b) stays.add(w.ix.get(l.to)!); }
  r.parts = r.parts.map((q, i) => (stays.has(i) ? q : { ...p.parts[i], at: place(p, p.parts[i]) })); r.ice = []; r.damp = []; r.up = []; r.torch = -1; r.lips = ''; for (const m of r.grass) { for (const i of m.lit) { m.st[i] = 2; m.left[i] = 0; } m.lit = []; m.wet.fill(0); m.got.fill(0); m.damp = 0; }
  r.held = r.held.map(() => 0); r.me = [p.at[0], p.at[1]]; r.zone = p.zone ? Object.values(p.zone)[0] : ''; sight(r); note(r);
}

/** A pail of water, or as much from a hand that commands it: over everything that stands there, over what burns near by, and into the grass. */
export function pour(r: Run, at: At) { for (const o of r.parts) if (!o.gone && near(o.at, at) < 1.6 && o.kit !== 'field' && o.kit !== 'basin') { const c = o.cracks ?? 0, wedge = o.kit === 'wedge'; if (!(wedge && !o.tight) && !(o.kit === 'hole' && r.parts.some(w => w.kit === 'wedge' && !w.gone && w.spot === o.spot))) apply(o, 'water', 1, 0); if ((o.cracks ?? 0) > c) note(r, 'C'); } for (const o of r.parts) if (o.on && (o.fuel ?? 0) > 0 && near(o.at, at) < OUT) { o.on = false; o.fuel = 0; } for (const m of r.grass) m.douse(at[0], at[1]); r.damp = r.damp.filter(o => near([o.x, o.z], at) > 1); if (!r.p.sea) r.damp.push({ x: at[0], z: at[1], t: DRIES }); note(r, 'D'); }
/** Every ball back on its stake by a fresh cord, the trough empty, and new straw where straw is laid. It takes twenty seconds; whoever calls this lets them go by first. */
export function hang(r: Run, trough: string) { const t = part(r, trough); for (const k of r.parts) if (k.kit === 'cord' && k.in === trough) { const b = part(r, k.tied!); k.gone = k.on = false; k.fuel = undefined; k.heat = 0; b.spot = k.spot; b.at = k.at; b.away = undefined; } t.reads = ''; if (t.straw) strew(r, t.straw); note(r, 'H'); }
/** What has to be written down of a proof so that it stands there again as it was left: only what is not as somebody finds it. */
export interface Kept { /** by number of the part, what is different about it; null: it has it no more */ q?: Record<string, Record<string, unknown>>; /** for each meadow the cells that are not dry: number, state, seconds left, how far caught, wet */ g?: number[][][]; up?: number[][]; done?: 1 }
const short = (v: unknown) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : Array.isArray(v) ? v.map(n => Math.round(n * 1000) / 1000) : v);
export function keep(r: Run): Kept { const k: Kept = {}, q: NonNullable<Kept['q']> = {}; const first = open(r.p, r.land, { hour: r.p.hour }).parts; r.parts.forEach((o, i) => { const was = first[i] as unknown as Record<string, unknown>, now = o as unknown as Record<string, unknown>, d: Record<string, unknown> = {}; for (const f of new Set([...Object.keys(was), ...Object.keys(now)])) if (JSON.stringify(short(now[f])) !== JSON.stringify(short(was[f]))) d[f] = short(now[f]) ?? null; if (Object.keys(d).length) q[i] = d; }); if (Object.keys(q).length) k.q = q;
  const g = r.grass.map(m => { const l: number[][] = []; for (let i = 0; i < m.n; i++) if (m.st[i] || m.got[i] || m.wet[i]) { const c = [i, m.st[i], m.left[i], m.got[i], m.wet[i]].map(v => short(v) as number); while (c.length > 2 && !c[c.length - 1]) c.pop(); l.push(c); } return l; }); if (g.some(l => l.length)) k.g = g; if (r.solved) k.done = 1; return k; }
/** Puts it back as it was kept, or as somebody finds it. The meadows stay the same ones, so whoever draws them need not know. */
export function bring(r: Run, k: Kept = {}) {
  const p = r.p; r.parts = p.parts.map((q, i) => { const o = { ...q, at: place(p, q) } as Record<string, unknown>, d = k.q?.[i]; if (d) for (const f in d) o[f] = d[f] ?? undefined; return o as unknown as Part; }); r.ice = []; r.damp = []; r.up = []; r.torch = -1; r.lips = ''; r.held = r.held.map(() => 0); r.solved = !!k.done; r.done = r.done.map(() => !!k.done);
  r.grass.forEach((m, j) => { m.st.fill(0); m.left.fill(0); m.got.fill(0); m.wet.fill(0); m.damp = 0; m.lit = []; for (const [i, st, left = 0, got = 0, wet = 0] of k.g?.[j] ?? []) { if (!(i < m.n)) continue; m.st[i] = st; m.left[i] = left; m.got[i] = got; m.wet[i] = wet; m.damp = Math.max(m.damp, wet); if (st === FIRE) left > 0 ? m.lit.push(i) : (m.st[i] = BLACK); } }); sight(r); note(r);
}

/** What stands on a floor under the sea: 0 dry, 1 wet feet, 2 something floats, 3 too deep to work. */
const deepness = (d: number) => (d < 0.1 ? 0 : d < DRAFT ? 1 : d < WADE ? 2 : 3);
function seaMarks(r: Run) { if (!r.p.sea) return ''; const h = hourOf(r); let s = tideAt(h + 0.01) > tideAt(h) ? 'up' : 'down'; for (const k of plan(r.p).floors) s += deepness(depthAt(r, r.p.spots[k])); return s; }
/** The wind in five steps, and whether it turns towards the east or back. */
export const windMark = (r: { clock: number; t: number }) => { const c = r.clock + r.t; return Math.min(4, Math.floor((swing(c) - 0.1) / 0.24)) + (Math.cos(c * 0.01) > 0 ? 5 : 0); };
/** How far the worst stone of a sight line stands off a straight line to its mark, taking the line that suits them best. */
function sight(r: Run) { for (const [to, s] of plan(r.p).sights) { const m = part(r, to), off = (q: Part, o: Part) => Math.abs((q.at[0] - m.at[0]) * (o.at[1] - m.at[1]) - (q.at[1] - m.at[1]) * (o.at[0] - m.at[0])) / near(o.at, m.at), all = s.map(i => r.parts[i]); m.off = Math.min(...all.map(o => Math.max(...all.map(q => off(q, o))))); } }
/** Something has been moved: everything that hangs on where it is. */
export function moved(r: Run, q: Part, at: At, spot?: string) { q.at = at; q.spot = spot; q.away = undefined; if (q.kit === 'waystone') sight(r); note(r, 'P'); }
/** What casks under water take off a thing's mass. */
export const liftOf = (r: Run, q: Part, at: At) => { let s = 0; if (depthAt(r, at) >= DRAFT) for (const c of r.parts) if (c.kit === 'cask' && c.tied === q.id) s += c.lifts!; return s; };
export const afloat = (r: Run, q: Part, at = q.at) => liftOf(r, q, at) > (q.mass ?? 1);
/** Fast to something that will not come along. */
export const held = (r: Run, q: Part) => r.parts.some(o => o.kit === 'rope' && o.of && o.tied === q.id);
/** What stands in a gap or a place: a thing, a plug of ice, or a pillar. */
export function filled(r: Run, spot: string): '' | 'thing' | 'ice' | 'pillar' { for (const q of r.parts) if (q.spot === spot && !q.gone && q.kit !== 'hole') return 'thing'; const at = r.p.spots[spot]; return !at ? '' : r.ice.length && icy(r, at, 0.6) ? 'ice' : r.up.some(q => Math.hypot(q.x - at[0], q.z - at[1]) < 0.6) ? 'pillar' : ''; }
const lipsOf = (r: Run, w: Plan): Lip[] => w.flows.map(l => ({ of: w.basins.indexOf(w.ix.get(l.from)!), y: l.gap && filled(r, l.gap) ? l.shut! : l.y! }));
export const covers = (r: Run): Shelter[] => !r.up.length && !r.parts.some(q => q.kit === 'sail' && !q.gone && q.at[2] !== undefined) ? [] : [...r.up.map(q => ({ x: q.x, z: q.z, w: 1.18, h: 6.5 })), ...r.parts.filter(q => q.kit === 'sail' && !q.gone && q.at[2] !== undefined /* it is set up, at a place that has a name or at any other */).map(q => ({ x: q.at[0], z: q.at[1], w: 3, h: 4, yaw: q.at[2] }))];
const flames = (r: Run) => { let a: Part[] | null = null; for (const q of r.parts) if (flaming(q)) (a ??= []).push(q); return a ?? NONE; }, NONE: Part[] = [];
const beside = (hot: Part[], q: Part) => { for (const f of hot) if (f !== q && near(f.at, q.at) < WARMS) return true; return false; };
const stirred = (r: Run, hot: Part[]) => hot.length > 0 || r.parts.some(q => q.kit === 'waystone' && q.heat >= 0.3);
const burning = (r: Run) => { for (const m of r.grass) if (m.lit.length) return true; return false; };

/** Lets time go by. With `every` it goes in steps of that length, as in the game; without, in the longest steps that nothing can turn within. Stops at the first thing one could see, if `look` is set. */
export function pass(r: Run, secs: number, look = false, every = r.every ?? 0): number { let left = secs, first = true; const was = r.seen; while (left > 1e-7) { const hot = flames(r), h = Math.min(left, every || (first ? TENTH : horizon(r, hot))); first = false; /* what has just been done shows at once */ step(r, h, hot); left -= h; if (look && r.seen !== was) break; } return secs - left; }
function horizon(r: Run, hot: Part[]): number {
  if (burning(r)) return TENTH; const N = night(hourOf(r)); let s = r.p.sea ? 4 : r.p.windy ? 5 : 30; const at = (v: number) => { s = Math.min(s, Math.max(0.05, v)); };
  for (const q of r.parts) { if (q.gone) continue; const warm = beside(hot, q); if (q.away !== undefined) at(q.kit === 'bag' ? 1 : q.kit === 'weight' && !q.loose ? q.away : 2); if (q.kit === 'beast') { if (stirred(r, hot)) at(1); continue; } if (q.heat || q.wet || q.cold || q.on) at(next(q, { night: N, warm })); if (warm && q.heat < 1) at((q.heat < HOT ? HOT - q.heat : q.heat < RED ? RED - q.heat : 1 - q.heat) * 10); }
  for (const q of r.ice) at(q.t > THIN ? q.t - THIN : q.t > CREAK ? q.t - CREAK : q.t); for (const l of [r.damp, r.up]) for (const q of l) at(q.t); const w = plan(r.p); if (w.basins.length) at(fills(w.basins.map(i => r.parts[i] as unknown as Basin), w.pipes, lipsOf(r, w)));
  r.p.goal.forEach((g, i) => { if (!r.done[i] && (r.held[i] > 0 || g.hold! > 5 /* a long hold can begin with the step */)) at((g.hold ?? 0) - r.held[i]); }); return s;
}
/** One step: everything a proof does by itself, in this order. */
function step(r: Run, dt: number, hot: Part[]) {
  r.t += dt; const w = plan(r.p);
  if (hot.length) heat(r, dt, hot); things(r, dt, hot); ground(r, dt, hot); if (w.basins.length) water(r, dt, w); if (r.p.sea) sea(r, dt); if (w.rocks.length) split(r, w); if (r.grass.length) grass(r, dt, w); for (const q of r.parts) if (q.kit === 'bag' && q.away !== undefined) fly(r, q, dt); else if (q.kit === 'beast' && stirred(r, hot)) lean(r, q, dt, hot);
  if (r.p.windy) { const m = windMark(r); if (m !== r.wind) { r.wind = m; note(r); } } judge(r, dt);
}
/** Flames, on what stands in them and what stands beside them. */
function heat(r: Run, dt: number, hot: Part[]) {
  for (const f of hot) for (const q of r.parts) {
    if (q === f || q.gone || q.kit === 'hole' || q.kit === 'field' || q.kit === 'basin' || (q.kit === 'wedge' && q.tight !== undefined)) continue; const d = near(f.at, q.at); if (d >= WARMS) continue; const h = q.heat, o = q.on;
    if (d < 1.6 && q.kit !== 'bag') { apply(q, 'fire', 1, dt); if (d > 0.1) q.side = [(q.at[0] - f.at[0]) / d, (q.at[1] - f.at[1]) / d]; } else apply(q, 'warm', 1, dt);
    if (o !== q.on) note(r, 'WB'); else if (q.kit === 'bag' || q.stuff === 'stone') for (const e of [HOT, RED, 1]) if (h < e && q.heat >= e - 1e-9) { note(r, 'W'); break; }
  }
}
function things(r: Run, dt: number, hot: Part[]) {
  const N = night(hourOf(r)); for (const q of r.parts) {
    if (q.gone || (!q.heat && !q.wet && !q.cold && !q.on)) continue; const o = q.on, h = q.heat, c = q.cold ?? 0, k = q.cracks ?? 0; idle(q, dt, { night: N, warm: beside(hot, q) }); if ((q.cracks ?? 0) > k) note(r, 'C');
    else if (o !== q.on || q.gone || (c > 0 && !q.cold) || ((q.kit === 'bag' || q.stuff === 'stone') && (h >= RED) !== (q.heat >= RED)) || (q.kit === 'bag' && h > HOT && q.heat <= HOT)) note(r);
  }
}
/** Ice, damp ground and pillars have their time. */
function ground(r: Run, dt: number, hot: Part[]) {
  if (r.ice.length) { const N = night(hourOf(r)); for (const q of r.ice) { const o = q.t; q.t -= dt * (N ? 0.5 : 1) * (hot.some(f => Math.hypot(f.at[0] - q.x, f.at[1] - q.z) < WARMS) ? 4 : 1); if ((o > THIN + 1e-9 && q.t <= THIN + 1e-9) || (o > CREAK + 1e-9 && q.t <= CREAK + 1e-9) || q.t <= 1e-9) note(r); } r.ice = r.ice.filter(q => q.t > 1e-9); }
  if (r.damp.length) { for (const q of r.damp) q.t -= dt; r.damp = r.damp.filter(q => q.t > 1e-9); }
  if (r.up.length) { for (const q of r.up) q.t -= dt; const n = r.up.length; r.up = r.up.filter(q => q.t > 1e-9); if (r.up.length < n) note(r); }
}
function water(r: Run, dt: number, w: Plan) { const ran = settle(w.basins.map(i => r.parts[i] as unknown as Basin), w.pipes, lipsOf(r, w), dt); for (const i of w.basins) { const q = r.parts[i]; if (q.level! > (q.mark ?? 0)) q.mark = q.level; } let now = ''; ran.forEach((s, i) => { if (s <= 0) return; if (w.flows[i].to) apply(part(r, w.flows[i].to), 'water', 1, dt); if (s >= dt * 0.999) now += i; }); if (now && now !== r.lips) { r.lips = now; note(r, 'D'); } }
/** The tide, and what it takes along if no rope holds it. */
function sea(r: Run, dt: number) {
  const m = seaMarks(r); if (m !== r.sea) { r.sea = m; note(r); }
  for (const q of r.parts) if (q.loose && (q.mass ?? 0) > 2) { if (!afloat(r, q)) { q.away = undefined; continue; } r.rules |= bit('O'); if (held(r, q)) { q.away = undefined; continue; } q.away = (q.away ?? 0) + dt; const to = r.p.links.find(l => l.how === 'drift' && l.from === q.id)?.to; if (q.away > ADRIFT && to && q.spot !== to) moved(r, q, r.p.spots[to], to); }
}
/** Stone that splits. A crack goes through a hole, whatever made it, and never twice through the same; when all are cracked it falls apart, and what nothing stops rolls away. */
function split(r: Run, w: Plan) {
  const P = r.parts, S = r.p.spots; for (const [b, holes] of w.rocks) { const rock = P[b]; if (rock.gone) continue;
    for (const q of P) if (q.kit === 'wedge' && q.cracks && !q.gone) { q.gone = true; const h = holes.find(h => P[h].spot === q.spot); if (h !== undefined) P[h].cracks = 1; } let n = holes.filter(h => P[h].cracks).length; while ((rock.cracks ?? 0) > n && n < holes.length) { P[holes.find(h => !P[h].cracks)!].cracks = 1; n++; } rock.cracks = n; if (n < holes.length) continue;
    rock.gone = true; note(r, 'C'); for (const q of P) if (q.kit === 'wedge' && q.tight !== undefined) q.gone = true; for (const l of r.p.links) if (l.how === 'halves' && l.from === rock.id) { const q = part(r, l.to); q.gone = false; q.at = S[q.spot!]; if (w.rolls.some(([i]) => P[i] === q)) for (const o of P) if (o.kit === 'rope' && o.tied === rock.id) o.tied = q.id; } }
  for (const [i, to, stop] of w.rolls) { const q = P[i]; if (q.gone || r.solved || q.spot === to) continue; if (filled(r, stop) || held(r, q)) r.rules |= bit('H'); else { q.spot = to; q.at = S[to]; note(r); } }
}
/** The cell each cord hangs over, or -1. */
export function cellsOf(r: Run, m: Meadow): number[] { let at = cells.get(m.x); if (!at) cells.set(m.x, at = plan(r.p).burns.map(i => (r.parts[i].kit === 'cord' ? m.cell(r.parts[i].at[0], r.parts[i].at[1]) : -1))); return at; }
/** Dry grass, the cords in it, and the balls that hang on them. */
function grass(r: Run, dt: number, w: Plan) {
  const S = r.p.spots, P = r.parts; let any = false; for (const m of r.grass) { if (!m.lit.length) { if (m.damp > 0) m.step(dt, CALM); continue; } any = true; const C = covers(r); m.step(dt, breezeAt(r.clock + r.t), C); if (C.length) r.rules |= bit('H'); if (!m.lit.length) note(r, 'B'); const at = cellsOf(r, m);
    w.burns.forEach((i, k) => { const q = P[i]; if (q.gone || q.on) return; if (q.kit === 'cord' ? at[k] >= 0 && m.st[at[k]] === FIRE : m.lit.some(j => Math.hypot(m.x[j] - q.at[0], m.z[j] - q.at[1]) < 1.5)) { apply(q, 'fire', 1, dt); if (q.on) r.rules |= bit('B'); } }); }
  if (any || r.parts.some(q => q.away !== undefined || (q.kit === 'cord' && q.on)) || w.falls.length) for (const [c, b, to, t] of w.falls) { const q = P[b]; if (P[c].gone && q.away === undefined && q.spot !== to) { q.away = near(P[c].at, S[to]) / ROLLS; q.spot = undefined; note(r, 'B'); } else if (q.away !== undefined && (q.away -= dt) <= 1e-9) { q.away = undefined; q.spot = to; q.at = S[to]; P[t].reads = (P[t].reads ?? '') + q.reads; note(r); } }
}
/** A bag of warm air: it rises as long as it is warm, goes where the wind goes, and comes down as it cools. `side` is a wind made by hand. */
function fly(r: Run, q: Part, dt: number) {
  const S = r.p.spots, names = q.fits!.split(' '); q.away! += dt; const y0 = r.land.height(r.p.at[0], r.p.at[1]), y = y0 + Math.min(q.away!, 60 * (q.heat - HOT)), v = q.side ?? breezeAt(r.clock + r.t), k = Math.max(0.15, Math.min(1, y / 90)), x = q.at[0] + v[0] * k * dt, z = q.at[1] + v[1] * k * dt, g = r.land.height(x, z); q.at = [x, z, 0, y]; r.rules |= bit('O'); if (q.away! < 20 || (q.heat > HOT && y > g + 0.5)) return;
  const best = names.slice(0, -1).map(n => ({ n, d: Math.hypot(S[n][0] - x, S[n][1] - z), y: spotY(r, S[n]) })).filter(o => Math.abs(o.y - g) < 9 && o.d < 45).sort((a, b) => a.d - b.d)[0], to = best?.n ?? names[names.length - 1]; q.away = q.side = undefined; q.spot = to; q.at = S[to]; for (const l of r.parts) if (l.kit === 'rope' && l.tied === q.id) { l.tied = undefined; l.spot = to; l.at = S[to]; } note(r);
}
/** A beast that likes warm stone: it comes as near as eight metres to a fire, and when that is out it leans on the side that is warm until it has had enough. */
function lean(r: Run, q: Part, dt: number, hot: Part[]) {
  const s = r.parts.filter(o => o.kit === 'waystone' && o.heat >= 0.3 && near(o.at, q.at) < 40).sort((a, b) => b.heat - a.heat)[0]; if (!s) return; const side = s.side ?? [1, 0], stay = hot.some(f => near(f.at, s.at) < 8) ? 8.2 : 1.6, x = s.at[0] - side[0] * stay, z = s.at[1] - side[1] * stay, d = Math.hypot(q.at[0] - x, q.at[1] - z), go = Math.min(d, 0.45 * dt); if (d > 1e-6) q.at = [q.at[0] + ((x - q.at[0]) / d) * go, q.at[1] + ((z - q.at[1]) / d) * go]; q.spot = undefined;
  if (stay > 8 || d > 0.3 || need(s) > STRENGTH.beast) return; const to = socket(r, s); s.at = [s.at[0] + side[0] * LEANS * dt, s.at[1] + side[1] * LEANS * dt]; s.spot = undefined; r.rules |= bit('S') | bit('P'); if (to && near(s.at, r.p.spots[to]) < 0.45) { s.at = r.p.spots[to]; s.spot = to; s.heat = 0; note(r); } else if (s.heat <= 0.3 + 0.011 * dt) { s.heat = 0.29; note(r); } sight(r);
}
/** Is it proved? A goal that has stood its time counts for good. */
function judge(r: Run, dt: number) {
  let all = true; const G = plan(r.p).goals; for (let i = 0; i < G.length; i++) { if (r.done[i]) continue; const [g, who] = G[i]; let ok = false; for (const n of who) { const q = r.parts[n], v = q[g.key]; if (!q.gone && !(g.key === 'spot' && (q.away !== undefined || afloat(r, q))) && (g.is !== undefined ? v === g.is : g.min !== undefined ? (v as number) >= g.min : (v as number) <= g.max!)) ok = true; } const o = r.held[i]; r.held[i] = ok ? o + dt : 0; if (o > 0 !== ok) note(r); if (ok && r.held[i] >= (g.hold ?? 0) - 1e-6) { r.done[i] = true; note(r); } else all = false; } if (all && !r.solved) { r.solved = true; note(r); }
}
/** Ice turns from white to clear when half its time is over: time to freeze it again. */
export const THIN = PLUG / 2;
/** Metres a second a stone gives way to an animal that leans on it, and a ball rolls in a runnel; seconds until something afloat is gone. */
const CALM: [number, number] = [0, 0], LEANS = 0.1, ROLLS = 4, ADRIFT = 20;
/** The old hole a stone once stood in: it drops back in when it comes over it. */
export const socket = (r: Run, q: Part) => (q.free ? q.fits?.split(' ').find(s => r.p.spots[s]) : undefined);

const row = (n: string, k: string, ball: string, spot: string, trough: string, fallen: boolean): Part[] => [1, 2, 3, 4, 5].flatMap(i => [{ id: n + i, kit: 'cord', stuff: 'rope', at: [0, 0], spot: spot + i, tied: ball + i, heat: 0, wet: 0, gone: fallen, in: k } as Part, { id: ball + i, kit: 'weight', stuff: 'stone', at: [0, 0], spot: fallen ? trough : spot + i, mass: 0.2, reads: String(i), heat: 0, wet: 0 } as Part]);
const dry = { heat: 0, wet: 0 }, o0: At = [0, 0];

export const PROOFS: Proof[] = [
  {
    id: 'level', sheet: '6,5', at: [-288, 96], by: 'sesi', line: 'Water finds its level.', truth: 'true', hour: 9, water: [-296, 95], fire: [-300, 82], deep: 4,
    spots: { aside: [-299, 93], gateA: [-297.5, 95], inA: [-296, 95], lipB: [-284, 98], lipC: [-286, 85], down: [-284, 103], above: [-286, 80], B: [-284, 97], C: [-286, 86], besideC: [-288, 87] },
    parts: [
      { id: 'A', kit: 'basin', stuff: 'stone', at: o0, spot: 'inA', level: 0.9, mark: 1.2, area: 9, feed: 0.1, ...dry }, { id: 'B', kit: 'basin', stuff: 'stone', at: o0, spot: 'B', level: 0.9, mark: 1.2, area: 4, ...dry }, { id: 'C', kit: 'basin', stuff: 'stone', at: o0, spot: 'C', level: 0.9, mark: 1.2, area: 4, ...dry },
      { id: 'board', kit: 'gate', stuff: 'wood', at: o0, spot: 'aside', loose: true, mass: 0.4, fits: 'gateA lipB lipC aside', ...dry }, { id: 'lipstone', kit: 'gate', stuff: 'stone', at: o0, spot: 'lipC', loose: true, mass: 0.4, fits: 'gateA lipB lipC besideC', ...dry },
      { id: 'block1', like: 'block', kit: 'weight', stuff: 'stone', at: o0, spot: 'aside', loose: true, mass: 2, fits: 'gateA lipB lipC inA aside', ...dry }, { id: 'block2', like: 'block', kit: 'weight', stuff: 'stone', at: o0, spot: 'aside', loose: true, mass: 2, fits: 'gateA lipB lipC inA aside', ...dry },
      { id: 'lower', kit: 'field', stuff: 'earth', at: o0, spot: 'down', ...dry }, { id: 'upper', kit: 'field', stuff: 'earth', at: o0, spot: 'above', ...dry },
    ],
    links: [{ from: 'A', to: 'B', how: 'pipe' }, { from: 'A', to: 'C', how: 'pipe' }, { from: 'A', to: '', how: 'flow', y: 0.9, gap: 'gateA', shut: 1.5 }, { from: 'B', to: 'lower', how: 'flow', y: 1.2, gap: 'lipB', shut: 1.5 }, { from: 'C', to: 'upper', how: 'flow', y: 0.95, gap: 'lipC', shut: 1.35 }],
    /* the wet strip (`mark`) stands as high in all three as the water did when the gate was whole, at the lip of B: they are one water, and nobody has to wait to see it */ goal: [{ part: 'lower', key: 'wet', min: 0.9, hold: 20 }, { part: 'upper', key: 'wet', min: 0.9, hold: 20 }],
    naive: [['push block1 inA earth', 'wait 60', 'push block2 inA earth', 'wait 300']],
    shown: [['carry board gateA', 'wait 120', 'push block1 lipB earth', 'end'], ['carry board gateA', 'carry lipstone besideC', 'wait 80', 'carry lipstone lipC', 'end'],
      ['freeze gateA', 'wait 20', 'freeze gateA', 'wait 20', 'freeze gateA', 'wait 20', 'freeze gateA', 'wait 20', 'freeze gateA', 'wait 20', 'freeze gateA', 'wait 15', 'freeze lipB', 'wait 5', 'freeze gateA', 'wait 15', 'freeze lipB', 'wait 5', 'freeze gateA', 'wait 15', 'freeze lipB', 'wait 5', 'freeze gateA', 'wait 15', 'freeze lipB', 'wait 5', 'freeze gateA', 'end']],
    ways: 4, min: 2, help: ['level-leaf', 'level-bucket', 'level-tavik'], after: 'level:green',
  },
  {
    id: 'bet', sheet: '6,5', at: [216, 376], by: 'guo', line: 'It cannot be moved. G.S.', truth: 'false', hour: 9, sea: true, sit: [[229, 363], [212, 414], [268, 276]], fire: [268, 276], posts: ['hole'],
    spots: { hole: [216, 376, 0, -0.85], flat: [221, 371, 0, -0.3], socket: [226, 366, 0, 0.3], heron: [212, 414], shoal: [232, 384, 0, -0.3], by: [229, 363] },
    parts: [
      { id: 'slab', kit: 'weight', stuff: 'stone', at: o0, spot: 'hole', loose: true, mass: 6, fits: 'hole flat socket shoal', ...dry }, { id: 'winch', kit: 'winch', stuff: 'wood', at: o0, spot: 'by', ...dry }, { id: 'rope', kit: 'rope', stuff: 'rope', at: o0, spot: 'by', loose: true, mass: 0.3, of: 'winch', ties: 'slab', ...dry },
      ...[1, 2, 3, 4, 5].map(i => ({ id: 'cask' + i, like: 'cask', kit: 'cask', stuff: 'wood', at: o0, spot: 'heron', loose: true, mass: 0.3, lifts: 2, ties: 'slab', ...dry }) as Part),
    ],
    links: [{ from: 'hole', to: 'flat', how: 'leg', up: true }, { from: 'flat', to: 'socket', how: 'leg', up: true }, { from: 'socket', to: 'flat', how: 'leg' }, { from: 'flat', to: 'hole', how: 'leg' }, { from: 'shoal', to: 'flat', how: 'leg' }, { from: 'slab', to: 'shoal', how: 'drift' }],
    goal: [{ part: 'slab', key: 'spot', is: 'socket', hold: 2 }],
    naive: [['tie rope slab', 'pull slab flat winch'], ['raise hole', 'wait 26'], ['push slab flat earth']],
    shown: [['wait 90', 'tie cask1 slab', 'tie cask2 slab', 'tie cask3 slab', 'tie cask4 slab', 'tie rope slab', 'wait 290', 'push slab flat hands', 'push slab socket hands', 'end'], ['wait 100', 'freeze hole', 'freeze flat', 'pull slab flat tools', 'freeze socket', 'pull slab socket tools', 'end'], ['wait 90', 'tie cask1 slab', 'tie cask2 slab', 'tie cask3 slab', 'wait 330', 'pull slab flat tools', 'pull slab socket tools', 'end']],
    ways: 4, min: 4, help: ['bet-cask', 'bet-seal', 'bet-dao'], after: 'bet:seat',
  },
  {
    id: 'honest', sheet: '6,5', at: [-495, 267], by: 'rukan', line: 'No fire burns uphill on this hill.', truth: 'false', hour: 9, windy: true, /* Pao's brazier, below the beacon */ fire: [-509.5, 283.5], water: [-470, 352], grass: ['liar-ne', 'liar-sw'], posts: ['post1', 'post2', 'post3'], lights: ['s1', 's3', 's5', 't1', 't5'], deep: 2,
    spots: {
      ...Object.fromEntries([1, 2, 3, 4, 5].flatMap(i => [['s' + i, [-487.5 - 2.83 * (i - 1), 259.5 + 2.83 * (i - 1)]], ['t' + i, [-552.2 + 2.83 * (i - 1), 324.2 - 2.83 * (i - 1)]]])) as Record<string, At>,
      trough: [-483, 255], trough2: [-556, 328], sails: [-480, 262], south1: [-498.5, 274.5, 0], south2: [-492.5, 274.5, 0], top1: [-502.7, 270.5, -Math.PI / 4], top2: [-498.5, 274.7, -Math.PI / 4], west1: [-502.5, 264.8, Math.PI / 2], west2: [-502.5, 270.8, Math.PI / 2], post1: [-502.3, 270.9], post2: [-500.6, 272.6], post3: [-498.9, 274.3],
    },
    parts: [...row('cord', 'trough', 'ball', 's', 'trough', false), { id: 'trough', kit: 'trough', stuff: 'wood', at: o0, spot: 'trough', reads: '', straw: 'liar-ne', ...dry }, ...row('kord', 'trough2', 'bold', 't', 'trough2', true), { id: 'trough2', kit: 'trough', stuff: 'wood', at: o0, spot: 'trough2', reads: '', ...dry },
      ...[1, 2].map(i => ({ id: 'sail' + i, like: 'sail', kit: 'sail', stuff: 'cloth', at: o0, spot: 'sails', loose: true, mass: 0.4, fits: 'south1 south2 top1 top2 west1 west2', ...dry }) as Part)],
    links: [1, 2, 3, 4, 5].flatMap(i => [{ from: 'cord' + i, to: 'trough', how: 'falls' as const }, { from: 'kord' + i, to: 'trough2', how: 'falls' as const }]),
    goal: [{ part: 'trough|trough2', key: 'reads', is: '12345' }],
    naive: [['light s1 hands', 'wait 60'], ['light s5 hands', 'wait 60']],
    shown: [['carry sail1 top1', 'light s1 hands', 'end'], ['raise post1', 'raise post2', 'raise post3', 'light s1 fire', 'end'], ['hang trough2', 'light t1 hands', 'end'], ['light cord1 hands', 'light cord2 hands', 'light cord3 hands', 'light cord4 hands', 'light cord5 hands', 'end']],
    ways: 3, min: 2, help: ['honest-smoke', 'honest-hen', 'honest-hanzei'], after: 'honest:stone',
  },
  {
    /* the first of its kind, so everything lies ready. The next stone of this sort takes the bowl or the water away */
    id: 'twice', sheet: '6,5', at: [286, -289], by: 'guo', line: 'Hit it for a year, or ask it twice.', truth: 'true', hour: 9, fire: [302, -292], water: [290, -285], posts: ['below'], deep: 7,
    spots: { place: [286, -289], hole1: [285.3, -289.3], hole2: [286, -289], hole3: [286.7, -288.7], under: [286, -289.2], seat1: [284.9, -289.4], seat2: [287.3, -288.4], below: [289.2, -287.6], ditch: [293, -285.5], tin: [300, -293], fence: [299, -290.5], by: [280, -292] },
    parts: [
      { id: 'boulder', kit: 'weight', stuff: 'stone', at: o0, spot: 'place', loose: true, mass: 9, fits: 'below', ...dry }, ...[1, 2, 3].map(i => ({ id: 'hole' + i, kit: 'hole', stuff: 'stone', at: o0, spot: 'hole' + i, in: 'boulder', level: 0, ...dry }) as Part),
      { id: 'half1', kit: 'weight', stuff: 'stone', at: o0, spot: 'seat1', in: 'boulder', gone: true, mass: 4.5, ...dry }, { id: 'half2', kit: 'weight', stuff: 'stone', at: o0, spot: 'seat2', in: 'boulder', gone: true, loose: true, mass: 4.5, fits: 'seat2', ...dry },
      { id: 'bowl', kit: 'bowl', stuff: 'metal', at: o0, spot: 'under', stock: 4, ...dry }, ...[1, 2, 3].map(i => ({ id: 'wedge' + i, like: 'wedge', kit: 'wedge', stuff: 'wood', at: o0, spot: 'tin', loose: true, mass: 0.1, fits: 'hole1 hole2 hole3', ...dry }) as Part),
      ...[1, 2].map(i => ({ id: 'block' + i, like: 'block', kit: 'weight', stuff: 'stone', at: o0, spot: 'fence', loose: true, mass: 2, fits: 'below', ...dry }) as Part), { id: 'winch', kit: 'winch', stuff: 'wood', at: o0, spot: 'by', ...dry }, { id: 'rope', kit: 'rope', stuff: 'rope', at: o0, spot: 'by', loose: true, mass: 0.3, of: 'winch', ties: 'boulder half2', ...dry },
    ],
    links: [{ from: 'boulder', to: 'half1', how: 'halves' }, { from: 'boulder', to: 'half2', how: 'halves' }, { from: 'half2', to: 'ditch', how: 'rolls', stop: 'below' }, { from: 'ditch', to: 'seat2', how: 'leg', up: true }],
    goal: [{ part: 'half1', key: 'spot', is: 'seat1', hold: 3 }, { part: 'half2', key: 'spot', is: 'seat2', hold: 3 }],
    naive: [['push boulder below earth', 'push boulder below earth', 'wait 60'], ['light bowl hands', 'wait 100']],
    shown: [['push block1 below earth', 'light bowl hands', 'wait 12', 'wet boulder hands', 'light bowl hands', 'wait 12', 'wet boulder hands', 'light bowl hands', 'wait 12', 'wet boulder hands', 'end'], ['carry wedge1 hole1', 'carry wedge2 hole2', 'carry wedge3 hole3', 'tie rope boulder', 'wet boulder hands', 'end'], ['wet boulder water', 'freeze hole1', 'raise below', 'end']],
    ways: 12, min: 3, help: ['twice-peg', 'twice-tea', 'twice-dao'], after: 'twice:benches',
  },
  {
    id: 'thread', sheet: '6,5', at: [4, -204], by: 'tenpa', line: 'I can carry a bridge over this in one hand.', truth: 'true', hour: 9, windy: true, fire: [-30, -178], deep: 6,
    spots: { rim: [4, -204], fireside: [2, -206], gorge: [40, -215, 0, 14], east: [103, -226], eastN: [108, -250] }, zone: { rim: 'west', fireside: 'west', gorge: 'gorge', east: 'east', eastN: 'east' },
    trips: [['west', 'east', 40, 'glide'], ['west', 'east', 55, 'climb'], ['east', 'west', 55, 'climb'], ['west', 'gorge', 20, 'climb'], ['gorge', 'west', 35, 'climb'], ['gorge', 'east', 35, 'climb'], ['east', 'gorge', 20, 'climb']],
    parts: [{ id: 'thick', kit: 'rope', stuff: 'rope', at: o0, spot: 'rim', loose: true, mass: 5, fits: 'east', ...dry }, { id: 'line', kit: 'rope', stuff: 'rope', at: o0, spot: 'rim', loose: true, mass: 0.1, fits: 'east rim', ties: 'thick bag winch', ...dry }, { id: 'bag', kit: 'bag', stuff: 'cloth', at: o0, spot: 'fireside', mass: 0.3, lifts: 1.5, fits: 'east eastN gorge', ...dry }, { id: 'bowl', kit: 'bowl', stuff: 'metal', at: o0, spot: 'fireside', stock: 3, ...dry }, { id: 'winch', kit: 'winch', stuff: 'wood', at: o0, spot: 'east', ...dry }],
    links: [], goal: [{ part: 'thick', key: 'spot', is: 'east', hold: 1 }],
    naive: [['carry thick east climb'], ['pull thick east tools'], ['carry line east climb', 'tie line winch', 'pull thick east winch']],
    shown: [['tie line thick', 'tie line bag', 'light bowl hands', 'wait 12', 'loose bag', 'wait', 'tie line winch', 'pull thick east winch', 'end'], ['tie line thick', 'carry line east glide', 'tie line winch', 'pull thick east winch', 'end'], ['tie line thick', 'carry line east climb', 'tie line winch', 'pull thick east winch', 'end']],
    ways: 4, min: 4, help: ['thread-streamer', 'thread-crane', 'thread-wick'], after: 'thread:basket',
  },
  {
    id: 'line', sheet: '6,5', at: [222, 12], by: 'qiu', line: 'My three stones stand in one line. Checked twice.', truth: 'once', hour: 9, fire: [312, 66], water: [330, 14], deep: 3,
    spots: { socket: [226.35, -10], e2: [230.75, -8.8], w2: [227.85, -9.6], store: [216, 21], herd: [210, -20] },
    parts: [{ id: 'way1', kit: 'waystone', stuff: 'stone', at: [218, 23], loose: true, free: true, mass: 4, ...dry }, { id: 'way2', kit: 'waystone', stuff: 'stone', at: [229.3, -9.2], loose: true, free: true, mass: 4, fits: 'socket', ...dry }, { id: 'way3', kit: 'waystone', stuff: 'stone', at: [234.7, -43], loose: true, free: true, mass: 4, ...dry },
      { id: 'eye', kit: 'sign', stuff: 'stone', at: [300, -300], ...dry }, ...[1, 2].map(i => ({ id: 'bowl' + i, like: 'bowl', kit: 'bowl', stuff: 'metal', at: o0, spot: 'store', loose: true, mass: 0.5, stock: 1, fits: 'e2 w2', ...dry }) as Part), { id: 'tortoise', kit: 'beast', stuff: 'beast', at: o0, spot: 'herd', mass: 6, ...dry }],
    links: [1, 2, 3].map(i => ({ from: 'way' + i, to: 'eye', how: 'sight' as const })), goal: [{ part: 'eye', key: 'off', max: 0.4, hold: 1 }, /* and somebody has looked through the notch of the first stone while they stood so */ { part: 'eye', key: 'on', is: true }],
    /* the third stone, moved until the three agree */ naive: [Array.from({ length: 7 }, () => ['wet way3 water', 'freeze way3', 'push way3 E water']).flat()],
    shown: [['wet way2 water', 'freeze way2', 'wet socket water', 'freeze socket', 'pull way2 socket tools', 'look eye', 'end'], ['push way2 W earth', 'push way2 W earth', 'push way2 W earth', 'look eye', 'end'], ['carry bowl1 e2', 'light bowl1 hands', 'wait 330', 'look eye', 'end']],
    ways: 3, min: 3, help: ['line-tortoise', 'line-traveller', 'line-ruyen'], after: 'line:true',
  },
];
