// Wetfoot, the First of the twelve basins, and the Second behind it. In the frame of its basin (plan.ts), like Breadwater. The wall stands in the mouth of the gorge: the lock, the keeper's house beside it, the falls. On the left bank the mooring stone, the soup square and under it the Underquay, on the right the lift, the sheds, and the yard where the stone comes down.
import type { Here } from '../../../world/contract';
import type { Kit } from '../../../models/kit';
import type { Mover } from '../../../world/movers';
import { across, dam, GATE1, type Get, hangGates, hung, type Leaf, leavesOf, next, notes, type Notes, type Peg, shore, solids, swing, trees, using } from './breadwater';
import { lookout, treads, wardrobe } from './climb';
import { flight, known1, rear, wallOf } from './city';
import { bench, type Dress, table } from './dress';
import { block, DRY, parapet, pave, PI, rim, stair, steps, wall, wetstair, H } from './lay';
import { backOf, BED, FRAMES, LOCK1, ONE, QUAY, RISE, WEIR1, X } from './plan';
import { hut, PIPE } from './keeper';
import type { Locks } from './water';
import { line as row, lie, LINED, luggage, sale } from './waiting';
import { roadgate, sheds, soup, vaults } from './wetfoot';
import { porch } from '../rooms/fronts';

const F = FRAMES[0], W = F.b.level, q = W + QUAY, bed = W - BED, L = LOCK1, GREY = 0x9a9583, WOOD = 0x65503f, sides = [-1, 1] as const;
/** The three who wait on the page of the First: where they lie below the gate, how they go in, and where they tie up afterwards. Frame of the basin; the bow of a barge is at -z of its model. */
export const CRAFT = [{ id: 'onions', kind: 'barge', wait: [-17.6, 97, 0.05], to: [105.4, -20.8, PI] }, { id: 'chair', kind: 'pontoon', wait: [-9.6, 101, 0.3], to: [-107.4, 34, 0] }, { id: 'sheets', kind: 'pontoon', wait: [-4.4, 92, -0.2], to: [-107.4, -22, 0] }] as const;
const MID = (L.x0 + L.x1) / 2, tub = (s: number) => `tub ${s}`, line = (s: number) => `line ${s}`;

