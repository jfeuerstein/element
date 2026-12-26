// The walls, the paving and the parapets of the great city: some eight stones of the kit, set down two and a half thousand times. They all go into one kit as places in a list (`Kit.many`) and are drawn from one copy each, so three basins full of wall weigh a twentieth of what they would as one mesh.
import type { Kit } from '../../../models/kit';
const into = new WeakMap<Kit, Kit>();
/** From here on `tile` puts what is set down with this kit into that one, which holds nothing else. */
export const tiled = (k: Kit, walls: Kit) => { into.set(k, walls); return k; };
/** Like `k.part`, for the few parts that stand in long rows. */
export function tile(k: Kit, name: string, x: number, y: number, z: number, ry: number, s: number | [number, number, number], tint: number[]) { const w = into.get(k); if (!w) { k.part(name, x, y, z, ry, s, tint); return; } w.g.m.copy(k.g.m); w.g.nm.copy(k.g.nm); w.many(name, x, y, z, ry, s, tint); }
