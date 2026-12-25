// The people of the great city: who they are and how they hold themselves. Words for what they say come with the region's story. Terms as in src/data/cast.ts, src/models/stance.ts and bearing.ts.
import type { Who } from '../../../data/cast';
import type { Bearing } from '../../../models/bearing';
import type { Stance } from '../../../models/stance';
import type { Look } from '../../../models/people';
import type { Hand } from '../../../models/moves';
import { wear } from './outfits';
const who = (id: string, name: string, role: string, at: [number, number, number?, number?], look: Look, o: Partial<Who> = {}): Who => ({ id: `stair.${id}`, name, role, at, look: { id: `stair.${id}`, seed: [...id].reduce((a, q) => (a * 31 + q.charCodeAt(0)) % 997, 7), ...look }, ...o });
export const PEOPLE: Who[] = [
  who('eda', 'Eda', 'Keeper of the Twelfth', [798, -2371], { edge: 'neck', fore: 'bare', foot: 'boot', stand: 4, build: 'reed', scale: 1.045, legs: 'bare', rest: 0, face: 2, own: { wd: -0.075, len: 0.085, hol: 1, ck: 0.007, jw: 0.002, ch: 0.004, cd: 0.004, nl: 0.0072, hump: 0.75, nt: -0.0045, nw: 0.002, ex: -0.0006, eh: -0.44, ew: -0.06, et: -0.0022, by: -0.0016, er: 0.32, mw: 0.24, nk: -0.003, mid: 1.8, mc: 0.6, ms: 1.6, mp: -0.4 }, bangs: 'up', brow: 1.5, skin: 0x935f3e, hair: 0xf1ede3, eye: 0x7f9a92, fem: 1, age: 'elder', hairStyle: 'bun', sleeve: 'wide', cut: 'robe', length: 'knee', neck: 'cross', belt: 'wide', coat: 0xbfae72, trim: 0x23616b, under: 0xe4dbc4, pants: 0x5d564b, sash: 0x4d463c, boot: 0x3b3733, panel: 0xd9d2bf, scarf: 0, piece: ['stair.eda.ladle'] }, { pitch: 0.8, pose: 'idle' }),
  who('sela', 'Sela', 'Baker', [461, -1730], wear({ stand: 2, build: 'barrel', stout: 1.22, scale: 1.03, rest: 1, face: 4, own: { wd: 0.07, len: 0.0, fat: 0.010, ck: 0.001, jw: 0.013, ch: 0.007, cd: 0.004, nl: 0.0066, nw: 0.0062, np: 0.55, hump: 0.35, nt: -0.001, ex: 0, eh: -0.42, ew: -0.12, et: -0.0024, er: 0.28, mw: 0.36, by: -0.0012, nk: 0.004, mid: 1.6, mc: 1.4, ms: -1.2, mp: -0.4 }, bangs: 'up', brow: 1.6, skin: 0xc0825f, hair: 0xb9aea2, eye: 0x6a4a34, fem: 1, age: 'elder', hairStyle: 'bun', hat: 'none', hatCol: 0xefe5cc }, 's_mill', 0, 0), { pitch: 0.9, pose: 'idle' }),
];
const F = (x: number, z: number, yaw: number, heel = 0, knee = 0) => ({ at: [x, z] as [number, number], yaw, heel, knee });
/** Both wrists hang over the pole that lies across her shoulders. */
const OVER: Hand = { at: [0.54, 0.22, -0.06], el: [0.35, -1, 0.35], fist: 0.3, f: [0.12, -0.72, 0.7], p: [0, -0.7, -0.72] }, other = (h: Hand): Hand => ({ ...h, at: [-h.at[0], h.at[1], h.at[2]], el: [-h.el[0], h.el[1], h.el[2]], f: h.f && [-h.f[0], h.f[1], h.f[2]], p: h.p && [-h.p[0], h.p[1], h.p[2]] }), set = (h: Hand, y: number, z: number): Hand => ({ ...h, at: [h.at[0], h.at[1] + y, h.at[2] + z] });      // measured until each palm lies on the pole, which does not lie level
/** One forearm over the other, low, each hand lying in the crook of the other arm. */
const CROSS: Hand = { at: [-0.36, -0.47, 0.44], el: [1, -0.55, -0.1], fist: 0.45, f: [-1, 0.12, 0.05], p: [0, -0.25, -1] };
export const STANCES: Record<string, Stance> = {
  /** both feet planted wide, forearms crossed over the sash, weight back on her heels: she has all day, you have not */
  'stair.sela': { h: 0.985, by: [0.0, -0.03], hip: [0.06, -0.06, 0.02], chest: [-0.05, -0.02, -0.02], head: [0.08, 0.02, -0.06], l: F(0.16, 0.03, 0.42), r: F(-0.16, 0.0, -0.42), arm: 24, turn: 1, L: { ...CROSS, at: [-0.36, -0.44, 0.50] }, R: other({ ...CROSS, at: [-0.38, -0.54, 0.42] }) },
  /** bent where the leg begins and straight above it, the way one stands who has looked into deep water for fifty years; the face comes up to whoever is there */
  'stair.eda': { h: 0.97, by: [0.03, -0.15], hip: [0.1, 0.52, -0.05], chest: [-0.06, 0.72, 0.03], head: [0.06, 0.08, 0.08], l: F(0.075, 0.05, 0.28), r: F(-0.095, -0.05, -0.34), arm: 24, turn: 1, L: set(OVER, 0, -0.12), R: set(other(OVER), 0.02, -0.17) },
};
export const WALKS: Record<string, Bearing> = {
  /** rolls from one foot to the other like a boat at a landing, elbows away from a coat that is wider than she is */
  'stair.sela': { tip: -0.04, lead: 0.03, breast: -0.05, drop: 0.02, track: 0.15, toe: 0.3, chin: -0.03, arms: { wide: 0.24, bend: 0.22, fist: 0.5, sway: 2.0 } },
  'stair.eda': { tip: 0.3, lead: -0.06, breast: 0.05, drop: 0, track: 0.06, toe: 0.06, chin: 0.05, arms: { keep: [set(OVER, 0.04, -0.18), set(other(OVER), -0.05, -0.12)] } },
};
/** What their hands do while they speak, by mood (`SAY` in src/models/stance.ts). Eda never lets go of her pole with both hands: 24 is how she stands, the others move one hand only. */
export const SAYS: Record<string, Record<number, number[]>> = {
  'stair.eda': { 0: [24, 9, 24], 1: [24, 9], 2: [12, 24], 3: [24], 4: [24, 25], 5: [9, 24], 6: [25], 7: [24, 9, 25], 8: [9, 12], 9: [24, 9], 10: [25], 12: [12], 15: [24, 9], 16: [24], 17: [11, 24] },
};
/** The same person with nothing in their hands or on their shoulders, to sit at a table. */
export const unladen = (l: Look): Look => ({ ...l, piece: undefined });
