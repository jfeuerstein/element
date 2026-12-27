// The building kit of the Stair Country, modelled in tools/blender/props/stair. Rows: how the houses are put together, and how high one stands on their roofs. What fits on what is written in docs/world/stair-kit.md.
import * as THREE from 'three';
import { Geo } from '../../models/geo';
import { MATS, type Kit } from '../../models/kit';
import { addPack, dropPack, stamp, type Pack } from '../../models/parts';
import type { Over } from '../../models/rooftop';
import type { Solid } from '../../world/contract';
import type { Col } from '../../world/physics';
import { inkMat } from '../../render/ink';
import { FLOOR_PARS, floors as drawn } from './floors';
import * as PACK from './parts.data';
/** For `Region.packs`: the engine puts it where everybody finds it, and takes it away again. */
export const PACKS = { stair: PACK as Pack };
/** The same for whoever has no engine round him: tests and the stage. */
export const loadStair = async () => addPack('stair', PACK as Pack), leaveStair = () => dropPack('stair');

/** The upper floors of each house from below, one letter each: A an open gallery, B a store with a loading door, C the long window, E, F and G the shut houses of the Twelfth, one house in three paints. The far forms are modelled from this same row. */
export const UPPER = { A: ['', 'A', 'CA', 'ACA', 'CAAC'], B: ['', 'B', 'BB', 'BAB', 'BBAB'], C: ['', 'C', 'CA', 'AAC', 'ACAA'], K: ['CD'], E: ['', 'E', 'EE'], F: ['', 'E'], G: ['E'] } as Record<string, string[]>;
/** Every basin has one glaze: the first on ridges and the ends of the tiles, the second on doors, shutters and cloth. Everything else on a house keeps to stone and timber. */
export const GLAZES = { /** honey and crust */ fourth: [0xb0862c, 0x88603a] } as const, /** what hangs over the counters and rails, one for each stamp in turn */ CLOTHS = [0xb0523a, 0x3a6478, 0xe6d3a0, 0xb58a2c, 0x5c8460] as const, LIME = 0xd8cfb9;
/** What the shutters of the empty houses are painted with, every spring anew: the boards, and lighter the battens. */
const PAINT: Record<string, [boards: number, battens: number]> = { E1: [0x54807f, 0x8aaba4], E2: [0x5b7690, 0x93a7b4], E3: [0x54807f, 0x8aaba4], F1: [0xa3614a, 0xc79378], F2: [0x6d875c, 0x9db08a], G2: [0xa3614a, 0xc79378] }; /** nobody lives there */ export const isShut = (id: string) => 'EFG'.includes(id[0]);
/** Five limes. A house is stamped in plain lime and each copy is multiplied by one of these, so timber and roof turn a shade with the wall. */
export const LIMES = [[1.02, 1, 0.94], [1.02, 0.93, 0.78], [0.86, 0.93, 0.95], [1.02, 0.88, 0.8], [0.9, 0.95, 0.83]] as const;
export const STAMPS = Object.entries(UPPER).flatMap(([k, u]) => u.map(f => k + (f.length + 1))); export type Form = 'near' | 'middle' | 'far';
/** Metres: a quay floor, an upper floor, how far the first of them stands out, the front of the lowest floor from the middle of the house. */
export const Q = 3.2, UP = 2.6, JETTY = 0.45, FRONT = 4.5;
/** The two roofs as in m_house.py: half their width and depth, where their middle lies, their height, the foot of their tiles, how far their corners are lifted. G is sloped on all four sides: V half the length of its upper part, G where its small gables stand. */
export const ROOF_E = { W: 3.3, D: 5.55, z: 0.3, h: 3.25, y: -0.24, L: 0.48 }, ROOF_G = { W: 3.42, D: 5.55, z: 0.3, h: 3.25, y: -0.24, L: 0.66, V: 2.15, G: 1.95 };
const rise = (t: number) => 0.72 * t + 0.28 * t * t, BACK = 0.09;
/** How high the tiles lie over the top of the wall; x, z from the middle of the roof. */
export const overE: Over = (x, z) => { const r = ROOF_E, t = Math.max(0, 1 - Math.abs(z) / r.D); return r.y + r.h * rise(t) + r.L * Math.abs(x / r.W) ** 2.5 * (1 - 0.22 * t) + BACK; };
export const overG: Over = (x, z) => { const r = ROOF_G, ax = Math.abs(x), az = Math.abs(z), dz = r.D - az, dx = r.W - ax, d = Math.max(0, ax > r.V ? Math.min(dz, dx) : dz), u = dz <= dx || ax <= r.V ? ax / Math.max(r.W - d, 0.01) : az / Math.max(r.D - d, 0.01), k = Math.max(0, 1 - d / 1.9); return r.y + r.h * rise(d / r.D) + r.L * k * k * Math.min(1, u) ** 4 + 0.2 * (ax / r.V) ** 2.5 * (1 - k) + BACK; };
export const floors = (id: string) => UPPER[id[0]].find(u => u.length === +id[1] - 1)!, wallTop = (id: string) => Q + UP * (+id[1] - 1), /** a tall shop or home steps back at its last floor, by this on each side */ STEP = 0.42, steps = (id: string) => 'AC'.includes(id[0]) && +id[1] > 2, /** sloped on all four sides, or only to the water and the alley */ hipped = (id: string) => 'AK'.includes(id[0]) || id === 'E3';
/** two tall houses have a balcony that hangs from a floor with a long window, in place of the eave: which floor */
const HUNG: Record<string, number> = { A5: 0, C5: 1 };
export type Row = [part: string, x: number, y: number, z: number, ry: number, /** how much wider and deeper than it was modelled */ wide?: number, deep?: number];
/** What a house is made of. Its origin is the middle of its 6 x 9 m at the height of the street; it looks along +z. The far form is one part. */
export function rows(id: string, form: Form): Row[] {
  if (form === 'far') return [['far' + (isShut(id) ? 'E' + id[1] : id), 0, 0, 0, 0]];
  const M = form === 'middle' ? 'M' : '', up = floors(id), E = isShut(id) ? 'E' : '', kind = E || id[0], top = wallTop(id), P = Math.PI, H = P / 2, F = FRONT + JETTY, K = kind === 'K', cx = K ? JETTY / 2 : 0, wide = K ? 1 + JETTY / 6 : 1, back = steps(id), R: Row[] = [['quay' + (K ? 'C' : kind) + M, 0, 0, FRONT, 0], ['backQ' + E + M, 0, 0, -FRONT, P]], put = (n: string, x: number, y: number, z: number, ry = 0, w = 1, d = 1) => { R.push([n + M, x, y, z, ry, w, d]); };
  for (const s of K ? [-1] : [-1, 1]) put('sideQ', s * 3, 0, 0, s * H);
  [...up].forEach((u, i) => {
    const y = Q + i * UP, last = back && i === up.length - 1, w = last ? 1 - STEP / 3 : wide, f = last ? FRONT : F, side = K ? [-1] : [-1, 1];
    put('up' + u, cx, y, f, 0, w); put(last ? 'collar' : K ? 'skirtK' : HUNG[id] === i ? 'gallery' : kind === 'B' ? 'skirtB' : u === 'A' ? 'skirt' : 'skirtT', cx, y, F); put('backU' + E, cx, y, -FRONT, P, w); for (const s of side) put(!E && (i + (s > 0 ? 1 : 0)) % 2 ? 'sideW' : 'sideU', s * 3 * (last ? w : 1), y, (f - FRONT) / 2, s * H, (FRONT + f) / (FRONT + F));
  });
  const [rx, rz, dz] = roofFit(id); put(hipped(id) ? 'roofG' : 'roofE', cx, top, dz, 0, rx, rz);
  if (!M) for (const s of [-1, 1]) { const r = hipped(id) ? ROOF_G.G * 1.09 : ROOF_E.W, y = (hipped(id) ? overG(r, 0) : overE(r, 0)) - BACK; R.push(['ridge', cx + s * r * rx, top + y + 0.1, ROOF_E.z * rz + dz, s * H]); }
  if (kind === 'B') { put('hoist', 0, top - 0.24, F); for (const s of [-1, 1]) put('endwall', s * 3, top, 0); }
  if (kind === 'C' || (E && !hipped(id))) for (const s of [-1, 1]) put('gable', s * 3 * rx, top, ROOF_E.z * rz + dz, s * H, rz); if (kind === 'C' || (E && up.length)) put('chimney', 'C3G2'.includes(id) ? 1.5 : -1.5, top + 2.3, -1.7);
  if (kind === 'A' && up.length) put('chimney', up.length % 2 ? 1 : -1, top + 2.1, -2.2);
  if (K) { put('quayA', 3, 0, 1.5, H); put('sideK', 3, 0, -3, H); put('underK', 3, Q, FRONT); [...up].forEach((u, i) => { const y = Q + i * UP; put(u === 'C' ? 'upA' : 'up' + u, 3 + JETTY, y, F - 3, H); put('sideKU', 3 + JETTY, y, F - 6 - 1.725, H); }); put('bay', 3 + JETTY, top - UP, F); }
  return R;
}
/** What stands and lies in the open front of a house: bread and baskets, jars and sacks, pots. It is no part of the stamp: only close to is it there at all (town.ts). A corner house has a shop to the side as well. */
export const wares = (id: string): Row[] => (isShut(id) ? [] : id[0] === 'K' ? [['waresC', 0, 0, FRONT, 0], ['waresA', 3, 0, 1.5, Math.PI / 2]] : [['wares' + id[0], 0, 0, FRONT, 0]]);
/** What a side that can be seen wears besides: an eave of tiles at every floor. s: 1 for the right side, -1 for the left; beside: how many floors the neighbour on that side has, whose roof hides the lower ones (-1: nobody stands there). The far form has its eaves already. */
export const freeSide = (id: string, s: 1 | -1, form: Form = 'near', beside = -1): Row[] => form === 'far' ? [] : [...floors(id)].flatMap((_, i, a) => (i <= beside || (steps(id) && i === a.length - 1) ? [] : [['pent' + (form === 'middle' ? 'M' : ''), s * 3, Q + i * UP, JETTY / 2, (s * Math.PI) / 2] as Row]));
/** How much a roof is stretched across and along, and moved, to lie on the walls of this house. */
export const roofFit = (id: string): [number, number, number] => { if (id[0] === 'K') return [1 + JETTY / 6, 1, 0]; if (id[0] === 'B') return [0.9, 1, 0]; if (!steps(id)) return [1, 1, 0]; const d = (2 * FRONT) / (2 * FRONT + JETTY); return [1 - STEP / 3, d, FRONT * (d - 1)]; };
/** One stamp in one form, poured into as many geometries as it has surfaces: walls and roof, and the panes that light up at night. For InstancedMesh with WALLS and MATS.win. */
export const houseGeo = (id: string, form: Form, glaze: readonly number[] = GLAZES.fourth) => geoOf(rows(id, form), id, glaze);
/** Some parts, each where it stands, as walls and as panes. */
export function geoOf(R: Row[], id = 'A1', glaze: readonly number[] = GLAZES.fourth) {
  const to = [new Geo(), new Geo(), new Geo(), new Geo()], M = new THREE.Matrix4(), N = new THREE.Matrix3(), T = PAINT[id] ? [LIME, glaze[0], ...PAINT[id]] : [LIME, ...glaze, CLOTHS[(id.charCodeAt(0) + +id[1]) % 5]]; for (const [n, x, y, z, ry, w = 1, d = 1] of R) { M.makeRotationY(ry).scale(new THREE.Vector3(w, 1, d)).setPosition(x, y, z); N.getNormalMatrix(M); stamp(to, n, M, N, T); }
  const pour = poured; return { solid: pour(to[0]), win: pour(to[2]) };
}
/** Which way a corner looks and its colour; the fourth number of each says which board it belongs to and how that one lies (models/grain.ts). */
const dress = (o: THREE.BufferGeometry, n: Int8Array, c: Uint16Array) => { const N = new THREE.InterleavedBuffer(n, 4), C = new THREE.InterleavedBuffer(c, 4), put = (k: string, b: THREE.InterleavedBuffer, size: number, at: number) => o.setAttribute(k, new THREE.InterleavedBufferAttribute(b, size, at, true)); put('normal', N, 3, 0); put('color', C, 3, 0); put('aBoard', N, 1, 3); put('aRuns', C, 1, 3); };
/** A finished list of triangles as plain arrays, for the way out of the worker: places, which way a corner looks, colours. */
export interface Bare { p: Float32Array; n: Int8Array; c: Uint16Array }
export const bareOf = (g: THREE.BufferGeometry): Bare => { const b = (k: string) => (g.attributes[k] as THREE.InterleavedBufferAttribute).data.array; return { p: g.attributes.position.array as Float32Array, n: b('normal') as Int8Array, c: b('color') as Uint16Array }; };
export const wrapped = ({ p, n, c }: Bare) => { const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(p, 3)); dress(o, n, c); return o; };
/** A finished list of triangles as the graphics card takes it. */
export function poured(g: Geo) { const n = g.p.length / 3, P = g.p.done, S = new Int8Array(n * 4), C = new Uint16Array(n * 4), a = g.n.a, c = g.c.a, w = g.w.a; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { S[i * 4 + k] = Math.round(a[i * 3 + k] * 127); C[i * 4 + k] = Math.min(65535, c[i * 3 + k] * 65535); S[i * 4 + 3] = w[i] >>> 16; C[i * 4 + 3] = w[i] & 65535; } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(P, 3)); dress(o, S, C); return o; }
/** The surface of these houses: large lime walls keep a few broad stains and no specks. Shared by all of them; made at the first call. */
let walls: THREE.Material | null = null; export const wallMat = () => (walls ??= floored(inkMat({ vertexColors: true, key: 'solid', calm: true, pre: FLOOR_PARS, colorFrag: drawn() })));
/** It also draws the floors of the upper basins (floors.ts), so it is a program of its own. */ const floored = (m: THREE.Material) => { const key = m.customProgramCacheKey(); m.customProgramCacheKey = () => key + ':floors'; return m; };
/** The same for what is set down with `k.part`: call it with what `k.mesh()` gave. */
export const calm = <O extends THREE.Object3D>(o: O): O => { o.traverse((m: any) => { if (m.material === MATS.solid) m.material = wallMat(); }); return o; };
/** The same for what stood in a harbour that is dry now: up to the height `to` (true metres) dark, green and streaked, over it pale, and between them an edge as wide as a hand, at one height on whatever there is. `seams` draws the courses of plain walls. The floors of the rim are drawn here too. */
export const stoodMat = (to: number, seams: boolean) => { const m = inkMat({ vertexColors: true, key: 'solid', calm: true, pre: FLOOR_PARS, colorFrag: `${drawn()}{ float y = vWP.y, E = ${to.toFixed(2)}; if( y < E+2.4 ){ vec3 nn = abs( normalize( cross( dFdx( vWP ), dFdy( vWP ) ) ) ); bool zz = nn.x > nn.z; float up = smoothstep( .8, .9, nn.y ), far = smoothstep( 160., 60., distance( cameraPosition, vWP ) ); vec3 c = diffuseColor.rgb;
  ${seams ? 'if( up < .5 ){ vec2 l3 = laid( vWP.xz, 3.1 ); float r = ( y-E )/1.28, i = floor( r ), s = fract( r ), v = fract( ( zz ? l3.y : l3.x )+i*.37 ), w = .028+.0006*distance( cameraPosition, vWP ); c *= 1.-.30*far*max( 1.-smoothstep( w, w+.02, min( s, 1.-s )*1.28 ), 1.-smoothstep( w, w+.02, min( v, 1.-v )*3.1 ) ); c *= .95+.10*fract( i*.618 ); }' : ''}
  vec2 l1 = laidK( vWP.xz, .13 ), l2 = laidK( vWP.xz, .31 ); float q1 = zz ? l1.y : l1.x, q2 = zz ? l2.y : l2.x, d = E-y+.05*( texture2D( uNoise, vec2( q1, .3 ) ).r-.5 ); if( d > 0. ){ float a = texture2D( uNoise, vec2( q1, y*.0045 ) ).r, b = texture2D( uNoise, vec2( q2+.4, y*.010 ) ).r, g = .35+3.4*max( 0., texture2D( uNoise, vec2( q2, .71 ) ).r-.32 ); vec3 w = c*vec3( .50, .60, .40 ); w *= 1.-.24*smoothstep( .52, .54, a ); w = mix( w, w*vec3( 1.22, 1.34, 1.02 )+vec3( .006, .014, .0 ), .8*smoothstep( .585, .605, b ) ); w *= mix( .60, 1., smoothstep( g-.05, g+.05, d ) ); w = mix( w, vec3( .055, .070, .045 ), 1.-smoothstep( .15, .18, d ) ); c = mix( w, c*vec3( .72, .78, .60 ), up ); } else if( up < .5 ){ c = mix( c, c*1.10+.05, smoothstep( 2.4, 2.2, -d ) ); } diffuseColor.rgb = c; } }` }); m.userData.region = true; const key = m.customProgramCacheKey(); /* wood keeps its grain and stone its shade here as anywhere, so it is the same surface with a program of its own */ m.customProgramCacheKey = () => key + ':stood' + to + seams; return m; };
