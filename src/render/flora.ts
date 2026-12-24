import * as THREE from 'three';
import { RNG, TAU, clamp, fbm, smooth } from '../core/math';
import { Geo } from '../models/geo';
import { part } from '../models/parts';
import { HALF, LAKES, SITES, HARP, FOLD, RING } from '../world/layout';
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
    { const P = g.attributes.position as THREE.BufferAttribute, N = g.attributes.normal as THREE.BufferAttribute, L = this.leafy; let x = 0, y = 0, z = 0, k = 0, y0 = 1e9; for (let i = 0; i < P.count; i++) if (L[i]) { x += P.getX(i); y += P.getY(i); z += P.getZ(i); y0 = Math.min(y0, P.getY(i)); k++; } if (k) { x /= k; z /= k; y = y0 + (y / k - y0) * 0.75; for (let i = 0; i < P.count; i++) if (L[i]) { const a = P.getX(i) - x, b = (P.getY(i) - y) * 1.25, c = P.getZ(i) - z, q = Math.hypot(a, b, c) || 1, w = 0.8, nx = N.getX(i) * (1 - w) + (a / q) * w, ny = N.getY(i) * (1 - w) + (b / q) * w, nz = N.getZ(i) * (1 - w) + (c / q) * w, l = Math.hypot(nx, ny, nz) || 1; N.setXYZ(i, nx / l, ny / l, nz / l); } } } g.setAttribute('aCard', new THREE.Float32BufferAttribute(this.card, 4)); g.setAttribute('aLeaf', new THREE.Float32BufferAttribute(this.leafy, 1)); return g; }
}
/** A tree: its wood is modelled in Blender (tools/blender/props/m_nature.py), its crown a few flat-bottomed masses that sit on the tips of the limbs, with air between them. [x, y, z, radius, colour, cards near, cards far] */
const grown = (wood: string, sy: number, tile: number, size: number, C: number[][]) => ({ hi: () => G(g => { g.part(wood); for (const [x, y, z, r, c, n] of C) g.crown(x, y, z, r, sy, c, tile, n, size); }), lo: () => G(g => { g.part(wood + 'Lo'); for (const [x, y, z, r, c, , n] of C) if (n) g.crown(x, y, z, r * 1.06, sy, c, tile, n, size * 1.22); }) });
const G = (f: (g: Tree) => void, seed = 3) => { const g = new Tree(); g.rng = new RNG(seed); f(g); return g.build(); };
/** A fan of broad blades, each a bent triangle seen from both sides. */
const blades = (g: Tree, n: number, x: number, z: number, h: number, c: number[], seed = 0) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + seed, q = 0.03 + (i % 4) * 0.035, H = h * (0.6 + ((i * 7 + 3) % 5) * 0.12), o = 0.16 + ((i * 3) % 4) * 0.07, S = Math.sin(a), C2 = Math.cos(a), P = (r: number, y: number, w: number): [number, number, number] => [x + S * r + C2 * w, y, z + C2 * r - S * w], col = c[i % c.length], A = P(q, -0.05, -0.05), B = P(q, -0.05, 0.05), D = P(q + o * H * 0.8, H * 0.55, 0.062), E = P(q + o * H * 0.8, H * 0.55, -0.062), T = P(q + o * H * 2.2, H, 0); g.quad(A, B, D, E, col); g.quad(B, A, E, D, col); g.tri(E, D, T, col); g.tri(D, E, T, col); } };
const MODELS: Record<string, { hi: () => THREE.BufferGeometry; lo: () => THREE.BufferGeometry; r?: number; h?: number }> = {
  mangrove: { r: 0.45, h: 4, ...grown('mangrove', 0.5, 0, 0.6, [[0, 5.25, 0, 1.75, 0x5a7a58, 12, 3], [1.85, 4.25, 0.75, 1.3, 0x668a5c, 10, 2], [-1.9, 4.3, -0.35, 1.35, 0x4d6c54, 10, 2], [0.2, 4.3, -1.85, 1.2, 0x5a7a58, 9, 2], [-0.55, 4.35, 1.8, 1.2, 0x6d8c5a, 9, 2]]) },
  pine: { r: 0.4, h: 7, ...grown('pine', 0.3, 1, 0.78, [[2.05, 3.55, 0.45, 1.45, 0x4c6d58, 11, 3], [-2.15, 4.6, 0.65, 1.6, 0x4c6d58, 11, 3], [0.55, 5.35, -1.95, 1.35, 0x527360, 10, 2], [1.8, 6.2, 0.85, 1.35, 0x5f7f5c, 10, 3], [-0.95, 6.95, -0.45, 1.25, 0x66855e, 10, 2], [0.35, 7.95, 0, 1.2, 0x6c8a60, 10, 3]]) },
  broad: { r: 0.42, h: 5, ...grown('broad', 0.56, 0, 0.6, [[0.35, 6.25, 0.1, 2.0, 0x728f58, 15, 4], [2.5, 4.45, 0.95, 1.55, 0x647f51, 12, 3], [-2.55, 4.85, -0.5, 1.65, 0x678350, 12, 3], [0.55, 4.2, 2.45, 1.4, 0x6e8a54, 11, 3], [-0.45, 4.9, -2.4, 1.45, 0x607b50, 11, 3], [-1.35, 5.6, 1.15, 1.15, 0x6c8954, 8, 0], [1.75, 5.5, -1.1, 1.15, 0x6c8954, 8, 0]]) },
  blossom: { r: 0.36, h: 4, ...grown('blossom', 0.56, 2, 0.6, [[0.6, 4.95, 0.1, 1.45, 0xdc9f9c, 12, 3], [-1.95, 4.05, 0.9, 1.3, 0xe3b1a6, 11, 3], [1.0, 3.95, -1.85, 1.25, 0xd09092, 11, 3], [2.4, 3.8, 1.1, 1.1, 0xe8bfb0, 10, 2], [-0.6, 5.0, 0.5, 1.0, 0xeccbbb, 9, 0]]) },
  bamboo: { r: 0.5, h: 5, hi: () => G(g => { for (let i = 0; i < 9; i++) { const a = i * 2.4, q = 0.25 + (i % 4) * 0.22, x = Math.cos(a) * q, z = Math.sin(a) * q, h = 6 + (i % 5) * 0.9, lx = Math.cos(a) * h * 0.16, lz = Math.sin(a) * h * 0.16; g.tube([[x, -0.3, z], [x + lx * 0.3, h * 0.5, z + lz * 0.3], [x + lx, h, z + lz]], 0.075, 0.03, 5, i % 2 ? 0x93a565 : 0x7f9458); for (let k = 0; k < 4; k++) { const t = 0.46 + k * 0.16, d: P3 = [Math.cos(a + k), 0.3, Math.sin(a + k)]; g.leafCard(x + lx * t * t + d[0] * 0.45, h * t - 0.1, z + lz * t * t + d[2] * 0.45, d, 0.95, 3, k > 1 ? 0x8ba05c : 0x6e8a54, 0.75 + t * 0.25); } } }), lo: () => G(g => { for (let i = 0; i < 3; i++) g.cyl(0.12, 0.05, 6.5, 3, 0x7f9458, Math.cos(i * 2) * 0.4, 0, Math.sin(i * 2) * 0.4, false); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = 0.75 - i * 0.06; g.leafCard(Math.cos(a) * q, 3.1 + i * 0.4, Math.sin(a) * q, [Math.cos(a), 0.3, Math.sin(a)], 1.5 - i * 0.05, 3, 0x7d9658); } }) },
  tuft: { hi: () => G(g => { blades(g, 9, 0, 0, 0.78, [0x7f9244, 0x9aa24c, 0x6b8038]); blades(g, 6, 0.5, 0.24, 0.5, [0x9aa24c, 0x7f9244], 1); for (const [x, z, r] of [[-0.46, 0.2, 0.19], [-0.24, 0.44, 0.11], [0.24, -0.42, 0.14], [0.8, -0.12, 0.09]]) g.blob(r, x < 0 ? 0xb3a28c : 0xa39380, x, r * 0.3, z, 0.62, 0.2, 0, 0.35, true); }), lo: () => G(g => { blades(g, 6, 0, 0, 0.78, [0x7f9244, 0x9aa24c]); g.blob(0.19, 0xb3a28c, -0.46, 0.05, 0.2, 0.62, 0, 0, 0.35, true); }) },
  flower: { hi: () => G(g => { blades(g, 8, 0, 0, 0.46, [0x7f9a48, 0x95a850, 0x6d8a40]); for (let i = 0; i < 9; i++) { const a = i * 2.4 + 0.5, r = 0.14 + (i % 3) * 0.24, h = 0.42 + (i % 4) * 0.09, x = Math.sin(a) * r, z = Math.cos(a) * r; g.beam([x * 0.6, 0, z * 0.6], [x, h, z], 0.014, 0x6d8a40); g.blob(0.066, [0xf2f2e4, 0xf0d060, 0xf2f2e4, 0xe58a6a][i % 4], x, h, z, 0.55, 0.1, 0, 0.2); } }), lo: () => G(g => { blades(g, 5, 0, 0, 0.44, [0x7f9a48]); for (let i = 0; i < 5; i++) g.blob(0.075, i % 2 ? 0xf0d060 : 0xf2f2e4, Math.sin(i * 2.1) * 0.4, 0.47, Math.cos(i * 2.1) * 0.4, 0.55, 0, 0, 0.2); }) },
  drift: { hi: () => G(g => { g.tube([[-0.95, 0.08, 0], [-0.3, 0.13, 0.1], [0.4, 0.1, -0.04], [1.0, 0.2, 0.12]], 0.105, 0.045, 7, 0xb39c84, 0.7); g.tube([[-0.2, 0.12, 0.08], [0.02, 0.3, 0.32], [0.05, 0.46, 0.5]], 0.05, 0.016, 5, 0xa48e78, 0.7); for (const [x, z, c] of [[0.5, 0.5, 0xf3e6d2], [-0.6, 0.42, 0xe8b7a0], [0.2, -0.45, 0xf3e6d2]]) g.blob(0.075, c, x, 0.02, z, 0.5, 0.1, 0, 0.3); blades(g, 6, -0.9, -0.3, 0.5, [0xb0a65c, 0x959a4c]); }), lo: () => G(g => { g.tube([[-0.95, 0.08, 0], [0.2, 0.12, 0.05], [1.0, 0.2, 0.12]], 0.1, 0.05, 4, 0xb39c84, 0.7); }) },
  reed: { hi: () => G(g => { for (let i = 0; i < 16; i++) { const a = i * 2.4, q = 0.1 + (i % 5) * 0.12, h = 1.1 + (i % 4) * 0.35; g.push(Math.cos(a) * q, -0.2, Math.sin(a) * q, a, 0, 0.1 * ((i % 3) - 1)); for (const s of [1, -1]) s > 0 ? g.tri([-0.045, 0, 0], [0.045, 0, 0], [0.1, h, 0.15], 0xaaa76c) : g.tri([0.045, 0, 0], [-0.045, 0, 0], [0.1, h, 0.15], 0x92965e); if (i % 3 === 0) { g.tube([[0, 0, 0], [0.03, h * 0.5, 0.04], [0.09, h + 0.02, 0.14]], 0.018, 0.013, 4, 0x8a8a54); g.cyl(0.032, 0.026, 0.22, 6, 0x8a7a4c, 0.09, h - 0.08, 0.14) /* near the colour of the stems: from afar those are too thin to draw, and dark heads would hang in the air */; } g.pop(); } }), lo: () => G(g => { g.cyl(0.4, 0.1, 1.2, 4, 0x9c9d66, 0, 0, 0, false); }) },
  bush: { hi: () => G(g => { for (const [x, y, z, r, c] of [[0, 0.5, 0, 0.85, 0x64824f], [0.75, 0.35, 0.2, 0.6, 0x768f57], [-0.65, 0.35, -0.3, 0.65, 0x58764c]]) g.crown(x, y, z, r, 0.8, c, 0, 8, 0.7); }), lo: () => G(g => { g.crown(0, 0.45, 0, 0.95, 0.7, 0x64824f, 0, 4, 0.85); }) },
  rock: { r: 1.1, h: 1.2, hi: () => G(g => { g.part('rockA'); }), lo: () => G(g => { g.blob(1.2, 0xa99583, 0, 0.25, 0, 0.75, 0.2, 0, 0.35, true); }) },
  crag: { r: 1.1, h: 1.4, hi: () => G(g => { g.part('rockB'); }), lo: () => G(g => { g.blob(1.1, 0xa08d7d, 0, 0.35, 0, 0.95, 0.2, 0, 0.35, true); }) },
  palm: { r: 0.3, h: 6, hi: () => G(g => { g.tube([[0, -0.4, 0], [0.35, 1.4, 0], [0.8, 3.2, 0], [1.4, 5, 0], [2, 6.4, 0]], 0.26, 0.14, 7, 0x947a60, 0.85); for (let i = 1; i < 9; i++) { const t = i / 9; g.cyl(0.25 - t * 0.09, 0.27 - t * 0.09, 0.07, 7, 0x7c6450, 2 * t ** 1.25, 6.2 * t, 0); } for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU; g.push(2, 6.4, 0, a, (i % 2) * 0.22); const pts: P3[] = [[0, 0, 0], [0, 0.6, 1], [0, 0.35, 2.1], [0, -0.7, 3.1]]; for (let k = 0; k < 3; k++) for (let f = 0; f < 5; f++) { const u = f / 5, v = u + 0.16, A = pts[k], B = pts[k + 1], y = A[1] + (B[1] - A[1]) * u, z = A[2] + (B[2] - A[2]) * u, y2 = A[1] + (B[1] - A[1]) * v, z2 = A[2] + (B[2] - A[2]) * v, w = 0.62 * Math.sin(((k + u) / 3) * 2.75 + 0.36); for (const s of [1, -1]) for (const q of [1, -1]) { const c = s * q > 0 ? 0x7d9a5c : 0x5f7f50; q > 0 === s > 0 ? g.tri([0, y, z], [s * w, y - 0.26, z2 + 0.3], [0, y2, z2], c) : g.tri([0, y, z], [0, y2, z2], [s * w, y - 0.26, z2 + 0.3], c); } } g.pop(); } for (let i = 0; i < 4; i++) g.blob(0.2, 0x8f6a4a, 2 + Math.cos(i * 1.6) * 0.25, 6.15, Math.sin(i * 1.6) * 0.25, 1, 0, 1); }), lo: () => G(g => { g.beam([0, 0, 0], [2, 6.4, 0], 0.3, 0x947a60); for (let i = 0; i < 6; i++) { const a = i * 1.05; g.leafCard(2 + Math.cos(a) * 1.2, 6.2, Math.sin(a) * 1.2, [Math.cos(a), 0.6, Math.sin(a)], 1.3, 3, 0x6f8d57); } }) },
};
/** How far out from an upright line through (x, z) the skin of a part lies, at a height and towards an angle. */
function skin(name: string) { const q = part(name), P = q.p, I = q.i; return (x: number, z: number, y: number, a: number) => { const c = Math.cos(a), s = Math.sin(a); let far = 0; for (let i = 0; i < I.length; i += 3) { const [A, B, C] = [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3], u = (o: number) => -(P[o] - x) * s + (P[o + 2] - z) * c, v = (o: number) => P[o + 1] - y, w = (o: number) => (P[o] - x) * c + (P[o + 2] - z) * s, [ua, va, ub, vb, uc, vc] = [u(A), v(A), u(B), v(B), u(C), v(C)], d = (ub - ua) * (vc - va) - (uc - ua) * (vb - va); if (Math.abs(d) < 1e-9) continue; const e = ((ub) * (vc) - (uc) * (vb)) / d, f = ((uc) * (va) - (ua) * (vc)) / d, g = 1 - e - f; if (e < 0 || f < 0 || g < 0) continue; far = Math.max(far, e * w(A) + f * w(B) + g * w(C)); } return far || 2; }; }
export function giantTree(seed: number, canopy: number[], s = 1) {
  return G(g => { g.push(0, 0, 0, 0, 0, 0, s); g.part('banyan'); // a rope of name tags; the marks families have cut
    const on = skin('banyan'), rope = (a: number): P3 => { const y = 3.3 - Math.abs(Math.sin(a * 3)) * 0.22, r = on(0.4, 0, y, a) + 0.05; return [0.4 + Math.cos(a) * r, y, Math.sin(a) * r]; };
    for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU, b = ((i + 1) / 28) * TAU, y = (q: number) => 3.3 - Math.abs(Math.sin(q * 3)) * 0.22, A = rope(a), B = rope(b); g.beam(A, B, 0.12, 0xd9c8a0); if (i % 2) { const m = (a + b) / 2, n = Math.max(on(0.4, 0, 3.1, m), on(0.4, 0, 2.7, m)) + 0.09, h = 0.55 + (i % 3) * 0.12, col = [0xf2e6cc, 0xcf5f45, 0xf2e6cc, 0xd79a3e][(i >> 1) % 4], tx = -Math.sin(m) * 0.11, tz = Math.cos(m) * 0.11, X = 0.4 + Math.cos(m) * n, Z = Math.sin(m) * n, Y = y(m); g.quad([X - tx, Y - h, Z - tz], [X - tx, Y, Z - tz], [X + tx, Y, Z + tz], [X + tx, Y - h, Z + tz], col); g.quad([X + tx, Y - h, Z + tz], [X + tx, Y, Z + tz], [X - tx, Y, Z - tz], [X - tx, Y - h, Z - tz], col); } }
    for (let i = 0; i < 20; i++) { const a = i * 1.9 + 0.3, y = 1.5 + (i % 5) * 0.27, r = on(0.3, 0, y, a) - 0.005, X = 0.3 + Math.cos(a) * r, Z = Math.sin(a) * r, tx = -Math.sin(a), tz = Math.cos(a); for (const [u0, v0, u1, v1] of [[[-0.12, 0, 0.12, 0.05], [0, -0.14, 0.02, 0.16]], [[-0.1, -0.1, 0.1, 0.12], [-0.1, 0.1, 0.1, 0.1]], [[-0.1, 0.12, 0, -0.12], [0, -0.12, 0.1, 0.12]]][i % 3] as number[][]) g.beam([X + tx * u0, y + v0, Z + tz * u0], [X + tx * u1, y + v1, Z + tz * u1], 0.05, 0xc7a98a); } for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.4, h = 8 + (i % 4) * 1.6, L = 6 + (i % 3) * 1.6, e: P3 = [Math.cos(a) * L, h + 2, Math.sin(a) * L]; g.push(0, 0, 0); g.crown(e[0], h + 3, e[2], 3.9 + (i % 3) * 0.5, 0.52, canopy[i % canopy.length], 0, 26, 0.5); g.crown(Math.cos(a + 0.3) * L * 0.62, h + 4.4, Math.sin(a + 0.3) * L * 0.62, 3, 0.5, canopy[(i + 1) % canopy.length], 0, 16, 0.55); g.pop(); if (i % 2) for (let k = 0; k < 3; k++) g.tube([[Math.cos(a) * (L - k), h + 1.6, Math.sin(a) * (L - k)], [Math.cos(a) * (L - k) + 0.2, h - 3.5 + k, Math.sin(a) * (L - k)]], 0.06, 0.04, 4, 0x96806c); } for (const [x, y, z, r] of [[0, 16.5, 0, 5], [2.6, 14.6, 2.4, 3.8], [-2.8, 14.8, -1.6, 4]]) g.crown(x, y, z, r, 0.6, canopy[Math.abs(Math.round(x)) % canopy.length], 0, 28, 0.48); g.pop(); }, seed);
}
interface Cell { x: number; z: number; mesh: THREE.InstancedMesh; hi: THREE.BufferGeometry; lo: THREE.BufferGeometry; near: number }

