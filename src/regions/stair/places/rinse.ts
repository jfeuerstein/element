// The raised floor in the bed of the Fifth, on which the dyers rinsed a hundred years ago: water comes out of the quay wall into a trough, over five lips into five mouths, under the slabs into four tubs. It lies dry only while the Fifth stands at fish. Under the third tub is a hatch, twelve steps and a small vault. The rule is in game/pipes.ts; here is what stands there, and what it looks like at every moment.
import * as THREE from 'three';
import { DYE, HATCH, PIPES, Pipes, TUBS, type Dye, type Tint } from '../../../game/pipes';
import type { Geo } from '../../../models/geo';
import type { Kit } from '../../../models/kit';
import { inkMat } from '../../../render/ink';
import type { Here } from '../../../world/contract';
import type { Mover } from '../../../world/movers';
import type { Get } from './breadwater';
import { PI, slope } from './lay';
import { BED, FRAMES, RINSE as R } from './plan';
type P3 = [number, number, number];
const F = FRAMES[4], TOP = R.top, BEDS = F.b.level - BED, WOOD = 0x65503f, PALE = 0xa8957a, DARK = 0x4a3b30, ROPE = 0xb39a6c, GLAZE = 0x5c8a72, WATER = 0xa3b9bd, FALLS = 0xbfd0d3, STONE = 0xa7a496, SLABS = [0x9d9b8c, 0x918f82, 0xa7a495, 0x888a80, 0x9a9384];
/** What a hundred years have left of a colour. */ const OLD: Record<Dye | 'red', number> = { blue: 0x6d87a8, yellow: 0xc3a65c, red: 0xa9776c }, NEW: Record<Dye | 'both', number> = { blue: 0x2455a0, yellow: 0xdba51e, both: 0x3c8a4e };
/** Everything on this floor is counted from its own middle: x along the wall the water comes from, z away from it, towards the tubs; y from the slabs. */
export const out = (x: number, z: number): [number, number] => F.out(R.x + z, R.z - x), TURN = F.ry + PI / 2, MOUTH = (i: number): [number, number] => [-8 + 4 * i, -17.1], TUB = (i: number): [number, number] => [-7.5 + 5 * i, 17.2], POT = (d: Dye): [number, number] => [d === 'blue' ? -11.7 : 11.7, -17.3], CLAY: [number, number] = [0, -13.4], LINE: [number, number] = [-11, 13];
const SLOT = PIPES.map((p, i) => [0.34, 0.67].map((u, j) => ({ u, x: MOUTH(i)[0] + (TUB(p.to)[0] - MOUTH(i)[0]) * u + [1.1, -0.9, 0.8, -1.2, 0.5][i] * (j ? -1 : 1), z: -16.8 + 31 * u }))), H = R.hatch, HX = (H.x0 + H.x1) / 2, HZ = (H.z0 + H.z1) / 2, FLOOR = -12 * R.rise, VAULT = { x0: 0.8, x1: 4.2, z0: H.z0 + 12 * R.run, z1: 23.2 } as const;
const mix = (a: number, b: number, t: number) => [16, 8, 0].reduce((o, q) => o | (Math.round(((a >> q) & 255) + (((b >> q) & 255) - ((a >> q) & 255)) * t) << q), 0);
/** A dyer's tub, wide and low: staves, two hoops of willow, and on the staves the rings that the water has left when it ran over. */
function tub(g: Geo, x: number, y: number, z: number, was: number[]) {
  const r = (h: number) => 0.98 + 0.24 * h - 0.05 * h * h, edge = was[0] ?? PALE, two = was[1] ?? edge, q: [number, number][] = [[r(0), 0], [r(0.2), 0.2], [r(0.5), 0.5], [r(0.6), 0.6], [r(0.7), 0.7], [r(0.8), 0.8], [r(0.8) - 0.09, 0.8], [r(0.7) - 0.1, 0.7], [r(0.6) - 0.1, 0.6], [r(0) - 0.1, 0.09], [0, 0.09]]; g.lathe(q, 20, [mix(PALE, DARK, 0.35), PALE, PALE, two, edge, edge, edge, two, mix(PALE, 0x5f6d70, 0.4), mix(PALE, 0x5f6d70, 0.5)], x, y, z);
  for (let i = 0; i < 20; i++) { const a = ((i + 0.5) / 20) * 2 * PI; g.beam([x + Math.sin(a) * r(0.02), y + 0.02, z + Math.cos(a) * r(0.02)], [x + Math.sin(a) * (r(0.79) + 0.002), y + 0.79, z + Math.cos(a) * (r(0.79) + 0.002)], 0.016, mix(PALE, DARK, 0.5)); } for (const h of [0.14, 0.52]) g.cyl(r(h) + 0.03, r(h) + 0.025, 0.055, 20, DARK, x, y + h, z, false);
}
const wasIn = (i: number) => [...new Set(PIPES.filter(p => p.to === i && p.old).map(p => OLD[p.old!]))];
/** All of it that stands still. */
export function rinse(k: Kit) {
  const [X, Z] = out(0, 0), g = k.g; k.at(X, Z, TURN, 0); const Y = (h: number) => TOP + h, foot = Y(FLOOR) - 1, solid = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number = TOP) => k.col(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, y0, (z0 + z1) / 2, { surf: 'stone', climb: y0 < BEDS + 0.1 }), mass = (x0: number, x1: number, z0: number, z1: number, y0: number, c: number) => g.box(x1 - x0, Y(-0.05) - y0, z1 - z0, c, (x0 + x1) / 2, y0, (z0 + z1) / 2);
  // the ground of it, in pieces round the hatch, the steps and the vault
  const { w, z0, z1 } = R, a = R.arm; for (const [q, y] of [[[-w, w, z0, H.z0], foot], [[-w, H.x0, H.z0, VAULT.z0], foot], [[H.x1, w, H.z0, VAULT.z0], foot], [[-w, VAULT.x0, VAULT.z0, z1], foot], [[VAULT.x1, w, VAULT.z0, z1], foot], [[VAULT.x0, VAULT.x1, VAULT.z1, z1], foot], [[VAULT.x0, VAULT.x1, VAULT.z0, VAULT.z1], Y(-0.25)], [[H.x0, H.x1, H.z1, VAULT.z0], Y(-0.25)], [[a.x0, -w, a.z0, a.z1], BEDS - 0.2]] as [number[], number][]) { const [p, r, s, t] = q; solid(p, r, s, t, y); mass(p, r, s, t, y, y < BEDS - 1 ? 0x67675f : 0x77766b); }
  // slabs, worn and never dry; here and there one has kept something of what ran over it
  const cols = [-w, -10.9, -8.3, -5.7, -3.3, -1.1, H.x0, H.x1, 6.2, 8.7, 11.1, w], T = [0x5f7fa6, 0xb99a5a, 0xa8776c, 0x6f9078]; for (let c = 0; c < cols.length - 1; c++) { let z: number = z0, i = 0; while (z < z1 - 0.3) { let e = Math.min(z1, z + 2.1 + ((c * 7 + i * 5) % 6) * 0.26); if (c === 6) { if (z >= H.z0 && z < H.z1) { z = H.z1; continue; } if (z < H.z0 && e > H.z0 - 0.7) e = H.z0; } if (z1 - e < 0.7) e = z1; const n = c * 5 + i * 3; g.box(cols[c + 1] - cols[c] - 0.045, 0.07, e - z - 0.045, n % 7 === 3 ? mix(SLABS[n % 5], T[(c + i) % 4], 0.2) : SLABS[n % 5], (cols[c] + cols[c + 1]) / 2, Y(-0.072 + 0.006 * (n % 3)), (z + e) / 2); z = e; i++; } }
  for (let x: number = a.x0, i = 0; x < -w - 0.1; x += 1.7, i++) g.box(1.66, 0.07, a.z1 - a.z0 - 0.04, SLABS[(i * 3) % 5], x + 0.85, Y(-0.07 + 0.005 * (i % 2)), (a.z0 + a.z1) / 2);
  // what stands in the hollows of the slabs
  for (const [x, z, r, s] of [[-6.2, 13.9, 1.3, 0.6], [1.0, 13.4, 0.9, 0.7], [8.9, 14.3, 1.2, 0.5], [-3.9, -14.6, 1.1, 0.5], [5.7, -14.4, 0.8, 0.8], [-9.8, 3.5, 1.5, 0.5], [6.9, 5.1, 1.0, 0.7], [11.3, -4.2, 1.3, 0.6], [-1.6, -3.1, 0.8, 0.6], [-18, 9.6, 1.0, 0.6]]) { g.push(x, Y(0.013), z, x * 1.7, 0, 0, [1, 1, s]); g.cyl(r, r, 0.004, 11, 0x8d9c9a, 0, 0, 0); g.pop(); }
  // three steps up out of the last of the water, on the side of the rafts and at the far end
  for (const [x, z, ry] of [[w, -5, 'w'], [-6, z1, 'n']] as [number, number, 'w' | 'n'][]) { const n = 3, h = (TOP - BEDS) / n, side = ry === 'w'; slope(k, ry, x + (side ? n * 0.21 : 0), z + (side ? 0 : n * 0.21), BEDS, 2.4, n * 0.42, TOP - BEDS); for (let i = 0; i < n; i++) g.box(side ? 0.42 : 2.4, h * (n - i) - 0.01, side ? 2.4 : 0.42, SLABS[i], x + (side ? (i + 0.5) * 0.42 : 0), BEDS, z + (side ? 0 : (i + 0.5) * 0.42)); }
  // the trough, green where the water touches it, and above it five spouts out of the wall
  for (let i = 0; i < 5; i++) for (const z of [-19.4, -17.9]) g.box(4.07, 0.5, 0.35, [STONE, 0x9d9a8c, 0xb0ad9f][(i + (z > -18 ? 1 : 0)) % 3], -8.2 + i * 4.1, TOP, z); for (const x of [-10.2, 10.2]) g.box(0.35, 0.5, 1.6, STONE, x, TOP, -18.65); g.box(20, 0.1, 1.2, GLAZE, 0, TOP, -18.65); for (const z of [-19.21, -18.09]) g.box(20, 0.44, 0.03, GLAZE, 0, Y(0.05), z); g.box(20, 0.02, 1.12, WATER, 0, Y(0.37), -18.65); k.col(20.8, 0.5, 1.85, 0, TOP, -18.65, { surf: 'stone' });
  PIPES.forEach((p, i) => {
    const [x, z] = MOUTH(i), c = p.old ? OLD[p.old] : 0xb9b6a8; for (const s of [-1, 1]) g.box(0.12, 0.09, 0.62, WOOD, x + 0.6 + s * 0.17, Y(2.05), -19.35); g.box(0.4, 0.06, 0.62, WOOD, x + 0.6, Y(2.0), -19.35); g.box(0.6, 0.46, 0.2, 0x8a887b, x + 0.6, Y(1.86), -19.62);
    g.box(1.55, 0.13, 1.55, 0xaeab9d, x, TOP, z); g.cyl(0.56, 0.52, 0.03, 16, GLAZE, x, Y(0.125), z); g.cyl(0.43, 0.43, 0.006, 16, 0x2f3638, x, Y(0.156), z);
    /* the lip, and what once ran over it: down the front of the trough it has left a beard */ g.box(0.96, 0.02, 0.4, c, x, Y(0.495), -17.9); if (p.old) for (let q = 0; q < 6; q++) { const l = 0.12 + 0.05 * ((q * 5 + i) % 4); g.box(0.155, l, 0.012, mix(c, STONE, 0.12 * (q % 3)), x - 0.4 + q * 0.16, Y(0.5 - l), -17.722); }
    for (const s of SLOT[i]) { g.box(0.95, 0.05, 0.95, 0xaeab9d, s.x, TOP, s.z); g.cyl(0.38, 0.36, 0.02, 14, GLAZE, s.x, Y(0.045), s.z); g.cyl(0.31, 0.31, 0.004, 14, 0x3a4648, s.x, Y(0.066), s.z); }
  });
  for (let i = 0; i < TUBS; i++) if (i !== HATCH) { const [x, z] = TUB(i); tub(g, x, Y(0.02), z, wasIn(i)); k.colCyl(1.17, 0.82, x, TOP, z, { surf: 'wood' }); }
  // the frame of the hatch, and the post on which its beam rides
  { const W = 0.3, P = R.post; for (const s of [H.x0, H.x1]) g.box(W, 0.1, H.z1 - H.z0 + 2 * W, 0x35302b, s + (s < HX ? -0.07 : 0.07), Y(-0.05), HZ); for (const s of [H.z0, H.z1]) g.box(H.x1 - H.x0, 0.1, W, 0x35302b, HX, Y(-0.05), s + (s < HZ ? -0.07 : 0.07)); g.box(1.1, 0.32, 1.0, 0x96948a, HX, TOP, P.z); for (const s of [-1, 1]) { g.box(0.2, P.y + 0.3, 0.26, WOOD, HX + s * 0.27, TOP, P.z); g.beam([HX + s * 0.85, Y(0.1), P.z], [HX + s * 0.3, Y(1.5), P.z], 0.13, WOOD); } g.box(0.86, 0.1, 0.12, 0x5d5956, HX, Y(P.y - 0.05), P.z); k.col(0.8, P.y, 0.5, HX, TOP, P.z, { surf: 'wood', climb: false }); }
  // steps and vault: what light there is comes through the hatch, and does not come far
  { const n = 12; slope(k, 'n', HX, H.z0 + (n * R.run) / 2, Y(FLOOR), H.x1 - H.x0, n * R.run, -FLOOR); for (let i = 0; i < n; i++) g.box(H.x1 - H.x0, R.rise + 0.3, R.run + 0.02, mix(0x8a887c, 0x26282b, (i / n) * 0.8), HX, Y(-(i + 1) * R.rise - 0.3), H.z0 + (i + 0.5) * R.run);
    const V = VAULT, m = (V.x0 + V.x1) / 2, hw = (V.x1 - V.x0) / 2, y0 = Y(FLOOR), A = 8, S = 1.5, C = -FLOOR - 0.42 - S; solid(V.x0 - 0.2, V.x1 + 0.2, H.z0, V.z1, y0 - 0.8, y0); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g.box((2 * hw) / 3 - 0.03, 0.05, (V.z1 - V.z0) / 3 - 0.03, [0x4c4b49, 0x444446, 0x525049][(i + j * 2) % 3], V.x0 + ((i + 0.5) * 2 * hw) / 3, y0 - 0.03, V.z0 + ((j + 0.5) * (V.z1 - V.z0)) / 3);
    const arch: [number, number][] = [[-hw, 0], ...Array.from({ length: A + 1 }, (_, i): [number, number] => [-Math.cos((i / A) * PI) * hw, S + Math.sin((i / A) * PI) * C]), [hw, 0]]; for (let i = 0; i < arch.length - 1; i++) { const [p, q] = [arch[i], arch[i + 1]], c = [0x3b3b3e, 0x434244, 0x37383b][i % 3]; g.quad([m + p[0], y0 + p[1], V.z1], [m + p[0], y0 + p[1], V.z0], [m + q[0], y0 + q[1], V.z0], [m + q[0], y0 + q[1], V.z1], c); g.tri([m, y0, V.z1], [m + p[0], y0 + p[1], V.z1], [m + q[0], y0 + q[1], V.z1], 0x343539); }
    /* the chest */ const cz = V.z1 - 0.85; g.box(1.7, 0.16, 0.95, 0x4d4c4a, m, y0, cz); g.box(1.5, 0.52, 0.76, 0x5a5955, m, y0 + 0.16, cz); g.box(1.66, 0.15, 0.92, 0x66645f, m, y0 + 0.68, cz); for (const s of [-1, 1]) g.box(0.1, 0.4, 0.03, 0x4a4947, m + s * 0.5, y0 + 0.2, cz - 0.39); k.col(1.7, 0.83, 0.95, m, y0, cz, { surf: 'stone' }); }
  // two jars of dye, each with its ladles; the stone on which the clay lies; the stone with the line
  for (const d of DYE) { const [x, z] = POT(d), c = NEW[d], C = 0x8a6b52; g.box(1.35, 0.35, 1.3, 0xa3a092, x, TOP, z); g.lathe([[0.3, 0], [0.46, 0.2], [0.5, 0.42], [0.42, 0.62], [0.45, 0.68], [0.38, 0.68], [0.36, 0.56]], 14, [C, C, mix(C, c, 0.25), mix(C, c, 0.6), c, c], x, Y(0.35), z); for (const [u, l] of [[0.3, 0.34], [1.5, 0.22], [2.4, 0.4], [4.1, 0.3]]) g.box(0.07, l, 0.03, c, x + Math.sin(u) * 0.47, Y(0.97 - l), z + Math.cos(u) * 0.47); k.col(1.35, 1.0, 1.3, x, TOP, z, { surf: 'stone' }); for (const s of [-1, 1]) g.beam([x + s * 0.3, Y(0.62), z + 0.1], [x + s * 0.52, Y(1.5), z + 0.42], 0.035, ROPE); }
  g.box(2.1, 0.3, 1.0, 0xa3a092, CLAY[0], TOP, CLAY[1]); k.col(2.1, 0.3, 1.0, CLAY[0], TOP, CLAY[1], { surf: 'stone' }); k.part('lineStone', LINE[0], TOP, LINE[1], PI);
}
const ids = { tub: 'the third tub', lid: 'the hatch in the bed', beam: 'the beam over the hatch', weight: 'the stone in the net' };
/** How far the beam leans, tub down or tub up. */ const LEAN = Math.asin(R.post.dip / Math.hypot(R.post.z - HZ, R.post.dip)), COS = Math.cos(LEAN);
/** What moves when the third tub is empty. */
export function moves(kit: Get) {
  const make = (n: string, f: (k: Kit, g: Geo) => void) => { const k = kit(n); k.loose = true; k.at(0, 0, 0, 0); k.asOne(() => f(k, k.g)); }, P = R.post, L = P.z - HZ;
  make(ids.tub, (k, g) => { tub(g, 0, 0, 0, wasIn(HATCH)); for (let i = 0; i < 3; i++) { const a = (i / 3) * 2 * PI + 0.5; g.beam([Math.sin(a) * 1.12, 0.74, Math.cos(a) * 1.12], [0, P.y - P.dip, 0], 0.045, ROPE); g.cyl(0.07, 0.07, 0.09, 7, DARK, Math.sin(a) * 1.14, 0.7, Math.cos(a) * 1.14); } k.colCyl(1.17, 0.82, 0, 0, 0, { surf: 'wood' }); });
  make(ids.lid, (k, g) => { const w = H.x1 - H.x0 - 0.18, d = H.z1 - H.z0 - 0.18, n = 6; for (let i = 0; i < n; i++) g.box(w, 0.08, d / n - 0.025, [0x7a6650, 0x6e5b47, 0x84705a][(i * 2) % 3], w / 2, -0.06, -d / 2 + ((i + 0.5) * d) / n); for (const x of [0.35, w - 0.35]) g.box(0.16, 0.07, d - 0.1, DARK, x, -0.13, 0); g.box(0.3, 0.05, 0.12, 0x5d5956, w - 0.1, 0.02, 0); k.col(w, 0.12, d, w / 2, -0.1, 0, { surf: 'wood' }); });
  make(ids.beam, (_, g) => { const b = P.back; g.beam([0, 0, -L / COS], [0, 0, b / COS], 0.2, WOOD, 0.26); for (const z of [-L / COS + 0.12, b / COS - 0.12]) g.box(0.27, 0.32, 0.1, DARK, 0, -0.16, z); g.box(0.3, 0.34, 0.34, DARK, 0, -0.17, 0); });
  make(ids.weight, (_, g) => { g.blob(0.5, 0x8f8f86, 0, -1.15, 0, 0.92, 0.1, 1); for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI, q = (h: number, r: number, t = 0): P3 => [Math.sin(a + t) * r, h, Math.cos(a + t) * r]; g.beam([0, 0, 0], q(-0.78, 0.36), 0.035, ROPE); for (const t of [-0.52, 0.52]) { g.beam(q(-0.78, 0.36), q(-1.15, 0.53, t), 0.035, ROPE); g.beam(q(-1.15, 0.53, t), q(-1.5, 0.36), 0.035, ROPE); } g.beam(q(-1.5, 0.36), [0, -1.66, 0], 0.035, ROPE); } });
}

