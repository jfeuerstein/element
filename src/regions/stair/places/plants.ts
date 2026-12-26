// Trees, bushes and pots that a place of the city asks for by name and spot: on terraces, in the gardens over the right bank, in the open weir of the Twelfth. They are the game's own plants (render/flora.ts) in its own lists (render/field.ts); what grows on the ground of the country is not here.
import * as THREE from 'three';
import { RNG } from '../../../core/math';
import { forShadow } from '../../../models/kit';
import { Field, type Plot, type Sight } from '../../../render/field';
import { FLORA } from '../../../render/flora';
import type { Plant } from './dress';
const PLOT = 40, FINE: Record<string, number> = { tuft: 26, flower: 30, bush: 34, broad: 46, pine: 46, blossom: 50 }, SEEN: Record<string, number> = { tuft: 150, flower: 190, reed: 260, bush: 420 }, MIDDLE = 130, SHADE: Record<string, number> = { tuft: 0, flower: 34, bush: 60 };
export class Plants {
  group = new THREE.Group(); private kinds: { type: string; f: Field }[] = []; private was = new THREE.Vector3(1e9); private turn = 0;
  private constructor() {}
  /** One kind at a step. `mid`: numbers are counted from there. */
  static *make(all: Plant[], mid: { x: number; z: number }): Generator<void, Plants> {
    const P = new Plants(), mat = FLORA.mat(), dark = FLORA.depth(), by = new Map<string, Plant[]>(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), R = new RNG(77); P.group.position.set(mid.x, 0, mid.z); for (const p of all) by.has(p[0]) ? by.get(p[0])!.push(p) : by.set(p[0], [p]);
    for (const [type, L] of by) {
      const D = FLORA.MODELS[type], hi = D.hi(), lo = D.lo(), size = (g: THREE.BufferGeometry) => (g.index ?? g.attributes.position).count, cells = new Map<string, Plant[]>(); for (const p of L) { const k = Math.floor(p[1] / PLOT) + ',' + Math.floor(p[3] / PLOT); cells.has(k) ? cells.get(k)!.push(p) : cells.set(k, [p]); } yield;
      if (!hi.boundingSphere) hi.computeBoundingSphere(); const R0 = hi.boundingSphere!.center.length() + hi.boundingSphere!.radius, m = new Float32Array(L.length * 16), plots: Plot[] = [], box = new THREE.Box3(), v = new THREE.Vector3(); let at = 0;
      for (const c of cells.values()) { box.makeEmpty(); let big = 0; c.forEach((p, i) => { M.compose(v.set(p[1] - mid.x, p[2], p[3] - mid.z), q.setFromEuler(e.set(0, R.next() * 6.28, 0)), new THREE.Vector3(p[4], p[4] * R.range(0.92, 1.12), p[4])).toArray(m, (at + i) * 16); box.expandByPoint(v); big = Math.max(big, p[4]); }); box.getCenter(v); const x = v.x + mid.x, z = v.z + mid.z; plots.push({ x, y: v.y, z, r: box.min.distanceTo(box.max) / 2 + R0 * big, at, n: c.length, cx: x, cz: z, how: 2, on: 0, want: 0 }); at += c.length; }
      P.kinds.push({ type, f: new Field(m, plots, mat, dark, hi, size(hi) === size(lo) ? null : lo, P.group, forShadow, D.dark?.(), D.mid?.()) }); yield;
    }
    return P;
  }
  /** Chooses what is drawn for this eye and this sun. Two lists a frame are written again, all of them after a jump. */
  look(E: Sight, S: THREE.Vector3) {
    const jump = Math.hypot(E.x - this.was.x, E.y - this.was.y, E.z - this.was.z) > 5; this.was.set(E.x, E.y, E.z); let spare = jump ? 99 : 2; this.turn++;
    for (let i = 0; i < this.kinds.length; i++) {
      const { type, f } = this.kinds[(i + this.turn) % this.kinds.length]; let list = false; for (const p of f.plots) { const d = Math.max(0, Math.hypot(p.x - E.x, p.z - E.z) - p.r), near = FINE[type] ?? 40, how = !f.far || d < near + (p.how < 1 ? 5 : 0) ? 0 : f.mid && d < MIDDLE + (p.how < 2 ? 6 : 0) ? 1 : 2, see = d < (SEEN[type] ?? 1e9) && E.sees(p.x, p.y + p.r * 0.3, p.z, p.r) > 0 ? 1 : 0, dark = d < (SHADE[type] ?? 110) && E.shaded(p.x, p.y, p.z, p.r, S) > 0 ? 2 : 0; p.want = see | dark; if (how !== p.how || p.want !== p.on) list = true; p.how = how; }
      if (list && spare-- > 0) { for (const p of f.plots) p.on = p.want; /* a list is filled from the blocks that are said to be in it (field.ts) */ for (const b of f.blocks) b.hot = b.plots.some(p => p.on > 0); [f.near, f.mid, f.far].forEach((m, h) => { if (m) m.visible = f.fill(m, p => !!(p.on & 1) && p.how === h) > 0; }); if (f.shade) { f.shade.castShadow = f.fill(f.shade, p => !!(p.on & 2)) > 0; f.shade.visible = false; } }
    }
  }
}
