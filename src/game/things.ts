// Loose things out in the world: what one sees of them, what one walks into, and what somebody has in their hands. What fire, water, wind and stone do to them is said in rules.ts and nowhere else.
import * as THREE from 'three';
import type { Action, Input } from '../core/input';
import { Kit } from '../models/kit';
import type { Col, Physics } from '../world/physics';
import type { Terrain } from '../world/terrain';
import { CARRY, LIGHT } from './rules';

/** One thing that can stand somewhere else tomorrow: drawn once, set down wherever `put` says, and solid there. */
export class Body {
  readonly mesh: THREE.Group; private cols: { c: Col; x: number; y: number; z: number; h: number }[] = []; private on = false; private at = '';
  /** `boxes`: width, height, depth and where the middle of the foot is, in the thing's own measure. */
  constructor(group: THREE.Group, private ph: Physics, land: Terrain, build: (k: Kit) => void, boxes: [number, number, number, number, number, number][] = []) {
    const k = new Kit(land, ph, 'thing'); k.at(0, 0, 0, 0); build(k); this.mesh = k.mesh(); this.mesh.visible = false; group.add(this.mesh);
    for (const [w, h, d, x, y, z] of boxes) this.cols.push({ x, y, z, h, c: { x: 0, z: 0, y0: 0, y1: 0, hw: w / 2, hd: d / 2, s: 0, c: 1, dyn: true, climb: false, surf: 'wood' } });
  }
  /** `lean`: how much the ground rises along its width and along its depth, so that it stands with its whole foot on a slope. */
  put(x: number, y: number, z: number, yaw = 0, solid = true, lean: [number, number] = [0, 0], roll = 0) {
    const to = [x, y, z, yaw, solid, lean, roll].join(); if (to === this.at && this.mesh.visible) return; this.at = to; const m = this.mesh, s = Math.sin(yaw), c = Math.cos(yaw); m.visible = true; m.position.set(x, y, z); m.rotation.set(0, yaw, roll, 'YXZ'); m.updateMatrix();
    if (lean[0] || lean[1]) m.matrix.multiply(new THREE.Matrix4().set(1, 0, 0, 0, lean[0], 1, lean[1], 0, 0, 0, 1, 0, 0, 0, 0, 1)); m.matrixAutoUpdate = false; m.updateMatrixWorld(true);
    for (const q of this.cols) { q.c.x = x + q.x * c + q.z * s; q.c.z = z - q.x * s + q.z * c; q.c.s = s; q.c.c = c; q.c.y0 = y + q.y + lean[0] * q.x + lean[1] * q.z - 0.6; q.c.y1 = y + q.y + q.h + lean[0] * q.x + lean[1] * q.z; } this.solid(solid);
  }
  hide() { this.mesh.visible = false; this.solid(false); }
  private solid(on: boolean) { if (on === this.on) return; this.on = on; for (const q of this.cols) on ? this.ph.add(q.c) : this.ph.remove(q.c); }
}

/** Both hands full: one walks, and neither leaps nor strikes. */
const BUSY = new Set<Action>(['sprint', 'jump', 'rise', 'strike', 'down']);
export const canCarry = (mass: number) => mass <= CARRY;
export function laden(I: Input, mass: number): Input { if (mass <= LIGHT) return I; const J = Object.create(I) as Input, l = Math.hypot(I.lx, I.ly), k = l > 0.595 ? 0.595 / l : 1; J.lx = I.lx * k; J.ly = I.ly * k; J.down = a => !BUSY.has(a) && I.down(a); J.hit = a => !BUSY.has(a) && I.hit(a); return J; }
