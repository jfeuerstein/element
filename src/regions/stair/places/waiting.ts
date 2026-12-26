// "Everybody arrives here. Then everybody waits." Who waits in the First, what they have with them, and the seven boats that lie in a line before the lock. In the frame of the basin; heights true. By day two dozen; by night those who have nowhere else to go, under blankets.
import type { Kit } from '../../../models/kit';
import type { V3 } from '../../../models/sdf';
import type { Mover } from '../../../world/movers';
import { sacks } from './dress';
import { type Crew, face, fem, kid, mill, old, type Person, wearing } from './folk';
import { basin, FRAMES, ONE, QUAY } from './plan';

const PI = Math.PI, H = PI / 2, W = basin(1).level, q = W + QUAY, C = ONE.court, DAY: [number, number] = [5.6, 21], P = (id: string, does: Person['does'], x: number, y: number, z: number, yaw: number, look: Person['look'], o: Partial<Person> = {}): Person => ({ id: 'wf.' + id, does, x, y, z, yaw, look, hours: DAY, ...o });
/** The line lies along the wall, bows to the lock: what it is, how far from the middle of the line, what is on it. */
const MID = -70, ROW = 64.6, LINE = [['pontoon', 26, 'bales'], ['sampan', 18, 'roof'], ['barge', 5.6, 'jars'], ['sampan', -6.6, 'rod'], ['sampan', -13.6, 'roof'], ['pontoon', -22, 'chairs'], ['sampan', -30, 'baskets']] as const, on = (i: number, dx: number) => MID + LINE[i][1] + dx;
/** The board with the numbers: where the places in the line are sold. */
export const SALE = [-78.6, 71.7] as const;
export const WAITING: Person[] = wearing([
  // the soup: somebody who holds up the next bowl, four who have come with their own
  P('soup', 'offer', -124.55, q, 14.5, H, mill(0, 1, { ...fem, stout: 1.14 }), { hours: [6.4, 20.6] }), P('next', 'queue', -122.7, q, 14.6, -H, face({ stout: 1.1 })), P('then', 'queue', -121.75, q, 14.95, -H - 0.25, face({ ...fem, ...old })), P('after', 'queue', -120.85, q, 15.55, -H - 0.5, face({ hat: 'cone', hatCol: 0xc9a868 })), P('small', 'queue', -120.2, q, 16.35, -H - 0.9, face({ ...kid, fem: 1 })),
  P('spoon', 'sit', -118.42, q, 2.3, H, face({ ...fem })), P('full', 'hunch', -116.78, q, 3.6, -H, face(old), { mood: 17 }),
  // three of one house, asleep on all they have
  P('father', 'lie', -115.20, q, 29.75, PI + 0.06, face({ skin: 0xb87a50, hair: 0x2a1d1c, beard: 'full' }), { under: 0x7a4a4a, hours: undefined }), P('child', 'lie', -116.10, q, 29.4, PI - 0.12, face({ ...kid, skin: 0xb87a50, hair: 0x2a1d1c }), { under: 0xc79a4c, hours: undefined }), P('mother', 'low', -117.25, q, 28.85, -0.35, face({ ...fem, skin: 0xa8704a, hair: 0x1c1416 }), { mood: 17, else: { does: 'lie', z: 29.5, yaw: PI + 0.1, under: 0x4d6a78 } }),
  // twelve chalk steps, and who gets their stone to the top first
  P('stone1', 'low', -113.95, q, 23.9, 0.1, face({ stout: 1.1 })), P('stone2', 'low', -113.75, q, 26.85, PI + 0.1, face({ ...fem })),
  P('hens', 'sit', -120.78, q, 23.1, H, face({ ...old, hat: 'cone', hatCol: 0xb99a5c }), { else: { does: 'lie', x: -119.5, z: 24.6, yaw: -H, under: 0x6b7a52 } }), P('counts', 'count', -111.35, q, 29.4, H, face({ ...fem, ...old })),
  // on the wall: whoever sells a place, whoever thinks about it, and those who watch their own boat not moving
  P('sells', 'offer', SALE[0] - 1.05, q, SALE[1] + 0.35, H + 0.25, face({ stout: 1.08, trim: 0xb5523f }), { else: { does: 'lie', x: SALE[0] - 0.4, z: SALE[1] + 1.5, yaw: -H, under: 0xa8653e } }), P('buys', 'stand', SALE[0] + 1.25, q, SALE[1] + 0.75, -H - 0.2, mill(3, 0, {})),
  P('rail1', 'lean', -96.4, C, 71.0, PI, face({ ...fem })), P('cart1', 'sit', -95.35, C + 0.7, 73.14, 0.12, face({})), P('cart2', 'sit', -94.55, C + 0.84, 72.98, 0.3, face(kid)), P('edge1', 'low', -71.4, q, 71.2, PI, face({})), P('edge2', 'low', -70.0, q, 71.2, PI + 0.25, face({ ...fem })),
  // on the boats. The first in the line is asleep
  P('first', 'lie', on(0, -0.4), W, ROW + 0.35, H, face({ stout: 1.12 }), { afloat: 0.46, under: 0x5b6e5e, hours: undefined }), P('barge', 'fold', on(2, 4.7), W, ROW, H, face({ ...fem, stout: 1.1 }), { afloat: 0.72 }), P('rod', 'sit', on(3, -1.2), W, ROW - 0.1, PI, face(old), { afloat: -0.02 }),
]);
export const FIRST: Crew = { people: WAITING, walkers: [], walks: [], frame: 1 };

