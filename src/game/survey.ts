import * as THREE from 'three';
import { wrapAngle } from '../core/math';
import { O, STEP, WIN } from '../core/origin';
import { ABS, LM, Landmark, lm, MORE } from '../data/landmarks';
import { surveyData, surveyTex, SURVEY_N, U } from '../render/ink';
import { DISTRICTS, districtAt, HALF } from '../world/layout';
import type { Terrain } from '../world/terrain';
import type { Save } from './state';

/** Bearings, fixes and the colour they bring back. */
export const MIN_ANGLE = (20 * Math.PI) / 180;
export type Take = { kind: 'first' | 'fix' | 'near' | 'known'; angle?: number };
export const bearingAngle = (a: { x: number; z: number }, b: { x: number; z: number }, l: { x: number; z: number }) => { const d = Math.abs(wrapAngle(Math.atan2(l.x - a.x, l.z - a.z) - Math.atan2(l.x - b.x, l.z - b.z))); return Math.min(d, Math.PI - d); };
const N = SURVEY_N, C = STEP / N, DELTA = '6,5', idAt = (x: number, z: number) => `${6 + Math.floor(x / STEP + 0.5)},${5 + Math.floor(z / STEP + 0.5)}`;
/** What is known of one sheet, in squares of 5 m: how far the colour is to come, and how far it has. `x`, `z` is its middle. */
interface Paper { id: string; x: number; z: number; goal: Float32Array; cur: Float32Array; active: Set<number>; told: boolean }
/** The save keeps a bit for every square of 10 m. */
const M = N / 2;
export const packed = (goal: Float32Array) => { let any = false, s = ''; for (let k = 0; k < M * M; k += 8) { let b = 0; for (let q = 0; q < 8; q++) { const i = ((k + q) % M) * 2, j = Math.floor((k + q) / M) * 2, o = j * N + i; if (goal[o] + goal[o + 1] + goal[o + N] + goal[o + N + 1] >= 2) { b |= 1 << q; any = true; } } s += String.fromCharCode(b); } return any ? btoa(s) : ''; };
/** Read back with a soft rim, and such that packing it again gives the same bits. */
export const unpacked = (t: string, goal: Float32Array) => { const s = t ? atob(t) : '', bit = (i: number, j: number) => { i = Math.min(M - 1, Math.max(0, i)); j = Math.min(M - 1, Math.max(0, j)); const k = j * M + i; return (s.charCodeAt(k >> 3) >> (k & 7)) & 1; }; if (s.length * 8 < M * M) return goal.fill(0); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = i >> 1, v = j >> 1, p = i & 1 ? 1 : -1, q = j & 1 ? 1 : -1; goal[j * N + i] = 0.5625 * bit(u, v) + 0.1875 * (bit(u + p, v) + bit(u, v + q)) + 0.0625 * bit(u + p, v + q); } return goal; };
export class Survey {
  private papers = new Map<string, Paper>(); private home: Paper; all = 0; /** goes up whenever something of the picture has changed: for the map */ rev = 0;
  constructor(public t: Terrain, public s: Save) { this.home = this.paper(DELTA); }
  private paper(id: string): Paper { let p = this.papers.get(id); if (!p) { const [a, b] = id.split(',').map(Number); this.papers.set(id, (p = { id, x: (a - 6) * STEP, z: (b - 5) * STEP, goal: new Float32Array(N * N), cur: new Float32Array(N * N), active: new Set(), told: true })); } return p; }

