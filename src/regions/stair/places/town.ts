// All houses of the city as they are drawn: one list for each stamp, form and surface, however many houses there are. Close to the eye a house has its full form, further off a plain one, and beyond 160 m a small one (docs/world/stair-kit.md).
import * as THREE from 'three';
import { forShadow, MATS } from '../../../models/kit';
import type { Sight } from '../../../render/field';
import { houseGeo, LIMES, STAMPS, wallMat, wallTop, type Form } from '../parts';
import type { House } from './plan';
/** From where on a house is drawn plainer, and how much of that has to be walked back before it is drawn finely again. */
export const SWAP = { near: 32, middle: 160, back: 0.06, shade: 105 };
const FORMS: Form[] = ['near', 'middle', 'far'];
interface List { solid: THREE.InstancedMesh; win: THREE.InstancedMesh | null }
export class Town {
  group = new THREE.Group(); private at: Float32Array; private rgb: Float32Array; private how: Int8Array; private want: Int8Array; private of: number[][] = STAMPS.map(() => []); private lists: List[][] = []; private dark: THREE.InstancedMesh[] = []; private stale = new Set<number>(); private high: number[]; triangles = 0;
  constructor(public houses: House[], private base: { x: number; z: number }, wash: (i: number) => readonly number[] = () => [1, 1, 1]) {
    const n = houses.length, M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(); this.at = new Float32Array(n * 16); this.rgb = new Float32Array(n * 3); this.how = new Int8Array(n).fill(-1); this.want = new Int8Array(n).fill(2); this.high = houses.map(h => (wallTop(h.id) + 4.1) / 2);
    houses.forEach((h, i) => { M.compose(p.set(h.x - base.x, h.y, h.z - base.z), q.setFromAxisAngle(Y, h.ry), one).toArray(this.at, i * 16); const w = wash(i); this.rgb.set(LIMES[h.lime].map((v, c) => v * w[c]), i * 3); this.of[STAMPS.indexOf(h.id)].push(i); });
    const mk = (g: THREE.BufferGeometry, m: THREE.Material, c: number) => { const o = new THREE.InstancedMesh(g, m, Math.max(1, c)); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, c) * 3), 3); o.instanceColor.setUsage(THREE.DynamicDrawUsage); o.frustumCulled = false; o.receiveShadow = true; o.count = 0; o.visible = false; o.position.set(base.x, 0, base.z); this.group.add(o); return o; };
    STAMPS.forEach((id, s) => { const c = this.of[s].length; this.lists.push(FORMS.map(f => { const g = houseGeo(id, f); return { solid: mk(g.solid, wallMat(), f === 'near' ? Math.min(c, 24) : c), win: g.win.attributes.position.count ? mk(g.win, MATS.win, f === 'near' ? Math.min(c, 24) : c) : null }; })); this.dark.push(forShadow(mk(houseGeo(id, 'middle').solid, wallMat(), Math.min(c, 64)))); });
  }
  /** Chooses for this eye which houses are in the picture and how finely. Lists are written again only where something has changed. */
  look(E: Sight, sun: THREE.Vector3) {
    const S = SWAP; for (let i = 0; i < this.houses.length; i++) {
      const h = this.houses[i], d = Math.hypot(h.x - E.x, h.y + 4 - E.y, h.z - E.z) - 5, was = this.how[i] < 0 ? 2 : this.how[i] & 3, y = h.y + this.high[i], sees = E.sees(h.x, y, h.z, this.high[i] + 3) > 0; const f = d < S.near * (was === 0 ? 1 : 1 - S.back) ? 0 : d < S.middle * (was <= 1 ? 1 : 1 - S.back) ? 1 : 2, dark = d < S.shade && E.shaded(h.x, y, h.z, this.high[i] + 3, sun) > 0, now = f | (sees ? 4 : 0) | (dark ? 8 : 0); if (now !== this.how[i]) { this.how[i] = now; this.stale.add(STAMPS.indexOf(h.id)); }
    }
    for (const s of this.stale) { this.lists[s].forEach((l, f) => { this.fill(l.solid, this.of[s], i => (this.how[i] & 7) === (f | 4)); if (l.win) this.fill(l.win, this.of[s], i => (this.how[i] & 7) === (f | 4)); }); this.fill(this.dark[s], this.of[s], i => (this.how[i] & 8) !== 0); this.dark[s].castShadow = this.dark[s].count > 0; this.dark[s].visible = false; } this.stale.clear();
  }
  private fill(m: THREE.InstancedMesh, of: number[], want: (i: number) => boolean) { const a = m.instanceMatrix.array as Float32Array, c = m.instanceColor!.array as Float32Array, max = a.length / 16; let n = 0; for (const i of of) if (n < max && want(i)) { a.set(this.at.subarray(i * 16, i * 16 + 16), n * 16); c.set(this.rgb.subarray(i * 3, i * 3 + 3), n * 3); n++; } m.count = n; m.visible = n > 0; if (n) { m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, n * 16); m.instanceMatrix.needsUpdate = true; m.instanceColor!.clearUpdateRanges(); m.instanceColor!.addUpdateRange(0, n * 3); m.instanceColor!.needsUpdate = true; } }
}
