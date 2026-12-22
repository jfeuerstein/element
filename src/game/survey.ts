import { wrapAngle } from '../core/math';
import { ABS, LM, Landmark, lm } from '../data/landmarks';
import { surveyData, surveyTex, SURVEY_N } from '../render/ink';
import { DISTRICTS, districtAt, HALF } from '../world/layout';
import type { Terrain } from '../world/terrain';
import type { Save } from './state';

/** Bearings, fixes and the colour they bring back. */
export const MIN_ANGLE = (20 * Math.PI) / 180;
export type Take = { kind: 'first' | 'fix' | 'near' | 'known'; angle?: number };
export const bearingAngle = (a: { x: number; z: number }, b: { x: number; z: number }, l: { x: number; z: number }) => { const d = Math.abs(wrapAngle(Math.atan2(l.x - a.x, l.z - a.z) - Math.atan2(l.x - b.x, l.z - b.z))); return Math.min(d, Math.PI - d); };
export class Survey {
  private goal = new Float32Array(SURVEY_N * SURVEY_N); private cur = new Float32Array(SURVEY_N * SURVEY_N); private active = new Set<number>(); all = 0;
  constructor(public t: Terrain, public s: Save) {}
  lmY(l: Landmark) { return ABS.has(l.id) ? l.y : Math.max(0, this.t.height(l.x, l.z)) + l.y; }
  /** Take a bearing. Two that cross at 20 degrees or more fix the point. */
  take(id: string, x: number, z: number): Take {
    const s = this.s, l = lm(id); if (s.fixed.includes(id)) return { kind: 'known' }; const old = s.bearings.filter(b => b.l === id);
    let best = 0; for (const b of old) best = Math.max(best, bearingAngle(b, { x, z }, l)); if (old.length && best < MIN_ANGLE) return { kind: 'near', angle: best };
    s.bearings.push({ l: id, x: Math.round(x), z: Math.round(z) }); if (!old.length) return { kind: 'first' }; s.fixed.push(id); this.reveal(l.x, l.z, l.r); return { kind: 'fix', angle: best };
  }
  reveal(x: number, z: number, r: number, amt = 1) { const C = (HALF * 2) / SURVEY_N, i0 = Math.floor((x - r + HALF) / C), i1 = Math.ceil((x + r + HALF) / C), j0 = Math.floor((z - r + HALF) / C), j1 = Math.ceil((z + r + HALF) / C); for (let j = Math.max(0, j0); j <= Math.min(SURVEY_N - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(SURVEY_N - 1, i1); i++) { const d = Math.hypot((i + 0.5) * C - HALF - x, (j + 0.5) * C - HALF - z), v = Math.min(1, Math.max(0, (r - d) / (r * 0.3))) * amt, k = j * SURVEY_N + i; if (v > this.goal[k]) { this.goal[k] = v; this.active.add(k); } } }
  revealDistrict(id: string) { const C = (HALF * 2) / SURVEY_N; for (let j = 0; j < SURVEY_N; j++) for (let i = 0; i < SURVEY_N; i++) { const x = (i + 0.5) * C - HALF, z = (j + 0.5) * C - HALF; if (districtAt(x, z) === id) { const k = j * SURVEY_N + i; this.goal[k] = 1; this.active.add(k); } } }
  /** Colour seeps outward from where you are standing. */
  update(dt: number, x: number, z: number, instant = false) { if (!this.active.size) return; const C = (HALF * 2) / SURVEY_N; let ch = false; for (const k of this.active) { const wx = ((k % SURVEY_N) + 0.5) * C - HALF, wz = (Math.floor(k / SURVEY_N) + 0.5) * C - HALF, d = Math.hypot(wx - x, wz - z); const sp = instant ? 99 : dt * (0.35 + 55 / (d + 30)); this.cur[k] = Math.min(this.goal[k], this.cur[k] + sp); const v = Math.round(this.cur[k] * 255); if (surveyData[k] !== v) { surveyData[k] = v; ch = true; } if (this.cur[k] >= this.goal[k]) this.active.delete(k); } if (ch) surveyTex.needsUpdate = true; }
  restore() { this.goal.fill(0); this.cur.fill(0); surveyData.fill(0); this.active.clear(); surveyTex.needsUpdate = true; for (const f of this.s.fixed) { const l = lm(f); this.reveal(l.x, l.z, l.r); } for (const p in this.s.pages) this.revealDistrict(p); this.reveal(-47, 352, 26, 0.9); this.update(1, 0, 0, true); }
  colour(x: number, z: number) { const C = (HALF * 2) / SURVEY_N, i = Math.floor((x + HALF) / C), j = Math.floor((z + HALF) / C); return i < 0 || j < 0 || i >= SURVEY_N || j >= SURVEY_N ? 0 : this.cur[j * SURVEY_N + i]; }
  progress(pg: string) { return LM.filter(l => l.page === pg && this.s.fixed.includes(l.id)).length; }
}
export { DISTRICTS };
