// All houses of the city as they are drawn: one list for each stamp, however many houses there are. Close to the eye a house has its full form, further off a plain one, and beyond 120 m a small one (docs/world/stair-kit.md).
import * as THREE from 'three';
import { MATS } from '../../../models/kit';
import { Joint, rows, type Many, type Rows } from '../../../render/copies';
import { bareOf, geoOf, houseGeo, LIMES, STAMPS, wallMat, wares, wrapped, type Bare, type Form } from '../parts';
import { BASINS, FRAMES, headRow, housesOf, ROWS, rowsOf, type House } from './plan';
/** Up to where a house is drawn finely, and plainly, and throws a shadow: metres from the edge of the ball round it. */
export const SWAP = { near: 27, middle: 113, shade: 100 };
const FORMS: Form[] = ['near', 'middle', 'far'], known = new Map<number, House[]>();
/** The houses of a basin, always the same ones. */
export const homesOf = (n: number) => { let q = known.get(n); if (!q) known.set(n, (q = [...housesOf(n === 4 ? ROWS : rowsOf(n), FRAMES[n - 1]), ...headRow(n)])); return q; };
/** Every house of the city with the basin it stands in, Breadwater's first. */
export const homes = () => [4, 3, 5, ...BASINS.map(b => b.n).filter(n => n < 3 || n > 5)].flatMap(n => homesOf(n).map(h => ({ h, n })));
/** One stamp: where it stands, in which colours, and its three forms as walls and panes. */
export interface Street { rows: Rows; forms: { solid: Bare; win: Bare | null }[] }
/** All houses in their small form, each where it stands: beyond 113 m they are one mesh for the walls and one for the panes (`Joint`), not two for every stamp. `ends`: where the corners of a house begin. */
export interface Distant { solid: Bare; win: Bare; ends: [Uint32Array, Uint32Array] }
/** The same geometry again and again, turned, set down and tinted. */
function strewn(S: Street[], pick: (s: Street) => Bare | null, tinted: boolean): [Bare, Uint32Array] {
  const all = S.reduce((n, s) => n + s.rows.at.length / 16, 0), ends = new Uint32Array(all + 1), n = S.reduce((q, s) => q + (s.rows.at.length / 16) * ((pick(s)?.p.length ?? 0) / 3), 0), O: Bare = { p: new Float32Array(n * 3), n: new Int8Array(n * 4), c: new Uint16Array(n * 4) }; let v = 0, h = 0;
  for (const s of S) { const g = pick(s), M = s.rows.at, T = s.rows.tint; for (let i = 0; i < M.length / 16; i++) { const m = M.subarray(i * 16, i * 16 + 16); for (let k = 0; g && k < g.p.length / 3; k++, v++) for (let q = 0; q < 3; q++) { O.p[v * 3 + q] = m[q] * g.p[k * 3] + m[4 + q] * g.p[k * 3 + 1] + m[8 + q] * g.p[k * 3 + 2] + m[12 + q]; O.n[v * 4 + q] = Math.round(m[q] * g.n[k * 4] + m[4 + q] * g.n[k * 4 + 1] + m[8 + q] * g.n[k * 4 + 2]); O.c[v * 4 + q] = Math.min(65535, g.c[k * 4 + q] * (tinted && T ? T[i * 3 + q] : 1)); } ends[++h] = v; } } return [O, ends];
}
export function distant(S: Street[]): Distant { const [solid, a] = strewn(S, s => s.forms[2].solid, true), [win, b] = strewn(S, s => s.forms[2].win, true); return { solid, win, ends: [a, b] }; }
/** Worked out where nobody waits for it. `mid`: the place the engine draws them round. `wash`: how a basin's walls lean to a colour of its own. */
export function* streets(mid: { x: number; z: number }, wash: (n: number) => readonly number[]): Generator<void, Street[]> {
  const all = homes(), M = new THREE.Matrix4(), out: Street[] = []; for (const id of STAMPS) {
    const own = all.filter(q => q.h.id === id); if (!own.length) continue; const at: number[] = [], tint: number[] = []; for (const { h, n } of own) { M.makeRotationY(h.ry).setPosition(h.x, h.y, h.z); at.push(...M.elements); const w = wash(n); tint.push(...LIMES[h.lime].map((v, c) => v * w[c])); }
    const geo = FORMS.map(f => houseGeo(id, f)); geo[1].solid.computeBoundingSphere(); const { center: c, radius } = geo[1].solid.boundingSphere!; out.push({ rows: rows(at, [c.x, c.y, c.z, radius], 0, tint, mid), forms: geo.map(g => ({ solid: bareOf(g.solid), win: g.win.attributes.position.count ? bareOf(g.win) : null })) }); yield;
  }
  return out;
}
/** The same in the page, as `Here.many` takes it. */
export const many = (S: Street[], D: Distant): Many[] => { const of = new Joint([{ geo: wrapped(D.solid), mat: wallMat(), ends: D.ends[0] }, { geo: wrapped(D.win), mat: MATS.win, ends: D.ends[1] }]), to = [SWAP.near, SWAP.middle]; let from = 0; return S.map(({ rows, forms }) => { const F = forms.slice(0, 2).map(f => ({ solid: wrapped(f.solid), win: f.win && wrapped(f.win) })), first = from; from += rows.at.length / 16; return { rows, forms: [...F.map((f, i) => ({ to: to[i], bits: [{ geo: f.solid, mat: wallMat() }, ...(f.win ? [{ geo: f.win, mat: MATS.win }] : [])] })), { to: Infinity, bits: [] }], dark: { geo: F[1].solid, mat: wallMat(), to: SWAP.shade }, joint: { of, from: first } }; }); };
/** What stands in the open fronts, one list for each kind: only as near as a house is drawn finely, and nothing beyond. */
export function* fronts(mid: { x: number; z: number }): Generator<void, Street[]> {
  const out: Street[] = [], M = new THREE.Matrix4(), L = new THREE.Matrix4(); for (const n of ['waresA', 'waresB', 'waresC']) { const at: number[] = [], tint: number[] = []; for (const { h } of homes()) for (const [part, x, y, z, ry] of wares(h.id)) if (part === n) { M.makeRotationY(h.ry).setPosition(h.x, h.y, h.z).multiply(L.makeRotationY(ry).setPosition(x, y, z)); at.push(...M.elements); tint.push(1, 1, 1); } const g = geoOf([[n, 0, 0, 0, 0]]).solid; g.computeBoundingSphere(); const { center: c, radius } = g.boundingSphere!; out.push({ rows: rows(at, [c.x, c.y, c.z, radius], 0, tint, mid), forms: [{ solid: bareOf(g), win: null }] }); yield; }
  return out;
}
export const laid = (S: Street[]): Many[] => S.map(({ rows, forms: [f] }) => ({ rows, forms: [{ to: SWAP.near, bits: [{ geo: wrapped(f.solid), mat: MATS.solid }] }, { to: Infinity, bits: [] }] }));
