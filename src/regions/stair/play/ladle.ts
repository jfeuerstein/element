import * as THREE from 'three';
import { Geo } from '../../../models/geo';
import { HELD_LINE, MATS, ownLine } from '../../../models/kit';
import type { Hand } from '../../../models/moves';
import type { Rig } from '../../../models/people';
import { ease, mix, V } from './bellway';
import { HANG, type Foot3, type Stand } from './carry';
/** The long ladle of the Twelfth, and what two hands do with it: Eda's and the hero's, the same moves for both. Everything is told from where they stand (`p`, `yaw`), in metres; `size` is how large they are (`rig.root.scale.y`). Each move also says where the bowl is, for the water that stands a hand high above it is not in here. */
type P3 = THREE.Vector3; type V3 = [number, number, number];
interface At { p: P3; yaw: number }
export interface Held { q: Stand; /** the middle of the bowl, level with its rim: water stands over this */ bowl: P3; /** the way of the shaft, from the hands to the bowl */ way: P3; /** how far it is turned over */ roll?: number }
const from = ({ p, yaw }: At, x: number, y: number, z: number): P3 => { const c = Math.cos(yaw), s = Math.sin(yaw); return V(p.x + x * c + z * s, p.y + y, p.z - x * s + z * c); };
const feet = (o: At, l: [number, number], r: [number, number]): [Foot3, Foot3] => [{ p: from(o, l[0], 0, l[1]), on: true, heel: 0 }, { p: from(o, r[0], 0, r[1]), on: true, heel: 0 }];
const put = (size: number, v: V3, el: V3, fist: number, f: V3, p: V3): Hand => ({ at: [0, 0, 0], to: [v[0] / size, v[1] / size, v[2] / size], el, fist, f, p });
/** A hand round a stick: `v` is the middle of the stick in the palm, not the wrist. */
const grip = (size: number, v: V3, el: V3, fist: number, f: V3, p: V3): Hand => { const a = 0.074 * size / Math.hypot(...f), b = 0.03 / Math.hypot(...p); return put(size, [v[0] - f[0] * a - p[0] * b, v[1] - f[1] * a - p[1] * b, v[2] - f[2] * a - p[2] * b], el, fist, f, p); };
/** From the middle of the bowl back along the shaft: the hand it lies in, the hand that holds it down, the end. */
export const SHAFT = { lies: 0.7, holds: 1.02, end: 1.62 } as const;
/** How high the water stands in the trough. */ const WATER = 0.52;

