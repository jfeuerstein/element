import { clamp, lerp } from '../core/math';
import { Mesh, Sdf, V3 } from './sdf';

/** Who the head belongs to. `face`: 0 oval, 1 round, 2 long and square, 3 pointed, 4 broad. */
export interface HeadP { fem: number; age: string; stout: number; face: number; own?: Own }
/** What one person has that the build does not give them. Everything adds to the build: see BUILD for the first names. np how scooped the nose is, hump a bridge that stands out, ex eyes further apart, mw a wider mouth, my a higher one, nb the nose ends higher, by higher brows, ba brows more arched, bt inner ends lower, nk a thicker neck, er bigger ears, fat a full cheek and jowl, lip fuller lips, mid the first lines of middle age, ir a larger iris, dr how much of the nose is drawn (0 its underside, 1 also its ridge and the whole side turned from the light), bl a brow that is as heavy at its inner end as in the middle. sink how much lower the head sits between the shoulders, slope how much lower the shoulders hang, in metres; arc eyes that shut to two arcs in a laugh (0 to 1), flour how much of it is in the brows (0 to 1). chip: how much of an upper front tooth is missing (0 to 1), seen when the mouth is open. bi, bo how much further a brow runs towards the nose and the temple, in metres; wg how little of a wing the lashes have (0 to 1). */
/** ht: 1 = the hat was modelled with the head */ export type Own = Partial<Record<'fw' | 'ck' | 'jw' | 'jy' | 'ch' | 'len' | 'nl' | 'nw' | 'wd' | 'hol' | 'ew' | 'eh' | 'et' | 'fs' | 'cd' | 'nt' | 'np' | 'fat' | 'hump' | 'ex' | 'mw' | 'my' | 'nb' | 'by' | 'ba' | 'bt' | 'nk' | 'er' | 'lip' | 'mid' | 'mc' | 'ms' | 'mp' | 'ir' | 'dr' | 'bl' | 'eu' | 'hs' | 'sink' | 'slope' | 'arc' | 'flour' | 'chip' | 'bi' | 'bo' | 'wg' | 'ht', number>>;
/** Five builds. wd whole width, fw temples, ck cheekbones, jw jaw corners, jy jaw corner height, ch chin width, len lower face length, nl nose reach, nw nose width, hol cheek hollow, ew eh et = eye width, height, tilt, fs forehead slope, cd chin depth, nt nose tip height. mc ms mp = the mouth when nothing is happening: how high its corners sit, how much higher one is than the other, how far its middle rises (+) or hangs (-), in thousandths. */
const BUILD = [
  { fw: 0, ck: 0, jw: 0, jy: 0, ch: 0, len: 1, nl: 0, nw: 0, wd: 0.905, hol: 0, ew: 1, eh: 1, et: 0, fs: 0, cd: 0, nt: 0 },
  { fw: 0.001, ck: 0.0052, jw: 0.0022, jy: 0.0035, ch: 0.0018, len: 0.9, nl: -0.004, nw: 0.0008, wd: 0.93, hol: -0.7, ew: 1.02, eh: 1.18, et: -0.0006, fs: 0.002, cd: -0.003, nt: 0.0022 },
  { fw: -0.002, ck: -0.0025, jw: 0.0012, jy: -0.005, ch: 0.0036, len: 1.07, nl: 0.0045, nw: 0.0004, wd: 0.865, hol: 1, ew: 1.03, eh: 0.85, et: 0.0002, fs: -0.0055, cd: 0.003, nt: -0.0018 },
  { fw: 0, ck: 0.0015, jw: -0.0042, jy: 0.0018, ch: -0.0026, len: 1.0, nl: 0.0005, nw: -0.0006, wd: 0.9, hol: -0.3, ew: 1.1, eh: 1.04, et: 0.0036, fs: 0.0005, cd: -0.0012, nt: 0.0012 },
  { fw: 0.003, ck: 0.004, jw: 0.0092, jy: 0.0002, ch: 0.0064, len: 1, nl: 0.001, nw: 0.0026, wd: 0.915, hol: 0.1, ew: 1.03, eh: 0.98, et: -0.001, fs: -0.002, cd: 0.0042, nt: -0.0006 },
];
export type FaceP = ReturnType<typeof faceOf>;
/** Everything the sculpt and the painter must agree on. */
export function faceOf(h: HeadP) {
  const kid = h.age === 'child' ? 1 : h.age === 'teen' ? 0.4 : 0, old = h.age === 'elder' ? 1 : 0, f = h.fem, st = (h.stout - 1) * 0.5, b0 = BUILD[h.face % 5], q = { ...b0, ew: Math.max(b0.ew, lerp(b0.ew, 1.06, f)), eh: Math.max(b0.eh, lerp(b0.eh, 1.0, f)), jw: b0.jw * (1 - 0.35 * f), np: 0, fat: 0, hump: 0, ex: 0, mw: 0, my: 0, nb: 0, by: 0, ba: 0, bt: 0, nk: 0, er: 0, lip: 0, mid: 0, mc: 0, ms: 0, mp: 0, ir: 0, dr: 0, bl: 0, eu: 0, sink: 0, slope: 0, arc: 0, flour: 0, chip: 0, bi: 0, bo: 0, wg: 0 }, g = 1 - 0.3 * f - 0.4 * kid; for (const [k, v] of Object.entries(h.own ?? {})) q[k as keyof typeof q] += v as number;
  const ey = 0.0925 - kid * 0.001, len = lerp(q.len, 1, kid * 0.5) * (1 - kid * 0.095 - f * 0.025), low = (y: number) => ey - (0.0925 - y) * len;
  return { kid, old, f, st, q, g, ey, len, low, ex: (0.0318 + kid * 0.0012 + q.fw * 0.2) * (q.wd / 0.905) ** 0.7 + q.ex, my: low(0.0388 + q.my), ny: low(0.0540 + q.nb), cy: low(0.004) };
}
/** Rows from chin to crown: height, half width, face line, back line, depth of the widest point, squareness in front, squareness behind. */
const ROWS: number[][] = [
  [0.0035, 0.0002, 0.0655, 0.0625, 0.0635, 2, 2],
  [0.0042, 0.0128, 0.0720, 0.0490, 0.0600, 2, 2.1],
  [0.0075, 0.0236, 0.0768, 0.0330, 0.0500, 2, 2.2],
  [0.0135, 0.0345, 0.0800, 0.0190, 0.0330, 2.0, 2.4],
  [0.0205, 0.0446, 0.0804, 0.0045, 0.0150, 2.04, 2.6],
  [0.0275, 0.0517, 0.0800, -0.0085, 0.0030, 2.12, 2.7],
  [0.0345, 0.0565, 0.0800, -0.0195, -0.0030, 2.2, 2.6],
  [0.0420, 0.0601, 0.0802, -0.0300, -0.0065, 2.36, 2.5],
  [0.0520, 0.0637, 0.0800, -0.0470, -0.0085, 2.62, 2.25],
  [0.0630, 0.0668, 0.0796, -0.0665, -0.0100, 2.95, 2.1],
  [0.0750, 0.0691, 0.0788, -0.0815, -0.0110, 3.25, 2.05],
  [0.0870, 0.0706, 0.0776, -0.0900, -0.0120, 3.4, 2.02],
  [0.0990, 0.0719, 0.0772, -0.0955, -0.0130, 3.35, 2],
  [0.1110, 0.0730, 0.0778, -0.0990, -0.0145, 3.15, 2],
  [0.1250, 0.0739, 0.0770, -0.1005, -0.0160, 2.85, 2],
  [0.1400, 0.0736, 0.0748, -0.0995, -0.0165, 2.55, 2],
  [0.1545, 0.0700, 0.0700, -0.0955, -0.0165, 2.3, 2],
  [0.1680, 0.0622, 0.0610, -0.0878, -0.0165, 2.14, 2],
  [0.1800, 0.0498, 0.0466, -0.0740, -0.0165, 2, 2],
  [0.1897, 0.0345, 0.0288, -0.0560, -0.0165, 2, 2],
  [0.1955, 0.0180, 0.0070, -0.0360, -0.0165, 2, 2],
  [0.1972, 0.0002, -0.0160, -0.0170, -0.0165, 2, 2],
];
const G = (x: number, m: number, s: number) => Math.exp(-(((x - m) / s) ** 2));
/** The rows for one face, already bent to its build, age and sex. */
export function rowsOf(F: FaceP): number[][] {
  const { kid, old, f, st, q, g } = F; return ROWS.map(r => {
    let [y, w, zf, zb, zc, nf, nb] = r; const k = Math.min(1, w / 0.02); w *= q.wd + kid * 0.045;
    w += k * (q.fw * G(y, 0.125, 0.04) + (q.ck + kid * 0.0026 - f * 0.0002) * G(y, 0.074, 0.019) + kid * 0.0062 * G(y, 0.044, 0.02) - f * (1 - kid * 0.6) * (1 - old * 0.7) * (1 - clamp(q.fat * 60)) * 0.0038 * G(y, 0.043, 0.017) /* under the cheekbone a woman's face comes in, or it is one wide plate */ + kid * (q.jw < 0 ? 0.0042 : 0.0012) * G(y, 0.027, 0.014) + (q.jw * g * 0.72 - f * 0.0056 + (1 - f) * (1 - kid) * 0.0014 - kid * 0.0005 + st * 0.022) * G(y, 0.034 + q.jy, 0.019) + (q.ch * g * 0.6 - f * 0.0044 + kid * 0.0034 + (1 - f) * (1 - kid) * 0.0012) * G(y, 0.0125, 0.0115) + st * 0.012 * G(y, 0.06, 0.03) + q.fat * (0.95 * G(y, 0.05, 0.03) + 0.3 * G(y, 0.016, 0.014))); w *= 1 - (0.135 * (1 - clamp(q.fat * 45) * 0.55) - (q.jw > 0.005 ? 0.045 * (1 - f) : 0) - clamp(st) * 0.2 - kid * 0.07) * G(y, 0.0205, 0.0125) - kid * 0.015 * G(y, 0.036, 0.016); /* from the jaw corner to the chin a drawn face runs nearly straight; it is not a bowl */
    zf += -(kid * 0.0045 + f * (1 - kid) * 0.0046) * G(y, 0.009, 0.015) + (1 - f) * (1 - kid) * 0.0016 * G(y, 0.014, 0.01) + kid * 0.002 * G(y, 0.13, 0.03) - old * 0.0015 * G(y, 0.047, 0.012) + (1 - kid * 0.6) * (q.fs * clamp((y - 0.112) / 0.05) * clamp((0.2 - y) / 0.03) + q.cd * G(y, 0.011, 0.014)); zb += st * -0.004 * G(y, 0.05, 0.03) + (f * 0.0065 * (1 - kid) - kid * 0.003 - (1 - f) * (1 - kid) * 0.004) * G(y, 0.02, 0.011); const up = y > 0.0925; return [up ? F.ey + (y - 0.0925) * (1 + kid * 0.02) : F.low(y), w, zf, zb, zc, 2 + (nf - 2) * (1 - f * 0.22 - kid * 0.3) + st * 0.2 * G(y, 0.05, 0.03), nb]; /* the front of a drawn face is nearly flat across the eyes and turns at the temple, so the far eye stays whole in a three-quarter view */
  });
}
const cr = (a: number, b: number, c: number, d: number, t: number) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
/** Half width and face line at a height, for laying beards and hair on the skin. */
export function skinAt(F: FaceP, y: number) { const R = rowsOf(F); let i = 0; while (i < R.length - 2 && R[i + 1][0] < y) i++; const t = clamp((y - R[i][0]) / (R[i + 1][0] - R[i][0] || 1)), L = (c: number) => lerp(R[i][c], R[i + 1][c], t); return { w: L(1), zf: L(2), zb: L(3), zc: L(4) }; }
/** A point on the outside of the face, `a` radians round from the front. */
export function skinPt(F: FaceP, y: number, a: number, off = 0): V3 { const q = skinAt(F, y), s = Math.sin(a), c = Math.cos(a); return [s * (q.w + off), y, q.zc + c * ((c > 0 ? q.zf - q.zc : q.zc - q.zb) + off)]; }
/** What stands out from, or sinks into, the front of the face. */
function relief(F: FaceP, x: number, y: number) {
  const { kid, old, f, q } = F, ax = Math.abs(x), full = 1 - clamp(q.fat * 60); let d = 0;
  // nose: a wedge that leaves the brow, reaches its tip, and turns back under quickly
  const top = F.ey + 0.008, tip = F.ny + 0.0052 + q.nt + kid * 0.001 + f * 0.0006 - old * 0.001, base = F.ny - 0.0044, H = 0.0178 + q.nl * 0.8 - f * 0.0018 - kid * 0.0050 + old * 0.0012; if (y < top && y > base - 0.004) { const u = clamp((top - y) / (top - tip)), side = (v: number) => (v > tip ? lerp(0.0008, H, clamp((top - v) / (top - tip)) ** (1.25 + f * 0.2 + kid * 0.45 + q.np)) + q.hump * 0.0052 * G((top - v) / (top - tip), 0.42, 0.26) : H * Math.sqrt(clamp((v - base) / (tip - base)))), h = (side(y - 0.004) + 2 * side(y - 0.002) + 2 * side(y) + 2 * side(y + 0.002) + side(y + 0.004)) / 8; /* a soft tip, not a spike */ const wd = lerp(0.0062, 0.0088 + q.nw - f * 0.0009 - kid * 0.0004, u); d += h * Math.exp(-((ax / wd) ** 2.5) * 0.95); }
  d += (0.0042 + q.nw * 0.5) * G(ax, 0.0082 + q.nw, 0.0036) * G(y, F.ny + 0.0022, 0.0042) * (1 - kid * 0.45); // wings
  d -= (0.0062 - kid * 0.0022) * G(ax, F.ex - 0.002, 0.017) * G(y, F.ey - 0.0005, 0.0115); // sockets
  // the outline of a turned face: in at the eye, out at the cheekbone, in beside the mouth
  d += (1 - kid * 0.45) * (-0.0045 * G(ax, 0.053, 0.0145) * G(y, F.ey + 0.0015, 0.0105) + 0.0014 * G(ax, 0.05, 0.018) * G(y, F.ey + 0.022, 0.009) - 0.0024 * full * G(ax, 0.041, 0.0135) * G(y, F.low(0.0345), 0.0125)) + (0.0044 - old * 0.0008) * G(ax, 0.05, 0.017) * G(y, F.ey - 0.0225 - kid * 0.004, 0.0115);
  d += (0.0014 * (1 - f * 0.65) * (1 - kid)) * G(ax, 0.026, 0.02) * G(y, F.ey + 0.0165, 0.006); // brow
  d -= 0.0022 * G(ax, 0, 0.012) * G(y, F.ey + 0.004, 0.0085); // the dip at the top of the nose
  d += (0.0034 + f * 0.0006) * G(ax, 0, 0.0165) * G(y, F.my + 0.0042, 0.0046) + 0.0032 * G(ax, 0, 0.0135) * G(y, F.my - 0.0056, 0.0046) - 0.0012 * G(ax, 0, 0.016) * G(y, F.my, 0.0016) - 0.0032 * G(ax, 0, 0.017) * G(y, F.my - 0.0148, 0.005); // lips, and the dip between them and the chin
  d -= full * (0.0005 + 0.0013 * q.hol * (1 - kid) + old * 0.0018) * G(ax, 0.041, 0.013) * G(y, F.low(0.048), 0.014); // hollow under the cheekbone
  return d;
}
const HALF = 27;
/** Skull, ears and neck. Joints: `jh` head, `jc` chest. White is skin, black is its shadow colour. */
export function sculptHead(h: HeadP, jh: number, jc: number, brow?: (x: number, y: number) => number): Mesh {
  const F = faceOf(h), R = rowsOf(F), M: Mesh = { p: [], n: [], c: [], w: [], j: [], i: [], s: [] }, rows: number[][] = []; const nC = R.length;
  for (let i = 0; i < nC - 1; i++) { const a = R[Math.max(0, i - 1)], b = R[i], c = R[i + 1], d = R[Math.min(nC - 1, i + 2)], span = c[0] - b[0], n = Math.max(2, Math.ceil(span / (b[0] > F.ny - 0.012 && b[0] < F.ey + 0.014 ? 0.0019 : 0.0032))); for (let k = 0; k < n; k++) rows.push(b.map((_, q) => cr(a[q], b[q], c[q], d[q], k / n))); } rows.push(R[nC - 1]);
  const A: number[] = []; for (let i = -HALF; i <= HALF; i++) A.push(Math.sign(i) * Math.PI * (Math.abs(i) / HALF) ** 1.42); const S = A.length;
  const at = (r: number[], a: number, rel: boolean): V3 => { const [y, w, zf, zb, zc, nf, nb] = r, c = Math.cos(a), s = Math.sin(a), n = c > 0 ? nf : nb, P = (v: number) => Math.sign(v) * Math.abs(v) ** (2 / n), x = P(s) * Math.max(w, 0), cz = P(c), z = zc + cz * (c > 0 ? zf - zc : zc - zb); return [x, y, z + (rel && c > 0 ? relief(F, x, y) * clamp((c - 0.12) / 0.4) : 0)]; };
  const grid = (rel: boolean) => { const g = rows.map(r => A.map(a => at(r, a, rel))), n = g.map((row, i) => row.map((_, k) => { const u = g[Math.min(rows.length - 1, i + 1)][k], d = g[Math.max(0, i - 1)][k], e = row[k === S - 1 ? 1 : k + 1], w = row[k === 0 ? S - 2 : k - 1], a: V3 = [u[0] - d[0], u[1] - d[1], u[2] - d[2]], b: V3 = [e[0] - w[0], e[1] - w[1], e[2] - w[2]]; const v: V3 = [b[1] * a[2] - b[2] * a[1], b[2] * a[0] - b[0] * a[2], b[0] * a[1] - b[1] * a[0]], l = Math.hypot(...v); const p = row[k], q = v[0] * p[0] + v[1] * (p[1] - F.low(0.085)) + v[2] * (p[2] + (p[1] < 0.03 ? -0.03 : 0.01)) < 0 ? -1 : 1; return l > 1e-12 ? ([(q * v[0]) / l, (q * v[1]) / l, (q * v[2]) / l] as V3) : ([0, i < 3 ? -1 : 1, 0] as V3); })); return { g, n }; };
  const full = grid(true), calm = grid(false); // shade from the calm form, so small bumps never speckle the face
  full.g.forEach((row, i) => row.forEach((p, k) => { const keep = 0.86, a = full.n[i][k], b0 = calm.n[i][k], eg: V3 = [p[0] / 0.0056, Math.max(-0.03, p[1] - 0.105) / 0.021, (p[2] + 0.02) / 0.0105], el = Math.hypot(...eg) || 1, un = clamp((-b0[1] - 0.45) / 0.3) * clamp((F.low(0.05) - p[1]) / 0.012), b = [0, 1, 2].map(z => lerp(eg[z] / el, b0[z], Math.max(un, 0.12))) as V3, v: V3 = [lerp(a[0], b[0], keep), lerp(a[1], b[1], keep), lerp(a[2], b[2], keep)], l = Math.hypot(...v) || 1, o = 1; M.p.push(...p); M.n.push((o * v[0]) / l, (o * v[1]) / l, (o * v[2]) / l); M.c.push(0xffffff); M.j.push(jh, 0, 0, 0); M.w.push(1, 0, 0, 0); M.s!.push(clamp((-b0[1] - 0.44) / 0.56) * clamp((F.low(0.05) - p[1]) / 0.008) * clamp((p[2] + 0.046) / 0.012) + (brow && p[2] > 0.012 && p[1] > F.ey + 0.008 ? brow(p[0], p[1]) : 0)); }));
  for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < S - 1; k++) { const a = i * S + k, b = a + 1, c = a + S, d = c + 1; M.i.push(a, b, d, a, d, c); }
  const add = (m: Mesh) => { const b = M.p.length / 3; for (const k of ['p', 'n', 'c', 'w', 'j'] as const) M[k].push(...m[k]); for (const q of m.i) M.i.push(q + b); for (let q = 0; q < m.p.length / 3; q++) M.s!.push(m.s?.[q] ?? 0); };
  { const e = ears(F, jh), n0 = M.p.length / 3; add(e); M.ear = Array.from({ length: M.p.length / 3 }, (_, i) => i < n0 ? 0 : e.ear![i - n0]); }
  // neck: leans forward into the skull, widens into the shoulders
  const nw = neckW(F), N = 28, L = 20, V: V3[][] = []; for (let i = 0; i <= L; i++) { const t = i / L, y = lerp(-0.088 + F.kid * 0.042, 0.066, t), fl = neckF(F, y), zc = lerp(-0.031 + F.kid * 0.015, -0.0075, clamp((y + 0.04) / 0.1)); V.push(Array.from({ length: N + 1 }, (_, k) => { const a = (k / N) * Math.PI * 2; const in_ = clamp((0.012 - y) / 0.03), lim = lerp(-0.0525 + 0.038 * clamp((-0.018 - y) / 0.036), -0.0375, F.kid); return [Math.sin(a) * nw * fl * (1 - in_ * 0.06 - 0.42 * clamp((-0.024 - y) / 0.035)), y, lerp(zc + Math.cos(a) * (nw * 0.98 + 0.002) * fl, Math.max(lim, zc + Math.cos(a) * (nw * 0.98 + 0.002) * fl), in_)] as V3; })); }
  // the chin throws one curved shadow; below it the neck is lit like the face
  const b0 = M.p.length / 3; V.forEach(row => row.forEach((p, k) => { const a = (k / N) * Math.PI * 2, w = clamp((p[1] + 0.05) / 0.065), edge = F.cy - 0.0065 - Math.cos(a) * 0.0065 + Math.sin(a) * 0.004 - 0.09 * clamp((0.25 - Math.cos(a)) / 0.7) ** 1.4 /* behind the ears it runs down into the collar, or a pale square is left on the nape */; M.p.push(...p); M.n.push(Math.sin(a), 0, Math.cos(a)); M.c.push(0xffffff); M.j.push(jh, jc, 0, 0); M.w.push(w, 1 - w, 0, 0); M.s!.push(clamp(0.5 + (p[1] - edge) / 0.024)); })); for (let i = 0; i < L; i++) for (let k = 0; k < N; k++) { const a = b0 + i * (N + 1) + k, b = a + 1, c = a + N + 1, d = c + 1; M.i.push(a, b, d, a, d, c); }
  if (F.kid < 1) { const at = (y: number, a: number): V3 => { const fl = neckF(F, y), zc = lerp(-0.031 + F.kid * 0.015, -0.0075, clamp((y + 0.04) / 0.1)), in_ = clamp((0.012 - y) / 0.03), z = zc + Math.cos(a) * (nw * 0.98 + 0.002) * fl; return [Math.sin(a) * nw * fl * (1 - in_ * 0.06 - 0.42 * clamp((-0.024 - y) / 0.035)), y, lerp(z, Math.max(-0.0525 + 0.038 * clamp((-0.018 - y) / 0.036), z), in_)]; };
    // the cord from behind the ear to the pit of the throat: one stroke each side, thick in the middle and gone at both ends
    const stroke = (P: (t: number) => [number, number], h: number) => { const n = 12, q0 = M.p.length / 3; for (let i = 0; i <= n; i++) { const t = i / n, [y, a] = P(t), [y1, a1] = P(Math.min(1, t + 0.02)), [y0, a0] = P(Math.max(0, t - 0.02)), dy = y1 - y0, da = (a1 - a0) * nw, l = Math.hypot(dy, da) || 1, e = h * Math.sin(Math.PI * clamp(0.04 + 0.92 * t)) ** 0.7; for (const k of [-1, 1]) { const p = at(y - (k * e * da) / l, a + (k * e * dy) / l / nw); M.p.push(p[0] + Math.sin(a) * 0.0007, p[1], p[2] + Math.cos(a) * 0.0007); M.n.push(Math.sin(a), 0, Math.cos(a)); M.c.push(0x141414); const w = clamp((p[1] + 0.05) / 0.065); M.j.push(jh, jc, 0, 0); M.w.push(w, 1 - w, 0, 0); M.s!.push(0); } } for (let i = 0; i < n; i++) { const a = q0 + i * 2; M.i.push(a, a + 1, a + 3, a, a + 3, a + 2, a, a + 3, a + 1, a, a + 2, a + 3); } };
    for (const s of [-1, 1]) stroke(t => [lerp(0.012, -0.056, t), s * lerp(1.02, 0.2, t ** 1.25)], 0.00085 + F.old * 0.00025); if (F.f < 0.5) stroke(t => [lerp(-0.012, -0.027, t), 0.2 * Math.sin(t * Math.PI) - 0.03], 0.0008); }
  return M;
}
/** A drawn neck is narrowest under the jaw and spreads into the shoulders, more on men. */
const neckF = (F: FaceP, y: number) => 1 + 0.04 * clamp((y - 0.01) / 0.05) + (0.2 - 0.1 * F.f - 0.1 * F.kid) * clamp((0.0 - y) / 0.085) ** 1.9;
const neckW = (F: FaceP) => F.q.nk + 0.0412 - F.f * 0.0078 - F.kid * 0.0098 + F.st * 0.022;
/** A drawn head is not as deep as a round one: everything behind the ears, hair and all, is drawn in a little. */
export function shallow(M: Mesh): Mesh { for (let i = 0; i < M.p.length; i += 3) { const z = M.p[i + 2], k = clamp((M.p[i + 1] - 0.035) / 0.05); if (z < -0.03) M.p[i + 2] = -0.03 + (z + 0.03) * (1 - 0.15 * k * k * (3 - 2 * k)); } return M; }
/** Two drawn ears: a tilted shell, wide at the top and narrow at the lobe, with the fold and the hollow painted in. */
function ears(F: FaceP, jh: number): Mesh {
  const M: Mesh = { p: [], n: [], c: [], w: [], j: [], i: [], s: [], ear: [] }, eh = ((F.ey - F.ny) * 0.58 + 0.0066) * (1 + F.q.er), em = (F.ey + F.ny) / 2 + 0.0085, zc = -0.0335, eq = skinAt(F, em), ew = eq.w * Math.sqrt(Math.max(0, 1 - ((eq.zc - zc) / (eq.zc - eq.zb)) ** 2)) + 0.0004, U = 48, RR = 20, tl = 0.2, ct = Math.cos(tl), sn = Math.sin(tl);
  for (const s of [-1, 1]) { const b0 = M.p.length / 3; for (let i = 0; i <= RR + 4; i++) for (let k = 0; k <= U; k++) { const th = (k / U) * Math.PI * 2, up = Math.cos(th), bk = Math.sin(th), r = i > RR ? 1 : i / RR, back = i > RR, turn = i === RR + 1 /* just behind the rim, where the skin colour starts again */, root = i > RR + 2 /* behind that the shell runs in to the skull, and a dark line lies where they meet */, hv = clamp((up + 1) / 1.55), sz = lerp(0.0118, 0.0192, hv * hv * (3 - 2 * hv)) * (bk < 0 ? 0.8 : 1), q = turn ? 0.985 : back ? [0.80, 0.765, 0.60][i - RR - 2] : r, y = up * eh * q, z = bk * sz * q;
      const x = back && !turn ? ew - 0.006 + [0.0062, 0.0050, 0][i - RR - 2] + Math.max(0, z / 0.017) * [0.0085, 0.0072, 0][i - RR - 2] : (turn ? -0.0007 : 0) + ew + 0.0022 + Math.max(-0.0012, (z / 0.017) * 0.0142) + 0.0016 * Math.exp(-(((r - 0.88) / 0.11) ** 2)) - 0.0022 * Math.exp(-((r / 0.5) ** 2)); const py = em + y * ct + z * sn * 0.4, pz = zc - z * ct - y * sn; M.p.push(s * x, py, pz); M.ear!.push(s * (bk < 0.2 && r > 0.6 && Math.abs(up) < 0.93 ? 2 : 1));
      const nr = back ? 1 : 0.42 * r, l = Math.hypot(1, nr) || 1, ox = back ? 1.5 /* from behind the shell takes the light the side of the head takes, or it is a brown leaf stuck on the skin */ : 1; M.n.push((s * ox) / l, (up * nr) / l, (-bk * nr) / l); M.j.push(jh, 0, 0, 0); M.w.push(1, 0, 0, 0);
      // the fold runs from the front of the ear over the top and down the back; the hollow sits low and forward
      const ph = th > 4.6 ? th - Math.PI * 2 : th, f1 = 0.5 + (0.085 * Math.sin(clamp((ph + 1.05) / 3.55) * Math.PI) ** 0.7 - Math.abs(r - 0.69)) * 7, dy = up * r + 0.2, dz = bk * r + 0.16, f2 = 0.5 + (0.27 - Math.hypot(dy * 0.72, dz)) * 4; M.s!.push(back ? 1 : clamp(Math.max(ph > -1.05 && ph < 2.5 ? f1 : 0, f2)));
      // and the hollow itself is dark whatever the light does: a bean behind the little flap at the front, with a stroke curling up over it under the rim
      const a2 = clamp((ph + 0.95) / 3.3), ln = ph > -0.95 && ph < 2.35 ? 0.055 * Math.sin(a2 * Math.PI) ** 0.6 - Math.abs(r - 0.66 - 0.05 * a2) : -1, hy = up * r + 0.1, hz = bk * r + 0.06 + 0.35 * (up * r + 0.1) ** 2, bean = 0.36 - Math.hypot(hy * 0.74, hz * 1.12) - (bk < 0 ? 0.16 * Math.max(0, 1 - Math.abs(up * r + 0.02) / 0.22) : 0), dkn = root ? 0.3 : back ? 0 : Math.max(clamp(0.5 + Math.max(ln, bean) * 14), /* an ear is drawn with a closed line, on the cheek side too */ clamp((r - 0.9) / 0.04) * (up < -0.8 && bk < 0.2 ? 0.45 : 1) * clamp((bk + 0.06) / 0.2) /* where it lies on the cheek it runs into the skin: a line there is cut to dashes by the cheek itself */); M.c.push(dkn > 0.01 ? (Math.round(255 * (1 - dkn * 0.92)) * 0x010101) : 0xffffff); }
    for (let i = 0; i <= RR + 3; i++) for (let k = 0; k < U; k++) { const a = b0 + i * (U + 1) + k, b = a + 1, c = a + U + 1, d = c + 1; s > 0 ? M.i.push(a, b, d, a, d, c) : M.i.push(a, d, b, a, c, d); } }
  return M;
}
/** Depth of the back of the neck at a height, for hair that runs down onto it. */
export function napeZ(F: FaceP, y: number) { const nw = neckW(F); return lerp(-0.031 + F.kid * 0.015, -0.0075, clamp((y + 0.04) / 0.1)) - (nw * 0.98 + 0.002) * neckF(F, y); }

/** How far the skin is from the middle of the skull in a direction. */
export const MID: V3 = [0, 0.112, -0.014];
export function reach(F: FaceP): (d: V3) => number { const R = rowsOf(F), lo = R[0][0], hi = R[R.length - 1][0]; const rho = (x: number, y: number, z: number) => { if (y <= lo || y >= hi) return 2; let i = 0; while (i < R.length - 2 && R[i + 1][0] < y) i++; const t = (y - R[i][0]) / (R[i + 1][0] - R[i][0]), L = (c: number) => cr(R[Math.max(0, i - 1)][c], R[i][c], R[i + 1][c], R[Math.min(R.length - 1, i + 2)][c], t), zc = L(4), f = z > zc, n = L(f ? 5 : 6); return (Math.abs(x) / Math.max(1e-4, L(1))) ** n + (Math.abs(z - zc) / Math.max(1e-4, f ? L(2) - zc : zc - L(3))) ** n; }; return d => { let a = 0.02, b = 0.14; for (let i = 0; i < 13; i++) { const m = (a + b) / 2; rho(MID[0] + d[0] * m, MID[1] + d[1] * m, MID[2] + d[2] * m) < 1 ? (a = m) : (b = m); } return a; }; }
