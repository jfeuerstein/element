// All houses of the city as they are drawn: one list for each stamp, however many houses there are. Close to the eye a house has its full form, further off a plain one, and beyond 120 m a small one (docs/world/stair-kit.md).
import * as THREE from 'three';
import { MATS } from '../../../models/kit';
import { rows, type Many, type Rows } from '../../../render/copies';
import { bareOf, houseGeo, LIMES, STAMPS, wallMat, wrapped, type Bare, type Form } from '../parts';
import { BASINS, FRAMES, housesOf, ROWS, rowsOf, type House } from './plan';
/** Up to where a house is drawn finely, and plainly, and throws a shadow: metres from the edge of the ball round it. */
export const SWAP = { near: 27, middle: 113, shade: 100 };
const FORMS: Form[] = ['near', 'middle', 'far'], known = new Map<number, House[]>();
/** The houses of a basin, always the same ones. */
export const homesOf = (n: number) => { let q = known.get(n); if (!q) known.set(n, (q = housesOf(n === 4 ? ROWS : rowsOf(n), FRAMES[n - 1]))); return q; };
/** Every house of the city with the basin it stands in, Breadwater's first. */
export const homes = () => [4, 3, 5, ...BASINS.map(b => b.n).filter(n => n < 3 || n > 5)].flatMap(n => homesOf(n).map(h => ({ h, n })));
/** One stamp: where it stands, in which colours, and its three forms as walls and panes. */
export interface Street { rows: Rows; forms: { solid: Bare; win: Bare | null }[] }
/** Worked out where nobody waits for it. `mid`: the place the engine draws them round. `wash`: how a basin's walls lean to a colour of its own. */
export function* streets(mid: { x: number; z: number }, wash: (n: number) => readonly number[]): Generator<void, Street[]> {
  const all = homes(), M = new THREE.Matrix4(), out: Street[] = []; for (const id of STAMPS) {
    const own = all.filter(q => q.h.id === id); if (!own.length) continue; const at: number[] = [], tint: number[] = []; for (const { h, n } of own) { M.makeRotationY(h.ry).setPosition(h.x, h.y, h.z); at.push(...M.elements); const w = wash(n); tint.push(...LIMES[h.lime].map((v, c) => v * w[c])); }
    const geo = FORMS.map(f => houseGeo(id, f)); geo[1].solid.computeBoundingSphere(); const { center: c, radius } = geo[1].solid.boundingSphere!; out.push({ rows: rows(at, [c.x, c.y, c.z, radius], 0, tint, mid), forms: geo.map(g => ({ solid: bareOf(g.solid), win: g.win.attributes.position.count ? bareOf(g.win) : null })) }); yield;
  }
  return out;
}
/** The same in the page, as `Here.many` takes it. */
export const many = ({ rows, forms }: Street): Many => { const F = forms.map(f => ({ solid: wrapped(f.solid), win: f.win && wrapped(f.win) })), to = [SWAP.near, SWAP.middle, Infinity]; return { rows, forms: F.map((f, i) => ({ to: to[i], bits: [{ geo: f.solid, mat: wallMat() }, ...(f.win ? [{ geo: f.win, mat: MATS.win }] : [])] })), dark: { geo: F[1].solid, mat: wallMat(), to: SWAP.shade } }; };
