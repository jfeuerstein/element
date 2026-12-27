import { spline } from '../core/math';
import { HALF, ROADS } from './layout';
import { CELL, N, Terrain, type Said, type Want } from './terrain';

/** A rectangle of ground as floats: heights, paint, and the level of rivers (-99 where there is none). */
export interface Raw { i0: number; j0: number; ni: number; nj: number; h: Float32Array; sand: Float32Array; field: Float32Array; path: Float32Array; wood: Float32Array; fresh: Float32Array }
export const LAYERS = ['h', 'sand', 'field', 'path', 'wood', 'fresh'] as const;
export const raw = (i0: number, j0: number, ni: number, nj: number): Raw => { const a = () => new Float32Array(ni * nj); return { i0, j0, ni, nj, h: a(), sand: a(), field: a(), path: a(), wood: a(), fresh: a().fill(-99) }; };

const want = (f: (on: (i: number, j: number) => void) => void): Want => { const w = { need: new Uint8Array(N * N), from: new Int16Array(N).fill(N), to: new Int16Array(N).fill(-1) }; f((i, j) => { w.need[j * N + i] = 1; if (i < w.from[j]) w.from[j] = i; if (i > w.to[j]) w.to[j] = i; }); return w; };
let said: Said | null = null;
/** Asks once, only at the points under roads and river, for the heights those two read. Has to be done before the first part and takes about an eighth of the time of the whole delta. */
export function survey(): Said {
  if (said) return said; const note: Said = { list: [], at: 0, note: true };
  new Terrain(want(on => { const at = (x: number, z: number) => { const i = Math.min(N - 2, Math.max(0, Math.floor((x + HALF) / CELL))), j = Math.min(N - 2, Math.max(0, Math.floor((z + HALF) / CELL))); on(i, j); on(i + 1, j); on(i, j + 1); on(i + 1, j + 1); }; for (const r of ROADS) for (const p of spline(r.pts, 4)) at(p[0], p[1]); for (let z = -HALF; z < -500; z += CELL) for (let x = 54; x < 106; x += CELL) at(x, z); /* the river from the edge to the lip of its fall, with the five metres on either side that decide its level (river.ts) */ }), note);
  return (said = { list: Float64Array.from(note.list), at: 0, note: false });
}
function part(w: Want): Terrain { const s = survey(); s.at = 0; const t = new Terrain(w, s); if (s.at !== s.list.length) throw new Error('the delta is made in another order than it was surveyed in'); return t; }
const layers = (t: Terrain) => [t.h, t.sand, t.field, t.path, t.wood, t.riverLevel];
/** The delta from point i0, j0 on (0, 0 is its north-west corner, 640 its last), ni by nj points. What a worker makes a tile of it from. */
export function delta(i0: number, j0: number, ni: number, nj: number): Raw {
  const t = part(want(on => { /* and four points beyond on every side: a terrace asks whether a road or a yard is that near (Terrain.terraces) */ for (let j = Math.max(0, j0 - 4); j < Math.min(N, j0 + nj + 4); j++) for (let i = Math.max(0, i0 - 4); i < Math.min(N, i0 + ni + 4); i++) on(i, j); })), o = raw(i0, j0, ni, nj); layers(t).forEach((a, l) => { for (let j = 0; j < nj; j++) o[LAYERS[l]].set(a.subarray((j + j0) * N + i0, (j + j0) * N + i0 + ni), j * ni); }); return o;
}
/** The outermost points of the delta on all four sides, `wide` deep, in arrays of the full size: whatever lies beside it goes on from there. */
export function rim(wide = 2): Raw { const t = part(want(on => { for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (i < wide || j < wide || i >= N - wide || j >= N - wide) on(i, j); else i = N - wide - 1; })); return { i0: 0, j0: 0, ni: N, nj: N, h: t.h, sand: t.sand, field: t.field, path: t.path, wood: t.wood, fresh: t.riverLevel }; }
