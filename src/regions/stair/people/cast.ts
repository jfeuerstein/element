// The people of the great city: who they are and how they hold themselves. Words for what they say come with the region's story. Terms as in src/data/cast.ts, src/models/stance.ts and bearing.ts.
import type { Who } from '../../../data/cast';
import type { Bearing } from '../../../models/bearing';
import type { Stance } from '../../../models/stance';
import type { Look } from '../../../models/people';
import type { Draw, Foot, Hand } from '../../../models/moves';
const who = (id: string, name: string, role: string, at: [number, number, number?, number?], look: Look, o: Partial<Who> = {}): Who => ({ id: `stair.${id}`, name, role, at, look: { id: `stair.${id}`, seed: [...id].reduce((a, q) => (a * 31 + q.charCodeAt(0)) % 997, 7), ...look }, ...o });
export const PEOPLE: Who[] = [
  who('eda', 'Eda', 'Keeper of the Twelfth', [798, -2371], { edge: 'neck', fore: 'bare', foot: 'boot', stand: 4, build: 'reed', scale: 1.045, legs: 'bare', rest: 0, face: 2, own: { wd: -0.075, len: 0.085, hol: 1, ck: 0.007, jw: 0.002, ch: 0.004, cd: 0.004, nl: 0.0072, hump: 0.75, nt: -0.0045, nw: 0.002, ex: -0.0006, eh: -0.44, ew: -0.06, et: -0.0022, by: -0.0016, er: 0.32, mw: 0.24, nk: -0.003, mid: 1.8, mc: 0.6, ms: 1.6, mp: -0.4 }, bangs: 'up', brow: 1.5, skin: 0x935f3e, hair: 0xf1ede3, eye: 0x7f9a92, fem: 1, age: 'elder', hairStyle: 'bun', sleeve: 'wide', cut: 'robe', length: 'knee', neck: 'cross', belt: 'wide', coat: 0xbfae72, trim: 0x23616b, under: 0xe4dbc4, pants: 0x5d564b, sash: 0x4d463c, boot: 0x3b3733, panel: 0xd9d2bf, scarf: 0, piece: ['stair.eda.ladle'] }, { pitch: 0.8, pose: 'idle' }),
  who('sela', 'Sela', 'Baker', [461, -1730], { edge: 'all', fore: 'bare', foot: 'boot', stand: 2, build: 'round', stout: 1.2, scale: 1.09, legs: 'loose', rest: 1, face: 1, own: { wd: 0.075, len: -0.03, fat: 0.021, ck: 0.001, jw: 0.004, ch: -0.003, cd: 0.001, nl: 0.0052, nw: 0.0066, np: 0.8, nt: 0.0004, ex: 0.0012, eh: -0.44, ew: -0.10, et: -0.0010, by: 0.0010, ba: 0.0012, er: 0.10, mw: 0.24, nk: 0.017, mid: 0.9, mc: 2.2, ms: 0.6, mp: -1.4, sink: 0.040, slope: 0.018, arc: 1, flour: 0.72 }, bangs: 'up', brow: 2.1, skin: 0xc47f5e, hair: 0x7d716b, eye: 0x5a3c2a, fem: 1, age: 'elder', hairStyle: 'bun', hat: 'none', hatCol: 0xece2cb, sleeve: 'tight', cut: 'robe', length: 'long', neck: 'cross', belt: 'wide', coat: 0xd6a85f, trim: 0x7a3a34, under: 0xeee4cd, pants: 0x5a5048, sash: 0x5e4a36, boot: 0x4a3a32, panel: 0xeadfc6, scarf: 0 }, { pitch: 0.9, pose: 'idle' }),
  who('anka', 'Dorai Anka', 'Captain of the rope', [128, -905], { edge: 'neck', fore: 'bare', foot: 'boot', stand: 2, air: 'proud', build: 'barrel', scale: 1.075, legs: 'bare', rest: 0, face: 4, own: { wd: 0.05, jw: 0.025, jy: -0.0125, ch: 0.021, cd: 0.004, len: 0.05, fat: 0.006, hol: 0.3, nw: 0.0062, np: 0.2, nl: 0.0025, nt: -0.0015, hump: 0.5, eh: -0.56, ew: -0.13, et: -0.0034, by: -0.0002, ba: -0.0010, bl: 0.5, mw: 0.16, lip: -0.2, nk: 0.026, mid: 2, mc: -1.4, ms: 1.2, mp: 0.4, dr: 0.8, sink: 0.012 }, bangs: 'up', brow: 0.95, skin: 0xb97650, hair: 0x9a9288, eye: 0x64747a, fem: 1, hairStyle: 'crop', sleeve: 'short', cut: 'jacket', length: 'short', neck: 'cross', belt: 'wide', coat: 0x93806e, trim: 0x5a3d30, under: 0xd9cfb8, pants: 0x5b5a4a, sash: 0x4a4238, boot: 0x46382e, scarf: 0 }, { pitch: 0.85, pose: 'idle' }),
  who('veck', 'Veck', 'Counts the rope', [112, -888], { edge: 'none', fore: 'bare', foot: 'boot', stand: 0, build: 'small', scale: 0.985, legs: 'bare', rest: 1, face: 1, own: { wd: -0.06, len: -0.05, ck: 0.006, hol: 0.75, jw: -0.003, ch: -0.003, cd: 0.003, nw: 0.0034, nl: 0.0036, nt: -0.002, eh: 0.2, ew: 0.08, ir: 0.2, er: 0.75, by: 0.002, ba: 0.002, mw: 0.06, lip: -0.5, nk: -0.002, sink: 0.03, mc: 2.2, ms: 0.6, mp: -1.6 }, bangs: 'up', brow: 0.8, skin: 0x8f5b3b, hair: 0xf3efe6, eye: 0x4a3524, fem: 0, age: 'elder', hairStyle: 'bald', sleeve: 'wide', cut: 'tunic', length: 'short', neck: 'cross', belt: 'sash', coat: 0x3c4f86, trim: 0x2c3a62, under: 0xd9cfb8, pants: 0x6a6252, sash: 0x5a4632, boot: 0x4a3c30, scarf: 0 }, { pitch: 1.05, pose: 'idle' }),
  who('rin', 'Rin', 'Has the stick', [120, -896], { edge: 'neck', fore: 'cuff', foot: 'boot', stand: 3, feet: 6, air: 'shy', build: 'small', scale: 1.15, legs: 'bare', rest: 0, face: 1, own: { wd: 0.03, fat: 0.005, ex: 0.0014, eh: -0.3, ew: -0.02, bt: -0.003, by: 0.0006, nl: -0.0015, nw: 0.0004, mw: -0.06, mc: -0.5, ms: 0.5, mp: 0.3 }, bangs: 'fringe', brow: 0.55, skin: 0xb98a5a, hair: 0x2a1d1c, eye: 0x4c3626, fem: 1, age: 'child', hairStyle: 'crop', sleeve: 'wide', cut: 'robe', length: 'knee', neck: 'cross', belt: 'sash', coat: 0x98a886, trim: 0x5a4a38, under: 0xe6dcc2, pants: 0x55594c, sash: 0xb99a68, boot: 0x4a3a32, scarf: 0 }, { pitch: 1.45, pose: 'idle' }),
];
const F = (x: number, z: number, yaw: number, heel = 0, knee = 0) => ({ at: [x, z] as [number, number], yaw, heel, knee });
/** Both wrists hang over the pole that lies across her shoulders. */
const OVER: Hand = { at: [0.54, 0.22, -0.06], el: [0.35, -1, 0.35], fist: 0.3, f: [0.12, -0.72, 0.7], p: [0, -0.7, -0.72] }, other = (h: Hand): Hand => ({ ...h, at: [-h.at[0], h.at[1], h.at[2]], el: [-h.el[0], h.el[1], h.el[2]], f: h.f && [-h.f[0], h.f[1], h.f[2]], p: h.p && [-h.p[0], h.p[1], h.p[2]] }), set = (h: Hand, y: number, z: number): Hand => ({ ...h, at: [h.at[0], h.at[1] + y, h.at[2] + z] });      // measured until each palm lies on the pole, which does not lie level
/** Forearms crossed on top of a big belly, elbows close: each hand lies on the other arm. */
const CROSS: Hand = { at: [-0.31, -0.36, 0.5], el: [1, -0.7, 0], fist: 0.75, f: [-1, -0.12, -0.35], p: [0, -0.6, -0.8] };
/** One hand up at the rim of the basket on her head, the other fist on her hip. */
const RIM: Hand = { at: [0.2, 0.56, 0.12], el: [1, -0.3, -0.1], fist: 0.12, f: [-0.35, 0.9, 0.15], p: [-0.9, 0.35, 0] }, AKIMBO: Hand = { at: [0.2, -0.56, 0.16], el: [1, 0.1, -0.35], fist: 0.7, f: [-0.6, -0.5, 0.6], p: [-1, 0, -0.2] };
/** One hand has hold of the rope that comes over the shoulder. */
const HOLD: Hand = { at: [-0.08, -0.3, 0.42], el: [1, -0.9, -0.1], fist: 0.9, f: [-0.8, 0.5, 0], p: [0, 0, -1] };
/** A fist round the strap on the breast, elbow out. */
const STRAP: Hand = { at: [0.03, -0.32, 0.4], el: [1, -0.75, -0.2], fist: 0.92, f: [-0.42, 0.9, -0.05], p: [-0.7, -0.3, -0.65] };
/** Over the coils, palm up, the fingers half open. */
const COUNT: Hand = { at: [0.4, -0.42, 0.56], el: [1, -0.5, -0.3], fist: 0.4, f: [0.1, 0.35, 0.95], p: [-0.35, 0.9, -0.1] };
/** Two hands closed on each other just under the mouth. */
const BLOW: Hand = { at: [-0.15, 0.04, 0.44], el: [0.7, -1, -0.1], fist: 0.6, f: [-0.45, 0.85, -0.1], p: [-0.75, -0.2, -0.6] };
/** One forearm up the other sleeve. */
const CUFF: Hand = { at: [-0.35, -0.5, 0.36], el: [1, -0.6, -0.15], fist: 0.5, f: [-1, 0, 0.05], p: [0, -0.3, -1] };
/** `mirror` of moves.ts once more: this script also starts in the worker, where nothing of what draws people is there to be called (`tools/pack.mjs`). */
type T3 = [number, number, number]; const mv = (v: T3): T3 => [-v[0], v[1], v[2]], mt = (v: T3): T3 => [-v[0], v[1], -v[2]], mh = (h: Hand): Hand => ({ ...h, at: mv(h.at), to: h.to && mv(h.to), el: mv(h.el), f: h.f && mv(h.f), p: h.p && mv(h.p) }), mf = (f: Foot): Foot => ({ ...f, at: [-f.at[0], f.at[1]], ball: f.ball && [-f.ball[0], f.ball[1]], yaw: -f.yaw, knee: f.knee && -f.knee });
const mirror = (d: Draw): Draw => ({ ...d, by: [-d.by[0], d.by[1]], hip: mt(d.hip), chest: mt(d.chest), head: mt(d.head), L: mh(d.R), R: mh(d.L), l: mf(d.r), r: mf(d.l) });
/** A drawing and the same turned over, for the next one who wears these clothes; the coil of rope lies on one shoulder only, so there the hands stay and the legs change. */
const both = (id: string, s: Stance, hands = true): Record<string, Stance> => { const m = mirror({ ...s, L: s.L!, R: s.R!, sk: 0 }); return { [id]: s, [`${id}-`]: { ...s, by: m.by, hip: hands ? m.hip : [-0.12, s.hip[1], m.hip[2]], chest: hands ? m.chest : [0.1, s.chest[1], m.chest[2]], head: m.head, l: m.l, r: m.r, L: hands ? m.L : s.L, R: hands ? m.R : s.R } }; };
export const STANCES: Record<string, Stance> = {
  /** both feet planted wide, forearms crossed on top of her belly, weight back on her heels: she has all day, you have not */
  'stair.sela': { h: 0.985, by: [0.0, -0.03], hip: [0.05, -0.05, 0.02], chest: [-0.05, -0.02, -0.02], head: [0.06, 0.02, -0.05], l: F(0.17, 0.03, 0.42), r: F(-0.17, 0.0, -0.42), arm: 24, turn: 1, L: CROSS, R: other({ ...CROSS, at: [-0.29, -0.44, 0.46] }) },
  /** the same with forty loaves on her head: straight under them */
  'stair.sela+': { h: 0.99, by: [0.0, -0.02], hip: [0.05, -0.03, 0.02], chest: [-0.04, 0, -0.01], head: [0.02, 0, 0], l: F(0.15, 0.03, 0.42), r: F(-0.15, 0.0, -0.36), arm: 24, turn: 1, L: RIM, R: other(AKIMBO) },
  /** bent where the leg begins and straight above it, the way one stands who has looked into deep water for fifty years; the face comes up to whoever is there */
  'stair.eda': { h: 0.97, by: [0.03, -0.15], hip: [0.1, 0.52, -0.05], chest: [-0.06, 0.72, 0.03], head: [0.06, 0.08, 0.08], l: F(0.075, 0.05, 0.28), r: F(-0.095, -0.05, -0.34), arm: 24, turn: 1, L: set(OVER, 0, -0.12), R: set(other(OVER), 0.02, -0.17) },
  /** leans forward even at rest and pushes the ground away; each fist has hold of a strap, as if the barge might start without her */
  'stair.anka': { h: 0.965, by: [0.03, 0.05], hip: [0.1, 0.13, -0.05], chest: [-0.06, 0.12, 0.04], head: [0.02, -0.12, 0.02], l: F(0.17, 0.16, 0.35, 0, 0.1), r: F(-0.17, -0.12, -0.5), arm: 24, turn: 1, L: STRAP, R: { ...other(STRAP), at: [-0.04, -0.36, 0.41] } },
  /** both hands over the rope, thumb against finger: he counts, also while one talks to him */
  'stair.veck': { h: 0.985, by: [0.0, 0.02], hip: [0.05, 0.06, -0.02], chest: [-0.03, 0.12, 0.03], head: [0.1, 0.12, 0.1], l: F(0.07, 0.03, 0.4), r: F(-0.07, -0.01, -0.45), arm: 24, turn: 1, L: COUNT, R: { ...other(COUNT), at: [-0.42, -0.5, 0.52], fist: 0.3, f: [-0.15, 0.25, 0.95] } },
  /** cold fingers in front of the mouth, toes together; the stick is under her arm when there is one */
  'stair.rin': { h: 0.985, by: [0.01, 0.01], hip: [-0.06, 0.03, -0.05], chest: [0.05, 0.12, 0.04], head: [-0.06, 0.14, -0.05], l: F(0.05, 0.02, -0.12), r: F(-0.06, -0.01, 0.16, 0, 0.12), arm: 24, turn: 1, L: BLOW, R: { ...other(BLOW), at: [0.17, 0.02, 0.46], fist: 0.75 } },
  // Whoever wears the clothes of a trade stands as the trade has taught them (`wear` in outfits.ts; the second of each is the first turned over, or another drawing)
  /** wipes the flour off on the apron, one hand in the other's way */
  ...both('trade.mill', { h: 0.985, by: [0.05, 0.02], hip: [-0.16, -0.04, -0.14], chest: [0.12, 0.08, 0.1], head: [0.3, 0.1, 0.05], l: F(0.07, -0.03, 0.3), r: F(-0.16, 0.12, -0.6, 0, -0.1), arm: 24, turn: 1, L: { at: [-0.18, -0.68, 0.36], el: [1, -0.1, -0.5], fist: 0.45, f: [-0.8, -0.5, 0.1], p: [-0.2, 0, -1] }, R: { at: [0.12, -0.6, 0.42], el: [-1, -0.1, -0.5], fist: 0.45, f: [0.8, -0.5, 0.1], p: [0.2, 0, -1] } }),
  /** the weight laid back a little on one leg, as if somebody were still pulling at the other end; one hand has hold of the rope at the breast, the other hangs */
  ...both('trade.rope', { h: 0.985, by: [-0.05, -0.03], hip: [0.2, -0.1, 0.12], chest: [-0.12, -0.08, -0.12], head: [0.14, 0.06, 0.08], l: F(0.17, 0.14, 0.45, 0, 0.1), r: F(-0.08, -0.05, -0.32), arm: 24, turn: 1, L: HOLD, R: { at: [-0.25, -0.92, 0.06], el: [-0.7, 0.1, -1], fist: 0.35 } }, false),
  /** upright, feet together, each hand up the other cuff: clean hands stay clean */
  ...both('trade.desk', { h: 1, by: [0.0, 0.01], hip: [0.06, -0.03, 0.02], chest: [-0.04, 0.02, -0.02], head: [0.1, 0.13, 0.07], l: F(0.06, 0.03, 0.22), r: F(-0.06, -0.01, -0.26), arm: 24, turn: 1, L: CUFF, R: { ...other(CUFF), at: [0.35, -0.44, 0.44] } }),
  /** wet to the elbow: elbows in, the lower arms held out in front so that they drip on nothing */
  ...both('trade.vat', { h: 0.99, by: [0.03, 0.01], hip: [-0.08, -0.03, -0.07], chest: [0.05, 0.05, 0.05], head: [-0.12, 0.1, -0.05], l: F(0.08, -0.02, 0.3), r: F(-0.13, 0.08, -0.4), arm: 24, turn: 1, L: { at: [0.04, -0.5, 0.5], el: [0.25, -1, -0.5], fist: 0.12, f: [0.05, -0.5, 0.85], p: [-0.25, -0.85, -0.45] }, R: { at: [-0.06, -0.56, 0.44], el: [-0.25, -1, -0.5], fist: 0.12, f: [-0.05, -0.6, 0.8], p: [0.25, -0.8, -0.5] } }),
  /** thirty years beside falling water: one ear forward */
  'trade.oil': { h: 0.985, by: [0.02, 0.03], hip: [-0.08, 0.03, -0.07], chest: [-0.14, 0.14, 0.07], head: [-0.5, 0.02, -0.16], l: F(0.1, 0.08, 0.35), r: F(-0.13, -0.05, -0.45), arm: 24, turn: 1, L: { at: [0.25, -0.92, 0.1], el: [0.7, 0.1, -1], fist: 0.25 }, R: { at: [-0.25, -0.92, 0.02], el: [-0.7, 0.1, -1], fist: 0.3 } },
  /** and a hand behind it */
  'trade.oil-': { h: 0.985, by: [-0.02, 0.04], hip: [0.08, 0.03, 0.07], chest: [0.16, 0.16, -0.07], head: [0.55, 0.02, 0.14], l: F(0.14, -0.05, 0.45), r: F(-0.1, 0.1, -0.35), arm: 24, turn: 1, R: { at: [0.1, 0.2, 0.14], el: [-1, -0.45, 0.2], fist: 0.15, f: [0.05, 1, 0], p: [0.5, 0, 0.85] }, L: { at: [0.25, -0.92, 0.04], el: [0.7, 0.1, -1], fist: 0.3 } },
  /** one foot on the other, the hand that has come out of its sleeve behind the back, chin up at whoever is tall */
  'trade.small': { h: 1, by: [0.05, 0], hip: [0.1, 0, -0.12], chest: [-0.06, 0.02, 0.12], head: [0.16, -0.14, 0.14], l: F(0.05, 0.0, 0.3), r: { at: [0.035, 0.075], yaw: 0.35, y: 0.055, heel: 0.15, knee: -0.2 }, arm: 24, turn: 1, L: { at: [0.3, -0.88, 0.12], el: [1, 0.1, -0.7], fist: 0.3 }, R: { at: [0.02, -0.66, -0.3], el: [-1, -0.2, -0.6], fist: 0.4, f: [0.9, -0.2, -0.2], p: [0, 0, -1] } },
  /** on tiptoe, both hands at an edge that is too high */
  'trade.small-': { h: 1.05, by: [0.0, 0.06], hip: [-0.06, 0.05, 0.03], chest: [0.1, 0.1, -0.03], head: [-0.1, -0.2, 0], l: F(0.05, 0.03, 0.1, 0.55), r: F(-0.055, -0.02, -0.15, 0.7), arm: 24, turn: 1, L: { at: [0.02, -0.12, 0.62], el: [1, -0.9, 0], fist: 0.5, f: [-0.1, -0.2, 1], p: [0, -1, 0] }, R: { at: [-0.04, -0.12, 0.62], el: [-1, -0.9, 0], fist: 0.5, f: [0.1, -0.2, 1], p: [0, -1, 0] } },
};
const on = (x: number, y: number, z: number, el: Hand['el'], fist: number, f: Hand['f'], p: Hand['p']): Hand => ({ at: [0, 0, 0], to: [x, y, z], el, fist, f, p }), K = (x: number, z: number, yaw: number, heel = 0) => ({ at: [x, z] as [number, number], yaw, heel }), sat = (chest: Draw['chest'], head: Draw['head'], L: Hand, R: Hand, l: Draw['l'], r: Draw['r'], hip: Draw['hip'] = [0.04, -0.04, 0.01]): Draw => ({ h: 0.49, by: [0, 0], hip, chest, head, L, R, l, r, sk: 0 });
/** How each trade sits: hands where the work has left them, both feet under the knees, so that a long skirt lies over two of them. */
export const SITS: Record<string, Draw> = {
  'trade.mill': sat([-0.06, 0.14, 0.04], [0.12, 0.0, 0.06], on(-0.03, 0.6, 0.3, [1, -0.5, -0.3], 0.4, [-0.8, -0.2, 0.4], [0, -1, 0]), on(0.03, 0.615, 0.34, [-1, -0.5, -0.3], 0.4, [0.8, -0.2, 0.4], [0, -1, 0.1]), K(0.13, 0.41, 0.25), K(-0.14, 0.45, -0.3)),
  'trade.rope': sat([-0.08, 0.36, 0.05], [0.12, -0.06, 0.06], on(0.09, 0.52, 0.5, [1, -0.3, -0.2], 0.3, [-0.5, -0.7, 0.4], [0, -0.4, -1]), on(-0.07, 0.49, 0.53, [-1, -0.3, -0.2], 0.35, [0.5, -0.7, 0.4], [0, -0.4, -1]), K(0.19, 0.4, 0.4), K(-0.19, 0.46, -0.45), [0.05, 0.12, 0.02]),
  'trade.desk': sat([-0.03, 0.03, 0], [0.06, 0.12, 0.05], on(-0.08, 0.63, 0.27, [1, -0.5, -0.2], 0.5, [-1, 0, 0.05], [0, -0.3, -1]), on(0.08, 0.66, 0.32, [-1, -0.5, -0.2], 0.5, [1, 0, 0.05], [0, -0.3, -1]), K(0.085, 0.43, 0.08), K(-0.085, 0.45, -0.1)),
  'trade.vat': sat([0.04, 0.1, 0.03], [-0.1, 0.06, -0.05], on(0.15, 0.6, 0.38, [1, -0.6, -0.3], 0.1, [-0.05, 0.05, 1], [0, 1, 0]), on(-0.15, 0.6, 0.4, [-1, -0.6, -0.3], 0.12, [0.05, 0.05, 1], [0, 1, 0]), K(0.12, 0.42, 0.2), K(-0.12, 0.45, -0.25)),
  'trade.oil': sat([-0.12, 0.2, 0.05], [-0.45, 0.02, -0.14], on(0.15, 0.6, 0.34, [1, 0, -0.4], 0.6, [-0.3, -0.5, 0.8], [0, -1, 0]), on(-0.15, 0.6, 0.36, [-1, 0, -0.4], 0.6, [0.3, -0.5, 0.8], [0, -1, 0]), K(0.16, 0.4, 0.35), K(-0.16, 0.44, -0.4)),
  /** hands at the edge of the bench, feet crossed in the air */
  'trade.small': sat([0.02, 0.12, 0.05], [0.14, -0.12, 0.1], on(0.2, 0.52, 0.06, [0.6, 0.1, -1], 0.5, [0, -0.8, 0.5], [0, -0.3, -1]), on(-0.2, 0.52, 0.06, [-0.6, 0.1, -1], 0.5, [0, -0.8, 0.5], [0, -0.3, -1]), K(0.05, 0.42, 0.0, 0.15), K(-0.03, 0.46, 0.05, 0.3)),
};
const DESK: Bearing = { tip: 0.02, lead: 0.0, breast: 0.0, drop: 0, track: 0.04, toe: 0.1, chin: 0.06, arms: { keep: [CUFF, { ...other(CUFF), at: [0.35, -0.44, 0.44] }] } }, ROPE: Bearing = { tip: 0.1, lead: -0.02, breast: 0.03, drop: 0.01, track: 0.1, toe: 0.16, chin: -0.02, arms: { wide: 0.12, bend: 0.2, fist: 0.5, sway: 1.1, keep: [HOLD, null] } };
export const WALKS: Record<string, Bearing> = {
  /** the same hands on the way across a street: nobody who writes swings his arms, nobody who pulls lets go of the rope */
  'trade.desk': DESK, 'trade.desk-': DESK, 'trade.rope': ROPE, 'trade.rope-': ROPE,
  /** as on the path: breast first, the rope behind her even when there is none */
  'stair.anka': { tip: 0.12, lead: -0.04, breast: 0.05, drop: 0.015, track: 0.13, toe: 0.2, chin: -0.06, arms: { wide: 0.2, bend: 0.35, fist: 0.75, sway: 1.1 } },
  /** short steps under a load that must not turn; one hand goes on counting */
  'stair.veck': { tip: 0.05, lead: 0.0, breast: 0.0, drop: 0.02, track: 0.07, toe: 0.3, chin: 0.04, arms: { wide: 0.34, bend: 0.75, fist: 0.35, sway: 0.25, keep: [COUNT, null] } },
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
  /** an order needs no hands; a question lets go of one strap */
  'stair.anka': { 0: [24], 1: [24, 21], 2: [24], 3: [24], 4: [24], 5: [21, 24], 6: [24, 4], 7: [24], 8: [24, 21], 9: [24], 10: [4], 12: [24], 15: [24, 21], 16: [24], 17: [24, 4] },
  /** he goes on counting, and lifts one hand if somebody has made him lose his place */
  'stair.veck': { 0: [24], 1: [24, 9], 2: [24, 9], 3: [9], 4: [24], 5: [9, 24], 6: [9], 7: [24, 9], 8: [24, 9], 9: [24], 10: [9], 12: [24], 15: [24], 16: [24], 17: [24, 9] },
  'stair.eda': { 0: [24, 9, 24], 1: [24, 9], 2: [12, 24], 3: [24], 4: [24, 25], 5: [9, 24], 6: [25], 7: [24, 9, 25], 8: [9, 12], 9: [24, 9], 10: [25], 12: [12], 15: [24, 9], 16: [24], 17: [11, 24] },
};
/** What each of them carries at work: packs of their own beside the body. */
export const CARRY: Record<string, string[]> = { 'stair.eda': ['stair.eda.ladle'], 'stair.sela': ['stair.sela.tray'] };
/** The same person with what they carry at work (Sela: bread on her head), and with nothing in their hands or on their shoulders, to sit at a table. */
export const laden = (l: Look): Look => ({ ...l, piece: CARRY[l.id ?? ''], as: `${l.id}+` in STANCES ? `${l.id}+` : undefined }), unladen = (l: Look): Look => ({ ...l, piece: undefined });
