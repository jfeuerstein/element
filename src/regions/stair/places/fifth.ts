// The Fifth, Blueing: the dyers. Its quays and houses stand with the Fourth, over whose upper wall one comes in (breadwater.ts); here is what makes it theirs: the water that has the colour of the day, the cloth that hangs right across the basin, rafts, vats, and the four pools by the lock wall in which the water gets clear again.
import type { Kit } from '../../../models/kit';
import type { Here } from '../../../world/contract';
import type { Mover } from '../../../world/movers';
import { DAY } from '../../../render/ink';
import { type Get, type Notes, notes, using } from './breadwater';
import { bench, post } from './dress';
import { float, SILVER } from './hourwater';
import { block, PI, rim, slope, wall } from './lay';
import { BED, FIVE_AT as V, FRAMES, QUAY } from './plan';
import { levelOf } from './wet';
import type { Locks } from './water';
type P3 = [number, number, number];
const F = FRAMES[4], W = F.b.wide / 2, L = F.b.len / 2, LEVEL = F.b.level, Q = LEVEL + QUAY - 0.03, BEDS = LEVEL - BED, WOOD = 0x65503f, DARK = 0x4a3b30, ROPE = 0xb39a6c, STONES = [0xb3ae9d, 0xa9a493, 0xbab5a4];
/** What is in the water, by day from Sunday on: nothing, madder on Monday, blue, onion skin, green on Thursday, a blue one can hardly see through, plum. */
export const DYES: readonly (readonly [r: number, g: number, b: number, k: number])[] = [[0, 0, 0, 0], [0.42, 0.1, 0.13, 0.72], [0.07, 0.2, 0.5, 0.75], [0.52, 0.3, 0.09, 0.7], [0.13, 0.33, 0.16, 0.7], [0.05, 0.11, 0.36, 0.8], [0.32, 0.13, 0.32, 0.7]];

/** Cloth from a line down, wet and heavy: three wide and four long, so that it can swing. `a`, `b`: the ends of its upper edge. */
function sheet(k: Kit, a: P3, b: P3, h: number, c: number, swing = 0.16) { const at = k.cloth.p.length, n = 4, m = 3, p = (t: number, r: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - (h * r) / n - (r ? 0.07 * Math.sin(t * PI * 2 + r) : 0), a[2] + (b[2] - a[2]) * t]; for (let r = 0; r < n; r++) for (let i = 0; i < m; i++) { const q = [p(i / m, r + 1), p((i + 1) / m, r + 1), p((i + 1) / m, r), p(i / m, r)]; k.cloth.quad(q[0], q[1], q[2], q[3], c); k.cloth.quad(q[1], q[0], q[3], q[2], c); } k.hangs(at, a[1], swing); }
/** Masts in the bed and lines from house to house over the water. Each line has one colour, which grows paler from the left bank to the right: that is the way the cloth goes. */
const MASTS = [-35.5, 0.5, 36], LINES: [z: number, tones: number[]][] = [[-23, [0x24487c, 0x2f5f96, 0x4c7fae, 0x86aecb]], [-12, [0xb5792a, 0xd19a3e, 0xe0b765, 0xecd6a0]], [-1, [0x2a5288, 0x3a6fa6, 0x6b9cc0, 0xb4cfdc]], [10, [0x8e3340, 0xb04a4c, 0xc97a70, 0xe2b4a2]], [21, [0x2f5f96, 0x4c7fae, 0x86aecb, 0xdbe6e6]]];
export function hang(k: Kit) {
  const g = k.g, top = Q + 10.6; for (const [z] of LINES) for (const x of MASTS) { g.cyl(0.24, 0.34, top + 1.4 - BEDS, 7, WOOD, x, BEDS, z); g.beam([x, top, z - 1], [x, top, z + 1], 0.16, WOOD); g.cyl(0.36, 0.36, 0.3, 7, 0xe8dcbd, x, LEVEL + 1.7, z); k.colCyl(0.32, top - BEDS, x, BEDS, z, { surf: 'wood' }); }
  LINES.forEach(([z, tones], n) => { const P = [-W - 3.7, ...MASTS, W + 3.7]; for (let s = 0; s < 4; s++) { const a = P[s], b = P[s + 1], sag = 1.5, at = (t: number): P3 => [a + (b - a) * t, top - 0.1 - Math.sin(t * PI) * sag - (s === 0 ? (1 - t) * 1.6 : s === 3 ? t * 1.6 : 0), z]; for (let i = 0; i < 8; i++) g.beam(at(i / 8), at((i + 1) / 8), 0.06, ROPE);
    const m = 4; for (let i = 0; i < m; i++) { if ((i * 5 + s * 3 + n * 2) % 7 === 0) continue; const w = 5.6 + ((i * 3 + n) % 3) * 0.7, t0 = (i + 0.5) / m - w / 2 / (b - a), t1 = t0 + w / (b - a), h = 4.6 + ((i * 7 + s * 5 + n * 3) % 5) * 0.55; sheet(k, at(Math.max(0.03, t0)), at(Math.min(0.97, t1)), h, tones[s]); } } });
}