/** What they have set down on the square: bundles, a game, a crate that talks. */
export function luggage(k: Kit) {
  const g = k.g, tied = (x: number, z: number, r: number, c: number, h = 0.72) => { g.blob(r, c, x, q + r * h * 0.86, z, h, 0.13, 2); const y = q + r * h * 1.72; g.blob(r * 0.2, c, x, y, z, 0.8, 0.05, 1); for (const s of [-1, 1]) g.beam([x, y, z], [x + s * r * 0.55, y + r * 0.16, z + s * r * 0.2], r * 0.24, c, r * 0.1); };
  tied(-117.25, 27.8, 0.5, 0x8a4a4a); tied(-116.20, 27.65, 0.44, 0x4d6a78); tied(-115.10, 27.7, 0.52, 0xb98a4c); tied(-118.10, 28.4, 0.33, 0x6b7a52); tied(-115.60, 27.0, 0.4, 0xa8653e, 0.8);
  for (const [x, z, c] of [[-115.23, 28.82, 0xd9cdb2], [-116.03, 28.77, 0xcfa86a], [-117.3, 28.56, 0xc4b896]] as const) g.blob(0.24, c, x, q + 0.07, z, 0.42, 0.08, 1); k.part('crate', -114.3, q, 27.5, 0.2, 0.85, [0xa67b52]); g.lathe([[0.02, 0.02], [0.2, 0.05], [0.24, 0.2], [0.22, 0.21]], 9, 0x5a5450, -114.3, q + 0.68, 27.5); g.beam([-117.8, q + 0.05, 27.1], [-114.7, q + 0.62, 27.0], 0.05, 0x8a6a49);
  // the steps in chalk, zig and zag, twelve of them; four stones on their way, a heap beside each player
  for (let i = 0; i < 12; i++) { const x = -113.85 + (i % 2 ? 0.24 : -0.24), z = 24.85 + i * 0.09; for (const [dx, dz, w, d] of [[0, -0.16, 0.36, 0.035], [0, 0.16, 0.36, 0.035], [-0.18, 0, 0.035, 0.34], [0.18, 0, 0.035, 0.34]]) if (i > 1 || dz <= 0) g.box(w, 0.006, d, 0xe9e2cf, x + dx, q + 0.004, z + dz + (i % 2) * 0.06); } for (const [i, c] of [[1, 0x4a4644], [4, 0xe6dcc6], [7, 0x4a4644], [10, 0xe6dcc6]] as const) g.blob(0.055, c, -113.85 + (i % 2 ? 0.24 : -0.24), q + 0.03, 24.85 + i * 0.09, 0.6, 0.1, 0); for (const [x, z, c] of [[-113.35, 24.25, 0x4a4644], [-114.45, 26.35, 0xe6dcc6]] as const) for (let i = 0; i < 4; i++) g.blob(0.05, c, x + 0.09 * Math.cos(i * 2.4), q + 0.03, z + 0.08 * Math.sin(i * 2.4), 0.6, 0.1, 0);
  // hens: slats, and three heads that want to know
  { const x = -119.75, z = 22.55; g.push(x, q, z, 0.25); g.box(0.62, 0.05, 0.95, 0x8a6a49, 0, 0.03, 0); g.box(0.62, 0.04, 0.95, 0x97774f, 0, 0.5, 0); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) g.box(0.03, 0.46, 0.05, [0xa67b52, 0x8a6a49][i % 2], s * 0.3, 0.05, -0.44 + i * 0.176); for (const s of [-1, 1]) for (const u of [-0.18, 0, 0.18]) g.box(0.05, 0.46, 0.03, 0xa67b52, u, 0.05, s * 0.46);
    for (const [hz, c, s, up] of [[-0.27, 0xb5653a, 1, 0], [0.02, 0xe9e0cc, 1, 0.05], [0.28, 0x5f4334, -1, 0.02]] as const) { g.blob(0.17, c, 0, 0.2, hz, 0.85, 0.06, 1); g.beam([s * 0.12, 0.26, hz], [s * 0.36, 0.36 + up, hz + 0.02], 0.09, c); g.blob(0.062, c, s * 0.38, 0.4 + up, hz + 0.02, 1, 0.04, 1); g.beam([s * 0.42, 0.4 + up, hz + 0.02], [s * 0.49, 0.38 + up, hz + 0.02], 0.028, 0xd9a040); g.box(0.07, 0.05, 0.018, 0xb5402c, s * 0.38, 0.45 + up, hz + 0.02); } g.pop(); k.col(0.62, 0.54, 0.95, x, q, z, { surf: 'wood' }, 0.25); }
  sacks(k, -121.5, 26.2, q, 0.1, 3, 2);
}
/** Where the places in the line are sold: a plank on two legs, seven nails for seven boats, and on each a tally with as many strokes as its place. Three are gone. */
export function sale(k: Kit) {
  const g = k.g, [x, z] = SALE; g.push(x, q, z - 0.5, 0.12); for (const s of [-1, 1]) g.beam([s * 0.72, 0, 0], [s * 0.66, 1.5, 0], 0.08, 0x65503f); g.box(1.62, 0.42, 0.05, 0x8d6d4c, 0, 1.0, 0.03); g.box(1.74, 0.07, 0.12, 0x5f4334, 0, 1.44, 0.02);
  for (let i = 0; i < 7; i++) { const u = -0.63 + i * 0.21; g.box(0.02, 0.03, 0.07, 0x4d4a49, u, 1.34, 0.07); if (i === 1 || i === 3 || i === 6) continue; g.box(0.15, 0.24, 0.022, [0xe6d3a4, 0xd9c08a][i % 2], u, 1.09, 0.085); for (let s = 0; s <= i; s++) g.box(s === 4 ? 0.09 : 0.011, s === 4 ? 0.012 : 0.07, 0.006, 0xa8402c, u - 0.035 + (s % 5) * (s === 4 ? 0.0088 : 0.024), s > 4 ? 1.13 : s === 4 ? 1.24 : 1.21, 0.1); } g.pop();
  g.cyl(0.19, 0.16, 0.42, 8, 0x8a6a49, x - 1.7, q, z - 0.15); k.col(1.6, 1.5, 0.16, x, q, z - 0.5, { surf: 'wood' }, 0.12);
}
/** The line itself, all of one piece, the water at 0: whoever lies behind holds on to the one before. */
export function line(k: Kit) {
  const g = k.g, o = { dyn: true, surf: 'wood' } as const, rope = (a: V3, b: V3) => { const L: V3[] = []; for (let i = 0; i <= 6; i++) { const t = i / 6; L.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 0.35 * Math.sin(PI * t), a[2] + (b[2] - a[2]) * t]); } g.tube(L, 0.022, 0.022, 4, 0xb39a6c); }; k.loose = true; k.at(0, 0, 0, 0);
  LINE.forEach(([kind, x, load], i) => {
    const half = kind === 'barge' ? 7.6 : kind === 'pontoon' ? 4 : 2.8, deck = kind === 'barge' ? 0.72 : kind === 'pontoon' ? 0.45 : 0.3; if (i) { const [w, bx] = LINE[i - 1], b = w === 'barge' ? 7.4 : w === 'pontoon' ? 3.8 : 2.6; rope([x + half - 0.2, deck + 0.15, 0.1], [bx - b, (w === 'barge' ? 0.8 : 0.5) + 0.1, -0.1]); }
    g.push(x, kind === 'sampan' ? -0.34 : 0, 0, -H + 0.02 * ((i % 3) - 1)); k.part(kind, 0, 0, 0, 0, kind === 'sampan' ? 1.12 : 1, kind === 'barge' ? [0x4d6a78, 0xd6b45e, 0x4b4038] : kind === 'pontoon' ? [0x8a7355] : []); if (load === 'roof') k.part('boatroof', 0, 0, 0, 0, 1.12, []);
    if (load === 'bales') { sacks(k, 0.1, 2.3, 0.45, 0, 3, 3); for (const [a, b, c] of [[-0.7, -2.4, 0xa8653e], [0.35, -2.6, 0x4d6a78], [-0.15, -1.9, 0xb98a4c]] as const) g.blob(0.42, c, a, 0.72, b, 0.75, 0.13, 1); g.blob(0.26, 0xd9cdb2, -0.35, 0.53, -1.22, 0.42, 0.08, 1); }
    if (load === 'jars') { for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) if ((r * 3 + c) % 7 !== 4) k.part(['jarC', 'jarB', 'jarC'][(r + c) % 3], (c - 1) * 0.95, 0.62, -1.6 + r * 1.2, r + c, 1.05, [[0x9a6a48, 0x7d8f86, 0xa88a5a][(r * 2 + c) % 3]]); g.box(0.9, 0.44, 0.5, 0x8a6a49, 0, 0.72, -4.55); }
    if (load === 'rod') { g.beam([0.3, 0.62, 1.4], [1.9, 2.4, 2.4], 0.035, 0xa88d5c); g.beam([1.9, 2.4, 2.4], [1.95, 0.36, 2.45], 0.012, 0xe9e2cf); k.part('basket', -0.1, 0.32, -0.9, 0, 0.8, [0xb39a6c]); g.lathe([[0.02, 0.5], [0.3, 0.3], [0.42, 0]], 8, 0x9a8a68, 0, 0.36, 2.1); }
    if (load === 'chairs') for (const [a, y, b, r] of [[-0.6, 0.45, -1.7, 0.3], [0.5, 0.45, -1.2, -0.5], [-0.1, 0.45, 0.2, 2.8], [0.55, 0.45, 1.5, 1.2], [-0.5, 0.45, 1.7, 0.1], [-0.5, 0.92, -1.72, 3.4], [0.5, 0.92, 1.55, 4.2]] as const) { g.push(a, y, b, r); g.box(0.46, 0.05, 0.46, 0x8a5a3c, 0, 0.42, 0); g.box(0.46, 0.5, 0.05, 0x9a6a48, 0, 0.47, -0.21); for (const s of [-1, 1]) for (const e of [-1, 1]) g.box(0.05, 0.42, 0.05, 0x6a4a34, s * 0.2, 0, e * 0.2); g.pop(); }
    if (load === 'baskets') for (const [a, b, n, c] of [[0, 0.9, 'basket', 0xb39a6c], [0.1, 0.1, 'crate', 0xb8895c], [-0.1, -0.9, 'basket', 0xa88d5c]] as const) k.part(n, a, 0.3, b, a * 9 + b, 0.95, [c]);
    if (i === 1 || i === 4 || i === 6) { const h = 2.3; g.beam([0.5, 0.4, 2.3], [0.5, h, 2.5], 0.05, 0x65503f); k.lantern(0.5, h - 0.45, 2.62, 0.17, 0xffb45a, 0.4); } if (kind === 'sampan') g.beam([0.55, 0.62, -2.2], [0.75, 0.7, 2.3], 0.05, 0x8a6a49); g.pop();
    /* its place in the line, on a pole, for whoever looks over the wall */ { const a = x + half * (kind === 'barge' ? -0.55 : -0.7), y = 3.55; g.beam([a, deck - 0.2, -0.55], [a, y + 0.1, -0.55], 0.055, 0x65503f); g.box(0.62, 0.42, 0.04, 0xe9dfc6, a, y - 0.5, -0.55); g.box(0.7, 0.05, 0.08, 0x5f4334, a, y - 0.08, -0.55); for (let s = 0; s <= i; s++) for (const e of [-1, 1]) g.box(s === 4 ? 0.3 : 0.035, s === 4 ? 0.035 : 0.22, 0.012, 0xa8402c, a + (s === 4 ? -0.1 : s > 4 ? 0.1 + (s - 5) * 0.09 : -0.23 + s * 0.085), y - (s === 4 ? 0.3 : 0.4), -0.55 + e * 0.024); k.flag(a, y + 0.1, -0.55, 0.62, 0.3, [0xb5523f, 0xd6b45e, 0x3f6a92, 0xe9dfc6][i % 4]); }
    k.col(...(kind === 'barge' ? [15.2, 1.62, 3.9, x, -0.9, 0] : kind === 'pontoon' ? [8, 1, 3, x, -0.55, 0] : [5.2, 0.62, 1.7, x, -0.3, 0]) as [number, number, number, number, number, number], o);
  });
}
/** How it lies on the water: hardly a breath, and everybody on it with it. */
export const bob = (level: number, t: number) => level + 0.022 * Math.sin(t * 0.6);
/** The middle of the line of boats, in the frame of the First. */
export const LINED: readonly [number, number] = [MID, ROW];
export function lie(m: Mover, level: number, t: number) { const F = FRAMES[0], [x, z] = F.out(MID, ROW); m.to(x, bob(level, t), z, F.ry, 0.006 * Math.sin(t * 0.5 + 1)); }
