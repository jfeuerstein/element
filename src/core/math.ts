export const TAU = Math.PI * 2;
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const damp = (a: number, b: number, k: number, dt: number) => lerp(a, b, 1 - Math.exp(-k * dt));
export const wrapAngle = (a: number) => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
export const dampAngle = (a: number, b: number, k: number, dt: number) => a + wrapAngle(b - a) * (1 - Math.exp(-k * dt));
export const dist2 = (ax: number, az: number, bx: number, bz: number) => Math.hypot(ax - bx, az - bz);

export class RNG {
  private s: number;
  constructor(seed: number) { this.s = seed >>> 0 || 1; }
  next() { let t = (this.s += 0x6d2b79f5); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  range(a: number, b: number) { return a + (b - a) * this.next(); }
  int(a: number, b: number) { return Math.floor(this.range(a, b + 1)); }
  pick<T>(a: readonly T[]): T { return a[Math.floor(this.next() * a.length)]; }
  sign() { return this.next() < 0.5 ? -1 : 1; }
}

const P = new Uint8Array(512);
{ const r = new RNG(90210); const p = Array.from({ length: 256 }, (_, i) => i); for (let i = 255; i > 0; i--) { const j = Math.floor(r.next() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } for (let i = 0; i < 512; i++) P[i] = p[i & 255]; }
const GX = [1, -1, 1, -1, 1.414, -1.414, 0, 0], GY = [1, 1, -1, -1, 0, 0, 1.414, -1.414];
/** Gradient noise in about [-1, 1]. `per` makes it tile. */
export function noise2(x: number, y: number, per = 256) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const m = (v: number) => ((v % per) + per) % per;
  const x0 = m(xi), x1 = m(xi + 1), y0 = m(yi), y1 = m(yi + 1);
  const g = (hx: number, hy: number, dx: number, dy: number) => { const h = P[P[hx & 255] + (hy & 255)] & 7; return GX[h] * dx + GY[h] * dy; };
  const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
  return lerp(lerp(g(x0, y0, xf, yf), g(x1, y0, xf - 1, yf), u), lerp(g(x0, y1, xf, yf - 1), g(x1, y1, xf - 1, yf - 1), u), v);
}
export function fbm(x: number, y: number, oct = 4, per = 0) {
  let a = 0.5, s = 0, f = 1;
  for (let i = 0; i < oct; i++) { s += a * noise2(x * f + i * 17.3 * (per ? 0 : 1), y * f + i * 9.1 * (per ? 0 : 1), per ? per * f : 256); a *= 0.5; f *= 2; }
  return s;
}
export function ridged(x: number, y: number, oct = 4) {
  let a = 0.5, s = 0, f = 1;
  for (let i = 0; i < oct; i++) { const n = 1 - Math.abs(noise2(x * f + i * 31.7, y * f)); s += a * n * n; a *= 0.5; f *= 2; }
  return s;
}
export type V2 = [number, number];
/** Closest point on a segment: returns [distance, t]. */
export function segDist(px: number, pz: number, ax: number, az: number, bx: number, bz: number): [number, number] {
  const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1e-6;
  const t = clamp(((px - ax) * dx + (pz - az) * dz) / l);
  return [Math.hypot(px - ax - dx * t, pz - az - dz * t), t];
}
/** Catmull-Rom resample of a polyline (any dimension) at about `step` metres. */
export function spline(pts: number[][], step: number): number[][] {
  const out: number[][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const n = Math.max(1, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push(p1.map((_, d) => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t3)));
    }
  }
  out.push(pts[pts.length - 1].slice());
  return out;
}
/** How high the ground is inside a square of the grid, from its four corners (B is one on in x, C one on in z). It is drawn in two triangles, and the cut between them goes along whichever diagonal falls less: a ridge or the edge of a bank that runs aslant is then one line, not a row of teeth. The mesh (terrainMesh.ts) and the grass on banks (flora.ts) cut in the same way. */
export const split = (A: number, B: number, C: number, D: number, u: number, v: number) => Math.abs(A - D) < Math.abs(B - C) ? (u >= v ? A + (B - A) * u + (D - B) * v : A + (C - A) * v + (D - C) * u) : u + v <= 1 ? A + (B - A) * u + (C - A) * v : D + (C - D) * (1 - u) + (B - D) * (1 - v);
