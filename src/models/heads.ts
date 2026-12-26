// Heads modelled in Blender: skull, face, ears, neck, hair and beard of one person in one pack (src/models/heads/<id>.ts, made by tools/blender/cast).
// They are stored in head space, so the same pack fits a body built in code and one that is modelled too. `?hero=old` shows the heads built in code.
import * as THREE from 'three';
import { MADE } from './made'; import { unpack, unpacking, type Pack, type Raw } from './figure';
import { LINE, mix } from './skin';
import type { Look } from './people'; import { seatOf, stretch, wear } from './crowd';
const files = import.meta.glob('./heads/*.ts', { eager: true }) as Record<string, { HEAD: Pack }>, packs = new Map(Object.entries(files).map(([k, v]) => [k.replace(/^.*\/|\.ts$/g, ''), v.HEAD])), raws = new Map<string, Raw>();
/** A region brings the heads of its own people (`src/regions/<name>/people`) and takes them away again. */
export function addHeads(m: Record<string, Pack>) { for (const k in m) packs.set(k, m[k]); }
export function dropHeads(ids: string[]) { for (const k of ids) { packs.delete(k); raws.delete(k); } }
/** Which pack a person's head is in: their own, or one of the crowd's (crowd.ts). */
const packOf = (l: Look) => (l.id && packs.has(l.id) ? l.id : l.head && packs.has(l.head.id) ? l.head.id : '');
export const hasOwn = (l: Look) => MADE.off || (!!l.id && packs.has(l.id));
export const hasHead = (l: Look) => !MADE.off && !!packOf(l);
/** Unpacks a head ahead of time, in steps; `heading` uses it up. */
export function* headReady(l: Look): Generator<void, void> { const id = packOf(l), h = packs.get(id); if (MADE.off || !h || raws.has(id)) return; const r = yield* unpacking(h); if (packs.get(id) === h) raws.set(id, r); /* its region may have gone meanwhile */ }
/** How the nose of this head was measured on the mesh (lips.ts). */
export const noseOf = (l: Look) => (hasHead(l) ? packs.get(packOf(l))!.m : undefined);
/** The colours a pack counts in, in the order of COL in tools/blender/cast/hair.py: skin, hair, its dark, a line on skin, the tie, hair shaved close, grey hair, a hat with its trim and its dark, ink, a leather strap, straw, a healed burn. */
function colours(l: Required<Look>, tone: number, strand: number) { return [l.skin, tone, strand, mix(l.skin, 0x2a1010, 0.62), l.sash, mix(tone, l.skin, 0.4), mix(tone, 0x9c948c, 0.62), l.hatCol, l.trim, mix(l.hatCol, 0x1c1420, 0.45), LINE, 0x6a3a28, 0xc2b07c, mix(l.skin, 0xf2e8d6, 0.30), mix(l.skin, 0xf6efe2, 0.68)]; }
/** The head of one person in the bind pose of the figure whose resting joints are `bones`, with the attributes of every other figure; null if there is none. */
export function* heading(l: Required<Look>, bones: THREE.Matrix4[], tone: number, strand: number, root = 0): Generator<void, THREE.BufferGeometry | null> {
  if (!hasHead(l)) return null; yield* headReady(l); const id = packOf(l), at = seatOf(l), whole = raws.get(id) ?? unpack(packs.get(id)!); if (at) raws.set(id, whole); /* many will ask for it again */ else raws.delete(id); yield; const r = at ? yield* wear(whole, at, l.hat) : whole, n = r.n, m = stretch(bones[2], at), C = colours(l, tone, strand).map(h => new THREE.Color(h)), v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(m), p = new Float32Array(n * 3), no = new Float32Array(n * 3), hu = new Float32Array(n * 3), c = new Float32Array(n * 3), f = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { if (!(i & 4095)) yield; const a = i * 3, x = r.p[a], y = r.p[a + 1], z = r.p[a + 2], k = r.kind[i], s = r.sh[i] / 255, q = C[r.col[i]] ?? C[0]; v.set(x, y, z).applyMatrix4(m); if (root) for (let j = 0; j < 4; j++) if (r.si[i * 4 + j] === 1) v.y -= root * r.sw[i * 4 + j]; /* over clothes built in code the foot of the neck stays where they were cut for it */ v.toArray(p, a); v.set(r.no[a], r.no[a + 1], r.no[a + 2]).applyMatrix3(nm).normalize().toArray(no, a); const w = Math.hypot(r.hu[a], r.hu[a + 1], r.hu[a + 2]); v.set(r.hu[a], r.hu[a + 1], r.hu[a + 2]).applyMatrix3(nm).normalize().multiplyScalar(w).toArray(hu, a); c[a] = q.r; c[a + 1] = q.g; c[a + 2] = q.b;
    if (k > 1) { f[i * 4] = x; f[i * 4 + 1] = k === 3 ? y - Math.max(0, -z) * 0.12 : y; f[i * 4 + 2] = k === 3 ? 0.5 + z * 0.3 : 1 + z; } f[i * 4 + 3] = s + (k === 1 || k === 2 ? 2 : 0); }
  return pack({ position: [p, 3], normal: [no, 3], aHull: [hu, 3], color: [c, 3], aFace: [f, 4], aFold: [r.fold, 4], skinIndex: [r.si, 4], skinWeight: [r.sw, 4] }, r.ix);
}
type Attrs = Record<string, [Float32Array | Uint16Array, number]>;
function pack(A: Attrs, ix: Uint32Array) { const g = new THREE.BufferGeometry(); for (const k in A) g.setAttribute(k, new THREE.BufferAttribute(A[k][0], A[k][1])); g.setIndex(new THREE.BufferAttribute(ix, 1)); return g; }
/** Two parts of one figure as one mesh. Where a part has no `aHull` the outline follows its normals, as it does on figures built in code. */
export function joinGeo(a: THREE.BufferGeometry, b: THREE.BufferGeometry): THREE.BufferGeometry {
  const na = a.attributes.position.count, nb = b.attributes.position.count, A: Attrs = {}; for (const [k, s] of [['position', 3], ['normal', 3], ['aHull', 3], ['color', 3], ['aFace', 4], ['aFold', 4], ['skinIndex', 4], ['skinWeight', 4]] as [string, number][]) { const o = k === 'skinIndex' ? new Uint16Array((na + nb) * s) : new Float32Array((na + nb) * s), x = a.attributes[k], y = b.attributes[k]; if (x) o.set(x.array as any, 0); if (y) o.set(y.array as any, na * s); A[k] = [o, s]; }
  const ia = a.index!.array, ib = b.index!.array, ix = new Uint32Array(ia.length + ib.length); ix.set(ia as any, 0); for (let i = 0; i < ib.length; i++) ix[ia.length + i] = ib[i] + na; return pack(A, ix);
}
