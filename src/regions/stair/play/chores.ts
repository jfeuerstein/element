import * as THREE from 'three';
import { Geo } from '../../../models/geo';
import { HELD_LINE, MATS, ownLine } from '../../../models/kit';
import type { Hand } from '../../../models/moves';
import type { Rig } from '../../../models/people';
import { ease, mix, V } from './bellway';
import { HANG, type Foot3, type Stand } from './carry';
/** What two people of the upper city do at work, as stands (carry.ts): Nesu at her table, Hask at the rope and at the tubs. Everything is told from where they stand (`p`, `yaw`), in metres; `t` runs in seconds, `u` from 0 to 1. Whoever plays the scene decides when; nothing here moves by itself. */
type P3 = THREE.Vector3; type V3 = [number, number, number];
interface At { p: P3; yaw: number }
/** From their own right-left, up, ahead to the world. */
const from = ({ p, yaw }: At, x: number, y: number, z: number): P3 => { const c = Math.cos(yaw), s = Math.sin(yaw); return V(p.x + x * c + z * s, p.y + y, p.z - x * s + z * c); };
const feet = (o: At, l: [number, number, number?], r: [number, number, number?]): [Foot3, Foot3] => [{ p: from(o, l[0], 0, l[1]), on: true, heel: l[2] ?? 0 }, { p: from(o, r[0], 0, r[1]), on: true, heel: r[2] ?? 0 }];
/** A hand with a place of its own in front of them; `size` is how large they are (`rig.root.scale.y`). */
const put = (size: number, x: number, y: number, z: number, el: V3, fist: number, f: V3, p: V3): Hand => ({ at: [0, 0, 0], to: [x / size, y / size, z / size], el, fist, f, p });
const wave = (t: number, s = 1) => Math.sin(t * s * Math.PI * 2);

/** A sheet lies on the block and she rubs it with a soft pencil, held flat: one hand keeps the paper, the other goes over it in short strokes, a hand's width further on after every six. The table is 0.9 high. */
export function rubs(o: At, size: number, t: number): Stand { const row = Math.floor(t / 2.4) % 4, k = (t % 2.4) / 2.4, s = wave(t, 2.5) * ease(Math.min(1, k * 6)) * ease(Math.min(1, (1 - k) * 6)); return { ...o, h: 0.985, tilt: 0.3, nod: 0.3, look: -0.1, twist: 0.04 * s, by: -0.05, feet: feet(o, [0.08, 0.02], [-0.08, -0.06]), hands: [put(size, 0.17, 0.94, 0.4, [1, 0.1, -0.5], 0.05, [-0.45, -0.05, 0.9], [0, -1, -0.05]), put(size, -0.1 + 0.055 * s, 0.965, 0.34 + 0.045 * row, [-1, 0.05, -0.5], 0.62, [0.55, -0.45, 0.7], [0.35, -0.9, 0.1])] }; }
/** Held up with two fingers against the light. `u`: up it goes. */
export function against(o: At, size: number, u: number, t = 0): Stand { const e = ease(u); return { ...o, h: 1, tilt: mix(0.08, -0.06, e), nod: mix(0.2, -0.34, e), look: -0.14 * e, by: 0.01, feet: feet(o, [0.06, 0.03], [-0.06, -0.05]), hands: [put(size, mix(0.2, 0.32, e), mix(1.0, 0.98, e), mix(0.32, 0.26, e), [0.6, -0.7, -0.6], 0.1, [0.5, 0.35, 0.75], [0, -0.9, 0.4]), put(size, -0.13 + 0.006 * wave(t, 0.2), mix(1.0, 1.72, e), mix(0.36, 0.34, e), [-0.8, -0.8, 0.1], 0.55, [0.2, mix(-0.4, 0.9, e), 0.35], [0.7, -0.1, 0.5])] }; }
/** Somebody knocks: her head goes to the front door first, then the shoulders, and she stays like that. `side`: which way the door is, 1 to her left. */
export function hears(o: At, size: number, u: number, side = 1): Stand { const h = ease(u * 2.2), c = ease(u * 1.4 - 0.25); return { ...o, h: 0.995 + 0.005 * h, tilt: mix(0.22, 0.02, h), nod: mix(0.25, -0.04, h), look: side * 0.72 * h, twist: side * 0.42 * c, by: -0.02, feet: feet(o, [0.07, 0.02], [-0.07, -0.05]), hands: [put(size, mix(0.17, 0.3, c), mix(0.94, 1.0, h), mix(0.4, 0.32, c), [0.8, -0.5, -0.6], 0.12, [0.4, 0.3, 0.8], [0, -0.95, 0.3]), put(size, mix(-0.12, -0.28, c), mix(0.96, 1.03, h), mix(0.38, 0.33, c), [-0.8, -0.5, -0.6], 0.3, [-0.35, 0.25, 0.8], [0, -0.95, 0.3])] }; }
/** And out at the back, with whatever lay on the table: in front of her, in both hands, off the red. `f`: her feet (`Tread.step`). */
export function carries(o: At, size: number, f: [Foot3, Foot3]): Stand { return { ...o, h: 0.995, tilt: 0.05, nod: 0.05, feet: f, hands: [put(size, 0.15, 1.02, 0.44, [1, -0.5, -0.4], 0.3, [-0.35, 0.1, 0.9], [-0.3, 0.9, 0.1]), put(size, -0.15, 1.02, 0.44, [-1, -0.5, -0.4], 0.3, [0.35, 0.1, 0.9], [0.3, 0.9, 0.1])] }; }

