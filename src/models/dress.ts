// Puts modelled clothes on a person of the crowd. An outfit is cut once, on a grown figure; here it is fitted to this person's joints, girth and neck, and the loose pieces they do not wear are left out.
// Several outfits share a pack (tools/blender/cast/body/town_pack.py): a colour of its 7th group is called `sash@7`, and `sets` says which groups an outfit always has (0), which each loose piece adds (5) and what is left out under it (-5, or -45: under either). Who wears what is decided in src/data/outfits.ts.
import type { Dress } from '../data/outfits';
import type { Pack, Raw } from './figure';
import type { Look, Rig } from './people';
/** The body somebody would have in code, and what else an outfit is fitted to: height of the hips, length of a leg, height of the neck joint over the hips, how thick arms, hands and legs are beside a plain person's, half the width of the neck in metres. */
export interface Fit { dim: Rig['dim']; hy: number; leg: number; jh: number; arm: number; hand: number; thigh: number; neck: number }
export type Wardrobe = Pack & { sets?: Record<string, Record<string, number[]>>; /** colours of cloth that is seen from both sides, and the colour of its back */ back?: Record<number, number> };
const within = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x)), ease = (a: number, b: number, x: number) => { const t = within((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Values given at heights, between which it goes evenly. */
const along = (at: number[], v: number[]) => (x: number) => { if (x <= at[0]) return v[0]; for (let i = 1; i < at.length; i++) if (x < at[i]) return v[i - 1] + ((v[i] - v[i - 1]) * (x - at[i - 1])) / (at[i] - at[i - 1]); return v[v.length - 1]; };
const LEFT = new Set([3, 4, 5, 17, 20, 22, 28]), RIGHT = new Set([6, 7, 8, 18, 21, 23, 29]), HAND = new Set([5, 17, 20, 22, 28, 8, 18, 21, 23, 29]), LEG = new Set([9, 10, 11, 12, 13, 14]), AX = Math.sin(0.72), AY = -Math.cos(0.72);
/** How much wider and deeper this person is than the figure the outfit was cut on, by height over the hips. */
function girth(m: Record<string, any>, f: Fit) { const w = m.was as number[], D = f.dim, q = (a: number, b: number) => within(a / b, 0.78, 1.34), sh = q(D.sh, m.cut[2]); return { sh, wide: along([-0.5, -0.02, 0.09, 0.30, 0.36], [1 + (q(D.hem[0], w[1]) - 1) * 0.7, q(D.hem[0], w[1]), q(D.hip, w[0]), (q(D.hip, w[0]) + sh * 3) / 4, sh]), front: along([-0.5, -0.02, 0.16, 0.27, 0.46], [1 + (q(D.hem[1], w[2]) - 1) * 0.7, q(D.hem[1], w[2]), q(D.belly, w[4]), q(D.front, w[3]), 1 + (q(D.front, w[3]) - 1) * 0.5]), back: along([-0.5, -0.02, 0.10, 0.40, 0.48], [1 + (q(D.hem[1], w[2]) - 1) * 0.7, q(D.hem[1], w[2]), q(D.back, w[5]), 1 + (q(D.back, w[5]) - 1) * 0.6, 1]) }; }
/** The person's own measures over these clothes, so that hands and skirts lie on them. */
export function dressDim(h: Wardrobe, o: Dress, f: Fit): Partial<Rig['dim']> { const d = h.dim![o.id], g = girth(d, f), thick = (1 + f.thigh) / 2 /* half of it is cloth */; return { front: d.front * g.front(0.27), belly: d.belly * g.front(0.16), back: d.back * g.back(0.1), hip: d.hip * g.wide(0.09), hem: [d.hem[0] * g.wide(-0.02), d.hem[1] * g.front(-0.02), d.hem[2]], ...(d.thigh && { thigh: [d.thigh[0] * thick, d.thigh[1] * thick, d.thigh[2] * (f.leg / d.cut[1])] }) }; }
export function* fitting(h: Wardrobe, r: Raw, d: Dress, f: Fit): Generator<void, Raw> {
  const dim = h.dim![d.id], set = h.sets![d.id], on = new Set(Object.keys(set).filter(k => k[0] === '-' ? ![...k.slice(1)].some(c => d.on.includes(+c)) /* cloth that lies wholly under one of these pieces */ : k === '0' || d.on.includes(+k)).flatMap(k => set[k])), [hy0, leg0, sh0, sy0, jh0] = dim.cut as number[], n = r.n, wears = h.pal!.map(k => on.has(+k.split('@')[1])), back = h.pal!.map((_, i) => h.back?.[i] ?? -1), to = new Int32Array(n).fill(-1), from = new Int32Array(n) /* the other way round: a pack holds many outfits, and only the points of this one are walked through */, ix = new Uint32Array(r.ix.length); let m = 0, t = 0, both = 0;
  for (let i = 0; i < r.ix.length; i += 3) { if (i % 49152 === 49149) yield; if (!wears[r.col[r.ix[i]]]) continue; if (back[r.col[r.ix[i]]] >= 0) both += 3; for (let q = 0; q < 3; q++) { const v = r.ix[i + q]; if (to[v] < 0) { from[m] = v; to[v] = m++; } ix[t++] = to[v]; } }
  const take = <A extends Float32Array | Uint8Array | Uint16Array>(a: A, k: number): A => { const o = new (a.constructor as any)(m * k) as A; for (let i = 0; i < m; i++) { const s = from[i] * k; for (let q = 0; q < k; q++) o[i * k + q] = a[s + q]; } return o; };
  yield; const p = take(r.p, 3); yield; const no = take(r.no, 3); yield; const hu = take(r.hu, 3); yield; const col = take(r.col, 1), sh = take(r.sh, 1), kind = take(r.kind, 1); yield; const fold = take(r.fold, 4); yield; const si = take(r.si, 4); yield; const sw = take(r.sw, 4); yield; const o: Raw = { n: m, t: t / 3, p, no, hu, col, sh, kind, fold, si, sw, ix: ix.slice(0, t) };
  const g = girth(dim, f), kl = f.leg / leg0, sy1 = f.dim.sy + 0.12, nk = within(f.neck / (dim.neck), 0.72, 1.3), low0 = hy0 - 0.03, low1 = f.hy - 0.03;
  for (let i = 0; i < m; i++) {
    if (!(i & 2047)) yield; const a = i * 3, x = o.p[a], y = o.p[a + 1], z = o.p[a + 2], hh = y - hy0; let wl = 0, wr = 0, wh = 0, wg = 0;
    for (let q = 0; q < 4; q++) { const j = o.si[i * 4 + q], w = o.sw[i * 4 + q]; if (LEFT.has(j)) wl += w; else if (RIGHT.has(j)) wr += w; else if (LEG.has(j)) wg += w; if (HAND.has(j)) wh += w; }
    const hangs = o.fold[i * 4 + 3] !== 0 && o.fold[i * 4 + 2] !== 0, wa = wl + wr;
    // the trunk and all that hangs from it: wider and deeper height by height, the leg's length below the hips, the neck as wide as this neck
    let kx = g.wide(hh), kz = g.front(hh) + (g.back(hh) - g.front(hh)) * ease(0.03, -0.03, z), Y = y > low0 ? hh + f.hy : y > 0.08 ? low1 + (y - low0) * kl : y; if (y > low0) Y += (sy1 - sy0) * ease(0.3, 0.42, hh) + (f.jh - jh0 - sy1 + sy0) * ease(0.46, 0.53, hh) * ease(0.13, 0.08, Math.hypot(x, z));
    let X = x * kx, Z = z * kz; { const c = ease(0.462, 0.5, hh) * ease(0.115, 0.075, Math.hypot(x, z + 0.01)) * (1 - wa); X += (x * nk - X) * c; Z += ((z + 0.01) * nk - 0.01 - Z) * c; }
    if (!hangs && wg > 0) { const s = x > 0 ? 0.078 : -0.078, kt = 1 + (f.thigh - 1) * ease(0.1, 0.3, y); X += (s + (x - s) * kt - X) * wg; Z += (z * kt - Z) * wg; kx += (1 - kx) * wg; kz += (1 - kz) * wg; }
    if (wa > 0) { const s = wl > wr ? 1 : -1, dx = x - s * sh0, dy = y - hy0 - sy0, dz = z + 0.008, e = dx * s * AX + dy * AY, k = 1 + ((wh > 0.5 ? f.hand : f.arm) - 1) * ease(0, 0.1, e), px = s * AX * e, py = AY * e; X += (s * f.dim.sh + px + (dx - px) * k - X) * wa; Y += (f.hy + sy1 + py + (dy - py) * k - Y) * wa; Z += (-0.008 + dz * k - Z) * wa; kx += (1 - kx) * wa; kz += (1 - kz) * wa; }
    if (o.fold[i * 4 + 2] || o.fold[i * 4 + 3]) o.fold[i * 4 + 1] += f.hy - Y - (hy0 - y);
    o.p[a] = X; o.p[a + 1] = Y; o.p[a + 2] = Z; const nx = o.no[a] / kx, ny = o.no[a + 1], nz = o.no[a + 2] / kz, L = Math.hypot(nx, ny, nz) || 1; o.no[a] = nx / L; o.no[a + 1] = ny / L; o.no[a + 2] = nz / L;
  }
  yield; return both ? yield* lined(o, back, both) : o;
}
/** The back of hanging cloth: the same triangles once more, turned over, in the colour of the lining and all in shade. Both sides hang by the same threads, so neither ever comes through the other. */
function* lined(o: Raw, back: number[], more: number): Generator<void, Raw> {
  const to = new Int32Array(o.n).fill(-1), from: number[] = [], ix = new Uint32Array(o.ix.length + more); ix.set(o.ix); let t = o.ix.length;
  for (let i = 0; i < o.ix.length; i += 3) if (back[o.col[o.ix[i]]] >= 0) for (const q of [0, 2, 1]) { const v = o.ix[i + q]; if (to[v] < 0) { to[v] = o.n + from.length; from.push(v); } ix[t++] = to[v]; }
  yield; const n = o.n + from.length, grow = <A extends Float32Array | Uint8Array | Uint16Array>(a: A, k: number, turn = 1): A => { const b = new (a.constructor as any)(n * k) as A; b.set(a as any); for (let j = 0, t = o.n * k; j < from.length; j++) for (let q = 0, v = from[j] * k; q < k; q++) b[t++] = a[v + q] * turn; return b; };
  const p = grow(o.p, 3); yield; const no = grow(o.no, 3, -1); yield; const hu = grow(o.hu, 3, -1); yield; const fold = grow(o.fold, 4); yield; const si = grow(o.si, 4); yield; const sw = grow(o.sw, 4); yield; const r: Raw = { n, t: t / 3, p, no, hu, col: grow(o.col, 1), sh: grow(o.sh, 1, 0), kind: grow(o.kind, 1), fold, si, sw, ix }; for (let j = o.n; j < n; j++) r.col[j] = back[r.col[j]]; return r;
}