export class Flora {
  group = new THREE.Group(); private cells: Cell[] = []; count = 0;
  constructor(private t: Terrain, ph: Physics) {
    const R = new RNG(2024), lists: Record<string, Map<string, THREE.Matrix4[]>> = {}; const CS = 160, m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const put = (type: string, x: number, z: number, s: number, sink = 0) => { if (type === 'rock' && Math.abs(Math.sin(x * 7.7 + z * 3.1) * 977) % 1 < 0.42) type = 'crag'; const y = t.height(x, z) - sink; e.set((R.next() - 0.5) * 0.1, R.next() * TAU, (R.next() - 0.5) * 0.1); m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e), new THREE.Vector3(s, s * R.range(0.8, 1.28), s)); const k = `${Math.floor(x / CS)},${Math.floor(z / CS)}`; const M = (lists[type] ??= new Map()); let a = M.get(k); if (!a) M.set(k, a = []); a.push(m.clone()); this.count++; const D = MODELS[type]; if (D.r) ph.add({ x, z, y0: y - 1, y1: y + D.h! * s, hw: D.r * s, hd: D.r * s, s: 0, c: 1, r: D.r * s, climb: type === 'rock' || type === 'crag', tag: 'tree' }); };
    const nearSite = (x: number, z: number, pad: number) => SITES.some(s => Math.hypot(x - s.x, z - s.z) < s.r + pad);
    const blocked = (x: number, z: number) => ph.near(x, z).some(c => c.tag !== 'tree' && Math.hypot(c.x - x, c.z - z) < Math.max(c.hw, c.hd) + 2.6) || ph.near(x, z).some(c => c.tag === 'tree' && Math.hypot(c.x - x, c.z - z) < 1.8);
    const step = 7.2, belt: number[][] = [];
    for (let gz = -HALF + 8; gz < HALF - 8; gz += step) for (let gx = -HALF + 8; gx < HALF - 8; gx += step) {
      const x = gx + R.range(0, step), z = gz + R.range(0, step), h = t.height(x, z), ny = t.normal(x, z)[1], path = t.sample(t.path, x, z), field = t.sample(t.field, x, z), wood = t.sample(t.wood, x, z), sand = t.sample(t.sand, x, z), fr = t.fresh(x, z), r = R.next();
      if (path > 0.15 || field > 0.2 || fr > h - 0.2 || Math.hypot(x - HARP.x, z - HARP.z) < HARP.r0 + 2 || Math.hypot(x + 50, z - 356) < 34) continue; // the ship's berth is kept clear, so she is always in view
      const mang = smooth(0.0, 0.28, fbm(x * 0.012 + 70, z * 0.012, 3) + 0.06);
      if (h > -0.75 && h < 0.75 && z > 80) { if (r < (mang > 0.3 && fbm(x * 0.026 + 3, z * 0.026 + 8, 2) > 0.09 ? 0.92 : mang * 0.01) && !blocked(x, z) && !nearSite(x, z, 3)) put('mangrove', x, z, 0.62 + 0.98 * R.next() ** 1.3, 0.2); else if (r > 0.75 && h > -0.3) put('reed', x, z, R.range(0.9, 1.5)); continue; }
      if (h < 0.9) continue;
      if (nearSite(x, z, -4)) { if (path > 0.08) continue; if (r < (fbm(x * 0.05 + 2, z * 0.05, 2) > 0.05 ? 0.4 : 0.06) && !blocked(x, z)) put('bush', x, z, R.range(0.6, 1.1)); else if (r > 0.94 && !blocked(x, z) && !ph.near(x, z).some(c => Math.hypot(c.x - x, c.z - z) < 5)) put(z > 170 && r < 0.965 ? (ph.near(x, z).some(c => Math.hypot(c.x - x, c.z - z) < 9) ? 'bush' /* its fronds would come through a roof */ : 'palm') : h > 26 ? 'pine' : 'broad', x, z, R.range(0.65, 0.95), 0.1); continue; }
      if (ny > 0.8 && !nearSite(x, z, 0)) { let foot = 0; for (let a = 0; a < 6; a++) foot = Math.max(foot, t.height(x + Math.cos(a * 1.047) * 7, z + Math.sin(a * 1.047) * 7) - h); if (foot > 5.5 && Math.abs(Math.sin(x * 12.9 + z * 78.2) * 43758.5) % 1 < 0.62 && !blocked(x, z)) { put('rock', x, z, 0.4 + 1.7 * (Math.abs(Math.sin(x * 3.7 + z) * 971.3) % 1) ** 2, 0.15); continue; } }
      if (ny < 0.72) { if (r < 0.08 && ny > 0.62 && h > 24) put('pine', x, z, R.range(0.6, 0.95), 0.4); continue; }
      const inFold = Math.hypot(x - FOLD.x, z - FOLD.z) < 62;
      if (inFold) { if (r < 0.1 && !blocked(x, z)) put('blossom', x, z, R.range(0.9, 1.3)); else if (r > 0.95) put('bush', x, z, 1); continue; }
      const clump = fbm(x * 0.024 + 9, z * 0.024 - 4, 2);
      if (r < (clump > 0.13 ? 0.62 : clump > 0.08 ? 0.05 : 0.0025) + wood * (Math.hypot(x - LAKES[0].x, z - LAKES[0].z) < 170 || clump > 0 ? 0.8 : clump > -0.05 ? 0.4 : 0.035)) { if (blocked(x, z)) continue; const k = R.next(), lake = Math.hypot(x - LAKES[0].x, z - LAKES[0].z) < 170; const ty = lake ? (k < 0.55 ? 'broad' : k < 0.86 ? 'bamboo' : 'blossom') : h > 26 ? (k < 0.74 ? 'pine' : 'broad') : z > 170 ? (k < 0.34 ? 'palm' : 'broad') : k < 0.4 ? 'broad' : k < 0.7 ? 'bamboo' : k < 0.9 ? 'pine' : 'blossom'; const ts = (0.6 + 1.25 * R.next() ** 1.7) * (lake ? 1.25 : 1); put(ty, x, z, ts, 0.15); if (lake || clump > 0.02) belt.push([x, z, ts]); }
      else if (r > 0.955) put('rock', x, z, R.range(0.5, 1.7)); else if (r > (clump > 0.05 ? 0.76 : 0.9)) put('bush', x, z, R.range(0.7, 1.4)); else if (sand > 0.5 && r > 0.8) put('reed', x, z, R.range(0.8, 1.2));
    }
    // a belt of trees stands in its own undergrowth: low dark bushes close the gaps between the trunks
    { const Q3 = new RNG(515); for (const [x, z, s] of belt) for (let i = 0; i < 2; i++) { const a = Q3.next() * TAU, d = Q3.range(1.6, 3.4), k = Q3.range(1.1, 1.8), bx = x + Math.cos(a) * d, bz = z + Math.sin(a) * d; if (Q3.next() < 0.62 && t.sample(t.path, bx, bz) < 0.1 && t.height(bx, bz) > Math.max(0.9, t.fresh(bx, bz) + 0.2) && !nearSite(bx, bz, 2) && !ph.near(bx, bz).some(c => c.tag !== 'tree' && Math.hypot(c.x - bx, c.z - bz) < Math.max(c.hw, c.hd) + 2.6)) put('bush', bx, bz, k * clamp(s, 0.7, 1.3), 0.25); } }
    // shade trees in the town, set by hand between the houses and clear of the lanes
    for (const [x, z, s, k] of [[-152, 335, 0.8, 0], [-108.5, 329.5, 0.8, 0], [-139, 344, 0.72, 0], [-151, 312, 0.78, 1], [-112, 340, 0.7, 1], [-101, 336, 0.75, 0], [-124, 288, 0.8, 0], [-166, 326, 0.7, 0], [-110, 302, 0.7, 1], [-151, 283, 0.95, 0], [-138, 277, 0.9, 0], [-108, 272, 0.95, 0], [-176, 316, 0.85, 0], [-120, 366, 0.85, 0], [-141, 364, 0.8, 0], [-82, 308, 0.8, 0]]) if (!blocked(x, z) && t.sample(t.path, x, z) < 0.4) put(k ? 'blossom' : 'broad', x, z, s, 0.1);
    // crowns behind the wall of the bout ring, so the stage has a painted top to it
    for (const [x, z, s] of [[-507, 285, 1.25], [-513, 280, 1.4], [-526, 283, 1.35], [-530, 294, 1.1], [-534, 302, 1.2], [-500, 287, 1.3], [-538, 293, 1.4]]) if (!blocked(x, z) && t.sample(t.path, x, z) < 0.4) { put('broad', x, z, s, 0.7); for (const [u, v] of [[1.3, 1.1], [-1.2, 1.4], [0.1, 2.0]]) put('bush', x + u, z + v, 1.7 + (u + v) * 0.12); }
    // small things close to the ground: tufts and pebbles where grass gives out, flowers in the meadows, driftwood along the shore
    { const Q2 = new RNG(77), st = 3.9; for (let gz = -HALF + 8; gz < HALF - 8; gz += st) for (let gx = -HALF + 8; gx < HALF - 8; gx += st) { const x = gx + Q2.range(0, st), z = gz + Q2.range(0, st), r = Q2.next(), s = Q2.range(0.75, 1.35); if (r > 0.75) continue; const h = t.height(x, z), path = t.sample(t.path, x, z); if (h < 0.85 || path > 0.42 || t.sample(t.field, x, z) > 0.2 || t.fresh(x, z) > h - 0.25 || t.normal(x, z)[1] < 0.8 || Math.hypot(x - HARP.x, z - HARP.z) < HARP.r0 + 2 || ph.near(x, z).some(c => c.tag !== 'tree' && Math.abs(c.x - x) < Math.max(c.hw, c.hd) + 0.7 && Math.abs(c.z - z) < Math.max(c.hw, c.hd) + 0.7)) continue;
      const sand = t.sample(t.sand, x, z), mead = fbm(x * 0.02 - 7, z * 0.02 + 3, 2), knot = fbm(x * 0.075 + 5, z * 0.075 - 2, 2) > 0.04; if (sand > 0.5) { if (z > 80 && h < 3 && r < 0.035) put('drift', x, z, s); else if (r < (knot ? 0.75 : 0.1)) put('tuft', x, z, s * 1.35); } else if (path > 0.05) { if (r < (knot ? 0.6 : 0.2)) put('tuft', x, z, s * 0.9); } else if (mead > 0.03 && h < 60) { if (r < (knot ? 0.55 : 0.12)) put('flower', x, z, s); } else if (r < (knot ? 0.35 : 0.05)) put('tuft', x, z, s); } }
    // every crown leaves a patch of shade, kept as a picture for the country beyond the reach of real shadows
    { const N = 1024, W = HALF * 2, d = new Uint8Array(N * N), P = new THREE.Vector3(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), wide: Record<string, number> = { mangrove: 2.9, pine: 2.6, broad: 3.5, blossom: 2.7, bamboo: 1.7, palm: 2.3, bush: 1.2, rock: 1.1, crag: 1.1 };
      for (const [type, M] of Object.entries(lists)) { const w = wide[type]; if (!w) continue; for (const a of M.values()) for (const k of a) { k.decompose(P, Q, V); const r = (w * V.x) / W * N, cx = (P.x / W + 0.5) * N, cy = (P.z / W + 0.5) * N; for (let j = Math.floor(cy - r - 1); j <= cy + r + 1; j++) for (let i = Math.floor(cx - r - 1); i <= cx + r + 1; i++) { if (i < 0 || j < 0 || i >= N || j >= N) continue; const v = clamp((r - Math.hypot(i + 0.5 - cx, j + 0.5 - cy)) * 0.9 + 0.5) * 255, o = j * N + i; if (v > d[o]) d[o] = v; } } }
      const tx = new THREE.DataTexture(d, N, N, THREE.RedFormat); tx.magFilter = THREE.LinearFilter; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.generateMipmaps = true; tx.needsUpdate = true; U.uShadeMap.value = tx; }
    const mat = floraMat(), shade = floraDepth();
    for (const [type, M] of Object.entries(lists)) { const hi = MODELS[type].hi(), lo = MODELS[type].lo(); for (const [k, a] of M) { const im = new THREE.InstancedMesh(lo, mat, a.length); a.forEach((mm, i) => im.setMatrixAt(i, mm)); im.geometry = hi; im.computeBoundingSphere(); im.boundingSphere!.radius += 4; im.geometry = lo; im.receiveShadow = true; im.customDepthMaterial = shade; const [cx, cz] = k.split(',').map(Number); this.cells.push({ x: (cx + 0.5) * CS, z: (cz + 0.5) * CS, mesh: im, hi, lo, near: type === 'reed' || type === 'bush' || type === 'rock' || type === 'crag' ? 300 : type === 'tuft' || type === 'flower' || type === 'drift' ? 110 : 1e9 }); this.group.add(im); } }
    const add = (g: THREE.BufferGeometry, x: number, z: number, r: number, h: number) => { const me = new THREE.Mesh(g, mat); me.position.set(x, t.height(x, z), z); me.castShadow = me.receiveShadow = true; me.customDepthMaterial = shade; this.group.add(me); ph.add({ x, z, y0: me.position.y - 2, y1: me.position.y + h, hw: r, hd: r, s: 0, c: 1, r, climb: true, tag: 'giant' }); };
    add(giantTree(4, [0x66854f, 0x557550, 0x7b955a], 1), -357, 52, 2.4, 13); // Tern banyan
    add(giantTree(9, [0x4c7566, 0x5d8a72, 0x74a080], 1.55), 446, -52, 3.6, 21); // Old Grandmother
    add(G(g => { g.push(0, 0, 0, 0, 0, 0, 1.7); g.part('leanpine'); for (const [x, y, z, r] of [[2.6, 3.8, 0.8, 1.2], [4.4, 4.3, -0.7, 1.4], [6, 4.8, 0.5, 1.5], [7.6, 5.4, 0, 1.4]]) g.crown(x, y, z, r, 0.36, 0x55765c, 1, 13, 0.75); g.pop(); }), HARP.x - 9.5, HARP.z + 1.5, 0.7, 2.4); // Leaning Pine
  }
  update(x: number, z: number) { for (const c of this.cells) { const d = Math.max(Math.abs(c.x - x), Math.abs(c.z - z)) - 80; const g = d < (c.near === 110 ? -20 : 60) ? c.hi : c.lo; if (c.mesh.geometry !== g) c.mesh.geometry = g; c.mesh.castShadow = d < 60; c.mesh.visible = d < c.near; } }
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
const LEAF_CUT = 'vec4 lt = vec4( 1. ); if( vLeaf > .5 ){ lt = texture2D( uLeaf, vLuv ); vec2 lx = fwidth( vLuv )*1024.; float mip = max( 0., log2( max( lx.x, lx.y ) ) ); if( lt.a*( 1.+mip*( vLeaf > 3.5 ? .08 : .20 ) ) < .5 ) discard; }';
function floraMat() {
  const m = inkMat({
    vertexColors: true, key: 'flora', wind: 0.012, side: THREE.DoubleSide, uniforms: { uLeaf: { value: leafTex() } }, vertPars: `${CARD_PARS} varying vec3 vLn; varying vec3 vTree;`,
    vert: `${CARD_UV} vLn = normal;
      #ifdef USE_INSTANCING
        transformed.y -= smoothstep( 180., 460., distance( cameraPosition, instanceMatrix[3].xyz ) )*2.6; // far ground is drawn with fewer points; keep the trees rooted in it
      #endif
      #ifdef USE_INSTANCING
        vLn = mat3( instanceMatrix )*vLn; vTree = instanceMatrix[3].xyz;
      #endif
      vLn = normalize( mat3( modelMatrix )*vLn );`,
    pre: 'uniform sampler2D uLeaf; varying vec2 vLuv; varying float vLeaf; varying vec3 vLn; varying vec3 vTree;',
    colorFrag: `${LEAF_CUT}
      if( vLeaf > .5 ){ gLeaf = .55; vec3 ln = normalize( vLn ); float wv = texture2D( uPaint, vWP.xz*.11 + vWP.y*.07 ).a;
        // three gouaches: shade, body, sun. The leaf drawing decides where one stops and the next begins
        float lm = dot( ln, uSunDir )*.5 + .5, tn = lt.r + ( lm-.55 )*.62 + ( wv-.5 )*.14 + ln.y*.10; vec3 bc = diffuseColor.rgb; float vr = mix( fract( sin( dot( vTree.xz, vec2( 12.9898, 78.233 ) ) )*43758.5453 ), .5, smoothstep( 70., 260., distance( uCam, vWP ) )*.75 );
        bc = mix( vec3( dot( bc, vec3( .3, .5, .2 ) ) ), bc, .66 )*mix( vec3( .90, .96, 1.04 ), vec3( 1.18, .99, .80 ), vr ); vec3 sh = bc*vec3( .29, .36, .40 ), md = bc*vec3( .51, .58, .54 ), hi = bc*vec3( .73, .75, .60 ) + vec3( .012, .010, .003 );
        diffuseColor.rgb = mix( mix( sh, md, smoothstep( .36, .43, tn ) ), hi, smoothstep( .66, .73, tn ) ); }`,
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
        float pn = texture2D(uNoise, w/41.).r; float d = length(w-c); float s = max(step(.45, gr), tuft)*smoothstep(${(this.S / 2).toFixed(1)}, ${(this.S / 2 - 16).toFixed(1)}, d)*step(11.2, length(w-vec2(${RING.x.toFixed(1)},${RING.z.toFixed(1)}))) /* none between the paving stones of the ring */*(.4+.75*aO.w)*mix(.18+1.15*smoothstep(.42,.72,pn), .95, tuft); float y = position.y; vT = y;
        float ca = cos(aO.z), sa = sin(aO.z); vec3 p = vec3(position.x*ca*(1.+d*.035), y*s*.46, position.x*sa*(1.+d*.035)); float gust = texture2D(uNoise, w/60. + uTime*vec2(.035,.02)).r; float bend = (gust-.35)*.55*y*y*s; p.x += bend + sa*.12*y*y*s; p.z += bend*.6 + ca*.12*y*y*s;
        vec2 fd = w - uFoot.xz; float fl = length(fd); p.xz += normalize(fd+.001)*smoothstep(1.1,.2,fl)*y*.45*s; p.y *= 1.-.6*smoothstep(1.,.2,fl); if(s<.02) p = vec3(0.,-3.,0.); transformed = vec3(w.x, hh.x-.03, w.y) + p; }`,
      pre: 'varying vec3 vG; varying float vT;', colorFrag: 'vec4 ga = texture2D(uPaint, vWP.xz*.085); diffuseColor.rgb = painted(vG, ga, vec4(.5), 1.)*mix(vec3(.86,.88,.92), vec3(1.2,1.16,1.), vT*vT);',
    });
    mat.userData.foot = foot.value; this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; this.mesh.castShadow = false;
  }
}
export { INK_PARS };
/** for tools/props */
export const FLORA = { MODELS, mat: floraMat, depth: floraDepth };
