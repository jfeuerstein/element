import type * as THREE from 'three';
import { clamp, lerp, TAU } from '../core/math';
import type { Look } from './people';
import { Sdf, V3 } from './sdf';
import { FOLD, J, LINE, mix, Ring, Skin, W } from './skin';

const HB = Math.PI / 2;
export const dk = (c: number, t = 0.3) => mix(c, 0x1c1020, t);
/** How a garment is cut below the sash. tunic: two fronts lapped over each other. vest: open in front, long at the inner corners. tabard: a pointed cloth before and behind, trousers showing at the sides. jacket: a short skirt with points, all trouser below. robe: one long wrap with a slanting edge. */
export type Cut = 'tunic' | 'vest' | 'tabard' | 'jacket' | 'robe';
/** cross: lapped collar. open: two long bands with an under-tunic between. high: a standing collar, closed along a curve to the side. */
export type Neck = 'cross' | 'open' | 'high';
/** What a tailor needs to know about the body being dressed. */
export interface Fit { sk: Skin; l: Required<Look>; m: THREE.Matrix4[]; HY: number; leg: number; tor(y: number): { rx: number; rz: number; z: number }; wT(y: number): W; strip(at: (t: number) => [number, number], w: number, lift: (t: number) => number, col: number): void }

export interface Hang {
  /** the part of the body it covers, as angles round it; the front is π/2 */ a0: number; a1: number; len: number; c: number; trim: number;
  /** how much longer or shorter it is at each place across, as a share of len */ hem?: (u: number) => number;
  /** how far each edge swings round by the time it reaches the hem */ swing?: [number, number]; /** which edges are bound in trim */ sides?: [boolean, boolean];
  /** a piece that goes right round and laps over its own end: how far out its beginning lies, at the belt and at the hem */ over?: [number, number];
  lift?: number; flare?: number; pleat?: number; band?: number; from?: number; stiff?: boolean; /** worn beneath the coat: stays closer to a raised thigh */ under?: boolean;
}
/** One hanging piece of cloth, bound along its edges, with an inked line inside each binding. */
export function hang(f: Fit, h: Hang) {
  const { l, tor, HY, sk } = f, y0 = h.from ?? 0.09, arc = h.a1 - h.a0, n = Math.max(6, Math.round(h.len / 0.05)), seg = Math.max(12, Math.round(arc * 9)) + 8, S = h.sides ?? [true, true], [s0, s1] = h.swing ?? [0, 0], lift = h.lift ?? 0, fl = h.flare ?? 0.05, pk = h.pleat ?? 1, band = h.band ?? (l.armor || l.edge === 'all' ? 0.027 : l.edge === 'hem' ? 0.058 : 0.012) /* a broad border, or only a stitched edge */;
  const e0 = 0.02 / arc, b = 0.09 / arc, e = 0.017 / arc, B4 = [0, e0, b, b + e], K: number[] = []; for (let k = 0; k <= seg; k++) K.push(k < 4 ? B4[k] : k > seg - 4 ? 1 - B4[seg - k] : lerp(b + 2 * e, 1 - b - 2 * e, (k - 4) / (seg - 8))); /* an ink line along the free edge, the binding, a finer line, and then the cloth */
  const seed = l.seed, wv = (a: number) => a + 0.12 * Math.sin(a * 2 + seed) + 0.075 * Math.sin(a * 5 + seed * 2.3), pl = (a: number) => { const q = Math.sin(wv(a) * 9 + 0.8); return q > 0 ? q ** 0.8 : -((-q) ** 1.3); };
  const wS = (a: number, p: V3): W => { const t = clamp((HY + 0.05 - p[1]) / 0.2), x = clamp((p[0] / 0.09) * 0.5 + 0.5), k = clamp((HY - 0.4 - p[1]) / 0.3), fr = clamp(0.7 + Math.sin(a) * 0.34) * (h.stiff ? 0.12 : l.armor && arc > 3.6 ? 0.5 : 1); /* plates hang from the belt whatever the legs do */ return [[J.hips, 1 - t * 0.97 * fr], [J.lL, t * 0.97 * fr * x * (1 - k * 0.45)], [J.lR, t * 0.97 * fr * (1 - x) * (1 - k * 0.45)], [J.skirt, k * 0.4 * fr]]; };
  /* bound edges hang straight: a rippled edge seen side on breaks up into slivers */ const flat = (a: number, o: number) => { const A = h.a0 + s0 * o, B = h.a1 + s1 * o, w = 0.34, g = (d: number) => { const q = clamp(d / w); return q * q * (3 - 2 * q); }; return (S[0] ? g(a - A) : 1) * (S[1] ? g(B - a) : 1); };
  const hemOf = (x: number) => (h.hem?.(x) ?? 0) + (h.stiff ? 0 : (0.011 + 0.007 / Math.max(h.len, 0.2)) * Math.sin(x * arc * 8.5 + seed * 1.7) * Math.sqrt(Math.max(0, Math.sin(clamp(x) * Math.PI))) * (1 - 0.9 * Math.abs(Math.cos(h.a0 + x * arc)) ** 1.6)); /* no hem hangs dead level */
  const u = (k: number) => K[clamp(k, 0, seg)], row = (t: number, d: number, out: number, c: number, plain: boolean): Ring => { const y = y0 - h.len * t - d, q = tor(Math.max(y, -0.02)), L = h.len * t, /* it starts well inside the belt and only then comes out over the hips, so the two never cut into each other */ rise = clamp((L - 0.0225) / 0.034), w = 0.0035 + (0.0025 + lift) * rise + fl * t ** 0.9 * rise + 0.0165 * clamp((L - 0.0215) / 0.105) + out, o = clamp((t - 0.12) / 0.88) ** 1.2;
    return { o: [0, y, q.z * (1 - t)], u: [q.rx + w, l.slant * t * t, 0], v: [0, 0, q.rz + w * 1.15], c, w: (a, p) => { /* the binding goes with the cloth beside it, or a wide stance would pull it out into a patch */ const k = Math.round(((a - h.a0) / arc) * seg), j = S[0] && k < 4 ? 4 : S[1] && k > seg - 4 ? seg - 4 : k; if (j === k) return wS(a, p); const A = h.a0 + s0 * o, B = h.a1 + s1 * o; return wS(lerp(h.a0, h.a1, u(j)), [p[0] + (q.rx + w) * (Math.cos(lerp(A, B, u(j))) - Math.cos(lerp(A, B, u(k)))), p[1], p[2]]); }, n: 2.15, aw: (_, k = 0) => lerp(h.a0 + s0 * o, h.a1 + s1 * o, u(k)), dy: k => -hemOf(u(k)) * L, f: a => 1 + (h.over ? (1 - clamp((a - h.a0 - s0 * o) / (arc + (s1 - s0) * o)) ** 0.7) * (h.over[0] * rise + h.over[1] * t) / (q.rx + w) : 0) + pk * flat(a, o) * ((0.012 + 0.05 * t) * t * pl(a) * (1 - 0.94 * Math.abs(Math.cos(a)) ** 1.6) /* shallow at the sides: a deep pleat seen edge on shreds the hem */ + 0.022 * t * t * Math.sin(a * 3 + seed)), ck: k => { const q = S[0] && k < 3 ? k : S[1] && k > seg - 4 ? seg - 1 - k : 9; return q === 0 ? LINE : plain || q > 2 ? null : q === 1 ? h.trim : LINE; } }; };
  const R: Ring[] = []; for (let i = 0; i < n; i++) R.push(row(i / n, 0, 0, h.c, false)); R.push(row(1, 0, 0, LINE, true), row(1, 0.0035, 0.0012, h.trim, true), row(1, band, 0.003, LINE, true), row(1, band + 0.0026, 0.003, LINE, true));
  const at = (r: Ring, k: number) => 0.075 - r.o[1] - (r.dy?.(k) ?? 0);
  sk.loft(R, seg, { m: f.m[J.hips], a0: h.a0, arc, hard: true, inner: dk(h.c, 0.2), fold: (r, a, k = 0) => [wv(a) + 0.8 / 9 + Math.PI / 18 + (lift > 0.003 ? TAU * 8 : 0), at(r, k), (r.c === h.c && !h.stiff ? FOLD.skirt : 0) + (h.under ? 0.4 : h.stiff || (l.armor && arc > 3.6) ? 0.2 : Math.sin(arc > 3.6 ? a : (h.a0 + h.a1) / 2) > 0 ? 0.2 : -0.2) /* a whole piece of cloth goes round a raised thigh by one side */, h.len * (1 + hemOf(u(k))) - 0.012] });
}