  // ── the picture the shaders read ──
  /** With land beside the delta it is no longer the one of the delta, but one of three by three sheets round the middle of the drawing. */
  private wide: { sheets: Set<string>; tex: THREE.DataTexture; d: Uint8Array; a: number; b: number } | null = null;
  /** There is more than the delta: these sheets can be walked. */
  beside(sheets: Iterable<string>) { const d = new Uint8Array(9 * N * N), tex = new THREE.DataTexture(d, 3 * N, 3 * N, THREE.RedFormat); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.unpackAlignment = 1; this.wide = { sheets: new Set([DELTA, ...sheets]), tex, d, a: 1e9, b: 0 }; this.lay(); }
  /** Sets the sheets round the middle side by side. Where none lies (the open sea) the edge of the nearest goes on, as it does round the delta alone. */
  private lay() {
    const w = this.wide!, a = Math.round(O.x / STEP) + 6, b = Math.round(O.z / STEP) + 5; if (a === w.a && b === w.b) return; w.a = a; w.b = b; Object.assign(WIN.survey, { x: (a - 6) * STEP, z: (b - 5) * STEP, size: 3 * STEP }); U.uSurvey.value = w.tex;
    for (let q = 0; q < 3; q++) for (let p = 0; p < 3; p++) this.set(p, q); w.tex.needsUpdate = true;
  }
  private set(p: number, q: number) {
    const w = this.wide!, X = w.a - 1 + p, Z = w.b - 1 + q; let id = `${X},${Z}`, u = 0, v = 0; if (!w.sheets.has(id)) { let best = 9; for (const s of w.sheets) { const [m, n] = s.split(',').map(Number), e = Math.hypot(m - X, n - Z); if (e < best) { best = e; id = s; u = Math.sign(X - m); v = Math.sign(Z - n); } } if (best > 1.5) id = ''; } const c = this.papers.get(id)?.cur;
    for (let j = 0; j < N; j++) for (let i = 0, o = (q * N + j) * 3 * N + p * N; i < N; i++, o++) w.d[o] = c ? Math.round(c[(v ? (v > 0 ? N - 1 : 0) : j) * N + (u ? (u > 0 ? N - 1 : 0) : i)] * 255) : 0;
  }

