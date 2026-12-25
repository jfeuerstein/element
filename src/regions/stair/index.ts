import type { Region } from '../../world/contract';
import { bare } from './bare';
import { fourth } from './fourth';
import { PACKS, STAIR_ROOFS } from './parts';

/** The Stair Country, put together: each part comes from the folder of whoever builds it. What is not there yet is grey (`bare.ts`). */
const region: Region = { id: 'stair', places: [fourth, bare], packs: PACKS, roofs: STAIR_ROOFS, people: [], pages: [], talk: {}, proofs: [], fires: {}, keys: null, air: null };
export default region;
