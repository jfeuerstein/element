// The insides of houses in the delta, and the doors that lead into them. A room lies far under its own house (below -100, where the game counts as indoors), turned the same way, and larger than the house looks from outside: the picture needs the space.
// Local frame of a house and of its room: x to the right as one looks at the house, +z out of the door, y = 0 the floor. What the things do is in src/game/houses.ts, what is said in src/data/houses.ts.
import * as THREE from 'three';
import type { Physics } from '../world/physics';
import type { Terrain } from '../world/terrain';
import { Kit } from './kit';
import { KNOCKS } from '../data/knocks';
import { addPack, type Pack, ready } from './parts';
import * as HOME from './home.data';
import { border, hatch, sail, tide } from './plans';
import { bells, goose, oven, root, ship } from './plans2';
import { letters, nests, shadows, strings } from './plans3';
export type V3 = [number, number, number];

/** A window at the front of a house: the middle of its sill in the world, and how large the paper is. */
export interface Pane { x: number; y: number; z: number; w: number; h: number }
/** The front door of a house: where its sill is in the world, which way the house looks, how wide and high the opening is. `id`: the room behind it (HOMES), or the place and a number, counted in the order they are built. */
export interface DoorAt { id: string; x: number; y: number; z: number; ry: number; w: number; h: number; room: boolean; /** decides what is the house's own */ seed: number; place: string; panes: Pane[]; /** the ridge of its roof, where the smoke comes out */ ridge: V3; /** a low door beside a house */ shed: boolean }
/** Filled while the delta is built (`house()` in places.ts). */
export const DOORS: DoorAt[] = [];
/** Front windows belong to the door built last. */
export const paned = (k: Kit, x: number, y: number, z: number, w: number, h: number) => { const [X, Z] = k.w(x, z); DOORS[DOORS.length - 1].panes.push({ x: X, y: k.y + y, z: Z, w, h }); };
/** The opening the parts were modelled for. */
export const LEAF = { w: 1.2, h: 1.95 };
export const DARK = 0x5c483b, OLD = 0x5f4938; const PLASTER = 0xdcc7a0, FLOOR = [0xa98a63, 0x9f805a, 0xb3936b, 0x997a56, 0xa58660], /* boards that were a boat's once, and still have its paint */ BOARDS = [0x6d8279, 0x758a80, 0x657a72, 0x7b8f83];

/** The ground floor of a house with a real opening in its front, and behind it the first step of a room: boards, a warm wall, a shelf, the glow of a fire. One sees it only while the leaves are open. `y` is the floor. */
export function opened(k: Kit, w: number, d: number, h: number, wall: number, y: number, dw: number, dh: number, seed: number) {
  const no = k.name + DOORS.filter(q => q.place === k.name).length, room = ROOMS[no];
  { const [X, Z] = k.w(0, d / 2); DOORS.push({ id: room ?? no, x: X, y: k.y + y, z: Z, ry: k.ry, w: dw, h: dh, room: !!room, seed, place: k.name, panes: [], ridge: [0, 0, 0], shed: false }); }
  if (!room) { niche(k, w, d, h, wall, y, dw, dh, seed); return; }
  const g = k.g, L = k.lit, deep = 1.5, nw = Math.min(w - 0.5, dw + 1.5), z1 = d / 2, z0 = z1 - deep, side = (w - nw) / 2;
  g.box(w, h, d - deep, wall, 0, y, -deep / 2); for (const s of [-1, 1]) { g.box(side, h, deep, wall, s * (w - side) / 2, y, z1 - deep / 2); g.box((nw - dw) / 2, dh, 0.16, wall, s * (nw + dw) / 4, y, z1 - 0.08); } g.box(nw, h - dh, deep, wall, 0, y + dh, z1 - deep / 2);
  // the painted part, which shines by itself: darker towards the corners, so that it reads as depth
  for (let i = 0; i < 5; i++) L.box(nw / 5 - 0.02, 0.03, deep, [0x8a6238, 0x9c7140, 0xa87c48, 0x966b3d, 0x835c35][i], -nw / 2 + (i + 0.5) * nw / 5, y, z1 - deep / 2 - 0.1);
  L.box(nw, dh, 0.04, 0xb98a4e, 0, y, z0 + 0.03); L.box(nw, 0.5, 0.05, 0x7d5733, 0, y, z0 + 0.04); L.box(0.5, dh - 0.1, 0.05, 0xd2a25c, -0.35, y, z0 + 0.045); for (const x of [-nw / 2 + 0.3, nw / 2 - 0.3]) L.box(0.12, dh, 0.08, 0x5f4028, x, y, z0 + 0.06);
  for (const r of [0.95, 1.35]) { L.box(0.95, 0.04, 0.1, 0x5f4028, 0.55, y + r, z0 + 0.09); for (let i = 0; i < 6; i++) L.box(0.09, 0.07, 0.08, [0xd8c49a, 0x9fae8a, 0xb86f48][(i * 2 + (r > 1 ? 1 : 0)) % 3], 0.17 + i * 0.15, y + r + 0.04, z0 + 0.09); }
  for (const s of [-1, 1]) L.box(0.04, dh, deep, 0x8c6438, s * (nw / 2 - 0.02), y, z1 - deep / 2 - 0.1);
  k.col(w, h, d - deep, 0, y, -deep / 2); for (const s of [-1, 1]) k.col((w - dw) / 2, h, deep, s * (w + dw) / 4, y, z1 - deep / 2); k.col(dw, h - dh, deep, 0, y + dh, z1 - deep / 2);
}

