// The front doors along the quays of the city that lead nowhere: where they are in the houses that are drawn (parts.ts), so that one can knock at them. The two that open are in rooms/.
import type { DoorAt } from '../../../models/rooms';
import type { Knock } from '../../../data/knocks';
import { basin, QUAY } from '../places/plan';
import { homesOf } from '../places/town';
import { AT_DOORS } from '../story/knocks';
/** By the kind of front: how far to the side of the middle, how far out, how wide, how high. In a `C` one knocks at the post beside the open doorway. (Measured by rays; the bakehouses, `K`, have their own ways.) */
const FRONT: Record<string, [number, number, number, number]> = { A: [-2.08, 4.58, 1.08, 1.98], B: [-0.65, 4.55, 1.2, 1.96], C: [-0.32, 4.6, 0.6, 1.96] };
/** Every door on a quay, and what is said behind it. `but`: places that are somebody else's, x and z. */
export function quayDoors(but: number[][]): { list: DoorAt[]; words: Record<string, Knock> } {
  const list: DoorAt[] = [], words: Record<string, Knock> = {}; for (const n of [1, 2, 3, 4, 5, 6, 8, 9]) { if (!AT_DOORS[n]) continue; /* no words yet: no knock */ let i = 0; for (const h of homesOf(n)) { const F = FRONT[h.id[0]]; if (!F || Math.abs(h.y - basin(n).level - QUAY) > 0.6) continue; const c = Math.cos(h.ry), s = Math.sin(h.ry), x = h.x + F[0] * c + F[1] * s, z = h.z - F[0] * s + F[1] * c; if (but.some(q => Math.hypot(q[0] - x, q[1] - z) < 1.6)) continue; const id = `city.${n}.${i}`, k = AT_DOORS[n][i % AT_DOORS[n].length]; i++; words[id] = k; list.push({ id, x, y: h.y + 0.06, z, ry: h.ry, w: F[2], h: F[3], room: false, seed: n * 40 + i, place: 'stair', panes: [], ridge: [h.x, h.y + 8, h.z], shed: false }); } } return { list, words }; }
/** The five doors that are for sale on the fourth boat of the Haggle. They stand there, and somebody answers behind each of them; but only as long as that boat lies in the ring. */
export function soldDoors(at: (i: number) => { x: number; y: number; z: number; yaw: number }): { list: DoorAt[]; words: Record<string, Knock> } {
  const list: DoorAt[] = [], words: Record<string, Knock> = {}; for (let i = 0; i < 5; i++) { const q = at(i), id = `city.7.${i}`; words[id] = AT_DOORS[7][i]; list.push({ id, x: q.x - 0.98 * Math.sin(q.yaw), y: q.y, z: q.z - 0.98 * Math.cos(q.yaw), ry: q.yaw, w: 0.92, h: 2.0, room: false, seed: 280 + i, place: 'stair', panes: [], ridge: [q.x, q.y + 8, q.z], shed: false }); } return { list, words };
}
