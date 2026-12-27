import type { Who } from '../../../data/cast';
import { dressAs } from '../../../data/outfits';
import type { Look } from '../../../models/people';
import type { Spawn } from '../../../world/contract';
import { PEOPLE } from '../people/cast';
import { CAST, STRANGERS } from '../story';
import { STAND, type Spot } from './where';
/** Everybody who can be spoken to in the first chapter, or has to be seen in it. Only Sela has her own body so far. The others stand in for themselves: an outfit of the delta with the right age, height and colour, until their own come (order M1e). Whoever makes one puts it into people/cast.ts, and it is taken from there. */
const base = { build: 'plain', skin: 0xc68b61, hair: 0x4a3a30, eye: 0x5a4a3a, under: 0xeee4cd, trim: 0x6e5138, pants: 0x5a5048, sash: 0x5a4632, boot: 0x453730 } as const;
const LOOKS = (): Record<string, Look> => ({
  anka: dressAs({ ...base, build: 'barrel', scale: 1.07, fem: 1, face: 4, skin: 0xc88062, hair: 0x9a9288, hairStyle: 'crop', eye: 0x5f6a70, coat: 0x93806e, brow: 1.2 }, 'o_tunic', 0),
  veck: dressAs({ ...base, build: 'small', scale: 0.98, face: 1, age: 'elder', skin: 0x935f3e, hair: 0xf1ede3, hairStyle: 'crop', coat: 0x3c4f86 }, 'o_tunic', 1),
  kip: dressAs({ ...base, build: 'small', scale: 0.93, fem: 1, face: 1, age: 'child', skin: 0xb98a5a, hair: 0x3a2a22, hairStyle: 'braid', coat: 0x93b3ae, trim: 0xb9925c }, 'o_child', 0),
  ilo: dressAs({ ...base, build: 'slight', scale: 1.03, face: 2, skin: 0xe2b490, hair: 0xc7a469, hairStyle: 'crop', freckles: true, coat: 0xa9b24a, pants: 0x5d3b52 }, 'o_tunic', 4),
  teel: dressAs({ ...base, build: 'round', scale: 1.05, face: 4, age: 'adult', skin: 0xb87c50, hair: 0x57504a, hairStyle: 'crop', beard: 'moustache', coat: 0x4c4a44, trim: 0xb9925c, gear: 'tube' }, 'o_robe', 0),
  suri: dressAs({ ...base, build: 'barrel', scale: 0.93, stout: 1.1, fem: 1, face: 3, skin: 0x9a6544, hair: 0x2a1c1a, hairStyle: 'bun', coat: 0x7a4a3c }, 'o_smock', 0),
  harrit: dressAs({ ...base, build: 'reed', scale: 1.08, face: 2, skin: 0xd39c70, hair: 0x5a3a28, hairStyle: 'crop', hat: 'band', hatCol: 0x3f4a50, coat: 0x56616a }, 'o_apron', 0),
  gant: dressAs({ ...base, build: 'reed', scale: 1.02, face: 3, age: 'elder', skin: 0xc49070, hair: 0xb9b2a6, hairStyle: 'crop', coat: 0x5d6b70 }, 'o_tunic', 2),
  miryel: PEOPLE.find(p => p.id === 'stair.miryel')!.look as Look,
  imrae: dressAs({ ...base, build: 'reed', scale: 1.09, face: 2, age: 'elder', skin: 0xd6a57c, hair: 0xe6e0d4, hairStyle: 'crop', coat: 0x3e4a55, trim: 0xb9925c }, 'o_robe', 1),
});
const PITCH: Record<string, number> = { anka: 0.85, veck: 1.05, kip: 1.5, ilo: 1.1, teel: 0.7, suri: 1.1, harrit: 0.75, gant: 0.8, imrae: 0.72, eda: 0.8 };
PITCH.miryel = 0.9;
/** The names under which the game knows them: people of the city carry its name, strangers keep theirs. */
export const idOf = (id: string) => (STRANGERS.some(s => s.id === id) ? id : 'stair.' + id);
let made: Spawn[] | null = null;
/** They are dressed when the region comes into the page. In the worker, where the script runs as well, there are no clothes. */
export function spawns(): Spawn[] {
  if (made) return made; const looks = LOOKS(), sheet = ([x, z]: Spot) => `${6 + Math.round(x / 1280)},${5 + Math.round(z / 1280)}`, at = STAND as Record<string, Spot>;
  return (made = ['sela', 'eda', ...Object.keys(looks)].map(id => { const q = [...CAST, ...STRANGERS].find(p => p.id === id), spot = at[id] ?? STAND.step, mine = PEOPLE.find(p => p.id === 'stair.' + id), n = [...id].reduce((a, q) => (a * 31 + q.charCodeAt(0)) % 997, 7), who: Who = { id: idOf(id), name: q?.name ?? '', role: q?.role ?? '', at: [spot[0], spot[1], spot[2], spot[3]], look: mine?.look ?? { ...looks[id], id: idOf(id), seed: n }, pose: 'idle', pitch: mine?.pitch ?? PITCH[id] ?? 1 };
    return { id: who.id, kind: 'person' as const, sheet: sheet(spot), at: [spot[0], spot[1], spot[2], spot[3]] as [number, number, number, number], who }; }));
}
