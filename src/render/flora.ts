import * as THREE from 'three';
import { RNG, TAU, clamp, fbm, smooth } from '../core/math';
import { Geo } from '../models/geo';
import { HALF, LAKES, SITES, HARP, FOLD } from '../world/layout';
import type { Physics } from '../world/physics';
import type { Terrain } from '../world/terrain';
import { GROUND, INK_PARS, inkMat, U } from './ink';
import { leafTexture } from './paint';

type P3 = [number, number, number];
const BARK = 0x74584a, BARK2 = 0x64544e, BARK3 = 0x83644c;
/** Wood and stone are meshes; leaves are painted clumps: cards that turn to the eye, lit by the shape of the crown they sit on. */
class Tree extends Geo {
  card: number[] = []; leafy: number[] = [];
  private fill() { while (this.leafy.length < this.p.length / 3) { this.leafy.push(0); this.card.push(0, 0, 0, 0); } }
  leafCard(x: number, y: number, z: number, n: P3, size: number, tile: number, col: number, k = 1) {
    this.fill(); const roll = tile === 1 || tile === 3 ? (this.rng.next() - 0.5) * 0.3 : (this.rng.next() - 0.5) * 1.1, e = 0.0002; // the corners differ by a hair so the builder keeps the triangles
    const Q: P3[] = [[x - e, y - e, z], [x + e, y - e, z], [x + e, y + e, z], [x - e, y + e, z]], c = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; this.quad(Q[0], Q[1], Q[2], Q[3], col, [n, n, n, n], [k, k, k, k]);
    for (const i of [0, 1, 2, 0, 2, 3]) { this.leafy.push(tile + 1); this.card.push(c[i][0], c[i][1], size, roll); }
  }
  /** A pad of foliage. The crown is an ellipsoid; cards sit on its skin, darker underneath. */
  crown(x: number, y: number, z: number, r: number, sy: number, col: number, tile = 0, n = 14, size = 0.62) {
    for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, up = 1 - 1.72 * t, q = Math.sqrt(Math.max(0, 1 - up * up)), a = i * 2.39996 + x, d: P3 = [Math.cos(a) * q, up, Math.sin(a) * q], f = 0.66 + this.rng.next() * 0.16; this.leafCard(x + d[0] * r * f, y + d[1] * r * sy * f, z + d[2] * r * f, [d[0], d[1] * 0.9 + 0.28, d[2]], r * size * (0.86 + this.rng.next() * 0.3), tile, col, 0.8 + 0.2 * (up * 0.5 + 0.5)); }
    this.leafCard(x, y, z, [0, 0.1, 0], r * size, tile, col, 0.66);
  }
  /** A limb that wanders: thick where it leaves, crooked on the way. */
  limb(a: P3, b: P3, r0: number, r1: number, col: number, bend = 0.18) { const m = (t: number, s: number): P3 => { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * bend; return [a[0] + (b[0] - a[0]) * t + Math.sin(s * 5.1 + a[1]) * L, a[1] + (b[1] - a[1]) * t + Math.sin(s * 3.3 + b[0]) * L * 0.5, a[2] + (b[2] - a[2]) * t + Math.cos(s * 4.3 + b[2]) * L]; }; this.tube([a, m(0.3, 1), m(0.62, 2), b], r0, r1, 6, col, 0.8); }
  build() { this.fill(); const g = super.build();
    // light falls on the tree as one mass: every clump leans toward the way the whole crown faces there
    { const P = g.attributes.position as THREE.BufferAttribute, N = g.attributes.normal as THREE.BufferAttribute, L = this.leafy; let x = 0, y = 0, z = 0, k = 0, y0 = 1e9; for (let i = 0; i < P.count; i++) if (L[i]) { x += P.getX(i); y += P.getY(i); z += P.getZ(i); y0 = Math.min(y0, P.getY(i)); k++; } if (k) { x /= k; z /= k; y = y0 + (y / k - y0) * 0.75; for (let i = 0; i < P.count; i++) if (L[i]) { const a = P.getX(i) - x, b = (P.getY(i) - y) * 1.25, c = P.getZ(i) - z, q = Math.hypot(a, b, c) || 1, w = 0.62, nx = N.getX(i) * (1 - w) + (a / q) * w, ny = N.getY(i) * (1 - w) + (b / q) * w, nz = N.getZ(i) * (1 - w) + (c / q) * w, l = Math.hypot(nx, ny, nz) || 1; N.setXYZ(i, nx / l, ny / l, nz / l); } } } g.setAttribute('aCard', new THREE.Float32BufferAttribute(this.card, 4)); g.setAttribute('aLeaf', new THREE.Float32BufferAttribute(this.leafy, 1)); return g; }
}
const G = (f: (g: Tree) => void, seed = 3) => { const g = new Tree(); g.rng = new RNG(seed); f(g); return g.build(); };
const MODELS: Record<string, { hi: () => THREE.BufferGeometry; lo: () => THREE.BufferGeometry; r?: number; h?: number }> = {
  mangrove: { r: 0.45, h: 4, hi: () => G(g => { for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.3, q = 1.5 + (i % 3) * 0.4; g.tube([[Math.cos(a) * q, -0.9, Math.sin(a) * q], [Math.cos(a) * q * 0.8, 0.6, Math.sin(a) * q * 0.8], [Math.cos(a) * 0.36, 1.5, Math.sin(a) * 0.36], [0, 2.2, 0]], 0.07, 0.13, 5, BARK2); } g.tube([[0, 1.5, 0], [0.35, 2.6, 0.1], [-0.15, 3.5, 0.25], [0.1, 4.4, 0.1]], 0.27, 0.13, 7, BARK2, 0.8); for (const [x, y, z, r, c] of [[0, 5.1, 0, 1.9, 0x5a7a58], [1.7, 4.4, 0.7, 1.45, 0x668a5c], [-1.7, 4.5, -0.3, 1.5, 0x4d6c54], [0.2, 4.3, -1.7, 1.35, 0x5a7a58], [-0.5, 4.4, 1.6, 1.35, 0x6d8c5a]]) { g.crown(x, y, z, r, 0.62, c, 0, 12); g.limb([0.05, 3.4, 0.2], [x * 0.7, y - 0.3, z * 0.7], 0.1, 0.05, BARK2); } }), lo: () => G(g => { g.cyl(0.8, 0.2, 3.6, 5, BARK2, 0, 0, 0, false); g.crown(0, 4.8, 0, 2.7, 0.5, 0x5a7a58, 0, 8, 0.66); }) },
  pine: { r: 0.4, h: 7, hi: () => G(g => { g.tube([[0, -0.5, 0], [0.1, 0.5, 0], [0.6, 1.8, 0.1], [0.1, 3.1, 0.4], [-0.35, 4.3, 0.2], [0.35, 5.6, -0.05], [0.3, 7.4, 0]], 0.36, 0.09, 7, BARK3, 0.8); for (const [x, y, z, r] of [[1.9, 3.5, 0.4, 1.55], [-2.0, 4.5, 0.6, 1.7], [0.5, 5.3, -1.8, 1.45], [1.7, 6.1, 0.8, 1.45], [-0.8, 6.9, -0.4, 1.35], [0.4, 7.9, 0, 1.3]]) { g.crown(x, y, z, r, 0.34, y > 6 ? 0x66855e : 0x4c6d58, 1, 11, 0.8); g.limb([0.1, y - 0.7, 0.1], [x * 0.82, y - 0.12, z * 0.82], 0.1, 0.05, BARK3, 0.1); } }), lo: () => G(g => { g.tube([[0, 0, 0], [0.3, 3, 0], [0.2, 7, 0]], 0.3, 0.1, 4, BARK3); for (const [x, y, z, r] of [[-1.2, 4.3, 0.4, 1.9], [1.3, 5.4, -0.2, 1.8], [0.2, 7.3, 0, 1.6]]) g.crown(x, y, z, r, 0.34, 0x557660, 1, 4, 0.95); }) },
  broad: { r: 0.42, h: 5, hi: () => G(g => { g.tube([[0, -0.5, 0], [0.12, 0.4, 0.05], [0.42, 1.5, 0.1], [0.05, 2.5, 0.05], [0.1, 3.4, 0]], 0.44, 0.24, 8, BARK, 0.8); for (let i = 0; i < 5; i++) { const a = i * 1.3; g.tube([[Math.cos(a) * 0.95, -0.35, Math.sin(a) * 0.95], [Math.cos(a) * 0.45, 0.1, Math.sin(a) * 0.45], [0.1, 0.9, 0.05]], 0.1, 0.24, 5, BARK, 0.8); } for (const [x, y, z, r, c] of [[0.1, 5.7, 0, 2.2, 0x6f8c55], [2.2, 4.6, 0.8, 1.7, 0x5e7d50], [-2.1, 4.8, -0.6, 1.8, 0x64834f], [0.3, 4.4, 2.1, 1.55, 0x789457], [-0.3, 4.5, -2.1, 1.6, 0x57764e], [0.7, 6.8, 0.3, 1.45, 0x87a05c]]) { g.crown(x, y, z, r, 0.7, c, 0, 14); if (y < 5.5) g.limb([0.05, 2.7, 0], [x * 0.72, y - 0.35, z * 0.72], 0.17, 0.07, BARK); } }), lo: () => G(g => { g.cyl(0.36, 0.2, 3.6, 5, BARK, 0, 0, 0, false); g.crown(0, 5.3, 0, 2.7, 0.72, 0x6b8954, 0, 9, 0.68); }) },
  blossom: { r: 0.36, h: 4, hi: () => G(g => { g.tube([[0, -0.4, 0], [0.45, 0.8, 0.1], [0.3, 1.7, 0.35], [-0.1, 2.5, 0.2], [0.7, 3.6, 0]], 0.3, 0.12, 7, 0x64504e, 0.8); for (const [x, y, z, r, c] of [[0.7, 4.4, 0, 1.6, 0xdc9f9c], [-1.7, 4, 0.8, 1.35, 0xe3b1a6], [0.8, 3.8, -1.7, 1.3, 0xd09092], [2, 3.7, 1, 1.15, 0xe8bfb0], [-0.4, 5.2, 0.3, 1.15, 0xeccbbb]]) { g.crown(x, y, z, r, 0.62, c, 2, 12); g.limb([0.05, 2.3, 0.2], [x * 0.75, y - 0.2, z * 0.75], 0.12, 0.05, 0x64504e); } }), lo: () => G(g => { g.cyl(0.27, 0.12, 3.2, 5, 0x64504e, 0, 0, 0, false); g.crown(0, 4.2, 0, 2.1, 0.62, 0xdaa29d, 2, 8, 0.66); }) },
  bamboo: { r: 0.5, h: 5, hi: () => G(g => { for (let i = 0; i < 9; i++) { const a = i * 2.4, q = 0.25 + (i % 4) * 0.22, x = Math.cos(a) * q, z = Math.sin(a) * q, h = 6 + (i % 5) * 0.9, lx = Math.cos(a) * h * 0.16, lz = Math.sin(a) * h * 0.16; g.tube([[x, -0.3, z], [x + lx * 0.3, h * 0.5, z + lz * 0.3], [x + lx, h, z + lz]], 0.075, 0.03, 5, i % 2 ? 0x93a565 : 0x7f9458); for (let k = 0; k < 4; k++) { const t = 0.46 + k * 0.16, d: P3 = [Math.cos(a + k), 0.3, Math.sin(a + k)]; g.leafCard(x + lx * t * t + d[0] * 0.45, h * t - 0.1, z + lz * t * t + d[2] * 0.45, d, 0.95, 3, k > 1 ? 0x8ba05c : 0x6e8a54, 0.75 + t * 0.25); } } }), lo: () => G(g => { for (let i = 0; i < 3; i++) g.cyl(0.12, 0.05, 6.5, 3, 0x7f9458, Math.cos(i * 2) * 0.4, 0, Math.sin(i * 2) * 0.4, false); for (let i = 0; i < 7; i++) { const a = i * 2.4; g.leafCard(Math.cos(a) * 0.8, 3.6 + i * 0.55, Math.sin(a) * 0.8, [Math.cos(a), 0.3, Math.sin(a)], 1.35, 3, 0x7d9658); } }) },
  reed: { hi: () => G(g => { for (let i = 0; i < 16; i++) { const a = i * 2.4, q = 0.1 + (i % 5) * 0.12, h = 1.1 + (i % 4) * 0.35; g.push(Math.cos(a) * q, -0.2, Math.sin(a) * q, a, 0, 0.1 * ((i % 3) - 1)); for (const s of [1, -1]) s > 0 ? g.tri([-0.045, 0, 0], [0.045, 0, 0], [0.1, h, 0.15], 0xaaa76c) : g.tri([0.045, 0, 0], [-0.045, 0, 0], [0.1, h, 0.15], 0x92965e); if (i % 3 === 0) g.cyl(0.045, 0.03, 0.3, 5, 0x8f6a4a, 0.09, h - 0.1, 0.14); g.pop(); } }), lo: () => G(g => { g.cyl(0.4, 0.1, 1.2, 4, 0x9c9d66, 0, 0, 0, false); }) },
  bush: { hi: () => G(g => { for (const [x, y, z, r, c] of [[0, 0.5, 0, 0.85, 0x64824f], [0.75, 0.35, 0.2, 0.6, 0x768f57], [-0.65, 0.35, -0.3, 0.65, 0x58764c]]) g.crown(x, y, z, r, 0.8, c, 0, 8, 0.7); }), lo: () => G(g => { g.crown(0, 0.45, 0, 0.95, 0.7, 0x64824f, 0, 4, 0.85); }) },
  rock: { r: 1.1, h: 1.2, hi: () => G(g => { g.blob(1.2, 0xa99583, 0, 0.25, 0, 0.75, 0.24, 1, 0.35, true); g.blob(0.6, 0x9b8a7c, 1.1, 0, 0.5, 0.8, 0.24, 1, 0.35, true); g.blob(0.34, 0xb09c88, -0.9, 0, 0.8, 0.8, 0.24, 0, 0.35, true); }), lo: () => G(g => { g.blob(1.2, 0xa99583, 0, 0.25, 0, 0.75, 0.2, 0, 0.35, true); }) },
  palm: { r: 0.3, h: 6, hi: () => G(g => { g.tube([[0, -0.4, 0], [0.35, 1.4, 0], [0.8, 3.2, 0], [1.4, 5, 0], [2, 6.4, 0]], 0.26, 0.14, 7, 0x947a60, 0.85); for (let i = 1; i < 9; i++) { const t = i / 9; g.cyl(0.25 - t * 0.09, 0.27 - t * 0.09, 0.07, 7, 0x7c6450, 2 * t ** 1.25, 6.2 * t, 0); } for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU; g.push(2, 6.4, 0, a, (i % 2) * 0.22); const pts: P3[] = [[0, 0, 0], [0, 0.6, 1], [0, 0.35, 2.1], [0, -0.7, 3.1]]; for (let k = 0; k < 3; k++) for (let f = 0; f < 5; f++) { const u = f / 5, v = u + 0.16, A = pts[k], B = pts[k + 1], y = A[1] + (B[1] - A[1]) * u, z = A[2] + (B[2] - A[2]) * u, y2 = A[1] + (B[1] - A[1]) * v, z2 = A[2] + (B[2] - A[2]) * v, w = 0.62 * Math.sin(((k + u) / 3) * 2.75 + 0.36); for (const s of [1, -1]) for (const q of [1, -1]) { const c = s * q > 0 ? 0x7d9a5c : 0x5f7f50; q > 0 === s > 0 ? g.tri([0, y, z], [s * w, y - 0.26, z2 + 0.3], [0, y2, z2], c) : g.tri([0, y, z], [0, y2, z2], [s * w, y - 0.26, z2 + 0.3], c); } } g.pop(); } for (let i = 0; i < 4; i++) g.blob(0.2, 0x8f6a4a, 2 + Math.cos(i * 1.6) * 0.25, 6.15, Math.sin(i * 1.6) * 0.25, 1, 0, 1); }), lo: () => G(g => { g.beam([0, 0, 0], [2, 6.4, 0], 0.3, 0x947a60); for (let i = 0; i < 6; i++) { const a = i * 1.05; g.leafCard(2 + Math.cos(a) * 1.2, 6.2, Math.sin(a) * 1.2, [Math.cos(a), 0.6, Math.sin(a)], 1.3, 3, 0x6f8d57); } }) },
};
export function giantTree(seed: number, canopy: number[], s = 1) {
  return G(g => { g.push(0, 0, 0, 0, 0, 0, s); for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU + 0.2, q = 4.6 + (i % 3); g.tube([[Math.cos(a) * q, -1.4, Math.sin(a) * q], [Math.cos(a + 0.12) * q * 0.62, 0.5, Math.sin(a + 0.12) * q * 0.62], [Math.cos(a) * 1.9, 2.4, Math.sin(a) * 1.9], [Math.cos(a) * 1.3, 4.6, Math.sin(a) * 1.3]], 0.4, 0.8, 7, 0x7a6156, 0.8); } g.tube([[0, -1, 0], [0.4, 3, 0.2], [0.5, 6, -0.2], [-0.3, 9, 0.5], [0.2, 14, 0]], 2.3, 1.0, 12, 0x826859, 0.85);
    // bark: long dark seams and lit ridges; a rope of name tags; the marks families have cut
    for (let i = 0; i < 22; i++) { const a = i * 2.4, r0 = 2.24, y = 0.6 + (i % 5) * 0.7, L = 2.2 + (i % 4) * 0.8, c = i % 3 ? 0x54413a : 0x9a7f6c, w = i % 3 ? 0.07 : 0.12, at = (t: number): P3 => { const yy = y + L * t, r = r0 - yy * 0.088, b = a + Math.sin(t * 4 + i) * 0.1; return [0.05 + yy * 0.1 + Math.cos(b) * r, yy, Math.sin(b) * r]; }; g.tube([at(0), at(0.33), at(0.66), at(1)], w, 0.02, 4, c, 0.9); }
    for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU, b = ((i + 1) / 28) * TAU, r = 2.2, y = (q: number) => 3.3 - Math.abs(Math.sin(q * 3)) * 0.22, A: P3 = [0.4 + Math.cos(a) * r, y(a), Math.sin(a) * r], B: P3 = [0.4 + Math.cos(b) * r, y(b), Math.sin(b) * r]; g.beam(A, B, 0.12, 0xd9c8a0); if (i % 2) { const m = (a + b) / 2, n = r + 0.09, h = 0.55 + (i % 3) * 0.12, col = [0xf2e6cc, 0xcf5f45, 0xf2e6cc, 0xd79a3e][(i >> 1) % 4], tx = -Math.sin(m) * 0.11, tz = Math.cos(m) * 0.11, X = 0.4 + Math.cos(m) * n, Z = Math.sin(m) * n, Y = y(m); g.quad([X - tx, Y - h, Z - tz], [X - tx, Y, Z - tz], [X + tx, Y, Z + tz], [X + tx, Y - h, Z + tz], col); g.quad([X + tx, Y - h, Z + tz], [X + tx, Y, Z + tz], [X - tx, Y, Z - tz], [X - tx, Y - h, Z - tz], col); } }
    for (let i = 0; i < 20; i++) { const a = i * 1.9 + 0.3, y = 1.5 + (i % 5) * 0.27, r = 2.3 - y * 0.09, X = 0.12 + y * 0.09 + Math.cos(a) * r, Z = Math.sin(a) * r, tx = -Math.sin(a), tz = Math.cos(a); for (const [u0, v0, u1, v1] of [[[-0.12, 0, 0.12, 0.05], [0, -0.14, 0.02, 0.16]], [[-0.1, -0.1, 0.1, 0.12], [-0.1, 0.1, 0.1, 0.1]], [[-0.1, 0.12, 0, -0.12], [0, -0.12, 0.1, 0.12]]][i % 3] as number[][]) g.beam([X + tx * u0, y + v0, Z + tz * u0], [X + tx * u1, y + v1, Z + tz * u1], 0.05, 0xc7a98a); } for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.4, h = 8 + (i % 4) * 1.6, L = 6 + (i % 3) * 1.6, e: P3 = [Math.cos(a) * L, h + 2, Math.sin(a) * L]; g.push(0, 0, 0); g.limb([0, h - 1.5, 0], e, 0.7, 0.22, 0x7a6156, 0.1); g.crown(e[0], h + 3, e[2], 3.9 + (i % 3) * 0.5, 0.52, canopy[i % canopy.length], 0, 26, 0.5); g.crown(Math.cos(a + 0.3) * L * 0.62, h + 4.4, Math.sin(a + 0.3) * L * 0.62, 3, 0.5, canopy[(i + 1) % canopy.length], 0, 16, 0.55); g.pop(); if (i % 2) for (let k = 0; k < 3; k++) g.tube([[Math.cos(a) * (L - k), h + 1.6, Math.sin(a) * (L - k)], [Math.cos(a) * (L - k) + 0.2, h - 3.5 + k, Math.sin(a) * (L - k)]], 0.06, 0.04, 4, 0x96806c); } for (const [x, y, z, r] of [[0, 16.5, 0, 5], [2.6, 14.6, 2.4, 3.8], [-2.8, 14.8, -1.6, 4]]) g.crown(x, y, z, r, 0.6, canopy[Math.abs(Math.round(x)) % canopy.length], 0, 28, 0.48); g.pop(); }, seed);
}
interface Cell { x: number; z: number; mesh: THREE.InstancedMesh; hi: THREE.BufferGeometry; lo: THREE.BufferGeometry; near: number }