/** Both hands on the rope of the felt roof. `g`: where he has it (the lower hand is a hand's width under it), `k` 0 to 1 how far he leans back. He does not look up; he leans, and breathes, and leans. */
export function hauls(o: At, g: P3, k: number, t = 0): Stand { const b = 0.012 * wave(t, 0.22) * (1 - k); return { ...o, h: mix(0.965, 0.88, k), tilt: mix(0.06, -0.5, k) + b, nod: mix(0.16, 0.4, k), side: 0.07, by: mix(0, -0.24, k), feet: feet(o, [0.13, 0.22 + 0.12 * k], [-0.14, -0.14 + 0.06 * k]), hands: [g.clone(), g.clone().add(V(0, -0.17, 0)).add(from({ p: V(), yaw: o.yaw }, 0, 0, -0.03))] }; }
/** One step towards the roof, and with it one hand's width of rope: the upper hand opens, goes down past the other and shuts again. `u` over the whole step. */
export function gives(o: At, g: P3, u: number): Stand { const s = ease(u / 0.6), h = u < 0.5 ? ease(u * 2) : 1, a = g.clone().add(V(0, -0.17 * 2 * h, 0)), away = from({ p: V(), yaw: o.yaw }, 0.06, 0, 0.02).multiplyScalar(Math.sin(Math.PI * h)), q = hauls(o, g, 0.55 - 0.2 * Math.sin(u * Math.PI)); q.hands = [a.add(away), g.clone().add(V(0, -0.17, 0))]; q.feet = feet(o, [0.13, 0.12 + 0.13 * s], [-0.14, -0.2 + 0.06 * s, 0.25 * (1 - s)]); return q; }
/** He opens both hands and looks at them. That is the only time anybody sees what is across the palms. */
export function palms(o: At, size: number, u: number): Stand { const e = ease(u); return { ...o, h: 0.98, tilt: 0.1 + 0.06 * e, nod: 0.12 + 0.36 * e, side: 0.05, feet: feet(o, [0.1, 0.03], [-0.1, -0.04]), hands: [put(size, 0.13, mix(0.86, 1.12, e), mix(0.18, 0.36, e), [0.8, -0.9, -0.35], mix(0.5, 0.06, e), [-0.3, 0.3, 0.9], [-0.2, 0.93, -0.3]), put(size, -0.13, mix(0.84, 1.09, e), mix(0.18, 0.37, e), [-0.8, -0.9, -0.35], mix(0.5, 0.08, e), [0.3, 0.3, 0.9], [0.2, 0.93, -0.3])] }; }
/** Slowly along the edge of a tub, so that nobody in it hears the water come. `u`: from his right to his left, and how empty the pail is. `mid` is its middle, `tip` how far it lies over (radians, away from him). */
export function pours(o: At, size: number, u: number): { q: Stand; mid: P3; tip: number } { const x = mix(-0.24, 0.24, u), tip = mix(0.75, 1.75, u), y = 0.98; return { mid: from(o, x, y, 0.46), tip, q: { ...o, h: 0.95, tilt: 0.3, nod: 0.3, twist: 0.34 * (u - 0.5) * 2 * 0.5, side: -0.1 * (u - 0.5), by: -0.05, feet: feet(o, [0.15, 0.05], [-0.13, -0.06]), hands: [put(size, x + 0.15, y + 0.05, 0.42, [1, -0.2, -0.3], 0.5, [-0.3, -0.2, 0.9], [-0.9, 0, -0.2]), put(size, x - 0.13, y - 0.1, 0.36, [-1, -0.2, -0.4], 0.3, [0.4, -0.3, 0.8], [0.3, 0.9, 0.2])] } }; }
/** Stands and listens, his head to the water: one hand on the edge, the ear without a towel beside it turned down. */
export function listens(o: At, size: number, t = 0): Stand { const b = 0.008 * wave(t, 0.2); return { ...o, h: 0.93, tilt: 0.42 + b, side: 0.16, nod: 0.02, look: 0.62, twist: 0.12, by: -0.1, feet: feet(o, [0.14, -0.02], [-0.13, 0.12]), hands: [HANG(1, 0.22), put(size, -0.24, 0.8, 0.46, [-1, -0.1, -0.5], 0.25, [0.2, -0.25, 0.95], [0, -1, 0])] }; }
/** He holds it open by its two upper corners, so that one can read it. */
export function shows(o: At, size: number, u: number): Stand { const e = ease(u); return { ...o, h: 0.985, tilt: 0.04, nod: 0.3 - 0.22 * e, side: 0.05, feet: feet(o, [0.1, 0.03], [-0.1, -0.04]), hands: [put(size, 0.2, mix(1.0, 1.2, e), 0.42, [1, -0.7, -0.2], 0.7, [-0.4, 0.7, 0.5], [-0.5, -0.3, -0.8]), put(size, -0.2, mix(1.0, 1.2, e), 0.42, [-1, -0.7, -0.2], 0.7, [0.4, 0.7, 0.5], [0.5, -0.3, -0.8])] }; }

