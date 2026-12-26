// The two doors in the street that lead into a room: a wooden porch before the wall of the soup square, and the door of the house with the long roof on the left quay of the Third. The leaves themselves slide, and are drawn by the houses (game/houses.ts); behind them is a painted hand's breadth of room, which one sees for half a second.
import type { Kit } from '../../../models/kit';
import { basin, FRAMES, GUILD, MILK, QUAY, SIX } from '../places/plan';
import { DOOR } from '../places/twelve';
type At = [number, number, number, number];
const H = Math.PI / 2, POST = 0x5f4334, RAIL = 0x6e4f3c, q1 = basin(1).level + QUAY, q3 = basin(3).level + QUAY, put = (n: number, x: number, y: number, z: number, yaw: number): At => { const f = FRAMES[n - 1], [X, Z] = f.out(x, z); return [X, y, Z, yaw + f.ry]; };
/** The front of the wall behind the soup square, and where along it the porch stands. */
const WALL = -125.8, ALONG = 2.0, DEEP = 0.62;
export const KITCHEN = { at: put(1, WALL + DEEP - 0.1, q1 + 0.12, ALONG, H), w: 1.3, h: 2.05, tint: [0x7a5440, 0x5f4334] };
/** House A1 of the left quay: its middle, and its door to the left of it. */
const LONG: [number, number] = [-79, 14.8], SIDE = -2.08, FRONT = 4.67;
export const PANSHOP = { at: put(3, LONG[0] + FRONT, q3 + 0.09, LONG[1] - SIDE, H), w: 1.12, h: 1.98, tint: [0x7a4a38, 0x6b3a2c] };
/** The office of the notes, on the right quay of the Sixth: the front is that of the guild (places/sixth.ts), its door stands a hand's breadth before it. */
const GUILDS = FRAMES[5].b.wide / 2 + 4.6;
export const OFFICE = { at: put(6, GUILDS - 0.3, SIX.quay + 0.32, GUILD.office[0], -H), w: 1.3, h: 2.05, tint: [0x4f6a66, 0x3f5653] };
/** Where Nesu works, in Milk Street: her door stands a hand's breadth before the front (places/ninth.ts). */
export const PRINTS = { at: put(9, -FRAMES[8].b.wide / 2 - MILK.hill + 0.09, basin(9).level + QUAY + 0.02, MILK.doors[0], H), w: 1.2, h: 2.05, tint: [0x35608c, 0x2f5478] };
/** The Last Door, on the pier over the meadow (places/twelfth.ts); and the school of the Tenth, in the yard with the tubs (places/tenth.ts). */
export const KEEPER = { at: put(12, DOOR.house[1] + 0.1, DOOR.y + 0.09, DOOR.at, H), w: 1.2, h: 2.05, tint: [0x3f6f8c, 0x35607a] };
export const SCHOOL = { at: put(10, -FRAMES[9].b.wide / 2 - 6.4 + 0.1, basin(10).level + QUAY + 0.05, 17.7, H), w: 1.2, h: 2.05, tint: [0x74866c, 0x65775e] };
export const inside = (k: Kit, x: number, y: number, z: number) => { k.lit.push(x, y, z, H); glow(k, PRINTS.w, PRINTS.h, 0, [0xb08a5a, 0xe6bd7a, 0x5f4a38]); k.lit.pop(); };
/** What one sees behind the leaves while they stand open. `z`: how far behind them, `x`: half its width. */
function glow(k: Kit, w: number, h: number, z: number, c: [number, number, number]) { const L = k.lit; L.box(w, h, 0.02, c[0], 0, 0, z); L.box(w, h * 0.24, 0.022, c[2], 0, 0, z); L.box(w * 0.42, h * 0.8, 0.024, c[1], -w * 0.1, h * 0.06, z); for (const s of [-1, 1]) L.box(0.07, h, 0.026, c[2], s * w * 0.42, 0, z); L.box(w * 0.7, 0.05, 0.03, c[2], 0, h * 0.66, z); for (let i = 0; i < 4; i++) L.box(0.11, 0.12, 0.03, [0xd9a860, 0xb5653a][i % 2], -w * 0.26 + i * w * 0.17, h * 0.69, z); }
/** Round the door of the office: two posts, a lintel, and the painted hand's breadth with the drawers in it. Frame of the Sixth. */
export function desk(k: Kit) { const g = k.g, Q = SIX.quay, z = GUILD.office[0]; k.lit.push(GUILDS - 0.2, Q + 0.32, z, -H); glow(k, OFFICE.w, OFFICE.h, 0, [0xa88a58, 0xe0b872, 0x5f4a38]); k.lit.pop(); for (const s of [-1, 1]) g.box(0.42, 2.5, 0.24, POST, GUILDS - 0.21, Q, z + s * (OFFICE.w / 2 + 0.12)); g.box(0.46, 0.36, OFFICE.w + 0.62, POST, GUILDS - 0.22, Q + 0.32 + OFFICE.h, z); g.box(0.62, 0.09, OFFICE.w + 0.9, RAIL, GUILDS - 0.28, Q + 0.68 + OFFICE.h, z); }
/** The porch of the kitchen, in the frame of the First: two posts, a sill of stone, boards, a lamp, and tiles over it like over every door here. */
export function porch(k: Kit) {
  const g = k.g, W = KITCHEN.w, h = KITCHEN.h; g.push(WALL, q1, ALONG, H); k.lit.push(WALL, q1 + 0.12, ALONG, H); k.win.push(WALL, q1, ALONG, H); glow(k, W, h, 0.2, [0xb98a4e, 0xe0b068, 0x6e4c2f]); k.lit.pop();
  g.box(2.5, 0.14, DEEP + 0.55, 0xa39c8a, 0, -0.02, (DEEP + 0.55) / 2); g.box(1.5, 0.05, 0.3, 0x8b8474, 0, 0.09, DEEP + 0.2);
  for (const s of [-1, 1]) { g.box(0.2, 2.62, 0.2, POST, s * (W / 2 + 0.12), 0, DEEP); g.box(0.09, 2.5, DEEP, 0x7e6248, s * (W / 2 + 0.06), 0, DEEP / 2); for (let i = 0; i < 2; i++) g.box(0.24, 2.2, 0.06, [0x8d6d4c, 0x98785a][i], s * (W / 2 + 0.34 + i * 0.25), 0.1, 0.05 + 0.02 * i); g.beam([s * (W / 2 + 0.12), 2.3, DEEP], [s * (W / 2 + 0.12), 2.62, DEEP + 0.42], 0.08, RAIL); } g.box(W + 0.9, 0.2, 0.22, POST, 0, h + 0.14, DEEP); g.box(W + 0.24, 0.32, DEEP - 0.06, 0x7e6248, 0, h + 0.13, DEEP / 2);
  // rafters, a skin of boards, nine rows of tiles whose ends are glazed
  { const y = (z: number) => 3.02 - 0.36 * z, z1 = DEEP + 0.62, R = 1.36; for (let i = 0; i < 5; i++) g.beam([-1.1 + i * 0.55, y(0) - 0.12, 0.04], [-1.1 + i * 0.55, y(z1) - 0.1, z1 - 0.06], 0.08, RAIL); g.quad([-R, y(0) - 0.04, 0], [-R, y(z1) - 0.04, z1], [R, y(z1) - 0.04, z1], [R, y(0) - 0.04, 0], 0x4a4440); g.quad([R, y(0) - 0.07, 0], [R, y(z1) - 0.07, z1], [-R, y(z1) - 0.07, z1], [-R, y(0) - 0.07, 0], RAIL); g.box(2 * R, 0.09, 0.05, 0xb07c3c, 0, y(z1) - 0.1, z1);
    for (let i = 0; i < 10; i++) { const x = -R + 0.05 + i * (2 * R - 0.1) / 9; for (let j = 0; j < 3; j++) g.beam([x, y(j * z1 / 3) + 0.02 - 0.012 * j, j * z1 / 3], [x, y((j + 1) * z1 / 3) + 0.03 - 0.012 * j, (j + 1) * z1 / 3 + 0.03], 0.13, [0x5a524c, 0x665d55, 0x504a46][(i + j) % 3], 0.09); g.push(x, y(z1) + 0.0, z1 + 0.03, 0, H); g.cyl(0.075, 0.075, 0.03, 8, [0xc98a3c, 0xb87a34][i % 2], 0, 0, 0); g.pop(); } g.beam([-R - 0.04, y(0) + 0.08, 0.06], [R + 0.04, y(0) + 0.08, 0.06], 0.16, 0x8a6a3c, 0.14); }
  g.pop(); k.win.pop();
  const on = (x: number, z: number): [number, number] => [WALL + z, ALONG - x]; { const [x, z] = on(W / 2 + 0.5, DEEP + 0.3); k.lantern(x, q1 + 1.72, z, 0.19, 0xffb45a, 0.4); }
  // the slit beside it, where the light comes in: a stone frame and three bars
  g.push(WALL, q1, ALONG + 2.6, H); k.win.push(WALL, q1, ALONG + 2.6, H); g.box(1.4, 0.14, 0.2, 0xaaa391, 0, 1.26, 0.06); g.box(1.4, 0.16, 0.2, 0xaaa391, 0, 2.24, 0.06); for (const s of [-1, 1]) g.box(0.16, 0.86, 0.18, 0x97907f, s * 0.62, 1.39, 0.05); k.win.box(1.1, 0.86, 0.03, 0xffc772, 0, 1.39, 0.02); for (const x of [-0.28, 0, 0.28]) g.box(0.045, 0.86, 0.045, 0x4d4a49, x, 1.39, 0.09); g.pop(); k.win.pop();
  k.col(DEEP - 0.12, 2.6, W + 0.5, WALL + (DEEP - 0.12) / 2, q1, ALONG, { surf: 'wood' }); for (const s of [-1, 1]) k.col(0.24, 2.6, 0.24, WALL + DEEP, q1, ALONG + s * (W / 2 + 0.12), { surf: 'wood' }); k.col(DEEP + 0.55, 0.12, 2.5, WALL + (DEEP + 0.55) / 2, q1, ALONG, { surf: 'stone' });
}
/** What stands before the door of the house with the long roof: the painted hand's breadth, and what one hears of it: pans on the wall, and one as large as a table that leans there. Frame of the Third. */
export function sign(k: Kit) {
  const f = FRAMES[2], g = k.g, [x, z] = LONG; k.at(f.b.x, f.b.z, f.ry, 0); const L: [number, number, number, number] = [x + FRONT - 0.035, q3 + 0.09, z - SIDE, H]; k.lit.push(...L); glow(k, PANSHOP.w, PANSHOP.h, 0, [0xa8683a, 0xe0924a, 0x5c3a28]); k.lit.pop();
  const pan = (u: number, y: number, r: number, c: number, out = 0.08, lean = 0) => { g.push(x + FRONT - 0.17 + out, q3 + y, z - u, H, H - lean); g.lathe([[0, 0], [r * 0.82, 0], [r, r * 0.34], [r * 0.94, r * 0.34], [r * 0.76, 0.03], [0, 0.03]], 16, [c, c, 0xd98a58, 0xb8693c, 0x9a5432, 0x9a5432]); g.pop(); };
  pan(-3.12 + 0.02, 0.62, 0.46, 0xb8693c, 0.62, 0.24); pan(-1.18, 1.78, 0.15, 0xc4794a, 0.02); pan(-1.18, 1.36, 0.11, 0xa85c36, 0.02);
}
