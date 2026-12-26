import * as THREE from 'three';
import { WIN } from '../core/origin';
import type { Job } from '../world/contract';
import type { Clock } from '../world/jobs';
import { HALF } from '../world/layout';
import { U } from './ink';

/** Every lamp of the world lies on one small map: how far the nearest one is, and how high it hangs. By night each of them then has its pool of light on the ground, near or far, at the price of one look at the map (`STREET` in ink.ts); real lights are only the three nearest, for the people under them. */
export const LAMP_D = 17.5;
export interface Lamp { x: number; y: number; z: number; r: number; d?: number; live?: boolean }
const N = 1024, FAR = 14, PX = (HALF * 2) / N, hf = THREE.DataUtils.toHalfFloat;
/** A strip of the map round `mx`, `mz`: rows j0 to j1, into `h`. */
function strip(lamps: Lamp[], mx: number, mz: number, j0: number, j1: number, h: Uint16Array) {
  const d = new Float32Array(N * (j1 - j0) * 2).fill(99);
  for (const l of lamps) { if (l.live) continue; const x = l.x - mx, z = l.z - mz, k = LAMP_D / (l.d ?? 15 + l.r * 14), n = Math.ceil(FAR / PX), ci = Math.floor((x + HALF) / PX), cj = Math.floor((z + HALF) / PX);
    for (let j = Math.max(j0, cj - n); j <= Math.min(j1 - 1, cj + n); j++) for (let i = Math.max(0, ci - n); i <= Math.min(N - 1, ci + n); i++) { const q = Math.hypot((i + 0.5) * PX - HALF - x, (j + 0.5) * PX - HALF - z) * k, o = ((j - j0) * N + i) * 2; if (q < d[o]) { d[o] = q; d[o + 1] = l.y; } } }
  for (let i = 0, o = j0 * N * 2; i < d.length; i++) h[o + i] = hf(d[i]);
}
const sheet = (h: Uint16Array<ArrayBuffer>) => { const t = new THREE.DataTexture(h, N, N, THREE.RGFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
/** The map of the delta, once and for all. */
export function lampMap(lamps: Lamp[]) { const h = new Uint16Array(N * N * 2); strip(lamps, 0, 0, 0, N, h); return (U.uLampMap.value = sheet(h)); }

/** Lets the map follow the eye, once there is land beside the delta: a second one is drawn round another middle, a strip at a time, and takes the place of the first when it is whole. */
export class LampWindow {
  private front: THREE.DataTexture; private back: THREE.DataTexture; private key = ''; private at = { x: 0, z: 0 };
  /** Both are sent to the card at once, while the game is still being made. */
  constructor(private lamps: Lamp[], private r: THREE.WebGLRenderer | null) { this.front = U.uLampMap.value as THREE.DataTexture; this.back = sheet(new Uint16Array(N * N * 2)); r?.initTexture(this.front); r?.initTexture(this.back); this.key = this.what(0, 0); }
  /** which lamps lie in a map round this place: another set is another map */
  private what(x: number, z: number) { let n = 0, s = 0; for (const l of this.lamps) if (!l.live && Math.abs(l.x - x) < HALF + FAR && Math.abs(l.z - z) < HALF + FAR) { n++; s += l.x * 7.3 + l.z * 3.1 + l.y; } return `${x},${z}:${n}:${s.toFixed(1)}`; }
  /** Asked now and then with the place of the eye. The middle moves by a quarter of the map, and only once the eye is well past the point between two. */
  update(x: number, z: number, clock: Clock) {
    if (clock.has('lamps')) return; const S = HALF / 2, go = (v: number, o: number) => (Math.abs(v - o) > S * 0.75 ? Math.round(v / S) * S : o), X = go(x, this.at.x), Z = go(z, this.at.z), key = this.what(X, Z); if (key === this.key) return; const me = this;
    clock.add('lamps', (function* (): Job {
      const t = me.back, h = (t.image as { data: Uint16Array }).data, L = me.lamps.filter(l => !l.live); for (let j = 0; j < N; j += 16) { strip(L, X, Z, j, j + 16, h); for (let q = j; q < j + 16; q++) t.addUpdateRange(q * N * 4, N * 4); /* counted as if every point had four numbers: that is how three finds the row */ t.needsUpdate = true; me.r?.initTexture(t); t.clearUpdateRanges(); yield 16 * N * 4; }
      me.back = me.front; me.front = t; U.uLampMap.value = t; WIN.lamps.x = X; WIN.lamps.z = Z; me.at = { x: X, z: Z }; me.key = key;
    })(), 4, 'lamps');
  }
}
