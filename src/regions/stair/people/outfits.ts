// Outfits of the great city (made by tools/blender/cast/stair/outfits.py) and the cloth they are cut from. They are not in the list of src/data/outfits.ts: nobody in the delta is dressed from here.
import type { Look } from '../../../models/people';
import type { Outfit } from '../../../data/outfits';
/** One dyeing: the coat, the strong colour of its bands and lining, sash, trousers, apron, neck cloth, shoes. */
export interface Dye { coat: number; trim: number; sash: number; pants: number; over: number; shawl: number; boot: number; under?: number }
const base = { seed: 5, build: 'plain', coat: 0xd6a85f, trim: 0x7a3a34, under: 0xf0e4c8, pants: 0x5d5148, sash: 0x5a4632, edge: 'all' } as const;
/** `s_mill`: bakers and potters. 1 apron, 2 flour cloth over the shoulder, 3 sack. */
export const OUTFITS: Outfit[] = [
  { id: 's_mill', look: { ...base }, is: { length: 'knee', cut: 'robe', sleeve: 'tight', legs: 'loose', foot: 'slipper', neck: 'cross' }, ways: [{ on: [1] }, { on: [1, 2] }, { on: [2] }, { on: [3], bag: true }, { on: [1, 3], bag: true }, { on: [] }] },
];
export const DYES: Record<string, Dye[]> = {
  s_mill: [
    { coat: 0xd6a85f, trim: 0x7a3a34, sash: 0x5e4a36, pants: 0x5a5048, over: 0xeadfc6, shawl: 0x7a3a34, boot: 0x4a3a32 }, // crust
    { coat: 0xe2d6ba, trim: 0x9a4a30, sash: 0x8a6a42, pants: 0x6a5c4c, over: 0xb9925c, shawl: 0x9a4a30, boot: 0x54443a }, // cream
    { coat: 0xa98f92, trim: 0x4c5a3c, sash: 0x5c4650, pants: 0x4e4a50, over: 0xe0d4c0, shawl: 0x5e6b48, boot: 0x3e363a }, // grey rose
    { coat: 0xc9a596, trim: 0x3c5560, sash: 0x6a4a44, pants: 0x5a4c4a, over: 0x8d7c70, shawl: 0x3c5560, boot: 0x4a3c38 }, // biscuit, for the kiln
  ],
};
/** Somebody in one of the ways to wear an outfit, in one of its dyes. */
export function wear(l: Look, id: string, way = 0, dye = 0): Look {
  const o = OUTFITS.find(o => o.id === id)!, w = o.ways[way % o.ways.length], D = DYES[id], { over, shawl, ...c } = D[dye % D.length];
  return { ...l, ...o.is, under: 0xeee4cd, wrap: 0xa89c84, ...c, fore: 'bare', edge: 'all', scarf: 0, fur: 0, gear: 'none', dress: { id, on: w.on, over, shawl, layer: 0xeee4cd } };
}
