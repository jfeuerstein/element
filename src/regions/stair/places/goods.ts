// Small things of the city that one stands right in front of, each with the form it has in the hand: bread with a crust, folded towels, felt shoes, soap that has been used, a wheel for a rope.
import type { Geo } from '../../../models/geo';
type P3 = [number, number, number];
const { sin, cos, abs, sign, PI, max } = Math, dark = (c: number, k: number) => [16, 8, 0].reduce((s, b) => s | (Math.min(255, Math.round(((c >> b) & 255) * k)) << b), 0);
/** One slice of something soft: how far along it lies, from where to where it is high, and half its width. */ type Slice = [z: number, y0: number, y1: number, w: number];
/** Something soft drawn over slices, from the back (-z) to the front; `e`: 1 round, less is more like a cushion. */
export function soft(g: Geo, S: Slice[], n: number, col: number | ((k: number, i: number) => number), e = 0.7) {
  const p = (k: number, i: number): P3 => { const [z, a, b, w] = S[k], t = (i / n) * 2 * PI, c = cos(t), s = sin(t); return [w * sign(c) * abs(c) ** e, (a + b) / 2 + ((b - a) / 2) * sign(s) * abs(s) ** e, z]; }, m = (k: number, i: number): P3 => { const A = S[max(0, k - 1)], B = S[Math.min(S.length - 1, k + 1)], d = B[0] - A[0] || 1, t = (i / n) * 2 * PI, c = cos(t), s = sin(t), out = -((B[3] - A[3]) * abs(c) + ((B[2] - B[1] - A[2] + A[1]) / 2) * abs(s)) / d, l = Math.hypot(1, out); return [c / l, s / l, out / l]; };
  for (let k = 0; k < S.length - 1; k++) for (let i = 0; i < n; i++) g.quad(p(k, i), p(k, i + 1), p(k + 1, i + 1), p(k + 1, i), typeof col === 'number' ? col : col(k, i), [m(k, i), m(k, i + 1), m(k + 1, i + 1), m(k + 1, i)]);
}
/** A loaf: flat below, its foot darker where it lay on the stone, the crust torn open along its cuts. `long`: how much longer than wide. */
export function loaf(g: Geo, x: number, y: number, z: number, r: number, c: number, ry = 0, long = 1, cuts = 3) {
  const top = (q: number) => 0.72 * r * (1 - q * q) ** 0.62; g.push(x, y, z, ry, 0, 0, [long, 1, 1]); g.lathe([[r * 0.8, 0], [r * 0.97, r * 0.1], [r, r * 0.26], [r * 0.86, r * 0.48], [r * 0.52, r * 0.65], [0, r * 0.72]], 10, [dark(c, 0.62), dark(c, 0.8), dark(c, 0.94), c, dark(c, 1.1)]); 
  for (let i = 0; i < cuts; i++) { const u = (i - (cuts - 1) / 2) * r * (cuts > 2 ? 0.44 : 0.5), L = r * 0.62 * (1 - 0.3 * abs(u / r)), n = 4, at = (q: number, o: number, up: number): P3 => { const w = (q / n) * 2 - 1, X = u + o + w * r * 0.12, Z = w * L; return [X, top(Math.min(0.96, Math.hypot(X, Z) / r)) + up, Z]; }; for (let q = 0; q < n; q++) { const a = 0.1 * r * (1 - ((q / n) * 2 - 1) ** 2), b = 0.1 * r * (1 - (((q + 1) / n) * 2 - 1) ** 2); g.quad(at(q, -a, 0.004), at(q + 1, -b, 0.004), at(q + 1, b, 0.008), at(q, a, 0.008), 0xecd3a0); g.quad(at(q, a, 0.008), at(q + 1, b, 0.008), at(q + 1, b + r * 0.03, 0.001), at(q, a + r * 0.03, 0.001), dark(c, 0.7)); } } g.pop();
}
/** A steamed bun: white, soft, drawn together on top by two fingers. */
export function bun(g: Geo, x: number, y: number, z: number, r: number, c: number) {
  g.push(x, y, z, x * 40); g.lathe([[r * 0.84, 0], [r, r * 0.22], [r * 0.93, r * 0.55], [r * 0.6, r * 0.84], [r * 0.24, r * 0.93], [r * 0.1, r * 1.04], [0, r * 1.02]], 10, [dark(c, 0.86), c]);
  for (let i = 0; i < 7; i++) { const a = (i / 7) * 2 * PI, p = (q: number, h: number, o: number): P3 => [sin(a + o) * r * q, r * h, cos(a + o) * r * q]; g.quad(p(0.66, 0.815, 0.1), p(0.66, 0.815, 0.24), p(0.2, 0.965, 0.3), p(0.2, 0.965, -0.05), dark(c, 0.8)); } g.pop();
}
/** A towel folded in three, its fold to the front (+z), with a stripe near one end. */
export function folded(g: Geo, w: number, d: number, t: number, c: number, stripe = dark(c, 0.72)) {
  const f = d / 2, S: [number, number][] = [[-f, 0.002], [f - t * 0.5, 0], [f - t * 0.14, t * 0.14], [f, t * 0.5], [f - t * 0.14, t * 0.86], [f - t * 0.5, t], [0, t * 0.94], [-f, t]], N: [number, number][] = [[0, -1], [0, -1], [0.7, -0.7], [1, 0], [0.7, 0.7], [0, 1], [0, 1], [0, 1]];
  for (const [a, b, q] of [[-0.5, 0.2, c], [0.2, 0.26, stripe], [0.26, 0.3, c], [0.3, 0.33, stripe], [0.33, 0.5, c]]) for (let i = 1; i < S.length - 1; i++) { const n: P3[] = [i, i, i + 1, i + 1].map(j => [0, N[j][1], N[j][0]]), v = (x: number, j: number): P3 => [x * w, S[j][1], S[j][0]]; g.quad(v(a, i), v(b, i), v(b, i + 1), v(a, i + 1), q, n); }
  /* from the side one sees how it was folded */ for (const s of [-1, 1]) { const X = (s * w) / 2; for (let i = 1; i < S.length - 1; i++) { const m: P3 = [X, t / 2, 0], a: P3 = [X, S[i][1], S[i][0]], b: P3 = [X, S[i + 1][1], S[i + 1][0]]; s > 0 ? g.tri(m, b, a, dark(c, 0.92)) : g.tri(m, a, b, dark(c, 0.92)); } for (const h of [0.35, 0.68]) { const e = s * 0.002, p = (y: number, z: number): P3 => [X + e, y, z], L = [p(t * (h - 0.05), -f), p(t * (h - 0.05), f - t * 0.5), p(t * (h + 0.05), f - t * 0.4), p(t * (h + 0.05), -f)]; s > 0 ? g.quad(L[1], L[0], L[3], L[2], dark(c, 0.55)) : g.quad(L[0], L[1], L[2], L[3], dark(c, 0.55)); } }
}
/** A towel over a rail that runs along x at the height 0: in front of it `h` deep, behind it shorter. It hangs in soft folds, with two stripes over the hem. */
export function towel(g: Geo, w: number, h: number, c: number, stripe: number, seed = 0) {
  const n = 7, R: [number, number, number][] = [[-h * 0.7, -0.035, c], [-0.04, -0.035, c], [0.032, 0, c], [-0.04, 0.035, c], [-h * 0.45, 0.04, c], [-h * 0.76, 0.045, stripe], [-h * 0.8, 0.045, c], [-h * 0.84, 0.045, stripe], [-h * 0.89, 0.045, c], [-h, 0.045, c]], p = (k: number, i: number): P3 => { const [y, z] = R[k], q = i / n, deep = Math.min(1, Math.max(0, -y / h) * 1.5); return [(q - 0.5) * w * (1 - 0.06 * deep), y - 0.012 * deep * sin(q * 9 + seed), z + sign(z) * 0.02 * deep * (1 + sin(q * 12.5 + seed * 2))]; };
  for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < n; i++) g.quad(p(k, i + 1), p(k, i), p(k + 1, i), p(k + 1, i + 1), R[k][2]);
}
/** A felt shoe, its toe to the front (+z), 28 cm long: a sole, a soft body, a rolled edge round the dark one steps into. */
export function shoe(g: Geo, c: number, s = 1) {
  g.push(0, 0, 0, 0, 0, 0, s); const n = 10; soft(g, [[-0.142, 0.03, 0.1, 0.006], [-0.136, 0.004, 0.145, 0.032], [-0.1, 0, 0.158, 0.045], [-0.03, 0, 0.142, 0.046], [0.03, 0, 0.1, 0.05], [0.085, 0, 0.074, 0.05], [0.122, 0.002, 0.056, 0.037], [0.138, 0.012, 0.036, 0.006]], n, (_, i) => (i > 5 && i < 9 ? dark(c, 0.55) : c), 0.82);
  const o = Array.from({ length: 9 }, (_, i): P3 => { const a = (i / 8) * 2 * PI, z = -0.072 + 0.05 * cos(a); return [0.031 * sin(a), 0.152 - max(0, z + 0.09) * 0.26, z]; }); for (let i = 0; i < 8; i++) g.tri([0, 0.148, -0.072], o[i], o[i + 1], 0x2e2a28); g.tube(o, 0.009, 0.009, 5, dark(c, 1.14)); g.pop();
}
/** A piece of soap, worn: thinner in the middle, no edge left on it. */
export function soap(g: Geo, c: number, s = 1) { g.push(0, 0, 0, 0, 0, 0, s); soft(g, [[-0.052, 0.008, 0.016, 0.012], [-0.047, 0.001, 0.029, 0.026], [-0.03, 0, 0.033, 0.031], [0, 0, 0.027, 0.03], [0.03, 0, 0.032, 0.032], [0.047, 0.001, 0.028, 0.026], [0.052, 0.008, 0.016, 0.012]], 10, c, 0.62); g.quad([-0.014, 0.029, 0.017], [0.014, 0.029, 0.017], [0.014, 0.029, -0.017], [-0.014, 0.029, -0.017], dark(c, 0.85)); g.pop(); }
/** A wheel with a groove for a rope, on its side: round y, its middle at 0. `t`: how thick. */
export function sheave(g: Geo, r: number, t: number, c: number, hub = 0x4a4644) {
  const h = t / 2, q = r * 0.17; g.lathe([[r - q * 2, -h * 0.8], [r - q * 0.3, -h], [r, -h * 0.8], [r, -h * 0.5], [r - q * 0.8, -h * 0.15], [r - q * 0.8, h * 0.15], [r, h * 0.5], [r, h * 0.8], [r - q * 0.3, h], [r - q * 2, h * 0.8], [r - q * 2, -h * 0.8]], 16, c); g.lathe([[0, -h * 1.25], [r * 0.2, -h * 1.25], [r * 0.24, -h], [r * 0.24, h], [r * 0.2, h * 1.25], [0, h * 1.25]], 10, hub);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * 2 * PI; g.push(0, 0, 0, a); g.box(r * 0.15, t * 0.62, r * 0.62, dark(c, 0.9), 0, -t * 0.31, r * 0.44, 1); g.pop(); }
}
/** A mug of clay with a thick lip and an ear, tea in it. */
export function cup(g: Geo, x: number, y: number, z: number, c: number, ry = 0) { g.push(x, y, z, ry); g.lathe([[0.038, 0], [0.047, 0.012], [0.051, 0.05], [0.047, 0.096], [0.05, 0.106], [0.043, 0.106], [0.041, 0.085], [0, 0.085]], 10, [dark(c, 0.75), c, c, dark(c, 1.12), dark(c, 1.12), dark(c, 0.7), 0x6a4a30]); g.tube([[0.047, 0.09, 0], [0.078, 0.082, 0], [0.082, 0.05, 0], [0.05, 0.026, 0]], 0.008, 0.008, 6, c); g.pop(); }
