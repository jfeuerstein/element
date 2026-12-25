// The plants of the stage: what the place asks for (`Place.plants`) and the trees and bushes of the hills round the city, drawn with the game's own plants (render/flora.ts) in its lists (render/field.ts). Stands in for the engine's.
import * as THREE from 'three';
import { fbm, RNG, smooth } from '../../src/core/math';
import type { Physics } from '../../src/world/physics';
import { forShadow } from '../../src/models/kit';
import type { Plant } from '../../src/regions/stair/places/dress';
import { backOf, FRAMES } from '../../src/regions/stair/places/plan';
import { Field, Sight, type Plot } from '../../src/render/field';
import { FLORA } from '../../src/render/flora';
import { type Land, MID, RACE } from './land';
const PLOT = 40, FINE: Record<string, number> = { tuft: 26, flower: 30, bush: 34, broad: 46, pine: 46, blossom: 50 }, SEEN: Record<string, number> = { tuft: 150, flower: 190, reed: 260, bush: 420 }, MIDDLE = 130, SHADE: Record<string, number> = { tuft: 0, flower: 34, bush: 60 };
/** Trees of the hills: in clumps, none on the ways, none in the city, and none between the Bench and what one looks at from there. */
export function hills(T: Land): Plant[] {
  const R = new RNG(412), out: Plant[] = [], st = 8.2, clear = (x: number, z: number, m: number) => { for (const f of FRAMES) { const [u, v] = f.into(x, z); if (Math.abs(v) < f.b.len / 2 + 12 + m && Math.abs(u) < f.b.wide / 2 + backOf(f.b.n, u) + m) return false; } return true; };
  for (let z = MID.z - 560; z < MID.z + 628; z += st) for (let x = MID.x - 560; x < MID.x + 560; x += st) {
    const a = x + R.range(0, st), b = z + R.range(0, st), r = R.next(), s = R.next(), w = fbm(a * 0.021 + 9, b * 0.021 - 4, 2), dx = a - 300, dz = -1180 - b, d = Math.hypot(dx, dz), an = (Math.atan2(dx, dz) * 180) / Math.PI, open = d < 700 && an > 3 && an < 57; if (r > (w > 0.1 ? 0.66 : w > 0.02 ? 0.2 : 0.05) || !clear(a, b, 2.5) || T.sample(T.path, a, b) > 0.05 || RACE.some(q => Math.hypot(q[0] - a, q[1] - b) < 9)) continue;
    const h = T.height(a, b), ny = T.normal(a, b)[1]; if (ny < 0.7) continue; if (open) { if (d > 30) out.push(['bush', a, h - 0.1, b, 0.5 + s * 0.4]); continue; }
    out.push([ny < 0.8 || h > 150 ? (s < 0.7 ? 'pine' : 'bush') : s < 0.46 ? 'broad' : s < 0.62 ? 'pine' : s < 0.7 ? 'blossom' : 'bush', a, h - 0.15, b, 0.75 + 0.9 * R.next() ** 1.6]); if (w > 0.06 && s < 0.7) out.push(['bush', a + 2.4, T.height(a + 2.4, b + 1.1) - 0.2, b + 1.1, 1 + R.next() * 0.6]);
  }
  return out;
}
export class Plants {
  group = new THREE.Group(); private kinds: { type: string; f: Field }[] = []; private sun = new Sight(0, 9); private turn = 0; private was = new THREE.Vector3(1e9); count = 0;
  constructor(all: Plant[], ph: Physics | null) {
    const mat = FLORA.mat(), dark = FLORA.depth(), by = new Map<string, Plant[]>(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), R = new RNG(77); for (const p of all) by.has(p[0]) ? by.get(p[0])!.push(p) : by.set(p[0], [p]); this.count = all.length;
    for (const [type, L] of by) {
      const D = FLORA.MODELS[type], hi = D.hi(), lo = D.lo(), size = (g: THREE.BufferGeometry) => (g.index ?? g.attributes.position).count, cells = new Map<string, Plant[]>(); for (const p of L) { const k = Math.floor(p[1] / PLOT) + ',' + Math.floor(p[3] / PLOT); cells.has(k) ? cells.get(k)!.push(p) : cells.set(k, [p]); if (ph && D.r && p[4] > 0.5) ph.add({ x: p[1], z: p[3], y0: p[2] - 1, y1: p[2] + D.h! * p[4], hw: D.r * p[4], hd: D.r * p[4], s: 0, c: 1, r: D.r * p[4], tag: 'tree' }); }
      hi.computeBoundingSphere(); const R0 = hi.boundingSphere!.center.length() + hi.boundingSphere!.radius, m = new Float32Array(L.length * 16), plots: Plot[] = [], box = new THREE.Box3(), v = new THREE.Vector3(); let at = 0;
      for (const c of cells.values()) { box.makeEmpty(); let big = 0; c.forEach((p, i) => { M.compose(v.set(p[1], p[2], p[3]), q.setFromEuler(e.set(0, R.next() * 6.28, 0)), new THREE.Vector3(p[4], p[4] * R.range(0.92, 1.12), p[4])).toArray(m, (at + i) * 16); box.expandByPoint(v); big = Math.max(big, p[4]); }); box.getCenter(v); plots.push({ x: v.x, y: v.y, z: v.z, r: box.min.distanceTo(box.max) / 2 + R0 * big, at, n: c.length, cx: v.x, cz: v.z, how: 2, on: 0, want: 0 }); at += c.length; }
      this.kinds.push({ type, f: new Field(m, plots, mat, dark, hi, size(hi) === size(lo) ? null : lo, this.group, forShadow, D.dark?.(), D.mid?.()) });
    }
  }
  /** Chooses what is drawn for this eye and this sun. Two lists a frame are written again, all of them after a jump. */
  look(E: Sight, sun: THREE.DirectionalLight, S: THREE.Vector3) {
    sun.updateMatrixWorld(); sun.target.updateMatrixWorld(); sun.shadow.updateMatrices(sun); const jump = Math.hypot(E.x - this.was.x, E.y - this.was.y, E.z - this.was.z) > 5; this.was.set(E.x, E.y, E.z); let spare = jump ? 99 : 2; this.turn++;
    for (let i = 0; i < this.kinds.length; i++) {
      const { type, f } = this.kinds[(i + this.turn) % this.kinds.length]; let list = false; for (const p of f.plots) { const d = Math.max(0, Math.hypot(p.x - E.x, p.z - E.z) - p.r), near = FINE[type] ?? 40, how = !f.far || d < near + (p.how < 1 ? 5 : 0) ? 0 : f.mid && d < MIDDLE + (p.how < 2 ? 6 : 0) ? 1 : 2, see = d < (SEEN[type] ?? 1e9) && E.sees(p.x, p.y + p.r * 0.3, p.z, p.r) > 0 ? 1 : 0, dark = d < (SHADE[type] ?? 110) && E.shaded(p.x, p.y, p.z, p.r, S) > 0 ? 2 : 0; p.want = see | dark; if (how !== p.how || p.want !== p.on) list = true; p.how = how; }
      if (list && spare-- > 0) { for (const p of f.plots) p.on = p.want; [f.near, f.mid, f.far].forEach((m, h) => { if (m) m.visible = f.fill(m, p => !!(p.on & 1) && p.how === h) > 0; }); f.shade!.castShadow = f.fill(f.shade!, p => !!(p.on & 2)) > 0; f.shade!.visible = false; }
    }
  }
}
void smooth;
