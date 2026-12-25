import * as THREE from 'three';
import { HALF } from '../world/layout';
import { U } from './ink';

/** Every lamp of the world lies on one small map: how far the nearest one is, and how high it hangs. By night each of them then has its pool of light on the ground, near or far, at the price of one look at the map (`STREET` in ink.ts); real lights are only the three nearest, for the people under them. */
export const LAMP_D = 17.5;
const N = 1024, FAR = 14;
export function lampMap(lamps: { x: number; y: number; z: number; r: number; d?: number; live?: boolean }[]) {
  const d = new Float32Array(N * N * 2).fill(99), px = (HALF * 2) / N, hf = THREE.DataUtils.toHalfFloat;
  for (const l of lamps) { if (l.live) continue; const k = LAMP_D / (l.d ?? 15 + l.r * 14), n = Math.ceil(FAR / px), ci = Math.floor((l.x + HALF) / px), cj = Math.floor((l.z + HALF) / px);
    for (let j = Math.max(0, cj - n); j <= Math.min(N - 1, cj + n); j++) for (let i = Math.max(0, ci - n); i <= Math.min(N - 1, ci + n); i++) { const q = Math.hypot((i + 0.5) * px - HALF - l.x, (j + 0.5) * px - HALF - l.z) * k, o = (j * N + i) * 2; if (q < d[o]) { d[o] = q; d[o + 1] = l.y; } } }
  const h = new Uint16Array(N * N * 2); for (let i = 0; i < h.length; i++) h[i] = hf(d[i]);
  const t = new THREE.DataTexture(h, N, N, THREE.RGFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; U.uLampMap.value = t;
}