export function* first(kit: Get): Generator<void, Notes> {
  const P = notes(), use = using(kit, 'stair.1.walls', F), spot = (id: string, x: number, y: number, z: number, yaw = 0) => { const [X0, Z0] = F.out(x, z); P.spots[id] = [X0, y, Z0, yaw + F.ry]; }, k = use('stair.1.wall');
  // the wall in the mouth of the gorge
  dam(k, 78, q, X(-1, 46), X(1, 44), WEIR1, { water: 74, bed: 68, wide: 68, quay: 77 }, { water: W, bed, wide: 220 }, [-60, -14, 40], { from: -112, to: 112, gaps: [[ONE.road[0], ONE.road[1]], [-31.5, L.x0 - 0.4], [ONE.ramp - 1.6, ONE.ramp + 1.6]] }, L); yield;
  court(k); beside(k); known1(k, true); keeper(k); yield;
  left(use('stair.1.left')); yield; right(use('stair.1.right')); yield;
  { const b = use('stair.1.bed'), a = L.x0 - L.side, c = L.x1 + L.side; block(b, -110, a, -72, 70, bed - 12, bed); block(b, c, 110, -72, 70, bed - 12, bed); block(b, a, c, -72, 45, bed - 12, bed); for (const [x0, x1, z1] of [[-110, a, 70], [c, 110, 70], [a, c, 45]]) b.g.box(x1 - x0, 0.4, z1 + 72, 0x5d5f52, (x0 + x1) / 2, bed - 0.4, (z1 - 72) / 2); }
  const plant = (kind: string, x: number, y: number, z: number, s: number) => { const [a, b] = F.out(x, z); P.plants.push([kind, a, y - 0.1, b, s]); }; rear(use('stair.1.back'), 1, plant, 3); yield;
  const on = (id: string): Dress => ({ k: use(id), plant: (kind, x, y, z, s = 1) => plant(kind, x, y + 0.1, z, s), smoke: () => {} }); hut(use('stair.1.wall')); roadgate(on('stair.1.wall')); yield; soup(on('stair.1.left')); luggage(use('stair.1.left')); porch(use('stair.1.left')); sale(use('stair.1.wall')); yield; vaults(use('stair.1.left')); yield; sheds(on('stair.1.right')); yield;
  solids(use('stair.1.houses'), 1); yield; hung(use, 1); yield; hangGates(kit, 1); things(kit); trees(use('stair.1.trees'), P.plants);
  const peg = (kind: Peg['kind'], x: number, z: number, y = q) => { const [a, b] = F.out(x, z); P.pegs.push({ kind, n: 1, at: [a, b, 0, y] }); }; peg('lock', L.x0 - 1.4, 70.4); peg('basin', L.x1 + L.side + 0.9, 75.2); peg('bell', -111, 20);
  { const [x, z] = F.out(-123, 9), [a, b] = F.out(PIPE[0], PIPE[2]); P.fires.push({ x, y: q + 0.1, z, s: 0.7 }); P.smoke.push({ x: a, y: PIPE[1], z: b }); }
  spot('road', -98, ONE.court, 84, PI); spot('court', -98, ONE.court, 74, H); spot('gate', L.x0 - 3, q, 72.6, H); spot('kip', L.x0 - 4.4, q, 71.8, H); spot('log', L.x0 - 5.2, q, 75.6, -H); spot('wall', -70, q, 74, H); spot('low', -29.4, 76, 93, PI); spot('thumb', -113.2, q, 52, -H); spot('soup', -117, q, 14, -H); spot('vaults', -108.6, 78.2, 8, -H); spot('yes', 121.4, q, -30.7, H); spot('sheds', 113, q, 0, H); spot('ilo', 112.6, q, -20.8, -H); spot('slip', 114, q, 58, 0); spot('hill', ONE.ramp, 88.9, 88, PI); spot('stairs', -112.2, q, -46, PI);
  return P;
}
/** The road comes out of its cutting a little higher than the wall: a forecourt with the gate to the road, and a few steps down to both sides. From here one sees the whole basin for the first time. */
function court(k: Kit) {
  const [a, b] = ONE.road, y = ONE.court, m = (a + b) / 2; k.solid(b - a, y - 76, 9.7, GREY, m, 76, 74.95); pave(k, a, b, 70.1, 79.8, y); parapet(k, 'n', 70, a, b, y); steps(k, 'e', a - 2.1, 73.8, q, 6.6, y - q); steps(k, 'w', b + 2.1, 73.8, q, 6.6, y - q);
  for (const s of [-1, 1]) { k.solid(1.1, 4.4, 1.1, 0xa9a493, m + s * 3.6, y, 78.9, { surf: 'stone' }); k.g.box(1.4, 0.3, 1.4, 0xb9b4a2, m + s * 3.6, y + 4.4, 78.9); } k.g.box(9.6, 0.5, 0.6, WOOD, m, y + 4.7, 78.9); k.g.box(8.6, 0.3, 0.4, WOOD, m, y + 3.8, 78.9);
}
/** Straight up from the river beside the lock, and on the other bank down from the trail along the rim. */
function beside(k: Kit) {
  const x = -30, foot = 75.8; wetstair(k, 'n', x, 90, foot, 4, 2.8); wetstair(k, 'n', x, 84, foot + 4, 4, 2.8); block(k, x - 1.4, x + 1.4, 78, 84, 70, foot + 4); k.g.box(2.8, 4.6, 6, GREY, x, foot - 0.6, 81); wall(k, 'e', x + 1.4, 78, 84, foot - 1, foot + 4, 74); k.g.box(3.2, 1, 2.4, GREY, x, foot - 1, 91);
  k.ramp(3, ONE.ramp, 78, q, 86.6, 88.9, GREY); for (const s of [-1, 1]) k.g.beam([ONE.ramp + s * 1.6, q + 0.9, 78], [ONE.ramp + s * 1.6, 89.8, 86.6], 0.16, WOOD);
}
/** What stands before the keeper's door: the pegs, the lock log on its post, a bench. */
function keeper(k: Kit) {
  k.part('sluice', L.x0 - 1.4, q, 71.4, 0); k.part('sluice', L.x1 + L.side + 0.9, q, 76.2, 0); k.part('gauge', 14, W, 69.7, PI); bench(k, ONE.kip[0], 75.2, q, PI);
  const x = L.x0 - 6, z = 76.4; k.solid(0.18, 1.1, 0.18, WOOD, x, q, z, { surf: 'wood' }); k.g.push(x, q + 1.1, z, -H, -0.4); k.g.box(0.7, 0.06, 0.5, WOOD); k.g.box(0.5, 0.05, 0.36, 0xf0e6cc, 0, 0.06, 0); k.g.pop();
}
/** The left bank: quay and terraces, the soup square, and the vaults of the Underquay behind their arches. */
function left(k: Kit) {
  const [a, b] = ONE.cave, back = backOf(1, -1), low = 78.2, top = q - 0.95, up = ONE.stairs.filter(s => s[0] < 0).map(s => [s[1] - 1.2, s[1] + 1.2] as [number, number]), n = 6;
  shore(k, -1, 220, W, -67, a, back, { gaps: up }); shore(k, -1, 220, W, a, b, back, { open: true }); shore(k, -1, 220, W, b, 70, back, { gaps: up });
  block(k, -110 - back, -117, a, b, bed - 8, q - 0.03); block(k, -117, -107.4, a, b, bed - 8, low); block(k, -117, -110, a, b, top, q - 0.03); k.g.box(9.6, 1.2, b - a, 0x7d7a6c, -112.2, low - 1.2, (a + b) / 2); k.g.box(0.4, top - low, b - a, 0x6a665a, -117, low, (a + b) / 2); k.g.box(7, 0.3, b - a, 0x6a665a, -113.5, top, (a + b) / 2); k.g.box(0.5, 0.95, b - a, 0x97948a, -110.2, top, (a + b) / 2);
  for (let i = 0; i <= n; i++) { const z = a + 0.6 + ((b - a - 1.2) * i) / n; k.solid(7, top - low, 1.2, 0x8d8a7b, -113.5, low, z, { surf: 'stone' }); if (i < n) for (const s of [0, 1]) { const u = z + 0.6 + s * ((b - a - 1.2) / n - 1.2), e = s ? -1 : 1; k.g.tri([-109.94, top, u], [-109.94, top - 1.3, u], [-109.94, top, u + e * 1.5], 0x97948a); k.g.tri([-109.94, top - 1.3, u], [-109.94, top, u], [-109.94, top, u + e * 1.5], 0x97948a); } }
  wetstair(k, 's', -108.7, b + 1, low, 2.8, 2.6); wetstair(k, 's', -108.7, b + 7, low + 2.8, 2.8, 2.6); block(k, -110, -107.4, b + 7, b + 13, bed - 6, low + 2.8); k.g.box(2.6, low + 2.8 - bed, 6, GREY, -108.7, bed, b + 10); block(k, -110, -107.4, b + 13, b + 14.8, bed - 6, q); k.g.box(2.6, q - bed, 1.8, GREY, -108.7, bed, b + 13.9); block(k, -110, -107.4, b, b + 1, bed - 6, low); k.g.box(2.6, low - bed, 7, GREY, -108.7, bed, b + 3.5);
  for (const [s, z] of ONE.stairs) if (s < 0) stair(k, 'w', X(-1, 8.1), z, q);
  // soup: a kettle over the fire under the Ladle, a counter, five long tables
  const g = k.g; g.lathe([[0.9, 0.9], [1.05, 0.5], [0.7, 0.1], [0, 0.05]], 12, 0x4a4644, -123, q + 0.55, 9); k.colCyl(1, 1.4, -123, q, 9, { surf: 'stone' }); for (let i = 0; i < 3; i++) g.beam([-123 + Math.cos(i * 2.1) * 1.3, q, 9 + Math.sin(i * 2.1) * 1.3], [-123, q + 2.6, 9], 0.1, WOOD); k.solid(0.9, 1, 5, 0x8a6a49, -123.6, q, 15.5, { surf: 'wood' }); for (const [x, z] of [[-117.6, -5], [-117.6, 3], [-117.6, 20.5], [-121.6, 22.5], [-122.4, -4]]) table(k, x, z, q, 0);
}
/** The right bank: the lift, three sheds for barges, and the yard, where a slip goes down into the water. */
function right(k: Kit) {
  const back = backOf(1, 1), e = ONE.yard, g = k.g, [yx, yz] = ONE.yes, up = ONE.stairs.filter(s => s[0] > 0).map(s => [s[1] - 1.2, s[1] + 1.2] as [number, number]);
  shore(k, 1, 220, W, -67, e, back, { gaps: [...up, [yz - 4.8, yz - 1.6], [yz + 1.6, yz + 4.8]] }); for (const [s, z] of ONE.stairs) if (s > 0) stair(k, 'e', X(1, 8.1), z, q);
  block(k, 110, 154.6, e, 70, bed - 8, q - 0.03); wall(k, 'w', 110, e, 70, bed, q - 0.03, W); rim(k, 'w', 110, e, 70, q - 0.03); pave(k, 110.9, 124, e, 70, q - 0.03, DRY, 'flags'); g.box(30.6, 0.3, 70 - e, GREY, 139.3, q - 0.33, (70 + e) / 2); for (const [d, y] of [[15.9, q], [30.5, q + RISE]]) wall(k, 's', e, ...across(1, d, back), y - 0.03, y + RISE - 0.03, 0, { tall: true });
  k.ramp(5, 107.3, 68, q - 0.05, 51, bed + 0.3, 0x8d8a7b, false); g.box(5, 5, 9, 0x7d7a6c, 107.3, bed - 0.5, 63.4, 0.96); // the slip
  for (const [x, z, n] of [[131, 55, 3], [140, 62, 4], [122, 64, 2]]) for (let i = 0; i < n; i++) k.solid(2.4, 1.1, 1.5, [0xb9b4a2, 0xa9a493, 0xc3bcab][i % 3], x + (i % 2) * 2.7, q + (i > 1 ? 1.1 : 0), z + (i > 1 ? 0.2 : 0), { surf: 'stone' });
  for (const z of [-9.4, 0, 9.4]) { for (const x of [115, 124]) for (const s of [-1, 1]) k.solid(0.4, 4.2, 0.4, WOOD, x, q, z + s * 4, { surf: 'wood' }); for (const s of [-1, 1]) for (const f of [1, -1]) { const A: [number, number, number][] = [[114.2, q + 4, z + s * 4.6], [124.8, q + 4, z + s * 4.6], [124.8, q + 6.6, z], [114.2, q + 6.6, z]]; if (s * f > 0) A.reverse(); g.quad(A[0], A[1], A[2], A[3], f > 0 ? 0x6b5f52 : 0x4b4744); } } k.part('barge', 119.4, q + 1.1, 0, H, 0.62, [0x6e5a44, 0x8a7355, 0x4f463c]);
  for (const s of sides) k.solid(2.3, 0.16, 2.3, 0x7d6a52, yx - 0.2, q - 0.02, yz + s * 3.2);
}
/** What moves: the three who wait, and the two tubs of the lift with their ropes. */
function things(kit: Get) {
  const make = (id: string, f: (k: Kit) => void) => { const k = kit(id); k.loose = true; k.at(0, 0, 0, 0); f(k); };
  row(kit('the row')); CRAFT.forEach(({ id, kind }) => make(id, k => { k.part(kind, 0, 0, 0, 0, 1, kind === 'barge' ? [0x7a5a3c, 0xb58a2c, 0x5b4a3c] : [0x8a7355]); if (kind === 'barge') { k.col(3.9, 1.65, 15.4, 0, -0.9, -0.6, { dyn: true, surf: 'wood' }); for (let i = 0; i < 9; i++) k.g.blob(0.62, [0xc98a4a, 0xd9a860, 0xb8763a][i % 3], ((i % 3) - 1) * 1.05, 0.9 + (i % 2) * 0.12, -2.4 + Math.floor(i / 3) * 1.7, 0.8, 0.1, 1); } else k.col(3, 1, 8, 0, -0.55, 0, { dyn: true, surf: 'wood' }); if (id === 'chair') { k.g.box(0.5, 0.06, 0.5, 0x8a3f30, 0, 0.95, 0.6); k.g.box(0.5, 0.6, 0.06, 0x8a3f30, 0, 1, 0.85); for (const a of [-0.2, 0.2]) for (const b of [0.4, 0.8]) k.g.box(0.06, 0.5, 0.06, WOOD, a, 0.45, b); } if (id === 'sheets') { k.g.lathe([[1.1, 1], [1, 0], [0, 0]], 12, 0x8a6a49, 0, 0.45, 0.2); k.g.blob(0.95, 0xe9e2d2, 0, 1.35, 0.2, 0.5, 0.14, 1); } }));
  for (const s of sides) { make(tub(s), k => { k.g.box(2.2, 0.16, 2.2, 0x8a6a49, 0, -0.16, 0); for (const z of [-1.05, 1.05]) k.g.box(2.2, 0.7, 0.1, s < 0 ? 0xb0523a : 0x3a6478, 0, 0, z); k.col(2.2, 0.3, 2.2, 0, -0.3, 0, { dyn: true, surf: 'wood' }); for (const z of [-1.05, 1.05]) k.g.beam([0, 0.6, z], [0, 2.6, 0], 0.05, 0xb39a6c); }); make(line(s), k => k.g.box(0.06, 1, 0.06, 0xb39a6c, 0, -1, 0)); }
}

