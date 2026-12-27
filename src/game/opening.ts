import * as THREE from 'three';
import type { Game } from './game';
/**
 * The picture behind the title: the hero on a roof above the harbour square, half of the land in colour, half of it still paper. When it opens everything is
 * paper, and the colour runs out from under the hero's feet over the town and up to the light, as far as a line down the middle. The name stands on what is blank.
 */
const AT = { x: -90, z: 344, yaw: Math.PI + 1 }, HOUR = 8.6, FOV = 42;
/** Where the eye is and what it looks at: metres to the right of the hero, ahead of them and above their feet. */
const EYE = [-1.4, -5.2, 1.6], TO = [-3.6, 20, 1.6];
export class Opening {
  private t = 0; private y = 0; private wave: { at: number; x: number; z: number; r: number }[] = []; /** Somebody has played since: it has to be set up anew. */ done = false; private eye = new THREE.Vector3(); private to = new THREE.Vector3();
  constructor(private g: Game) {
    const { w, sv, pl } = g, s = Math.sin(AT.yaw), c = Math.cos(AT.yaw), set = (v: THREE.Vector3, [a, b, h]: number[]) => v.set(AT.x - c * a + s * b, this.y + h, AT.z + s * a + c * b);
    this.y = w.ph.ground(AT.x, AT.z, 60, 0.3)?.y ?? 8.8; pl.mounted = false; pl.mode = 'ground'; pl.place(AT.x, this.y, AT.z, AT.yaw); w.hour = HOUR; w.fx.still = true; set(this.eye, EYE); set(this.to, TO); g.cutCam = null;
    // what lies to the right of the middle gets its colour, near things first
    sv.blank(); const a0 = Math.atan2(this.to.x - this.eye.x, this.to.z - this.eye.z), put = (at: number, x: number, z: number, r: number) => this.wave.push({ at, x, z, r }); put(0.5, AT.x, AT.z, 16);
    for (let k = 0; k <= 14; k++) { const a = a0 - 0.115 - k * 0.055; for (let d = 10; d < 760; d *= 1.18) put(0.7 + Math.log(d / 8) / 0.8, this.eye.x + Math.sin(a) * d, this.eye.z + Math.cos(a) * d, Math.max(10, d * 0.13)); } this.wave.sort((a, b) => a.at - b.at);
    if (g.set.reduced) { this.t = 99; this.run(); sv.update(1, AT.x, AT.z, true); }
  }
  private run() { while (this.wave.length && this.wave[0].at < this.t) { const q = this.wave.shift()!; this.g.sv.reveal(q.x, q.z, q.r); } }
  /** The eye hardly moves: a hand's breadth to and fro, so that near and far come apart. */
  look(dt: number, c: THREE.PerspectiveCamera, l: THREE.Vector3) { this.t += Math.min(dt, 0.05); this.run(); this.g.w.hour = HOUR; const k = this.g.set.reduced ? 0 : 1, a = Math.sin(this.t * 0.13) * 0.28 * k, s = Math.sin(AT.yaw), q = Math.cos(AT.yaw); c.position.set(this.eye.x - q * a, this.eye.y + Math.sin(this.t * 0.17) * 0.07 * k, this.eye.z + s * a); l.copy(this.to); c.near = 0.12; c.fov = FOV; c.updateProjectionMatrix(); }
}