/** He holds it out to where it glows, and turns it over. `u` 0: as he has carried it, 1: the bowl hangs with its edge down. `roll` is for `Ladle.set`. */
export function tips(o: At, size: number, u: number): Held { const out = ease(u / 0.45), over = ease((u - 0.35) / 0.5), a = LEVEL(size); return { ...hold(o, size, [a[0], a[1] + 0.16 * over, a[2] + 0.16 * out], 0.16 * over, mix(TURN, 0.1, out), { h: 0.985 - 0.02 * out, tilt: 0.03 + 0.13 * out, nod: 0.12, look: 0.12, twist: -0.3, feet: feet(o, [0.11, 0.1 + 0.16 * out], [-0.11, -0.09]) }), roll: 2.25 * over }; }
/** The two hands of one ladle. `rear`: the hand at the hip; `down`: how far the bowl hangs below it (radians); `turn`: to the left. */
function hold(o: At, size: number, rear: V3, down: number, turn: number, body: Omit<Stand, 'p' | 'yaw' | 'hands'>): Held {
  const w: V3 = [Math.sin(turn) * Math.cos(down), -Math.sin(down), Math.cos(turn) * Math.cos(down)], at = (d: number): V3 => [rear[0] + w[0] * d, rear[1] + w[1] * d, rear[2] + w[2] * d], l = at(SHAFT.holds - SHAFT.lies), b = at(SHAFT.holds), O = { p: V(), yaw: o.yaw };
  return { bowl: from(o, ...b), way: from(O, ...w), q: { ...o, ...body, hands: [grip(size, l, [0.9, -0.9, -0.3], 0.55, [-0.75, 0.2, 0.62], [0.12, 1, -0.1]), grip(size, rear, [-0.8, -0.1, -1], 0.85, [0.8, -0.3, 0.5], [0.25, -0.9, -0.3])] } };
}
const LEVEL = (size: number): V3 => [-0.13 * size, 1.06 * size, 0.03], TURN = 0.2;
/** Out of the trough. `u` 0: the bowl lies in the water, 1: it is level, and everything after that is `stands`. Back from 1 to 0 it goes in empty. The trough is one step ahead: its middle 0.95 before the feet. */
export function lifts(o: At, size: number, u: number): Held { const e = ease(u), a = LEVEL(size), y = mix(0.88 * size, a[1], e), down = Math.asin((y - (WATER - 0.03)) / SHAFT.holds) * (1 - ease(u * 1.15)); return hold(o, size, [a[0], y, mix(0.07, a[2], e)], down, TURN, { h: mix(0.93, 0.985, e), tilt: mix(0.34, 0.03, e), nod: mix(0.2, 0.17, e), look: 0.4, twist: -0.34, by: mix(-0.05, 0, e), feet: feet(o, [0.11, 0.1], [-0.11, -0.09]) }); }
/** Stands with it. Only the breath moves, and the breath does not reach the bowl. */
export function stands(o: At, size: number, t = 0): Held { return hold(o, size, LEVEL(size), 0, TURN, { h: 0.985, tilt: 0.03 + 0.006 * Math.sin(t * 1.3), nod: 0.17, look: 0.4, twist: -0.34, feet: feet(o, [0.11, 0.1], [-0.11, -0.09]) }); }
/** Walks with it: short steps under a body that does not take part. `f` from `Tread.step(dt, p, yaw, PACE.stride, PACE.split)`, `p` at no more than `PACE.speed`. */
export const PACE = { stride: 0.13, split: 0.05, speed: 0.5 } as const;
export function walks(o: At, size: number, f: [Foot3, Foot3]): Held { return hold(o, size, LEVEL(size), 0, TURN, { h: 0.975, tilt: 0.04, nod: 0.18, look: 0.4, twist: -0.34, feet: f }); }

/** Eda holds her hand flat under water that somebody else has lifted. `at`: the underside of it. The hand stops the width of a finger below, and stays. */
export function under(o: At, size: number, at: P3, u: number): Stand { const e = ease(u), c = Math.cos(o.yaw), s = Math.sin(o.yaw), d = at.clone().sub(o.p), x = d.x * c - d.z * s, z = d.x * s + d.z * c, far = Math.max(0, Math.hypot(x, z) - 0.5 * size); return { ...o, h: 0.985, tilt: (0.05 + 0.5 * far) * e, nod: 0.12 + 0.05 * e, look: Math.atan2(x, z) * 0.6 * e, twist: 0.25 * e, by: -0.06 * e, feet: feet(o, [0.1, -0.04], [-0.1, 0.09]), hands: [HANG(1, 0.05), put(size, [mix(-0.22, x, e), mix(0.75 * size, d.y - 0.045, e), mix(0.12, z - 0.02, e)], [-0.8, -0.9, -0.2], mix(0.35, 0, e), [0.15, 0.02, 1], [0.0, 1, 0.02])] }; }
/** She counts the strokes of the bell with her thumb along the fingers of the same hand, and looks at nothing. After the body has been set, `thumb(rig, n)`. */
export function counts(o: At, size: number, u: number, t = 0): Stand { const e = ease(u); return { ...o, h: 0.985, tilt: 0.03, nod: -0.05 * e, look: -0.34 * e, side: 0.03, feet: feet(o, [0.1, 0.03], [-0.1, -0.04]), hands: [put(size, [mix(0.24, 0.17, e), mix(0.78, 1.11, e) * size, mix(0.08, 0.29, e)], [1, -0.9, -0.3], 0.34, [-0.5, 0.62, 0.45], [-0.3, 0.45, -0.8 + 0.01 * Math.sin(t)]), HANG(-1, 0.04)] }; }
const T0 = V(-0.012, -0.047, 0.026).normalize(), T1 = V();
/** Her left thumb lies on finger `n` (0 the first, 3 the small one; what is between is the way there). */
export function thumb(r: Rig, n: number) { T1.set(-0.026, -0.044, -0.01 - 0.0165 * n).normalize(); r.uL.quaternion.setFromUnitVectors(T0, T1); }
/** "I lifted it all the way." Her face says nothing; two empty hands show how far. `u` 0: at the belt, 1: over her head, and there they stay. */
export function shows(o: At, size: number, u: number): Stand { const e = ease(u); return { ...o, h: mix(0.98, 1, e), tilt: mix(0.06, -0.05, e), nod: mix(0.1, -0.16, e), feet: feet(o, [0.1, 0.02], [-0.1, -0.03]), hands: [put(size, [mix(0.12, 0.3, e), mix(0.9, 1.6, e) * size, mix(0.34, 0.26, e)], [1, -0.5, 0.1], 0.12, [-0.25, mix(0.1, 0.55, e), 0.85], [-0.1, 0.9, -0.35]), put(size, [mix(-0.12, -0.29, e), mix(0.88, 1.57, e) * size, mix(0.34, 0.27, e)], [-1, -0.5, 0.1], 0.12, [0.25, mix(0.1, 0.55, e), 0.85], [0.1, 0.9, -0.35])] }; }
/** On her chair, across both knees: where the bowl is then, and the way of the shaft. She sits as `SITS['stair.eda']` says. */
export function across(o: At, size: number): Omit<Held, 'q'> { const O = { p: V(), yaw: o.yaw }; return { bowl: from(o, 0.74, 0.665 * size, 0.44 * size), way: from(O, 0.99, 0.0, 0.1).normalize() }; }