export const soaked = <O extends THREE.Object3D>(o: O, by: THREE.Material): O => { o.traverse((m: any) => { if (m.material === MATS.solid || m.material === walls) m.material = by; }); return o; };
const unit = (v: number) => Math.max(0, Math.min(1, v));
/** The roofs one stands on, by name and measures, since a function cannot be handed from the worker to the page (`Region.roofs`): the two large ones stretched along and across; the eave before a floor, from its outer edge to the wall; the narrow one at the side of a floor that steps back, left or right; the tiles over a side that can be seen. */
export const STAIR_ROOFS: Record<string, (...n: number[]) => Over> = {
  'stair.E': (rx, rz) => (u, v) => overE(u / rx, v / rz), 'stair.G': (rx, rz) => (u, v) => overG(u / rx, v / rz), 'stair.eave': (lo, hi, out) => (_, v) => lo + (hi - lo) * unit(0.5 - v / out) + BACK,
  'stair.side': (lo, hi, e) => q => lo + (hi - lo) * unit((3.36 - Math.abs(q + e * 2.97)) / 0.78) + BACK, 'stair.pent': e => q => 0.16 - 0.66 * unit((e * q + 0.36) / 0.72) + BACK,
};
/** What one runs into and stands on: walls to climb, a roof that carries over its whole width. Call after `k.at`; x, y, z, ry as for the stamp; free: what `freeSide` gave for this house. */
export function houseCols(k: Kit, id: string, x = 0, y = 0, z = 0, ry = 0, free: Row[] = []) {
  const c = Math.cos(ry), s = Math.sin(ry), at = (lx: number, lz: number): [number, number] => [x + lx * c + lz * s, z - lx * s + lz * c], top = wallTop(id), n = +id[1], r = hipped(id) ? ROOF_G : ROOF_E, K = id[0] === 'K' ? JETTY : 0, back = steps(id), F = FRONT + JETTY, [rx, rz, dz] = roofFit(id);
  const box = (w: number, h: number, d: number, lx: number, ly: number, lz: number, o = {}) => { const [px, pz] = at(lx, lz); k.col(w, h, d, px, y + ly, pz, o, ry); }, tiles = (lx: number, ly: number, lz: number, hw: number, hd: number, h: number, roof: [name: `${string}.${string}`, ...n: number[]]) => { const [px, pz] = at(lx, lz), [wx, wz] = k.w(px, pz), a = k.ry + ry; k.cols.push(k.ph.add({ x: wx, z: wz, y0: k.y + y + ly, y1: k.y + y + ly + h, hw, hd, s: Math.sin(a), c: Math.cos(a), solid: false, surf: 'wood', group: k.name, roof, over: STAIR_ROOFS[roof[0]](...(roof.slice(1) as number[])) } as Solid & Col)); };
  box(6, Q, 9, 0, 0, 0); const mid = back ? top - UP : top; if (n > 1 && mid > Q) box(6 + K, mid - Q, 9 + JETTY, K / 2, Q, JETTY / 2); if (back) box(6 - 2 * STEP, UP, 9, 0, mid, 0);
  tiles(K / 2, top, r.z * rz + dz, r.W * rx, r.D * rz, r.h, [hipped(id) ? 'stair.G' : 'stair.E', rx, rz]);
  // the eaves between the floors carry too
  [...floors(id)].forEach((u, i, a) => { const ly = Q + i * UP, step = back && i === a.length - 1, lo = step ? -0.42 : -0.66, hi = step ? 0.5 : u === 'A' ? -0.03 : 0.44, out = step ? 1.4 : u === 'A' ? 0.95 : 1.05, z0 = F + (step ? 0.95 : out); tiles(K / 2, ly, z0 - out / 2, (step ? 3.36 : 3.06) + K / 2, out / 2, 0.4, ['stair.eave', lo, hi, out]); if (step) for (const e of [-1, 1]) tiles(e * 2.97, ly, 0, 0.39, 4.5, 0.4, ['stair.side', lo, hi, e]); });
  for (const [, px, py, pz] of free) { const e = Math.sign(px); tiles(px + e * 0.36, py, pz, 0.36, 4.3, 0.4, ['stair.pent', e]); }
  if (K) { const [bx, bz] = at(3 + JETTY - 0.22, FRONT + JETTY - 0.22); k.colCyl(1.15, UP + 0.4, bx, y + top - UP, bz); } // the bay
  return k;
}
