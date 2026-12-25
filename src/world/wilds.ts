import type { Wild } from './contract';

/** What the countries grow, for `GroundData.wild` of their sheets. Here and not in their folders, because the ground is told before a region comes. The Stair Country, terraced land along a river: willows at the water, poplars along the roads and in the valley, persimmon and broad trees on the terraces, pines only high up. Doors and pages that lie outside a site still have to be named in `clear`. */
export const STAIR: Wild = {
  trees: [
    { kind: 'willow', much: 2.2, wet: [2, 17], high: [-9, 150], lone: 0.6 }, { kind: 'poplar', much: 0.5, wet: [9, 90], high: [-9, 170], size: 0.95, lone: 1.6 }, { kind: 'bamboo', much: 0.35, wet: [6, 55], high: [-9, 140], lone: 0 }, { kind: 'persimmon', much: 0.16, wet: [14, 999], high: [-9, 150], size: 0.9, lone: 1.5 },
    { kind: 'broad', much: 0.55, wet: [8, 999], high: [-9, 190] }, { kind: 'pine', much: 0.7, high: [130, 330] },
  ],
  top: 310, thick: 0.88, bloom: 1, rows: [{ kind: 'poplar', every: 8, off: 6.4, size: 0.95, sides: 2, gap: 0 }],
};
