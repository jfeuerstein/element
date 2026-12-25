/** The shape of the larger world, worked out from atlas.mjs alone: how far from the sea, how high, which region. Kilometres in, metres of height out. */
import { COAST, HX, HZ, ISLES, LAKES, REGIONS, RIDGES, RIVERS } from './atlas.mjs';

const hash = (i, j) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), p = hash(i, j), q = hash(i + 1, j), r = hash(i, j + 1), s = hash(i + 1, j + 1); return (p + (q - p) * a + (r - p) * b + (p - q - r + s) * a * b) * 2 - 1; };
export const fbm = (x, y, n = 4) => { let s = 0, a = 0.5, f = 1; for (let k = 0; k < n; k++) { s += a * noise(x * f + k * 17.3, y * f - k * 9.1); a *= 0.5; f *= 2.03; } return s; };
export const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** A line through points as a round curve. */
export const curve = (pts, closed = false, n = 8) => { const L = pts.length, out = [], P = i => closed ? pts[(i + L) % L] : pts[Math.min(L - 1, Math.max(0, i))]; for (let i = 0; i < (closed ? L : L - 1); i++) { const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); for (let k = 0; k < n; k++) { const t = k / n, u = t * t, w = u * t; out.push([0, 1].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * w))); } } if (!closed) out.push(pts[L - 1]); return out; };
/** How far a point is from a line, and how far along that is (0 to 1). */
export const near = (line, x, z) => { let m = 1e9, at = 0; for (let i = 0; i < line.length - 1; i++) { const [a, b] = line[i], [c, d] = line[i + 1], ux = c - a, uz = d - b, t = Math.min(1, Math.max(0, ((x - a) * ux + (z - b) * uz) / (ux * ux + uz * uz || 1))), e = Math.hypot(x - a - ux * t, z - b - uz * t); if (e < m) { m = e; at = (i + t) / (line.length - 1); } } return [m, at]; };

const coast = curve(COAST, true, 6), ring = [...coast, coast[0]];
const inside = (x, z) => { let c = false; for (let i = 0, j = coast.length - 1; i < coast.length; j = i++) { const [a, b] = coast[i], [p, q] = coast[j]; if (b > z !== q > z && x < ((p - a) * (z - b)) / (q - b) + a) c = !c; } return c; };
const isle = (x, z) => { let m = -9; for (const [a, b, w, d, r] of ISLES) { const c = Math.cos(r), s = Math.sin(r), u = ((x - a) * c + (z - b) * s) / w, v = (-(x - a) * s + (z - b) * c) / d; m = Math.max(m, (1 - Math.hypot(u, v)) * Math.min(w, d)); } return m; };
// distance from the coast on a coarse grid, read back softly
const G = 0.05, NX = Math.ceil((HX * 2 + 1) / G), NZ = Math.ceil((HZ * 2 + 1) / G), D = new Float32Array(NX * NZ);
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = i * G - HX - 0.5, z = j * G - HZ - 0.5, d = near(ring, x, z)[0]; D[j * NX + i] = Math.max(inside(x, z) ? d : -d, isle(x, z)); }
const soft = (x, z) => { const u = Math.min(NX - 2, Math.max(0, (x + HX + 0.5) / G)), v = Math.min(NZ - 2, Math.max(0, (z + HZ + 0.5) / G)), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * NX + i; return (D[k] * (1 - a) + D[k + 1] * a) * (1 - b) + (D[k + NX] * (1 - a) + D[k + NX + 1] * a) * b; };
/** Kilometres from the shore: above 0 is land. The edge of the delta is left alone. */
export const shore = (x, z) => { const q = smooth(0.62, 1.5, Math.hypot(x, z)), k = q * (0.34 + 0.36 * smooth(3.5, 6.5, Math.hypot(x, z * 1.15))); return soft(x + k * fbm(x * 1.05 + 5, z * 1.05, 5), z + k * fbm(x * 1.05 - 40, z * 1.05 + 11, 5)) + q * 0.1 * fbm(x * 3.6 + 31, z * 3.6, 4); };

export const RID = RIDGES.map(r => ({ ...r, line: curve(r.pts, false, 6) })), RIV = RIVERS.map(r => ({ ...r, line: curve(r.pts, false, 8) }));
export const height = (x, z, d = shore(x, z)) => {
  if (d <= 0) return Math.max(-60, d * 160);
  let h = 6 + 26 * smooth(0, 0.7, d) + 14 * smooth(0, 0.4, d) * fbm(x * 2.2, z * 2.2, 4);
  for (const r of RID) { const [m] = near(r.line, x, z); if (m < r.w * 2.4) h += r.h * Math.exp(-((m / r.w) ** 2) * 2.2) * (0.62 + 0.75 * Math.abs(fbm(x * 2.6 + 3, z * 2.6, 4))) * smooth(0, 0.35, d); }
  for (const r of RIV) { const [m] = near(r.line, x, z), w = r.w * 4 + 0.05; if (m < w) h = Math.max(1, h * (0.35 + 0.65 * smooth(r.w * 0.5, w, m))); }
  return h; };
/** The region a point belongs to, and how close the next one is (0 at a border). */
export const region = (x, z) => { const u = x + 0.6 * fbm(x * 1.2 + 70, z * 1.2, 5), v = z + 0.6 * fbm(x * 1.2, z * 1.2 - 70, 5); if (Math.max(Math.abs(x), Math.abs(z)) < 0.64) return [0, 1]; let a = 9e9, b = 9e9, k = 0; REGIONS.forEach((r, i) => { let m = 9e9; for (const [p, q] of r.seeds) m = Math.min(m, Math.hypot(u - p, v - q)); if (i === 0) m += 0.25; if (m < a) { b = a; a = m; k = i; } else if (m < b) b = m; }); return [k, b - a]; };
export const lake = (x, z) => { let m = -9; for (const [a, b, r] of LAKES) m = Math.max(m, r * (1 + 0.5 * fbm(x * 9, z * 9, 2)) - Math.hypot(x - a, z - b)); return m; };
