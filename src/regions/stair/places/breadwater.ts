// Breadwater, the Fourth of the twelve basins: walls, quays, terraces, stairs, the Warm Wall, the Polite Gap, the Aunts, the weirs, two locks and six mills. `build` is handed kits and gives back what an engine needs to know; it makes no mesh, and runs in the worker (index.ts).
// Everything is written in the frame of the basin (plan.ts): x to the right bank, z down the river, y the true height.
import type { BufferGeometry } from 'three';
import type { At, Door } from '../../../world/contract';
import type { Kit } from '../../../models/kit';
import { AUNTS, AXLE, B, backOf, LOCK1, basin, BED, EDGE, F4, type Frame, FRAMES, GAP, LOCK, MILLS, QUAY, RISE, ROAD, ROWS, STAIRS, THICK, UNDER, WALK, WARM, WEIR, X } from './plan';
import { freeSide, houseCols } from '../parts';
import { tiled } from './tiles';
import { homesOf } from './town';
import type { low } from './veil';
import type { Chimney, Fire } from '../../../render/smoke';
import { block, FACE, H, parapet, pave, PI, rim, slab, slope, stair, steps, TINT, wall, WET, wetstair, OLD, DRY, DAMP, drain } from './lay';
import { Ferry } from './boats';
import { wallOf } from './city';
import { bakehouse, type Dress, fleet, leftBank, onHouses, piles, type Plant, rightBank, wallLow, wallUp } from './dress';
import { CRANE, crane } from './folk';
import type { Mover } from '../../../world/movers';
import type { Locks } from './water';

/** A square peg for the windle: `up` lets water in, the other way lets it out. `lock`: the pegs of the chamber that stands in basin `n`; `bell`: the bell on the gauge post. */
export interface Peg { kind: 'basin' | 'lock' | 'bell'; n: number; at: At }
/** What the builders write down beside the kits: plain numbers, true metres. */
export interface Notes { doors: Door[]; /** places with a name and the height of the floor */ spots: Record<string, [x: number, y: number, z: number, yaw: number]>; /** lamps of what moves; those of the kits know their place themselves */ lamps: [number, number, number, number][]; pegs: Peg[]; /** trees and pots, for whoever keeps the plants */ plants: Plant[]; /** chimneys that smoke */ smoke: Chimney[]; fires: Fire[]; /** What a story can ask for: `hats`, has walked past every one of these five; `rings`, has stood in one of these three. True metres and how near. */ marks: Record<'hats' | 'rings', [x: number, y: number, z: number, near: number][]> }
export const notes = (): Notes => ({ doors: [], spots: {}, lamps: [], pegs: [], plants: [], smoke: [], fires: [], marks: { hats: [], rings: [] } });

const sides = [-1, 1] as const, name = (s: number) => (s < 0 ? 'left' : 'right') as 'left' | 'right';
/** A box given by its two ends across the river, whichever bank: metres from the edge of the quay. */
export const across = (s: -1 | 1, d0: number, d1: number, wide = 220): [number, number] => { const a = X(s, d0, wide), b = X(s, d1, wide); return a < b ? [a, b] : [b, a]; };

export type Get = (name: string) => Kit; export type Use = (id: string, f?: Frame) => Kit;
/** A kit, standing in the frame of a basin; whatever stands in long rows goes into the one called `walls`. */
export const using = (kit: Get, walls: string, own = F4): Use => (id, f = own) => { const k = tiled(kit(id), kit(walls)); k.at(f.b.x, f.b.z, f.ry, 0); return k; };
/** What one runs into and stands on, of every house of a basin. They are drawn from the lists in town.ts. */
export function solids(k: Kit, n: number) { k.at(0, 0, 0, 0); for (const h of homesOf(n)) houseCols(k, h.id, h.x, h.y, h.z, h.ry, n === 4 ? [...freeSide(h.id, 1, 'near', h.by[0]), ...freeSide(h.id, -1, 'near', h.by[1])] : []); }
/** Cloth, pots and lines on the houses of a basin, one bank at a time. */
export function hung(use: Use, n: number, name = (s: number) => 'stair.' + n + (n === 4 ? (s < 0 ? '.left' : '.right') : '')) { for (const s of sides) { const k = use(name(s)); k.at(0, 0, 0, 0); onHouses(k, homesOf(n).filter(h => FRAMES[n - 1].into(h.x, h.z)[0] * s > 0)); } }

/** Breadwater, and the near end of the Fifth over its upper wall. */
export function* build(kit: Get): Generator<void, Notes> {
  const P = notes(), by = using(kit, 'stair.4.walls'), /* the bed and the two end walls are little to draw, and seen whole or not at all: one piece each and not eight; the left bank, in squares, was twenty-six */ use: Use = (id, f) => { const k = by(id, f); if (id === 'stair.4.bed' || id === 'stair.4.low' || id === 'stair.4.up' || id === 'stair.4.left') k.g.unit = '0,0'; return k; }, spot = (id: string, x: number, y: number, z: number, yaw = 0) => { const [X0, Z0] = F4.out(x, z); P.spots[id] = [X0, y, Z0, yaw + F4.ry]; };
  P.marks.hats = AUNTS.map(([, z]) => { const [a, b] = F4.out(B.W + 5, z); return [a, B.quay, b, 8]; }); P.marks.rings = GAP.z.map(z => { const [a, b] = F4.out(-B.W - GAP.d, z); return [a, B.quay, b, 7]; });
  banks(use); yield; lower(use); yield; upper(use); gap(use('stair.4.left')); warm(use('stair.4.left'), P); yield; aunts(use('stair.4.right')); road(use('stair.4.left')); yield; use('stair.5').asOne(() => next(use, 5)); solids(use('stair.5.houses'), 5); yield; solids(use('stair.4.houses'), 4); yield; moving(kit, P); room(use('stair.4.room'), P); yield;
  const [dx, dz] = F4.out(-124.4, WARM.door), [ix, iz] = F4.out(-131, WARM.door + 1.5); P.doors.push({ label: 'Go into the bakehouse', at: [dx, dz, F4.ry - H, B.quay], to: [ix, iz, F4.ry - H, ROOM] });
  spot('quay', -112.5, B.quay, 22, PI); spot('square', -117, B.quay, 26, -H); spot('warm', -124, B.quay, 25, -H); spot('sela', -117, B.quay, 28, H); spot('gap', -121, B.quay, -34, H); spot('west', -148, B.quay, 1, H); spot('aunts', 114, B.quay, -4, -H); spot('wall', 0, B.up, -64, 0); spot('mills', -40, B.quay, 65.5, 0); spot('glass', -104, B.bed + 0.8, -34, 0); spot('lock', 44, B.quay, 63, 0); spot('fifth', -78, B.up, -66.4, PI); spot('terrace', -130, B.two, 24, H); spot('roofs', -145, B.three, 40, H); spot('mill quay', 20, B.quay, 64, 0);
  const on = (id: string): Dress => ({ k: use(id), plant: (kind, x, y, z, s = 1) => { const [a, b] = F4.out(x, z); P.plants.push([kind, a, y, b, s]); }, smoke: (x, y, z) => { const [a, b] = F4.out(x, z); P.smoke.push({ x: a, y, z: b, big: true }); } }); leftBank(on('stair.4.left')); yield; rightBank(on('stair.4.right')); wallLow(on('stair.4.low')); wallUp(on('stair.4.up')); piles(use('stair.4.bed')); yield; hung(use, 4); yield; hung(use, 5); yield; trees(use('stair.4.trees'), P.plants);
  const peg = (kind: Peg['kind'], n: number, x: number, z: number, y: number) => { const [a, b] = F4.out(x, z); P.pegs.push({ kind, n, at: [a, b, 0, y] }); }; peg('basin', 4, -22, 65.2, B.quay); peg('lock', 4, L0 - 1.4, 60.4, B.quay); peg('lock', 5, L0 - 1.4, -67.6, B.up); peg('bell', 4, -111, 20, B.quay); return P;
}
/** The near end of the Third, under the lower wall, and the wall it ends in. */
export function* third(kit: Get): Generator<void, Notes> { const P = notes(), use = using(kit, 'stair.3.walls'); use('stair.3').asOne(() => next(use, 3)); yield; solids(use('stair.3.houses'), 3); yield; hung(use, 3); wallOf(kit('city.3'), 3); return P; }
/** Stems of trees one runs into: the plants themselves are drawn from a list. How thick and how high at size 1, as in render/flora.ts, which the worker does not have. */
const STEM: Record<string, [r: number, h: number]> = { broad: [0.42, 5], pine: [0.4, 7], blossom: [0.36, 4] };
export function trees(k: Kit, all: Plant[]) { k.at(0, 0, 0, 0); for (const [kind, x, y, z, s] of all) { const q = STEM[kind]; if (q && s > 0.5) k.colCyl(q[0] * s, q[1] * s + 1, x, y - 1, z, { tag: 'tree' }); } }