// ── what they have in their hands. Each is one mesh, made when it is needed; whoever took it out puts it back.
const thing = (g: Geo): THREE.Mesh => { const q = g.build(), m = new THREE.Mesh(q, MATS.held); m.castShadow = true; m.add(new THREE.Mesh(ownLine(q), HELD_LINE)); m.renderOrder = m.children[0].renderOrder = 1; return m; };
/** Her pencil: it sticks in her hair (on a joint of the head that nobody without a moustache needs), and when she rubs it is in her hand. */
export class Pencil {
  private m: THREE.Mesh | null = null; constructor(private r: Rig) {}
  /** true: in her hand; false: back in her hair */
  take(on: boolean) { this.r.mL.scale.setScalar(on ? 0.001 : 1); if (on && !this.m) { const g = new Geo(1); g.push(0, 0, 0, 0, 0, Math.PI / 2); g.cyl(0.0075, 0.0075, 0.13, 6, 0xcfb06a, 0, -0.05, 0); g.cyl(0.002, 0.0075, 0.02, 6, 0x2a2528, 0, 0.08, 0); g.pop(); this.m = thing(g); this.m.rotation.set(0.35, 0.5, 0.1); this.m.position.set(0.012, 0.012, 0.03); } if (this.m) { if (on) this.r.hand.add(this.m); else this.m.removeFromParent(); } }
  close() { this.take(false); if (this.m) { this.m.geometry.dispose(); (this.m.children[0] as THREE.Mesh).geometry.dispose(); this.m = null; } }
}
/** The towel of his that is no longer wrung: white, a loop at the top to hang it up by, and at its foot, small, a word in orange thread. While he holds it open the roll on his shoulder is away (it hangs on the joint of a scarf). */
export class Towel {
  private m: THREE.Mesh | null = null; constructor(private r: Rig) {}
  open(on: boolean) { this.r.wA.scale.setScalar(on ? 0.001 : 1); if (on && !this.m) { const g = new Geo(), w = 0.215, n = 8, H = 0.56, z = (u: number, v: number) => 0.016 * Math.sin(u * 7) * v + 0.02 * (1 - u * u) * v, at = (u: number, v: number, o = 0): V3 => [u * w, 0.025 * u * u - v * H - 0.012 * (1 - v) * Math.cos(u * 1.5), z(u, v) + o];
      for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) { const a = -1 + (2 * i) / n, b = -1 + (2 * (i + 1)) / n, c = j / 5, d = (j + 1) / 5; g.quad(at(a, d), at(b, d), at(b, c), at(a, c), j === 4 ? 0xe4dcca : 0xf4efe2); g.quad(at(b, d, -0.004), at(a, d, -0.004), at(a, c, -0.004), at(b, c, -0.004), 0xe4dcca); }
      for (let i = 0; i < 9; i++) { const a = -0.34 + i * 0.075, k = (q: number) => 0.8 + 0.022 * (q % 2 ? 1 : -1) * (q % 3 ? 1 : 0.4); g.beam(at(a, k(i), 0.004), at(a + 0.075, k(i + 1), 0.004), 0.0055, 0xc8702c); } g.beam([-0.02, 0.0, 0.0], [-0.012, 0.05, 0], 0.006, 0xc9bfa8); g.beam([-0.012, 0.05, 0], [0.012, 0.05, 0], 0.006, 0xc9bfa8); g.beam([0.012, 0.05, 0], [0.02, 0.0, 0], 0.006, 0xc9bfa8); this.m = thing(g); }
    if (this.m) { if (on) this.r.root.add(this.m); else this.m.removeFromParent(); } }
  /** Where a joint is in the figure's own frame: up through the bones, never by way of the world. */
  private at(q: THREE.Object3D): P3 { const v = V(); for (let o: THREE.Object3D | null = q; o && o !== this.r.root; o = o.parent) { o.updateMatrix(); v.applyMatrix4(o.matrix); } return v; }
  /** Between his two hands, wherever they are. After the body has been set. */
  hang() { const m = this.m; if (!m?.parent) return; const a = this.at(this.r.hL), b = this.at(this.r.hR); m.position.addVectors(a, b).multiplyScalar(0.5).add(V(0, 0.07, 0.03)); }
  close() { this.open(false); if (this.m) { this.m.geometry.dispose(); (this.m.children[0] as THREE.Mesh).geometry.dispose(); this.m = null; } }
}