/** Everything that hangs from the sash. */
export function skirts(f: Fit) {
  const { l, leg } = f, long = l.length === 'long', c = l.coat, t = l.th, P = Math.PI;
  if (l.armor) { const pt = (u: number) => 0.34 * clamp(u) ** 2.4; /* one piece all the way round, open only in front, with a point at each front corner and one behind: two sheets that meet seen edge-on shred each other */ hang(f, { a0: HB + 0.2, a1: HB + TAU - 0.2, len: 0.29, c, trim: t, flare: 0.04, hem: u => Math.max(pt(Math.abs(2 * u - 1)), pt(1 - 4 * Math.abs(u - 0.5)) * 0.8), swing: [0.12, -0.12] }); const A = l.armor, N = 6; for (let i = 0; i < N; i++) { const a = HB + (i + 0.5) * (TAU / N); hang(f, { a0: a - 0.46, a1: a + 0.46, len: 0.2, c: A, trim: t, lift: 0.013, flare: 0.035, pleat: 0, stiff: true, band: 0.018, hem: u => -0.12 * Math.abs(u * 2 - 1) }); } return; }
  switch (l.cut) {
    case 'vest': { const L = long ? 0.74 * leg : 0.43, drop = (u: number) => (long ? 0.13 : 0.24) * clamp(u) ** 2.2;
      hang(f, { a0: -0.34, a1: HB - 0.17, len: L, c, trim: t, sides: [false, true], hem: u => drop((u - 0.17) / 0.83), swing: [0, -0.2], lift: 0.005 }); hang(f, { a0: HB + 0.17, a1: P + 0.34, len: L, c, trim: t, sides: [true, false], hem: u => drop((1 - u - 0.17) / 0.83), swing: [0.2, 0], lift: 0.005 });
      /* split up the back: each tail goes with its own leg. The corners are cut nearly square: two long points seen edge-on read as a shredded hem */ /* and runs on well under the front piece at the hip, so a long stride opens no gap there */ hang(f, { a0: P - 0.34, a1: P + HB + 0.05, len: L, c, trim: t, sides: [false, true], hem: u => drop((u - 0.17) / 0.83) * 0.3, swing: [0, -0.07], lift: 0.001 }); hang(f, { a0: P + HB - 0.05, a1: TAU + 0.34, len: L, c, trim: t, sides: [true, false], hem: u => drop((1 - u - 0.17) / 0.83) * 0.3, swing: [0.07, 0], lift: 0.0025 }); break; }
    case 'tabard': { const L = long ? 0.74 * leg : 0.5, tip = (u: number) => 0.16 * (1 - Math.abs(u * 2 - 1)) ** 0.9;
      for (const s of [0, P]) hang(f, { a0: s - 0.95, a1: s + 0.95, len: 0.2, c: dk(c, 0.22), trim: t, flare: 0.022, pleat: 0.4, hem: u => -0.22 * Math.sin(u * P), band: 0.016 });
      hang(f, { a0: P + 0.62, a1: TAU - 0.62, len: L, c, trim: t, hem: tip, lift: 0.0165, flare: 0.04, pleat: 0.4 }); hang(f, { a0: HB - 0.62, a1: HB + 0.62, len: L, c: l.panel || c, trim: t, hem: tip, lift: 0.012, flare: 0.04, pleat: 0.4 }); break; }
    case 'jacket': { const L = 0.15, pt = (u: number) => 0.55 * clamp(u) ** 3;
      hang(f, { a0: P - 0.25, a1: TAU + 0.25, len: L * 1.1, c, trim: t, sides: [false, false], flare: 0.03, pleat: 0.4, hem: u => 0.16 * Math.sin(u * P) }); hang(f, { a0: -0.02, a1: HB + 0.16, len: L, c, trim: t, sides: [false, true], flare: 0.03, pleat: 0.4, hem: pt, lift: 0.003 }); hang(f, { a0: HB - 0.12, a1: P + 0.02, len: L, c, trim: t, sides: [true, false], flare: 0.034, pleat: 0.4, hem: u => pt(1 - u), lift: 0.0135 }); break; }
    case 'robe': { const L = (long ? 0.86 : 0.56) * leg;
      hang(f, { a0: HB - 0.62, a1: HB + 0.5 + TAU, len: L, c, trim: t, sides: [true, false], flare: 0.06, over: [0.012, 0.014], hem: u => -0.3 * (1 - clamp(u * 3.9)) ** 1.7, swing: [0.5, 0] }); break; }
    default: { const L = l.length === 'short' ? 0.2 : 0.37;
      /* one length of cloth right round the body, lapped over itself in front */ hang(f, { a0: HB - 0.24, a1: HB + 0.3 + TAU, len: L, c, trim: t, flare: 0.045, sides: [true, false], over: [0.007, 0.004], hem: u => -0.16 * (1 - clamp(u * 5.9)) ** 2, swing: [0.12, 0] }); }
  }
  if (l.panel && l.cut !== 'tabard') hang(f, { a0: HB - 0.44, a1: HB + 0.44, len: l.cut === 'jacket' ? 0.36 : long ? 0.7 * leg : 0.45, c: l.panel, trim: t, lift: l.cut === 'robe' ? 0.026 : 0.0195, flare: l.cut === 'robe' ? 0.1 : 0.068, pleat: 0.2, hem: u => 0.05 * Math.sin(u * Math.PI) });
}

