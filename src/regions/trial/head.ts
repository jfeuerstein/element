import type { RegionHead } from '../../world/contract';

/**
 * A made-up region beside the delta, to try the door with: a hill, a road that goes on from the delta's, three houses, two people, one page. It is there while one develops (`?trial`) and in the tests, and never in what the owner gets.
 * River and road run where docs/world/stair-country.md puts them, so nothing of it has to move when the real region comes.
 */
export const HEAD: RegionHead = { id: 'trial', name: 'Trial', only: true, gates: [{ at: [46, -584, Math.PI], wide: 5.6 }], sheets: [{ id: '6,4', region: 'trial', ground: { seed: 11, base: 'hills', lakes: [], stamps: [],
  sites: [{ id: 'trial.green', x: 16, z: -884, r: 26, h: 70, f: 26 }, { id: 'trial.lock', x: -38, z: -764, r: 40, h: 66, f: 26 }, { id: 'trial.hill', x: -70, z: -960, r: 7, h: 96, f: 80 }],
  rivers: [{ id: 'long', depth: 1.4, bank: 30, pts: [[92, -640, 57.66, 6.6], [97, -670, 57.9, 7.5], [100, -770, 59, 9], [120, -900, 61, 8], [240, -1050, 66, 8], [350, -1200, 71, 10], [424, -1360, 74, 16], [500, -1500, 84, 12], [560, -1700, 100, 9], [540, -1930, 118, 9]] }],
  roads: [{ id: 'north', w: 2.6, grade: 7, pts: [[52, -640, 63], [62, -700, 66], [68, -800, 68], [110, -960, 71], [180, -1090, 76], [225, -1200, 80], [226, -1330, 83], [250, -1450, 89], [320, -1600, 100], [392, -1700, 109], [410, -1800, 118], [400, -1930, 127]] }, { id: 'trial.lane', w: 1.6, grade: 5, pts: [[80, -846, 69], [52, -868, 69.6], [30, -878, 70]] }] } }] };