/** What lies before a door where nobody is in: a slip of paper, a broom across it, a cat. `z`: the front of the house. */
export function doorstep(k: Kit, d: DoorAt, z: number) {
  const s = KNOCKS[d.id]?.sign, g = k.g, y = d.y - k.y; if (!s) return;
  if (s === 'note' || s === 'cat') { g.box(0.17, 0.22, 0.012, 0xe9e0c6, d.w / 2 + 0.3, y + 1.22, z + 0.09, 0, 0.05); for (let i = 0; i < 4; i++) g.box(0.11 - 0.02 * (i % 2), 0.011, 0.006, 0x4a3a30, d.w / 2 + 0.3, y + 1.38 - i * 0.034, z + 0.098); }
  if (s === 'broom') { const a: V3 = [-d.w / 2 - 0.08, y + 0.62, z + 0.12], b: V3 = [d.w / 2 + 0.16, y + 0.98, z + 0.12]; g.beam(a, b, 0.032, 0xa98a66); const u = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(u[0], u[1]); for (let i = 0; i < 7; i++) { const q = (i - 3) * 0.035; g.beam([b[0] - u[0] / L * 0.05, b[1] + q * 0.3, z + 0.12 + (i % 2) * 0.02], [b[0] + u[0] / L * 0.34, b[1] + u[1] / L * 0.3 + q * 1.5, z + 0.12 + (i % 3) * 0.015], 0.028, [0xb5a272, 0xc9b27c, 0xa08c5c][i % 3]); } }
  if (s === 'cat') { k.part('cushion', d.w / 2 + 0.42, y, z + 0.2, 0.4, 0.62, [0x9c7a56]); k.part('cat', d.w / 2 + 0.42, y + 0.05, z + 0.2, 2.2, 0.9); }
}
/** The same for a door one only knocks at: as wide as the door and an arm deep, for it opens a hand's breadth, or lets somebody out. */
function niche(k: Kit, w: number, d: number, h: number, wall: number, y: number, dw: number, dh: number, seed: number) {
  const g = k.g, L = k.lit, deep = 1.05, z1 = d / 2, z = z1 - deep / 2, z0 = z1 - deep, side = (w - dw) / 2; g.box(w, h, d - deep, wall, 0, y, -deep / 2); for (const s of [-1, 1]) g.box(side, h, deep, wall, s * (w + dw) / 4, y, z); g.box(dw, h - dh, deep, wall, 0, y + dh, z); k.col(w, h, d, 0, y, 0);
  L.box(dw, 0.02, deep, 0x8f6a3f, 0, y, z); L.box(dw, dh, 0.03, [0xb98a4e, 0xa87c48, 0xc09355][seed % 3], 0, y, z0 + 0.02); L.box(dw * 0.4, dh * 0.86, 0.03, 0x6e4c2f, dw * (seed % 2 ? 0.22 : -0.22), y, z0 + 0.03); L.box(dw * 0.34, 0.05, 0.1, 0x5f4028, dw * (seed % 2 ? -0.26 : 0.26), y + dh * 0.6, z0 + 0.08); L.box(0.12, 0.16, 0.08, [0x9fae8a, 0xb86f48, 0xd8c49a][seed % 3], dw * (seed % 2 ? -0.26 : 0.26), y + dh * 0.6 + 0.05, z0 + 0.09); for (const s of [-1, 1]) L.box(0.02, dh, deep, 0x7d5733, s * (dw / 2 - 0.01), y, z);
}