/** The two long bands of an open vest: from the nape over the shoulder and straight down to the sash. Angle from the back, then height. */
const OPEN: [number, number][] = [[0, 0.5195], [HB * 0.62, 0.5165], [HB * 1.12, 0.509], [Math.PI - 1.02, 0.487], [Math.PI - 0.8, 0.43], [Math.PI - 0.66, 0.35], [Math.PI - 0.54, 0.25], [Math.PI - 0.42, 0.112]];
/** The closing line of a high collar: from the throat across to the armpit and down the side. Angle round the body, then height. */
const SIDE: [number, number][] = [[HB, 0.5], [HB - 0.42, 0.482], [HB - 0.86, 0.44], [HB - 1.12, 0.375], [HB - 1.22, 0.29], [HB - 1.22, 0.2], [HB - 1.2, 0.112]];
const along = (K: [number, number][], t: number): [number, number] => { const u = clamp(t) * (K.length - 1), i = Math.min(K.length - 2, Math.floor(u)), f = u - i, P = (q: number, c: number) => K[Math.max(0, Math.min(K.length - 1, q))][c], C = (c: number) => { const a = P(i - 1, c), b = P(i, c), d = P(i + 1, c), e = P(i + 2, c); return 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f * f * f); }; return [C(0), C(1)]; };
/** Half the width of the gap an open vest leaves down the front, as an angle, at each height. */
export const gapOf = (y: number) => { let lo = 0, hi = 1; for (let i = 0; i < 16; i++) { const t = (lo + hi) / 2; along(OPEN, t)[1] > y ? (lo = t) : (hi = t); } return Math.max(0, Math.PI - along(OPEN, lo)[0]); };

