// Breadwater, the Fourth of the twelve basins: walls, quays, terraces, stairs, the Warm Wall, the Polite Gap, the Aunts, the weirs, two locks and six mills. `build` is handed kits and gives back what an engine needs to know; it makes no mesh and knows of no stage.
// Everything is written in the frame of the basin (plan.ts): x to the right bank, z down the river, y the true height.
import type { At } from '../../../world/contract';
import type { Kit } from '../../../models/kit';
import { AUNTS, AXLE, B, backOf, basin, BASINS, BED, EDGE, F4, FRAMES, GAP, housesOf, LOCK, MILLS, QUAY, RISE, ROAD, ROWS, rowsOf, STAIRS, THICK, WALK, WARM, WEIR, X, type House } from './plan';
import { freeSide, houseCols, wallTop } from '../parts';
import { tiled, type Tiles } from './tiles';
import type { Fire } from './fires';
import { block, FACE, H, parapet, pave, PI, rim, slab, slope, stair, steps, TINT, wall, WET, wetstair, OLD, DRY, DAMP, drain } from './lay';
import { Ferry } from './boats';
import { city, weirOf } from './city';
import { bakehouse, type Dress, fleet, leftBank, onHouses, piles, type Plant, rightBank, wallLow, wallUp } from './dress';
import { CRANE, crane } from './folk';
import { Mover } from './movers';
import type { Locks } from './water';

/** A sheet of water: a rectangle in the frame of a basin, and whose level it has: a basin, or the chamber that stands in it. */
export interface Pool { of: number; chamber?: boolean; frame: number; x0: number; x1: number; z0: number; z1: number }
/** Water that comes down: over a sill at `y`, along x from x0 to x1 at z, into basin `into`. `from`: whose level decides how much; -1 runs always. */
export interface Fall { frame: number; x0: number; x1: number; z: number; y: number; from: number; into: number; kind: 'weir' | 'spout' | 'race'; face?: number }
/** A square peg for the windle: `up` lets water in, the other way lets it out. `lock`: the pegs of the chamber that stands in basin `n`; `bell`: the bell on the gauge post. */
export interface Peg { kind: 'basin' | 'lock' | 'bell'; n: number; at: At }
export interface Door { at: At; to: At; name: string }
export interface Place { kits: Map<string, Kit>; houses: House[]; /** which basin each house stands in */ basinOf: number[]; movers: Mover[]; pools: Pool[]; falls: Fall[]; doors: Door[]; /** places with a name, true metres and the height of the floor */ spots: Record<string, [x: number, y: number, z: number, yaw: number]>; lamps: [number, number, number, number][]; run: Running; pegs: Peg[]; /** trees and pots, for whoever keeps the plants */ plants: Plant[]; /** chimneys that smoke */ smoke: { x: number; y: number; z: number; big?: boolean }[]; /** walls, paving, parapets: one list for each stone */ tiles: Tiles; fires: Fire[]; /** What a story can ask for: `hats`, has walked past every one of these five; `rings`, has stood in one of these three. True metres and how near. */ marks: Record<'hats' | 'rings', [x: number, y: number, z: number, near: number][]> }

const sides = [-1, 1] as const, name = (s: number) => (s < 0 ? 'left' : 'right') as 'left' | 'right';
/** A box given by its two ends across the river, whichever bank: metres from the edge of the quay. */
const across = (s: -1 | 1, d0: number, d1: number, wide = 220): [number, number] => { const a = X(s, d0, wide), b = X(s, d1, wide); return a < b ? [a, b] : [b, a]; };

