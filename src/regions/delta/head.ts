import type { GroundData, RegionHead } from '../../world/contract';
import { X } from '../../data/lexicon';
import { LAKES, RIVERS, ROADS, SITES } from '../../world/layout';

/** The ground of the delta as data. Its heights come from terrain.ts; the rest is what its neighbours have to know. */
export const GROUND: GroundData = { seed: 0, base: 'delta', sites: SITES, rivers: RIVERS, roads: ROADS, lakes: LAKES, stamps: [] };
export const HEAD: RegionHead = { id: 'delta', name: X.sub, sheets: [{ id: '6,5', region: 'delta', ground: GROUND }] };