/** Both banks: the ground, the walls that hold it, paving, parapets and the stairs from terrace to terrace. */
function banks(use: Use) {
  for (const s of sides) {
    const k = use('stair.4.' + name(s)), face = s < 0 ? 'e' : 'w', E = EDGE[name(s)], far = Math.max(...E.map(e => e.back)), stairs = STAIRS.filter(q => q[0] === s), ground = across(s, 0, far); block(k, ...ground, -B.L, B.L, 88, B.quay);
    wall(k, face, X(s, 0), -B.L, B.L, B.bed, B.quay, B.water, { rung: s < 0 ? [-8, 30] : [-50, 30] }); if (s < 0) rim(k, face, X(s, 0), -B.L, B.L, B.quay); else { for (let z = -40; z <= 16; z += 8) k.part('auntsrim', X(s, 0), B.quay + 0.02, z, FACE[face]); rim(k, face, X(s, 0), -B.L, -44, B.quay); rim(k, face, X(s, 0), 20, B.L, B.quay); }
    pave(k, ...across(s, 0.9, 2.0), -B.L, B.L, B.quay, DAMP); pave(k, ...across(s, 2.0, 4.6), -B.L, B.L, B.quay); drain(k, X(s, 4.42), -B.L + (s < 0 ? 14 : 1), B.L - 1, B.quay, X(s, 0.8), z => (s < 0 && z > ROAD.z0 - 0.5 && z < ROAD.z1 + 0.5) || (s < 0 && z > 10 && z < 43)); // the street along the water: damp stones at its edge, a gutter before the houses
    for (const r of ROWS) if (r.side === s && r.y === B.quay) for (const [z] of r.at) for (const [d, w, o] of [[4.1, 1.3, 0], [3.5, 1.0, 0.12], [2.95, 0.8, -0.08]]) k.g.box(0.52, 0.03, w, [0xcfc8b6, 0xc8c1ae][Math.round(d) % 2], X(s, d), B.quay - 0.012, z + o); // worn pale before every door
    for (const e of E) {
      const [a, b] = across(s, e.two, e.back), [c, d] = across(s, e.three, e.back), top2 = s < 0 && e.z0 > 0, holes = (y: number) => stairs.filter(q => q[4] === y && q[1] > e.z0 && q[1] < e.z1).map(q => [q[1] - 1.2, q[1] + 1.2] as [number, number]);
      block(k, a, b, e.z0, e.z1, B.quay, B.two); block(k, c, d, e.z0, e.z1, B.two, B.three);
      pave(k, ...across(s, 4.6, e.two), e.z0, e.z1, B.quay); pave(k, ...across(s, e.two, e.three), e.z0, e.z1, B.two); pave(k, ...across(s, e.three, e.three + WALK + 0.4), e.z0, e.z1, B.three); k.g.box(e.back - e.three - WALK, 0.3, e.z1 - e.z0, 0x9a9583, X(s, (e.back + e.three + WALK) / 2), B.three - 0.33, (e.z0 + e.z1) / 2);
      if (top2) { wall(k, face, X(s, e.two), e.z0, WARM.piers[0], B.quay, B.two, B.water, { tall: true }); } else wall(k, face, X(s, e.two), e.z0, e.z1, B.quay, B.two, B.water, { tall: true }); wall(k, face, X(s, e.three), e.z0, e.z1, B.two, B.three, B.water, { tall: true });
      parapet(k, face, X(s, e.two), e.z0, e.z1, B.two, holes(B.quay)); parapet(k, face, X(s, e.three), e.z0, e.z1, B.three, holes(B.two));
      if (e.z1 === B.L) for (const [y0, y1, d0] of [[B.quay, B.two, e.two], [B.two, B.three, e.three]] as const) wall(k, 's', B.L, ...across(s, d0, e.back), y0, y1, B.water, { tall: true });
      if (s > 0) { wall(k, 'e', X(s, e.back), e.z0, e.z1, B.low - 3, B.three, 101); parapet(k, 'e', X(s, e.back), e.z0, e.z1, B.three); } else wall(k, 'w', X(s, e.back), e.z0, e.z1, B.quay, B.three, 90);
    }
    // the last stretch of each step along the water: where a terrace juts out beside a deeper one
    for (let i = 1; i < E.length; i++) { const p = E[i - 1], q = E[i]; if (p.z1 !== q.z0) continue; for (const [y0, y1, a, b] of [[B.quay, B.two, p.two, q.two], [B.two, B.three, p.three, q.three]] as const) if (a !== b) wall(k, a > b ? 'n' : 's', p.z1, ...across(s, Math.min(a, b), Math.max(a, b)), y0, y1, B.water, { tall: true }); if (p.two !== q.two) parapet(k, p.two > q.two ? 'n' : 's', p.z1, ...across(s, Math.min(p.two, q.two), Math.max(p.two, q.two)), B.two); }
    for (const [, z, foot, to, y] of stairs) { const up = s < 0 ? 'w' : 'e', end = foot + 7.8; stair(k, up, X(s, foot), z, y); if (to - end > 0.1) slab(k, ...across(s, end - 0.05, to + 0.05), z - 1.2, z + 1.2, y + RISE, 'x'); }
    // where the terraces of this basin meet the wall of the next: up on to it, and down again
    const e = E[0]; steps(k, 'n', X(s, e.two + 1.8), -B.L + 2.6, B.two, 2.4, B.up - B.two);
    // stairs that go down into the water, along the wall, so that whoever swims comes out at any mark
    for (const z of s < 0 ? [6, 44] : [28]) { const x = X(s, -1.35); wetstair(k, 'n', x, z + 6, B.quay - 4); wetstair(k, 'n', x, z + 12, B.quay - 8, 4, 2.4, WET); k.g.box(2.3, 4, 6, 0x6a6f6c, x, B.quay - 8, z + 3); block(k, x - 1.2, x + 1.2, z - 1.6, z, 98, B.quay); wall(k, 'n', z - 1.6, x - 1.2, x + 1.2, B.bed, B.quay, B.water); wall(k, face, X(s, -2.55), z - 1.6, z, B.bed, B.quay, B.water); pave(k, x - 1.2, x + 1.2, z - 1.6, z, B.quay); }
  }
  // the bed
  const k = use('stair.4.bed'); block(k, -B.W, LOCK.x0 - LOCK.side, -B.L, B.L, 88, B.bed); block(k, LOCK.x1 + LOCK.side, B.W, -B.L, B.L, 88, B.bed); block(k, LOCK.x0 - LOCK.side, LOCK.x1 + LOCK.side, -B.L, 34, 88, B.bed); k.g.box(2 * B.W, 0.4, 2 * B.L - 24, 0x5d5f52, 0, B.bed - 0.4, -12); k.g.box(LOCK.x0 + B.W - 2, 0.4, 24, 0x5d5f52, (LOCK.x0 - LOCK.side - B.W) / 2, B.bed - 0.4, 48); k.g.box(B.W - LOCK.x1 - 2, 0.4, 24, 0x5d5f52, (LOCK.x1 + LOCK.side + B.W) / 2, B.bed - 0.4, 48);
}

