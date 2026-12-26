// The Sixth, Hourwater, as one walks about in it. Left: steps worn hollow, the house of the bell, everything a little crooked. Right: one straight edge, posts with numbers at equal distances, the guild hall and the note office. In the middle, on their own stone, the Twelve Handles, and beside it the Lily. What moves is at the end: `Hourwater`.
import type { Kit } from '../../../models/kit';
import type { Here } from '../../../world/contract';
import type { Mover } from '../../../world/movers';
import { DAY } from '../../../render/ink';
import { hung, type Get, type Notes, notes, solids, using } from './breadwater';
import { flight, rear, wallOf } from './city';
import { treads } from './climb';
import { bench, line, post, sacks } from './dress';
import { bell, DARK, float, hour, hull, inFrame, lantern, lanternAt, leaf, lines, OILED, piece, PIECES, pole, shine, STONE, WOOD } from './hourwater';
import { block, DRY, drain, lanes, OLD, parapet, pave, PI, rim, slope, wall } from './lay';
import { backOf, BELL, FLOATS, FRAMES, GUILD, LILY, PIER, QUAY, SIX, square, squareAt, THICK, WADE, X } from './plan';
import { weirOf } from './wet';
import type { Locks } from './water';

const F = FRAMES[5], W = F.b.wide / 2, L = F.b.len / 2, Q = SIX.quay, BEDS = SIX.bed, H = PI / 2, Z0 = -L - 1, Z1 = L;
/** The quay of one bank: the wall over the water, its rim, the paving, and the ground the houses stand on. */
function quay(k: Kit, s: -1 | 1) {
  const x = X(s, 0, 2 * W), face = s < 0 ? 'e' : 'w', back = backOf(6, s), [a, b] = s < 0 ? [x - back, x] : [x, x + back], runs: [number, number][] = s < 0 ? [[Z0, WADE.z0], [WADE.z1, Z1]] : [[Z0, Z1]]; block(k, a, b, Z0, Z1 + THICK, BEDS - 8, Q); for (const [z0, z1] of runs) { wall(k, face, x, z0, z1, BEDS, Q, SIX.water, { rung: s < 0 ? [34, 58] : [-52, 40] }); rim(k, face, x, z0, z1, Q); }
  const [p, q] = s < 0 ? [x - 4.6, x - 0.9] : [x + 0.9, x + 4.6]; pave(k, p, q, Z0, Z1, Q, s < 0 ? OLD : DRY, 'setts'); for (const [z0, z1] of s < 0 ? [[Z0, BELL.z - 9], [BELL.z + 9, Z1]] /* there the foot of the tower stands, and in it is the well */ : [[Z0, Z1]]) k.g.box(11.3, 0.3, z1 - z0, s < 0 ? 0x94907f : 0x9d9886, x + s * 10.25, Q - 0.31, (z0 + z1) / 2); drain(k, x + s * 4.3, Z0 + 2, Z1 - 1, Q, x, z => s < 0 && Math.abs(z - BELL.z) < 11);
}
/** The wide steps of the left bank, down to the bed. Three ways have been walked into them, deeper in the middle. */
function wade(k: Kit) {
  const { z0, z1, n, tread, rise } = WADE, g = k.g, ways = [-24.5, -9, 6.5], m = 16, d = (z1 - z0) / m, C = [0xb3ae9d, 0xaaa594, 0xbab5a4, 0xa39e8e], low = [0x86836f, 0x7d7a68, 0x8f8b77]; slope(k, 'w', -W + (n * tread) / 2, (z0 + z1) / 2, Q - n * rise, z1 - z0, n * tread, n * rise);
  for (let i = 0; i < n; i++) { const top = Q - (i + 1) * rise + rise * 0.5, x = -W + (i + 0.5) * tread; for (let j = 0; j < m; j++) { const z = z0 + (j + 0.5) * d, w = Math.min(...ways.map(v => Math.abs(z - v))), dip = w < 1.3 ? 0.09 : w < 2.6 ? 0.045 : 0; g.box(tread - 0.02, top - dip - (BEDS - 0.6), d - (j % 3 ? 0.02 : 0.05), dip > 0.05 ? 0xcac4b0 : (top < SIX.water + 0.3 ? low : C)[(i * 3 + j * 5) % (top < SIX.water + 0.3 ? 3 : 4)], x, BEDS - 0.6, z); } }
}
/** The steps of the right bank: straight, along the wall, with a rail. */
function pier(k: Kit) { const { x, z0, z1, wide } = PIER, g = k.g, n = 17, d = (z1 - z0) / n, r = (Q - 119) / n; slope(k, 'n', x, (z0 + z1) / 2, 119, wide - 0.2, z1 - z0, Q - 119); for (let i = 0; i < n; i++) { const top = Q - (i + 1) * r + r * 0.55; g.box(wide, top - BEDS + 0.4, d - 0.02, i % 2 ? 0xb3ae9d : 0xbab5a4, x, BEDS - 0.4, z0 + (i + 0.5) * d); if (i % 4 === 1) g.box(wide + 0.04, 0.08, 0.1, 0xf2ead2, x, top - 0.05, z0 + (i + 1) * d - 0.03); } }

