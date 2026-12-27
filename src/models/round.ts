// What is turned or bent, for things one stands right in front of: more points along a line, on a smooth curve through the old ones, and more sides. A corner that is meant stays a corner. `curved` in tools/blender/props/kit.py does the same for what is modelled there.
/** One stretch of the finer line: its two ends, which way the line runs at each of them, which stretch of the old line it lies on, and from where to where on that (0 to 1). */
export interface Stretch { a: number[]; b: number[]; u: number[]; v: number[]; of: number; s: number; t: number }
const len = (v: number[]) => Math.hypot(...v), unit = (v: number[]) => { const l = len(v) || 1; return v.map(q => q / l); }, dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);
/** `corner`: a turn of more degrees than this is an edge. A line that ends where it began has no beginning: a small ring of four or five points is a rope or a hoop, and becomes round. */
export function curved(P: number[][], corner: number, least = 9, most = 3): Stretch[] {
  const n = P.length - 1, d = P.slice(1).map((p, i) => p.map((v, k) => v - P[i][k])), L = d.map(len), u = d.map(unit), loop = n > 3 && len(P[0].map((v, k) => v - P[n][k])) < 1e-6, ring = loop && Math.max(...L) < 2.6 * Math.min(...L);
  const turn = Array.from({ length: n + 1 }, (_, i) => { const p = i ? u[i - 1] : loop ? u[n - 1] : null, q = i < n ? u[i] : loop ? u[0] : null; return p && q ? (Math.acos(Math.max(-1, Math.min(1, dot(p, q)))) * 180) / Math.PI : 0; });
  const way = (i: number) => { const a = i || !loop ? i - 1 : n - 1, b = i < n || !loop ? i : 0; if (a < 0 || b >= n || L[a] < 1e-6 || L[b] < 1e-6) return null; const lo = Math.min(L[a], L[b]), hi = Math.max(L[a], L[b]); if (!ring && (turn[i] > corner || (turn[i] > 18 && hi > 4 * lo) /* a short stretch between two long ones is an edge that was taken off */)) return null; return unit(u[a].map((v, k) => v * L[b] + u[b][k] * L[a])); };
  const out: Stretch[] = []; for (let k = 0; k < n; k++) {
    const A = way(k), B = way(k + 1), m = L[k] > 1e-6 ? Math.min(ring ? 3 : most, 1 + Math.floor(((A ? turn[k] : 0) + (B ? turn[k + 1] : 0)) / 2 / least)) : 1, mirror = (w: number[]) => { const c = 2 * dot(u[k], w); return u[k].map((v, i) => v * c - w[i]); }, a = A ?? (B ? mirror(B) : u[k]), b = B ?? (A ? mirror(A) : u[k]);
    const at = (t: number) => (t === 0 ? P[k] : t === 1 ? P[k + 1] : P[k].map((p, i) => p * (2 * t ** 3 - 3 * t * t + 1) + a[i] * L[k] * (t ** 3 - 2 * t * t + t) + P[k + 1][i] * (3 * t * t - 2 * t ** 3) + b[i] * L[k] * (t ** 3 - t * t))), to = (t: number) => (m === 1 ? (t ? b : a) : unit(P[k].map((p, i) => (P[k + 1][i] - p) * (6 * t - 6 * t * t) + a[i] * L[k] * (3 * t * t - 4 * t + 1) + b[i] * L[k] * (3 * t * t - 2 * t))));
    for (let q = 0; q < m; q++) out.push({ a: at(q / m), b: at((q + 1) / m), u: to(q / m), v: to((q + 1) / m), of: k, s: q / m, t: (q + 1) / m });
  } return out;
}
/** How many sides something round of this radius gets: as many as it takes that no corner shows from two metres off, and not twice as many as somebody asked for. */
export const around = (seg: number, r: number) => Math.max(seg, Math.min(seg * 2 + 2, r < 0.05 ? 8 : r < 0.12 ? 12 : r < 0.3 ? 16 : r < 0.8 ? 22 : r < 1.6 ? 28 : r < 3 ? 36 : 48));
