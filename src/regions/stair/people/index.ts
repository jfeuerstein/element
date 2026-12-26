// The people of the great city as packs: their heads, their clothes, what they carry (made by tools/blender/cast/stair). `open` hands them to the engine, `close` takes all of it away again; nothing of it is in the delta.
import { addBodies, dropBodies } from '../../../models/bodies';
import { addHeads, dropHeads } from '../../../models/heads';
import { BEARING } from '../../../models/bearing';
import { SAY, SIT, STANCE } from '../../../models/stance';
import type { Pack } from '../../../models/figure';
import { SAYS, SITS, STANCES, WALKS } from './cast';
export { CARRY, laden, PEOPLE, unladen } from './cast'; export { DYES, OUTFITS, wear } from './outfits';
const named = <T>(files: Record<string, T>) => Object.fromEntries(Object.entries(files).map(([k, v]) => [k.replace(/^.*\/|\.ts$/g, ''), v]));
const heads = named(import.meta.glob('./heads/*.ts', { eager: true, import: 'HEAD' }) as Record<string, Pack>), bodies = named(import.meta.glob('./bodies/*.ts', { eager: true, import: 'BODY' }) as Record<string, Pack>);
export function open() { addHeads(heads); addBodies(bodies as any); Object.assign(STANCE, STANCES); Object.assign(BEARING, WALKS); Object.assign(SAY, SAYS); Object.assign(SIT, SITS); }
export function close() { dropHeads(Object.keys(heads)); dropBodies(Object.keys(bodies)); for (const id in STANCES) delete STANCE[id]; for (const id in WALKS) delete BEARING[id]; for (const id in SAYS) delete SAY[id]; for (const id in SITS) delete SIT[id]; }
