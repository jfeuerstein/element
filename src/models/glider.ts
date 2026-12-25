import * as THREE from 'three';
import { Geo } from './geo';
import { inkMat } from '../render/ink';
import { GLIDER, GRIP } from './people';
type V3 = [number, number, number]; type P2 = [number, number, number];
/** Paper lets the sky through: seen from below it glows with its own colour instead of going black; the bamboo does not. */
const SHEET = inkMat({ vertexColors: true, key: 'sheet', force: 1, normalFrag: 'if( normal.y < .3 && inverseTransformDirection( normal, viewMatrix ).y < 0. ) diffuseColor.rgb = mix( diffuseColor.rgb, pow( diffuseColor.rgb, vec3( .78 ) )*4.3, smoothstep( .13, .2, diffuseColor.r ) );' });
const PAPER = 0xefe0bd, LAND = 0xe3cf9f, HILL = 0xd3b784, SEA = 0x7fb3b4, INK = 0x54506a, TAPE = 0x2f4166, WOOD = 0x5a4334;
/** Eight panels across, one fold along the middle. */
const N = 8, MID = 0.44;
/** The sheet in space: u from tip to tip (-1 to 1), v from the front edge (0) to the back (1); +u is the left hand of whoever holds it. Between two folds everything is straight. */
function at(u: number, v: number): V3 {
  const f = (Math.min(1, Math.max(-1, u)) + 1) * N / 2, i = Math.min(N - 1, Math.floor(f)), k = f - i, end = (j: number): V3 => { const q = (j / N) * 2 - 1, a = Math.abs(q), up = j % 2 ? 1 : -1, ch = 1 - 0.3 * a * a; return [q * 2.45, 0.2 - 0.5 * a * a + up * 0.12 - (v < MID ? (MID - v) * 0.34 : (v - MID) * 0.3) * ch, 0.84 - 1.8 * v * ch - 0.42 * a ** 1.7 + up * 0.045]; }, a = end(i), b = end(i + 1);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
}
/** Cuts a triangle where its height crosses a level and hands over both parts. */
function cut(t: P2[], lv: number, hi: P2[][], lo: P2[][], line?: P2[][]) {
  const A: P2[] = [], B: P2[] = [], L: P2[] = []; for (let i = 0; i < 3; i++) { const p = t[i], q = t[(i + 1) % 3], a = p[2] >= lv, b = q[2] >= lv; (a ? A : B).push(p); if (a !== b) { const k = (lv - p[2]) / (q[2] - p[2]), m: P2 = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, lv]; A.push(m); B.push(m); L.push(m); } }
  for (const [P, out] of [[A, hi], [B, lo]] as const) for (let i = 2; i < P.length; i++) out.push([P[0], P[i - 1], P[i]]); if (line && L.length === 2) line.push(L);
}
/**
 * The glider Wick made: a survey map of the delta, folded and backed with linen, stretched over a bamboo frame. Coast, rivers and contour lines are those of the
 * land below (h gives its height), north to the front. Opens above the shoulders of whoever holds it.
 */