/** A wall across the river with its weir and the chamber of its lock, which stands in the basin above. z: its face down the river, y: its top. */
export function dam(k: Kit, z: number, y: number, x0: number, x1: number, weir: { x0: number; bays: number }, below: { water: number; bed: number; wide: number; quay: number }, above: { water: number; bed: number; wide: number }, rung: number[], edge: { from: number; to: number; gaps: [number, number][] }, L = LOCK) {
  const wx1 = weir.x0 + weir.bays * 8, sill = y - 2.3, up = z - THICK, end = up - L.len, /** the lock stands to the left of the weir, or to the right of it */ first = L.x0 < weir.x0, dry = first ? [L.x0, L.x1, weir.x0, wx1] : [weir.x0, wx1, L.x0, L.x1], floor = below.water - 2.4, half = below.wide / 2, top = (a: number, b: number) => { block(k, a, b, up, z, below.bed - 6, y); pave(k, a, b, up, z, y); };
  top(x0, dry[0]); top(dry[1], dry[2]); top(dry[3], x1); block(k, weir.x0, wx1, up, z, below.bed - 6, sill - 0.05); block(k, weir.x0, wx1, up, z, y - 0.26, y); for (let i = 0; i < weir.bays; i++) k.part('weirbay', weir.x0 + 4 + i * 8, sill, z - 4, 0, 1, DRY);
  // the face down the river, and the one the basin above leans on
  const down = (a: number, b: number, t: number, f = below.bed) => { if (b - a > 0.5) wall(k, 's', z, a, b, f, t, below.water, { rung }); }; down(-half, dry[0], y, below.bed - (first ? 2 : 0)); down(weir.x0, wx1, sill - 0.25); down(dry[1], dry[2], y, below.bed - 2); down(dry[3], half, y, below.bed - (first ? 0 : 2)); down(x0, -half, y, below.quay); down(half, x1, y, below.quay);
  const back = (a: number, b: number, t: number) => { if (b - a > 0.5) wall(k, 'n', up, a, b, above.bed, t, above.water, { rung }); }; const beside = (i: number) => (dry[i] === L.x0 ? -L.side : dry[i] === L.x1 ? L.side : 0); back(-above.wide / 2, dry[0] + beside(0), y); back(weir.x0, wx1, sill - 0.25); back(dry[1] + beside(1), dry[2] + beside(2), y); back(dry[3] + beside(3), above.wide / 2, y);
  parapet(k, 's', z, edge.from, L.x0 - 0.4, y, edge.gaps.filter(g => g[0] < L.x0)); parapet(k, 's', z, L.x1 + 0.4, edge.to, y, edge.gaps.filter(g => g[0] > L.x1));
  // the chamber: two long walls, a floor as deep as the water below, a sill under each gate
  for (const s of [-1, 1]) { const a = s < 0 ? L.x0 - L.side : L.x1, b = a + L.side; block(k, a, b, end - 1.6, up, below.bed - 6, y); pave(k, a, b, end - 1.6, up, y); const inn = s < 0 ? L.x0 : L.x1, out = s < 0 ? a : b; wall(k, s < 0 ? 'e' : 'w', inn, end - 1.6, z, floor, y, below.water + 3, { rung: [end + 6] }); wall(k, s < 0 ? 'w' : 'e', out, end - 1.6, up, above.bed, y, above.water, { rung: [end + 9] }); wall(k, 'n', end - 1.6, a, b, above.bed, y, above.water); }
  block(k, L.x0, L.x1, end - 1.6, z, below.bed - 6, floor); block(k, L.x0, L.x1, end - 1.6, end + 0.6, floor, above.bed); wall(k, 's', end + 0.6, L.x0, L.x1, floor, above.bed, above.water - 9); k.g.box(L.x1 - L.x0, 0.3, z - end, 0x4f5450, (L.x0 + L.x1) / 2, floor - 0.32, (z + end) / 2); k.g.box(L.x1 - L.x0, 0.3, 2.2, 0x5d5f52, (L.x0 + L.x1) / 2, above.bed - 0.3, end - 0.5);
}
function lower(use: Use) {
  const k = use('stair.4.low'), t = basin(3), low = { water: t.level, bed: t.level - BED, wide: t.wide, quay: B.low }, half = t.wide / 2;
  dam(k, B.L + THICK, B.quay, X(-1, 48.5), X(1, 45.5), WEIR.low, low, { water: B.water, bed: B.bed, wide: 2 * B.W }, [-90, 40, 100], { from: -half - 30.4, to: half + 30.4, gaps: [[-half - 3.3, -half + 0.1]] });
  // the Long Stair comes up here from the left quay of the Third
  wetstair(k, 'n', -half - 1.6, 80, B.low, 4, 3.2); wetstair(k, 'n', -half - 1.6, 74, B.low + 4, 4, 3.2); block(k, -half - 3.2, -half, 68, 74, B.low, B.low + 4); k.g.box(3.1, 4, 6, 0x97948a, -half - 1.6, B.low, 71); wall(k, 'e', -half, 68, 74, B.low, B.low + 4, 90);
  for (const x of MILLS) { for (const s of [-1, 1]) { k.g.box(0.7, 1.2, 4.2, 0x8a8778, x + s * 1.5, AXLE.y - 1.2, 70.1); k.g.box(0.5, 0.7, 4, 0x65503f, x + s * 1.5, AXLE.y - 0.1, 70); } k.g.box(2.6, 0.5, 2.4, 0x8a8778, x, 105, 68.8); k.col(1.5, 5.4, 5.4, x, AXLE.y - 2.7, AXLE.z, { surf: 'wood' }); } // what the axles lie on, and the lip of each spout
  k.part('sluice', -22, B.quay, 66.2, 0); k.part('sluice', L0 - 1.4, B.quay, 61.4, 0); k.part('gauge', -21, B.water, B.L - 0.3, PI);
}
const L0 = LOCK.x0;
/** The gate at the Fifth, one on each quay, and both shut until the Hour Bell rings again: two leaves as high as a floor, a beam across them, a small roof. Over it one sees the cloths of the dyers. */
export const SHUT = { z: -69.3, a: 70.4, b: 85.8, h: 4.4 };
/** Small things that move are a call each, and one more for their shadow. From further off than `shade` they throw none, and from further than `gone` they are not drawn. */
export class Faint {
  private of: { m: Pick<Mover, 'x' | 'z' | 'mesh'> & { y?: number }; r: number; top: number; near: number; dark: { castShadow: boolean }[] }[];
  constructor(all: (Pick<Mover, 'x' | 'z' | 'mesh'> & { y?: number })[], private shade = 70, private gone = 230, /** for a fleet, which is as wide as its basin: near is whoever stands in this one */ private basin?: Frame, /** whether a thing is hidden behind a lock wall (veil.ts) */ private veil?: typeof low) { this.of = all.map(m => { const dark: { castShadow: boolean }[] = []; let r = 0, top = 0; m.mesh?.traverse(o => { if (o.castShadow) dark.push(o); const g = veil && (o as { geometry?: BufferGeometry }).geometry; if (!g) return; if (!g.boundingBox) g.computeBoundingBox(); const { min: a, max: b } = g.boundingBox!; top = Math.max(top, b.y); r = Math.max(r, Math.hypot(basin ? 0 : Math.max(-a.x, b.x), Math.max(-a.z, b.z))); }); return { m, r, top, near: 0, dark }; }); }
  look(eye: { x: number; y?: number; z: number }) { const f = this.basin, at = f?.into(eye.x, eye.z), out = f && at ? Math.max(Math.abs(at[0]) - f.b.wide / 2 - 20, Math.abs(at[1]) - f.b.len / 2 - 6) : 0; for (const q of this.of) { const d = f ? (out < 0 ? 0 : this.shade + out) : Math.hypot(eye.x - q.m.x, eye.z - q.m.z), n = this.veil?.(eye, q.m.x, q.m.z, q.r, (q.m.y ?? 0) + q.top) ? 2 : d < this.shade ? 0 : d < this.gone ? 1 : 2; if (n === 2 && q.m.mesh) q.m.mesh.visible = false; if (n === q.near) continue; q.near = n; if (q.m.mesh) q.m.mesh.visible = n < 2; for (const o of q.dark) o.castShadow = n < 1; } }
}
/** The gate on the left, to which the Long Stair leads: two wings that turn on its posts, and a beam before them. Whoever tells the story says how far it is open (`Running.five`). */
export const FIVE = { x: -(SHUT.a + SHUT.b) / 2, half: (SHUT.b - SHUT.a) / 2 - 1.2 };
function wing(k: Kit, e: -1 | 1) { const g = k.g, n = 9, d = FIVE.half / n, h = SHUT.h; for (let i = 0; i < n; i++) g.box(d - 0.05, h - 0.25 - (i % 3) * 0.05, 0.16, [0x5f4a3a, 0x6b5442, 0x574436][(i * 2 + (e > 0 ? 1 : 0)) % 3], e * (i + 0.5) * d, 0.1, 0); for (const v of [0.7, 2.1, 3.5]) g.box(FIVE.half - 0.1, 0.26, 0.12, 0x4a382c, (e * FIVE.half) / 2, v, 0.14); g.box(0.3, 0.7, 0.34, 0x4a4644, e * (FIVE.half - 1.1), 1.5, 0.28); }
/* what the Watch has chalked on it, and what somebody has added */ const beam = (k: Kit) => { k.g.box(3.4, 0.34, 0.3, 0x8a6a49, 0, -0.17, 0); for (const [x, y, w] of [[-1.35, 0.07, 0.36], [-0.92, 0.07, 0.62], [-0.22, 0.07, 0.5], [0.36, 0.07, 0.7], [-1.35, -0.03, 0.55], [-0.72, -0.03, 0.42]]) k.g.box(w, 0.045, 0.01, 0xe9e2d0, x + w / 2, y - 0.02, 0.152); for (let i = 0; i < 5; i++) k.g.box(0.2, 0.035, 0.01, 0xf3d9a4, 0.1 + i * 0.27, -0.09 - (i % 2) * 0.02, 0.152); };
function shut(k: Kit, s: -1 | 1) {
  const g = k.g, y = B.up, { z, a, b, h } = SHUT, m = (a + b) / 2, w = b - a; for (const x of [a + 0.6, b - 0.6]) { k.solid(1.2, h + 0.9, 1.2, 0xa9a493, s * x, y, z, { surf: 'stone', climb: false }); g.box(1.5, 0.3, 1.5, 0xb9b4a2, s * x, y + h + 0.9, z); }
  if (s > 0) { for (const e of [-1, 1] as const) { g.push(s * m - e * FIVE.half, y, z, 0); wing(k, e); g.pop(); } g.push(s * m, y + 1.87, z + 0.34); beam(k); g.pop(); }
  g.box(w + 0.8, 0.4, 0.5, WOOD5, s * m, y + h + 0.3, z); for (const f of [-1, 1]) g.quad([s * m - (w / 2 + 0.9) * f, y + h + 0.9, z + 1.3 * f], [s * m + (w / 2 + 0.9) * f, y + h + 0.9, z + 1.3 * f], [s * m + (w / 2 + 0.9) * f, y + h + 1.9, z], [s * m - (w / 2 + 0.9) * f, y + h + 1.9, z], 0x4b4744); if (s > 0) k.col(w, h + 1.7, 0.4, s * m, y, z, { surf: 'wood', climb: false }); else k.col(w, 1.6, 0.6, s * m, y + h + 0.1, z, { surf: 'wood', climb: false });
}
const WOOD5 = 0x65503f;
function upper(use: Use) {
  const k = use('stair.4.up'), f = basin(5); dam(k, -B.L, B.up, X(-1, 56), X(1, 45.5), WEIR.up, { water: B.water, bed: B.bed, wide: 2 * B.W, quay: B.quay }, { water: f.level, bed: f.level - BED, wide: f.wide }, [-60, 30, 80, 100], { from: -B.W - 40.5, to: B.W + 30.4, gaps: [[-B.W - 3.4, -B.W], [-B.W - 29, -B.W - 26.6], [B.W + 16.5, B.W + 18.9]] });
  // the Long Stair: seven metres up along the edge of the water
  wetstair(k, 'n', -B.W - 1.7, -48, B.quay, 3.5, 3.2); wetstair(k, 'n', -B.W - 1.7, -54, B.quay + 3.5, 3.5, 3.2); block(k, -B.W - 3.3, -B.W - 0.1, -60, -54, B.quay, B.quay + 3.5); k.g.box(3.1, 3.5, 6, 0x97948a, -B.W - 1.7, B.quay, -57); wall(k, 'e', -B.W - 0.1, -60, -54, B.quay, B.quay + 3.5, B.water, { tall: true }); wall(k, 'w', -B.W - 3.3, -60, -54, B.quay, B.quay + 3.5, B.water, { tall: true });
  k.part('gauge', -B.W + 0.3, B.water, -45, H); k.part('sluice', L0 - 1.4, B.up, -66.6, 0); for (const s of sides) shut(k, s);
}
/** The Polite Gap: the largest open floor of the basin. Three rings in the paving say where the walls were. Under the water beside it lie three floors on a bank of mud that is dry at fish. */
function gap(k: Kit) {
  const x = -B.W - GAP.d, g = k.g; for (const z of GAP.z) { const n = 22; for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * PI * 2, q = (i * 7) % 5; if (q === 4 && i % 3) continue; g.push(x + Math.cos(a) * GAP.r, B.quay, z + Math.sin(a) * GAP.r, -a + H); g.box(1.42, 0.1 + 0.05 * (q % 3), 0.5, [0x3a3532, 0x46403a, 0x2e2a28][q % 3], 0, -0.02, 0); g.pop(); } /* burnt black, and swept clean since */ g.cyl(GAP.r - 0.5, GAP.r - 0.5, 0.03, 30, 0x6b655b, x, B.quay - 0.012, z); for (let i = 0; i < 9; i++) { const a = i * 0.7 + z, d = GAP.r - 0.9 - 0.5 * ((i * 5) % 3); g.cyl(0.9 + 0.3 * (i % 3), 0.7, 0.02, 9, 0x4d4741, x + Math.cos(a) * d, B.quay - 0.004 + i * 0.0006, z + Math.sin(a) * d); } }
  // the bank under the water: mud, beams, three round floors
  const y = B.bed + 0.62, bx = -B.W - GAP.bed; g.box(13, 0.8, 47, 0x5b5648, bx, B.bed - 0.2, -34.5); block(k, bx - 6.5, bx + 6.5, -58, -11, B.bed - 1, B.bed + 0.6); slope(k, 'w', bx + 8, -34.5, B.bed, 47, 3, 0.6); g.push(bx + 8, B.bed, -34.5, -H); g.beam([0, -0.08, 1.5], [0, 0.52, -1.5], 47, 0x5b5648, 0.16); g.pop();
  let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, coal = [0x1d1a19, 0x26211e, 0x161414, 0x2f2823], glass = [0x8f6a24, 0xb58a34, 0x6d4f1e, 0xcfa654, 0x4d5a2a];
  for (const z of GAP.z) { g.cyl(5.1, 5.25, 0.18, 26, 0x4a463e, bx, y - 0.03, z); g.cyl(4.6, 4.6, 0.03, 26, 0x5d574c, bx, y + 0.15, z); // the round floor: a kerb of blocks, some of them gone
    for (let i = 0; i < 20; i++) if ((i * 7 + Math.round(z)) % 6) { const a = (i / 20) * PI * 2; g.push(bx + Math.cos(a) * 4.9, y + 0.1, z + Math.sin(a) * 4.9, -a + H); g.box(1.4, 0.22 + 0.12 * r(), 0.5, [0x6b655a, 0x767064, 0x565148][i % 3], 0, 0, 0); g.pop(); }
    for (let i = 0; i < 9; i++) { const a = i * 0.72 + r() * 0.3, L = 2.4 + r() * 2.2, c = Math.cos(a), s = Math.sin(a), d = 0.7 + r() * 2.2, w = 0.2 + r() * 0.1; /* the beams fell inward like the spokes of a wheel */ g.beam([bx + c * d, y + 0.3 + r() * 0.2, z + s * d], [bx + c * (d + L), y + 0.24 + (i % 3 ? 0 : 0.75), z + s * (d + L)], w, coal[i % 4], w * 1.2); } }
  // between them the grain has run together like glass: low tongues, one over the other, and a small lamp in it
  for (const z of [-42.8, -26.2]) for (let i = 0; i < 17; i++) { const a = r() * PI * 2, d = Math.sqrt(r()) * 3.6, R = 0.5 + r() * 1.05; g.blob(R, glass[(i * 3 + 1) % 5], bx + Math.cos(a) * d * 1.25, y - 0.06, z + Math.sin(a) * d * 0.8, 0.16 + r() * 0.14, 0.12, 1); }
  { const [lx, lz] = [bx + 1.1, -38.9]; for (let i = 0; i < 6; i++) g.blob(0.35 + r() * 0.3, glass[i % 5], lx + (r() - 0.5) * 0.9, y, lz + (r() - 0.5) * 0.9, 0.5, 0.12, 1); g.cyl(0.12, 0.15, 0.1, 6, 0x4a4238, lx, y + 0.24, lz); g.cyl(0.09, 0.09, 0.2, 6, 0xb9b08c, lx, y + 0.34, lz); g.cyl(0.03, 0.15, 0.1, 6, 0x4a4238, lx, y + 0.54, lz); }
}
/** The Warm Wall: eleven ovens in a row against the terrace, and among them the door of the bakehouse, which stands above. */
function warm(k: Kit, P: Notes) {
  const x = -B.W - WARM.d + 1.6, y = B.quay; WARM.ovens.forEach((z, i) => { k.part(i % 3 === 1 ? 'warmB' : 'warmA', x, y, z, H, 1, TINT); if (i % 3 !== 1) { const [a, b] = F4.out(x + 0.66, z); P.fires.push({ x: a, y: y + 0.99, z: b, s: 1 }); } }); for (const z of WARM.piers) k.part('warmend', x + 0.2, y, z, H, 1, TINT);
  k.col(3, B.two - y, WARM.door - 1.1 - 10.8, -B.W - WARM.d + 1.4, y, (10.8 + WARM.door - 1.1) / 2, { surf: 'stone' }); k.col(3, B.two - y, 59.9 - WARM.door - 1.1, -B.W - WARM.d + 1.4, y, (59.9 + WARM.door + 1.1) / 2, { surf: 'stone' });
  // the way in: a deep doorway between two ovens
  k.g.box(0.5, B.two - y, 2.9, 0xd8cfb9, x - 1.2, y, WARM.door); k.part('door', x - 0.9, y, WARM.door, H, [1.12, 1.12, 1], [0x88603a]); k.g.box(1.8, 0.5, 2.9, 0x65503f, x - 0.1, y + 3.1, WARM.door); k.col(0.6, B.two - y, 2.4, x - 1.2, y, WARM.door, { surf: 'stone' });
  // the bakehouse on the terrace above
  bakery(k);
}
/** 12 x 8 on the terrace above the ovens: their smoke goes up through it. */
function bakery(k: Kit) { const x = X(-1, 21.5 + 4), z = WARM.door, y = B.two; k.g.push(x, y, z, H); k.g.box(12, 3.4, 8, 0xd8cfb9, 0, 0, 0); k.g.box(12.4, 0.5, 8.4, 0x8a8778, 0, 0, 0); for (const i of [-4, -1.3, 1.3, 4]) k.g.box(0.9, 3.6, 0.8, 0x9c7e6a, i, 4.6, -1.6); k.g.pop(); const p = x; k.col(8, 3.4, 12, p, y, z, { surf: 'stone' }); k.at(...F4.out(x, z), F4.ry + H, y); k.roof(13.6, 9.8, 2.8, 0x6c665b, 3.4, 0.5, 0.35); k.at(F4.b.x, F4.b.z, F4.ry, 0); }
/** The five Aunts on their quay. */
function aunts(k: Kit) { for (const [d, z, t] of AUNTS) { k.part('granary', X(1, d), B.quay, z, -H + t, 1, TINT); k.colCyl(5.0, 8.4, X(1, d), B.quay, z, { surf: 'stone' }); k.colCyl(5.0, 9, X(1, d), B.quay + 8.4, z, { surf: 'stone' }); k.colCyl(4.8, 7, X(1, d), B.quay + 17.4, z, { surf: 'stone' }); k.colCyl(2.6, 2.2, X(1, d), B.quay + 24.4, z, { surf: 'stone' }); } }
/** The street to the west, at the height of the quay, between two walls, with a slab over it at each terrace. */
function road(k: Kit) {
  const E = EDGE.left, x1 = X(-1, 4.6), cut = X(-1, 56); pave(k, X(-1, 48.5), x1, ROAD.z0, ROAD.z1, B.quay); k.g.box(8, 0.3, 5.2, 0x9a9583, cut + 3.6, B.quay - 0.32, 1);
  for (const [z, face, e] of [[ROAD.z0, 's', E[1]], [ROAD.z1, 'n', E[2]]] as const) { wall(k, face, z, ...across(-1, e.two, e.back), B.quay, B.two, 90, { tall: true }); wall(k, face, z, ...across(-1, e.three, e.back), B.two, B.three, 90, { tall: true }); const w = across(-1, e.two + WALK, e.three), t = across(-1, e.three + WALK, e.back); parapet(k, face, z, ...w, B.two); parapet(k, face, z, ...t, B.three); }
  slab(k, ...across(-1, 18.3, 18.3 + WALK), ROAD.z0, ROAD.z1, B.two, 'z'); slab(k, ...across(-1, 32.9, 32.9 + WALK), ROAD.z0, ROAD.z1, B.three, 'z');
  // the west gate
  for (const s of [-1, 1]) k.g.box(1.6, 4.2, 0.9, 0xa9a493, ROAD.gate, B.quay, 1 + s * 2.1); k.g.box(2.2, 0.7, 6.2, 0x65503f, ROAD.gate, B.quay + 4.1, 1); for (const s of [-1, 1]) k.col(1.6, 4.2, 0.9, ROAD.gate, B.quay, 1 + s * 2.1, { surf: 'stone' });
  /* it is shut: the road to the kiln is not made yet (ends.ts) */ for (let i = 0; i < 6; i++) k.g.box(0.14, 3.98 - (i % 3) * 0.05, 0.51, [0x5f4a3a, 0x6b5442, 0x574436][(i * 2) % 3], ROAD.gate, B.quay + 0.08, -0.4 + i * 0.555); for (const v of [0.7, 3.1]) k.g.box(0.12, 0.26, 3.3, 0x4a382c, ROAD.gate + 0.13, B.quay + v, 1); k.g.box(0.3, 0.3, 2.6, 0x8a6a49, ROAD.gate + 0.3, B.quay + 1.7, 1); /* the board, hung over the beam */ k.g.box(0.06, 0.66, 1.2, 0xb99a6a, ROAD.gate + 0.48, B.quay + 1.42, 1); for (const [w, y] of [[0.9, 1.74], [0.76, 1.6], [0.5, 1.46]]) k.g.box(0.02, 0.035, w, 0x3a2f2a, ROAD.gate + 0.515, B.quay + y + 0.14, 1); k.col(0.4, 4.6, 3.4, ROAD.gate, B.quay, 1, { surf: 'wood', climb: false });
}
/** Why nobody gets up into the Fifth: water from the dye vats runs down its walls and has polished them, and along the top a cornice of rounded slabs hangs out over whoever stands below. */
function slick(k: Kit, s: -1 | 1, w: number, q: number, z0: number, z1: number, back: number) {
  const g = k.g, C = [0xc3bdab, 0xcbc6b5, 0xbab4a2], WETS = [0x5f6a6c, 0x6b7577, 0x566163], n = Math.max(1, Math.round((z1 - z0) / 3.2)), d = (z1 - z0) / n;
  for (const [at, y] of [[0, q], [15.9, q + RISE], [30.5, q + 2 * RISE]] as const) for (let i = 0; i < n; i++) { const z = z0 + (i + 0.5) * d; if (at || i % 2) { g.box(1.5, 0.42, d - 0.06, C[(i + (at ? 1 : 0)) % 3], X(s, at - 0.4, w), y - 0.44, z); if (at) g.box(1.0, 0.3, d - 0.06, C[(i + 2) % 3], X(s, at - 0.2, w), y - 0.74, z); } }
  for (const [at, y] of [[15.9, q], [30.5, q + RISE]] as const) { const [a, b] = across(s, at, back, w), m = Math.round((b - a) / 3), e = (b - a) / m; for (let i = 0; i < m; i++) { const x = a + (i + 0.5) * e, h = 2.4 + ((i * 7) % 5) * 0.55; g.box(e - 0.06, 0.42, 1.5, C[i % 3], x, y + RISE - 0.44, z1 + 0.4); g.box(e - 0.06, 0.3, 1.0, C[(i + 2) % 3], x, y + RISE - 0.74, z1 + 0.2); g.box(0.5 + ((i * 5) % 4) * 0.32, h, 0.05, WETS[i % 3], x + ((i * 3) % 3 - 1) * 0.5, y + RISE - 0.74 - h, z1 + 0.1); } }
}
/** One bank of a neighbour: its quay and two terraces, from z0 to z1. */
export function shore(k: Kit, s: -1 | 1, w: number, level: number, z0: number, z1: number, back: number, o: { /** no quay wall and no ground under the quay: somebody else sees to it */ open?: boolean; /** where stairs come up on to the first terrace */ gaps?: [number, number][]; /** nobody climbs here: the stone is wet and smooth, and under the edge a cornice hangs over */ slick?: boolean } = {}) {
  const q = level + QUAY - 0.03, bed = level - BED, face = s < 0 ? 'e' : 'w', W2 = 15.9, W3 = 30.5, L = z1 - z0, m = (z0 + z1) / 2; const hold = { climb: !o.slick }; if (o.slick) slick(k, s, w, q, z0, z1, back); if (!o.open) { block(k, ...across(s, 0, back, w), z0, z1, bed - 8, q, hold); wall(k, face, X(s, 0, w), z0, z1, bed, q, level); } rim(k, face, X(s, 0, w), z0, z1, q); pave(k, ...across(s, 0.9, 4.6, w), z0, z1, q, DRY, 'flags'); k.g.box(W2 - 4.6, 0.3, L, 0x9a9583, X(s, (W2 + 4.6) / 2, w), q - 0.33, m);
  block(k, ...across(s, W2, back, w), z0, z1, q, q + RISE, hold); block(k, ...across(s, W3, back, w), z0, z1, q + RISE, q + 2 * RISE, hold); wall(k, face, X(s, W2, w), z0, z1, q, q + RISE, 0, { tall: true }); wall(k, face, X(s, W3, w), z0, z1, q + RISE, q + 2 * RISE, 0, { tall: true }); k.g.box(W3 - W2, 0.3, L, 0xa19c8b, X(s, (W2 + W3) / 2, w), q + RISE - 0.3, m); k.g.box(back - W3, 0.3, L, 0xa19c8b, X(s, (back + W3) / 2, w), q + 2 * RISE - 0.3, m);
  parapet(k, face, X(s, W2, w), z0, z1, q + RISE, o.gaps); parapet(k, face, X(s, W3, w), z0, z1, q + 2 * RISE);
}
/** The Fifth dyes. Its cloths hang from tall frames along both quays, as long as a house is high: indigo, madder, saffron. From the Bench they are the first strong colour in the city. */
function dyers(k: Kit) {
  const f = FRAMES[4], w = f.b.wide / 2, y = f.b.level + QUAY - 0.03, C = [0x2f5f96, 0xc4452f, 0xe3a32e, 0x2f5f96, 0x8a3f6e, 0xe3a32e, 0xc4452f]; k.at(f.b.x, f.b.z, f.ry, 0);
  for (const s of [-1, 1]) for (let i = 0; i < (s < 0 ? 5 : 7); i++) { const x = s * (w + 3.8), z = (s < 0 ? 28 : 31) - i * 5.2, h = 9.5 + ((i * 3) % 4) * 0.8, c = C[(i + (s < 0 ? 2 : 0)) % 7]; k.g.box(0.2, h + 0.6, 0.2, 0x65503f, x, y, z - 2.5); if (!i) k.g.box(0.2, h + 0.6, 0.2, 0x65503f, x, y, z + 2.6); k.g.box(0.16, 0.16, 5.3, 0x65503f, x, y + h + 0.3, z); k.col(0.3, h, 0.3, x, y, z - 2.5, { surf: 'wood' });
    const at = k.cloth.p.length, n = 6, m = (v: number, r: number): [number, number, number] => [x, y + h + 0.3 - ((h - 2.5) * r) / n, z - 2.1 + 4.2 * v]; for (let r = 0; r < n; r++) for (let j = 0; j < 2; j++) { const q = [m(j / 2, r + 1), m((j + 1) / 2, r + 1), m((j + 1) / 2, r), m(j / 2, r)]; k.cloth.quad(q[0], q[1], q[2], q[3], c); k.cloth.quad(q[1], q[0], q[3], q[2], c); } k.hangs(at, y + h + 0.3, 0.16); }
}
/** What one can walk on of the basin above and the one below: quays, two terraces, and rows of houses. The basins lie at a slight angle to each other: the first metres go with the wall between them, the rest with their own water. */
export function next(use: Use, n: number) {
  const f = FRAMES[n - 1], b = f.b, w = b.wide, bed = b.level - BED, L = b.len / 2, up = n > 4, k = use('stair.' + n, f), back = (s: number) => backOf(n, s), end = L - (n === 3 ? 4.6 : 3), wallAt = up ? 0 : FRAMES[n].b.len / 2 + THICK; for (const s of sides) shore(k, s, w, b.level, up ? -L - 3 : -end, up ? end : L, back(s), { slick: up }); const o = use('stair.' + n, up ? F4 : FRAMES[n]); for (const s of sides) { shore(o, s, w, b.level, up ? -73.4 : wallAt, up ? -68 : wallAt + 7, back(s), { slick: up }); if (up) for (const [y, d] of [[b.level + QUAY, 15.9], [b.level + QUAY + RISE, 30.5]] as const) wall(o, 's', -68, ...across(s, d, back(s), w), y, y + RISE, 0, { tall: true }); else /* the lower end of the terraces, over the street that leads up here: they are not hollow */ for (const [y, d] of [[b.level + QUAY, 15.9], [b.level + QUAY + RISE, 30.5]] as const) wall(k, 's', L - 0.02, ...across(s, d, back(s), w), y, y + RISE, 0, { tall: true }); } use('stair.' + n, f);
  const floor = (x0: number, x1: number, z0: number, z1: number) => { block(k, x0, x1, z0, z1, bed - 8, bed); k.g.box(x1 - x0, 0.3, z1 - z0, 0x5d5f52, (x0 + x1) / 2, bed - 0.3, (z0 + z1) / 2); }, c = up ? L - 25.8 : L; if (n === 5) { /* round the steps and the vault under the hatch (rinse.ts) */ floor(-w / 2, UNDER.x0, -L - 3, c); floor(UNDER.x1, w / 2, -L - 3, c); floor(UNDER.x0, UNDER.x1, -L - 3, UNDER.z0); floor(UNDER.x0, UNDER.x1, UNDER.z1, c); } else floor(-w / 2, w / 2, -L - 3, c); if (up) { floor(-w / 2, LOCK.x0 - LOCK.side + 0.5, c, L + 0.4); floor(LOCK.x1 + LOCK.side - 0.5, w / 2, c, L + 0.4); }
  if (n === 5) dyers(k);
}

