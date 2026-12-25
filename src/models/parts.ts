// Props and pieces of building modelled in Blender (tools/blender/props) and set down wherever the code asks for them. They are written into the same buffers as everything built by code.
import * as THREE from 'three';
import { unzlibSync } from 'three/examples/jsm/libs/fflate.module.js';
import type { Geo } from './geo';
import { fewer } from './fewer';
import { PARTS_HEAD, PARTS_Z } from './parts.data';
interface Part { p: Float32Array; n: Float32Array; c: Uint8Array; s: Uint8Array; i: Uint16Array; /** triangles of each kind: solid, lit, window, cloth */ m: number[]; pal: (number | [string, number])[] }
let all: Map<string, Part> | null = null;
/** The file holds each place once, the triangles, and a colour, a rounding angle and the shade. Which way every corner looks is worked out here, by the same sums as in pack.py. */
export function unpack() {
  const b = unzlibSync(Uint8Array.from(atob(PARTS_Z), c => c.charCodeAt(0))), M = new Map<string, Part>(), H = Object.entries(PARTS_HEAD), cos = Array.from({ length: 181 }, (_, a) => Math.round(Math.cos((a * Math.PI) / 180) * 1000) / 1000);
  let nv = 0, nt = 0, ns = 0; for (const [, [v, m, s]] of H) { nv += v; nt += m[0] + m[1] + m[2] + m[3]; ns += s; }
  const oi = nv * 6, os = oi + nt * 6, oc = os + ns, oa = oc + nt, zz = (o: number, n: number, i: number) => { const u = b[o + i] | (b[o + n + i] << 8); return u & 1 ? -((u + 1) >> 1) : u >> 1; }; let v0 = 0, t0 = 0, s0 = 0;
  for (const [name, [V, m, shades, step, lo, pal]] of H) {
    const T = m[0] + m[1] + m[2] + m[3], Q = [0, 1, 2].map(k => { const a = new Int32Array(V); for (let i = 0, q = 0; i < V; i++) a[i] = q += zz(k * nv * 2, nv, v0 + i); return a; }), [X, Y, Z] = Q, c = new Uint16Array(T * 3), A = b.subarray(oa + t0, oa + t0 + T), C = b.subarray(oc + t0, oc + t0 + T);
    for (let i = 0, top = -1; i < T * 3; i++) { c[i] = top + 1 - (b[oi + t0 * 3 + i] | (b[oi + nt * 3 + t0 * 3 + i] << 8)); if (c[i] > top) top = c[i]; }
    const F = new Float64Array(T * 3), L = new Float64Array(T), at = new Uint32Array(V + 1), by = new Uint16Array(T * 3), fill = new Uint32Array(V);
    for (let t = 0; t < T; t++) { const a = c[t * 3], d = c[t * 3 + 1], e = c[t * 3 + 2], ax = X[d] - X[a], ay = Y[d] - Y[a], az = Z[d] - Z[a], bx = X[e] - X[a], by_ = Y[e] - Y[a], bz = Z[e] - Z[a], x = (F[t * 3] = ay * bz - az * by_), y = (F[t * 3 + 1] = az * bx - ax * bz), z = (F[t * 3 + 2] = ax * by_ - ay * bx); L[t] = Math.sqrt(x * x + y * y + z * z); at[a + 1]++; at[d + 1]++; at[e + 1]++; }
    for (let i = 0; i < V; i++) at[i + 1] += at[i]; for (let i = 0; i < T * 3; i++) by[at[c[i]] + fill[c[i]]++] = (i / 3) | 0;
    // a corner is a place, the sum of the sides that round into it, and a colour; those that agree in the first two share their shade
    const p: number[] = [], n: number[] = [], cc: number[] = [], ss: number[] = [], ix = new Uint16Array(T * 3), last = new Int32Array(V).fill(-1), prev: number[] = [], sum: number[] = [], sh: number[] = []; let used = 0;
    for (let i = 0; i < T * 3; i++) {
      const t = (i / 3) | 0, v = c[i], k = cos[A[t]] * L[t]; let x = 0, y = 0, z = 0; for (let q = at[v]; q < at[v + 1]; q++) { const j = by[q]; if (j === t || F[t * 3] * F[j * 3] + F[t * 3 + 1] * F[j * 3 + 1] + F[t * 3 + 2] * F[j * 3 + 2] > k * L[j]) { x += F[j * 3]; y += F[j * 3 + 1]; z += F[j * 3 + 2]; } }
      let w = -1, g = last[v]; for (; g >= 0; g = prev[g]) if (sum[g * 3] === x && sum[g * 3 + 1] === y && sum[g * 3 + 2] === z) { w = sh[g]; if (cc[g] === C[t]) break; }
      if (g < 0) { g = cc.length; if (w < 0) w = used++; sum.push(x, y, z); sh.push(w); prev.push(last[v]); last[v] = g; const l = Math.sqrt(x * x + y * y + z * z) || 1; p.push(lo[0] + X[v] * step, lo[1] + Y[v] * step, lo[2] + Z[v] * step); n.push(x / l, y / l, z / l); cc.push(C[t]); ss.push(b[os + s0 + w] * 8); } ix[i] = g;
    }
    if (used !== shades) console.warn('part', name, 'has', used, 'shades, not', shades); v0 += V; t0 += T; s0 += shades; M.set(name, { p: new Float32Array(p), n: new Float32Array(n), c: new Uint8Array(cc), s: new Uint8Array(ss), i: ix, m, pal });
  } return M;
}
export const part = (name: string) => { const q = (all ??= unpack()).get(name); if (!q) throw new Error('no part called ' + name); return q; };
const V = new THREE.Vector3(), N = new THREE.Vector3(), C = new THREE.Color(), PX = new Float32Array(65536 * 3), NX = new Float32Array(65536 * 3), CX = new Float32Array(65536 * 3);
/** Things of a market are sun-bleached: they stand in front of the houses and are a step lighter than the timber there, or stall, wall and roof run into one brown band. How far each goes towards straw. */
const BLEACHED: Record<string, number> = { stall: 0.66, cart: 0.52, crate: 0.46, barrel: 0.42, basket: 0.35 }, STRAW = new THREE.Color(0xd6bf96);
/** T0, T1.. in a part's palette take the colours in `tint`. */
const DYED = new Map<string, number[][]>(), DEEP = Float64Array.from({ length: 256 }, (_, s) => (s / 248) ** 0.72);
function palette(name: string, tint: number[]) { const id = name + tint.join(), had = DYED.get(id); if (had) return had; const pale = BLEACHED[name], made = part(name).pal.map(e => { const k = typeof e === 'number' ? 1 : e[1]; C.setHex(typeof e === 'number' ? e : tint[+e[0][1]] ?? 0x8b6c52); if (k !== 1) { /* tones are mixed as the eye sees them, not as light adds up */ const g = k ** 2.2; C.multiplyScalar(g); } if (pale) C.lerp(STRAW, pale); return [C.r, C.g, C.b]; }); DYED.set(id, made); return made; }
/** Writes a part into up to four builders, one for each kind of surface. T0, T1.. in a part's palette take the colours in `tint`. */
export function stamp(to: (Geo | null)[], name: string, M: THREE.Matrix4, NM: THREE.Matrix3, tint: number[] = []) {
  const q = part(name), pal = palette(name, tint);
  for (let i = 0; i < q.c.length; i++) { V.set(q.p[i * 3], q.p[i * 3 + 1], q.p[i * 3 + 2]).applyMatrix4(M).toArray(PX, i * 3); N.set(q.n[i * 3], q.n[i * 3 + 1], q.n[i * 3 + 2]).applyMatrix3(NM).normalize().toArray(NX, i * 3); const c = pal[q.c[i]], k = q.s[i] / 248; /* a nook is a deeper tone of the same colour, a little cooler, never a hole */ CX[i * 3] = c[0] * k; CX[i * 3 + 1] = c[1] * k; CX[i * 3 + 2] = c[2] * DEEP[q.s[i]]; }
  let at = 0; const flip = M.determinant() < 0; q.m.forEach((n, kind) => { const g = to[kind], e = at + n * 3; if (g) for (; at < e; at += 3) { const a = q.i[at] * 3, b = q.i[at + (flip ? 2 : 1)] * 3, d = q.i[at + (flip ? 1 : 2)] * 3; g.p.take(PX, a, b, d); g.n.take(NX, a, b, d); g.c.take(CX, a, b, d); } at = e; });
}
/** The solid side of a part in fewer triangles, worked out once for each part that is used. Small ones are drawn anew (`fewer.ts`); for the few big ones places that share a small cube of space become one, which is quicker. */
const PLAIN = new Map<string, { p: Float32Array; at: Uint16Array; v: Uint16Array; /** the corners in use, each once */ use: Uint16Array }>(), BIG = 4000, /** ornaments high on a roof may miss more */ ROUGH: Record<string, number> = { toe: 0.04, ridgeA: 0.04, pendant: 0.04, logs: 0.04, basket: 0.035, lantern: 0.007, lanternS: 0.007 };
function plain(name: string, err = ROUGH[name] ?? 0.02, one = false) {
  const id = name + err + one; let r = PLAIN.get(id); if (r) return r; const q = part(name), n = q.m[0] * 3, G = q.m[0] > BIG ? 0.05 : 0.002, by = new Map<number, number>(), of = new Uint16Array(q.p.length / 3), sum: number[] = [], seen = new Set<number>();
  for (let k = 0; k < n; k++) { const i = q.i[k], a = i * 3, x = q.p[a], y = q.p[a + 1], z = q.p[a + 2], key = (Math.round(x / G) + 32768) * 4294967296 + (Math.round(y / G) + 32768) * 65536 + Math.round(z / G) + 32768; let c = by.get(key); if (c === undefined) { by.set(key, (c = sum.length / 4)); sum.push(0, 0, 0, 0); } of[i] = c; const s = c * 4; sum[s] += x; sum[s + 1] += y; sum[s + 2] += z; sum[s + 3]++; }
  const p = new Float32Array((sum.length / 4) * 3); for (let i = 0; i < p.length / 3; i++) for (let k = 0; k < 3; k++) p[i * 3 + k] = sum[i * 4 + k] / sum[i * 4 + 3];
  let at: number[] = [], v: number[] = []; for (let k = 0; k < n; k += 3) { const a = q.i[k], b = q.i[k + 1], c = q.i[k + 2], A = of[a], B = of[b], C = of[c]; if (A === B || B === C || C === A) continue; const m = Math.min(A, B, C), key = m === A ? (A * 65536 + B) * 65536 + C : m === B ? (B * 65536 + C) * 65536 + A : (C * 65536 + A) * 65536 + B; if (seen.has(key)) continue; seen.add(key); at.push(A, B, C); v.push(a, b, c); }
  if (err >= 0.1) { /* from that far off nobody sees the end of a limb: loose bits of two triangles go */ const up = Array.from({ length: p.length / 3 }, (_, i) => i), top = (i: number) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, n = new Map<number, number>(); for (let k = 0; k < at.length; k += 3) { up[top(at[k + 1])] = top(at[k]); up[top(at[k + 2])] = top(at[k]); } for (let k = 0; k < at.length; k += 3) n.set(top(at[k]), (n.get(top(at[k])) ?? 0) + 1); const big = (_: number, k: number) => n.get(top(at[k - (k % 3)]))! > 2; v = v.filter(big); at = at.filter(big); }
  if (q.m[0] <= BIG) { const f = fewer(p, at, Array.from({ length: at.length / 3 }, (_, t) => (one ? 0 : q.c[v[t * 3]])), err); at = f.at; v = f.id.flatMap(t => [v[t * 3], v[t * 3 + 1], v[t * 3 + 2]]); }
  PLAIN.set(id, (r = { p, at: new Uint16Array(at), v: new Uint16Array(v), use: new Uint16Array(new Set(v)) })); return r;
}
/** Writes that plain version. Corners keep the way they look and their colour. `err`: how many metres it may miss the true shape by; `one`: only its shape matters, as for a shadow, and colours need not hold their borders. */
export function stampPlain(g: Geo, name: string, M: THREE.Matrix4, NM: THREE.Matrix3, tint: number[] = [], err?: number, one?: boolean) {
  const q = part(name), r = plain(name, err, one), pal = palette(name, tint), flip = M.determinant() < 0; for (let i = 0; i < r.p.length; i += 3) V.set(r.p[i], r.p[i + 1], r.p[i + 2]).applyMatrix4(M).toArray(PX, i);
  for (const i of r.use) { N.set(q.n[i * 3], q.n[i * 3 + 1], q.n[i * 3 + 2]).applyMatrix3(NM).normalize().toArray(NX, i * 3); const c = pal[q.c[i]], k = q.s[i] / 248; CX[i * 3] = c[0] * k; CX[i * 3 + 1] = c[1] * k; CX[i * 3 + 2] = c[2] * DEEP[q.s[i]]; }
  for (let t = 0; t < r.at.length; t += 3) { const y = t + (flip ? 2 : 1), z = t + (flip ? 1 : 2); const a = r.v[t] * 3, b = r.v[y] * 3, d = r.v[z] * 3; g.p.take(PX, r.at[t] * 3, r.at[y] * 3, r.at[z] * 3); g.n.take(NX, a, b, d); g.c.take(CX, a, b, d); }
}
/** How a part looks from afar, and which set it belongs to near by: 1 lies flat on something and throws no shadow of its own, 2 stands free. What is not listed is always drawn in full. */
type Far = (g: Geo, c: number) => void; const W = 0x8b6c52, D = 0x5c483b, F = 0x54402f, jar = (h: number, r: number): Far => (g, c) => { g.lathe([[r * 0.55, 0], [r, h * 0.5], [r * 0.6, h * 0.9], [r * 0.5, h]], 6, c); }, frame: Far = g => { g.box(1.36, 0.98, 0.06, F, 0, -0.1, 0); }, none: Far = () => {};
export const FAR: Record<string, [1 | 2, Far]> = {
  winA: [1, frame], winB: [1, frame], winC: [1, frame], winD: [1, g => { g.box(1.3, 0.94, 0.08, 0x3a2c24, 0, -0.08, 0.02); g.push(0, 0.85, 0.12, 0, -0.95); g.box(1.3, 0.8, 0.05, W, 0, -0.84, 0); g.pop(); }], door: [1, g => { g.box(1.5, 2.1, 0.12, F); g.box(1.1, 1.85, 0.1, 0x7a5140, 0, 0, 0.05); }], bracket: [1, none], pendant: [1, none], tools: [1, none], stallcloth: [1, g => { g.box(0.95, 0.5, 0.03, 0xcfc0a8, 0, 0.36, 0.9); }],
  goodsA: [1, (g, c) => { g.blob(0.2, c, 0, 0.1, 0, 0.6, 0, 0); }], goodsB: [1, (g, c) => { g.box(0.5, 0.1, 0.34, c); }], goodsC: [1, (g, c) => { g.box(0.34, 0.16, 0.38, c); }], goodsD: [1, (g, c) => { g.box(0.36, 0.12, 0.28, c); }], ladder: [2, none], logs: [2, g => { g.box(0.62, 0.8, 1.3, 0x86684f, 0.35, 0, 0); }],
  jarA: [2, jar(0.7, 0.33)], jarB: [2, jar(0.88, 0.27)], jarC: [2, jar(0.48, 0.33)], basket: [2, (g, c) => { g.lathe([[0.2, 0], [0.27, 0.32], [0.1, 0.4]], 6, 0xb0925f); void c; }], sack: [2, jar(0.6, 0.29)], sackL: [2, (g, c) => { g.box(0.8, 0.34, 0.4, c); }], crate: [2, (g, c) => { g.box(1, 0.98, 1, c); }], barrel: [2, (g, c) => { g.lathe([[0.3, 0], [0.38, 0.45], [0.3, 0.9]], 7, c); g.cyl(0.29, 0.29, 0.86, 7, c); }],
  stall: [2, g => { g.box(2.7, 0.84, 0.86, W, 0, 0, 0.36); for (const s of [-1, 1]) { g.box(0.09, 2.3, 0.09, D, s * 1.5, 0, 1); g.box(0.09, 2.7, 0.09, D, s * 1.5, 0, -1.05); } }], cart: [2, g => { g.box(1.7, 0.4, 2.75, W, 0, 0.88, 0); for (const s of [-1, 1]) { g.beam([s * 0.6, 0.8, 1.3], [s * 0.53, 0.6, 3.05], 0.09, D); g.push(s * 0.94, 0.6, -0.15, 0, 0, (-s * Math.PI) / 2); g.cyl(0.6, 0.6, 0.08, 10, D, 0, 0, 0); g.pop(); } }], loadB: [2, g => { g.blob(1, 0xc4a565, 0, 1.2, 0, 0.6, 0.1, 1); }], sheet: [2, (g, c) => { g.box(1.5, 0.5, 1, c, 0, 0.9, 0.8, 0.9); }],
  firepit: [2, g => { g.cyl(0.75, 0.6, 0.2, 7, 0x8a8074); }], logseat: [2, g => { g.box(1.36, 0.36, 0.36, 0x6b5445); }], mooring: [2, g => { g.cyl(0.13, 0.11, 0.5, 5, D); }],
  stoneLamp: [2, g => { g.cyl(0.4, 0.3, 0.12, 6, 0x9a9082); g.cyl(0.14, 0.12, 0.65, 6, 0xa79d8e, 0, 0.1, 0); g.cyl(0.28, 0.2, 0.4, 6, 0xb3a896, 0, 0.75, 0); g.cyl(0.5, 0.1, 0.3, 6, 0xb3a896, 0, 1.15, 0); g.cyl(0.12, 0.02, 0.24, 6, 0xb3a896, 0, 1.44, 0); }], lantern: [1, none], lanternS: [1, none], leanroof: [2, (g, c) => { g.box(3, 0.08, 4, c, 1.5, 0, 0); }], sampan: [2, (g, c) => { for (const [z0, z1, a, b] of [[-2.6, -1.2, 0.12, 0.8], [-1.2, 1.2, 0.8, 0.8], [1.2, 2.42, 0.8, 0.52]]) for (const s of [1, -1]) { const q = (z: number, w: number, y: number): [number, number, number] => [s * w, y, z], A = q(z0, a * 0.5, 0.1), B = q(z1, b * 0.5, 0.1), C = q(z1, b, 0.86), E = q(z0, a, 0.86); s > 0 ? (g.quad(B, A, E, C, c), g.quad([0, 0.8, z1], C, E, [0, 0.8, z0], W)) : (g.quad(A, B, C, E, c), g.quad([0, 0.8, z0], E, C, [0, 0.8, z1], W)); } }],
};