export class Flora {
  group = new THREE.Group(); private cells: Cell[] = []; count = 0;
  constructor(private t: Terrain, ph: Physics) {
    const R = new RNG(2024), lists: Record<string, Map<string, THREE.Matrix4[]>> = {}; const CS = 160, m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const put = (type: string, x: number, z: number, s: number, sink = 0) => { const y = t.height(x, z) - sink; e.set((R.next() - 0.5) * 0.1, R.next() * TAU, (R.next() - 0.5) * 0.1); m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e), new THREE.Vector3(s, s * R.range(0.8, 1.28), s)); const k = `${Math.floor(x / CS)},${Math.floor(z / CS)}`; const M = (lists[type] ??= new Map()); let a = M.get(k); if (!a) M.set(k, a = []); a.push(m.clone()); this.count++; const D = MODELS[type]; if (D.r) ph.add({ x, z, y0: y - 1, y1: y + D.h! * s, hw: D.r * s, hd: D.r * s, s: 0, c: 1, r: D.r * s, climb: type === 'rock', tag: 'tree' }); };
    const nearSite = (x: number, z: number, pad: number) => SITES.some(s => Math.hypot(x - s.x, z - s.z) < s.r + pad);
    const blocked = (x: number, z: number) => ph.near(x, z).some(c => c.tag !== 'tree' && Math.hypot(c.x - x, c.z - z) < Math.max(c.hw, c.hd) + 2.6) || ph.near(x, z).some(c => c.tag === 'tree' && Math.hypot(c.x - x, c.z - z) < 1.8);
    const step = 7.2;
    for (let gz = -HALF + 8; gz < HALF - 8; gz += step) for (let gx = -HALF + 8; gx < HALF - 8; gx += step) {
      const x = gx + R.range(0, step), z = gz + R.range(0, step), h = t.height(x, z), ny = t.normal(x, z)[1], path = t.sample(t.path, x, z), field = t.sample(t.field, x, z), wood = t.sample(t.wood, x, z), sand = t.sample(t.sand, x, z), fr = t.fresh(x, z), r = R.next();
      if (path > 0.15 || field > 0.2 || fr > h - 0.2 || Math.hypot(x - HARP.x, z - HARP.z) < HARP.r0 + 2) continue;
      const mang = smooth(0.0, 0.28, fbm(x * 0.012 + 70, z * 0.012, 3) + 0.06);
      if (h > -0.75 && h < 0.75 && z > 80) { if (r < mang * (fbm(x * 0.05 + 3, z * 0.05 + 8, 2) > 0.02 ? 0.85 : 0.1) && !blocked(x, z) && !nearSite(x, z, 3)) put('mangrove', x, z, R.range(0.8, 1.35), 0.2); else if (r > 0.75 && h > -0.3) put('reed', x, z, R.range(0.9, 1.5)); continue; }
      if (h < 0.9) continue;
      if (nearSite(x, z, -4)) { if (path > 0.08) continue; if (r < 0.3 && !blocked(x, z)) put('bush', x, z, R.range(0.6, 1.1)); else if (r < 0.36 && !blocked(x, z) && !ph.near(x, z).some(c => Math.hypot(c.x - x, c.z - z) < 5)) put(z > 170 && r < 0.325 ? 'palm' : h > 26 ? 'pine' : 'broad', x, z, R.range(0.65, 0.95), 0.1); continue; }
      if (ny > 0.8 && !nearSite(x, z, 0)) { let foot = 0; for (let a = 0; a < 6; a++) foot = Math.max(foot, t.height(x + Math.cos(a * 1.047) * 7, z + Math.sin(a * 1.047) * 7) - h); if (foot > 5.5 && Math.abs(Math.sin(x * 12.9 + z * 78.2) * 43758.5) % 1 < 0.62 && !blocked(x, z)) { put('rock', x, z, 0.35 + 1.25 * (Math.abs(Math.sin(x * 3.7 + z) * 971.3) % 1) ** 2, 0.15); continue; } }
      if (ny < 0.72) { if (r < 0.08 && ny > 0.5 && h > 24) put('pine', x, z, R.range(0.6, 0.95), 0.4); continue; }
      const inFold = Math.hypot(x - FOLD.x, z - FOLD.z) < 62;
      if (inFold) { if (r < 0.1 && !blocked(x, z)) put('blossom', x, z, R.range(0.9, 1.3)); else if (r > 0.95) put('bush', x, z, 1); continue; }
      const clump = fbm(x * 0.024 + 9, z * 0.024 - 4, 2);
      if (r < (clump > 0.14 ? 0.4 : clump > 0.07 ? 0.05 : 0.004) + wood * (clump > -0.12 ? 0.72 : 0.36)) { if (blocked(x, z)) continue; const k = R.next(), lake = Math.hypot(x - LAKES[0].x, z - LAKES[0].z) < 170; const ty = lake ? (k < 0.55 ? 'broad' : k < 0.86 ? 'bamboo' : 'blossom') : h > 26 ? (k < 0.74 ? 'pine' : 'broad') : z > 170 ? (k < 0.4 ? 'palm' : k < 0.8 ? 'broad' : 'bamboo') : k < 0.4 ? 'broad' : k < 0.7 ? 'bamboo' : k < 0.9 ? 'pine' : 'blossom'; put(ty, x, z, (0.62 + 0.95 * R.next() ** 1.4) * (lake ? 1.25 : 1), 0.15); }
      else if (r > 0.955) put('rock', x, z, R.range(0.5, 1.7)); else if (r > (clump > 0.05 ? 0.76 : 0.9)) put('bush', x, z, R.range(0.7, 1.4)); else if (sand > 0.5 && r > 0.8) put('reed', x, z, R.range(0.8, 1.2));
    }
    // every crown leaves a patch of shade, kept as a picture for the country beyond the reach of real shadows
    { const N = 1024, W = HALF * 2, d = new Uint8Array(N * N), P = new THREE.Vector3(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), wide: Record<string, number> = { mangrove: 2.9, pine: 2.6, broad: 3.5, blossom: 2.7, bamboo: 1.7, palm: 2.3, bush: 1.2, rock: 1.1 };
      for (const [type, M] of Object.entries(lists)) { const w = wide[type]; if (!w) continue; for (const a of M.values()) for (const k of a) { k.decompose(P, Q, V); const r = (w * V.x) / W * N, cx = (P.x / W + 0.5) * N, cy = (P.z / W + 0.5) * N; for (let j = Math.floor(cy - r - 1); j <= cy + r + 1; j++) for (let i = Math.floor(cx - r - 1); i <= cx + r + 1; i++) { if (i < 0 || j < 0 || i >= N || j >= N) continue; const v = clamp((r - Math.hypot(i + 0.5 - cx, j + 0.5 - cy)) * 0.9 + 0.5) * 255, o = j * N + i; if (v > d[o]) d[o] = v; } } }
      const tx = new THREE.DataTexture(d, N, N, THREE.RedFormat); tx.magFilter = THREE.LinearFilter; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.generateMipmaps = true; tx.needsUpdate = true; U.uShadeMap.value = tx; }
    const mat = floraMat(), shade = floraDepth();
    for (const [type, M] of Object.entries(lists)) { const hi = MODELS[type].hi(), lo = MODELS[type].lo(); for (const [k, a] of M) { const im = new THREE.InstancedMesh(lo, mat, a.length); a.forEach((mm, i) => im.setMatrixAt(i, mm)); im.geometry = hi; im.computeBoundingSphere(); im.boundingSphere!.radius += 4; im.geometry = lo; im.receiveShadow = true; im.customDepthMaterial = shade; const [cx, cz] = k.split(',').map(Number); this.cells.push({ x: (cx + 0.5) * CS, z: (cz + 0.5) * CS, mesh: im, hi, lo, near: type === 'reed' || type === 'bush' || type === 'rock' ? 300 : 1e9 }); this.group.add(im); } }
    const add = (g: THREE.BufferGeometry, x: number, z: number, r: number, h: number) => { const me = new THREE.Mesh(g, mat); me.position.set(x, t.height(x, z), z); me.castShadow = me.receiveShadow = true; me.customDepthMaterial = shade; this.group.add(me); ph.add({ x, z, y0: me.position.y - 2, y1: me.position.y + h, hw: r, hd: r, s: 0, c: 1, r, climb: true, tag: 'giant' }); };
    add(giantTree(4, [0x66854f, 0x557550, 0x7b955a], 1), -357, 52, 2.4, 13); // Tern banyan
    add(giantTree(9, [0x4c7566, 0x5d8a72, 0x74a080], 1.55), 446, -52, 3.6, 21); // Old Grandmother
    add(G(g => { g.push(0, 0, 0, 0, 0, 0, 1.7); g.tube([[0, -0.6, 0], [0.5, 0.7, 0], [1.4, 1.7, 0.1], [3.2, 2.6, 0.3], [5.4, 3.4, 0], [7.2, 4.6, 0]], 0.46, 0.14, 8, BARK3, 0.8); for (const [x, y, z, r] of [[2.6, 3.8, 0.8, 1.2], [4.4, 4.3, -0.7, 1.4], [6, 4.8, 0.5, 1.5], [7.6, 5.4, 0, 1.4]]) g.crown(x, y, z, r, 0.36, 0x55765c, 1, 13, 0.75); g.pop(); }), HARP.x - 9.5, HARP.z + 1.5, 0.7, 2.4); // Leaning Pine
  }
  update(x: number, z: number) { for (const c of this.cells) { const d = Math.max(Math.abs(c.x - x), Math.abs(c.z - z)) - 80; const g = d < 60 ? c.hi : c.lo; if (c.mesh.geometry !== g) c.mesh.geometry = g; c.mesh.castShadow = d < 60; c.mesh.visible = d < c.near; } }
}

