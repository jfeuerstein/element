// The people of the great city: who they are and how they hold themselves. Words for what they say come with the region's story. Terms as in src/data/cast.ts, src/models/stance.ts and bearing.ts.
import type { Who } from '../../../data/cast';
import type { Bearing } from '../../../models/bearing';
import type { Stance } from '../../../models/stance';
import type { Look } from '../../../models/people';
import type { Hand } from '../../../models/moves';
const who = (id: string, name: string, role: string, at: [number, number, number?, number?], look: Look, o: Partial<Who> = {}): Who => ({ id: `stair.${id}`, name, role, at, look: { id: `stair.${id}`, seed: [...id].reduce((a, q) => (a * 31 + q.charCodeAt(0)) % 997, 7), ...look }, ...o });
export const PEOPLE: Who[] = [
  who('eda', 'Eda', 'Keeper of the Twelfth', [798, -2371], { edge: 'neck', fore: 'bare', foot: 'boot', stand: 4, build: 'reed', scale: 1.045, legs: 'bare', rest: 0, face: 2, own: { wd: -0.075, len: 0.085, hol: 1, ck: 0.007, jw: 0.002, ch: 0.004, cd: 0.004, nl: 0.0072, hump: 0.75, nt: -0.0045, nw: 0.002, ex: -0.0006, eh: -0.44, ew: -0.06, et: -0.0022, by: -0.0016, er: 0.32, mw: 0.24, nk: -0.003, mid: 1.8, mc: 0.6, ms: 1.6, mp: -0.4 }, bangs: 'up', brow: 1.5, skin: 0x935f3e, hair: 0xf1ede3, eye: 0x7f9a92, fem: 1, age: 'elder', hairStyle: 'bun', sleeve: 'wide', cut: 'robe', length: 'knee', neck: 'cross', belt: 'wide', coat: 0xbfae72, trim: 0x23616b, under: 0xe4dbc4, pants: 0x5d564b, sash: 0x4d463c, boot: 0x3b3733, panel: 0xd9d2bf, scarf: 0, piece: ['stair.eda.ladle'] }, { pitch: 0.8, pose: 'idle' }),
  who('sela', 'Sela', 'Baker', [461, -1730], { edge: 'all', fore: 'bare', foot: 'boot', stand: 2, build: 'round', stout: 1.2, scale: 1.09, legs: 'loose', rest: 1, face: 1, own: { wd: 0.075, len: -0.03, fat: 0.021, ck: 0.001, jw: 0.004, ch: -0.003, cd: 0.001, nl: 0.0052, nw: 0.0066, np: 0.8, nt: 0.0004, ex: 0.0012, eh: -0.44, ew: -0.10, et: -0.0010, by: 0.0010, ba: 0.0012, er: 0.10, mw: 0.24, nk: 0.017, mid: 0.9, mc: 2.2, ms: 0.6, mp: -1.4, sink: 0.040, slope: 0.018, arc: 1, flour: 0.72 }, bangs: 'up', brow: 2.1, skin: 0xc47f5e, hair: 0x7d716b, eye: 0x5a3c2a, fem: 1, age: 'elder', hairStyle: 'bun', hat: 'none', hatCol: 0xece2cb, sleeve: 'tight', cut: 'robe', length: 'long', neck: 'cross', belt: 'wide', coat: 0xd6a85f, trim: 0x7a3a34, under: 0xeee4cd, pants: 0x5a5048, sash: 0x5e4a36, boot: 0x4a3a32, panel: 0xeadfc6, scarf: 0 }, { pitch: 0.9, pose: 'idle' }),
];
const F = (x: number, z: number, yaw: number, heel = 0, knee = 0) => ({ at: [x, z] as [number, number], yaw, heel, knee });
/** Both wrists hang over the pole that lies across her shoulders. */
const OVER: Hand = { at: [0.54, 0.22, -0.06], el: [0.35, -1, 0.35], fist: 0.3, f: [0.12, -0.72, 0.7], p: [0, -0.7, -0.72] }, other = (h: Hand): Hand => ({ ...h, at: [-h.at[0], h.at[1], h.at[2]], el: [-h.el[0], h.el[1], h.el[2]], f: h.f && [-h.f[0], h.f[1], h.f[2]], p: h.p && [-h.p[0], h.p[1], h.p[2]] }), set = (h: Hand, y: number, z: number): Hand => ({ ...h, at: [h.at[0], h.at[1] + y, h.at[2] + z] });      // measured until each palm lies on the pole, which does not lie level
/** Forearms crossed on top of a big belly, elbows close: each hand lies on the other arm. */
const CROSS: Hand = { at: [-0.31, -0.36, 0.5], el: [1, -0.7, 0], fist: 0.75, f: [-1, -0.12, -0.35], p: [0, -0.6, -0.8] };
/** One hand up at the rim of the basket on her head, the other fist on her hip. */
const RIM: Hand = { at: [0.2, 0.56, 0.12], el: [1, -0.3, -0.1], fist: 0.12, f: [-0.35, 0.9, 0.15], p: [-0.9, 0.35, 0] }, AKIMBO: Hand = { at: [0.2, -0.56, 0.16], el: [1, 0.1, -0.35], fist: 0.7, f: [-0.6, -0.5, 0.6], p: [-1, 0, -0.2] };
export const STANCES: Record<string, Stance> = {
  /** both feet planted wide, forearms crossed on top of her belly, weight back on her heels: she has all day, you have not */
  'stair.sela': { h: 0.985, by: [0.0, -0.03], hip: [0.05, -0.05, 0.02], chest: [-0.05, -0.02, -0.02], head: [0.06, 0.02, -0.05], l: F(0.17, 0.03, 0.42), r: F(-0.17, 0.0, -0.42), arm: 24, turn: 1, L: CROSS, R: other({ ...CROSS, at: [-0.29, -0.44, 0.46] }) },
  /** the same with forty loaves on her head: straight under them */
  'stair.sela+': { h: 0.99, by: [0.0, -0.02], hip: [0.05, -0.03, 0.02], chest: [-0.04, 0, -0.01], head: [0.02, 0, 0], l: F(0.15, 0.03, 0.42), r: F(-0.15, 0.0, -0.36), arm: 24, turn: 1, L: RIM, R: other(AKIMBO) },
  /** bent where the leg begins and straight above it, the way one stands who has looked into deep water for fifty years; the face comes up to whoever is there */
  'stair.eda': { h: 0.97, by: [0.03, -0.15], hip: [0.1, 0.52, -0.05], chest: [-0.06, 0.72, 0.03], head: [0.06, 0.08, 0.08], l: F(0.075, 0.05, 0.28), r: F(-0.095, -0.05, -0.34), arm: 24, turn: 1, L: set(OVER, 0, -0.12), R: set(other(OVER), 0.02, -0.17) },
};
export const WALKS: Record<string, Bearing> = {
  /** rolls from one foot to the other like a boat at a landing, elbows away from a coat that is wider than she is */
  'stair.sela': { tip: -0.04, lead: 0.03, breast: -0.05, drop: 0.02, track: 0.15, toe: 0.3, chin: -0.03, arms: { wide: 0.24, bend: 0.22, fist: 0.5, sway: 2.0 } },
  'stair.sela+': { tip: -0.02, lead: 0.02, breast: 0, drop: 0, track: 0.12, toe: 0.25, chin: 0, arms: { wide: 0.2, bend: 0.1, fist: 0.4, sway: 1.5, keep: [RIM, null] } },
  'stair.eda': { lift: 0.13, tip: 0.3, lead: -0.06, breast: 0.05, drop: 0, track: 0.06, toe: 0.06, chin: 0.05, arms: { keep: [set(OVER, 0.04, -0.18), set(other(OVER), -0.05, -0.12)] } },
};
/** What their hands do while they speak, by mood (`SAY` in src/models/stance.ts). Eda never lets go of her pole with both hands: 24 is how she stands, the others move one hand only. */
export const SAYS: Record<string, Record<number, number[]>> = {
  /** folded arms, and between them an open palm that puts something in front of you */
  'stair.sela': { 0: [24, 21, 24], 1: [21, 24], 2: [24], 3: [24], 4: [24, 4], 5: [21, 24], 6: [21], 7: [24, 21], 8: [21, 24], 9: [24, 21], 10: [4], 12: [24], 15: [21, 24], 16: [24], 17: [24, 4] },
  /** loaves first: the hand at the rim stays there, whatever is said */
  'stair.sela+': Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 16, 17].map(m => [m, [24]])),
  'stair.eda': { 0: [24, 9, 24], 1: [24, 9], 2: [12, 24], 3: [24], 4: [24, 25], 5: [9, 24], 6: [25], 7: [24, 9, 25], 8: [9, 12], 9: [24, 9], 10: [25], 12: [12], 15: [24, 9], 16: [24], 17: [11, 24] },
};
/** What each of them carries at work: packs of their own beside the body. */
export const CARRY: Record<string, string[]> = { 'stair.eda': ['stair.eda.ladle'], 'stair.sela': ['stair.sela.tray'] };
/** The same person with what they carry at work (Sela: bread on her head), and with nothing in their hands or on their shoulders, to sit at a table. */
export const laden = (l: Look): Look => ({ ...l, piece: CARRY[l.id ?? ''], as: `${l.id}+` in STANCES ? `${l.id}+` : undefined }), unladen = (l: Look): Look => ({ ...l, piece: undefined });
