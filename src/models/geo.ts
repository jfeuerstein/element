import * as THREE from 'three';
import { RNG, TAU, lerp } from '../core/math';

type V3 = [number, number, number];
const tmp = new THREE.Vector3(), nt = new THREE.Vector3(), C = new THREE.Color();
/** Tiny mesh builder: everything ends up in one vertex-coloured buffer. */
export class Geo {
  p: number[] = []; n: number[] = []; c: number[] = [];
  m = new THREE.Matrix4(); private st: THREE.Matrix4[] = []; nm = new THREE.Matrix3(); rng = new RNG(11); shade = 0.1;
  push(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s: number | V3 = 1) {
    this.st.push(this.m.clone()); const sc = typeof s === 'number' ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s);
    this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), sc)); this.nm.getNormalMatrix(this.m); return this;
  }
  pop() { this.m = this.st.pop()!; this.nm.getNormalMatrix(this.m); return this; }
  private v(a: V3, nn: V3, col: number, k: number) {
    tmp.set(...a).applyMatrix4(this.m); this.p.push(tmp.x, tmp.y, tmp.z); nt.set(...nn).applyMatrix3(this.nm).normalize(); this.n.push(nt.x, nt.y, nt.z);
    C.setHex(col); this.c.push(C.r * k, C.g * k, C.b * k);
  }
  tri(a: V3, b: V3, c: V3, col: number, ns?: [V3, V3, V3], ks: V3 = [1, 1, 1]) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], f: V3 = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    if (f[0] * f[0] + f[1] * f[1] + f[2] * f[2] < 1e-14) return this;
    this.v(a, ns ? ns[0] : f, col, ks[0]); this.v(b, ns ? ns[1] : f, col, ks[1]); this.v(c, ns ? ns[2] : f, col, ks[2]); return this;
  }
  quad(a: V3, b: V3, c: V3, d: V3, col: number, ns?: V3[], ks = [1, 1, 1, 1]) { this.tri(a, b, c, col, ns && [ns[0], ns[1], ns[2]], [ks[0], ks[1], ks[2]]); this.tri(a, c, d, col, ns && [ns[0], ns[2], ns[3]], [ks[0], ks[2], ks[3]]); return this; }
  /** Box standing on y=0. taper scales the top. */
  box(w: number, h: number, d: number, col: number, x = 0, y = 0, z = 0, taper = 1, top?: number) {
    const a = w / 2, b = d / 2, t = taper, lo = 1 - this.shade, j = 1 + (this.rng.next() - 0.5) * 0.06;
    const B: V3[] = [[x - a, y, z - b], [x + a, y, z - b], [x + a, y, z + b], [x - a, y, z + b]], T: V3[] = [[x - a * t, y + h, z - b * t], [x + a * t, y + h, z - b * t], [x + a * t, y + h, z + b * t], [x - a * t, y + h, z + b * t]];
    const ks = [lo * j, lo * j, j, j];
    this.quad(B[3], B[2], T[2], T[3], col, undefined, ks); this.quad(B[1], B[0], T[0], T[1], col, undefined, ks); this.quad(B[2], B[1], T[1], T[2], col, undefined, ks); this.quad(B[0], B[3], T[3], T[0], col, undefined, ks);
    this.quad(T[3], T[2], T[1], T[0], top ?? col, undefined, [j, j, j, j]); this.quad(B[0], B[1], B[2], B[3], col, undefined, [0.7, 0.7, 0.7, 0.7]); return this;
  }
  /** Beam between two points. */
  beam(a: V3, b: V3, w: number, col: number, h = w) {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); d.normalize();
    this.push(a[0], a[1], a[2], Math.atan2(d.x, d.z), -Math.asin(d.y)); this.box(w, h, L, col, 0, -h / 2, L / 2); return this.pop();
  }
  cyl(r0: number, r1: number, h: number, seg: number, col: number, x = 0, y = 0, z = 0, cap = true, ks = [1 - this.shade, 1]) {
    const sl = (r0 - r1) / h;
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * TAU, b = ((i + 1) / seg) * TAU, A: V3 = [Math.sin(a), 0, Math.cos(a)], B: V3 = [Math.sin(b), 0, Math.cos(b)], na: V3 = [A[0], sl, A[2]], nb: V3 = [B[0], sl, B[2]];
      this.quad([x + A[0] * r0, y, z + A[2] * r0], [x + B[0] * r0, y, z + B[2] * r0], [x + B[0] * r1, y + h, z + B[2] * r1], [x + A[0] * r1, y + h, z + A[2] * r1], col, seg > 6 ? [na, nb, nb, na] : undefined, [ks[0], ks[0], ks[1], ks[1]]);
      if (cap && r1 > 0.01) this.tri([x, y + h, z], [x + A[0] * r1, y + h, z + A[2] * r1], [x + B[0] * r1, y + h, z + B[2] * r1], col);
    } return this;
  }
  lathe(pts: [number, number][], seg: number, col: number | number[], x = 0, y = 0, z = 0, sx = 1, sz = 1, arc = TAU, a0 = 0) {
    const N: [number, number][] = pts.map((_, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; });
    for (let k = 0; k < pts.length - 1; k++) for (let i = 0; i < seg; i++) {
      const a = a0 + (i / seg) * arc, b = a0 + ((i + 1) / seg) * arc, P = (q: number, an: number): V3 => [x + Math.sin(an) * pts[q][0] * sx, y + pts[q][1], z + Math.cos(an) * pts[q][0] * sz], M = (q: number, an: number): V3 => [Math.sin(an) * N[q][0] / sx, N[q][1], Math.cos(an) * N[q][0] / sz];
      const cc = Array.isArray(col) ? col[Math.min(k, col.length - 1)] : col; this.quad(P(k, a), P(k, b), P(k + 1, b), P(k + 1, a), cc, [M(k, a), M(k, b), M(k + 1, b), M(k + 1, a)], [0.92, 0.92, 1, 1]);
    } return this;
  }
  /** Lumpy ball; good for canopies, rocks and heads. */
  blob(r: number, col: number, x = 0, y = 0, z = 0, sy = 1, jit = 0, det = 1, dark = 0.3, flat = false) {
    const g = ICO[det]; const js = new Map<string, number>();
    for (let i = 0; i < g.length; i += 3) {
      const q = [g[i], g[i + 1], g[i + 2]].map(v => { const key = v.join(); let j = js.get(key); if (j === undefined) { j = 1 + (this.rng.next() - 0.5) * 2 * jit; js.set(key, j); } return [v[0] * r * j + x, v[1] * r * j * sy + y, v[2] * r * j + z] as V3; }), k = [0, 1, 2].map(o => 1 - dark + dark * (g[i + o][1] * 0.5 + 0.5)) as V3;
      this.tri(q[0], q[1], q[2], col, flat ? undefined : [0, 1, 2].map(o => [g[i + o][0], g[i + o][1] / sy, g[i + o][2]]) as [V3, V3, V3], k);
    } return this;
  }
  tube(pts: V3[], r0: number, r1: number, seg: number, col: number, dark = 1) {
    const rings = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), u = Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), s = new THREE.Vector3().crossVectors(d, u).normalize(), t = new THREE.Vector3().crossVectors(s, d), r = lerp(r0, r1, i / (pts.length - 1)); return Array.from({ length: seg }, (_, k) => { const an = (k / seg) * TAU, n = s.clone().multiplyScalar(Math.cos(an)).addScaledVector(t, Math.sin(an)); return { p: [p[0] + n.x * r, p[1] + n.y * r, p[2] + n.z * r] as V3, n: [n.x, n.y, n.z] as V3 }; }); });
    for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < seg; k++) { const a = rings[i][k], b = rings[i][(k + 1) % seg], c = rings[i + 1][(k + 1) % seg], d = rings[i + 1][k], q = lerp(dark, 1, i / rings.length); this.quad(a.p, d.p, c.p, b.p, col, [a.n, d.n, c.n, b.n], [q, q, q, q]); }
    return this;
  }
  /** Sweeping hip roof with lifted corners. Ridge runs along x. */
  roof(w: number, d: number, h: number, col: number, y: number, ridge = 0.5, lift = 0.35, trim = 0x4a3a34) {
    const S = 6, a = w / 2, b = d / 2, R = (w * ridge) / 2, at = (sx: number, sz: number, t: number, u: number): V3 => {
      // t: 0 eave → 1 ridge; u: -1..1 along the eave
      const k = 1 - t, crv = t * t * 0.45 + t * 0.55; const ex = lerp(a, R, t), ez = lerp(b, 0, t); return [sx === 0 ? u * ex : sx * ex, y + h * crv + lift * k * k * Math.pow(Math.abs(u), 3), sz === 0 ? u * ez : sz * ez];
    };
    for (let i = 0; i < 4; i++) for (let j = 0; j < S; j++) {
      const t0 = i / 4, t1 = (i + 1) / 4, u0 = (j / S) * 2 - 1, u1 = ((j + 1) / S) * 2 - 1, sh = 0.86 + 0.14 * t0 + (j % 2) * 0.035;
      this.quad(at(0, 1, t0, u0), at(0, 1, t0, u1), at(0, 1, t1, u1), at(0, 1, t1, u0), col, undefined, [sh, sh, sh, sh]); this.quad(at(0, -1, t0, u1), at(0, -1, t0, u0), at(0, -1, t1, u0), at(0, -1, t1, u1), col, undefined, [sh, sh, sh, sh]);
      this.quad(at(1, 0, t0, u1), at(1, 0, t0, u0), at(1, 0, t1, u0), at(1, 0, t1, u1), col, undefined, [sh, sh, sh, sh]); this.quad(at(-1, 0, t0, u0), at(-1, 0, t0, u1), at(-1, 0, t1, u1), at(-1, 0, t1, u0), col, undefined, [sh, sh, sh, sh]);
    }
    for (let j = 0; j < S; j++) { const u0 = (j / S) * 2 - 1, u1 = ((j + 1) / S) * 2 - 1, dn = (p: V3): V3 => [p[0] * 0.985, p[1] - 0.16, p[2] * 0.985]; for (const [sx, sz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const p = at(sx, sz, 0, u0), q = at(sx, sz, 0, u1); this.quad(dn(p), dn(q), q, p, trim); this.quad(p, q, dn(q), dn(p), trim); } }
    // underside
    this.quad([-a, y - 0.05, -b], [a, y - 0.05, -b], [a, y - 0.05, b], [-a, y - 0.05, b], 0x3a2e2c); 
    if (R > 0.2) { this.box(R * 2 + 0.5, 0.26, 0.3, trim, 0, y + h - 0.08, 0); this.box(0.24, 0.5, 0.34, trim, R + 0.2, y + h - 0.05, 0); this.box(0.24, 0.5, 0.34, trim, -R - 0.2, y + h - 0.05, 0); } else this.cyl(0.16, 0.02, 0.9, 6, trim, 0, y + h - 0.1, 0);
    return this;
  }
  get empty() { return this.p.length === 0; }
  build() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeBoundingSphere(); return g;
  }
}
const ICO: V3[][] = [0, 1, 2].map(d => { const a = new THREE.IcosahedronGeometry(1, d).attributes.position, o: V3[] = []; for (let i = 0; i < a.count; i++) o.push([+a.getX(i).toFixed(4), +a.getY(i).toFixed(4), +a.getZ(i).toFixed(4)]); return o; });
