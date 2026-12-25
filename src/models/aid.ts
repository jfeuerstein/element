import * as THREE from 'three';
import { clamp } from '../core/math';
import { Geo } from './geo';
import { MATS, HELD_LINE, ownLine } from './kit';
import { between, type Draw, type Foot, type Hand } from './moves';
import type { V3 } from './sdf';

/** Help from somebody with no gift. Whoever has one strikes the ground, the air or the sea with it; whoever has none gives what they have packed: a parcel swung up from the knees in both hands, thrown underhand, palms open to the last, and a wave after it. Nothing in it goes at the player like a blow. */
const H = (at: V3, el: V3, fist = 0, f?: V3, p?: V3): Hand => ({ at, el, fist, f, p }), F = (x: number, z: number, yaw: number, heel = 0): Foot => ({ at: [x, z], yaw, heel });
const D = (h: number, by: [number, number], hip: V3, chest: V3, head: V3, L: Hand, R: Hand, l: Foot, r: Foot, sk = 0.1): Draw => ({ h, by, hip, chest, head, L, R, l, r, sk });
const GIVE = {
  ready: D(0.98, [0, 0], [-0.1, 0.02, 0], [-0.12, 0.04, 0], [0, 0, 0.04], H([0.3, -0.92, 0.16], [0.6, 0.2, -1], 0.1), H([-0.3, -0.92, 0.16], [-0.6, 0.2, -1], 0.1), F(0.11, 0.08, 0.3), F(-0.11, -0.06, -0.4)),
  low: D(0.76, [0, -0.08], [-0.12, 0.3, 0], [-0.16, 0.62, 0], [0, 0.02, 0.03], H([-0.1, -0.72, 0.5], [1, 0, -0.6], 0.12, [-0.3, -0.5, 1], [-0.3, 1, 0.4]), H([0.06, -0.72, 0.5], [-1, 0, -0.6], 0.12, [0.3, -0.5, 1], [0.3, 1, 0.4]), F(0.15, 0.16, 0.35), F(-0.15, -0.1, -0.45)),
  gone: D(1.0, [0, 0.1], [-0.06, -0.02, 0], [-0.06, -0.14, 0], [0, -0.2, 0.05], H([0.36, 0.12, 0.88], [0.7, -1, 0], 0, [0.2, 0.55, 1], [0, 1, -0.5]), H([-0.26, 0.44, 0.8], [-0.7, -1, 0], 0, [-0.15, 0.8, 0.9], [0, 1, -0.8]), F(0.13, 0.18, 0.25, 0.5), F(-0.14, -0.08, -0.35, 0.62)),
  wave: D(0.98, [0.03, 0.02], [0.02, 0, 0.03], [0.06, -0.06, 0.08], [0, -0.06, 0.1], H([0.42, -0.76, 0.3], [0.7, 0.1, -0.9], 0.1, [0.3, -0.7, 0.7], [-0.3, 0.6, 0.7]), H([-0.62, 0.62, 0.26], [-1, -0.8, 0], 0, [-0.15, 1, 0.1], [0, 0.05, 1]), F(0.13, 0.16, 0.25), F(-0.12, -0.05, -0.4)) };

/** The parcel leaves the hands here, and is with the player here. */
export const TOSS = { go: 0.225, there: 0.58 };
const ease = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
/** The whole of it, by time since it began; as long as a blow. */
export function giveOf(ct: number): Draw {
  const { ready, low, gone, wave } = GIVE; if (ct < 0.055) return between(ready, low, 0.6); if (ct < 0.2) return between(ready, low, 0.96 + ct * 0.5); if (ct < 0.26) return between(low, gone, 0.5); if (ct < 0.42) return between(low, gone, 1 + (ct - 0.26) * 0.3);
  const d = between(gone, wave, ease((ct - 0.42) / 0.12)), w = Math.sin((ct - 0.5) * 30) * clamp((ct - 0.5) / 0.06); return { ...d, R: { ...d.R, at: [d.R.at[0] + w * 0.09, d.R.at[1], d.R.at[2]], f: d.R.f && [d.R.f[0] + w * 0.3, d.R.f[1], d.R.f[2]] } };
}

/** What is in the parcel is not known until it is open: brown paper, string, and a scrap of kite cloth for a tag. */
export function parcel(): THREE.Object3D { const g = new Geo(); g.box(0.15, 0.085, 0.115, 0xcfa468, 0, -0.045, 0, 0.92); g.box(0.022, 0.092, 0.121, 0x7d3a2c, 0, -0.0485, 0, 0.94); g.box(0.156, 0.091, 0.02, 0x7d3a2c, 0, -0.048, 0, 0.94); g.box(0.05, 0.006, 0.035, 0xb5523a, 0.045, 0.043, 0.02); const q = g.build(), m = new THREE.Mesh(q, MATS.held); m.castShadow = true; m.add(new THREE.Mesh(ownLine(q), HELD_LINE)); m.renderOrder = m.children[0].renderOrder = 1; m.visible = false; return m; }