/** Where things are in a room, in its own frame; the behaviour asks for them by name. */
export interface Room { kit: Kit; w: number; d: number; h: number; spots: Record<string, [x: number, y: number, z: number, yaw: number]>; /** paper that the day shines through: a pane, and the patch of light it lays on the floor */ panes: { at: V3; w: number; h: number; ry: number; open?: boolean }[]; fires: { x: number; y: number; z: number; s: number }[]; /** from where one sees somebody wait here: eye and what it looks at, first and last */ view?: [V3, V3, V3, V3] }
/** What is this house's own about its walls and its floor. `hole`: an opening in the floor, middle and size. */
export interface Shell { wall?: number; boards?: number[]; /** the panels to the right of the middle, if they are of another colour */ right?: number[]; floor?: number[]; hole?: [x: number, z: number, w: number, d: number] }
export const deepOf = (i: number) => -150 - 9 * (i % 3);

/** Walls, floor, beams and paper windows. `win`: which wall (n is the one with the door), how far along, how wide. */
export function* shell(k: Kit, r: Room, win: ['n' | 's' | 'e' | 'w', number, number, (/** it stands open: no bars, and sky behind it */ 1)?][], o: Shell = {}) {
  const PLASTER_ = o.wall ?? PLASTER, BOARDS_ = o.boards ?? BOARDS, FLOOR_ = o.floor ?? FLOOR, H = o.hole, g = k.g, { w, d, h } = r, X = w / 2, Z = d / 2, n = Math.round(w / 0.36);
  for (let i = 0; i < n; i++) { const x = -X + (i + 0.5) * w / n, cut = ((i * 7) % 5) / 5 * d * 0.5 + d * 0.22; for (const [a, b, q] of [[-Z, -Z + cut, 0], [-Z + cut, Z, 2]]) for (const [u, v] of H && Math.abs(x - H[0]) < H[2] / 2 + w / n * 0.4 ? [[a, Math.min(b, H[1] - H[3] / 2)], [Math.max(a, H[1] + H[3] / 2), b]] : [[a, b]]) if (v - u > 0.03) g.box(w / n - 0.014, 0.06, v - u - 0.012, FLOOR_[(i * 3 + q) % 5], x, -0.06, (u + v) / 2); } yield;
  for (const [cw, cd, x, z] of H ? [[X + H[0] - H[2] / 2, d, (-X + H[0] - H[2] / 2) / 2, 0], [X - H[0] - H[2] / 2, d, (X + H[0] + H[2] / 2) / 2, 0], [H[2], Z + H[1] - H[3] / 2, H[0], (-Z + H[1] - H[3] / 2) / 2], [H[2], Z - H[1] - H[3] / 2, H[0], (Z + H[1] + H[3] / 2) / 2]] : [[w, d, 0, 0]]) { g.box(cw, 0.1, cd, 0x3a2c22, x, -0.2, z); k.col(cw + (H ? 0 : 1.4), 1, cd + (H ? 0 : 1.4), x, -1, z, { surf: 'wood', climb: false }); }
  k.col(w + 1.4, 1, d + 1.4, 0, h, 0, { climb: false });
  const wall = (L: number, ry: number, z: number, side: string) => {
    g.push(0, 0, 0, ry); /* the sill the wall stands on: without it the sky shines through the crack beside the boards */ g.box(L + 0.3, 0.13, 0.2, 0x3a2c22, 0, -0.132, -z - 0.1); const holes = win.filter(q => q[0] === side).map(([, at, ww, free]) => [at, ww, 1.12, 1.15, free ?? 0]); if (side === 'n') holes.push([0, 1.2, 0, 1.95, 0]); // stretches of wall between the openings, then what is over and under each
    let at = -L / 2; const put = (a: number, b: number, y0: number, y1: number) => { if (b - a < 0.02 || y1 - y0 < 0.02) return; if (y0 < 0.86) { g.box(b - a, Math.min(0.86, y1) - y0, 0.02, 0x3f4a46, (a + b) / 2, y0, -z - 0.11); const m = Math.max(1, Math.round((b - a) / 0.3)); for (let i = 0; i < m; i++) g.box((b - a) / m - 0.012, Math.min(0.86, y1) - y0, 0.1, (o.right && (side === 'e' || (side !== 'w' && (a + (i + 0.5) * (b - a) / m) * (side === 's' ? 1 : -1) > 0)) ? o.right : BOARDS_)[(i * 5 + Math.round(a * 3) + 40) % BOARDS_.length], a + (i + 0.5) * (b - a) / m, y0, -z - 0.05); } if (y1 > 0.86) g.box(b - a, y1 - Math.max(y0, 0.86), 0.1, PLASTER_, (a + b) / 2, Math.max(y0, 0.86), -z - 0.06); };
    for (const [c, ww, y0, hh] of holes.sort((a, b) => a[0] - b[0])) { put(at, c - ww / 2, 0, h); put(c - ww / 2, c + ww / 2, 0, y0); put(c - ww / 2, c + ww / 2, y0 + hh, h); at = c + ww / 2; } put(at, L / 2, 0, h);
    if (side !== 'n') g.box(L, 0.09, 0.07, DARK, 0, 0.84, -z + 0.03); else for (const s of [-1, 1]) g.box((L - 1.5) / 2, 0.09, 0.07, DARK, s * (L + 1.5) / 4, 0.84, -z + 0.03); g.box(L, 0.2, 0.14, DARK, 0, h - 0.5, -z + 0.05);
    const m = Math.round(L / 2.1); for (let i = 0; i <= m; i++) { const x = -L / 2 + i * L / m; if (holes.some(q => Math.abs(x - q[0]) < q[1] / 2 + 0.14)) continue; g.box(0.2, h, 0.2, i % m ? DARK : OLD, x, 0, -z + 0.04); }
    for (const [c, ww, y0, hh, free] of holes) if (y0 > 0) { // the frame, and bars that stand dark against the paper
      g.box(ww + 0.26, 0.1, 0.2, OLD, c, y0 - 0.08, -z + 0.03); g.box(ww + 0.2, 0.1, 0.16, OLD, c, y0 + hh - 0.02, -z + 0.02); for (const s of [-1, 1]) g.box(0.1, hh, 0.16, OLD, c + s * (ww / 2 + 0.03), y0, -z + 0.02); const u = free ? 0 : Math.round(ww / 0.26); for (let i = 1; i < u; i++) g.box(i * 2 === u ? 0.05 : 0.026, hh, 0.04, 0x6a4c38, c - ww / 2 + i * ww / u, y0, -z - 0.02); for (const q of free ? [] : [0.3, 0.62, 0.94]) g.box(ww, 0.026, 0.04, 0x6a4c38, c, y0 + q, -z - 0.02);
      const v = new THREE.Vector3(c, y0, -z - 0.05).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry); r.panes.push({ at: [v.x, v.y, v.z], w: ww, h: hh, ry, open: !!free }); }
    g.pop();
  };
  // each wall is built with its inside looking along +z, and then turned
  wall(w, 0, Z, 's'); yield; wall(w, Math.PI, Z, 'n'); yield; wall(d, -Math.PI / 2, X, 'e'); yield; wall(d, Math.PI / 2, X, 'w'); yield;
  for (const [cw, cd, x, z] of [[w + 1.2, 0.6, 0, -Z - 0.3], [0.6, d, -X - 0.3, 0], [0.6, d, X + 0.3, 0], [w + 1.2, 0.6, 0, Z + 0.3]]) k.col(cw, h + 0.5, cd, x, 0, z, { climb: false, surf: 'wood' });
  g.box(w + 0.3, 0.08, d + 0.3, 0x6a5442, 0, h, 0); /* over the tops of the walls: a crack of one centimetre let the sky in as a row of white dashes */ for (let i = 0; i < 4; i++) { const z = -Z + (i + 0.5) * d / 4; g.box(w, 0.24, 0.2, i % 2 ? 0x54412f + 0x060606 : DARK, 0, h - 0.24, z); } for (const x of [-w * 0.24, w * 0.24]) g.box(0.16, 0.16, d, OLD, x, h - 0.1, 0);
  g.push(0, 0, Z); k.part('doorway', 0, 0, 0.02, Math.PI); g.pop();
}

