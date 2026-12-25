// The walls, the paving and the parapets of the great city: some eight stones of the kit, set down two and a half thousand times. They are kept as places in a list and drawn from one copy each, so three basins full of wall weigh a twentieth of what they would as one mesh, and there is nothing of them to be made while one walks.
import * as THREE from 'three';
import { Geo } from '../../../models/geo';
import { forShadow, type Kit } from '../../../models/kit';
import { stamp, stampPlain } from '../../../models/parts';
import type { Sight } from '../../../render/field';
import { poured, wallMat } from '../parts';
/** One stone in one colour: where it stands, sixteen numbers a copy, true metres. */
export interface Tile { name: string; tint: number[]; at: number[] }
export type Tiles = Map<string, Tile>;
const into = new WeakMap<Kit, Tiles>();
/** From here on `tile` puts what is set down with this kit into that list. */
export const tiled = (k: Kit, t: Tiles) => { into.set(k, t); return k; };
/** Like `k.part`, for the few parts that stand in long rows. */
export function tile(k: Kit, name: string, x: number, y: number, z: number, ry: number, s: number | [number, number, number], tint: number[]) { const t = into.get(k); if (!t) { k.part(name, x, y, z, ry, s, tint); return; } const id = name + tint.join(), g = k.g; let q = t.get(id); if (!q) t.set(id, (q = { name, tint, at: [] })); g.push(x, y, z, ry, 0, 0, s); q.at.push(...g.m.elements); g.pop(); }
/** Lies flat: throws no shadow that anybody could see. */
const FLAT = new Set(['flags', 'setts', 'quayrim']), CELL = 16, NEAR = 38, BACK = 0.07, SHADE = 105;
interface Cell { x: number; y: number; z: number; r: number; of: number[]; how: number }
interface Row { t: Tile; cells: Cell[]; near: THREE.InstancedMesh; far: THREE.InstancedMesh; dark: THREE.InstancedMesh | null; stale: boolean }
export class Tiling {
  group = new THREE.Group(); private rows: Row[] = []; count = 0;
  constructor(tiles: Tiles, private base: { x: number; z: number }) {
    const I = new THREE.Matrix4(), N = new THREE.Matrix3(), mk = (g: THREE.BufferGeometry, n: number) => { const o = new THREE.InstancedMesh(g, wallMat(), n); o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.frustumCulled = false; o.receiveShadow = true; o.count = 0; o.visible = false; o.position.set(base.x, 0, base.z); this.group.add(o); return o; };
    for (const t of tiles.values()) {
      const n = t.at.length / 16, full = [new Geo(), new Geo(), new Geo(), new Geo()], few = new Geo(), by = new Map<string, Cell>(); stamp(full, t.name, I, N, t.tint); stampPlain(few, t.name, I, N, t.tint); const A = poured(full[0]), B = poured(few); this.count += n;
      for (let i = 0; i < n; i++) { const x = t.at[i * 16 + 12], y = t.at[i * 16 + 13], z = t.at[i * 16 + 14], k = Math.floor(x / CELL) + ',' + Math.floor(z / CELL) + ',' + Math.floor(y / 12); let c = by.get(k); if (!c) by.set(k, (c = { x: 0, y: 0, z: 0, r: 0, of: [], how: -1 })); c.of.push(i); c.x += x; c.y += y; c.z += z; }
      A.computeBoundingSphere(); const S = A.boundingSphere!, own = S.center.length() + S.radius; for (const c of by.values()) { const m = c.of.length; c.x /= m; c.y /= m; c.z /= m; for (const i of c.of) c.r = Math.max(c.r, Math.hypot(t.at[i * 16 + 12] - c.x, t.at[i * 16 + 13] - c.y, t.at[i * 16 + 14] - c.z) + own); }
      this.rows.push({ t, cells: [...by.values()], near: mk(A, n), far: mk(B, n), dark: FLAT.has(t.name) ? null : forShadow(mk(B, n)), stale: true });
    }
  }
  /** Chooses for this eye which stretches are in the picture and how finely. A list is written again only when something in it has changed. */
  look(E: Sight, sun: THREE.Vector3) {
    for (const q of this.rows) {
      for (const c of q.cells) { const d = Math.hypot(c.x - E.x, c.y - E.y, c.z - E.z) - c.r, near = d < NEAR * ((c.how & 3) === 1 ? 1 : 1 - BACK), now = (E.sees(c.x, c.y, c.z, c.r) > 0 ? (near ? 1 : 2) : 0) | (q.dark && d < SHADE && E.shaded(c.x, c.y, c.z, c.r, sun) > 0 ? 4 : 0); if (now !== c.how) { c.how = now; q.stale = true; } }
      if (!q.stale) continue; q.stale = false; this.fill(q.near, q, h => (h & 3) === 1); this.fill(q.far, q, h => (h & 3) === 2); if (q.dark) { this.fill(q.dark, q, h => (h & 4) !== 0); q.dark.castShadow = q.dark.count > 0; q.dark.visible = false; }
    }
  }
  private fill(m: THREE.InstancedMesh, q: Row, want: (how: number) => boolean) { const a = m.instanceMatrix.array as Float32Array, at = q.t.at; let n = 0; for (const c of q.cells) if (want(c.how)) for (const i of c.of) { const o = n * 16, s = i * 16; for (let k = 0; k < 16; k++) a[o + k] = at[s + k]; a[o + 12] -= this.base.x; a[o + 14] -= this.base.z; n++; } m.count = n; m.visible = n > 0; if (n) { m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, n * 16); m.instanceMatrix.needsUpdate = true; } }
}
