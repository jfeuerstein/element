import { RNG, TAU } from '../core/math';
import { part } from '../models/parts';
import { KNOLLS } from '../world/knolls';
import type { Col, Physics } from '../world/physics';
import type { Terrain } from '../world/terrain';
import { RING } from '../world/layout';
import { FALL } from '../world/river';
import { CAME, CREW, CROWD, NPCS } from '../data/cast';
import { CLUES, PINS } from '../data/story';

/** What a wedge of rock is to somebody who runs into it, read off the model: a few boxes side by side, each in two lengths, the head and the shoulder, with a top that slopes as the rock does. [x, z, half width, half depth, top at the back, top at the front] */
const shapes = new Map<string, number[][]>();
function shape(name: string) {
  let out = shapes.get(name); if (out) return out; shapes.set(name, out = []);
  const { p: P, i: I } = part(name), top = (x: number, z: number) => { let y = -9; for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3], d = (P[b + 2] - P[c + 2]) * (P[a] - P[c]) + (P[c] - P[b]) * (P[a + 2] - P[c + 2]); if (Math.abs(d) < 1e-7) continue; const u = ((P[b + 2] - P[c + 2]) * (x - P[c]) + (P[c] - P[b]) * (z - P[c + 2])) / d, v = ((P[c + 2] - P[a + 2]) * (x - P[c]) + (P[a] - P[c]) * (z - P[c + 2])) / d; if (u < 0 || v < 0 || u + v > 1) continue; y = Math.max(y, u * P[a + 1] + v * P[b + 1] + (1 - u - v) * P[c + 1]); } return y; };
  let x0 = 9, x1 = -9; for (let i = 0; i < P.length; i += 3) if (P[i + 1] > 0.55) { x0 = Math.min(x0, P[i]); x1 = Math.max(x1, P[i]); }
  const n = Math.max(2, Math.round((x1 - x0) / 1.25)), w = (x1 - x0) / n, st = 0.15;
  for (let k = 0; k < n; k++) { const x = x0 + (k + 0.5) * w, H: [number, number][] = []; for (let z = -5; z < 1.2; z += st) { const y = [-0.33, 0, 0.33].map(q => top(x + q * w, z)).filter(q => q > 0.6); if (y.length > 1) H.push([z, (y.reduce((a, b) => a + b) / y.length + Math.max(...y)) / 2]); }
    if (H.length < 3) continue; const M = Math.max(...H.map(q => q[1])), cut = H.findIndex((q, i) => i > H.findIndex(r => r[1] === M) && q[1] < 0.66 * M);
    for (const L of cut < 0 ? [H] : [H.slice(0, cut), H.slice(cut)]) { if (!L.length) continue; const m = Math.ceil(L.length / 3), avg = (A: [number, number][]) => A.reduce((a, b) => a + b[1], 0) / A.length, a = avg(L.slice(0, m)), b = avg(L.slice(-m)), e = L.length > 3 ? (b - a) / 4 : 0; out.push([x, (L[0][0] + L[L.length - 1][0]) / 2, w / 2, (L[L.length - 1][0] - L[0][0] + st) / 2, a - e, b + e]); } }
  return out;
}
const feet = (name: string) => { const P = part(name).p; let lo = 0; for (let i = 1; i < P.length; i += 3) lo = Math.min(lo, P[i]); const F: number[][] = []; for (let i = 0; i < P.length; i += 3) if (P[i + 1] < lo * 0.7) F.push([P[i], P[i + 1], P[i + 2]]); return F; };
const crown = (name: string) => { const P = part(name).p; let hi = 0; for (let i = 1; i < P.length; i += 3) hi = Math.max(hi, P[i]); return hi; };