/** What of `m_ware.py` stands on the floor, and how much of it: width, height, depth. The rest hangs. */
const STANDS: Record<string, V3> = { screen: [1.9, 1.65, 0.5], drawers: [1.5, 1.44, 0.44], nested: [0.8, 0.5, 0.5], fern: [0.34, 0.9, 0.36], besom: [0.2, 1.2, 0.24] };
/** Household things against a wall: which wall, what, how far along it (counted as `win` in `shell`), at what height it hangs (its top; a carved board: its foot), its colours. */
export function against(k: Kit, r: Room, L: ['n' | 's' | 'e' | 'w', string, number, number?, number[]?][]) {
  for (const [side, name, c, y = 0, tint = []] of L) {
    const ry = { s: 0, n: Math.PI, e: -Math.PI / 2, w: Math.PI / 2 }[side], half = (side === 'n' || side === 's' ? r.d : r.w) / 2, at = (o: number): [number, number] => [c * Math.round(Math.cos(ry)) + o * Math.round(Math.sin(ry)), -c * Math.round(Math.sin(ry)) + o * Math.round(Math.cos(ry))], [x, z] = at(-half + (y ? 0.012 : 0.03)), b = STANDS[name];
    k.part(name, x, y, z, ry, 1, tint); if (b) { const [cx, cz] = at(-half + 0.03 + b[2] / 2), turned = side === 'e' || side === 'w'; k.col(turned ? b[2] : b[0], b[1], turned ? b[0] : b[2], cx, 0, cz, { climb: false }); }
  }
}
/** Glazes: the bowl, and where it has run. No two neighbours alike. */
const GLAZE: [number, number][] = [[0xc2b48e, 0x4f7f86], [0x5f927c, 0x2f5a54], [0xc06a3a, 0x5b3226], [0x3f6388, 0x9fbcc4], [0xdcc58a, 0xb0602e], [0x54464a, 0xcf9d50], [0x7fb0ae, 0xe2d6b2], [0x9a4030, 0xe0ad58], [0x66793f, 0xc9c27c]];
export const bowl = (k: Kit, i: number, x: number, y: number, z: number, over = false, s = 1.5) => { const [a, b] = GLAZE[(i * 5 + (i >> 3)) % 9]; over ? k.part(['bowlA', 'bowlB', 'bowlC'][(i * 7) % 3], x, y + 0.08 * s, z, i, s, [a, b], Math.PI) : k.part(['bowlA', 'bowlB', 'bowlC'][(i * 7) % 3], x, y, z, i, s, [a, b]); };