export function build(kit: (name: string) => Kit): Place {
  const kits = new Map<string, Kit>(), P: Place = { kits, houses: [], basinOf: [], movers: [], pools: [], falls: [], doors: [], spots: {}, lamps: [], run: null!, pegs: [], plants: [], smoke: [], tiles: new Map(), fires: [], marks: { hats: AUNTS.map(([, z]) => { const [a, b] = F4.out(B.W + 5, z); return [a, B.quay, b, 8]; }), rings: GAP.z.map(z => { const [a, b] = F4.out(-B.W - GAP.d, z); return [a, B.quay, b, 7]; }) } };
  const use = (id: string, f = F4) => { let k = kits.get(id); if (!k) kits.set(id, (k = tiled(kit(id), P.tiles))); k.at(f.b.x, f.b.z, f.ry, 0); return k; }, spot = (id: string, x: number, y: number, z: number, yaw = 0) => { const [X0, Z0] = F4.out(x, z); P.spots[id] = [X0, y, Z0, yaw + F4.ry]; };
  banks(use); lower(use); upper(use); gap(use('stair.4.left')); warm(use('stair.4.left'), P); aunts(use('stair.4.right')); road(use('stair.4.left'));
  for (const n of [3, 5]) next(use, n, P);
  P.houses.push(...housesOf(ROWS, F4)); const hk = use('stair.4.houses'); hk.at(0, 0, 0, 0);
  for (const h of P.houses) { const f = [...freeSide(h.id, 1, 'near', h.by[0]), ...freeSide(h.id, -1, 'near', h.by[1])]; houseCols(hk, h.id, h.x, h.y, h.z, h.ry, f); }
  P.run = moving(kit, P); room(use('stair.4.room'), P);
  P.pools.push({ of: 4, frame: 4, x0: -B.W, x1: LOCK.x0 - LOCK.side, z0: -B.L, z1: B.L }, { of: 4, frame: 4, x0: LOCK.x0 - LOCK.side, x1: LOCK.x1 + LOCK.side, z0: -B.L, z1: 35.5 }, { of: 4, frame: 4, x0: LOCK.x1 + LOCK.side, x1: B.W, z0: -B.L, z1: B.L }, { of: 4, chamber: true, frame: 4, x0: LOCK.x0, x1: LOCK.x1, z0: 35.5, z1: 65.5 }, { of: 5, chamber: true, frame: 4, x0: LOCK.x0, x1: LOCK.x1, z0: -92.5, z1: -62.5 }, { of: 3, frame: 4, x0: LOCK.x0, x1: LOCK.x1, z0: 65.5, z1: 70 }, { of: 4, frame: 4, x0: LOCK.x0, x1: LOCK.x1, z0: -62.5, z1: -B.L });
  P.falls.push({ frame: 4, x0: WEIR.up.x0, x1: WEIR.up.x0 + WEIR.up.bays * 8, z: -B.L, y: B.up - 2.3, from: 5, into: 4, kind: 'weir' }, { frame: 4, x0: WEIR.low.x0, x1: WEIR.low.x0 + WEIR.low.bays * 8, z: B.L + THICK, y: B.quay - 2.3, from: 4, into: 3, kind: 'weir' }); for (const x of MILLS) P.falls.push({ frame: 4, x0: x - 0.9, x1: x + 0.9, z: B.L + THICK, y: 105.5, from: 4, into: 3, kind: 'spout' });
  const [dx, dz] = F4.out(-124.4, WARM.door), [ix, iz] = F4.out(-131, WARM.door + 1.5); P.doors.push({ name: 'The bakehouse', at: [dx, dz, F4.ry - H, B.quay], to: [ix, iz, F4.ry - H, ROOM] });
  spot('quay', -112.5, B.quay, 22, PI); spot('square', -117, B.quay, 26, -H); spot('warm', -124, B.quay, 25, -H); spot('sela', -117, B.quay, 28, H); spot('gap', -121, B.quay, -34, H); spot('west', -148, B.quay, 1, H); spot('aunts', 114, B.quay, -4, -H); spot('wall', 0, B.up, -64, 0); spot('mills', -40, B.quay, 65.5, 0); spot('glass', -104, B.bed + 0.8, -34, 0); spot('lock', 44, B.quay, 63, 0); spot('fifth', -76, B.up, -64, PI); spot('terrace', -130, B.two, 24, H); spot('roofs', -145, B.three, 40, H); spot('mill quay', 20, B.quay, 64, 0);
  for (const b of BASINS) if (b.n < 3 || b.n > 5) { const own = housesOf(rowsOf(b.n), FRAMES[b.n - 1]); P.houses.push(...own); const c = use('city.' + b.n); c.at(0, 0, 0, 0); for (const h of own) c.col(6, wallTop(h.id) + 2, 9, h.x, h.y, h.z, { surf: 'wood' }, h.ry); }
  city(n => { const k = kits.get(n) ?? kit(n); kits.set(n, k); return k; }, P.falls, P.pools, P.plants);
  for (const h of P.houses) { let best = 1e9, n = 4; for (const f of FRAMES) { const [u, v] = f.into(h.x, h.z), d = Math.abs(v) - f.b.len / 2; if (d < best && Math.abs(u) < 200) { best = d; n = f.b.n; } } P.basinOf.push(n); }
  dressed(use, P);
  const peg = (kind: Peg['kind'], n: number, x: number, z: number, y: number) => { const [a, b] = F4.out(x, z); P.pegs.push({ kind, n, at: [a, b, 0, y] }); }; peg('basin', 4, -22, 65.2, B.quay); peg('lock', 4, L0 - 1.4, 60.4, B.quay); peg('lock', 5, L0 - 1.4, -67.6, B.up); peg('bell', 4, -111, 20, B.quay);
  for (const k of kits.values()) for (const l of k.lamps) P.lamps.push(l); return P;
}
type Use = (id: string, f?: typeof F4) => Kit;
/** Things, plants and smoke on top of what was built. */
function dressed(use: Use, P: Place) {
  const on = (id: string): Dress => ({ k: use(id), plant: (kind, x, y, z, s = 1) => { const [a, b] = F4.out(x, z); P.plants.push([kind, a, y, b, s]); }, smoke: (x, y, z) => { const [a, b] = F4.out(x, z); P.smoke.push({ x: a, y, z: b, big: true }); } }); leftBank(on('stair.4.left')); rightBank(on('stair.4.right')); wallLow(on('stair.4.low')); wallUp(on('stair.4.up')); piles(use('stair.4.bed'));
  for (const n of [3, 4, 5]) for (const s of sides) { const k = use(n === 4 ? 'stair.4.' + name(s) : 'stair.' + n); k.at(0, 0, 0, 0); onHouses(k, P.houses.filter((h, i) => P.basinOf[i] === n && FRAMES[n - 1].into(h.x, h.z)[0] * s > 0)); }
  { /* the open weir of the Twelfth: where ten steps have white water, the last one has trees in the gap and bushes on the wall. One sees it from the Bench */ const f = FRAMES[11], L = f.b.len / 2, w = weirOf(12), put = (kind: string, x: number, y: number, z: number, s: number) => { const [a, b] = f.out(x, z); P.plants.push([kind, a, y, b, s]); }; for (const [u, v, s, k] of [[0.04, -5, 3.0, 'broad'], [0.13, -9, 2.6, 'broad'], [0.24, -4, 3.4, 'broad'], [0.37, -8, 2.8, 'broad'], [0.5, -5, 3.2, 'blossom'], [0.61, -9, 3.0, 'broad'], [0.73, -5, 3.5, 'broad'], [0.86, -8, 2.7, 'broad'], [0.96, -4, 3.1, 'broad']] as const) put(k, w.x0 + (w.x1 - w.x0) * u, 165.2, L + v, s * 1.35); for (const [x, s] of [[-128, 2.4], [-96, 2.9], [84, 2.6], [108, 3.1], [132, 2.5]]) put('broad', x, f.b.level + QUAY - 0.1, L + 4, s); for (let i = 0; i < 26; i++) { const x = -150 + i * 12.3; if (x > w.x0 - 3 && x < w.x1 + 3) continue; put('bush', x, f.b.level + QUAY - 0.1, L + 3 + (i % 3), 1.3 + (i % 4) * 0.3); } }
  P.houses.forEach((h, i) => { if ((i * 7 + 3) % (P.basinOf[i] === 4 ? 9 : 15) === 0) P.smoke.push({ x: h.x + Math.sin(h.ry) * -1.4, y: h.y + wallTop(h.id) + 3.4, z: h.z + Math.cos(h.ry) * -1.4 }); });
}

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
function dam(k: Kit, z: number, y: number, x0: number, x1: number, weir: { x0: number; bays: number }, below: { water: number; bed: number; wide: number; quay: number }, above: { water: number; bed: number; wide: number }, rung: number[], edge: { from: number; to: number; gaps: [number, number][] }) {
  const wx1 = weir.x0 + weir.bays * 8, sill = y - 2.3, up = z - THICK, L = LOCK, end = up - L.len, floor = below.water - 2.4, half = below.wide / 2, top = (a: number, b: number) => { block(k, a, b, up, z, below.bed - 6, y); pave(k, a, b, up, z, y); };
  top(x0, weir.x0); top(wx1, L.x0); top(L.x1, x1); block(k, weir.x0, wx1, up, z, below.bed - 6, sill - 0.05); block(k, weir.x0, wx1, up, z, y - 0.26, y); for (let i = 0; i < weir.bays; i++) k.part('weirbay', weir.x0 + 4 + i * 8, sill, z - 4, 0, 1, DRY);
  // the face down the river, and the one the basin above leans on
  const down = (a: number, b: number, t: number, f = below.bed) => { if (b - a > 0.5) wall(k, 's', z, a, b, f, t, below.water, { rung }); }; down(-half, weir.x0, y); down(weir.x0, wx1, sill - 0.25); down(wx1, L.x0, y, below.bed - 2); down(L.x1, half, y, below.bed - 2); down(x0, -half, y, below.quay); down(half, x1, y, below.quay);
  const back = (a: number, b: number, t: number) => { if (b - a > 0.5) wall(k, 'n', up, a, b, above.bed, t, above.water, { rung }); }; back(-above.wide / 2, weir.x0, y); back(weir.x0, wx1, sill - 0.25); back(wx1, L.x0 - L.side, y); back(L.x1 + L.side, above.wide / 2, y);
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
function upper(use: Use) {
  const k = use('stair.4.up'), f = basin(5); dam(k, -B.L, B.up, X(-1, 56), X(1, 45.5), WEIR.up, { water: B.water, bed: B.bed, wide: 2 * B.W, quay: B.quay }, { water: f.level, bed: f.level - BED, wide: f.wide }, [-60, 30, 80, 100], { from: -B.W - 40.5, to: B.W + 30.4, gaps: [[-B.W - 3.4, -B.W], [-B.W - 29, -B.W - 26.6], [B.W + 16.5, B.W + 18.9]] });
  // the Long Stair: seven metres up along the edge of the water
  wetstair(k, 'n', -B.W - 1.7, -48, B.quay, 3.5, 3.2); wetstair(k, 'n', -B.W - 1.7, -54, B.quay + 3.5, 3.5, 3.2); block(k, -B.W - 3.3, -B.W - 0.1, -60, -54, B.quay, B.quay + 3.5); k.g.box(3.1, 3.5, 6, 0x97948a, -B.W - 1.7, B.quay, -57); wall(k, 'e', -B.W - 0.1, -60, -54, B.quay, B.quay + 3.5, B.water, { tall: true }); wall(k, 'w', -B.W - 3.3, -60, -54, B.quay, B.quay + 3.5, B.water, { tall: true });
  k.part('gauge', -B.W + 0.3, B.water, -45, H); k.part('sluice', L0 - 1.4, B.up, -66.6, 0);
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
function warm(k: Kit, P: Place) {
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
}
/** One bank of a neighbour: its quay and two terraces, from z0 to z1. */
function shore(k: Kit, s: -1 | 1, w: number, level: number, z0: number, z1: number, back: number) {
  const q = level + QUAY - 0.03, bed = level - BED, face = s < 0 ? 'e' : 'w', W2 = 15.9, W3 = 30.5, L = z1 - z0, m = (z0 + z1) / 2; block(k, ...across(s, 0, back, w), z0, z1, bed - 8, q); wall(k, face, X(s, 0, w), z0, z1, bed, q, level); rim(k, face, X(s, 0, w), z0, z1, q); pave(k, ...across(s, 0.9, 4.6, w), z0, z1, q, DRY, 'flags'); k.g.box(W2 - 4.6, 0.3, L, 0x9a9583, X(s, (W2 + 4.6) / 2, w), q - 0.33, m);
  block(k, ...across(s, W2, back, w), z0, z1, q, q + RISE); block(k, ...across(s, W3, back, w), z0, z1, q + RISE, q + 2 * RISE); wall(k, face, X(s, W2, w), z0, z1, q, q + RISE, 0, { tall: true }); wall(k, face, X(s, W3, w), z0, z1, q + RISE, q + 2 * RISE, 0, { tall: true }); k.g.box(W3 - W2, 0.3, L, 0xa19c8b, X(s, (W2 + W3) / 2, w), q + RISE - 0.3, m); k.g.box(back - W3, 0.3, L, 0xa19c8b, X(s, (back + W3) / 2, w), q + 2 * RISE - 0.3, m);
  parapet(k, face, X(s, W2, w), z0, z1, q + RISE); parapet(k, face, X(s, W3, w), z0, z1, q + 2 * RISE);
}
/** The Fifth dyes. Its cloths hang from tall frames along both quays, as long as a house is high: indigo, madder, saffron. From the Bench they are the first strong colour in the city. */
function dyers(k: Kit) {
  const f = FRAMES[4], w = f.b.wide / 2, y = f.b.level + QUAY - 0.03, C = [0x2f5f96, 0xc4452f, 0xe3a32e, 0x2f5f96, 0x8a3f6e, 0xe3a32e, 0xc4452f]; k.at(f.b.x, f.b.z, f.ry, 0);
  for (const s of [-1, 1]) for (let i = 0; i < (s < 0 ? 5 : 7); i++) { const x = s * (w + 3.8), z = (s < 0 ? 28 : 31) - i * 5.2, h = 9.5 + ((i * 3) % 4) * 0.8, c = C[(i + (s < 0 ? 2 : 0)) % 7]; k.g.box(0.2, h + 0.6, 0.2, 0x65503f, x, y, z - 2.5); if (!i) k.g.box(0.2, h + 0.6, 0.2, 0x65503f, x, y, z + 2.6); k.g.box(0.16, 0.16, 5.3, 0x65503f, x, y + h + 0.3, z); k.col(0.3, h, 0.3, x, y, z - 2.5, { surf: 'wood' });
    const at = k.cloth.p.length, n = 6, m = (v: number, r: number): [number, number, number] => [x, y + h + 0.3 - ((h - 2.5) * r) / n, z - 2.1 + 4.2 * v]; for (let r = 0; r < n; r++) for (let j = 0; j < 2; j++) { const q = [m(j / 2, r + 1), m((j + 1) / 2, r + 1), m((j + 1) / 2, r), m(j / 2, r)]; k.cloth.quad(q[0], q[1], q[2], q[3], c); k.cloth.quad(q[1], q[0], q[3], q[2], c); } k.hangs(at, y + h + 0.3, 0.16); }
}
/** What one can walk on of the basin above and the one below: quays, two terraces, and rows of houses. The basins lie at a slight angle to each other: the first metres go with the wall between them, the rest with their own water. */
function next(use: Use, n: number, P: Place) {
  const f = FRAMES[n - 1], b = f.b, w = b.wide, bed = b.level - BED, L = b.len / 2, up = n > 4, k = use('stair.' + n, f), back = (s: number) => backOf(n, s), end = L - (n === 3 ? 4.6 : 3); for (const s of sides) shore(k, s, w, b.level, up ? -L - 3 : -end, up ? end : L, back(s)); const o = use('stair.' + n, F4); for (const s of sides) { shore(o, s, w, b.level, up ? -73.4 : 68, up ? -68 : 75, back(s)); if (up) for (const [y, d] of [[b.level + QUAY, 15.9], [b.level + QUAY + RISE, 30.5]] as const) wall(o, 's', -68, ...across(s, d, back(s), w), y, y + RISE, 0, { tall: true }); } use('stair.' + n, f);
  const floor = (x0: number, x1: number, z0: number, z1: number) => { block(k, x0, x1, z0, z1, bed - 8, bed); k.g.box(x1 - x0, 0.3, z1 - z0, 0x5d5f52, (x0 + x1) / 2, bed - 0.3, (z0 + z1) / 2); }, c = up ? L - 25.8 : L; floor(-w / 2, w / 2, -L - 3, c); if (up) { floor(-w / 2, LOCK.x0 - LOCK.side + 0.5, c, L + 0.4); floor(LOCK.x1 + LOCK.side - 0.5, w / 2, c, L + 0.4); } P.pools.push({ of: n, frame: n, x0: -w / 2, x1: w / 2, z0: -L - 1, z1: up ? L - 25.2 : L }); if (up) P.pools.push({ of: 5, frame: 5, x0: -w / 2, x1: LOCK.x0 - LOCK.side + 0.4, z0: L - 25.2, z1: L + 0.6 }, { of: 5, frame: 5, x0: LOCK.x1 + LOCK.side - 0.2, x1: w / 2, z0: L - 25.2, z1: L + 0.6 });
  if (n === 5) dyers(k); const own = housesOf(rowsOf(n), f); P.houses.push(...own); const hk = use('stair.' + n + '.houses'); hk.at(0, 0, 0, 0); for (const h of own) houseCols(hk, h.id, h.x, h.y, h.z, h.ry);
}

// ── what moves ──────────────────────────────────────────────────────────────────────────────────
interface Leaf { m: Mover; n: number; gate: 'low' | 'high'; s: number; x: number; y: number; z: number }
export interface Afloat { m: Mover; kind: 'barge' | 'pontoon' | 'tub'; x: number; z: number; ry: number; /** how deep it goes */ draught: number }
/** Everything in the place that moves, and the barge that goes through the lock. */
export interface Running { leaves: Leaf[]; wheels: { m: Mover; x: number; a: number; v: number }[]; boats: Afloat[]; /** everything small that lies at anchor */ fleet: Mover; /** what the crane of the Aunts lifts, and the rope it hangs from */ load: Mover; rope: Mover; ferry: Ferry }
/** Boats that lie at the quays: where in the frame of the basin. */
export const BOATS: [kind: Afloat['kind'], x: number, z: number, ry: number][] = [['barge', 105.4, -36, PI], ['barge', 104.9, 8, PI + 0.03], ['barge', -106.2, 24, 0.02], ['pontoon', -107.6, -4, 0], ['pontoon', 100, 25, 0], ['pontoon', -8, 14, 0.5], ['pontoon', 26, -22, 2.1], ['tub', -98, 14, 0.7], ['tub', -90, -20, 2.2], ['tub', 60, -30, 4], ['tub', 84, 20, 1], ['tub', -40, 30, 5.2]];
function moving(kit: (name: string) => Kit, P: Place): Running {
  const R: Running = { leaves: [], wheels: [], boats: [], fleet: null!, load: null!, rope: null!, ferry: null! }, make = (id: string, f: (k: Kit) => void) => { const k = kit(id); k.at(0, 0, 0, 0); f(k); const m = new Mover(id, k); P.movers.push(m); return m; }, hull = (kind: Afloat['kind']) => (k: Kit) => { k.part(kind, 0, 0, 0, 0, 1, kind === 'tub' ? [] : TINT); if (kind === 'barge') { k.col(3.9, 1.65, 15.4, 0, -0.9, -0.6, { dyn: true, surf: 'wood' }); k.col(2.6, 1.9, 4, 0, 0.75, -5.4, { dyn: true, surf: 'wood' }); } if (kind === 'pontoon') k.col(3, 1.0, 8, 0, -0.55, 0, { dyn: true, surf: 'wood' }); };
  for (const [n, z, lowY, highY] of [[4, 65.5, basin(3).level - 2.4, B.bed], [5, -62.5, B.water - 2.4, basin(5).level - BED]] as const) for (const s of sides) for (const gate of ['low', 'high'] as const) R.leaves.push({ m: make(`gate ${n} ${gate} ${s}`, k => { k.part(gate === 'low' ? 'gatelow' : 'gatehigh', 0, 0, 0, 0, 1); k.col(9.5, gate === 'low' ? 12 : 6.42, gate === 'low' ? 0.7 : 1.05, 4.75, 0, gate === 'low' ? 0 : -0.12, { dyn: true, surf: 'wood', climb: true }); }), n, gate, s, x: s < 0 ? LOCK.x0 : LOCK.x1, y: gate === 'low' ? lowY : highY, z: gate === 'low' ? z : z - 30 });
  for (const x of MILLS) R.wheels.push({ m: make('mill ' + x, k => k.part('mill', 0, 0, 0, 0, 1)), x, a: x, v: 0 });
  BOATS.forEach(([kind, x, z, ry], i) => { R.boats.push({ m: make(`${kind} ${i}`, hull(kind)), x, z, ry, draught: { barge: 0.9, pontoon: 0.6, tub: 0.3 }[kind], kind }); }); R.fleet = make('at anchor', fleet); for (const [x, y, z, r] of R.fleet.k.lamps) { const [a, b] = F4.out(x, z); P.lamps.push([a, B.water + y, b, r]); } R.load = make('the load', k => { for (const [z, a] of [[-0.2, 0.2], [0.22, 0.5]]) k.part('sackL', 0, -0.66, z, a, 1, [0xd8c8a0]); for (const s of [-0.32, 0.32]) k.g.beam([s, -0.5, 0], [0, 0, 0], 0.03, 0xb39a6c); }); R.rope = make('the rope', k => k.g.box(0.035, 1, 0.035, 0xb39a6c, 0, -1, 0)); R.ferry = new Ferry(make('the ferry', hull('barge'))); return R;
}
/** How high the water stands at a place in true metres, -99 where there is none. A chamber counts before the basin it stands in. */
export function waterAt(P: Place, w: Locks, x: number, z: number) { let y = -99; for (const p of P.pools) { const [u, v] = FRAMES[p.frame - 1].into(x, z); if (u < p.x0 - 0.2 || u > p.x1 + 0.2 || v < p.z0 - 0.2 || v > p.z1 + 0.2) continue; if (p.chamber) return w.chamber(p.of).y; y = w.level(p.of); } return y; }
/** One step of everything that moves: gates, wheels, boats go where water and time want them. `free`: nobody is in the way of the barge there (frame of the basin). */
export function settle(P: Place, w: Locks, t: number, dt: number, free: (x: number, z: number) => boolean = () => true) {
  const R = P.run; for (const g of R.leaves) { const c = w.chamber(g.n), o = c[g.gate], e = o * o * (3 - 2 * o), a = 0.12 + e * 1.42, [x, z] = F4.out(g.x, g.z); g.m.to(x, g.y, z, F4.ry + (g.s < 0 ? a : PI - a)); }
  const y = w.level(4), want = y < 105.5 ? 0 : y < 106.4 ? 0.35 : 1.15; for (const q of R.wheels) { q.v += (want - q.v) * (1 - Math.exp(-dt * 0.5)); q.a += q.v * dt; const [x, z] = F4.out(q.x, AXLE.z); q.m.to(x, AXLE.y, z, F4.ry + H, 0, q.a); }
  { const [x, z] = F4.out(0, 0); R.fleet.to(x, Math.max(y, B.bed + 0.6) + 0.02 * Math.sin(t * 0.6), z, F4.ry); }
  { const [x, z] = F4.out(CRANE.x, CRANE.z), h = CRANE.low + (CRANE.high - CRANE.low) * crane(t)[0]; R.load.to(x, h, z, F4.ry + 0.12 * Math.sin(t * 0.9)); R.rope.tall = CRANE.top - h; R.rope.to(x, CRANE.top - 0.001 * (h % 1), z, F4.ry); }
  for (const b of R.boats) { const [x, z] = F4.out(b.x, b.z), big = b.kind === 'tub' ? 2 : 1; b.m.to(x, Math.max(y, B.bed + b.draught) + 0.03 * Math.sin(t * 0.7 + b.z), z, F4.ry + b.ry + (b.kind === 'tub' ? 0.25 * Math.sin(t * 0.11 + b.x) : 0), 0, 0.012 * big * Math.sin(t * 0.9 + b.x)); }
  R.ferry.step(w, dt, (x, z) => Math.max(waterAt(P, w, x, z), B.bed + 0.9) + 0.03 * Math.sin(t * 0.7), free, 0.01 * Math.sin(t * 0.9));
}

// ── the bakehouse, inside ───────────────────────────────────────────────────────────────────────
/** Rooms lie far under the ground, where the engine has no sky and no ground of its own. */
export const ROOM = -290;
function room(k: Kit, P: Place) { const [x, z] = F4.out(-134.5, WARM.door); k.at(x, z, F4.ry + H, ROOM); const g = k.g; block(k, -6.6, 6.6, -4.6, 4.6, -1, 0); g.box(12, 0.3, 8, 0x9a8a72, 0, -0.3, 0); for (const [w, d, px, pz] of [[12.6, 0.5, 0, -4.25], [12.6, 0.5, 0, 4.25], [0.5, 8, -6.25, 0], [0.5, 8, 6.25, 0]]) { g.box(w, 3.6, d, 0xd8cfb9, px, 0, pz); k.col(w, 4.4, d, px, 0, pz, { climb: false }); } bakehouse(k, P.fires); }
