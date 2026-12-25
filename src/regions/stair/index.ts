import type { Region } from '../../world/contract';
import { bare } from './bare';

/** The Stair Country, put together: each part comes from the folder of whoever builds it. What is not there yet is grey (`bare.ts`). */
const region: Region = { id: 'stair', places: [bare], people: [], pages: [], talk: {}, proofs: [], fires: {}, keys: null, air: null };
export default region;