export function neck(f: Fit) {
  const { sk, l, m } = f, hip = m[J.hips];
  if (l.neck === 'open') for (const s of [-1, 1]) f.strip(t => { const [ph, y] = along(OPEN, t); return [-HB + s * ph, y]; }, 0.0165, t => lerp(0.002, 0.0085, clamp(t * 1.8 - 0.3)) - 0.014 * clamp((0.143 - along(OPEN, t)[1]) / 0.012), l.tn);
  if (l.neck === 'high') {
    f.strip(t => along(SIDE, t), 0.0125, () => 0.004, l.tn); for (const t of [0.24, 0.44, 0.64]) { const [a, y] = along(SIDE, t); f.strip(q => [a - 0.13 + q * 0.26, y + 0.004 - q * 0.008], 0.0045, () => 0.0085, l.tn); }
    const R: Ring[] = ([/* it grows out of the shoulder: the lowest ring is inside the cloth below, so no rim stands off it */ [0.476, -0.012, l.coat], [0.489, -0.0005, l.coat], [0.5, 0.0035, l.coat], [0.511, 0.0085, l.coat], [0.526, 0.0165, l.coat], [0.5275, 0.0165, LINE], [0.529, 0.0175, l.tn], [0.541, 0.0205, LINE], [0.5425, 0.0195, LINE], [0.538, 0.015, dk(l.coat, 0.5)], [0.51, 0.006, dk(l.coat, 0.5)]] as [number, number, number][]).map(([y, e, c]) => { const q = f.tor(Math.min(y, 0.5215)); return { o: [0, y, q.z + (y - 0.49) * 0.12], u: [q.rx + e, 0, 0], v: [0, -0.012, q.rz + e], c, w: [[J.chest, 1 - 0.18 * clamp((y - 0.489) / 0.03)], [J.head, 0.18 * clamp((y - 0.489) / 0.03)]], n: 2.25 - 0.15 * clamp((y - 0.489) / 0.03) } as Ring; }); sk.loft(R, 36, { m: hip });
  }
}