export function gliderMesh(h: (x: number, z: number) => number) {
  const o = new THREE.Group(), g = new Geo(), H = (u: number, v: number) => { const x = -u * 600, z = -30 + v * 500; let s = 0; for (const a of [-7, 7]) for (const b of [-7, 7]) s += h(x + a, z + b); return s / 4; };
  const both = (a: P2, b: P2, c: P2, col: number, lift = 0) => { const p = at(a[0], a[1]), q = at(b[0], b[1]), r = at(c[0], c[1]), up = (w: V3, d: number): V3 => [w[0], w[1] + d, w[2]]; const n = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]); if (n < 0) { g.tri(up(p, lift), up(r, lift), up(q, lift), col); g.tri(up(p, -lift), up(q, -lift), up(r, -lift), col); } else { g.tri(up(p, lift), up(q, lift), up(r, lift), col); g.tri(up(p, -lift), up(r, -lift), up(q, -lift), col); } };
  const stroke = (p: P2, q: P2, w: number, col: number, lift: number) => { const dx = (q[0] - p[0]) * 2.45, dz = (q[1] - p[1]) * 1.7, L = Math.hypot(dx, dz) || 1, nx = -dz / L * w / 2.45, nz = dx / L * w / 1.7, a: P2 = [p[0] + nx, p[1] + nz, 0], b: P2 = [q[0] + nx, q[1] + nz, 0], c: P2 = [q[0] - nx, q[1] - nz, 0], d: P2 = [p[0] - nx, p[1] - nz, 0]; both(a, b, c, col, lift); both(a, c, d, col, lift); };
  const U: number[] = [], V: number[] = []; for (let i = 0; i < N; i++) for (const k of [0, 0.045, 0.17, 0.29, 0.41, 0.53, 0.65, 0.77, 0.88, 0.955]) U.push(((i + k) / N) * 2 - 1); U.push(1); for (const k of [0, 0.04, 0.12, 0.2, 0.28, 0.36, 0.425, 0.455, 0.53, 0.61, 0.69, 0.77, 0.85, 0.92, 0.965, 1]) V.push(k);
  const M = V.length - 1, Q = U.length - 1; for (let i = 0; i < Q; i++) for (let j = 0; j < M; j++) {
    const c = ([[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]] as const).map(([a, b]): P2 => [U[a], V[b], H(U[a], V[b])]), T: P2[][] = [[c[0], c[1], c[2]], [c[0], c[2], c[3]]], edge = !i || i === Q - 1 || !j || j === M - 1, k = i % 10, fold = k === 0 || k === 9 || j === 6;
    if (edge || fold) { for (const t of T) both(t[0], t[1], t[2], edge ? TAPE : PAPER); continue; }
    for (const t of T) { const land: P2[][] = [], sea: P2[][] = [], coast: P2[][] = [], hill: P2[][] = [], low: P2[][] = [], L: P2[][] = []; cut(t, 0.1, land, sea, coast); for (const s of sea) both(s[0], s[1], s[2], SEA); for (const s of land) cut(s, 12, hill, low, L); for (const s of low) both(s[0], s[1], s[2], LAND); for (const s of hill) both(s[0], s[1], s[2], HILL); for (const lv of [22, 34, 48]) for (const s of hill) cut(s, lv, [], [], L); for (const s of coast) stroke(s[0], s[1], 0.011, INK, 0.006); for (const s of L) stroke(s[0], s[1], 0.005, INK, 0.006); }
  }
  /* a star of the winds out at sea */ const cu = 0.63, cv = 0.83; for (let i = 0; i < 16; i++) { const R = (n: number) => (n % 2 ? 0.05 : n % 4 ? 0.13 : 0.21), p = (n: number): P2 => { const a = (n / 16) * Math.PI * 2; return [cu + Math.sin(a) * R(n) / 2.45, cv - Math.cos(a) * R(n) / 1.7, 0]; }; both([cu, cv, 0], p(i), p(i + 1), i % 2 ? 0xf6ecd2 : TAPE, 0.014); }
  // the frame lies under the sheet: a stick along every lower fold, two long bows across, the bar and its struts
  const un = (u: number, v: number, d = 0.03): V3 => { const p = at(u, v); return [p[0], p[1] - d, p[2]]; }; for (let i = 0; i <= N; i += 2) { const u = (i / N) * 2 - 1, k = Math.abs(u) > 0.99 ? 0.985 : 1; g.beam(un(u * k, -0.03), un(u * k, MID), 0.03, WOOD); g.beam(un(u * k, MID), un(u * k, 1.02), 0.026, WOOD); if (i < N) for (const [v, w] of [[0.1, 0.034], [0.72, 0.026]]) g.beam(un(u, v, 0.05), un(((i + 2) / N) * 2 - 1, v, 0.05), w, 0x6a4a34); }
  const gx = GRIP[0], gy = GRIP[1] - GLIDER[1], gz = GRIP[2] - GLIDER[2]; g.beam([-gx - 0.2, gy, gz], [gx + 0.2, gy, gz], 0.034, 0x6a4a34); for (const s of [-1, 1]) { g.beam([s * (gx + 0.16), gy, gz], un(s * 0.5, 0.1, 0.05), 0.026, WOOD); g.beam([s * (gx + 0.16), gy, gz], un(s * 0.5, 0.72, 0.05), 0.02, WOOD); g.beam([s * (gx - 0.07), gy, gz], [s * (gx + 0.07), gy, gz], 0.046, 0xe0d2b0); }
  const m = new THREE.Mesh(g.build(), SHEET); m.castShadow = true; o.add(m); return o;
}
/** The sheet answers the air, fourteen drawings a second like whoever hangs from it: the tips spring up and down one after the other, a wave runs along the back edge, and the whole of it nods about the bar. The bar itself stays in the hands. */
export function fly(o: THREE.Group, t: number, v: number) {
  const n = Math.floor(t * 14), T = n / 14, D = o.userData as { n?: number; rest?: Float32Array }; if (D.n === n) return; D.n = n; const p = (o.children[0] as THREE.Mesh).geometry.attributes.position as THREE.BufferAttribute, q = p.array as Float32Array, r = (D.rest ??= q.slice()), k = 0.55 + 0.45 * Math.min(1, v / 14), S = Math.sin, l = 0.09 * S(T * 5.1) + 0.05 * S(T * 8.7 + 1), m = 0.09 * S(T * 5.1 - 1.1) + 0.05 * S(T * 8.7 - 0.6);
  for (let i = 0; i < q.length; i += 3) { const x = r[i], y = r[i + 1], z = r[i + 2], u = x / 2.45, b = Math.min(1, Math.max(0, (0.5 - z) / 1.4)), on = Math.min(1, Math.max(0, (y + 0.5) / 0.35)) /* the bar and the foot of its struts */; q[i + 1] = y + on * k * (u * u * (x > 0 ? l : m) + b * b * 0.075 * S(T * 12.5 + x * 2.1 + z * 1.6)); } p.needsUpdate = true;
  const a = k * (0.035 * S(T * 2.3) + 0.02 * S(T * 5.9 + 2)), c = k * 0.022 * S(T * 3.1 + 1), y = GLIDER[1] - GRIP[1], z = GLIDER[2] - GRIP[2]; o.rotation.set(a, 0, c); o.position.set(-y * S(c), GRIP[1] + y * Math.cos(a) - z * S(a), GRIP[2] + y * S(a) + z * Math.cos(a));
}