/** The house of the forty bowls (Saltlantern Harbour): a hearth, a long table, a place to sleep, and on the back wall a bowl for everybody who drinks here. */
export function* bowls(k: Kit): Generator<void, Room> {
  const r: Room = { kit: k, w: 8.8, d: 7.4, h: 3.5, spots: {}, panes: [], fires: [] }, g = k.g, X = r.w / 2, Z = r.d / 2;
  yield* shell(k, r, [['n', -2.75, 1.7], ['n', 2.75, 1.7], ['e', 0.7, 2.3], ['w', -1.0, 1.7]]); yield;
  // the bowls: seven on the top board, thirty-three below. A slip of paper under each
  const bx = -0.75, by = 0.78; k.part('rack', bx, by, -Z + 0.02); k.col(3.1, 2.1, 0.36, bx, by, -Z + 0.18, { climb: false });
  { let i = 0; for (let b = 0; b < 5; b++) { const n = b === 4 ? 7 : b === 0 ? 9 : 8, y = by + b * 0.4 + 0.035; for (let j = 0; j < n; j++, i++) { const x = bx - 1.33 + (j + 0.5 + (b % 2 ? 0.08 : -0.04)) * 2.66 / n + (Math.abs(((j + 0.5) / n) - 0.5) < 0.06 ? 0.05 : 0); g.box(0.075, 0.055, 0.004, 0xe6dcc0, x, y - 0.035, -Z + 0.32); for (let q = 0; q < 2 + (i % 2); q++) g.box(0.03 + 0.01 * ((i + q) % 3), 0.007, 0.006, 0x4a3a30, x, y - 0.024 + q * 0.013, -Z + 0.32); if (i !== 13) bowl(k, i, x, y, -Z + 0.17); else r.spots.gap = [x, y, -Z + 0.17, 0]; } yield; } } r.spots.bowls = [bx, 0, -Z + 0.95, Math.PI];
  // the hearth
  const hx = -1.75, hz = -0.35; k.part('hearth', hx, 0.03, hz); k.part('hook', hx, 0.62, hz, 0.4, [1, 1.1, 1]); k.col(1.75, 0.16, 1.3, hx, 0, hz, { climb: false }); r.fires.push({ x: hx, y: 0.1, z: hz, s: 0.62 }); r.spots.pot = [hx, 0.72, hz, 0.4]; k.lamps.push([0, 0, 0, 0]);
  for (const [x, z, c] of [[hx + 0.25, hz + 1.08, 0xb59a62], [hx - 0.55, hz + 1.12, 0x9c7a56], [hx - 1.32, hz + 0.05, 0xb59a62]] as V3[]) k.part('cushion', x, 0, z, x * 3, 1, [c]); r.spots.cat = [hx - 1.32, 0.085, hz + 0.05, 1.2]; r.spots.hearth = [hx + 0.25, 0, hz + 1.12, Math.PI]; yield;
  // the long table under the east window, three cups on it, one of them waiting
  const tx = 2.75, tz = 0.75; for (const q of [-0.92, 0.92]) k.part('mat', tx, 0, tz + q * 0.98, Math.PI / 2 * 0, 1, [q > 0 ? 0x4d6864 : 0x7a4636]); k.part('lowtable', tx, 0.02, tz, Math.PI / 2); k.col(0.86, 0.4, 2.1, tx, 0, tz, { climb: false }); for (const [x, z, c] of [[tx - 0.85, tz - 0.55, 0x9c7a56], [tx - 0.87, tz + 0.5, 0xb59a62], [tx + 0.86, tz - 0.5, 0xb59a62], [tx + 0.86, tz + 0.6, 0x86684a]] as V3[]) k.part('cushion', x, 0, z, x + z, 1, [c]);
  bowl(k, 22, tx + 0.2, 0.38, tz + 0.55); bowl(k, 7, tx - 0.18, 0.38, tz - 0.62); r.spots.tray = [tx - 0.12, 0.38, tz + 0.05, 0]; g.box(0.44, 0.02, 0.3, 0x8a4a38, tx - 0.12, 0.38, tz + 0.05); k.part('dipper', tx + 0.1, 0.38, tz - 0.25, 2.2); r.spots.table = [tx - 0.87, 0, tz + 0.5, Math.PI / 2];
  // a place to sleep, in the corner that keeps warm
  const px = 2.95, pz = -Z + 1.0; k.part('platform', px, 0, pz); k.col(2.7, 0.46, 1.9, px, 0, pz, { surf: 'wood', climb: false }); k.part('quilt', px + 0.05, 0.46, pz + 0.3, 0, 1, [0x4d6b7a, 0xc9a25e]); for (const [i, c] of [[0, 0x8a4a38], [1, 0xcbb98e], [2, 0x5d7a68]]) g.box(0.62, 0.085, 0.4, c, px + 0.95, 0.46 + i * 0.09, pz - 0.6, 0.96); r.spots.bed = [px - 0.2, 0, pz + 1.3, Math.PI]; yield;
  // washing up: a low bench along the west wall, a tub, cloths; and three bowls with water in them, not for drinking
  g.box(0.62, 0.07, 1.9, 0x86664c, -X + 0.42, 0.52, -2.35); for (const z of [-3.1, -1.6]) g.box(0.5, 0.52, 0.09, OLD, -X + 0.42, 0, z); k.col(0.66, 0.6, 1.95, -X + 0.42, 0, -2.35, { climb: false }); g.lathe([[0.2, 0], [0.27, 0.02], [0.3, 0.24], [0.26, 0.24], [0.24, 0.16], [0, 0.16]], 14, 0xa98a66, -X + 0.42, 0.59, -2.75); g.cyl(0.25, 0.25, 0.01, 14, 0x6f8f92, -X + 0.42, 0.74, -2.75); k.part('towels', -X + 0.06, 1.75, -2.6, Math.PI / 2, 1, [0x7f8f7c]); bowl(k, 41, -X + 0.36, 0.59, -2.15, true); bowl(k, 47, -X + 0.5, 0.59, -1.92, true); bowl(k, 52, -X + 0.34, 0.59, -1.7, true);
  g.box(0.5, 0.06, 1.15, 0x9a7a58, -X + 0.4, 0.34, 1.75); for (const z of [1.28, 2.22]) g.box(0.42, 0.34, 0.07, OLD, -X + 0.4, 0, z); k.col(0.5, 0.42, 1.2, -X + 0.4, 0, 1.75, { climb: false }); [[1.4, 1.75, 3], [1.75, 1.45, 6], [2.08, 1.2, 1]].forEach(([z, s, i]) => { const [a, b] = GLAZE[i]; k.part('bowlC', -X + 0.4, 0.4, z, i, s, [a, b]); g.cyl(0.05 * s, 0.05 * s, 0.004, 12, 0x8fb0b2, -X + 0.4, 0.4 + 0.058 * s, z); }); g.beam([-X + 0.6, 0.43, 1.5], [-X + 0.62, 0.43, 1.9], 0.016, 0xc9b27c); r.spots.chime = [-X + 1.15, 0, 1.75, -Math.PI / 2];
  k.part('chest', -2.7, 0, Z - 0.42, Math.PI); k.col(1.0, 0.54, 0.6, -2.7, 0, Z - 0.42, { climb: false }); r.spots.chest = [-2.7, 0, Z - 1.25, 0]; r.spots.lid = [-2.7, 0.5, Z - 0.13, Math.PI];
  k.part('standlamp', X - 0.45, 0, 2.75); k.colCyl(0.2, 1.05, X - 0.45, 0, 2.75, { climb: false }); r.spots.lamp = [X - 0.45, 0, 2.75, 0]; r.spots.lampat = [X - 1.15, 0, 2.6, Math.PI / 2]; yield;
  // what hangs and stands about: tea in boxes, jars, a coat for somebody taller, strings of drying things under the beams
  g.box(1.3, 0.05, 0.26, 0x86664c, 1.55, 1.95, -Z + 0.17); for (let i = 0; i < 4; i++) k.part('teabox', 1.1 + i * 0.3, 1.99, -Z + 0.17, 0.08 * (i % 2 ? 1 : -1), 0.92, [[0x4d6864, 0x8a4a38, 0xc9a25e, 0x5a6a80][i]]); k.part('jarC', -X + 0.42, 0, 0.35, 1, 0.9, [0x8a7560]); k.part('jarA', 1.75, 0, Z - 0.4, 0.3, 0.8, [0x6d7f7a]); k.part('sack', 2.45, 0, Z - 0.4, 0.3, 0.75, [0xc9b48c]);
  { const x = 0.98, z = Z - 0.09; g.box(0.5, 0.07, 0.05, OLD, x + 0.25, 1.78, z); for (const q of [0.1, 0.4]) g.cyl(0.014, 0.014, 0.11, 5, 0x8a6a49, x + q, 1.8, z - 0.06, false); g.box(0.46, 1.05, 0.1, 0x46586a, x + 0.1, 0.72, z - 0.07, 0.62); g.box(0.44, 0.06, 0.11, 0xc9a25e, x + 0.1, 0.74, z - 0.075); } // the coat
  for (const [x, z, n] of [[-3.3, -1.0, 7], [-3.05, 1.0, 5], [1.1, -1.9, 6]] as V3[]) { g.beam([x, 3.28, z], [x + 0.02, 2.35, z], 0.012, 0xb5a272); for (let i = 0; i < n; i++) g.blob(0.055 + 0.012 * (i % 2), [0xb4532f, 0xc98a4a, 0xa9603f][i % 3], x + 0.05 * (i % 2 ? 1 : -1), 2.36 + i * 0.12, z + 0.02 * (i % 3), 1.15, 0.06, 1); }
  against(k, r, [['s', 'scrollA', 3.1, 2.72, [0x4d6864]], ['s', 'herbs', -3.25, 2.78], ['e', 'wallshelf', 2.78, 2.2, [0x5f927c, 0xc06a3a]], ['n', 'garlic', 1.45, 2.3], ['w', 'scrollC', 0.95, 2.6, [0x7a4636]]]); yield;
  r.view = [[-3.6, 2.5, 2.9], [1.5, 0.7, -0.4], [-3.2, 2.3, 3.0], [1.7, 0.7, -0.3]]; k.lamps.length = 0; r.spots.host = [bx - 0.35, 0, -Z + 1.35, 0.25]; r.spots.ally = [1.05, 0, -0.55, -1.9]; r.spots.in = [0, 0, Z - 1.5, Math.PI];
  return r;
}

