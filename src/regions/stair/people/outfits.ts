// Outfits of the great city (made by tools/blender/cast/stair/outfits.py) and the cloth they are cut from. They are not in the list of src/data/outfits.ts: nobody in the delta is dressed from here.
import type { Look } from '../../../models/people';
import type { Outfit } from '../../../data/outfits';
import { STANCES } from './cast';
/** One dyeing: the coat, the strong colour of its bands and lining, sash, trousers, apron, neck cloth, shoes. */
export interface Dye { coat: number; trim: number; sash: number; pants: number; over: number; shawl: number; boot: number; under?: number }
const base = { seed: 5, build: 'plain', coat: 0xd6a85f, trim: 0x7a3a34, under: 0xf0e4c8, pants: 0x5d5148, sash: 0x5a4632, edge: 'all' } as const;
/** `s_mill`: bakers and potters. 1 apron, 2 flour cloth over the shoulder, 3 sack. */
export const OUTFITS: Outfit[] = [
  { id: 's_mill', look: { ...base }, is: { length: 'knee', cut: 'robe', sleeve: 'tight', legs: 'loose', foot: 'slipper', neck: 'cross' }, ways: [{ on: [1] }, { on: [1, 2] }, { on: [2] }, { on: [3], bag: true }, { on: [1, 3], bag: true }, { on: [] }] },  /** `s_rope`: whoever pulls. 1 the coil of rope, 2 the strap, 3 neck cloth. In the big rope of the gorge: a way without 1 and 2. */
  { id: 's_rope', look: { ...base }, is: { length: 'short', cut: 'robe', sleeve: 'short', legs: 'loose', foot: 'slipper', neck: 'cross' }, ways: [{ on: [1] }, { on: [1, 3] }, { on: [2] }, { on: [2, 3] }, { on: [] }, { on: [3] }] },
  /** `s_desk`: whoever writes. */
  { id: 's_desk', look: { ...base }, is: { length: 'long', cut: 'robe', sleeve: 'tight', legs: 'loose', foot: 'slipper', neck: 'cross' }, ways: [{ on: [] }] },
  /** `s_vat`: whoever stands at a vat. */
  { id: 's_vat', look: { ...base }, is: { length: 'long', cut: 'robe', sleeve: 'short', legs: 'loose', foot: 'slipper', neck: 'cross' }, ways: [{ on: [] }] },
  /** `s_oil`: whoever stands in the spray. 1 the hood, thrown back. */
  { id: 's_oil', look: { ...base }, is: { length: 'knee', cut: 'robe', sleeve: 'short', legs: 'loose', foot: 'boot', neck: 'cross' }, ways: [{ on: [1] }, { on: [] }] },
  /** `s_small`: children. */
  { id: 's_small', kid: true, look: { ...base }, is: { length: 'long', cut: 'robe', sleeve: 'tight', legs: 'loose', foot: 'slipper', neck: 'cross' }, ways: [{ on: [] }] },
];
export const DYES: Record<string, Dye[]> = {
  s_mill: [
    { coat: 0xd6a85f, trim: 0x7a3a34, sash: 0x5e4a36, pants: 0x5a5048, over: 0xeadfc6, shawl: 0x7a3a34, boot: 0x4a3a32 }, // crust
    { coat: 0xe2d6ba, trim: 0x9a4a30, sash: 0x8a6a42, pants: 0x6a5c4c, over: 0xb9925c, shawl: 0x9a4a30, boot: 0x54443a }, // cream
    { coat: 0xa98f92, trim: 0x4c5a3c, sash: 0x5c4650, pants: 0x4e4a50, over: 0xe0d4c0, shawl: 0x5e6b48, boot: 0x3e363a }, // grey rose
    { coat: 0xc9a596, trim: 0x3c5560, sash: 0x6a4a44, pants: 0x5a4c4a, over: 0x8d7c70, shawl: 0x3c5560, boot: 0x4a3c38 }, // biscuit, for the kiln
  ],
  s_rope: [
    { coat: 0x93806e, trim: 0x8a4a34, sash: 0x4e4438, pants: 0x5c5a48, over: 0x7a6a52, shawl: 0x6d7a4c, boot: 0x4a3c30 }, // rope brown
    { coat: 0x7f8462, trim: 0x5a4a34, sash: 0x4a4638, pants: 0x5e5448, over: 0x7a6a52, shawl: 0xb0683c, boot: 0x453a30 }, // moss
    { coat: 0xa4664c, trim: 0x4c5a56, sash: 0x4e4038, pants: 0x565048, over: 0x7a6a52, shawl: 0xc9b98e, boot: 0x46382e }, // brick
    { coat: 0xb8ab90, trim: 0x6b5a3a, sash: 0x5a4c3c, pants: 0x54564c, over: 0x7a6a52, shawl: 0x4f6a72, boot: 0x4a3c30 }, // raw felt
  ],
  s_desk: [{ coat: 0x6d5f7e, trim: 0xb08a4a, sash: 0x3c3648, pants: 0x4a4550, over: 0xcdbd98, shawl: 0x8a7f9a, boot: 0x35303a }],
  s_vat: [{ coat: 0x4f7a86, trim: 0xb5654a, sash: 0x3a4648, pants: 0x6a6456, over: 0x35424a, shawl: 0xb5654a, boot: 0x3f3a36 }],
  s_oil: [{ coat: 0x5f6e74, trim: 0xb98f3e, sash: 0x3e4448, pants: 0x50565a, over: 0x93b3ae, shawl: 0xb98f3e, boot: 0x37383a }],
  s_small: [{ coat: 0xc08a3e, trim: 0x3f6f78, sash: 0x6a4a34, pants: 0x5e5648, over: 0xa85a44, shawl: 0x3f6f78, boot: 0x4a3c30 }],
};
/** Somebody in one of the ways to wear an outfit, in one of its dyes. */
export function wear(l: Look, id: string, way = 0, dye = 0): Look {
  const o = OUTFITS.find(o => o.id === id)!, w = o.ways[way % o.ways.length], D = DYES[id], { over, shawl, ...c } = D[dye % D.length], n = (l.seed ?? 0) % 3, as = n < 2 && !l.as && !(`${l.id}` in STANCES) && l.gear !== 'cane' && (id !== 's_rope' || w.on.includes(1) || w.on.includes(2)) ? `trade.${id.slice(2)}${n ? '-' : ''}` : l.as; // two of three stand as their trade does, the third as they please
  return { ...l, ...o.is, as, under: 0xeee4cd, wrap: 0xa89c84, ...c, fore: 'bare', edge: 'all', scarf: 0, fur: 0, gear: 'none', dress: { id, on: w.on, over, shawl, layer: 0xeee4cd } };
}
