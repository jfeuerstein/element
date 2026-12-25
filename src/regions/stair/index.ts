import type { Region } from '../../world/contract';
import { PACKS, STAIR_ROOFS } from './parts';
import { close, open } from './people';
import { PLACES } from './places';

/** The Stair Country, put together: each part comes from the folder of whoever builds it. `bare.ts` still knows the way on foot through it, for the tools. */
const region: Region = { id: 'stair', places: PLACES, packs: PACKS, roofs: STAIR_ROOFS, people: [], pages: [], talk: {}, proofs: [], fires: {}, keys: null, air: null, open, close };
export default region;
