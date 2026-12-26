import * as THREE from 'three';
import { Geo } from '../../../models/geo';
import { HELD_LINE, MATS, ownLine } from '../../../models/kit';
import type { Hand } from '../../../models/moves';
import { ease, mix, V } from './bellway';
import type { Foot3, Stand } from './carry';
/** What Miryel does on her garden, as stands (carry.ts). Everything is told from where she stands (`p`, `yaw`), in metres; `t` runs in seconds, `u` from 0 to 1, and with her every `u` takes two seconds or more. Her cape goes up with her upper arms: forearms are free, elbows may come forward, and no hand of hers goes higher than her chin. */
type P3 = THREE.Vector3; type V3 = [number, number, number];
interface At { p: P3; yaw: number }
const from = ({ p, yaw }: At, x: number, y: number, z: number): P3 => { const c = Math.cos(yaw), s = Math.sin(yaw); return V(p.x + x * c + z * s, p.y + y, p.z - x * s + z * c); };
const feet = (o: At, l: [number, number, number?], r: [number, number, number?]): [Foot3, Foot3] => [{ p: from(o, l[0], 0, l[1]), on: true, heel: l[2] ?? 0, out: 0.04 }, { p: from(o, r[0], 0, r[1]), on: true, heel: r[2] ?? 0, out: -0.04 }];
const put = (size: number, x: number, y: number, z: number, el: V3, fist: number, f: V3, p: V3): Hand => ({ at: [0, 0, 0], to: [x / size, y / size, z / size], el, fist, f, p });
const blend = (a: Hand, b: Hand, k: number): Hand => { const v = (p: V3, q: V3): V3 => [mix(p[0], q[0], k), mix(p[1], q[1], k), mix(p[2], q[2], k)]; return { at: [0, 0, 0], to: v(a.to!, b.to!), el: v(a.el, b.el), fist: mix(a.fist ?? 0, b.fist ?? 0, k), f: v(a.f!, b.f!), p: v(a.p!, b.p!) }; };
const breath = (t: number) => Math.sin(t * 1.1);
/** One hand in the other before the belly, between the two tiers of her straw: where they always come back to. */
const rest = (z: number): [Hand, Hand] => [put(z, -0.035, 0.915, 0.27, [0.9, -0.5, -0.4], 0.3, [-1, 0, 0.15], [0.1, 0.5, -0.8]), put(z, 0.03, 0.90, 0.25, [-0.9, -0.5, -0.4], 0.3, [1, 0, 0.15], [-0.1, 0.5, -0.8])];
const two = (a: [Hand, Hand], b: [Hand, Hand], k: number): [Hand, Hand] => [blend(a[0], b[0], k), blend(a[1], b[1], k)];
const own = (o: At) => feet(o, [0.105, 0.02], [-0.105, -0.02]);