  lmY(l: Landmark) { return l.high ?? (ABS.has(l.id) ? l.y : Math.max(0, this.t.height(l.x, l.z)) + l.y); }
  /** Take a bearing. Two that cross at 20 degrees or more fix the point. */
  take(id: string, x: number, z: number): Take {
    const s = this.s, l = lm(id); if (s.fixed.includes(id)) return { kind: 'known' }; const old = s.bearings.filter(b => b.l === id);
    let best = 0; for (const b of old) best = Math.max(best, bearingAngle(b, { x, z }, l)); if (old.length && best < MIN_ANGLE) return { kind: 'near', angle: best };
    s.bearings.push({ l: id, x: Math.round(x), z: Math.round(z) }); if (!old.length) return { kind: 'first' }; s.fixed.push(id); this.reveal(l.x, l.z, l.r); return { kind: 'fix', angle: best };
  }
  reveal(x: number, z: number, r: number, amt = 1) { for (let b = Math.floor((z - r) / STEP + 0.5); b <= Math.floor((z + r) / STEP + 0.5); b++) for (let a = Math.floor((x - r) / STEP + 0.5); a <= Math.floor((x + r) / STEP + 0.5); a++) { const id = `${6 + a},${5 + b}`; if (id === DELTA || this.wide?.sheets.has(id)) this.dye(this.paper(id), x, z, r, amt); } }
  private dye(p: Paper, x: number, z: number, r: number, amt: number) { x -= p.x; z -= p.z; const i0 = Math.floor((x - r + HALF) / C), i1 = Math.ceil((x + r + HALF) / C), j0 = Math.floor((z - r + HALF) / C), j1 = Math.ceil((z + r + HALF) / C); for (let j = Math.max(0, j0); j <= Math.min(N - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(N - 1, i1); i++) { const d = Math.hypot((i + 0.5) * C - HALF - x, (j + 0.5) * C - HALF - z), v = Math.min(1, Math.max(0, (r - d) / (r * 0.3))) * amt, k = j * N + i; if (v > p.goal[k]) { p.goal[k] = v; p.active.add(k); p.told = false; } } }
  revealDistrict(id: string) { const p = this.home; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + 0.5) * C - HALF, z = (j + 0.5) * C - HALF; if (districtAt(x, z) === id) { const k = j * N + i; p.goal[k] = 1; p.active.add(k); } } }
  /** A page of a region is finished: the land its marks stand on is known. */
  page(id: string) { const L = LM.concat(MORE.lm).filter(l => l.page === id); if (!L.length) return; const x = L.reduce((s, l) => s + l.x, 0) / L.length, z = L.reduce((s, l) => s + l.z, 0) / L.length; this.reveal(x, z, Math.max(...L.map(l => Math.hypot(l.x - x, l.z - z) + l.r)) * 1.15); }
  /** Colour seeps outward from where you are standing. */
  update(dt: number, x: number, z: number, instant = false) {
    const w = this.wide; if (w) { this.lay(); const id = idAt(x, z); /* a sheet one has set foot on is in the atlas, if only as a blank one */ if (id !== DELTA && w.sheets.has(id) && !(id in this.s.seen)) { this.s.seen[id] = ''; this.rev++; } }
    for (const p of this.papers.values()) { if (!p.active.size) continue; let ch = false; const a = w ? p.x / STEP + 7 - w.a : 0, b = w ? p.z / STEP + 6 - w.b : 0, in3 = w && a >= 0 && b >= 0 && a < 3 && b < 3; for (const k of p.active) { const wx = ((k % N) + 0.5) * C - HALF + p.x, wz = (Math.floor(k / N) + 0.5) * C - HALF + p.z, d = Math.hypot(wx - x, wz - z); const sp = instant ? 99 : dt * (0.35 + 55 / (d + 30)); p.cur[k] = Math.min(p.goal[k], p.cur[k] + sp); const v = Math.round(p.cur[k] * 255); if (p === this.home) { if (surveyData[k] !== v) { surveyData[k] = v; ch = true; } } else ch = true; if (in3) w!.d[(b * N + Math.floor(k / N)) * 3 * N + a * N + (k % N)] = v; if (p.cur[k] >= p.goal[k]) p.active.delete(k); }
      if (ch) { this.rev++; if (w) { if (in3) { /* and the sea beside it */ if (!p.active.size) for (let q = 0; q < 3; q++) for (let m = 0; m < 3; m++) if (!w.sheets.has(`${w.a - 1 + m},${w.b - 1 + q}`)) this.set(m, q); w.tex.needsUpdate = true; } } else surveyTex.needsUpdate = true; } }
  }
  /** What goes into the save: every sheet but the delta, whose picture follows from marks and pages. */
  keep() { for (const p of this.papers.values()) if (!p.told && p !== this.home) { this.s.seen[p.id] = packed(p.goal); p.told = true; } }
  /** Everything is paper. */ blank() { for (const p of [...this.papers.values()]) if (p !== this.home) this.papers.delete(p.id); this.home.goal.fill(0); this.home.cur.fill(0); surveyData.fill(0); this.home.active.clear(); surveyTex.needsUpdate = true; if (this.wide) this.wide.a = 1e9; this.rev++; }
  restore() { this.blank(); for (const id in this.s.seen) { if (id === DELTA) continue; const p = this.paper(id); unpacked(this.s.seen[id], p.goal); p.cur.set(p.goal); } for (const f of this.s.fixed) { const l = LM.find(q => q.id === f); if (l) this.reveal(l.x, l.z, l.r); } for (const p in this.s.pages) this.revealDistrict(p); this.reveal(-47, 352, 26, 0.9); if (this.wide) this.wide.a = 1e9; this.update(1, 0, 0, true); this.rev++; }
  colour(x: number, z: number) { const p = this.papers.get(idAt(x, z)); if (!p) return 0; const i = Math.floor((x - p.x + HALF) / C), j = Math.floor((z - p.z + HALF) / C); return i < 0 || j < 0 || i >= N || j >= N ? 0 : p.cur[j * N + i]; }
  progress(pg: string) { return LM.concat(MORE.lm).filter(l => l.page === pg && this.s.fixed.includes(l.id)).length; }
}
export { DISTRICTS };