/** What stands on the hills that fall in steps (world/knolls.ts): a wedge of rock here and there in the face of a step, so its edge is broken against the sky, and dark bushes at the foot of it, in groups of three to five. People walk here, so the rocks are as solid as the boulders are. */
export function outcrops(t: Terrain, ph: Physics, /** where a plant or a stone stands already */ taken: number[][], /** ground that belongs to houses and people */ near: (x: number, z: number) => boolean, add: (type: string, x: number, y: number, z: number, yaw: number, s: number, sy: number, sz: number) => void) {
  const solid: Col[] = [], stone = (type: string, name: string, x: number, h: number, z: number, yaw: number, s: number, sy: number, sz: number) => {
    // it goes down until all of its foot is in the ground, and its head stays where it was
    const S = Math.sin(yaw), C = Math.cos(yaw), F = feet(name), tall = crown(name), head = h + tall * sy; let y = h; for (let it = 0; it < 3; it++) { let q = y; for (const [a, b, c] of F) q = Math.min(q, t.height(x + a * s * C + c * sz * S, z - a * s * S + c * sz * C) - b * sy - 0.06); y = q; sy = (head - y) / tall; }
    add(type, x, y, z, yaw, s, sy, sz);
    if (type === 'rock') solid.push({ x, z, y0: y - 1, y1: y + 1.1 * sy, hw: 1.1 * s, hd: 1.1 * s, s: 0, c: 1, r: 1.1 * s, climb: true, tag: 'rock' });
    else for (const [a, c, hw, hd, y1, y2] of shape(name)) solid.push({ x: x + a * s * C + c * sz * S, z: z - a * s * S + c * sz * C, y0: y - 1.3 * sy, y1: y + y1 * sy, ramp: y + y2 * sy, hw: hw * s, hd: hd * sz, s: S, c: C, climb: true, tag: 'rock' });
  };
  KNOLLS.forEach((k, n) => {
    const m0 = k.r1 < 25 ? 0.55 : 1, R = new RNG(900 + n), rock: number[][] = [], green: number[][] = [], far = (L: number[][], x: number, z: number, r: number) => L.every(o => Math.hypot(o[0] - x, o[1] - z) > r);
    const clear = (x: number, z: number, r: number) => t.sample(t.path, x, z) < 0.1 && !ph.near(x, z).some(c => Math.hypot(c.x - x, c.z - z) < Math.max(c.hw, c.hd) + r);
    const bushes = (x: number, z: number, dx: number, dz: number, m: number) => { for (let j = 0; j < m; j++) { const q = (j - (m - 1) / 2) * 1.5, o = 0.5 + R.next() * 0.9, bx = x - dz * q + dx * o, bz = z + dx * q + dz * o, s = (j === 1 ? 1.75 : 0.95 + R.next() * 0.45); if (clear(bx, bz, 0.8) && t.height(bx, bz) > Math.max(1, t.fresh(bx, bz) + 0.45)) add('thicket', bx, t.height(bx, bz) - 0.25, bz, R.next() * TAU, s, s, s); } };
    for (const [x, z] of k.green ?? []) { green.push([x, z]); const l = Math.hypot(x - k.x, z - k.z); bushes(x, z, (x - k.x) / l, (z - k.z) / l, 3); }
    for (let i = 0; i < 1400; i++) {
      const a = R.next() * TAU, r = k.r0 + 1 + (k.r1 - k.r0 - 3) * Math.sqrt(R.next()), x = k.x + Math.cos(a) * r, z = k.z + Math.sin(a) * r, h = t.height(x, z), pick = R.next(), r2 = R.next(), r3 = R.next(); if (h < 0.4) continue;
      const N = t.normal(x, z, 1.6), l = Math.hypot(N[0], N[2]) || 1, dx = N[0] / l, dz = N[2] / l, up = t.height(x - dx * 3.2, z - dz * 3.2) - h, down = h - t.height(x + dx * 2.4, z + dz * 2.4);
      if (up < (k.shelf ? 0.7 : 1.7) || down > 0.9) continue; // the foot of a step
      if (pick < 0.5 && rock.length < 9 && far(rock, x, z, 6.5 * m0) && clear(x, z, 2 * m0)) { rock.push([x, z]); const w = r2 < 0.3 ? 'cliffA' : r2 < 0.65 ? 'cliffB' : 'cliffC', s = (0.55 + 0.35 * r3) * m0; if (m0 < 1) stone('rock', 'rockA', x, h + 0.1, z, r2 * TAU, 0.45 + 0.4 * r3, 0.5 + 0.4 * r3, 0.45 + 0.4 * r3); else stone(w, w, x - dx * 0.5, h - 0.1, z - dz * 0.5, Math.atan2(dx, dz) + (r2 - 0.5) * 0.7, s, ((up + 0.35 + r3 * 0.7) / 4.2), s * 0.8); }
      else if (pick >= 0.5 && green.length < 4 && far(green, x, z, 13 * m0) && far(rock, x, z, 3 * m0) && clear(x, z, 1.6)) { green.push([x, z]); bushes(x, z, dx, dz, 3 + Math.floor(r2 * 3)); }
    }
  });
  fill(t, ph, taken, near, stone, (x, z, dx, dz, m, R) => { for (let j = 0; j < m; j++) { const q = (j - (m - 1) / 2) * 1.55, o = 0.4 + R.next() * 1.5, bx = x - dz * q + dx * o, bz = z + dx * q + dz * o, s = j === 1 ? 1.7 : 0.9 + R.next() * 0.5; if (t.sample(t.path, bx, bz) < 0.1 && !ph.near(bx, bz).some(c => c.tag !== 'tree' && Math.hypot(c.x - bx, c.z - bz) < Math.max(c.hw, c.hd) + 1.2)) add('thicket', bx, t.height(bx, bz) - 0.25, bz, R.next() * TAU, s, s, s); } });
  for (const c of solid) ph.add(c);
}