/** The guild hall and the note office: seven windows, seven windows, and not one shutter that hangs lower than the others. */
function guild(k: Kit) {
  const g = k.g, x0 = W + 4.6, front = (z: number, len: number, deep: number, high: number, n: number, big: boolean) => { const x = x0 + deep / 2, m = n - 1, gap = (len - 2.4) / m; g.box(deep, high, len, big ? 0xe9e2cf : 0xe2dac4, x, Q, z); g.box(deep + 0.3, 0.7, len + 0.3, 0x9f9a89, x, Q, z); g.box(deep + 0.16, 0.24, len + 0.16, OILED, x, Q + 3.5, z); k.col(deep, high + 2, len, x, Q, z, { surf: 'wood' });
    for (let f = 0; f < (big ? 3 : 2); f++) for (let i = 0; i < n; i++) { if (!f && i === m / 2) continue; const u = z - (len - 2.4) / 2 + i * gap, v = Q + 1.25 + f * 2.75; g.box(0.12, 1.5, 0.96, 0x4a3b34, x0 - 0.02, v, u); /* those of the hall move, all of them at once: play/downriver.ts */ if (!big || !f) for (const s of [-1, 1]) g.box(0.08, 1.56, 0.44, 0x5f7f7c, x0 - 0.1, v - 0.03, u + s * 0.72); g.box(0.26, 0.1, 1.9, OILED, x0 - 0.12, v - 0.12, u); if (f === 1 && i % 3 === 0) k.lit.box(0.05, 1.2, 0.7, 0xffc873, x0 - 0.09, v + 0.12, u); }
    g.box(0.3, 2.7, 1.9, OILED, x0 - 0.05, Q, z); g.box(0.16, 2.45, 1.5, big ? 0x3f5f5c : 0x6b5138, x0 - 0.18, Q, z); for (const s of [0, 1]) g.box(0.8 - s * 0.4, 0.16, 2.6, 0xb3ae9d, x0 - 0.5 + s * 0.2, Q + s * 0.16, z); inFrame(k, x, 0, z, 0, () => hull(k, Q + high - 0.25, { L: len / 2 + 1.3, B: deep / 2 + 1.2, h: big ? 3.5 : 2.6, sheer: 1, pinch: 0.12, cols: [0x4b4744, 0x544c46, 0x454445], strake: 0xc9a03e, n: 10 })); };
  front(GUILD.hall[0], GUILD.hall[1], 9.4, 9.6, 7, true); front(GUILD.office[0], GUILD.office[1], 8, 6.6, 5, false); /* the sign of the office: a note as large as a door, with nothing on it that one could read from here */ g.beam([x0, Q + 5.9, GUILD.office[0] + 3.4], [x0 - 1.7, Q + 5.9, GUILD.office[0] + 3.4], 0.1, DARK); g.box(0.08, 1.5, 0.9, 0xf4ecd8, x0 - 1.1, Q + 4.3, GUILD.office[0] + 3.4); g.box(0.1, 0.1, 0.6, 0x8c3f36, x0 - 1.1, Q + 5.3, GUILD.office[0] + 3.4);
  for (const [z, w] of [[GUILD.z0 + 2, 1.6], [-7.1, 1.8]]) { g.box(0.3, 3, w, STONE, x0 + 0.6, Q, z); } g.box(9, 0.3, 0.6, STONE, x0 + 4.5, Q, GUILD.z0 + 0.3);
}
/** What stands about on both quays, and on the wall to the Fifth. */
function dress(k: Kit, P: Notes) {
  const g = k.g, plant = (kind: string, x: number, z: number, y: number, s: number) => { const [a, b] = F.out(x, z); P.plants.push([kind, a, y - 0.1, b, s]); };
  // left: nothing stands straight, and everybody has left something lying
  for (const [z, t] of [[-62, 0.1], [-29.4, -0.2], [-10, 0.15], [13.2, -0.1], [30, 0.2], [52, -0.15]]) post(k, -W - 1.1, z, Q, H + t); for (const [z, a] of [[-20, 0.05], [2, -0.1], [22, 0.12], [40, -0.06]]) bench(k, -W - 3.6, z, Q, H + a); for (const [z, y] of [[26, 0], [27.1, 0], [26.5, 0.62], [46, 0], [47.2, 0]]) k.part('sackL', -W - 3.3, Q + y * 0.55, z, z, 1.05, [0xd8c8a0]);
  line(k, [-W - 4.3, Q + 4.6, -26], [-W - 1, Q + 4.2, -14], [0xf0e6d0, 0x9cb4bc, 0, 0xd9b07c, 0xf0e6d0]); line(k, [-W - 4.3, Q + 4.5, 34], [-W - 1, Q + 3.9, 45], [0xc9785a, 0xf0e6d0, 0xf0e6d0, 0x9cb4bc]); for (const z of [-14, 45]) g.box(0.12, 4.4, 0.12, WOOD, -W - 1, Q, z); for (const [z, s] of [[-58, 1.1], [16.5, 1.3], [60, 1]]) { plant(z > 0 ? 'broad' : 'blossom', -W - 3.2, z, Q, s); g.cyl(0.9, 1, 0.4, 9, 0x9d9789, -W - 3.2, Q, z); }
  for (const z of [-54, 19, 37, 63]) { g.cyl(0.26, 0.32, 0.9, 8, 0x8d887a, -W - 0.7, Q, z); k.colCyl(0.3, 0.9, -W - 0.7, Q, z, { surf: 'stone' }); }
  // right: a post every ten metres, each with its number of white strokes; benches and sacks lie in line
  for (let i = 0; i < 14; i++) { const z = -65 + i * 10; if (z > PIER.z0 - 2 && z < PIER.z1 + 1) continue; g.box(0.42, 1.05, 0.42, 0x4f4a42, W + 0.75, Q, z); g.box(0.46, 0.14, 0.46, 0xf6eedb, W + 0.75, Q + 0.86, z); for (let q = 0; q <= i % 4; q++) g.box(0.03, 0.34, 0.05, 0xf6eedb, W + 0.53, Q + 0.4, z - 0.12 + q * 0.08); k.col(0.42, 1.05, 0.42, W + 0.75, Q, z, { surf: 'stone' }); if (i % 2) post(k, W + 1.1, z + 5, Q, -H); }
  for (const z of [-60, -50, 24, 34, 44, 54]) bench(k, W + 3.7, z, Q, -H); for (const z of [-40, -36.6]) sacks(k, W + 3.2, z, Q, H, 3, 3); for (const z of [-55, -45, 29, 49]) { plant('pine', W + 3.3, z, Q, 0.62); g.box(1.3, 0.55, 1.3, 0xa9a493, W + 3.3, Q, z); }
  // the wall to the Fifth: two lanes for whoever hauls, and the parapet over the drop
  const w = weirOf(6), y = Q + 0.02; lanes(k, -W - 6, W + 6, [L + 2.6, L + 5.2], y + 0.02, () => false); parapet(k, 's', L + THICK, -W - 14, w.x0, Q, [[-W - 7, -W + 2]]); parapet(k, 's', L + THICK, w.x1, 64, Q); parapet(k, 's', L + THICK, 87, W + 14, Q); for (const [x, t] of [[-W + 10, 0], [-6, 0], [40, 0], [104, 0]]) post(k, x, L + 1.2, Q, t);
}
/** How high the water has stood: posts that stand in the bed beside the bridges, with a ring for each of its three marks. */
function dolphins(k: Kit) { const g = k.g; for (const [x, z] of [[-77.5, -5.4], [-115.4, -20], [-1.4, 27], [41, 34.8], [84.8, 32.4], [115, 25.8], [132.4, 9], [-131, -32.2]]) { g.cyl(0.3, 0.34, 9.6, 8, 0x6a5644, x, BEDS - 0.4, z); g.cyl(0.36, 0.36, 0.2, 8, 0xf6eedb, x, BEDS + 9.2, z); for (const [v, c] of [[119, 0x7f9cae], [123, 0xf6eedb], [124.6, 0xd9a441]]) g.cyl(0.36, 0.36, 0.16, 8, c, x, v, z); k.colCyl(0.34, 9.6, x, BEDS, z, { surf: 'wood' }); } }

