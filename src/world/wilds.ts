import type { Wild } from './contract';

/** What the countries grow, for `GroundData.wild` of their sheets. Here and not in their folders, because the ground is told before a region comes. The Stair Country, terraced land along a river that climbs from 57 to 216 m: willows at the water, poplars along the road and in the valley, persimmon and broad trees on the slopes, bamboo only down in the gorge, pines high up and on the dry hill of the kiln. Doors and pages that lie outside a site or a town still have to be named in `clear`. */
export const STAIR: Wild = {
  trees: [
    { kind: 'willow', much: 2.2, wet: [2, 17], high: [-9, 220], lone: 0.6 }, { kind: 'poplar', much: 0.5, wet: [9, 90], high: [-9, 205], size: 0.95, lone: 1.6 }, { kind: 'bamboo', much: 0.35, wet: [6, 55], high: [-9, 140], lone: 0 }, { kind: 'persimmon', much: 0.16, wet: [14, 999], high: [-9, 175], size: 0.9, lone: 1.5 },
    { kind: 'broad', much: 0.55, wet: [8, 999], high: [-9, 240] }, { kind: 'pine', much: 0.7, high: [150, 380] }, { kind: 'pine', much: 2.4, at: [-440, -1580, 420] },
  ],
  top: 340, thick: 0.88, rows: [{ road: 'stair.road', kind: 'poplar', every: 8, off: 6.4, size: 0.95, sides: 2, gap: 0.2 }, { road: 'stair.half', kind: 'persimmon', every: 10, off: 5.6, size: 0.95, sides: 1, gap: 0.3 }],
};
