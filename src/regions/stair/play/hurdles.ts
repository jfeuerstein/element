import type { Life, Place } from '../../../world/contract';
import { beside, path, river } from '../places/gullet';
import { FALLS, ROCK, WET } from './course';
/** What lies in the way of the rope: slabs on which water runs, the fall across the gorge that is louder than any knock, and the rock on which the barge catches. The numbers are the course's (`course.ts`), so whoever moves one there moves it here. */
const STONE = [0x4f6a70, 0x46606a, 0x5a7478], SHINE = 0x9cc4c6, ROCKS = [0x7d847f, 0x8d9389, 0x6c746f], LEVEL = 'haul.fall';
const by = (i: number, k = 0) => { const v = Math.sin(i * 12.9898 + k * 78.233 + 1.7) * 43758.5453; return v - Math.floor(v); };
/** Where the rock is: close under the edge of the path, and flat enough on top to stand on. */
export const CATCH = { s: ROCK + 5.9, off: (s: number) => -river(s).w + 0.6, top: 0.62 };
export const hurdles: Place = {
  id: 'hurdles', at: [beside(480, 0).x, beside(480, 0).z], r: 120, near: 420, later: true,
  *build(kit, plot): Generator<void, { a: [number, number]; b: [number, number]; y: number; foot: number }> {
    const k = kit('haul.wet'), g = k.g; k.at(0, 0, 0, 0);
    WET.forEach(([from, to, side], n) => { for (let s = from, i = 0; s < to - 0.3; i++) { const l = Math.min(to - s, 1 + 0.7 * by(n, i)), q = path(s + l / 2, side * 0.56 - 0.04); g.push(q.x, q.y, q.z, q.ry + 0.06 * (by(n, i + 9) - 0.5)); g.box(1.06 + 0.12 * by(n, i + 3), 0.075, l - 0.05, STONE[(n + i) % 3], 0, -0.03, 0, 0.96); for (let j = 0; j < 3; j++) g.box(0.5 + 0.4 * by(n * 7 + i, j), 0.008, 0.035 + 0.03 * by(i, j), SHINE, 0.16 * (by(i + n, j + 5) - 0.5), 0.045, (j - 1) * l * 0.28 + 0.1 * (by(n + j, i) - 0.5)); g.pop(); s += l; } /* it comes out of the rock as a thread and goes over the edge as one */ const q = path((from + to) / 2, side < 0 ? -1.25 : 1.12); g.push(q.x, q.y, q.z, q.ry); g.box(side < 0 ? 0.5 : 0.16, 0.03, side < 0 ? 0.3 : 0.5, SHINE, 0, 0.03, 0); g.pop(); }); yield;
    // the rock: its head is over the water, so that one sees it coming
    { const q = beside(CATCH.s, CATCH.off(CATCH.s)); for (const [r, x, y, z, c] of [[1.55, 0, -0.62, 0, 0], [1, 0.7, -0.5, 1.4, 1], [0.95, -0.7, -0.55, -1.3, 2], [0.7, -0.5, 0.05, 1.0, 1]] as const) g.blob(r, ROCKS[c], q.x + x, q.y + y, q.z + z, 0.82, 0.22, 1, 0.3, true); k.col(2, 1.5, 2, q.x, q.y + CATCH.top - 1.5, q.z); } yield;
    // over the other rim: where the rock is high enough for it
    const s = FALLS.at, w = river(s).w, y0 = river(s).y; let off = w + 0.5; const high = (o: number) => { const q = beside(s, o); return plot.t.height(q.x, q.z); }; while (off < w + 12 && high(off) < y0 + 11) off += 0.4; const y = Math.min(high(off), y0 + 17) + 0.3, a = beside(s + 4.2, off - 0.2), b = beside(s - 4.2, off - 0.2), foot = high(off - 2.6) + 0.3;
    for (let i = 0; i < 7; i++) { const q = beside(s + (i - 3) * 1.6, off + 0.6 + 0.4 * by(i, 2)); g.blob(1.1 + 0.4 * by(i, 4), ROCKS[i % 3], q.x, y - 0.9, q.z, 0.7, 0.25, 1, 0.3, true); } /* from where it lands it runs down over the bank into the river */ for (let i = 0, o = off - 3; o > w - 1; i++, o -= 0.8) { const q = beside(s + 1.2 * Math.sin(i * 1.3), o), y = Math.max(high(o), y0) + 0.05; g.push(q.x, y, q.z, q.ry + 0.3 * Math.sin(i * 2), 0, (high(o + 0.4) - high(o - 0.4)) / 0.8 * -0.8); g.box(1, 0.06, 3.6 - 0.2 * i, STONE[i % 3]); g.box(0.7, 0.03, 2 - 0.1 * i, SHINE, 0, 0.055, 0.4 * Math.sin(i)); g.pop(); } for (const d of [-5.2, -4.4, 4.6, 5.4]) { const q = beside(s + d, off - 2.4 - 0.2 * Math.abs(d)); g.blob(0.9 + 0.2 * by(d), ROCKS[Math.abs(Math.round(d)) % 3], q.x, high(off - 3) + 0.1, q.z, 0.7, 0.25, 1, 0.3, true); } return { a: [a.x, a.z], b: [b.x, b.z], y, foot };
  },
  *live(here): Generator<void, Life> { const d = here.data as { a: [number, number]; b: [number, number]; y: number; foot: number }; here.level(LEVEL, d.foot); here.weir({ a: d.a, b: d.b, y: d.y, into: LEVEL, still: d.foot, low: d.foot - 1 }); return {}; },
};