const ids = { bell: 'the bell', shine: 'its shine', lantern: 'the lantern', board: 'the board', afar: 'the Lily from afar', pole: 'the pole', left: 'the left bridge', right: 'the right bridge', leaf: (i: number) => 'leaf ' + i, piece: (i: number) => 'piece ' + i };
function moving(kit: Get) { const make = (id: string, f: (k: Kit) => void) => { const k = kit(id); k.loose = true; k.at(0, 0, 0, 0); /* round its own middle it would lie in four squares, and be four things to draw */ k.asOne(() => f(k)); }; make(ids.bell, k => bell(k, 0, 0, 0)); make(ids.shine, shine); make(ids.lantern, k => lantern(k, 0, 0, 0)); make(ids.board, lines); make(ids.afar, k => { k.asOne(() => { for (let i = 0; i < 8; i++) inFrame(k, 0, 0, 0, -((i + 0.5) * PI) / 4, () => leaf(k, i % 4 === 1, i % 4 === 0, i === 4)); inFrame(k, 0, 0, 0, LILY.turn, () => lines(k)); }); k.cols.length = 0; }); make(ids.pole, pole); make(ids.left, k => float(k, FLOATS.left)); make(ids.right, k => float(k, FLOATS.right)); for (let i = 0; i < 8; i++) make(ids.leaf(i), k => { leaf(k, i % 4 === 1, i % 4 === 0, i === 4); const m = (LILY.inner + LILY.outer) / 2; k.col(LILY.outer - LILY.inner, 0.45, 5.4, m, LILY.deck - 0.45, 0, { dyn: true, surf: 'wood' }); if (i % 4 === 0) k.col(0.44, 0.5, 1.8, 7.7, LILY.deck, 1.95, { dyn: true, surf: 'wood' }); k.col(2.4, 0.45, 3, 7.3, LILY.deck - 0.45, 3.02, { dyn: true, surf: 'wood' }, -PI / 8); }); PIECES.forEach(([kind], i) => make(ids.piece(i), k => piece(k, kind))); }