/** Stiff cloth caps that carry the line of the shoulders out past the arm; a `wing` runs to a point. */
export function caps(f: Fit) {
  const { sk, l, m } = f; if (l.caps === 'none' || l.armor) return; const wing = l.caps === 'wing' ? 1 : 0, big = l.build === 'wedge' ? 1.12 : 1;
  for (const s of [1, -1]) { const c = s > 0 ? J.aL : J.aR, R: Ring[] = ([/* it leaves the shoulder low, near the neck, and slopes out: a cap that stands up reads as a ball */ [0.053, 0.006, l.coat, -0.066], [0.0515, 0.028, l.coat, -0.05], [0.044, 0.049, l.coat, -0.03], [0.028, 0.0635, l.coat, -0.013], [0.004, 0.072, l.coat, -0.003], [-0.02, 0.0775, l.coat, 0.002], [-0.034, 0.0805, LINE, 0.003], [-0.037, 0.0815, l.ts, 0.003], [-0.053, 0.085, LINE, 0.004], [-0.056, 0.083, LINE, 0.004], [-0.04, 0.074, dk(l.coat, 0.5), 0.002], [0.0, 0.062, dk(l.coat, 0.5), 0]] as [number, number, number, number][]).map(([y, r, cc, x]) => ({ o: [s * x, y, 0], u: [r * big, 0, 0], v: [0, 0, r * 1.05 * big], c: cc, w: [[c, 0.5], [J.chest, 0.5]], dy: (_k: number, a = 0) => { const out = Math.max(0, Math.cos(a) * s), q = clamp((0.05 - y) / 0.1); return q * (0.02 * Math.max(0, -Math.cos(a) * s) - wing * 0.04 * out ** 3); } })) as Ring[]; sk.loft(R, 28, { m: m[c], capA: true }); }
}