/** She holds out the pole: upright, in both hands, as one hands over a spoon. `foot` is where it stands on the garden, `up` its way. */
export function offers(o: At, size: number, u: number, t = 0): { q: Stand; foot: P3 } { const e = ease(u), z = mix(0.27, 0.40, e), x = mix(-0.1, -0.16, e), y = 0.05 * ease(u * 1.4), a: [Hand, Hand] = [put(size, x + 0.06, 1.04 + y, z - 0.05, [0.9, -0.7, -0.4], 0.9, [-0.75, 0, 0.6], [-0.5, 0, -0.8]), put(size, x - 0.05, 0.9 + y, z - 0.06, [-0.9, -0.7, -0.4], 0.9, [0.75, 0, 0.6], [0.5, 0, -0.8])]; return { foot: from(o, x, y, z), q: { ...o, h: 0.985, tilt: 0.02 + 0.05 * e, nod: 0.02, side: 0.03, twist: -0.14 * e, look: 0.12 * e + 0.004 * breath(t), feet: own(o), hands: a } }; }
/** She sits down among the beans, on the edge of the bed, which is as high as a hand and a half. */
const SEAT = 0.4, low = (o: At) => feet(o, [0.115, 0.17], [-0.12, 0.13]);
export function settles(o: At, size: number, u: number): Stand { const e = ease(u), lap = lapOf(size); return { ...o, h: mix(0.985, SEAT, e), by: mix(0, -0.27, e) - 0.05 * Math.sin(e * Math.PI), tilt: mix(0.03, 0.12, e) + 0.42 * Math.sin(e * Math.PI), nod: mix(0.02, 0.03, e) - 0.15 * Math.sin(e * Math.PI), feet: ((a, b) => a.map((f, i) => ({ ...f, p: f.p.clone().lerp(b[i].p, ease(u * 2.4)) })))(own(o), low(o)) as [Foot3, Foot3], hands: two(rest(size), lap, e) }; }
const lapOf = (z: number): [Hand, Hand] => [put(z, 0.03, 0.55, 0.12, [0.9, -0.3, -0.4], 0.3, [-0.9, -0.1, 0.4], [0.1, 0.6, -0.7]), put(z, -0.04, 0.54, 0.1, [-0.9, -0.3, -0.4], 0.3, [0.9, -0.1, 0.4], [-0.1, 0.6, -0.7])];
/** She picks beans and does not look. The left hand goes out to the plant, feels along it, takes one, and lays it into the right. One bean takes three seconds. `look`: whom she looks at meanwhile (radians to the left). */
export function picks(o: At, size: number, t: number, look = 0): Stand { const k = (t / 3) % 1, n = Math.floor(t / 3), out = ease(Math.min(1, k / 0.3)) * (1 - ease((k - 0.62) / 0.3)), feel = 0.018 * Math.sin(k * 40) * out * (k > 0.3 && k < 0.55 ? 1 : 0), [l, r] = lapOf(size), y = 0.5 + 0.07 * ((n * 0.618) % 1), pull = 0.03 * Math.max(0, Math.sin(((k - 0.55) / 0.1) * Math.PI)) * (k > 0.55 && k < 0.65 ? 1 : 0), far = put(size, 0.36, y + feel - pull, 0.2, [1, -0.5, -0.4], k > 0.5 ? 0.6 : 0.2, [0.5, -0.25, 0.8], [-0.3, -0.9, 0]); return { ...o, h: SEAT, by: -0.27, tilt: 0.13 + 0.03 * out, side: -0.07 * out, twist: 0.1 * out, nod: 0.02 + 0.008 * breath(t), look, feet: low(o), hands: [blend(l, far, out), { ...r, fist: 0.18 }] }; }
/** She points with her chin, for her hands lie well where they are. `side`: 1 to her left. */
export function chin(o: At, size: number, u: number, side = 1): Stand { const e = ease(u); return { ...o, h: 0.985, tilt: 0.03 - 0.03 * e, nod: -0.24 * Math.sin(Math.min(1, u) * Math.PI) - 0.05 * e, look: side * 0.62 * e, twist: side * 0.1 * e, feet: own(o), hands: rest(size) }; }
/** Turns her head, and later her shoulders, to something and leaves them there: the pear tree across the water. */
export function turns(o: At, size: number, u: number, look: number, up = 0.1): Stand { const e = ease(u * 1.5), b = ease(u * 1.5 - 0.5); return { ...o, h: 0.985, tilt: 0.02, nod: -up * e, look: look * 0.75 * e, twist: look * 0.25 * b, side: 0.03 * e, feet: own(o), hands: rest(size) }; }
/** One hand flat on the ground of the garden, to feel how it lies. Her face stays up: one does not do this with one's eyes. */
export function feels(o: At, size: number, u: number, t = 0): Stand { const e = ease(u), d = Math.sin(e * Math.PI), a = rest(size), l = put(size, 0.14, 0.5, 0.3, [0.9, -0.3, -0.3], 0.35, [-0.7, -0.1, 0.7], [0, -0.9, -0.3]), r = put(size, -0.24, 0.055, 0.36, [-0.9, 0.1, -0.5], 0.0, [0.12, -0.02, 1], [0, -1, 0]); return { ...o, h: mix(0.985, 0.23, e), by: mix(0, -0.16, e), tilt: mix(0.03, 0.98, e) + 0.1 * d, side: 0.36 * e, nod: mix(0.02, -0.75, e) + 0.012 * breath(t) * e, look: 0.25 * e, feet: ((f, g) => f.map((q, i) => ({ ...q, heel: g[i].heel! * ease(e * 1.6), p: q.p.clone().lerp(g[i].p, ease(u * 2.2)) })))(own(o), feet(o, [0.12, 0.16], [-0.13, -0.12, 0.95])) as [Foot3, Foot3], hands: [blend(a[0], l, e), blend(a[1], r, e)] }; }

/** The pole one pushes the gardens with: a thin grey stem as long as two people, a fork of horn at its lower end, a wrapping of green cloth where the hands go. Its zero is the foot. */
export function pole(long = 3.2): THREE.Mesh { const g = new Geo(); g.cyl(0.0165, 0.0125, long - 0.06, 8, 0x8a7a58, 0, 0.06, 0); for (const y of [0.62, 1.34, 2.05, 2.7]) g.cyl(0.0185, 0.0185, 0.012, 8, 0x6d5f42, 0, y, 0); g.cyl(0.021, 0.0205, 0.2, 8, 0x4f6e3a, 0, 0.8, 0); for (const s of [-1, 1]) g.beam([0, 0.09, 0], [s * 0.035, 0, 0], 0.014, 0xcfc2a0); const q = g.build(), m = new THREE.Mesh(q, MATS.held); m.castShadow = true; m.add(new THREE.Mesh(ownLine(q), HELD_LINE)); m.renderOrder = m.children[0].renderOrder = 1; return m; }
