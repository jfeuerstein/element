/** Sculpting: soft-blended volumes meshed into one continuous, weighted skin. */
export type V3 = [number, number, number];
export interface PO { c?: number; j?: number; k?: number; neg?: boolean; rot?: V3; round?: number }
interface Prim { t: 0 | 1; a: V3; b: V3; ra: number; rb: number; s: V3; m: number[] | null; c: number; j: number; k: number; neg: boolean; lo: V3; hi: V3 }
const rotM = (r: V3) => { const [x, y, z] = r, cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z); // R = Ry*Rx*Rz, returned transposed (world→local)
  const m = [cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx, cx * sz, cx * cz, -sx, -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx]; return [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]; };
export interface Mesh { p: number[]; n: number[]; c: number[]; w: number[]; j: number[]; i: number[]; /** 1 where the drawing always keeps a shadow: under the jaw, inside the ear */ s?: number[]; /** 1 on a left ear, -1 on a right one: the far ear is drawn in when a head is seen from below */ ear?: number[]; /** hair only: how far along its lock a point is, then the lock's number times four plus how far across it, -1 to 1. Sparse: a close cap has none */ lk?: number[] }

export class Sdf {
  P: Prim[] = []; private col = 0xffffff; private joint = 0; private kk = 0.02;
  set(o: { c?: number; j?: number; k?: number }) { if (o.c !== undefined) this.col = o.c; if (o.j !== undefined) this.joint = o.j; if (o.k !== undefined) this.kk = o.k; return this; }
  private add(p: Partial<Prim>, o: PO) { const q = { t: 0, a: [0, 0, 0], b: [0, 0, 0], ra: 0, rb: 0, s: [1, 1, 1], m: null, c: o.c ?? this.col, j: o.j ?? this.joint, k: o.k ?? this.kk, neg: !!o.neg, lo: [0, 0, 0], hi: [0, 0, 0], ...p } as Prim; const R = q.t ? Math.max(...q.s) : Math.max(q.ra, q.rb), e = R + q.k + 0.02; q.lo = [0, 1, 2].map(i => Math.min(q.a[i], q.t ? q.a[i] : q.b[i]) - e) as V3; q.hi = [0, 1, 2].map(i => Math.max(q.a[i], q.t ? q.a[i] : q.b[i]) + e) as V3; this.P.push(q); return this; }
  /** Tapered capsule. */
  cap(a: V3, b: V3, ra: number, rb = ra, o: PO = {}) { return this.add({ t: 0, a, b, ra, rb }, o); }
  ball(a: V3, r: number, o: PO = {}) { return this.cap(a, a, r, r, o); }
  ell(a: V3, s: V3, o: PO = {}) { return this.add({ t: 1, a, s, m: o.rot ? rotM(o.rot) : null }, o); }
  /** Chain of capsules with a radius that runs r0 → r1 (mid bulge optional). */
  path(pts: V3[], r0: number, r1: number, o: PO & { mid?: number } = {}) { const n = pts.length - 1, R = (t: number) => r0 + (r1 - r0) * t + (o.mid ?? 0) * Math.sin(t * Math.PI); for (let i = 0; i < n; i++) this.cap(pts[i], pts[i + 1], R(i / n), R((i + 1) / n), o); return this; }
  pair(f: (s: number) => void) { f(1); f(-1); return this; }
  private raw(q: Prim, x: number, y: number, z: number) {
    if (q.t === 0) { const dx = x - q.a[0], dy = y - q.a[1], dz = z - q.a[2], bx = q.b[0] - q.a[0], by = q.b[1] - q.a[1], bz = q.b[2] - q.a[2], bb = bx * bx + by * by + bz * bz; let t = bb > 1e-9 ? (dx * bx + dy * by + dz * bz) / bb : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = dx - bx * t, ey = dy - by * t, ez = dz - bz * t; return Math.sqrt(ex * ex + ey * ey + ez * ez) - (q.ra + (q.rb - q.ra) * t); }
    let dx = x - q.a[0], dy = y - q.a[1], dz = z - q.a[2]; if (q.m) { const m = q.m, a = m[0] * dx + m[1] * dy + m[2] * dz, b = m[3] * dx + m[4] * dy + m[5] * dz, c = m[6] * dx + m[7] * dy + m[8] * dz; dx = a; dy = b; dz = c; }
    const s = q.s, k0 = Math.sqrt((dx / s[0]) ** 2 + (dy / s[1]) ** 2 + (dz / s[2]) ** 2), k1 = Math.sqrt((dx / (s[0] * s[0])) ** 2 + (dy / (s[1] * s[1])) ** 2 + (dz / (s[2] * s[2])) ** 2); return k1 < 1e-9 ? -Math.min(...s) : (k0 * (k0 - 1)) / k1;
  }
  field(x: number, y: number, z: number, L: Prim[] = this.P) { let d = 1e3; for (const q of L) { const r = this.raw(q, x, y, z), k = q.k; if (q.neg) { const h = Math.max(k - Math.abs(d + r), 0) / (k || 1); d = Math.max(d, -r) + h * h * k * 0.25; } else { const h = Math.max(k - Math.abs(d - r), 0) / (k || 1); d = Math.min(d, r) - h * h * k * 0.25; } } return d; }
  /** Surface nets at cell size `h`. `paint` may recolour a vertex. */
  mesh(h: number, paint?: (p: V3, n: V3, c: number) => number, soft = 0.03): Mesh { const it = this.meshing(h, paint, soft); for (;;) { const r = it.next(); if (r.done) return r.value; } }
  /** The same in steps, for whoever builds beside the game. */
  *meshing(h: number, paint?: (p: V3, n: V3, c: number) => number, soft = 0.03): Generator<void, Mesh> {
    const P = this.P, lo: V3 = [1e9, 1e9, 1e9], hi: V3 = [-1e9, -1e9, -1e9]; for (const q of P) if (!q.neg) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], q.lo[i]); hi[i] = Math.max(hi[i], q.hi[i]); }
    const B = 6, n = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / h / B) * B + 1), N = (i: number, j: number, k: number) => i + n[0] * (j + n[1] * k), F = new Float32Array(n[0] * n[1] * n[2]).fill(1); const on = new Uint8Array(((n[0] - 1) / B) * ((n[1] - 1) / B) * ((n[2] - 1) / B)); const bn = [(n[0] - 1) / B, (n[1] - 1) / B, (n[2] - 1) / B];
    const seen = new Uint8Array(F.length), R = (B * h * Math.sqrt(3)) / 2 + h;
    for (let c = 0; c < bn[2]; c++) for (let b = 0; b < bn[1]; b++) for (let a = 0; a < bn[0]; a++) {
      const cx = lo[0] + (a + 0.5) * B * h, cy = lo[1] + (b + 0.5) * B * h, cz = lo[2] + (c + 0.5) * B * h; const L = P.filter(q => cx > q.lo[0] - R && cx < q.hi[0] + R && cy > q.lo[1] - R && cy < q.hi[1] + R && cz > q.lo[2] - R && cz < q.hi[2] + R); if (!L.length || !L.some(q => !q.neg)) continue; const d = this.field(cx, cy, cz, L); if (Math.abs(d) > R * 1.7) { if (d < 0) for (let k = 0; k <= B; k++) for (let j = 0; j <= B; j++) for (let i = 0; i <= B; i++) { const q = N(a * B + i, b * B + j, c * B + k); if (!seen[q]) { F[q] = -1; seen[q] = 1; } } continue; }
      on[a + bn[0] * (b + bn[1] * c)] = 1; yield; for (let k = 0; k <= B; k++) for (let j = 0; j <= B; j++) for (let i = 0; i <= B; i++) { const x = a * B + i, y = b * B + j, z = c * B + k, q = N(x, y, z); if (!seen[q]) { seen[q] = 1; F[q] = this.field(lo[0] + x * h, lo[1] + y * h, lo[2] + z * h, L); } }
    }
    yield; const V = new Int32Array(F.length).fill(-1), M: Mesh = { p: [], n: [], c: [], w: [], j: [], i: [] }; let nv = 0; const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], f = new Float32Array(8);
    for (let c = 0; c < bn[2]; c++) for (let b = 0; b < bn[1]; b++) for (let a = 0; a < bn[0]; a++) { if (!on[a + bn[0] * (b + bn[1] * c)]) continue; yield; for (let k = c * B; k < c * B + B; k++) for (let j = b * B; j < b * B + B; j++) for (let i = a * B; i < a * B + B; i++) {
      let m = 0; for (let q = 0; q < 8; q++) { f[q] = F[N(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]; if (f[q] < 0) m |= 1 << q; } if (m === 0 || m === 255) continue; let sx = 0, sy = 0, sz = 0, cnt = 0;
      for (const [u, v] of E) if ((m >> u & 1) !== (m >> v & 1)) { const t = f[u] / (f[u] - f[v]); sx += (u & 1) + ((v & 1) - (u & 1)) * t; sy += ((u >> 1) & 1) + (((v >> 1) & 1) - ((u >> 1) & 1)) * t; sz += (u >> 2) + ((v >> 2) - (u >> 2)) * t; cnt++; }
      const x = lo[0] + (i + sx / cnt) * h, y = lo[1] + (j + sy / cnt) * h, z = lo[2] + (k + sz / cnt) * h; V[N(i, j, k)] = nv++;
      const L = P.filter(q => x > q.lo[0] && x < q.hi[0] && y > q.lo[1] && y < q.hi[1] && z > q.lo[2] && z < q.hi[2]), e = h * 1.1, g: V3 = [this.field(x + e, y, z, L) - this.field(x - e, y, z, L), this.field(x, y + e, z, L) - this.field(x, y - e, z, L), this.field(x, y, z + e, L) - this.field(x, y, z - e, L)], l = Math.hypot(...g) || 1; const nn: V3 = [g[0] / l, g[1] / l, g[2] / l];
      let best = 1e9, bc = 0xffffff; const W = new Map<number, number>(); const ds = L.map(q => this.raw(q, x, y, z)); L.forEach((q, a) => { if (!q.neg && ds[a] < best) { best = ds[a]; bc = q.c; } }); L.forEach((q, a) => { if (!q.neg) { const w = Math.exp(-(ds[a] - best) / soft); if (w > 0.02) W.set(q.j, Math.max(W.get(q.j) ?? 0, w)); } });
      const top = [...W].sort((p, q) => q[1] - p[1]).slice(0, 4); while (top.length < 4) top.push([0, 0]); const tw = top.reduce((p, q) => p + q[1], 0) || 1; if (paint) bc = paint([x, y, z], nn, bc);
      M.p.push(x, y, z); M.n.push(...nn); M.c.push(bc); for (const [q, w] of top) { M.j.push(q); M.w.push(w / tw); }
    } }
    yield; for (let c = 0; c < bn[2]; c++) for (let b = 0; b < bn[1]; b++) for (let a = 0; a < bn[0]; a++) if (on[a + bn[0] * (b + bn[1] * c)]) for (let k = c * B; k < c * B + B; k++) for (let j = b * B; j < b * B + B; j++) for (let i = a * B; i < a * B + B; i++) {
      const s = F[N(i, j, k)] < 0; const q = (A: number, B2: number, C: number, D: number, fl: boolean) => { if (A < 0 || B2 < 0 || C < 0 || D < 0) return; fl ? M.i.push(A, B2, C, A, C, D) : M.i.push(A, C, B2, A, D, C); };
      if (j > 0 && k > 0 && s !== F[N(i + 1, j, k)] < 0) q(V[N(i, j - 1, k - 1)], V[N(i, j, k - 1)], V[N(i, j, k)], V[N(i, j - 1, k)], s); if (i > 0 && k > 0 && s !== F[N(i, j + 1, k)] < 0) q(V[N(i - 1, j, k - 1)], V[N(i - 1, j, k)], V[N(i, j, k)], V[N(i, j, k - 1)], s); if (i > 0 && j > 0 && s !== F[N(i, j, k + 1)] < 0) q(V[N(i - 1, j - 1, k)], V[N(i, j - 1, k)], V[N(i, j, k)], V[N(i - 1, j, k)], s);
    }
    return M;
  }
}
