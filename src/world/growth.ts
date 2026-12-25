import { clamp, fbm, lerp, smooth, TAU } from '../core/math';
import type { GroundData, Solid, Stamp, Taste, Wild } from './contract';
import { CELL, HALF } from './layout';
import { packing } from './solids';
import { spot, type Grow } from './tile';
import { TILE } from './tiles';

/** How thick a trunk or a stone is and how high one bumps into it, at size 1. What is not here can be walked through. */
export const GIRTH: Record<string, [r: number, h: number]> = { mangrove: [0.45, 4], pine: [0.4, 7], broad: [0.42, 5], blossom: [0.36, 4], bamboo: [0.5, 5], palm: [0.3, 6], poplar: [0.34, 7], willow: [0.5, 3.2], persimmon: [0.32, 4], rock: [1.1, 1.2], crag: [1.1, 1.4] };
/** How wide the shade is that it leaves on far ground. */
export const SHADE: Record<string, number> = { mangrove: 2.9, pine: 2.6, broad: 3.5, blossom: 2.7, bamboo: 1.7, palm: 2.3, poplar: 1.5, willow: 2.9, persimmon: 2.5, bush: 1.2, thicket: 1.2, rock: 1.1, crag: 1.1 };
/** The delta's own woods as a rule (`Flora` sets them down one by one): what grows just beyond its edge, before a neighbour's taste takes over. */
export const HOME: Wild = { trees: [{ kind: 'broad', much: 0.4, high: [-9, 26] }, { kind: 'bamboo', much: 0.3, high: [-9, 26] }, { kind: 'pine', much: 0.2, high: [-9, 26] }, { kind: 'blossom', much: 0.1, high: [-9, 26] }, { kind: 'pine', much: 0.74, high: [26, 260] }, { kind: 'broad', much: 0.26, high: [26, 200] }] };
/** How far into a sheet the delta's woods run on, and how far two sheets go over into each other. */
const OVER = 190, BAND = 130;
/** The grids: a place for a tree every so many metres, one for small things, a square that has one thing to walk to, and the plots plants are handed over in. */
const TREE = 7.2, SMALL = 3.9, VIEW = 128, PLOT = 40, SIDE = HALF * 2, W = 8;
/** Even dice for a square of ground: the same whichever tile asks. */
const dice = (x: number, z: number, n: number) => { let h = Math.imul(x, 374761393) ^ Math.imul(z, 668265263) ^ Math.imul(n + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); h = Math.imul(h ^ (h >>> 15), 2246822519); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** In the middle 1, and gone a quarter of its height beyond either end. */
const between = (v: number, [a, b]: [number, number], soft: number) => smooth(a - soft, a + soft, v) * (1 - smooth(b - soft, b + soft, v));

/** One thing worth walking to: a tree that stands alone, a group of stones, a clearing in the wood. Nothing else grows within `r`. */
export interface Sight { what: 'lone' | 'stones' | 'clearing'; x: number; z: number; r: number; k: number }
/** Told by whoever makes tiles: what a sheet's ground is, if there is one there. */
/** How tall each stands at size 1, leaves and all. A test holds it against the pictures. */
export const TALL: Record<string, number> = { poplar: 11.5, willow: 5.2, persimmon: 5.9, broad: 7.1, pine: 8.2, bamboo: 9.6, bush: 1, crag: 1.4, rock: 1 };
/** Whether a place lies in a town or a quarry, or closer to it than `d`: there its builder decides what grows. */
const built = (s: Stamp, x: number, z: number, d: number) => { if (s[0] === 'quarry') return Math.hypot(x - s[1], z - s[2]) < s[3] + d; if (s[0] !== 'terrace') return false; const [, X, Z, ry, long, wide, left, right] = s, c = Math.cos(ry), q = Math.sin(ry), u = (x - X) * c - (z - Z) * q, v = (x - X) * q + (z - Z) * c; return Math.abs(v) < long + 3 + d && u > -wide - left - 3 - d && u < wide + right + 3 + d; };
/** How high something may stand at a place of height h before it hides what a lookout (`sight`) has been given to see: the towns, over their quays. Close before it nothing is higher than four metres. */
const under = (cut: Stamp[], x: number, z: number, h: number) => { let y = 99; for (const s of cut) if (s[0] === 'sight') { const [, X, Z, eye, a0, a1, r] = s, dx = x - X, dz = z - Z, d = Math.hypot(dx, dz), a = (Math.atan2(dx, -dz) * 180) / Math.PI; if (d > r * 3) continue; if (d < 250 && a > a0 - 4 && a < a1 + 4) y = Math.min(y, 4);
  for (const t of cut) if (t[0] === 'terrace') { const tx = t[1] - X, tz = t[2] - Z, D = Math.hypot(tx, tz), on = (dx * tx + dz * tz) / D; if (on > 0 && on < D && Math.abs(dx * tz - dz * tx) / D < ((t[5] + Math.max(t[6], t[7])) * on) / D) y = Math.min(y, eye + 1.7 + ((t[8] + 9 - eye) * on) / D - h); } } return y; };
export type Ask = (sheet: string) => GroundData | undefined;

/**
 * What grows on a sheet, worked out from where a place lies: height, slope, how near water and road are, how much wood is painted, and what the sheets round it like (`GroundData.wild`).
 * The same place grows the same thing whichever tile asks and in whatever order. Groups of trees come from the very noise the delta's come from, so a group that is cut by a border goes on beyond it.
 */
export function wild(ask: Ask): Grow {
  return function* (r, a, b, sheet) {
    const X0 = a * TILE - HALF, Z0 = b * TILE - HALF, at = spot(r), [sa, sb] = sheet.split(',').map(Number), own = ask(sheet), L: Solid[] = [], out: Record<string, number[][]> = {}, n = Math.round(TILE / PLOT), shade = new Uint8Array((TILE / CELL) ** 2), P = TILE / CELL;
    // who has a say here: every sheet round this one, the delta with its woods as they are
    const say: { w: Wild; x: number; z: number; home: boolean }[] = []; for (let q = sb - 1; q <= sb + 1; q++) for (let p = sa - 1; p <= sa + 1; p++) { const home = p === 6 && q === 5, w = home ? HOME : ask(p + ',' + q)?.wild ?? (ask(p + ',' + q) ? HOME : undefined); if (w) say.push({ w, x: (p - 6) * SIDE, z: (q - 5) * SIDE, home }); }
    const mine = say.findIndex(s => s.x === (sa - 6) * SIDE && s.z === (sb - 5) * SIDE), share = new Float64Array(say.length); let thick = 1, top = 300, bloom = 1, wide = 0;
    /** How much each of them has to say at a place. The line between two is bent, or the wood would change along a ruler */
    const weigh = (x: number, z: number) => { const bend = fbm(x * 0.011 + 31, z * 0.011 - 17, 2) * 90; let home = 0, rest = 0; for (let i = 0; i < say.length; i++) { const s = say[i], dx = Math.abs(x - s.x) - HALF, dz = Math.abs(z - s.z) - HALF, d = dx > 0 && dz > 0 ? Math.hypot(dx, dz) : Math.max(dx, dz); if (s.home) home = share[i] = 1 - smooth(0, OVER, d + Math.max(0, bend)); else rest += share[i] = 1 - smooth(-BAND, BAND, d + bend * 0.7); } if (rest < 1e-6) { rest = 1; share[mine] = 1; } thick = top = bloom = 0; for (let i = 0; i < say.length; i++) { const s = say[i]; if (!s.home) share[i] *= (1 - home) / rest; thick += share[i] * (s.w.thick ?? 1); top += share[i] * (s.w.top ?? 300); bloom += share[i] * (s.w.bloom ?? 1); } wide = 1 - home; };
    // how far off the water is, on squares of 8 m, to 60 m
    const w = TILE / W + 1, wet = new Float32Array(w * w).fill(99); for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const x = X0 + i * W, z = Z0 + j * W; for (const [u, v] of [[0, 0], [4, 0], [0, 4], [4, 4]]) { const h = at(r.h, x + u, z + v); if (h < 0.3 || at(r.fresh, x + u, z + v) > h) { wet[j * w + i] = 0; break; } } }
    for (let pass = 0; pass < 2; pass++) for (let q = 0; q < w * w; q++) { const k = pass ? w * w - 1 - q : q, i = k % w, j = (k / w) | 0, s = pass ? 1 : -1, get = (u: number, v: number, d: number) => { const p = i + u, o = j + v; if (p >= 0 && o >= 0 && p < w && o < w) wet[k] = Math.min(wet[k], wet[o * w + p] + d); }; get(s, 0, W); get(0, s, W); get(s, s, W * 1.414); get(-s, s, W * 1.414); } yield;
    const damp = (x: number, z: number) => { const u = clamp((x - X0) / W, 0, w - 1.001), v = clamp((z - Z0) / W, 0, w - 1.001), i = u | 0, j = v | 0, p = u - i, q = v - j, k = j * w + i; return lerp(lerp(wet[k], wet[k + 1], p), lerp(wet[k + w], wet[k + w + 1], p), q); };
    const steep = (x: number, z: number) => Math.hypot(at(r.h, x + 1.5, z) - at(r.h, x - 1.5, z), at(r.h, x, z + 1.5) - at(r.h, x, z - 1.5)) / 3, dry = (x: number, z: number, h: number, e = 0.2) => h > 0.9 && at(r.fresh, x, z) < h - e;
    const kept = [...(own?.sites ?? []).map(s => [s.x, s.z, s.r + 2]), ...(own?.wild?.clear ?? []), ...say.flatMap(s => (s.w === own?.wild ? [] : s.w.clear ?? []))].filter(([x, z, q]) => x > X0 - q - 9 && x < X0 + TILE + q + 9 && z > Z0 - q - 9 && z < Z0 + TILE + q + 9), cut = [...new Set([own, ...say.map(s => ask(`${s.x / SIDE + 6},${s.z / SIDE + 5}`))].flatMap(g => g?.stamps ?? []))], shut = (x: number, z: number, d: number) => kept.some(([p, q, e]) => Math.hypot(x - p, z - q) < e + d) || cut.some(s => built(s, x, z, d));
    /** No trunk and no stone closer to another than this, wherever the two came from */
    const near = new Map<number, number[][]>(), free = (x: number, z: number, d: number) => { const i = Math.floor(x / 8), j = Math.floor(z / 8); for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) for (const [p, q, e] of near.get((i + u) * 65536 + j + v) ?? []) if (Math.hypot(x - p, z - q) < d + e) return false; return true; }, take = (x: number, z: number, d: number) => { const k = Math.floor(x / 8) * 65536 + Math.floor(z / 8), l = near.get(k); l ? l.push([x, z, d]) : near.set(k, [[x, z, d]]); };
    /** Sets one down, as `Flora` does: sunk so far that its foot is in the ground on the low side too. `d` are its own dice. */
    const put = (kind: string, x: number, z: number, s: number, sink: number, d: (n: number) => number, tall = 1) => {
      if (x < X0 || z < Z0 || x >= X0 + TILE || z >= Z0 + TILE) return; if (cut.length && TALL[kind] * s * tall > under(cut, x, z, at(r.h, x, z))) return; const g = GIRTH[kind], y = at(r.h, x, z) - sink - Math.min(steep(x, z), 1.4) * (g ? g[0] : 0.3) * s * 0.75, ex = (d(11) - 0.5) * 0.1, ey = d(12) * TAU, ez = (d(13) - 0.5) * 0.1, sy = s * lerp(0.8, 1.28, d(14)) * tall;
      const ca = Math.cos(ex), sa = Math.sin(ex), cb = Math.cos(ey), sb = Math.sin(ey), cc = Math.cos(ez), sc = Math.sin(ez); // turned by x, y, z, in that order
      (out[kind] ??= []).push([cb * cc * s, (ca * sc + sa * cc * sb) * s, (sa * sc - ca * cc * sb) * s, 0, -cb * sc * sy, (ca * cc - sa * sb * sc) * sy, (sa * cc + ca * sb * sc) * sy, 0, sb * s, -sa * cb * s, ca * cb * s, 0, x, y, z, 1]);
      if (g) { take(x, z, g[0] * s); L.push({ x, z, y0: y - 1, y1: y + g[1] * s * tall, hw: g[0] * s, hd: g[0] * s, s: 0, c: 1, r: g[0] * s, climb: kind === 'rock' || kind === 'crag', tag: 'tree' }); }
      const e = SHADE[kind]; if (e) { const q = (e * s) / CELL, cx = (x - X0) / CELL, cz = (z - Z0) / CELL; for (let j = Math.max(0, Math.floor(cz - q - 1)); j <= Math.min(P - 1, cz + q + 1); j++) for (let i = Math.max(0, Math.floor(cx - q - 1)); i <= Math.min(P - 1, cx + q + 1); i++) { const v = clamp((q - Math.hypot(i + 0.5 - cx, j + 0.5 - cz)) * 0.9 + 0.5) * 255; if (v > shade[j * P + i]) shade[j * P + i] = v; } }
    };
    /** Which tree likes it here best: each says how much, by height, water and by where its own kind already stands, and the dice choose */
    const like: { t: Taste; v: number }[] = []; const kind = (x: number, z: number, h: number, wd: number, k: number, lone = false): Taste | null => { like.length = 0; let sum = 0; for (let i = 0; i < say.length; i++) { if (share[i] < 0.004) continue; for (const t of say[i].w.trees) { if (lone && t.lone === 0) continue; let v = t.much * share[i]; if (t.high) v *= between(h, t.high, 5); if (t.wet) v *= between(wd, t.wet, 4); if (t.at) v *= 1 - smooth(t.at[2] * 0.67, t.at[2], Math.hypot(x - t.at[0], z - t.at[1])); if (v <= 0) continue; const c = t.kind.charCodeAt(0) * 7.3 + t.kind.charCodeAt(1); v *= 0.25 + 1.5 * smooth(-0.1, 0.16, fbm(x * 0.008 + c, z * 0.008 - c, 2)); if (lone) v *= t.lone ?? 1; like.push({ t, v }); sum += v; } } let q = k * sum; for (const l of like) if ((q -= l.v) <= 0) return l.t; return like[like.length - 1]?.t ?? null; };

    // first what a view is made of: in every square of 128 m one place that wants to be walked to, never at the edge of a tile, so no other tile has to know of it
    const views: Sight[] = [], V = TILE / VIEW, odd = own?.wild?.sights ?? [0.34, 0.3, 0.18]; for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) {
      const cx = Math.round((X0 + HALF) / VIEW) + i, cz = Math.round((Z0 + HALF) / VIEW) + j, D = (n: number) => dice(cx, cz, 40 + n), k = D(0), what = k < odd[0] ? 'lone' : k < odd[0] + odd[1] ? 'stones' : k < odd[0] + odd[1] + odd[2] ? 'clearing' : null; if (!what) continue; let best: Sight | null = null, most = -1e9;
      for (let q = 0; q < 6; q++) { const x = X0 + (i + 0.27 + D(q * 2 + 1) * 0.46) * VIEW, z = Z0 + (j + 0.27 + D(q * 2 + 2) * 0.46) * VIEW, h = at(r.h, x, z), e = steep(x, z), wd = damp(x, z); if (!dry(x, z, h) || wd < 5 || at(r.path, x, z) > 0.02 || at(r.field, x, z) > 0.1 || shut(x, z, 9) || e > (what === 'stones' ? 0.55 : 0.4)) continue; let up = 0; for (let m = 0; m < 6; m++) up += h - at(r.h, x + Math.cos(m * 1.047) * 24, z + Math.sin(m * 1.047) * 24); const v = up / 6 - e * 4; if (v > most) { most = v; best = { what, x, z, r: what === 'clearing' ? 22 + D(20) * 12 : what === 'lone' ? 15 + D(20) * 6 : 8 + D(20) * 3, k: D(21) }; } } // on a rise rather than in a dip: there it stands against the sky
      if (best) views.push(best); } yield;
    for (let i = 0; i < views.length; i++) { const v = views[i], D = (n: number) => dice(Math.round(v.x * 8), Math.round(v.z * 8), n), h = at(r.h, v.x, v.z); weigh(v.x, v.z);
      if (v.what === 'lone' && h < top) { const t = kind(v.x, v.z, h, damp(v.x, v.z), v.k, true); if (t) put(t.kind, v.x, v.z, (1.75 + D(1) * 0.55) * (t.size ?? 1), 0.2, D); for (let q = 0; q < 3; q++) { const e = D(20 + q) * TAU, d = 2.6 + D(24 + q) * 3; if (D(28 + q) < 0.6) put(D(31 + q) < 0.5 ? 'rock' : 'bush', v.x + Math.cos(e) * d, v.z + Math.sin(e) * d, 0.5 + D(34 + q) * 0.5, 0.15, n => D(n + 50 + q * 20)); } }
      else if (v.what === 'stones') { const e0 = D(2) * TAU, big = 2.1 + D(3) * 1.5; put('crag', v.x, v.z, big, 0.5, D, 1.15); let e = e0; for (let q = 0; q < 6; q++) { e += 0.6 + D(20 + q) * 1.1; const s = q < 2 ? 1 + D(26 + q) * 0.7 : 0.4 + D(26 + q) * 0.45, d = big * 1.1 + s * 1.1 + 0.2 + D(32 + q) * (q < 2 ? 0.8 : 3), x = v.x + Math.cos(e) * d, z = v.z + Math.sin(e) * d; if (dry(x, z, at(r.h, x, z)) && at(r.path, x, z) < 0.02) put(q % 2 ? 'rock' : 'crag', x, z, s, 0.2 + s * 0.12, n => D(n + 70 + q * 20)); } } }
    yield;
    const inside = (x: number, z: number) => { for (let i = 0; i < views.length; i++) { const v = views[i], d = Math.hypot(x - v.x, z - v.z); if (d < v.r) return v; } return null; };
    // trees along a road, where a sheet has planted them: counted from where the road begins, so two tiles go on with each other's row
    for (const row of own?.wild?.rows ?? []) for (const q of own!.roads) { if (row.road && row.road !== q.id) continue; let s = 0, next = 0; for (let i = 1; i < q.pts.length; i++) { const A = q.pts[i - 1], B = q.pts[i], l = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / l, uz = (B[1] - A[1]) / l; for (; next <= s + l; next += row.every) { const m = Math.round(next / row.every), f = (next - s), side = row.sides === 1 ? 1 : m % 2 ? 1 : -1, D = (n: number) => dice(m, q.id.length * 977 + q.id.charCodeAt(0) * 31 + i, n), o = (row.off + (D(1) - 0.5) * 0.8) * side; if (fbm(m * 0.055 + 3, q.pts[0][0] * 0.01, 2) < (row.gap ?? 0) - 0.02) continue;
        for (const more of [0, 2.2, 4.4, 6.6]) /* where the road lies in a cutting its trees stand above it */ { const x = A[0] + ux * f - uz * (o + more * side), z = A[1] + uz * f + ux * (o + more * side); if (x < X0 || z < Z0 || x >= X0 + TILE || z >= Z0 + TILE) break; const h = at(r.h, x, z); if (!dry(x, z, h) || at(r.path, x, z) > 0.12 || steep(x, z) > 0.8) continue; if (!shut(x, z, 2) && free(x, z, 1.4)) put(row.kind, x, z, lerp(0.85, 1.15, D(2)) * (row.size ?? 1), 0.15, n => D(n + 3)); break; } } s += l; } }
    yield;

    // trees, bushes and single stones, one place in every 7.2 m
    const G = (v: number, st: number) => Math.floor(v / st); let row = 0; const belt: number[][] = [];
    for (let cz = G(Z0, TREE); cz <= G(Z0 + TILE, TREE); cz++) { for (let cx = G(X0, TREE); cx <= G(X0 + TILE, TREE); cx++) {
      const x = (cx + 0.05 + dice(cx, cz, 0) * 0.9) * TREE, z = (cz + 0.05 + dice(cx, cz, 1) * 0.9) * TREE; if (x < X0 || z < Z0 || x >= X0 + TILE || z >= Z0 + TILE) continue; const h = at(r.h, x, z), path = at(r.path, x, z); if (path > 0.15 || h < 0.9 || at(r.field, x, z) > 0.2 || !dry(x, z, h) || shut(x, z, 0)) continue;
      const k = dice(cx, cz, 2), D = (n: number) => dice(cx, cz, n), e = steep(x, z), v = inside(x, z), clump = fbm(x * 0.024 + 9, z * 0.024 - 4, 2), wd = damp(x, z); weigh(x, z); if (v?.what === 'stones') continue;
      if (e > 0.97) { if (k < 0.08 && e < 1.25 && h > 24 && h < top && free(x, z, 1)) { const t = kind(x, z, h, wd, D(3)); if (t) put(t.kind, x, z, lerp(0.6, 0.95, D(4)), 0.4, D); } continue; } // a face: hardly anything holds on there
      if (e < 0.75) { let foot = 0; for (let m = 0; m < 6; m++) foot = Math.max(foot, at(r.h, x + Math.cos(m * 1.047) * 7, z + Math.sin(m * 1.047) * 7) - h); if (foot > 5.5 && D(5) < 0.62 && free(x, z, 0.8)) { put(D(6) < 0.42 ? 'crag' : 'rock', x, z, 0.4 + 1.7 * D(7) ** 2, 0.15, D); continue; } } // what has fallen from a face lies at its foot
      const wood = at(r.wood, x, z), line = 1 - smooth(top - 90, top, h + fbm(x * 0.02, z * 0.02, 2) * 70), mass = lerp(1, 0.22 + 1.75 * smooth(-0.13, 0.15, fbm(x * 0.0046 + 50, z * 0.0046 - 20, 2)), wide) /* over some 200 m there is a wood, and beside it open land one can see across: without that every view is the same scatter */, bank = wd < 26 ? 0.10 * (1 - smooth(8, 26, wd)) * smooth(-0.05, 0.12, clump) : 0, p = v ? 0 : clamp(((clump > 0.13 ? 0.62 : clump > 0.08 ? 0.05 : 0.0025) + wood * (clump > 0 ? 0.8 : clump > -0.05 ? 0.4 : 0.035) + bank) * thick * line * mass);
      if (k < p) { const t = kind(x, z, h, wd, D(3)); if (!t || !free(x, z, 1.1)) continue; const s = (0.6 + 1.25 * D(4) ** 1.7) * (t.size ?? 1) * lerp(0.72, 1, line); put(t.kind, x, z, s, 0.15, D); if (clump > 0.02) belt.push([x, z, s, cx, cz]); }
      else if (k > 0.955 && !v) { if (free(x, z, 0.6)) put(D(6) < 0.42 ? 'crag' : 'rock', x, z, lerp(0.5, 1.7, D(7)) * (1 + 0.5 * smooth(top - 60, top + 60, h)), 0.15, D); } else if (k > (clump > 0.05 ? 0.76 : 0.9) && !v && h < top + 60) put('bush', x, z, lerp(0.7, 1.4, D(8)), 0.12, D); else if (wd < 9 && k > 0.55 && k < 0.78) put('reed', x, z, lerp(0.8, 1.3, D(9)), 0.05, D);
    } if (++row % 6 === 0) yield; }
    // a belt of trees stands in its own undergrowth, and a clearing has a hem of it
    for (const [x, z, s, cx, cz] of belt) for (let i = 0; i < 2; i++) { const D = (n: number) => dice(cx, cz, 60 + i * 30 + n), e = D(0) * TAU, d = lerp(1.6, 3.4, D(1)), bx = x + Math.cos(e) * d, bz = z + Math.sin(e) * d, h = at(r.h, bx, bz); if (D(2) < 0.62 && at(r.path, bx, bz) < 0.1 && dry(bx, bz, h) && !shut(bx, bz, 2)) put('bush', bx, bz, lerp(1.1, 1.8, D(3)) * clamp(s, 0.7, 1.3), 0.25, D); } yield;
    // small things close to the ground: tufts and pebbles where grass gives out, flowers in the meadows
    row = 0; for (let cz = G(Z0, SMALL); cz <= G(Z0 + TILE, SMALL); cz++) { for (let cx = G(X0, SMALL); cx <= G(X0 + TILE, SMALL); cx++) {
      const k = dice(cx, cz, 20); if (k > 0.75) continue; const x = (cx + dice(cx, cz, 21)) * SMALL, z = (cz + dice(cx, cz, 22)) * SMALL; if (x < X0 || z < Z0 || x >= X0 + TILE || z >= Z0 + TILE) continue; const h = at(r.h, x, z), path = at(r.path, x, z); if (h < 0.85 || path > 0.42 || at(r.field, x, z) > 0.2 || !dry(x, z, h, 0.25) || steep(x, z) > 0.75 || shut(x, z, 0) || !free(x, z, 0.5)) continue;
      const D = (n: number) => dice(cx, cz, 20 + n), s = lerp(0.75, 1.35, D(3)), knot = fbm(x * 0.075 + 5, z * 0.075 - 2, 2) > 0.04; if (at(r.sand, x, z) > 0.5) { if (k < (knot ? 0.75 : 0.1)) put('tuft', x, z, s * 1.35, 0, D); continue; } if (path > 0.05) { if (k < (knot ? 0.6 : 0.2)) put('tuft', x, z, s * 0.9, 0, D); continue; }
      const v = inside(x, z), mead = fbm(x * 0.02 - 7, z * 0.02 + 3, 2) + (v?.what === 'clearing' ? 0.16 : 0); if (mead > 0.03 && (h < 170 || (weigh(x, z), h < top - 130))) { weigh(x, z); if (k < (knot ? 0.42 : 0.07) * bloom) put('flower', x, z, s, 0, D); } else if (k < (knot ? 0.35 : 0.05)) put('tuft', x, z, s, 0, D);
    } if (++row % 10 === 0) yield; }

    // handed over by plots of 40 m
    const plants: Record<string, Float32Array> = {}, starts: Record<string, Uint32Array> = {}; for (const k in out) { const l = out[k], of = l.map(m => Math.min(n - 1, Math.floor((m[14] - Z0) / PLOT)) * n + Math.min(n - 1, Math.floor((m[12] - X0) / PLOT))), s = new Uint32Array(n * n + 1); for (const p of of) s[p + 1]++; for (let i = 0; i < n * n; i++) s[i + 1] += s[i]; const go = s.slice(), f = new Float32Array(l.length * 16); l.forEach((m, i) => f.set(m, go[of[i]]++ * 16)); plants[k] = f; starts[k] = s; yield; }
    return { plants, starts, solids: yield* packing(L), shade };
  };
}