/** The terrace by the lock wall with the four pools: curbs one can sit on, water a foot below their edge, over each a roller on two posts and beside it the strip of cloth that says how blue. From one to the next the water runs through a notch, and from the last one, clear, back over the edge. */
function pools(k: Kit) {
  const g = k.g, { x0, x1, z0, z1 } = V.terrace, z = V.z, [hw, hd] = V.open, top = Q, xs = V.pools, foot = BEDS - 6, curb = V.curb;
  // the ground: before the row, behind it, between the pools; the pools have a floor of their own, waist deep
  block(k, x0, x1, z0, z - hd, foot, top); block(k, x0, x1, z + hd, z1, foot, top); const cuts = [x0, ...xs.flatMap(x => [x - hw, x + hw]), x1]; for (let i = 0; i < cuts.length; i += 2) block(k, cuts[i], cuts[i + 1], z - hd, z + hd, foot, top); block(k, x0 + 1, x1 - 1, z - hd, z + hd, foot, top - 0.9);
  wall(k, 'n', z0, x0, x1, BEDS, top, LEVEL, { rung: [V.ladder] }); wall(k, 'w', x0, z0, z1, BEDS, top, LEVEL); wall(k, 'e', x1, z0, z1, BEDS, top, LEVEL); rim(k, 'n', z0, x0, x1, top); g.box(x1 - x0, 0.3, z1 - z0, 0x8f8a7c, (x0 + x1) / 2, top - 0.31, (z0 + z1) / 2);
  const nx = 12, nz = 4, sx = (x1 - x0) / nx, sz = (z1 - z0) / nz; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) g.box(sx - 0.05, 0.05, sz - 0.05, [0xb9b4a2, 0xada896, 0xc2bdab, 0x9fa7a6][(i * 5 + j * 3) % 4], x0 + (i + 0.5) * sx, top - 0.02, z0 + (j + 0.5) * sz);
  xs.forEach((x, i) => { const c = V.blues[i], y = top + curb - 0.35, b = 0.3; g.box(2 * hw + 0.1, 0.05, 2 * hd + 0.1, c, x, y - 0.05, z); for (const [dx, dz, w] of [[-0.5, -0.3, 0.7], [0.35, 0.25, 0.9], [0.7, -0.45, 0.4]]) g.box(w, 0.012, 0.06, [0x6f93c0, 0x86b0d0, 0xb7d6e4, 0xeaf5f4][i], x + dx, y, z + dz);
    for (const s of [-1, 1]) { k.solid(2 * hw + 2 * b, curb, b, STONES[(i + s + 1) % 3], x, top, z + s * (hd + b / 2), { surf: 'stone' }); k.solid(b, curb, 2 * hd, STONES[(i + 1) % 3], x + s * (hw + b / 2), top, z, { surf: 'stone' }); /* below the edge the stone has taken the colour */ g.box(2 * hw, 0.3, 0.03, c, x, y, z + s * (hd - 0.01)); g.box(0.03, 0.3, 2 * hd, c, x + s * (hw - 0.01), y, z);
      const px = x + s * V.post; g.box(0.18, 2.5, 0.18, WOOD, px, top, z); for (const e of [-1, 1]) g.beam([px, top + 0.9, z + e * 0.1], [px, top + 0.05, z + e * 0.72], 0.1, WOOD); g.box(0.3, 0.16, 0.3, DARK, px, top + 2.42, z); k.col(0.22, 2.5, 0.22, px, top, z, { surf: 'wood', climb: false }); }
    /* the strip on the right post, at the height of one's eyes, for whoever stands on the side of the wall */ { const px = x + V.post; g.box(0.36, 0.06, 0.06, DARK, px, top + 1.92, z + 0.13); g.quad([px - 0.15, top + 1.02, z + 0.14], [px + 0.15, top + 1.02, z + 0.14], [px + 0.15, top + 1.92, z + 0.14], [px - 0.15, top + 1.92, z + 0.14], c); g.box(0.36, 0.05, 0.05, DARK, px, top + 1.0, z + 0.14); }
    /* a notch, a wooden lip, and a thread of water to the next one */ const a = x + hw, e = i < 3 ? xs[i + 1] - hw : x1 + 0.1; g.box(e - a, 0.1, 0.4, WOOD, (a + e) / 2, top + curb - 0.14, z - 0.4); k.lit.box(e - a + 0.1, 0.03, 0.22, i > 1 ? 0xe4f2f2 : [0x7fa6cc, 0xa9cbe0][i], (a + e) / 2, top + curb - 0.04, z - 0.4); if (i === 3) k.lit.box(0.06, 3, 0.24, 0xf2fbfa, e + 0.05, LEVEL - 1, z - 0.4); });
  // a stair along its front, down to the water and the stage on which they rinse
  { const n = 14, d = 0.44, x = V.stair, r = (Q - 109.4) / n; slope(k, 'w', x + (n * d) / 2, z0 - 0.9, Q - n * r, 1.7, n * d, n * r); for (let i = 0; i < n; i++) g.box(d - 0.02, Q - (i + 1) * r + r * 0.6 - BEDS, 1.7, STONES[i % 3], x + (i + 0.5) * d, BEDS, z0 - 0.9); block(k, x - 1.6, x, z0 - 1.75, z0, foot, top); g.box(1.6, Q - BEDS, 1.75, STONES[1], x - 0.8, BEDS, z0 - 0.88); }
  // the line at the end: two posts and a rope on the edge of the wall, with the gorge and the sky behind it
  { const [a, b] = V.line.x, zz = V.line.z, h = V.line.h; for (const x of [a, b]) { g.box(0.2, h + 0.3, 0.2, WOOD, x, top, zz); g.beam([x, top + h - 0.6, zz], [x + (x === a ? 0.6 : -0.6), top + h, zz], 0.09, WOOD); g.box(0.5, 0.24, 0.5, 0x97917f, x, top, zz); k.col(0.24, h, 0.24, x, top, zz, { surf: 'wood', climb: false }); } g.tube([[a, top + h, zz], [(a + b) / 2, top + h - 0.07, zz], [b, top + h, zz]], 0.025, 0.025, 5, ROPE); }
}
/** On the quays: vats, madder and onion skins, poles; and along the walls what every day has left on them. */
function yard(k: Kit) {
  const g = k.g, vat = (x: number, z: number, c: number, r = 1.05) => { g.lathe([[r * 0.86, 0], [r, 0.5], [r, 1.05], [r - 0.1, 1.05], [r - 0.12, 0.86]], 12, [WOOD, 0x74604c], x, Q, z); g.cyl(r - 0.1, r - 0.1, 0.03, 12, c, x, Q + 0.86, z); for (const y of [0.24, 0.8]) g.cyl(r + 0.03, r + 0.03, 0.09, 12, DARK, x, Q + y, z, false); g.beam([x - 0.3, Q + 0.5, z - 0.3], [x + 0.7, Q + 2.1, z + 0.5], 0.07, 0xb08f68); k.colCyl(r, 1.05, x, Q, z, { surf: 'wood' }); };
  for (const [s, z, c] of [[-1, 10, 0x2a5288], [-1, 13, 0x8e3340], [-1, 16.2, 0xb5792a], [1, -6, 0x2f5f96], [1, -9.2, 0x3f7a4c], [1, 22, 0x7a4a6a], [1, 25.2, 0x2a5288]] as const) vat(s * (W + 2.5), z, c); for (const [s, z, c] of [[-1, 19.4, 0x9a4038], [-1, 6.6, 0xc98a3a], [1, -12.4, 0xc98a3a], [1, 18.8, 0x9a4038]] as const) { g.blob(0.75, c, s * (W + 2.9), Q + 0.1, z, 0.6, 0.2, 1); k.part('basket', s * (W + 1.8), Q, z + 0.6, z, 1.1, [ROPE]); }
  /* six stripes on every wall over the water, faded, one over the other: whoever knows the week can read off them how high it stood */ const T = [0x6f86a6, 0xa9787a, 0xb99a6a, 0x7f9a80, 0x5f769c, 0x94809a]; for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const a = -L + 1 + i * 8, b = Math.min(a + 7.9, 27.6); for (let j = 0; j < 6; j++) { const y = LEVEL - 3.6 + j * 0.84 + 0.1 * Math.sin(i * 1.7 + j), h = 0.34 + 0.16 * ((i * 3 + j * 5) % 3), x = s * (W - 0.1), q: P3[] = [[x, y, a], [x, y, b], [x, y + h, b], [x, y + h * 0.8, a]]; if (s < 0) g.quad(q[1], q[0], q[3], q[2], T[j]); else g.quad(q[0], q[1], q[2], q[3], T[j]); } }
  for (const [s, z] of [[-1, 2], [-1, -14], [1, 4], [1, -18], [1, 14]] as const) post(k, s * (W + 1), z, Q, (-s * PI) / 2); bench(k, -W - 3.4, 23.4, Q, PI / 2); bench(k, W + 3.4, 9, Q, -PI / 2); for (const x of [V.terrace.x0 + 1.2, V.terrace.x1 - 0.8]) post(k, x, V.terrace.z0 + 0.9, Q, PI);
}
const ids = { rafts: 'the dye rafts', stage: 'the washing stage', roller: (i: number) => 'roller ' + i };
function moving(kit: Get) {
  const make = (id: string, f: (k: Kit) => void) => { const k = kit(id); k.loose = true; k.at(0, 0, 0, 0); k.asOne(() => f(k)); };
  make(ids.rafts, k => { float(k, V.rafts); const g = k.g; V.rafts.slice(1).forEach(([bx, bz], i) => { const [ax, az] = V.rafts[i], n = 3; for (let q = 0; q < n; q++) { const t = (q + 0.5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t, a = Math.atan2(bx - ax, bz - az), o = (q + i) % 2 ? 1 : -1; g.push(x, 0, z, a); g.box(1.9, 0.5, 3.4, 0x6a5644, o * 2.4, 0.0, 0); for (let u = 0; u < 4; u++) g.box(0.44, 0.09, 3.6, SILVER[(u + q) % 4], o * 2.4 + (u - 1.5) * 0.47, 0.46, 0); g.lathe([[0.62, 0], [0.7, 0.8], [0.62, 0.8], [0.6, 0.66]], 10, WOOD, o * 2.5, 0.55, -0.7); g.cyl(0.62, 0.62, 0.03, 10, [0x2f5f96, 0x9a4038, 0xc98a3a][(q + i) % 3], o * 2.5, 1.2, -0.7); g.box(0.9, 0.4, 0.8, [0xe8dcbd, 0x86aecb, 0xc97a70][(q * 2 + i) % 3], o * 2.5, 0.55, 0.8); g.pop(); k.col(2, 0.5, 3.5, x + Math.cos(a) * o * 2.4, 0.05, z - Math.sin(a) * o * 2.4, { dyn: true, surf: 'wood' }, a); } }); });
  make(ids.stage, k => { const g = k.g, [w, d] = V.stage.size; for (let i = 0; i < 7; i++) g.box(w, 0.09, d / 7 - 0.03, SILVER[(i * 3) % 4], 0, 0.46, -d / 2 + ((i + 0.5) * d) / 7); for (const s of [-1, 1]) g.box(1, 0.6, d - 0.3, 0x6a5644, s * (w / 2 - 0.9), -0.1, 0); for (const x of [-2, 0.4, 2.6]) { g.lathe([[0.4, 0], [0.48, 0.42], [0.4, 0.42]], 9, WOOD, x, 0.55, -0.7); g.cyl(0.4, 0.4, 0.03, 9, 0x86aecb, x, 0.88, -0.7); } k.col(w, 0.5, d, 0, 0.05, 0, { dyn: true, surf: 'wood' }); });
  for (let i = 0; i < 4; i++) make(ids.roller(i), k => { const g = k.g; g.push(0, 0, 0, 0, 0, PI / 2); g.cyl(0.11, 0.11, V.post * 2 + 0.1, 8, 0x8a6c4c, 0, -V.post - 0.05, 0); g.pop(); for (let q = 0; q < 3; q++) g.beam([V.post + 0.16, -0.3 * Math.cos((q * PI) / 3), -0.3 * Math.sin((q * PI) / 3)], [V.post + 0.16, 0.3 * Math.cos((q * PI) / 3), 0.3 * Math.sin((q * PI) / 3)], 0.06, WOOD); });
}
export function* fifth(kit: Get): Generator<void, Notes> { const P = notes(), use = using(kit, 'stair.5.stones', F), k = use('stair.5.yard'); k.asOne(() => pools(k)); yield; k.asOne(() => yard(k)); yield; const h = use('stair.5.lines'); h.asOne(() => hang(h)); yield; moving(kit); return P; }

/** What moves in the Fifth, and the colour of its water. */
export class Blueing {
  t = 0; rafts: Mover; stage: Mover; rollers: Mover[]; /** how far each roller has turned, radians */ turn = [0, 0, 0, 0]; /** 0 Sunday to 6 Saturday. Null: the calendar says it */ day: number | null = null; private was = -1; private mix = [0, 0, 0, 0];
  constructor(private here: Pick<Here, 'mover'> & { t: { waters: { dye(of: string, r?: number, g?: number, b?: number, k?: number): void } } }) { const g = (id: string) => here.mover(id); this.rafts = g(ids.rafts); this.stage = g(ids.stage); this.rollers = [0, 1, 2, 3].map(i => g(ids.roller(i))); }
  step(w: Pick<Locks, 'level'>, dt: number) {
    const t = (this.t += dt), y = Math.max(w.level(5), BEDS + 0.7), [X, Z] = F.out(0, 0), [sx, sz] = F.out(...V.stage.at); this.rafts.to(X, y + 0.015 * Math.sin(t * 0.7), Z, F.ry); this.stage.to(sx, y + 0.02 * Math.sin(t * 0.8 + 1), sz, F.ry, 0.006 * Math.sin(t * 0.9), 0);
    this.rollers.forEach((m, i) => { const [x, z] = F.out(V.pools[i], V.z); m.to(x, Q + V.roller, z, F.ry, this.turn[i], 0); });
    /* the vats are emptied at five in the morning: then the new colour runs into the old one, for the time of a song */ const d = (((this.day ?? DAY.day - (DAY.hour < 5 ? 1 : 0)) % 7) + 7) % 7, to = DYES[d], q = this.was < 0 ? 1 : Math.min(1, dt / 12), m = this.mix; if (this.was === d && to.every((v, i) => v === m[i])) return; this.was = d; const near = to.every((v, i) => Math.abs(v - m[i]) < 0.005); for (let i = 0; i < 4; i++) m[i] = near ? to[i] : m[i] + (to[i] - m[i]) * q; const s = (v: number) => Math.round(v * 200) / 200; this.here.t.waters.dye(levelOf(5), s(m[0]), s(m[1]), s(m[2]), s(m[3]));
  }
  close() { this.here.t.waters.dye(levelOf(5)); }
}
