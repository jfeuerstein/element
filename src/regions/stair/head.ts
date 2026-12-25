import type { RegionHead } from '../../world/contract';
import { SHEETS } from './ground';

/** The Stair Country, as far as it has to be known before it is loaded. It is not in the owner's game yet: `only` keeps it out of a build unless that is made with STAIR=1, and out of a page unless its address says `?stair`. */
export const HEAD: RegionHead = { id: 'stair', name: 'The Stair Country', only: true, sheets: SHEETS, gates: [{ at: [46, -584, Math.PI], wide: 5.6 }] };