/** The belt at the waist. sash: wound cloth with a knot and tails. wide: a broad band with a cord round it. plate: leather with a clasp. */
export function belt(f: Fit) {
  const { sk, l, m, tor, wT, HY } = f, hip = m[J.hips], up = l.armor ? 0.0085 : -0.0062 /* over the lowest plate; on cloth it lies in, and the cloth swells a little above and below it */, ring = (L: [number, number, number][]) => sk.loft(L.map(([y, e0, c]) => { const q = tor(y), e = e0 + (e0 > 0.005 ? up : up * 0.4); return { o: [0, y, q.z], u: [q.rx + e, 0, 0], v: [0, 0, q.rz + e], c, w: wT(y), n: 2.25 } as Ring; }), 36, { m: hip });
  const front = (y: number, e1: number, x = 0): V3 => { const q = tor(y), e = e1 + up; return [x, y, q.z + (q.rz + e) * Math.sqrt(Math.max(0, 1 - (x / (q.rx + e)) ** 2))]; }, C = l.sash, S = new Sdf().set({ c: C, k: 0.008 });
  if (l.belt === 'plate') { ring([[0.066, 0.0095, LINE], [0.07, 0.0125, C], [0.0745, 0.0135, LINE], [0.0765, 0.0135, C], [0.129, 0.0125, LINE], [0.131, 0.0125, C], [0.1355, 0.0115, C], [0.139, 0.003, LINE]]); const p = front(0.103, 0.013); S.ell(p, [0.033, 0.027, 0.0095], { c: LINE, k: 0.001 }).ell([p[0], p[1], p[2] + 0.004], [0.029, 0.0235, 0.0095], { c: l.trim, k: 0.001 }).ell([p[0], p[1], p[2] + 0.0105], [0.013, 0.0105, 0.006], { c: C, k: 0.001 }); sk.sculpt(S.mesh(0.0062), hip, { j: () => J.hips }); return; }
  const wide = l.belt === 'wide'; if (wide) ring([[0.0645, 0.0095, LINE], [0.068, 0.0125, C], [0.092, 0.0135, C], [0.094, 0.013, LINE], [0.0965, 0.0165, l.trim], [0.1085, 0.0165, l.trim], [0.111, 0.013, LINE], [0.1135, 0.0135, C], [0.142, 0.0115, C], [0.151, 0.0105, C], [0.155, 0.003, LINE]]); else ring([[0.071, 0.009, LINE], [0.0745, 0.0118, C], [0.099, 0.0145, C], [0.101, 0.0125, LINE], [0.1035, 0.013, C], [0.137, 0.0105, C], [0.141, 0.003, LINE]]);
  const kn = front(wide ? 0.102 : 0.106, 0.017, 0.046), kc = wide ? l.trim : C; S.set({ c: kc }).ell(kn, [0.024, 0.02, 0.0155]).ell([kn[0] + 0.03, kn[1] + 0.007, kn[2] - 0.006], [0.024, 0.0135, 0.0085], { rot: [0, 0.4, 0.5] }).ell([kn[0] - 0.028, kn[1] - 0.003, kn[2] + 0.001], [0.023, 0.012, 0.0085], { rot: [0, -0.2, 0.42] }); sk.sculpt(S.mesh(0.0065), hip, { j: () => J.hips });
  // two tails, cut on the slant, that fall over the front of the skirt
  for (const [dx, L, dz] of l.panel && l.cut !== 'tabard' ? [[0.03, 0.235, 0.056]] : [[-0.012, 0.3, 0.02], [0.03, 0.235, 0.025]]) { const R: Ring[] = [], n = 9; for (let i = 0; i <= n; i++) { const t = i / n, w = 0.0165 + 0.013 * t, y = kn[1] - 0.008 - L * t, q = tor(Math.max(0, y)); R.push({ o: [kn[0] + dx * (0.5 + t * 1.6), y, q.z * (1 - t) + q.rz + dz + t * (l.cut === 'jacket' || l.length === 'short' ? 0.02 : l.cut === 'robe' ? 0.13 : l.panel ? 0.085 : 0.054)], u: [w, 0, 0.0045 * Math.sin(t * 6 + dx * 90)], v: [0, 0, 0.0036], n: 2.6, c: i === n ? LINE : kc, w: (_, p) => { const k = clamp((HY + 0.08 - p[1]) / 0.3); return [[J.hips, 1 - k * 0.75], [J.lL, k * 0.45], [J.skirt, k * 0.3]]; }, dy: (_k: number, a = 0) => -0.02 * t * Math.cos(a) } as Ring); } sk.loft(R, 14, { m: hip, capB: true }); }
}
