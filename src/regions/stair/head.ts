import { NORTH } from '../../data/lexicon';
import type { RegionHead } from '../../world/contract';
import { ENDS, STOPS } from './ends';
import { SHEETS } from './ground';

/** The Stair Country, as far as it has to be known before it is loaded. The road there opens with the first finished page of the delta (`later`); a page whose address says `?stair` does not ask for that. */
export const HEAD: RegionHead = { id: 'stair', name: 'The Stair Country', later: true, news: { eye: [84, 18, -598], look: [80, 0, -800], ...NORTH }, sheets: SHEETS, /* the upper six basins and the pass, seen from the Bench and from the road to it */ early: { '7,3/0,1': 960 }, ends: ENDS, stops: STOPS, gates: [{ at: [46, -584, Math.PI], wide: 5.6 }] };
