import { dip, SLOWEST } from './rule';
/** The ice as a plate on water, bent by whoever moves over it. Every wave the picture can hold is one swing with a time of its own, pushed by the load and dying away. The square repeats, so it lies fixed in the world; what is drawn fades before it could meet itself. */
export const SIDE = 64, N = 128;
const M = 24 /* waves shorter than 64/24 m are not carried: nobody weighs on so small a spot */, LONG = 10 /* length of the slowest wave, in metres. In nature it is 16 on ice of this kind; ten is easier to see from the height of an eye */, K0 = 2 * Math.PI / LONG, G = 0.75 * SLOWEST * SLOWEST * K0, D = G / (3 * K0 ** 4);
export interface Load { x: number; z: number; /** how heavy, 1 is one person on ice of four centimetres */ w: number }
export class Field {
  /** height of the ice in steps of half a metre; 1 is how deep somebody sinks who stands */ h = new Float32Array(N * N);
  private n = 0; private kx: Int16Array; private kz: Int16Array; private a: Float64Array; private c: Float64Array; private s: Float64Array; private e: Float64Array; private w2: Float64Array; private g: Float64Array; private re: Float64Array; private im: Float64Array; private vr: Float64Array; private vi: Float64Array; private R = new Float64Array(N * N); private I = new Float64Array(N * N); private unit = 1; quiet = true;
  constructor(public step = 1 / 60, public fade = 0.5, public foot = 1.15) {
    const l: [number, number][] = []; for (let j = 0; j <= M; j++) for (let i = -M; i <= M; i++) if ((j > 0 || i > 0) && i * i + j * j <= M * M) l.push([i, j]); const n = this.n = l.length, F = () => new Float64Array(n); this.kx = Int16Array.from(l, q => q[0]); this.kz = Int16Array.from(l, q => q[1]); this.a = F(); this.c = F(); this.s = F(); this.e = F(); this.w2 = F(); this.g = F(); this.re = F(); this.im = F(); this.vr = F(); this.vi = F(); let sum = 0;
    for (let q = 0; q < n; q++) { const k = Math.hypot(...l[q]) * 2 * Math.PI / SIDE, w2 = G * k + D * k ** 5, f = this.fade * (1 + 0.5 * (k / K0) ** 2), wd = Math.sqrt(Math.max(1e-6, w2 - f * f)); this.w2[q] = w2; this.g[q] = f; this.e[q] = Math.exp(-f * step); this.c[q] = Math.cos(wd * step); this.s[q] = Math.sin(wd * step) / wd; this.a[q] = k * Math.exp(-k * k * foot * foot / 2); sum += 2 * this.a[q] / w2; } this.unit = 1 / sum;
  }
  /** One sixtieth of a second. */
  tick(loads: Load[]) {
    const u = 2 * Math.PI / SIDE, L = loads.filter(l => l.w > 1e-4), { n, kx, kz, a, c, s, e, w2, g, re, im, vr, vi } = this; let most = 0;
    // powers of one turn, so that no cosine is taken for every wave
    const P = L.map(l => { const t = (o: number) => { const r = new Float64Array(2 * M + 1), i = new Float64Array(2 * M + 1); for (let q = -M; q <= M; q++) { r[q + M] = Math.cos(q * u * o); i[q + M] = -Math.sin(q * u * o); } return { r, i }; }; return { x: t(l.x), z: t(l.z), w: l.w * this.unit }; });
    for (let q = 0; q < n; q++) { let fr = 0, fi = 0; for (const p of P) { const xr = p.x.r[kx[q] + M], xi = p.x.i[kx[q] + M], zr = p.z.r[kz[q] + M], zi = p.z.i[kz[q] + M]; fr -= p.w * (xr * zr - xi * zi); fi -= p.w * (xr * zi + xi * zr); } const k = a[q] / w2[q], r0 = fr * k, i0 = fi * k /* where it would come to rest */, dr = re[q] - r0, di = im[q] - i0, C = c[q] + g[q] * s[q], E = e[q]; re[q] = r0 + E * (dr * C + vr[q] * s[q]); im[q] = i0 + E * (di * C + vi[q] * s[q]); const B = c[q] - g[q] * s[q]; vr[q] = E * (vr[q] * B - dr * w2[q] * s[q]); vi[q] = E * (vi[q] * B - di * w2[q] * s[q]); most = Math.max(most, Math.abs(re[q]) + Math.abs(im[q])); }
    this.quiet = most < 1e-7;
  }
  /** A knock at a place: `w` down, or up if it is less than nothing. A ring runs out from it. */
  drop(x: number, z: number, w: number, foot = 1.6) { const u = 2 * Math.PI / SIDE; for (let q = 0; q < this.n; q++) { const k = Math.hypot(this.kx[q], this.kz[q]) * u, m = w * this.unit * 0.63 * k * Math.exp(-k * k * foot * foot / 2), t = (this.kx[q] * x + this.kz[q] * z) * u; this.vr[q] -= m * Math.cos(t); this.vi[q] += m * Math.sin(t); } this.quiet = false; }
  /** The heights themselves. */
  lay() {
    const { R, I, n, kx, kz, re, im, h } = this; if (this.quiet) { h.fill(0); return; } R.fill(0); I.fill(0);
    // h = 2 Re( sum over half the plane ): only half of it is filled, the answer is the real part
    for (let q = 0; q < n; q++) { const i = (kx[q] + N) % N, o = kz[q] * N + i; R[o] = 2 * re[q]; I[o] = 2 * im[q]; }
    for (let j = 0; j <= M; j++) fft(R, I, j * N, 1); for (let i = 0; i < N; i++) fft(R, I, i, N); for (let i = 0; i < N * N; i++) h[i] = R[i];
  }
  at(x: number, z: number) { const X = (x / SIDE * N % N + N) % N, Z = (z / SIDE * N % N + N) % N, i = Math.floor(X), j = Math.floor(Z), a = X - i, b = Z - j, i1 = (i + 1) % N, j1 = (j + 1) % N, h = this.h; return (h[j * N + i] * (1 - a) + h[j * N + i1] * a) * (1 - b) + (h[j1 * N + i] * (1 - a) + h[j1 * N + i1] * a) * b; }
}
const BITS = Math.log2(N), REV = Uint16Array.from({ length: N }, (_, i) => { let r = 0; for (let b = 0; b < BITS; b++) if (i >> b & 1) r |= 1 << (BITS - 1 - b); return r; }), COS = Float64Array.from({ length: N / 2 }, (_, i) => Math.cos(2 * Math.PI * i / N)), SIN = Float64Array.from({ length: N / 2 }, (_, i) => Math.sin(2 * Math.PI * i / N)), tr = new Float64Array(N), ti = new Float64Array(N);
/** One line of the square, back from waves to heights. */
function fft(R: Float64Array, I: Float64Array, o: number, d: number) {
  for (let i = 0; i < N; i++) { tr[REV[i]] = R[o + i * d]; ti[REV[i]] = I[o + i * d]; }
  for (let L = 2; L <= N; L *= 2) { const H = L / 2, S = N / L; for (let i = 0; i < N; i += L) for (let k = 0; k < H; k++) { const c = COS[k * S], s = SIN[k * S], a = i + k, b = a + H, x = tr[b] * c - ti[b] * s, y = tr[b] * s + ti[b] * c; tr[b] = tr[a] - x; ti[b] = ti[a] - y; tr[a] += x; ti[a] += y; } }
  for (let i = 0; i < N; i++) { R[o + i * d] = tr[i]; I[o + i * d] = ti[i]; }
}
/** The plate's own answer to a pace, once it has settled, against somebody who stands: measured from the field above (tests/bend.test.mjs), so that the picture can be held to the rule. */
export const OWN: [number, number][] = [[0, 1], [1.8, 1.03], [3.5, 1.12], [4.4, 1.19], [5, 1.24], [5.4, 1.23], [5.8, 1.16], [6.2, 1.04], [6.6, 0.90], [7.2, 0.70], [8, 0.51], [9.6, 0.28], [13, 0.10]];
/** How hard somebody has to weigh on the picture for it to be as deep as the rule says. No more than two and a half times: fast, the hollow lies behind them, and under their own feet it may be shallower than the rule. */
export const weigh = (v: number) => { let o = 1; for (let i = 1; i < OWN.length; i++) if (v <= OWN[i][0]) { const [a, p] = OWN[i - 1], [b, q] = OWN[i]; o = p + (q - p) * (v - a) / (b - a); break; } else o = OWN[i][1]; return Math.min(2.5, dip(v) / o); };