// ── what moves ──────────────────────────────────────────────────────────────────────────────────
export interface Leaf { m: Mover; n: number; gate: 'low' | 'high'; s: number; x: number; y: number; z: number }
export interface Afloat { m: Mover; kind: 'barge' | 'pontoon' | 'tub'; x: number; z: number; ry: number; /** how deep it goes */ draught: number }
/** Everything in the place that moves, and the barge that goes through the lock. */
export interface Running { leaves: Leaf[]; wheels: { m: Mover; x: number; a: number; v: number }[]; boats: Afloat[]; /** everything small that lies at anchor */ fleet: Mover; /** what the crane of the Aunts lifts, and the rope it hangs from */ load: Mover; rope: Mover; ferry: Ferry; /** the gate to the Fifth: `open` is what somebody wants, 0 or 1, `now` where it stands; first the beam is lifted, then the wings turn */ five: { wings: Mover[]; beam: Mover; open: number; now: number }; all: Mover[] }
/** Boats that lie at the quays: where in the frame of the basin. */
export const BOATS: [kind: Afloat['kind'], x: number, z: number, ry: number][] = [['barge', 105.4, -36, PI], ['barge', 104.9, 8, PI + 0.03], ['barge', -106.2, 24, 0.02], ['pontoon', -107.6, -4, 0], ['pontoon', 100, 25, 0], ['pontoon', -8, 14, 0.5], ['pontoon', 26, -22, 2.1], ['tub', -98, 14, 0.7], ['tub', -90, -20, 2.2], ['tub', 60, -30, 4], ['tub', 84, 20, 1], ['tub', -40, 30, 5.2]];
/** The four gates in the two locks of Breadwater: which chamber, where its lower gate stands, and how deep both reach. */
export const GATES = [[4, 65.5, basin(3).level - 2.4, B.bed], [5, -62.5, B.water - 2.4, basin(5).level - BED]] as const, /** the same of the First, whose lower gate stands in the river */ GATE1 = [1, 75.5, 71.6, basin(1).level - BED] as const, leaf = (n: number, gate: string, s: number) => `gate ${n} ${gate} ${s}`;
/** The four leaves of a lock, each a kit of its own, and the same leaves as whoever moves them has them. */
export function hangGates(kit: Get, n: number) { for (const s of sides) for (const gate of ['low', 'high'] as const) { const k = kit(leaf(n, gate, s)); k.loose = true; k.at(0, 0, 0, 0); k.part(gate === 'low' ? 'gatelow' : 'gatehigh', 0, 0, 0, 0, 1); k.col(9.5, gate === 'low' ? 12 : 6.42, gate === 'low' ? 0.7 : 1.05, 4.75, 0, gate === 'low' ? 0 : -0.12, { dyn: true, surf: 'wood', climb: true }); } }
export const leavesOf = (get: (id: string) => Mover, [n, z, lowY, highY]: readonly [number, number, number, number]): Leaf[] => { const L = n === 1 ? LOCK1 : LOCK; return sides.flatMap(s => (['low', 'high'] as const).map(gate => ({ m: get(leaf(n, gate, s)), n, gate, s, x: s < 0 ? L.x0 : L.x1, y: gate === 'low' ? lowY : highY, z: gate === 'low' ? z : z - 30 }))); };
export function swing(leaves: Leaf[], w: Locks, f: Frame) { for (const g of leaves) { const c = w.chamber(g.n), o = c[g.gate], e = o * o * (3 - 2 * o), a = 0.12 + e * 1.42, [x, z] = f.out(g.x, g.z); g.m.to(x, g.y, z, f.ry + (g.s < 0 ? a : PI - a)); } }
/** What moves, each a kit of its own round 0, 0, 0; `running` sets it down. */
function moving(kit: Get, P: Notes) {
  const make = (id: string, f: (k: Kit) => void) => { const k = kit(id); k.loose = true; k.at(0, 0, 0, 0); k.asOne(() => f(k)); return k; }, hull = (kind: Afloat['kind']) => (k: Kit) => { k.part(kind, 0, 0, 0, 0, 1, kind === 'tub' ? [] : TINT); if (kind === 'barge') { k.col(3.9, 1.65, 15.4, 0, -0.9, -0.6, { dyn: true, surf: 'wood' }); k.col(2.6, 1.9, 4, 0, 0.75, -5.4, { dyn: true, surf: 'wood' }); } if (kind === 'pontoon') k.col(3, 1.0, 8, 0, -0.55, 0, { dyn: true, surf: 'wood' }); };
  for (const [n] of GATES) hangGates(kit, n);
  for (const x of MILLS) make('mill ' + x, k => k.part('mill', 0, 0, 0, 0, 1)); BOATS.forEach(([kind], i) => make(`${kind} ${i}`, hull(kind)));
  const f = make('at anchor', fleet); for (const [x, y, z, r] of f.lamps) { const [a, b] = F4.out(x, z); P.lamps.push([a, B.water + y, b, r]); } f.lamps = []; make('the load', k => { for (const [z, a] of [[-0.2, 0.2], [0.22, 0.5]]) k.part('sackL', 0, -0.66, z, a, 1, [0xd8c8a0]); for (const s of [-0.32, 0.32]) k.g.beam([s, -0.5, 0], [0, 0, 0], 0.03, 0xb39a6c); }); for (const e of [-1, 1] as const) make('wing ' + e, k => { wing(k, e); k.col(FIVE.half, SHUT.h, 0.3, (e * FIVE.half) / 2, 0, 0, { dyn: true, surf: 'wood', climb: false }); }); make('the beam', beam); make('the rope', k => k.g.box(0.035, 1, 0.035, 0xb39a6c, 0, -1, 0)); make('the ferry', hull('barge'));
}
/** The same things as whoever moves them has them: `mover` gives one by the name of its kit. */
export function running(mover: (id: string) => Mover): Running {
  const all: Mover[] = [], get = (id: string) => { const m = mover(id); all.push(m); return m; }, leaves = GATES.flatMap(g => leavesOf(get, g));
  return { leaves, wheels: MILLS.map(x => ({ m: get('mill ' + x), x, a: x, v: 0 })), boats: BOATS.map(([kind, x, z, ry], i) => ({ m: get(`${kind} ${i}`), x, z, ry, draught: { barge: 0.9, pontoon: 0.6, tub: 0.3 }[kind], kind })), fleet: get('at anchor'), load: get('the load'), rope: get('the rope'), ferry: new Ferry(get('the ferry')), five: { wings: [get('wing -1'), get('wing 1')], beam: get('the beam'), open: 0, now: 0 }, all };
}
/** One step of everything that moves: gates, wheels, boats go where water and time want them. `level`: how high the water stands at a place in true metres. `free`: nobody is in the way of the barge there (frame of the basin). */
export function settle(R: Running, w: Locks, t: number, dt: number, level: (x: number, z: number) => number, free: (x: number, z: number) => boolean = () => true) {
  swing(R.leaves, w, F4);
  const y = w.level(4), want = y < 105.5 ? 0 : y < 106.4 ? 0.35 : 1.15; for (const q of R.wheels) { q.v += (want - q.v) * (1 - Math.exp(-dt * 0.5)); q.a += q.v * dt; const [x, z] = F4.out(q.x, AXLE.z); q.m.to(x, AXLE.y, z, F4.ry + H, 0, q.a); }
  { const [x, z] = F4.out(0, 0); R.fleet.to(x, Math.max(y, B.bed + 0.6) + 0.02 * Math.sin(t * 0.6), z, F4.ry); }
  { const [x, z] = F4.out(CRANE.x, CRANE.z), h = CRANE.low + (CRANE.high - CRANE.low) * crane(t)[0]; R.load.to(x, h, z, F4.ry + 0.12 * Math.sin(t * 0.9)); R.rope.tall = CRANE.top - h; R.rope.to(x, CRANE.top - 0.001 * (h % 1), z, F4.ry); }
  for (const b of R.boats) { const [x, z] = F4.out(b.x, b.z), big = b.kind === 'tub' ? 2 : 1; b.m.to(x, Math.max(y, B.bed + b.draught) + 0.03 * Math.sin(t * 0.7 + b.z), z, F4.ry + b.ry + (b.kind === 'tub' ? 0.25 * Math.sin(t * 0.11 + b.x) : 0), 0, 0.012 * big * Math.sin(t * 0.9 + b.x)); }
  { const q = R.five, e = (v: number) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); }; q.now += Math.min(dt / 3.4, Math.max(-dt / 3.4, q.open - q.now)); const up = e(q.now / 0.2), side = e((q.now - 0.15) / 0.3), a = 1.52 * e((q.now - 0.45) / 0.55); q.wings.forEach((m, i) => { const s = i ? 1 : -1, [x, z] = F4.out(FIVE.x - s * FIVE.half, SHUT.z); m.to(x, B.up, z, F4.ry + s * a); }); const [x, z] = F4.out(FIVE.x - side * (FIVE.half + 0.3), SHUT.z + 0.34 + side * 0.75); q.beam.to(x, B.up + 1.87 + 0.5 * up - 2.2 * side, z, F4.ry); }
  R.ferry.step(w, dt, (x, z) => Math.max(level(x, z), B.bed + 0.9) + 0.03 * Math.sin(t * 0.7), free, 0.01 * Math.sin(t * 0.9));
}

// ── the bakehouse, inside ───────────────────────────────────────────────────────────────────────
/** Rooms lie far under the ground, where the engine has no sky and no ground of its own. */
export const ROOM = -290;
function room(k: Kit, P: Notes) { const [x, z] = F4.out(-134.5, WARM.door); k.at(x, z, F4.ry + H, ROOM); const g = k.g; block(k, -6.6, 6.6, -4.6, 4.6, -1, 0); g.box(12, 0.3, 8, 0x9a8a72, 0, -0.3, 0); for (const [w, d, px, pz] of [[12.6, 0.5, 0, -4.25], [12.6, 0.5, 0, 4.25], [0.5, 8, -6.25, 0], [0.5, 8, 6.25, 0]]) { g.box(w, 3.6, d, 0xd8cfb9, px, 0, pz); k.col(w, 4.4, d, px, 0, pz, { climb: false }); } bakehouse(k, P.fires); }
