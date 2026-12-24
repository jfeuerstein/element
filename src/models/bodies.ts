// Clothes and hands modelled in Blender, one pack a person (src/models/bodies/<id>.ts, made by tools/blender/cast/body). Heads come from heads.ts or are built in code.
// A pack is in the bind pose of that person's own joints, so it moves, hangs and is drawn like every other figure. `?hero=old` shows the bodies built in code.
import * as THREE from 'three';
import { unzlibSync } from 'three/examples/jsm/libs/fflate.module.js';
import { MADE } from './made';
import { LINE, mix, Skin } from './skin';
import type { Look } from './people';
interface Pack { n: number; t: number; lo: number[]; hi: number[]; pal: string[]; dim: Record<string, any>; z: string }
const files = import.meta.glob('./bodies/*.ts', { eager: true }) as Record<string, { BODY: Pack }>, packs = new Map(Object.entries(files).map(([k, v]) => [k.replace(/^.*\/|\.ts$/g, ''), v.BODY])), built = new Map<string, THREE.BufferGeometry>();
export const hasBody = (l: Look) => !MADE.off && !l.made && !!l.id && packs.has(l.id);
/** Where cloth stands on the modelled figure: resting hands and hanging skirts are placed by it. */
export const bodyDim = (l: Look) => packs.get(l.id!)?.dim ?? {};
/** Leaves out all that was built in code so far: only what is added after this is drawn beside the modelled clothes. */
export function clearSkin(sk: Skin) { for (const k of ['p', 'n', 'c', 'si', 'sw', 'f', 'fo', 'i'] as const) sk[k].length = 0; }
/** A colour by its name in a pack: one of the look's own (coat, trim, tn ...), `:50` mixed towards dark, `+30` towards white, or #rrggbb. */
function colour(l: Required<Look>, name: string): number {
  const [k, ...steps] = name.split(/(?=[:+])/), own: Record<string, number> = { line: LINE, sole: mix(l.boot, 0x1c1020, 0.45), steel: mix(l.coat, 0xb9c4c8, 0.45), glove: mix(l.boot, 0x8a5a38, 0.25), brass: 0xc9a25e, strap: 0x5a3422, leather: 0x7a4a2c, bootband: mix(l.boot, l.trim, 0.4) }, first = k[0] === '#' ? parseInt(k.slice(1), 16) : own[k] ?? (l as any)[k] ?? 0xff00ff;
  return steps.reduce((c, q) => mix(c, q[0] === ':' ? 0x1c1020 : 0xffffff, +q.slice(1) / 100), first);
}
/** The dressed body of one person, without a head. */
export function bodyGeo(l: Required<Look>): THREE.BufferGeometry {
  const id = l.id!, was = built.get(id); if (was) return was; const h = packs.get(id)!, b = unzlibSync(Uint8Array.from(atob(h.z), c => c.charCodeAt(0))), n = h.n; let at = 0;
  /** like bytes were stored together, and most numbers as the step from the one before: see pack.py */
  const take = (rows: number, bytes: number) => { const o = new Uint8Array(rows * bytes); for (let k = 0; k < bytes; k++) for (let i = 0; i < rows; i++) o[i * bytes + k] = b[at++]; return o; }, zag = (u: number) => (u >> 1) ^ -(u & 1), steps = (cols: number) => { const a = new Uint16Array(take(n, cols * 2).buffer), o = new Int32Array(a.length); for (let i = 0; i < a.length; i++) o[i] = zag(a[i]) + (i < cols ? 0 : o[i - cols]); return o; };
  const dir = (a: ArrayLike<number>, m: number) => { const o = new Float32Array(n * 3); for (let i = 0; i < n; i++) { let x = a[i * 2] / m * 2 - 1, y = a[i * 2 + 1] / m * 2 - 1; const w = 1 - Math.abs(x) - Math.abs(y); if (w < 0) { const u = x; x = (1 - Math.abs(y)) * (x < 0 ? -1 : 1); y = (1 - Math.abs(u)) * (y < 0 ? -1 : 1); } const q = Math.hypot(x, y, w) || 1; o[i * 3] = x / q; o[i * 3 + 1] = y / q; o[i * 3 + 2] = w / q; } return o; };
  const P = steps(3), N9 = steps(2), U7 = take(n, 2), p = new Float32Array(n * 3), no = dir(N9, 511), hu = dir(Array.from(U7, (u, i) => zag(u) + (N9[i] >> 2)), 127), col = take(n, 1), lw = take(n, 1), sh = take(n, 1), kind = take(n, 1), G = steps(4), j3 = take(n, 3), w3 = take(n, 3), ix = new Uint32Array(take(h.t * 3, 4).buffer), c = new Float32Array(n * 3), f = new Float32Array(n * 4), fo = new Float32Array(n * 4), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), C = h.pal.map(k => new THREE.Color(colour(l, k)));
  for (let i = 0, top = 0; i < ix.length; i++) { const v = top - ix[i]; if (!ix[i]) top++; ix[i] = v; }
  for (let i = 0; i < n; i++) { const q = C[col[i]], w = Math.max(0.01, lw[i] / 100); c[i * 3] = q.r; c[i * 3 + 1] = q.g; c[i * 3 + 2] = q.b; f[i * 4 + 3] = sh[i] / 255 + (kind[i] === 1 ? 2 : 0); for (let k = 0; k < 4; k++) fo[i * 4 + k] = G[i * 4 + k] / (k ? 20000 : 300); if (!fo[i * 4 + 2] && !fo[i * 4 + 3]) fo[i * 4 + 1] = -1.5; /* read by SHOULDER in skin.ts */ for (let k = 0; k < 3; k++) { p[i * 3 + k] = h.lo[k] + (P[i * 3 + k] / 16383) * (h.hi[k] - h.lo[k]); hu[i * 3 + k] *= w; si[i * 4 + k] = j3[i * 3 + k]; sw[i * 4 + k] = w3[i * 3 + k] / 255; } }
  const g = new THREE.BufferGeometry(), F = (name: string, a: Float32Array | Uint16Array, size: number) => g.setAttribute(name, new THREE.BufferAttribute(a, size)); F('position', p, 3); F('normal', no, 3); F('aHull', hu, 3); F('color', c, 3); F('aFace', f, 4); F('aFold', fo, 4); F('skinIndex', si, 4); F('skinWeight', sw, 4); g.setIndex(new THREE.BufferAttribute(ix, 1)); built.set(id, g); return g;
}
