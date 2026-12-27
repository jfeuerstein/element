// The walls one walks along: the first terrace behind the quays in the stones of the lock walls, and on the bare sides of the houses what thirty years of living there have done to them. Everything lies flat against its wall: nothing here is in the way of feet, so nothing has anything to run into.
import type { Geo } from '../../../models/geo';
import type { Kit } from '../../../models/kit';
import { DARK, ROPE, WOOD } from './hourwater';
import { H, PI, wall } from './lay';
import { FRAMES, headOf, QUAY, RISE, tierAt } from './plan';
import { homesOf } from './town';
type P3 = [number, number, number];
const { sin, cos, hypot, abs } = Math, r = (i: number) => abs(sin(i * 12.9898) * 43758.5453) % 1, IRON = 0x4a4644, STONES = [0x9d978a, 0x8f897d, 0xa9a294, 0x857f74, 0x979082];
/** The first terrace of a basin, from its head to the wall below. `but`: what somebody else has built there, on the left bank. */
export function retain(k: Kit, n: number, but?: [number, number], sides: readonly number[] = [-1, 1]) {
  const b = FRAMES[n - 1].b, q = b.level + QUAY; for (const s of sides) { const x = s * (b.wide / 2 + tierAt(1) - 0.07), z0 = headOf(n, 1, s), L = b.len / 2; for (const [a, c] of but && s < 0 ? [[z0, but[0]], [but[1], L]] : [[z0, L]]) if (c - a > 2) wall(k, s < 0 ? 'e' : 'w', x, a, c, q, q + RISE, -999, { tall: true }); }
}
/** Lime that has come off, and the stones behind it: `w` wide, `h` high, its middle at the origin, on a wall that looks along +z. */
export function bare(g: Geo, w: number, h: number, seed: number, lime = 0xd8d0bd) {
  const n = 15, E = Array.from({ length: n }, (_, i): [number, number] => { const a = (i / n) * 2 * PI, k = 0.8 + 0.3 * r(seed + i * 3.1); return [(cos(a) * w * k) / 2, (sin(a) * h * k) / 2]; }), inside = (y: number): [number, number] => { let a = 9, b = -9; for (let i = 0; i < n; i++) { const [p, q] = [E[i], E[(i + 1) % n]]; if ((p[1] - y) * (q[1] - y) > 0 || p[1] === q[1]) continue; const x = p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0]); a = Math.min(a, x); b = Math.max(b, x); } return [a, b]; };
  for (let i = 0; i < n; i++) { const p = E[i], q = E[(i + 1) % n], o = (e: [number, number], k: number, z: number): P3 => [e[0] * k, e[1] * k, z]; g.tri([0, 0, 0.012], o(p, 1, 0.012), o(q, 1, 0.012), 0x5f594f); /* the broken edge of the lime, as thick as a finger, lit from above and dark from below */ g.quad(o(p, 1.0, 0.014), o(p, 1.05, 0.034), o(q, 1.05, 0.034), o(q, 1.0, 0.014), p[1] + q[1] > 0 ? 0x8a8375 : 0xe4dcca); g.quad(o(p, 1.05, 0.034), o(p, 1.13, 0.004), o(q, 1.13, 0.004), o(q, 1.05, 0.034), lime); }
  const m = Math.max(2, Math.round(h / 0.24)), c = h * 1.1 / m; for (let j = 0; j < m; j++) { const y0 = -h * 0.55 + j * c, [a, b] = inside(y0 + c / 2); if (b - a < 0.18) continue; let x = a + 0.02; for (let i = 0; x < b - 0.08; i++) { const L = Math.min(b - 0.02 - x, 0.26 + 0.24 * r(seed + j * 7 + i)); if (L > 0.07) g.box(L - 0.025, c - 0.03, 0.03, STONES[(i * 3 + j * 2 + (seed | 0)) % 5], x + L / 2, y0 + 0.015, 0.018 + 0.012 * r(seed + i + j * 5), 0.95); x += L; } }
}
/** A plank with pegs, and what hangs on them: a coil of rope, a scoop, a broom of twigs, a flat basket. */
function pegs(g: Geo, seed: number) {
  g.box(2.1, 0.15, 0.045, WOOD, 0, 1.56, 0.03); for (const x of [-0.98, 0.98]) g.cyl(0.018, 0.018, 0.02, 6, IRON, x, 1.63, 0.055); for (let i = 0; i < 5; i++) { const x = -0.8 + i * 0.4; g.beam([x, 1.63, 0.04], [x, 1.69, 0.17], 0.035, 0x8a6c4c);
    const w = (i * 2 + seed) % 5; if (w === 0) for (let q = 0; q < 3; q++) { const P = Array.from({ length: 13 }, (_, a): P3 => { const t = (a / 12) * 2 * PI; return [x + sin(t) * (0.13 + 0.012 * q), 1.47 - cos(t) * (0.2 + 0.015 * q) - 0.01 * q, 0.1 + 0.022 * q]; }); g.tube(P, 0.014, 0.014, 5, q === 1 ? 0xb39a6c : ROPE); }
    else if (w === 1) { g.beam([x, 1.66, 0.12], [x, 1.0, 0.08], 0.028, 0x9a7a54); g.push(x, 0.93, 0.1, 0, 0, 0); g.lathe([[0.02, -0.09], [0.075, -0.07], [0.1, 0], [0.1, 0.06], [0.085, 0.06], [0.08, 0]], 10, 0x8a5f40); g.pop(); }
    else if (w === 2) { g.beam([x, 1.66, 0.12], [x + 0.02, 0.86, 0.08], 0.03, 0xa58560); for (let q = 0; q < 7; q++) g.beam([x + 0.02 + (q - 3) * 0.008, 0.9, 0.08 + 0.01 * (q % 2)], [x + 0.02 + (q - 3) * 0.045, 0.52 + 0.03 * (q % 3), 0.08 + 0.015 * (q % 2)], 0.026, q % 2 ? 0x8f7a4a : 0xa58e58); g.box(0.1, 0.045, 0.07, ROPE, x + 0.02, 0.84, 0.085); }
    else if (w === 3) { g.push(x, 1.42, 0.09, 0, PI / 2 - 0.12, 0); g.lathe([[0, -0.03], [0.17, -0.022], [0.205, 0.02], [0.2, 0.035], [0.16, 0], [0.09, -0.006], [0, -0.008]], 12, [0xa88a52, 0xc9a869, 0x8f6f3e, 0xc9ac72, 0xb8955a, 0xc9ac72]); g.pop(); } }
}
/** Three iron ties that hold the beams of the floor above, and under them a crack that somebody has filled. */
function ties(g: Geo, seed: number) {
  for (const x of [-2.6, 0, 2.6]) { g.beam([x - 0.13, 2.2, 0.03], [x + 0.13, 2.62, 0.03], 0.05, IRON, 0.03); g.beam([x + 0.13, 2.2, 0.035], [x - 0.13, 2.62, 0.035], 0.05, IRON, 0.03); g.cyl(0.035, 0.03, 0.04, 8, 0x5a5450, x, 2.39, 0.04); }
  let x = -1.9 + r(seed), y = 2.3; for (let i = 0; i < 7; i++) { const u = x + 0.12 + 0.24 * r(seed + i * 5), v = y - 0.12 - 0.17 * r(seed + i * 3), w = 0.075 - 0.007 * i; g.quad([x - 0.02, y - w, 0.012], [u, v - w, 0.012], [u, v + w, 0.012], [x, y + w, 0.012], 0xefe8d6); x = u; y = v; }
}
/** A pipe of bamboo from the gutter down to a flat stone, green where it drips. */
function pipe(g: Geo) { for (let i = 0; i < 4; i++) g.cyl(0.052, 0.048, 0.66, 8, [0xa59a5c, 0x978c50, 0xb0a566, 0x9c9154][i], 0, 0.2 + i * 0.66, 0.09); for (let i = 0; i < 5; i++) g.cyl(0.062, 0.062, 0.035, 8, 0x7f7544, 0, 0.18 + i * 0.66, 0.09); for (const y of [0.7, 2.1]) g.box(0.2, 0.05, 0.16, WOOD, 0, y, 0.07); g.box(0.6, 0.05, 0.4, 0x8d8a7b, 0, 0, 0.2); for (const [x, h, w] of [[-0.12, 0.7, 0.16], [0.09, 1.0, 0.13], [0.2, 0.45, 0.12]]) g.quad([x - w, 0.02, 0.011], [x + w, 0.02, 0.011], [x + w * 0.5, h, 0.011], [x - w * 0.5, h * 0.9, 0.011], 0xa9a98c); }
/** How tall the children of the house have been, cut into a board year by year, and what one of them has drawn beside it: the boat of the family, with everybody in it. */
function tall(g: Geo, seed: number) {
  g.box(0.16, 1.25, 0.03, 0xa58560, 0, 0.55, 0.02); for (let i = 0; i < 9; i++) { const y = 0.72 + i * 0.095 + 0.03 * r(seed + i); g.box(0.07 + 0.05 * (i % 2), 0.014, 0.006, DARK, i % 3 ? 0.03 : -0.02, y, 0.037); }
  const L = (P: [number, number][]) => { for (let i = 0; i < P.length - 1; i++) { const [a, b] = P[i], [c, d] = P[i + 1], l = hypot(c - a, d - b) || 1, u = (-(d - b) / l) * 0.013, v = ((c - a) / l) * 0.013; g.quad([a - u, b - v, 0.012], [c - u, d - v, 0.012], [c + u, d + v, 0.012], [a + u, b + v, 0.012], 0x7a6a62); } };
  L([[0.42, 0.86], [0.56, 0.72], [1.24, 0.7], [1.42, 0.9], [0.42, 0.86]]); for (let i = 0; i < 3 + (seed % 2); i++) { const x = 0.62 + i * 0.19, y = 0.95 + 0.05 * (i % 2); L([[x, 0.87], [x, y]]); L(Array.from({ length: 7 }, (_, q): [number, number] => [x + 0.04 * sin((q / 6) * 2 * PI), y + 0.045 - 0.045 * cos((q / 6) * 2 * PI)])); } L([[0.36, 0.62], [0.5, 0.66], [0.64, 0.61], [0.8, 0.66], [0.96, 0.61], [1.12, 0.66], [1.3, 0.61]]);
}
/** What was sold here before: a sign painted on the lime, so old that only its first coat is left. A loaf, a fish or a boot. */
function sign(g: Geo, seed: number, c: number) {
  const O = (n: number, R: number, y: number, z: number, col: number) => { for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, b = ((i + 1) / n) * 2 * PI; g.tri([0, y, z], [cos(a) * R, y + sin(a) * R, z], [cos(b) * R, y + sin(b) * R, z], col); } }, F = (P: [number, number][], col: number) => { for (let i = 1; i < P.length - 1; i++) g.tri([P[0][0], P[0][1], 0.02], [P[i][0], P[i][1], 0.02], [P[i + 1][0], P[i + 1][1], 0.02], col); };
  O(24, 0.66, 1.62, 0.01, c); O(24, 0.57, 1.62, 0.014, 0xddd5c2); if (seed % 3 === 0) F([[-0.36, 1.5], [0.36, 1.5], [0.34, 1.66], [0.2, 1.77], [0, 1.81], [-0.2, 1.77], [-0.34, 1.66]], c); else if (seed % 3 === 1) { F([[-0.38, 1.62], [-0.2, 1.5], [0.05, 1.49], [0.22, 1.6], [0.22, 1.64], [0.05, 1.75], [-0.2, 1.74]], c); F([[0.18, 1.62], [0.4, 1.47], [0.36, 1.62], [0.4, 1.77]], c); } else { F([[-0.16, 1.92], [-0.16, 1.4], [0.06, 1.4], [0.06, 1.92]], c); F([[0.04, 1.4], [0.3, 1.4], [0.3, 1.5], [0.2, 1.57], [0.04, 1.6]], c); }
  bare(g.push(0.5, 1.1, 0), 0.62, 0.42, seed + 3); g.pop();
}
/** The sides of the houses along a quay that one can walk up to: every one its own, some left as they are. */
export function lived(k: Kit, n: number) {
  const g = k.g, hs = homesOf(n), q = FRAMES[n - 1].b.level + QUAY; k.at(0, 0, 0, 0); hs.forEach((h, i) => { if (abs(h.y - q) > 0.3) return; const c = cos(h.ry), s_ = sin(h.ry); for (const s of [-1, 1] as const) { if (hs.some(o => { if (o === h || abs(o.y - h.y) > 1) return false; const dx = o.x - h.x, dz = o.z - h.z, x = (dx * c - dz * s_) * s, z = dx * s_ + dz * c; return x > 0 && x < 6.9 && abs(z) < 5; })) continue;
    const w = (i * 5 + (s > 0 ? 2 : 0) + n) % 7, at = (x: number, f: () => void) => { g.push(0, 0, 0, 0); g.push(x, 0, 0); f(); g.pop(); g.pop(); }, S = i * 3 + s + n; g.push(h.x, h.y, h.z, h.ry); g.push(s * 3.005, 0, 0, s * H); /* the street is on one side of it: +x towards the water on the right face, away on the left */ const front = -s;
      if (w === 0 || w === 5) at(front * 2.2, () => { g.push(0, 1.5, 0); bare(g, 1.7, 1.15, S); g.pop(); }); if (w === 1) at(front * 1.7, () => pegs(g, i % 5)); if (w === 2 || w === 5) at(0, () => ties(g, S)); if (w === 3) { at(front * 3.7, () => pipe(g)); at(front * -0.6, () => { g.push(0, 0.95, 0); bare(g, 1.3, 0.7, S); g.pop(); }); } if (w === 4) at(front * 2.4, () => tall(g, i)); if (w === 6) at(front * 1.9, () => sign(g, i, [0xa9b5ad, 0xbf9f8c, 0xb5a888][i % 3]));
    g.pop(); g.pop(); } });
}
/** The side of the bell house towards the lock, its middle at the origin: the stones of its foot, lime gone in two places, iron ties for the frame in which the bell hangs, and on pegs what one needs to grease it. */
export function housed(g: Geo) { for (const [x, y, w, h, n] of [[-3.6, 2.2, 2.3, 1.3, 4], [4.9, 3.6, 1.5, 0.9, 9]]) { g.push(x, y, 0); bare(g, w, h, n); g.pop(); } g.push(0, 1.7, 0, 0, 0, 0, 1.25); ties(g, 5); g.pop(); g.push(2.2, 0.35, 0); pegs(g, 2); g.pop(); }