const C = new THREE.Color(), D = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), smooth = (t: number) => t * t * (3 - 2 * t), MUD = 0x8a6b52;
const tint = (t: Tint, base: number, k = 1) => { C.setHex(base); const b = Math.min(1, t.blue * k), y = Math.min(1, t.yellow * k); return b + y < 0.01 ? C : C.lerp(D.setHex(b > 0.12 && y > 0.12 ? NEW.both : b >= y ? NEW.blue : NEW.yellow), Math.min(0.95, Math.max(b, y) * 1.25)); };
/** One form in several places, each with a colour of its own. x, y and z are those of the floor. */
class Many {
  mesh: THREE.InstancedMesh; private n = 0;
  constructor(g: THREE.BufferGeometry, readonly most: number, both = false) { const [x, z] = out(0, 0), m = (this.mesh = new THREE.InstancedMesh(g, inkMat({ paint: 0.12, key: 'rinse', side: both ? THREE.DoubleSide : THREE.FrontSide }), most)); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(most * 3).fill(1), 3); m.frustumCulled = false; m.receiveShadow = true; m.count = 0; m.userData.region = true; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.position.set(x, TOP, z); m.rotation.y = TURN; }
  start() { this.n = 0; }
  put(x: number, y: number, z: number, a: number, b: number, c: number, col: THREE.Color, rx = 0, ry = 0) { if (this.n >= this.most) return; this.mesh.setMatrixAt(this.n, M.compose(p.set(x, y, z), Q.setFromEuler(E.set(rx, ry, 0)), s.set(a, b, c))); this.mesh.instanceColor!.setXYZ(this.n++, col.r, col.g, col.b); }
  end() { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = this.mesh.instanceColor!.needsUpdate = true; }
}
/** A ring that has run a little before it dried: round the staves, its lower edge uneven. */
function stained() { const n = 40, v: number[] = [], ix: number[] = []; for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * PI, low = -0.05 - 0.035 * (0.5 + 0.5 * Math.sin((i % n) * 2.3)) - 0.04 * +((i % n) % 7 === 3), r = 1 + (low - 0.05) * 0.19; v.push(Math.sin(a), 0.05, Math.cos(a), Math.sin(a) * r, low, Math.cos(a) * r); if (i < n) { const b = i * 2; ix.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; }
/** Is there air over the hatch just now, and no water? Whoever tells the engine the levels asks this (index.ts). */
export const HOLE = { dry: false };
export class Rinse {
  pipes = new Pipes(); /** 0 shut, 1 the tub up and the hatch open */ shown = 0; /** it has to shut, for the water comes */ shuts = false; dry = false; t = 0; tub: Mover; lid: Mover; beam: Mover; weight: Mover; private discs: Many; private bars: Many; private balls: Many; private rings: Many; private far = true;
  constructor(private here: Here) {
    this.tub = here.mover(ids.tub); this.lid = here.mover(ids.lid); this.beam = here.mover(ids.beam); this.weight = here.mover(ids.weight); this.discs = new Many(new THREE.CircleGeometry(1, 22).rotateX(-PI / 2), 30); this.bars = new Many(new THREE.BoxGeometry(1, 1, 1), 44); this.balls = new Many(new THREE.SphereGeometry(1, 12, 8), 10); this.rings = new Many(stained(), 8, true); for (const m of this.all) { m.mesh.visible = false; here.show(m.mesh); } this.set();
  }
  private get all() { return [this.discs, this.bars, this.balls, this.rings]; }
  /** Somebody is on the steps or in the vault. */ inside() { const [x, z] = out(HX, (H.z0 + VAULT.z1) / 2); return this.here.within(x, z, TURN, 1.9, (VAULT.z1 - H.z0) / 2, TOP + FLOOR - 0.5, TOP - 1.7).length > 0; }
  /** The water wants to come: it waits until nobody is below, and until the hatch has shut. */ holds(): boolean { if (this.inside()) return true; if (this.shown > 0) { this.shuts = true; return true; } return false; }
  step(dt: number, level: number) {
    const dry = level < TOP - 0.02; this.t += dt; if (dry) this.pipes.step(dt); else if (this.dry) this.pipes.again(); this.dry = dry; if (!dry) this.shuts = false; const to = dry && this.pipes.open && !this.shuts ? 1 : 0, d = to - this.shown; this.shown += Math.sign(d) * Math.min(Math.abs(d), dt / 2.6); HOLE.dry = this.shown > 0.35; this.set();
  }
  /** First the tub goes up, and then the hatch. */
  private set() {
    const u = smooth(Math.min(1, this.shown * 1.35)), v = smooth(Math.max(0, this.shown * 1.7 - 0.7)), P = R.post, [x, z] = out(HX, HZ), [bx, bz] = out(HX, P.z), [wx, wz] = out(HX, P.z + P.back), [lx, lz] = out(H.x0 + 0.09, HZ), a = LEAN * (1 - 2 * u); this.tub.to(x, TOP + 0.04 + P.dip * (1 - Math.sin(a) / Math.sin(LEAN)), z, TURN); this.lid.to(lx, TOP, lz, TURN, 0, 1.72 * v); this.lid.solid(v < 0.02);
    /* the end over the tub is the one towards the wall: down first */ this.beam.to(bx, TOP + P.y, bz, TURN, -a, 0); this.weight.to(wx, TOP + P.y + Math.sin(a) * (P.back / COS) - 0.1, wz, TURN);
  }
  look(eye: { x: number; y: number; z: number }, level: number) {
    const [X, Z] = out(0, 0), far = level > TOP + 0.4 || Math.hypot(eye.x - X, eye.z - Z) > 150; if (far !== this.far) { this.far = far; for (const m of this.all) m.mesh.visible = !far; } if (far) return; const S = this.pipes, L = this.all, [disc, bar, ball, ring] = L, w = this.dry; for (const m of L) m.start();
    PIPES.forEach((q, i) => {
      const [x, z] = MOUTH(i), in_: Tint = { blue: 0, yellow: 0 }; for (const c of S.way) if (c.pipe === i && c.t < 0.8) in_[c.dye] = 1; const shut = S.shut[i]; if (!shut) { disc.put(x, 0.166, z, 0.42, 1, 0.42, tint(in_, WATER)); if (w) { bar.put(x, 0.33, -17.68, 0.5, 0.36, 0.05, tint(in_, FALLS)); bar.put(x, 0.2, -17.5, 0.44, 0.3, 0.05, C, -0.75); } } else ball.put(x, 0.17, z, 0.52, 0.26, 0.5, C.setHex(MUD), 0, i);
      if (S.lips[i].blue + S.lips[i].yellow > 0) bar.put(x, 0.512, -17.9, 0.8, 0.02, 0.38, tint(S.lips[i], q.old ? OLD[q.old] : 0xb9b6a8)); if (w) { bar.put(x + 0.6, 2.09, -19.3, 0.24, 0.03, 0.6, C.setHex(FALLS)); bar.put(x + 0.6, 1.25, -18.92 + 0.03 * Math.sin(this.t * 9 + i), 0.2, 1.7, 0.07, C); }
      for (const c of SLOT[i]) { const n: Tint = { blue: 0, yellow: 0 }; for (const o of S.way) if (o.pipe === i && Math.abs(o.t / q.long - c.u) < 0.07) n[o.dye] = 1; disc.put(c.x, 0.074, c.z, 0.3, 1, 0.3, tint(n, shut ? 0x343c3e : 0x6f8286)); }
    });
    for (let i = 0; i < TUBS; i++) {
      const [x, z] = TUB(i), n = S.feeds(i), f = S.full[i], o = i === HATCH ? this.tub.y - TOP : 0.02, y = o + 0.11 + 0.6 * f, r = 0.9 + 0.13 * f; if (f > 0.02) disc.put(x, y, z, r, 1, r, tint(S.tubs[i], WATER)); if (n && w) ball.put(x, y - 0.02, z, 0.24 * n, 0.07 * n + 0.014 * Math.sin(this.t * 7 + i), 0.24 * n, tint(S.tubs[i], 0xc3d2d4));
      if (f > 0.98 && w) for (let j = 0; j < n; j++) { /* over the rim, down the staves and out over the slab: thin, and never quite still */ const a = x + 0.42 - j * 0.84, q = 0.02 * Math.sin(this.t * 8 + j * 2 + i); tint(S.tubs[i], FALLS, 0.8); bar.put(a, o + 0.805, z - 1.03, 0.3 + q, 0.025, 0.16, C); bar.put(a, o + 0.62, z - 1.075, 0.27 + q, 0.38, 0.02, C, 0.16); bar.put(a + 0.02, o + 0.22, z - 0.995, 0.17 - q, 0.46, 0.02, C, 0.2); disc.put(a, i === HATCH ? o + 0.03 : 0.012, z - 1.12, 0.32 + q, 1, 0.2, C); }
      DYE.forEach((d, j) => { const k = S.rings[i][d], r = 1.088 - j * 0.032; if (k > 0.1) ring.put(x, o + 0.44 - j * 0.15, z, r, 1, r, tint({ blue: 0, yellow: 0, [d]: k } as Tint, PALE, 0.8), 0, i + j * 2); });
    }
    for (let i = 0; i < S.clay; i++) ball.put(CLAY[0] - 0.45 + i * 0.9, 0.42, CLAY[1], 0.36, 0.25, 0.34, C.setHex(MUD), 0, i * 2); for (const d of DYE) if (S.pots[d]) { const [x, z] = POT(d); disc.put(x, 0.8 + 0.09 * S.pots[d], z, 0.36, 1, 0.36, C.setHex(NEW[d])); }
    for (const m of L) m.end();
  }
}