/** Slopes and open ground where for a dozen metres and more nothing stood: a rock half in the hill with bushes at its foot, or the bushes alone. The barest place gets the first group, until none is left; a meadow may be wider than a slope. */
function fill(t: Terrain, ph: Physics, taken: number[][], site: (x: number, z: number) => boolean, stone: (type: string, name: string, x: number, h: number, z: number, yaw: number, s: number, sy: number, sz: number) => void, bushes: (x: number, z: number, dx: number, dz: number, m: number, R: RNG) => void) {
  const C = 24, G = new Map<string, number[][]>(), key = (x: number, z: number) => `${Math.floor(x / C)},${Math.floor(z / C)}`, set = (p: number[]) => { const k = key(p[0], p[1]); G.has(k) ? G.get(k)!.push(p) : G.set(k, [p]); }; for (const p of taken) set(p);
  const far = (x: number, z: number) => { let b = C; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of G.get(key(x + i * C, z + j * C)) ?? []) b = Math.min(b, Math.hypot(q[0] - x, q[1] - z)); return b; };
  /* room is left round every wall, round whatever an ending may put up, and where anybody stands */ const keep = ph.all.filter(c => c.tag !== 'tree').map(c => [c.x, c.z, Math.max(c.hw, c.hd) + (c.group?.includes(':') ? 8 : 3.5)]).concat([...NPCS, ...CREW, ...CROWD, ...CAME].filter(w => w.at).map(w => [w.at![0], w.at![1], 8.5]), [...CLUES, ...PINS].map(c => [c.x, c.z, 7]), [[FALL.x, FALL.z, 26]]);
  const R = new RNG(6007), L: number[][] = [], E = 575, st = 5; for (let gz = -E; gz < E; gz += st) for (let gx = -E; gx < E; gx += st) {
    const x = gx + R.range(0, st), z = gz + R.range(0, st), h = t.height(x, z); if (h < 1.6 || h < t.fresh(x, z) + 0.6) continue; const n = t.normal(x, z, 2)[1], need = n < 0.955 ? 11.5 : 19;
    if (n < 0.62 || t.sample(t.path, x, z) > 0.08 || t.sample(t.field, x, z) > 0.12 || t.sample(t.sand, x, z) > 0.35 || site(x, z) || Math.hypot(x - RING.x, z - RING.z) < 42 || far(x, z) < need || keep.some(q => Math.hypot(q[0] - x, q[1] - z) < q[2])) continue; L.push([x, z, h, n, need]); }
  L.sort((a, b) => a[3] - b[3]); // steep ones first
  for (const [x, z, h, n, need] of L) { if (far(x, z) < need) continue; set([x, z]); const N = t.normal(x, z, 3), l = Math.hypot(N[0], N[2]) || 1, dx = N[0] / l, dz = N[2] / l, r = R.next(), r2 = R.next(), r3 = R.next(), yaw = Math.atan2(dx, dz) + (r2 - 0.5) * 0.8, up = t.height(x - dx * 3.2, z - dz * 3.2) - h;
    if (n < 0.93 && r < 0.72) stone(r3 < 0.4 ? 'cliffB' : 'cliffC', r3 < 0.4 ? 'cliffB' : 'cliffC', x - dx * 0.6, h - 0.15, z - dz * 0.6, yaw, 0.75 + 0.45 * r2, Math.min(1, (up + 0.8 + r3) / 4.2), 0.8); else if (n >= 0.93 && r < 0.4) stone('rock', 'rockA', x, h - 0.05, z, r2 * TAU, 0.6 + 0.6 * r3, 0.6 + 0.5 * r3, 0.6 + 0.6 * r3);
    bushes(x + dx * 1.2 - dz * 1.4, z + dz * 1.2 + dx * 1.4, dx, dz, 3 + Math.floor(r2 * 3), R); }
}