/** The lift: one tub is up while the other is down. Seconds for one way, seconds of rest. */
const GO = 7, REST = 6, lift = (t: number) => { const c = t % (2 * (GO + REST)), e = (v: number) => v * v * (3 - 2 * v); return c < REST ? 0 : c < REST + GO ? e((c - REST) / GO) : c < 2 * REST + GO ? 1 : 1 - e((c - 2 * REST - GO) / GO); };
/** Everything of the First that moves. The three below go through the lock when `call` has named them: in when the lower gate stands open, out when the upper one does; the pegs are for the player. */
export class Wetfoot {
  leaves: Leaf[]; private row: Mover; private boats: { m: Mover; x: number; z: number; ry: number; i: number; v: number }[]; private tubs: [Mover, Mover][]; t = 0; /** who may go in next: 0 onions, 1 chair, 2 sheets, -1 nobody */ next = -1;
  constructor(here: Here) { const get = (id: string) => here.mover(id); this.leaves = leavesOf(get, GATE1); this.row = get('the row'); here.kit('the row').mesh.traverse(o => { if (o.castShadow) this.dark.push(o); }); this.boats = CRAFT.map(c => ({ m: get(c.id), x: c.wait[0], z: c.wait[1], ry: c.wait[2], i: 0, v: 0 })); this.tubs = sides.map(s => [get(tub(s)), get(line(s))]); }
  /** its rope is being taken in up on the wall: it comes faster */ tow = 0; /** how one of them lies in the chamber while the water is worked: off the middle, metres, and how it leans */ sway: { i: number; x: number; roll: number } | null = null;
  call(i: number) { this.next = i; }
  /** Where one of them is, in the frame of the First. */
  spot(i: number): [x: number, z: number, ry: number] { const b = this.boats[i], s = this.sway?.i === i ? this.sway.x : 0; return [b.x + s, b.z, b.ry]; }
  /** Where each of them is: 0 still below, 1 in the chamber or on the way into it, 2 through and out in the basin. */
  get state() { return this.boats.map(b => (b.i < 1 ? 0 : b.i < 3 ? 1 : 2)); }
  /** One of them lies in the chamber, and waits for the water. */
  inside(i: number) { return this.boats[i].i === 2; }
  /** The boat itself, for whoever stands on it. */ deck(i: number) { return this.boats[i].m; }
  /** Who has been through, and who lies below: all of them on a morning, none in the evening. */
  put(up: readonly boolean[]) { this.next = -1; this.boats.forEach((b, i) => { [b.x, b.z, b.ry] = up[i] ? CRAFT[i].to : CRAFT[i].wait; b.i = up[i] ? 9 : 0; b.v = 0; }); }
  morning() { this.put([false, false, false]); } evening() { this.put([true, true, true]); }
  /** One of them lies where that gate goes, or anywhere in the chamber. */
  at(gate: 'low' | 'high') { const z = gate === 'low' ? 75.5 : 45.5; return this.boats.some(b => Math.abs(b.x - MID) < 9 && Math.abs(b.z - z) < 8.4); } get held() { return this.boats.some(b => b.i === 2 && b.z > 46); }
  /** The shadows of the boats that wait: from the whole of the First one sees them, from the quay of the next basin (150 m) nobody does, and they are nine things to draw. */
  private dark: { castShadow: boolean }[] = []; look(eye: { x: number; z: number }) { const [x, z] = F.into(eye.x, eye.z), on = Math.hypot(x - LINED[0], z - LINED[1]) < 135; if (this.dark.length && this.dark[0].castShadow !== on) for (const o of this.dark) o.castShadow = on; }
  step(w: Locks, dt: number, level: (x: number, z: number) => number) {
    this.t += dt; const c = w.chamber(1), v = lift(this.t); swing(this.leaves, w, F); lie(this.row, w.level(1), this.t);
    this.boats.forEach((b, i) => {
      const [tx, tz, tr] = CRAFT[i].to, way: [number, number, number][] = [[MID, 90, 0], [MID, 61, 0], [MID, 34, 0], [tx * 0.8, tz + (tx < 0 ? 22 : 26), tx < 0 ? 0.9 : -0.9], [tx, tz, tr > 3 ? -PI : tr]], may = b.i === 0 ? this.next === i && c.low > 0.98 : b.i === 1 ? c.low > 0.98 || b.z < 66 : b.i === 2 ? c.high > 0.98 || b.z < 50 : b.i < 5, p = way[Math.min(b.i, 4)], dx = p[0] - b.x, dz = p[1] - b.z, d = Math.hypot(dx, dz);
      if (b.i < 5) { b.v += Math.max(-dt * 1.2, Math.min(dt * (0.5 + this.tow), (may ? Math.min(2.4 + 3.2 * (b.i < 2 ? this.tow : 0), (b.i ? 0.3 : 1.6) + d * 0.4) : 0) - b.v)); const s = Math.min(d, b.v * dt); if (d > 1e-4) { b.x += (dx / d) * s; b.z += (dz / d) * s; } b.ry += Math.max(-0.25 * dt, Math.min(0.25 * dt, ((p[2] - b.ry) * b.v) / Math.max(1.5, d))); if (may && d < (b.i ? 0.3 : 3)) { b.i++; if (b.i === 2 && this.next === i) this.next = -1; } }
      const q = this.sway?.i === i ? this.sway : null, [x, z] = F.out(b.x + (q?.x ?? 0), b.z); b.m.to(x, Math.max(level(x, z), 72.6) + 0.03 * Math.sin(this.t * 0.7 + i * 2), z, F.ry + b.ry, 0, 0.012 * Math.sin(this.t * 0.9 + i) + (q?.roll ?? 0));
    });
    this.tubs.forEach(([m, l], i) => { const [x, z] = F.out(ONE.yes[0] - 0.2, ONE.yes[1] + sides[i] * 3.2), y = q + 0.14 + (i ? 1 - v : v) * (RISE - 0.14); m.to(x, y, z, F.ry); const top = q + 12.2, h = top - y - 2.6; l.tall = h; l.to(x, top - 0.001 * (h % 1), z, F.ry); });
  }
}

/** The Second, Weighhouse: quays, two terraces, houses, a lock and the falls. */
export function* second(kit: Get): Generator<void, Notes> { const P = notes(), use = using(kit, 'stair.2.walls', FRAMES[1]); next(use, 2); yield; solids(use('stair.2.houses'), 2); yield; hung(use, 2); yield; const k = kit('city.2'); wallOf(k, 2); flight(k, 2); yield; treads(use('stair.2.walls'), 2); lookout(use('stair.2.walls')); wardrobe(kit('the wardrobe')); return P; }