const PLANS: Record<string, (k: Kit) => Generator<void, Room>> = { bowls, tide, sail, hatch, border, root, bells, oven, ship, goose, strings, letters, shadows, nests };
/** Which door leads into which room: the place, and the how manieth house of it. */
const ROOMS: Record<string, string> = { harbour2: 'bowls', harbour19: 'tide', harbour1: 'sail', flats0: 'hatch', tollgate0: 'border', terns6: 'root', mirror0: 'bells', fold13: 'oven', fold4: 'ship', windharp0: 'goose', harbour30: 'strings', harbour16: 'letters', harbour4: 'shadows', flats7: 'nests' };
export const planned = (id: string) => id in PLANS;
/** A region has rooms of its own (`Homes.invite`): how one is built, and which of its parts have many faces. Without `f` it is gone again. */
export function plan(id: string, f?: (k: Kit) => Generator<void, Room>, heavy: string[] = []) { if (f) { PLANS[id] = f; OWN[id] = heavy; } else { delete PLANS[id]; delete OWN[id]; } }
/** The parts of `tools/blender/props/homes`: asked for before the first house is built. */
export const furnish = () => addPack('homes', HOME as Pack);
/** Builds the room of a door in small steps. */
/** Parts with many faces: made ready bit by bit before the room is begun. The first are in most rooms, the others in one. */
const HEAVY = ['rack', 'hearth', 'mat', 'standlamp', 'platform', 'quilt', 'chest', 'pot', 'towels'], OWN: Record<string, string[]> = { root: ['root'], ship: ['hearship'], oven: ['oven', 'loafA', 'loafB', 'loafC'], goose: ['goose', 'goosehead'] };
export function* roomOf(d: DoorAt, i: number, t: Terrain, ph: Physics): Generator<void, Room> {
  yield* ready([...HEAVY, ...(OWN[d.id] ?? [])]);
  const k = new Kit(t, ph, 'room/' + d.id), back = new THREE.Vector3(0, 0, -2.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), d.ry); k.at(d.x + back.x, d.z + back.z, d.ry, deepOf(i)); k.g.unit = '0'; return yield* PLANS[d.id](k);
}
/** One thing out of the pack that moves by itself: a group of its own, counted from its own zero. */
export function thing(t: Terrain, ph: Physics, name: string, tint: number[] = [], more?: (k: Kit) => void) { const k = new Kit(t, ph, name); k.loose = true; k.at(0, 0, 0, 0); if (name) k.part(name, 0, 0, 0, 0, 1, tint); more?.(k); const g = k.mesh(); g.traverse(o => { if ((o as THREE.Mesh).isMesh) o.matrixAutoUpdate = false; }); return g; }
