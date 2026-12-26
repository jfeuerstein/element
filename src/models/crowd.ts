// Puts a modelled head on a person of the crowd: leaves off the pieces they do not wear, turns it over, and presses the hair flat under their hat.
// A colour number in these packs is 16 * piece + colour (`opt` in tools/blender/cast/hair.py). Who wears what is decided in src/data/crowd.ts.
import * as THREE from 'three';
import { HEADS, pick, type Seat } from '../data/crowd'; import { dressUp } from '../data/outfits';
import type { Raw } from './figure';
import type { Look } from './people';
export const crowdIds = new Set(HEADS.map(h => h.id));
/** The look of somebody who has no head of their own, with one of the crowd's; everybody else stays as they are. */
export const crowdLook = (l: Look): Look => { const q = l.head || crowdIds.has(l.id ?? '') ? l : pick(l); return q.dress ? q : dressUp(q); };
export const seatOf = (l: Look): Seat | undefined => l.head ?? (crowdIds.has(l.id ?? '') ? { id: l.id!, side: 1, wide: 1, tall: 1, on: HEADS.find(h => h.id === l.id)!.wear[0].on } : undefined);
/** Half the width of the neck these heads stand on, half way down, in head space: collars are fitted to it. */
export const neckOf = (l: Look) => ({ c_porter: 0.0372, c_lass: 0.0236, c_weaver: 0.0265, c_gran: 0.0236, c_kid: 0.0222 } as Record<string, number>)[seatOf(l)?.id ?? ''] ?? 0.03;
/** Head space, stretched to this person's proportions. */
export const stretch = (m: THREE.Matrix4, s?: Seat) => (s ? m.clone().scale(new THREE.Vector3(s.wide, s.tall, 1)) : m);
const inner = [[0.149, 0.158], [0.152, 0.150], [0.179, 0.124], [0.205, 0.076], [0.226, 0.014], [0.2275, 0]] /* the inside of a cone hat: height, how wide */;
const roof = (r: number) => { for (let i = 1; i < inner.length; i++) if (r >= inner[i][1]) { const [a, b] = inner[i - 1], [c, d] = inner[i]; return a + ((c - a) * (b - r)) / Math.max(1e-6, b - d); } return 0.2275; };
export function* wear(r: Raw, s: Seat, hat: Look['hat']): Generator<void, Raw> {
  const n = r.n, to = new Int32Array(n).fill(-1), ix = new Uint32Array(r.ix.length); let m = 0, t = 0;
  for (let i = 0; i < r.ix.length; i += 3) { const k = r.col[r.ix[i]] >> 4; if (k && !s.on.includes(k)) continue; for (let q = 0; q < 3; q++) { const v = r.ix[i + (s.side < 0 ? 2 - q : q)]; ix[t++] = to[v] < 0 ? (to[v] = m++) : to[v]; } }
  const take = <A extends Float32Array | Uint8Array | Uint16Array>(a: A, k: number): A => { const o = new (a.constructor as any)(m * k) as A; for (let i = 0; i < n; i++) if (to[i] >= 0) for (let q = 0; q < k; q++) o[to[i] * k + q] = a[i * k + q]; return o; };
  yield; const p = take(r.p, 3); yield; const no = take(r.no, 3); yield; const hu = take(r.hu, 3); yield; const fold = take(r.fold, 4); yield; const si = take(r.si, 4); yield; const sw = take(r.sw, 4); yield; const o: Raw = { n: m, t: t / 3, p, no, hu, col: take(r.col, 1), sh: take(r.sh, 1), kind: take(r.kind, 1), fold, si, sw, ix: ix.slice(0, t) }; yield;
  for (let i = 0; i < m; i++) {
    o.col[i] &= 15; const a = i * 3; if (s.side < 0) { o.p[a] *= -1; o.no[a] *= -1; o.hu[a] *= -1; for (let q = 0; q < 4; q++) { const j = o.si[i * 4 + q]; if (j === 26 || j === 27) o.si[i * 4 + q] = 53 - j; } /* the corners of the mouth, where a moustache hangs */ }
    if (o.kind[i] !== 3 || !hat || hat === 'none') continue; const x = o.p[a], y = o.p[a + 1], z = o.p[a + 2];
    if (hat === 'band') { const k = Math.min(1, Math.max(0, (0.024 - Math.abs(y - 0.161)) / 0.009)), u = Math.hypot(x / 0.0872, (z + 0.0118) / 0.0962); if (k > 0 && u > 0.97) { const f = 1 + (0.97 / u - 1) * k; o.p[a] = x * f; o.p[a + 2] = (z + 0.0118) * f - 0.0118; } }
    else { const top = roof(Math.hypot(x, z + 0.016)) - 0.004; if (y > top) o.p[a + 1] = top; }
  }
  return o;
}
