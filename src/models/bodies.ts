// Clothes and hands modelled in Blender, one pack a person (src/models/bodies/<id>.ts, made by tools/blender/cast/body). Heads come from heads.ts or are built in code.
// A pack is in the bind pose of that person's own joints, so it moves, hangs and is drawn like every other figure. `?hero=old` shows the bodies built in code.
import * as THREE from 'three';
import { MADE } from './made'; import { unpack, unpacking, type Pack, type Raw } from './figure';
import { LINE, mix, Skin } from './skin'; import { joinGeo } from './heads';
import type { Look, Rig } from './people'; import { dressDim, fitting, type Fit, type Wardrobe } from './dress';
const files = import.meta.glob('./bodies/*.ts', { eager: true }) as Record<string, { BODY: Wardrobe }>, packs = new Map(Object.entries(files).map(([k, v]) => [k.replace(/^.*\/|\.ts$/g, ''), v.BODY])), raws = new Map<string, Raw>();
/** The pack somebody is dressed from: their own, or the one their outfit is in. */
const rack = new Map([...packs].flatMap(([k, h]) => Object.keys(h.sets ?? {}).map(o => [o, k] as const))), packOf = (l: Look) => { const d = l.dress; return d ? rack.get(d.id) ?? '' : l.id && packs.has(l.id) ? l.id : ''; };
/** A region brings the clothes of its own people, its outfits and what they carry, and takes them away again. */
export function addBodies(m: Record<string, Wardrobe>) { for (const k in m) { packs.set(k, m[k]); for (const o in m[k].sets ?? {}) rack.set(o, k); } }
export function dropBodies(ids: string[]) { for (const k of ids) { for (const o in packs.get(k)?.sets ?? {}) rack.delete(o); packs.delete(k); raws.delete(k); } }
export const hasBody = (l: Look) => !MADE.off && !l.made && !!packOf(l);
/** Unpacks a body ahead of time, in steps; `bodying` uses it up. */
export function* bodyReady(l: Look): Generator<void, void> { const id = packOf(l), h = packs.get(id); if (!hasBody(l) || !h || raws.has(id)) return; const r = yield* unpacking(h); if (packs.get(id) === h) raws.set(id, r); /* its region may have gone meanwhile */ }
/** Where cloth stands on the modelled figure: resting hands and hanging skirts are placed by it. */
export const bodyDim = (l: Look, f: Fit): Partial<Rig['dim']> => (l.dress ? dressDim(packs.get(packOf(l))!, l.dress!, f) : packs.get(packOf(l))?.dim ?? {});
/** Under modelled clothes the coded ones would be drawn only to be thrown away: until `clearSkin`, nothing is drawn at all. That is most of the time it takes to put somebody together. */
export function restSkin(sk: Skin) { sk.loft = sk.ribbon = sk.sculpt = () => sk; }
/** Leaves out all that was built in code so far: only what is added after this is drawn beside the modelled clothes. */
export function clearSkin(sk: Skin) { for (const k of ['loft', 'ribbon', 'sculpt'] as const) delete (sk as Partial<Skin>)[k]; for (const k of ['p', 'n', 'c', 'si', 'sw', 'f', 'fo', 'i'] as const) sk[k].length = 0; }
/** A colour by its name in a pack: one of the look's own (coat, trim, tn ...), `:50` mixed towards dark, `+30` towards white, or #rrggbb. */
function colour(l: Required<Look>, name: string): number {
  const [k, ...steps] = name.split('@')[0].split(/(?=[:+])/), own: Record<string, number> = { ...(l.dress as any), line: LINE, sole: mix(l.boot, 0x1c1020, 0.45), steel: mix(l.coat, 0xb9c4c8, 0.45), glove: mix(l.boot, 0x8a5a38, 0.25), brass: 0xc9a25e, strap: 0x5a3422, leather: 0x7a4a2c, bootband: mix(l.boot, l.trim, 0.4) }, first = k[0] === '#' ? parseInt(k.slice(1), 16) : own[k] ?? (l as any)[k] ?? 0xff00ff;
  return steps.reduce((c, q) => mix(c, q[0] === ':' ? 0x1c1020 : 0xffffff, +q.slice(1) / 100), first);
}
/** The dressed body of one person, without a head, and what they carry (`piece`): packs of their own, so that somebody can also be put together without it, to sit down for instance. */
export function* bodying(l: Required<Look>, fit: Fit): Generator<void, THREE.BufferGeometry> { yield* bodyReady(l); let g = yield* packGeo(l, packOf(l), fit, l.dress); for (const id of l.piece ?? []) { const p = yield* packGeo(l, id, fit); yield; g = joinGeo(g, p); } return g; }
function* packGeo(l: Required<Look>, id: string, fit: Fit, d?: Look['dress']): Generator<void, THREE.BufferGeometry> {
  const h = packs.get(id)!, whole = raws.get(id) ?? unpack(h); if (d) raws.set(id, whole); /* many will ask for it again */ else raws.delete(id); yield; const r = d ? yield* fitting(h, whole, d, fit) : whole, n = r.n, c = new Float32Array(n * 3), f = new Float32Array(n * 4), C = h.pal!.map(k => new THREE.Color(colour(l, k)));
  for (let i = 0; i < n; i++) { if (!(i & 8191)) yield; const q = C[r.col[i]]; c[i * 3] = q.r; c[i * 3 + 1] = q.g; c[i * 3 + 2] = q.b; f[i * 4 + 3] = r.sh[i] / 255 + (r.kind[i] === 1 ? 2 : 0); if (!r.fold[i * 4 + 2] && !r.fold[i * 4 + 3]) r.fold[i * 4 + 1] = -1.5; /* read by SHOULDER in skin.ts */ }
  const g = new THREE.BufferGeometry(), F = (name: string, a: Float32Array | Uint16Array, size: number) => g.setAttribute(name, new THREE.BufferAttribute(a, size)); F('position', r.p, 3); F('normal', r.no, 3); F('aHull', r.hu, 3); F('color', c, 3); F('aFace', f, 4); F('aFold', r.fold, 4); F('skinIndex', r.si, 4); F('skinWeight', r.sw, 4); g.setIndex(new THREE.BufferAttribute(r.ix, 1)); return g;
}