const CARD_PARS = 'attribute vec4 aCard; attribute float aLeaf; varying vec2 vLuv; varying float vLeaf;';
const CARD_UV = 'vLeaf = aLeaf; { float tl = max( aLeaf-1., 0. ); vLuv = ( aCard.xy*.49+.5 + vec2( mod( tl, 2. ), 1.-floor( tl*.5 ) ) )*.5; }';
/** Spread the card in the plane of the eye (or of the sun, for its shadow). */
const CARD_OUT = `if( aLeaf > .5 ){ float cs = length( modelMatrix[0].xyz );
  #ifdef USE_INSTANCING
    cs *= length( instanceMatrix[0].xyz );
  #endif
  float rl = aCard.w + sin( uTime*1.1 + position.x*2.1 + position.z*1.7 )*.045; vec2 q = mat2( cos( rl ), sin( rl ), -sin( rl ), cos( rl ) )*aCard.xy*aCard.z*cs; mvPosition.xy += q; gl_Position = projectionMatrix*mvPosition; }`;
let LEAF: THREE.Texture | null = null; const leafTex = () => (LEAF ??= leafTexture());
/** Coverage thins with distance as the sheet shrinks, so the cut moves with it. */
const LEAF_CUT = 'vec4 lt = vec4( 1. ); if( vLeaf > .5 ){ lt = texture2D( uLeaf, vLuv ); vec2 lx = fwidth( vLuv )*1024.; float mip = max( 0., log2( max( lx.x, lx.y ) ) ); if( lt.a*( 1.+mip*.22 ) < .5 ) discard; }';
function floraMat() {
  const m = inkMat({
    vertexColors: true, key: 'flora', wind: 0.012, side: THREE.DoubleSide, uniforms: { uLeaf: { value: leafTex() } }, vertPars: `${CARD_PARS} varying vec3 vLn; varying vec3 vTree;`,
    vert: `${CARD_UV} vLn = normal;
      #ifdef USE_INSTANCING
        vLn = mat3( instanceMatrix )*vLn; vTree = instanceMatrix[3].xyz;
      #endif
      vLn = normalize( mat3( modelMatrix )*vLn );`,
    pre: 'uniform sampler2D uLeaf; varying vec2 vLuv; varying float vLeaf; varying vec3 vLn; varying vec3 vTree;',
    colorFrag: `${LEAF_CUT}
      if( vLeaf > .5 ){ gLeaf = .55; vec3 ln = normalize( vLn ); float wv = texture2D( uPaint, vWP.xz*.11 + vWP.y*.07 ).a;
        // three gouaches: shade, body, sun. The leaf drawing decides where one stops and the next begins
        float lm = dot( ln, uSunDir )*.5 + .5, tn = lm*.86 + ( lt.r-.5 )*.52 + ( wv-.5 )*.20 + ln.y*.16 - .07; vec3 bc = diffuseColor.rgb; float vr = mix( fract( sin( dot( vTree.xz, vec2( 12.9898, 78.233 ) ) )*43758.5453 ), .5, smoothstep( 70., 260., distance( uCam, vWP ) )*.75 );
        bc = mix( vec3( dot( bc, vec3( .3, .5, .2 ) ) ), bc, .86 )*mix( vec3( .90, .96, 1.04 ), vec3( 1.18, .99, .80 ), vr ); vec3 sh = bc*vec3( .30, .40, .48 ), md = bc*vec3( .60, .69, .68 ), hi = bc*vec3( 1.02, 1.04, .84 ) + vec3( .012, .010, 0. );
        diffuseColor.rgb = mix( mix( sh, md, smoothstep( .36, .44, tn ) ), hi, smoothstep( .76, .83, tn ) ); }`,
    normalFrag: 'if( vLeaf > .5 ) normal = normalize( ( viewMatrix*vec4( normalize( uSunDir + vec3( 0., .35, 0. ) ), 0. ) ).xyz );',
  });
  const ob = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { ob.call(m, s, r); s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n${CARD_OUT}`); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\nif( vLeaf > .5 || diffuseColor.g > diffuseColor.r*.95 ) gl_FragColor.a = .35;'); };
  return m;
}
function floraDepth() {
  const m = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
  m.onBeforeCompile = s => { s.uniforms.uLeaf = { value: leafTex() }; s.uniforms.uTime = U.uTime; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uTime; ${CARD_PARS}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${CARD_UV}`).replace('#include <project_vertex>', `#include <project_vertex>\n${CARD_OUT}`); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uLeaf; varying vec2 vLuv; varying float vLeaf;').replace('void main() {', `void main() {\n${LEAF_CUT}`); };
  return m;
}

/** Grass blades that follow the camera; presence, colour and height come from the ground itself. */
export class Grass {
  mesh: THREE.Mesh; private S = 84;
  constructor(count: number) {
    const R = new RNG(99), g = new THREE.InstancedBufferGeometry(), v: number[] = [], up: number[] = []; const W = 0.03; for (const [y0, y1, w0, w1] of [[0, 0.45, 1, 0.75], [0.45, 1, 0.75, 0]]) { v.push(-W * w0, y0, 0, W * w0, y0, 0, W * w1, y1, 0, -W * w0, y0, 0, W * w1, y1, 0, -W * w1, y1, 0); }
    for (let i = 0; i < v.length / 3; i++) up.push(0, 1, 0); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(up, 3));
    const o = new Float32Array(count * 4); for (let i = 0; i < count; i++) o.set([R.next() * this.S, R.next() * this.S, R.next() * TAU, R.next()], i * 4); g.setAttribute('aO', new THREE.InstancedBufferAttribute(o, 4)); g.instanceCount = count;
    const foot = { value: new THREE.Vector3() }; const mat = inkMat({
      key: 'grass', upNormal: true, ink: 0.35, paint: 0, side: THREE.DoubleSide, uniforms: { uMat: U.uMat, uHeight: U.uHeight, uTide: U.uTide, uCam: U.uCam, uFoot: foot }, vertPars: `attribute vec4 aO; uniform sampler2D uHeight,uNoise; uniform vec3 uCam, uFoot; uniform float uTide; varying vec3 vG; varying float vT; ${GROUND}`,
      vert: `{ vec2 c = uCam.xz; vec2 w = mod(aO.xy - c, ${this.S.toFixed(1)}) - ${(this.S / 2).toFixed(1)} + c; float tuft = 0.; { vec2 cl = floor(w/3.1); vec2 hv = fract(sin(vec2(dot(cl,vec2(12.98,78.23)), dot(cl,vec2(39.3,11.7))))*43758.5); vec2 tc = (cl+.5+(hv-.5)*.62)*3.1; vec4 tm = texture2D(uMat, tc/${(HALF * 2).toFixed(1)}+.5); float th = texture2D(uHeight, tc/${(HALF * 2).toFixed(1)}+.5).r; if(length(w-tc) < .95 && fract(hv.x*7.3) > .42 && max(tm.r, tm.b) > .45 && tm.b < .72 && tm.r < .97 && th > uTide+1.25){ w = tc+(w-tc)*.2; tuft = 1.; } } vec4 hh = texture2D(uHeight, w/${(HALF * 2).toFixed(1)}+.5); vec3 n = vec3(hh.y, sqrt(max(0.,1.-hh.y*hh.y-hh.z*hh.z)), hh.z); float gr, rk; vG = groundColor(w, hh.x, n, uTide, gr, rk); if(tuft > .5){ vG = mix(vec3(.17,.20,.055), vec3(.33,.27,.085), fract(aO.w*7.)); }
        float pn = texture2D(uNoise, w/41.).r; float d = length(w-c); float s = max(step(.45, gr), tuft)*smoothstep(${(this.S / 2).toFixed(1)}, ${(this.S / 2 - 16).toFixed(1)}, d)*(.4+.75*aO.w)*mix(.18+1.15*smoothstep(.42,.72,pn), .95, tuft); float y = position.y; vT = y;
        float ca = cos(aO.z), sa = sin(aO.z); vec3 p = vec3(position.x*ca*(1.+d*.035), y*s*.46, position.x*sa*(1.+d*.035)); float gust = texture2D(uNoise, w/60. + uTime*vec2(.035,.02)).r; float bend = (gust-.35)*.55*y*y*s; p.x += bend + sa*.12*y*y*s; p.z += bend*.6 + ca*.12*y*y*s;
        vec2 fd = w - uFoot.xz; float fl = length(fd); p.xz += normalize(fd+.001)*smoothstep(1.1,.2,fl)*y*.45*s; p.y *= 1.-.6*smoothstep(1.,.2,fl); if(s<.02) p = vec3(0.,-3.,0.); transformed = vec3(w.x, hh.x-.03, w.y) + p; }`,
      pre: 'varying vec3 vG; varying float vT;', colorFrag: 'vec4 ga = texture2D(uPaint, vWP.xz*.085); diffuseColor.rgb = painted(vG, ga, vec4(.5), 1.)*mix(vec3(.86,.88,.92), vec3(1.2,1.16,1.), vT*vT);',
    });
    mat.userData.foot = foot.value; this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; this.mesh.castShadow = false;
  }
}
export { INK_PARS };