export function* sixth(kit: Get): Generator<void, Notes> {
  const P = notes(), use = using(kit, 'stair.6.walls', F), back = kit('city.6'); rear(back, 6, (kind, x, y, z, s) => { const [a, b] = F.out(x, z); P.plants.push([kind, a, y - 0.1, b, s]); }, 1); yield; wallOf(back, 6); flight(back, 6); yield;
  const m = use('stair.6.marks'); m.asOne(() => hour(m, true)); yield; /* one piece for the whole of it: in squares it was thirty things to draw */ const k = use('stair.6'); k.asOne(() => { quay(k, -1); quay(k, 1); wade(k); pier(k); }); yield; k.asOne(() => { guild(k); dress(k, P); dolphins(k); }); yield; solids(use('stair.6.houses'), 6); yield; for (const n of ['stair.6']) use(n).asOne(() => hung(use, 6)); yield; const t = use('stair.6.walls'); treads(t, 6); treads(t, 7); t.at(F.b.x, F.b.z, F.ry, 0); yield;
  { const bed = use('stair.6'); block(bed, -W, W, Z0, L + 1, BEDS - 8, BEDS); bed.asOne(() => bed.g.box(2 * W, 0.3, L + 1 - Z0, 0x5d5f52, 0, BEDS - 0.3, (Z0 + L + 1) / 2)); }
  moving(kit); yield; const peg = (kind: 'basin' | 'bell', x: number, z: number, yy: number) => { const [a, b] = F.out(x, z); P.pegs.push({ kind, n: 6, at: [a, b, 0, yy] }); }; k.at(F.b.x, F.b.z, F.ry, 0); k.asOne(() => { k.part('sluice', 47, Q, L + 6, 0); k.part('gauge', -W + 0.3, SIX.water, 16, H); }); peg('basin', 47, L + 5, Q); peg('bell', -W - 0.8, 16, Q); return P;
}

