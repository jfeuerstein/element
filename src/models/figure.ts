// Unpacks people: the hero, the heads and the dressed bodies all come in the one form written by tools/blender/figure_pack.py, which says what is stored and what is worked out again here.
// Every step below mirrors one there; both add up whole numbers, so both arrive at the same figure.
import { inflateSync } from 'three/examples/jsm/libs/fflate.module.js';
export interface Pack { /** points, triangles, and points before those between two colours are doubled */ n: number; t: number; v: number; /** metres in one step, where counting starts, how coarsely a face keeps its normals, and one step of a direction */ step: number; o: number[]; face: number; miss: number[]; cls: number[]; s: number[]; /** all normals added up, for the test */ sum: number; z: string; /** the nose as measured by tools/blender/cast/muzzle.py, see lips.ts */ m?: number[]; /** names of the colours, and sizes the poses need: bodies.ts */ pal?: string[]; dim?: Record<string, any> }
/** `kind` is what a point belongs to: 0 cloth, 1 skin, 2 the face and skull, 3 hair. `hu` points outwards for the ink line and is as long as the line is wide. */
export interface Raw { n: number; t: number; p: Float32Array; no: Float32Array; hu: Float32Array; col: Uint8Array; sh: Uint8Array; kind: Uint8Array; fold: Float32Array; si: Uint16Array; sw: Float32Array; ix: Uint32Array }
/** Working space, kept from one person to the next: the edges of the walk (from, to, the corner across, colour, next, last), what is done, where each point's edge is, and sums. */
let room = 0, sums = 0, W32: Int32Array[] = [], W64: Float64Array[] = []; const R = new Float64Array(3);
export function unpack(h: Pack): Raw {
  const s = atob(h.z), zs = new Uint8Array(s.length); for (let i = 0; i < zs.length; i++) zs[i] = s.charCodeAt(i);
  const big = h.s[0], size = h.s.reduce((a, v, i) => (i && !(i & 1) ? a + v * (h.s[i - 1] || 1) : a), big * 3), b = inflateSync(zs, { out: new Uint8Array(size) }), V = h.v, T = h.t, n = h.n; let at = big * 3, k = 1, got = 0;
  /** the next stream, see `pour` (figure_pack.py). `zig`: small numbers of either sign were written as small numbers */
  const take = (zig: boolean) => {
    const m = h.s[k], len = h.s[k + 1], o = new Int32Array(len || V), f = at; k += 2; at += (m || 1) * len;
    if (m > 1) { for (let i = 0; i < len; i++) o[i] = b[f + i] | (b[f + len + i] << 8); for (let q = 2; q < m; q++) for (let i = 0; i < len; i++) o[i] |= b[f + q * len + i] << (q * 8); } else for (let i = 0; i < len; i++) { let v = b[f + i]; if (v === 255 && !m) { v += b[got] | (b[big + got] << 8) | (b[big * 2 + got] << 16); got++; } o[i] = v; }
    if (zig) for (let i = 0; i < len; i++) { const v = o[i]; if (v) o[i] = (v >>> 1) ^ -(v & 1); } return o; };
  if (room < T * 2 + V) { room = T * 2 + V; W32 = Array.from({ length: 12 }, () => new Int32Array(room + 8)); } if (sums < V) { sums = V; W64 = [new Float64Array(V * 3 + 3), new Float64Array(V * 3 + 3)]; }
  const op = take(false), cs = take(false), rf = take(false), X = [take(true), take(true), take(true)], [A, B, C, Q, nx, pv, dead, out, st, pa, pb, pc] = W32, ix = new Uint32Array(T * 3), tc = new Uint8Array(T), P = new Int32Array(V * 3 + 3), nil = V; out.fill(-1, 0, V);
  // the walk over the surface: letters as in `walk` (figure_pack.py)
  let E = 0, v = 0, t = 0, r = 0, ci = 0, sp = 0, last = 0;
  const edge = (a: number, b: number, c: number, q: number) => { A[E] = a; B[E] = b; C[E] = c; Q[E] = q; dead[E] = 0; return E++; }, born = (a: number, b: number, c: number) => { pa[v] = a; pb[v] = b; pc[v] = c; for (let q = 0; q < 3; q++) P[v * 3 + q] = P[a * 3 + q] + P[b * 3 + q] - P[c * 3 + q] + X[q][v]; return v++; }, first = (old: number) => { const l = v ? v - 1 : nil; return old ? v - 1 - rf[r++] : born(l, l, l); };
  for (let i = 0; i < op.length; i++) {
    let e = -1, o = op[i]; while (sp) if (!dead[e = st[--sp]]) break; else e = -1;
    if (o === 4) { dead[e] = 1; continue; }
    const q = o & 16 ? cs[ci++] : e < 0 ? last : Q[e]; o &= 15; last = q; tc[t] = q; const f = t++ * 3;
    if (e < 0) { o -= 6; const a = first(o & 1), b = first(o & 2), c = first(o & 4), x = edge(a, b, c, q), y = edge(b, c, a, q), z = edge(c, a, b, q); nx[x] = y; nx[y] = z; nx[z] = x; pv[x] = z; pv[y] = x; pv[z] = y; out[a] = x; out[b] = y; out[c] = z; st[sp++] = z; st[sp++] = y; st[sp++] = x; ix[f] = a; ix[f + 1] = b; ix[f + 2] = c; continue; }
    const a = A[e], b = B[e], l = pv[e], j = nx[e]; let x: number; dead[e] = 1;
    if (o === 3) { x = A[l]; dead[l] = dead[j] = 1; out[a] = out[b] = out[x] = -1; const y = pv[l], z = nx[j]; nx[y] = z; pv[z] = y; }
    else if (o === 1) { x = B[j]; dead[j] = 1; const g = edge(a, x, b, q); out[b] = -1; out[a] = g; nx[l] = g; pv[g] = l; const z = nx[j]; nx[g] = z; pv[z] = g; st[sp++] = g; }
    else if (o === 2) { x = A[l]; dead[l] = 1; const y = pv[l], g = edge(x, b, a, q); out[a] = -1; out[x] = g; nx[y] = g; pv[g] = y; nx[g] = j; pv[j] = g; st[sp++] = g; }
    else { x = o ? v - 1 - rf[r++] : born(a, b, C[e]); const w = out[x], g = edge(a, x, b, q), z = edge(x, b, a, q); out[a] = g; out[x] = z; nx[l] = g; pv[g] = l; nx[z] = j; pv[j] = z; if (w >= 0) { const y = pv[w]; nx[g] = w; pv[w] = g; nx[y] = z; pv[z] = y; } else { nx[g] = z; pv[z] = g; } st[sp++] = g; st[sp++] = z; }
    ix[f] = b; ix[f + 1] = a; ix[f + 2] = x;
  }
  // which way each point faces: the triangles round it, the larger the more they count
  const M = W64[0], D = W64[1]; M.fill(0, 0, V * 3); D.fill(0, V * 3, V * 3 + 3);
  for (let i = 0; i < T * 3; i += 3) { const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3, x = P[a], y = P[a + 1], z = P[a + 2], ex = P[b] - x, ey = P[b + 1] - y, ez = P[b + 2] - z, fx = P[c] - x, fy = P[c + 1] - y, fz = P[c + 2] - z, u = ey * fz - ez * fy, v = ez * fx - ex * fz, w = ex * fy - ey * fx; M[a] += u; M[a + 1] += v; M[a + 2] += w; M[b] += u; M[b + 1] += v; M[b + 2] += w; M[c] += u; M[c + 1] += v; M[c + 2] += w; }
  const cl = take(false), w0 = take(true), w1 = take(true), lw = take(true), sd = take(true), f0 = take(true), f1 = take(true), u0 = take(true), u1 = take(true), n0 = take(true), n1 = take(true), o0 = take(true), o1 = take(true), K = h.cls, [su, sn] = h.miss;
  const p = new Float32Array(n * 3), no = new Float32Array(n * 3), hu = new Float32Array(n * 3), col = new Uint8Array(n), sh = new Uint8Array(n), kind = new Uint8Array(n), fold = new Float32Array(n * 4), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), F = new Int32Array(V * 2 + 2), O = new Int32Array(V * 2 + 2), Wt = new Uint8Array(V * 3 + 3), L = new Uint8Array(V + 1), S = new Uint8Array(V + 1), c = new Uint8Array(V + 1); let iw = 0, iv = 0, ig = 0, io = 0, im = 0;
  const has = (i: number, j: number) => { const e = c[i] * 7, w = i * 3; return K[e] === j ? Wt[w] : K[e + 1] === j ? Wt[w + 1] : K[e + 2] === j ? Wt[w + 2] : 0; }, near = (j: number, a: number, b: number, c: number) => Math.min(255, Math.max(0, has(a, j) + has(b, j) - has(c, j)));
  /** a direction (left in R) from its guess and its miss, two steps across it: the point of the ball seen from the far side */
  const turn = (x: number, y: number, z: number, p: number, q: number, st: number) => { if (!p && !q) { R[0] = x; R[1] = y; R[2] = z; return; } const s = z >= 0 ? 1 : -1, a = -1 / (s + z), b = x * y * a; let u = p * st, w = q * st; const d = u * u + w * w, i = 1 / (1 + d), r = (1 - d) * i; u = 2 * u * i; w = 2 * w * i; R[0] = r * x + u * (1 + s * x * x * a) + w * b; R[1] = r * y + u * (s * b) + w * (s + y * y * a); R[2] = r * z + u * (-s * x) + w * -y; };
  for (let i = 0; i < V; i++) {
    const a = pa[i], b = pb[i], q = pc[i], i2 = i * 2, i3 = i * 3, i4 = i * 4, a3 = a * 3, b3 = b * 3; let e = cl[i]; c[i] = e = e === 0 ? c[a] : e === 1 ? c[b] : e - 2; const same = c[a] === e && c[b] === e && c[q] === e; e *= 7; const kd = (kind[i] = K[e + 3]);
    let w = 255; if (K[e + 1] < 255) { w = Wt[i3] = ((same ? Math.min(255, Math.max(0, Wt[a3] + Wt[b3] - Wt[q * 3])) : near(K[e], a, b, q)) + w0[iw++]) & 255; let x = 255 - w; if (K[e + 2] < 255) { x = Wt[i3 + 1] = ((same ? Math.min(255, Math.max(0, Wt[a3 + 1] + Wt[b3 + 1] - Wt[q * 3 + 1])) : near(K[e + 1], a, b, q)) + w1[iv++]) & 255; const y = (Wt[i3 + 2] = 255 - w - x); si[i4 + 2] = K[e + 2]; sw[i4 + 2] = y / 255; } else Wt[i3 + 1] = x; si[i4 + 1] = K[e + 1]; sw[i4 + 1] = Wt[i3 + 1] / 255; } else Wt[i3] = 255; si[i4] = K[e]; sw[i4] = w / 255;
    L[i] = L[a] + lw[i]; sh[i] = S[i] = S[a] + sd[i]; const wide = Math.max(0.01, L[i] / 25);
    if (K[e + 6]) { F[i2] = F[a * 2] + F[b * 2] - F[q * 2] + f0[ig]; F[i2 + 1] = F[a * 2 + 1] + F[b * 2 + 1] - F[q * 2 + 1] + f1[ig++]; fold[i4] = F[i2] / (kd > 1 ? 512 : 300); fold[i4 + 1] = F[i2 + 1] / (kd > 1 ? 512 : 10000); } fold[i4 + 2] = K[e + 4]; fold[i4 + 3] = K[e + 5];
    let x = M[i3], y = M[i3 + 1], z = M[i3 + 2], l = Math.sqrt(x * x + y * y + z * z); if (l) { x /= l; y /= l; z /= l; } else { x = y = 0; z = 1; } turn(x, y, z, u0[i], u1[i], su); const ux = R[0], uy = R[1], uz = R[2]; hu[i3] = ux * wide; hu[i3 + 1] = uy * wide; hu[i3 + 2] = uz * wide;
    if (kd === 2) { O[i2] = O[a * 2] + O[b * 2] - O[q * 2] + o0[io]; O[i2 + 1] = O[a * 2 + 1] + O[b * 2 + 1] - O[q * 2 + 1] + o1[io++]; x = Math.min(O[i2] * h.face, 4095) / 2047.5 - 1; y = Math.min(O[i2 + 1] * h.face, 4095) / 2047.5 - 1; z = 1 - Math.abs(x) - Math.abs(y); if (z < 0) { const u = x; x = (1 - Math.abs(y)) * (x < 0 ? -1 : 1); y = (1 - Math.abs(u)) * (y < 0 ? -1 : 1); } l = Math.sqrt(x * x + y * y + z * z) || 1; R[0] = x / l; R[1] = y / l; R[2] = z / l; }
    else { const m = kd === 3 ? 0.5 : 0.25; x = ux + m * (D[a3] + D[b3]); y = uy + m * (D[a3 + 1] + D[b3 + 1]); z = uz + m * (D[a3 + 2] + D[b3 + 2]); l = Math.sqrt(x * x + y * y + z * z); if (l > 1e-6) { x /= l; y /= l; z /= l; } else { x = y = 0; z = 1; } turn(x, y, z, n0[im], n1[im++], sn); }
    x = R[0]; y = R[1]; z = R[2]; D[i3] = x - ux; D[i3 + 1] = y - uy; D[i3 + 2] = z - uz; no[i3] = x; no[i3 + 1] = y; no[i3 + 2] = z; for (let q = 0; q < 3; q++) p[i3 + q] = (P[i3 + q] + h.o[q]) * h.step;
  }
  // a point between two colours is there once for each
  const had = pa.fill(-1, 0, n), more = pb.fill(-1, 0, n); let N = V;
  for (let t = 0, i = 0; t < T; t++) for (const q = tc[t], e = t * 3 + 3; i < e; i++) { let v = ix[i]; if (had[v] === q) continue; if (had[v] < 0) { had[v] = q; continue; } while (had[v] !== q) { if (more[v] < 0) { const w = N++, a = ix[i]; more[v] = w; had[w] = q; for (let k = 0; k < 3; k++) { p[w * 3 + k] = p[a * 3 + k]; no[w * 3 + k] = no[a * 3 + k]; hu[w * 3 + k] = hu[a * 3 + k]; } for (let k = 0; k < 4; k++) { fold[w * 4 + k] = fold[a * 4 + k]; si[w * 4 + k] = si[a * 4 + k]; sw[w * 4 + k] = sw[a * 4 + k]; } sh[w] = sh[a]; kind[w] = kind[a]; } v = more[v]; } ix[i] = v; }
  for (let i = 0; i < n; i++) col[i] = had[i]; if (at !== b.length || N !== n || v !== V || t !== T) console.warn('a figure did not unpack whole', at, b.length, N, n, v, V, t, T); return { n, t: T, p, no, hu, col, sh, kind, fold, si, sw, ix };
}
