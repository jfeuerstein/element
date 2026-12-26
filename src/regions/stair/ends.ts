import { SHUT } from '../../data/lexicon';
import type { RegionHead } from '../../world/contract';
import type { End } from '../../world/ends';

/**
 * Where the Stair Country ends until the second chapter is there (src/world/ends.ts): the road, the gorge and its two rims, the four lower basins with a strip of land round them. From the delta's edge to the west of the road round the city and back to the delta's edge east of the gorge.
 * At the Fifth the line lies on its lower wall, a step behind the gates and round the chamber of the lock, whose far end one may walk along. There the mist is only for whoever comes through the air or leans on it: from the wall one sees the dyers' cloths, and so it says 1. Behind the gates it says 0: there the gate is the reason.
 * Whoever opens more of the city moves this line, and nothing else.
 */
export const ENDS: End[] = [
  [-654, -626, 40], [-25, -626], [-14, -810], [40, -990], [135, -1140], [196, -1206], [164, -1278], [205, -1345], [192, -1425], [252, -1600], [310, -1660], [334, -1752.6], [363, -1815], [396.9, -1876.3], // along the road, and behind the left bank
  [447, -1848.4, 1], [534.5, -1800], [535, -1800.9, 0], [549.5, -1792.8, 1], [549, -1791.9], [650.1, -1735.9], [662.5, -1758.2], [684, -1746.3], [672.1, -1724.8, 0], [686.3, -1717, 1], [685.8, -1716.1], [745.4, -1683.1], // on the wall of the Fifth
  [798.3, -1653.8, 40], [765, -1594], [716, -1500], [682, -1400], [684, -1290], [610, -1258], [480, -1236], [415, -1140], [310, -1000], [206, -870], [186, -770], [176, -626], [654, -626], // over the Race, the slip, and along the far rim of the gorge
];
const GATE5 = { wide: 15, label: 'Read the beam', text: ['Two leaves, as high as a floor, and a beam across them. Somebody has chalked on it: "Nobody goes up until the Hour Bell rings again. The Watch."', 'Behind it wet cloth slaps in the wind.'] };
/** The two gates of the Fifth, and the roads that go on: to Kilnback, at the west gate of Breadwater, whose leaves are shut (behind them lies a ditch: the ground there is not made yet; the board hangs on them), and the sledge way to the quarry. */
export const STOPS: RegionHead['stops'] = [{ at: [447.4, -1768.7, -2.08, 107.8], wide: 3, text: SHUT.text }, { at: [652, -1321, 1.61], wide: 6.4 }, { at: [541.9, -1795.5, 0, 114.8], ...GATE5 }, { at: [678.3, -1719.9, 0, 114.8], ...GATE5 }];