/** One piece on the board: the square it belongs to, where it is now (counted from the middle of the board, in its frame), and how fast it goes. */
export interface Floating { m: Mover; kind: 'gate' | 'boat'; i: number; j: number; x: number; z: number; vx: number; vz: number; ry: number }
/** Everything of the Sixth that moves. `t` runs in the sim. */
export class Hourwater {
  pieces: Floating[]; t = 0; /** from 0 to 1: how full the bell is. Null: the clock says it */ full: number | null = null; /** how far the bell leans to the river, 0 to 1 */ lean = 0; /** a swell that goes over the Lily: how high, and where it comes from (radians in the frame of the basin) */ swell = 0; from = 0;
  /** the pole: it lies in its fork as long as `held` is false; whoever takes it sets it down himself (`to`) */ pole: Mover; held = false; private bell: Mover; private light: Mover; private lantern: Mover; private board: Mover; private afar: Mover; private floats: Mover[]; private leaves: Mover[]; private ball = -1;
  constructor(here: Here) { const g = (id: string) => here.mover(id), p = LILY.pitch; this.pole = g(ids.pole); this.bell = g(ids.bell); this.light = g(ids.shine); this.lantern = g(ids.lantern); this.board = g(ids.board); this.afar = g(ids.afar); this.floats = [g(ids.left), g(ids.right)]; this.leaves = Array.from({ length: 8 }, (_, i) => g(ids.leaf(i))); this.pieces = PIECES.map(([kind, i, j, ry], n) => ({ m: g(ids.piece(n)), kind, i, j, x: i * p, z: j * p, vx: 0, vz: 0, ry })); }
  at(i: number, j: number) { return this.pieces.find(q => q.i === i && q.j === j); }
  /** Sends a piece to another square. It rides over the planks between, and settles there. False: there is no such square, or somebody is on it. */
  send(q: Floating, i: number, j: number) { if (!square(i, j) || this.at(i, j)) return false; q.i = i; q.j = j; return true; }
  /** The middle of a square, for whoever stands on the board or draws a mark there. */
  spot(i: number, j: number) { return F.out(...squareAt(i, j)); }
  step(w: Locks, dt: number) {
    const t = (this.t += dt), y = w.level(6), [X0, Z0] = F.out(0, 0), [cx, cz] = SIX.lily, [LX, LZ] = F.out(cx, cz), bob = (a: number) => 0.022 * Math.sin(t * 0.8 + a) + this.swell * 0.16 * Math.sin(t * 1.9 - 1.6 * Math.cos(a - this.from));
    this.floats.forEach((m, i) => m.to(X0, y + 0.012 * Math.sin(t * 0.6 + i * 2), Z0, F.ry)); this.board.to(LX, y + 0.4 * bob(0), LZ, F.ry + LILY.turn); this.afar.to(LX, y, LZ, F.ry);
    /* the leaves breathe: one goes out while its neighbours come in, so every joint opens and shuts */ this.leaves.forEach((m, i) => { const a = ((i + 0.5) * PI) / 4, o = 0.09 + 0.09 * Math.sin(t * 0.8 + (i % 2) * PI + i * 0.35), [x, z] = F.out(cx + Math.cos(a) * o, cz + Math.sin(a) * o); m.to(x, y + bob(a), z, F.ry - a, 0, 0.011 * Math.sin(t * 0.8 + a * 2) + this.swell * 0.03 * Math.cos(t * 1.9 - a)); });
    if (!this.held) { const a = 4.5 * PI / 4, l = this.leaves[4], r = 7.6, u = -1.85; this.pole.to(l.x + r * Math.cos(-l.ry) - u * Math.sin(-l.ry), l.y + LILY.deck + 0.63, l.z + r * Math.sin(-l.ry) + u * Math.cos(-l.ry), F.ry - a); }
    const c = Math.cos(LILY.turn), s = Math.sin(LILY.turn), p = LILY.pitch; this.pieces.forEach((q, n) => { const ax = q.i * p - q.x, az = q.j * p - q.z, d = Math.hypot(ax, az), pull = Math.min(d, 0.5) * 3.2; q.vx += ((d ? (ax / d) * pull : 0) - q.vx * 2.1) * dt; q.vz += ((d ? (az / d) * pull : 0) - q.vz * 2.1) * dt; q.x += q.vx * dt; q.z += q.vz * dt; const over = (v: number) => { const e = Math.abs(((((v / p + 0.5) % 1) + 1) % 1) - 0.5); return Math.max(0, 1 - (0.5 - e) * p / 0.4); }, up = 0.19 * Math.max(over(q.x), over(q.z)), sway = 0.03 * Math.sin(t * 1.1 + n * 1.7) + this.swell * 0.12 * Math.sin(t * 2.1 + n), wx = Math.sin(t * 0.5 + n * 2.4) * 0.05, wz = Math.cos(t * 0.43 + n) * 0.05, [x, z] = F.out(cx + (q.x + wx) * c + (q.z + wz) * s, cz + (q.z + wz) * c - (q.x + wx) * s); q.m.to(x, y + up + 0.6 * bob(n), z, F.ry + LILY.turn + q.ry + 0.12 * Math.sin(t * 0.21 + n), sway - q.vz * 0.12, 0.03 * Math.cos(t * 0.9 + n * 2.1) + q.vx * 0.12); });
    const now = this.full ?? DAY.hour % 1, [bx, bz] = F.out(BELL.x, BELL.z); /* on the hour it empties itself, and the lantern sinks: the water needs a breath for that */ this.ball = this.ball < 0 || now > this.ball ? now : Math.max(now, this.ball - dt / 2.4); this.lantern.to(bx, lanternAt(this.ball) + 0.05 * Math.sin(t * 1.3), bz, F.ry); for (const m of [this.bell, this.light]) m.to(bx, SIX.bell.pin, bz, F.ry, 0, -SIX.bell.lean * this.lean);
  }
  private close: boolean | null = null; private dark: { castShadow: boolean }[] = [];
  /** The light on the bell goes with the day. And from the quays, a hundred metres off, nobody sees a leaf breathe: from there the Lily is one thing to draw instead of nine, and the pieces on it throw no shadow. */
  look(eye: { x: number; z: number }) { const show = (m: Mover, on: boolean) => { if (m.mesh && m.mesh.visible !== on) m.mesh.visible = on; }; show(this.light, DAY.hour > 5.6 && DAY.hour < 19.6); const [x, z] = F.out(...SIX.lily), near = Math.hypot(eye.x - x, eye.z - z) < 56; if (near === this.close) return; this.close = near; for (const m of [this.board, ...this.leaves]) show(m, near); show(this.pole, near); show(this.afar, !near); if (!this.dark.length) for (const q of this.pieces) q.m.mesh?.traverse(o => { if (o.castShadow) this.dark.push(o); }); for (const o of this.dark) o.castShadow = near; }
}
