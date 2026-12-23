import * as THREE from 'three';
import { DISTRICTS } from '../world/layout';
import { U } from './ink';

/** Every district is painted from its own box of colours: what the lights lean to, what the darks lean to, what the distance washes out to and how strongly, and the one hue its background is held to. */
const KEYS: Record<string, [number[], number[], number, number, number]> = {
  harbour: [[1.07, 1.0, 0.9], [0.98, 0.93, 1.06], 0xdcd9bd, 0.34, 0xa08f6a],
  flats: [[0.94, 1.03, 1.03], [0.82, 1.0, 1.12], 0xb4dbe0, 0.4, 0x84979c],
  magpie: [[1.06, 1.0, 0.88], [0.97, 0.93, 1.07], 0xe6c6b0, 0.4, 0xa57f58],
  terns: [[1.03, 1.05, 0.84], [0.86, 1.0, 1.0], 0xdadfa4, 0.42, 0x8f9762],
  tollgate: [[1.03, 0.98, 0.95], [0.92, 0.92, 1.14], 0xcabdb6, 0.5, 0x928a8c],
  mirror: [[0.95, 1.05, 0.96], [0.76, 1.0, 1.05], 0xaed8c4, 0.5, 0x7a9684],
  fold: [[1.13, 0.96, 0.82], [1.1, 0.87, 0.96], 0xf0c090, 0.5, 0xae8550],
  windharp: [[1.05, 1.0, 1.02], [0.88, 0.94, 1.15], 0xd3d3e6, 0.5, 0x8d92a2],
};
const lum = (c: THREE.Color) => c.r * 0.3 + c.g * 0.55 + c.b * 0.15, F = new THREE.Color(), C = new THREE.Color();
/** Call once the hour has set the sky colours. */
export function colourKeys() {
  const p = U.uCam.value as THREE.Vector3, A = [0, 0, 0], B = [0, 0, 0]; let w = 0.06, mix = 0; A.fill(w); B.fill(w); F.setRGB(0, 0, 0); const T = [0.6 * w, 0.565 * w, 0.44 * w];
  for (const d of DISTRICTS) { const k = KEYS[d.id], q = Math.exp(-((d.x - p.x) ** 2 + (d.z - p.z) ** 2) / 34000); if (!k) continue; w += q; mix += q * k[3]; C.setHex(k[2]); F.r += C.r * q; F.g += C.g * q; F.b += C.b * q; for (let i = 0; i < 3; i++) { A[i] += k[0][i] * q; B[i] += k[1][i] * q; T[i] += (((k[4] >> (16 - i * 8)) & 255) / 255) * q; } }
  (U.uKeyA.value as THREE.Color).setRGB(A[0] / w, A[1] / w, A[2] / w); (U.uKeyB.value as THREE.Color).setRGB(B[0] / w, B[1] / w, B[2] / w); mix /= w; { const y = (T[0] * 0.3 + T[1] * 0.59 + T[2] * 0.11) / w; (U.uTone.value as THREE.Vector3).set(T[0] / w - y, T[1] / w - y, T[2] / w - y); } const lf = lum(F) || 1;
  for (const [u, k] of [[U.uFogCol, 1], [U.uSkyLow, 0.7], [U.uSkyMid, 0.38]] as [{ value: THREE.Color }, number][]) { const l = lum(u.value) / lf; u.value.lerp(C.setRGB(F.r * l, F.g * l, F.b * l), mix * k * 0.55); }
}
