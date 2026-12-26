// Whoever stands in a higher basin looks out over the edge of its terrace, and what lies low behind the lock wall is not seen. It is not drawn then: from the quays of the Fifth and the Sixth that is a good third of all there is to draw.
import type { BufferAttribute, BufferGeometry, Object3D } from 'three';
import type { Here } from '../../../world/contract';
import { FRAMES, LOCK, QUAY, THICK } from './plan';
import { weirOf } from './wet';
/** The walls below the Sixth and below the Fifth. `z`: a line on the terrace, which nothing sees through from above. In the bays of the weir one sees through as far down as the water; in the lock one of the two gates is always shut, and reaches a metre over the water. */
const WALLS = [6, 5].map(n => { const f = FRAMES[n - 1], w = weirOf(n), lx = LOCK.x0 + (n === 5 ? 0 : (f.b.wide - 220) * 0.3); return { f, z: f.b.len / 2 + THICK - 2.5, top: f.b.level + QUAY - 0.15, gaps: [[w.x0 - 1, w.x1 + 1, f.b.level], [lx - 1, lx + 20, f.b.level + 0.8]] }; });
type Eye = { x: number; y?: number; z: number };
/** One wall and one box behind it: `u0` to `u1` across the river, `w` down the river as far as it goes, `top` its height. */
function behind(W: (typeof WALLS)[number], eye: Eye, near: number, u0: number, u1: number, w: number, top: number) {
  const [u, v] = W.f.into(eye.x, eye.z), y = eye.y!; if (y < W.top + 0.7 || v > W.z - 8 || near < W.z - 2) return false; const s = (W.z - v) / (w - v), a = Math.min(u + (u0 - u) * s, u + (u0 - u) * ((W.z - v) / Math.max(near - v, W.z - v))), b = Math.max(u + (u1 - u) * s, u + (u1 - u) * ((W.z - v) / Math.max(near - v, W.z - v))); let most = W.top; for (const [p, q, h] of W.gaps) if (a < q && b > p) most = Math.min(most, h); return y + (top - y) * s < most;
}
/** True if all of a thing that reaches up to `top` and out to `r` is hidden so. */
export function low(eye: Eye, x: number, z: number, r: number, top: number) { if (eye.y === undefined) return false; for (const W of WALLS) { const [u, w] = W.f.into(x, z); if (behind(W, eye, w - r, u - r, u + r, w + r, top)) return true; } return false; }
/** The same for what is as wide as a basin and stands still: measured once, corner by corner. */
export class Veil {
  private of: { o: Object3D; box: number[][]; top: number; hid: boolean }[] = [];
  static *over(here: Pick<Here, 'kit' | 'mid'>, kits: string[]): Generator<void, Veil> {
    const V = new Veil(); /* whatever moves has a name of its own, and is asked for in `Faint` */ for (const id of kits.filter(k => /^(stair|city)\./.test(k))) { const o = here.kit(id).mesh, box = WALLS.map(() => [Infinity, Infinity, -Infinity, -Infinity]), had = new Set<unknown>(); let top = -Infinity; const { x: X, z: Z } = o.position;
      const L: BufferGeometry[] = []; o.traverse(q => { const g = (q as { geometry?: BufferGeometry }).geometry; if (g?.attributes.position && !(q as { isInstancedMesh?: boolean }).isInstancedMesh) L.push(g); else if (g) top = Infinity; });
      for (const g of L) { const a = (g.attributes.position as BufferAttribute).array; if (had.has(a)) continue; had.add(a); for (let i = 0; i < a.length; i += 3) { if (a[i + 1] > top) top = a[i + 1]; for (let k = 0; k < WALLS.length; k++) { const [u, w] = WALLS[k].f.into(a[i] + X, a[i + 2] + Z), b = box[k]; if (u < b[0]) b[0] = u; if (w < b[1]) b[1] = w; if (u > b[2]) b[2] = u; if (w > b[3]) b[3] = w; } } yield; }
      if (top < 1e6) V.of.push({ o, box, top, hid: false }); } return V;
  }
  look(eye: Eye) { for (const q of this.of) { const { o, box, top } = q; let hid = false; for (let k = 0; k < WALLS.length && !hid; k++) { const [a, c, b, d] = box[k]; hid = behind(WALLS[k], eye, c, a, b, d, top); } /* the engine hides what lies behind one's back, and shows it again: not here */ if (hid) o.visible = false; else if (q.hid) o.visible = true; q.hid = hid; } }
}