/** The ladle itself, one mesh; its own zero is the middle of the bowl. The rings on the shaft are a hand apart: with them one says how deep. While she holds it, the one on her shoulders has to be away: `bare(rig, true)`. */
export class Ladle {
  readonly m: THREE.Mesh;
  constructor() { const g = new Geo(1), W = 0x8d7650, D = 0x7a4a30, I = 0x4a2c22, L = SHAFT.end - 0.09; g.push(0, -0.014, -SHAFT.end, 0, Math.PI / 2); g.cyl(0.0125, 0.0132, L, 8, W, 0, 0, 0); for (const y of [0.03, 0.62]) g.cyl(0.0152, 0.0152, 0.012, 8, 0x6d5a3c, 0, y, 0); for (let i = 0; i < 5; i++) g.cyl(0.0158, 0.0158, 0.008, 8, 0x4f6a63, 0, SHAFT.end - 0.525 + 0.09 * i, 0); g.pop();
    g.lathe([[0, -0.098], [0.05, -0.094], [0.088, -0.064], [0.107, -0.022], [0.112, 0], [0.102, 0.001], [0.097, -0.022], [0.079, -0.058], [0.045, -0.082], [0, -0.086]], 20, [D, D, D, D, D, I, I, I, I]); g.box(0.034, 0.02, 0.05, D, 0, -0.026, -0.112); const q = g.build(); this.m = new THREE.Mesh(q, MATS.held); this.m.castShadow = true; this.m.add(new THREE.Mesh(ownLine(q), HELD_LINE)); this.m.renderOrder = this.m.children[0].renderOrder = 1; }
  /** Where the hands have it. */ set(h: Omit<Held, 'q'>) { this.m.position.copy(h.bowl); this.m.rotation.set(-Math.asin(h.way.y), Math.atan2(h.way.x, h.way.z), h.roll ?? 0, 'YXZ'); }
  close() { this.m.removeFromParent(); this.m.geometry.dispose(); (this.m.children[0] as THREE.Mesh).geometry.dispose(); }
}
/** Her own ladle comes off her shoulders: it hangs on a joint that only a scarf would need. */
export const bare = (r: Rig, on: boolean) => { r.wA.scale.setScalar(on ? 0.001 : 1); };
