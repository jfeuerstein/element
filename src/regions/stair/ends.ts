import { SHUT } from '../../data/lexicon';
import type { RegionHead } from '../../world/contract';
import type { End } from '../../world/ends';

/**
 * Where the Stair Country ends until the Hour Bell has rung again (src/world/ends.ts): the road, the gorge and its two rims, the four lower basins with a strip of land round them. From the delta's edge to the west of the road round the city and back to the delta's edge east of the gorge.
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

/** After that one goes on through the Fifth and the Sixth, and the line lies on the upper wall of the Sixth, a step behind its gates (play/side.ts says when: `Regions.reach`). The same line up to the left bank of the Fourth, and the same from the right bank of the Fifth on. */
const cut = ENDS.findIndex(q => q[0] === 447), join = ENDS.findIndex(q => q[0] === 798.3);
export const ENDS6: End[] = [...ENDS.slice(0, cut), [439.9, -1939.7, 40], [509.9, -2061] /* behind the terraces of the left bank */, [562.4, -2048], [569.6, -2048.4, 1], [656.4, -1998.6, 7] /* the left quay of the Seventh, as high as the wall: here the mist lies behind the cord */, [674.5, -1988.1, 1], [855.4, -1883.4], [886.6, -1865.4, 40] /* over the wall */, [889.2, -1842], [823.5, -1718.2], ...ENDS.slice(join)];
/** The gate to the Seventh stands open by day, but there they have not agreed on the price yet. */
const GATE7 = { wide: 4, label: 'Read the slip', text: ['A cord across the quay, and on it a slip of paper: "To the Seventh. Price by agreement." Under it stands a long column of figures. Each is crossed out, and each is a little lower than the one before.', 'From up there somebody calls a number. Down here somebody laughs.'] };
export const STOPS6: RegionHead['stops'] = [...STOPS!.filter(q => !q.text || q.at[1] > -1770 && q.at[0] < 460), { at: [669.4, -1989.4, 2.62, 132.8], ...GATE7 }];

/** Until the felt bridge is down: along the upper wall of the Seventh, so that the boats lie inside. */
const from7 = ENDS6.findIndex(q => q[0] === 509.9), to7 = ENDS6.findIndex(q => q[0] === 889.2);
export const ENDS7: End[] = [...ENDS6.slice(0, from7 + 1), [559.8, -2066, 40], [592.4, -2075.4], [649.3, -2074.8], [656.6, -2075.7, 1], [856.1, -1965.2], [880.5, -1951.6, 40], [880.7, -1927.1], [870.8, -1884.5], ...ENDS6.slice(to7)];
export const STOPS7: RegionHead['stops'] = STOPS6!.filter(q => q.label !== GATE7.label);

/** Once it is down one goes on through the Eighth and the Ninth, and the line lies on the upper wall of the Ninth. The gate there is shut: behind it lie the children's. */
export const ENDS9: End[] = [...ENDS6.slice(0, from7 + 1), [559.8, -2066, 40], [597.7, -2116.1], [626.9, -2170.8], [645.8, -2196.8], [666.6, -2237.8], [728.8, -2229.7], [732.6, -2223.4, 1], [765.4, -2208.8, 0], [783.7, -2200.6, 1], [893.3, -2151.8, 0], [911.6, -2143.7, 1], [940.8, -2130.7], [966.4, -2119.3, 40], [963.3, -2084.4], [940.6, -2039.8], [928.7, -2005.8], [900.5, -1952.8], [880.7, -1927.1], [870.8, -1884.5], ...ENDS6.slice(to7)];
export const STOPS9: RegionHead['stops'] = [...STOPS7!, { at: [782, -2201, 2.72, 156.8], wide: 8, label: 'Read the gate', text: ['On the gate, in chalk, in a child\'s hand: "Closed. We\'re practising."'] }];
/** When the gate of the Tenth may be knocked at: along the wall over the Tenth, so that the bowl at the top of its stair lies inside, and once one has been asked there along the wall over the Eleventh (play/side.ts). */
const at7 = ENDS7.findIndex(q => q[0] === 656.6), on7 = ENDS7.findIndex(q => q[0] === 880.5), left: End[] = [[693.2, -2142.3, 40], [703.6, -2151.6], [737.1, -2217.6], [746.4, -2215.3]], right: End[] = [[929.2, -2133.9], [931.4, -2114.1], [896.9, -2046.4], [894.4, -2030.8]];
export const ENDS10: End[] = [...ENDS7.slice(0, at7), ...left, [774.5, -2278.3, 1], [957.2, -2197, 40], ...right, ...ENDS7.slice(on7)];
export const ENDS11: End[] = [...ENDS7.slice(0, at7), ...left, [722.6, -2292.8], [756.8, -2386.8, 1], [1048.1, -2280.7, 40], [1012.6, -2183], ...right, ...ENDS7.slice(on7)];

/** Once one has come over the water of the Eleventh: round the Twelfth, over both its rims and behind her house. On the left rim lies the road to the pass, and across it a bar. */
export const ENDS12: End[] = [...ENDS6.slice(0, from7 + 1), [641.2, -2084.9, 40], [638.9, -2114.6], [660.5, -2155.2], [672.5, -2183.2], [699.7, -2236.6], [742.8, -2236.6], [713.1, -2281.3], [735.8, -2358.2], [740.1, -2391.3], [751, -2440, 1], [755.8, -2459.8, 40], [764.4, -2521.2], [1093.2, -2475], [1070.1, -2310.6], [1001.5, -2208.3], [986.8, -2179.6], [925.9, -2146.3], [925.1, -2115.1], [894.2, -2054.5], [890.9, -2030.4], [856.2, -1969.6], ...ENDS7.slice(on7 + 1)];
export const STOPS12: RegionHead['stops'] = [...STOPS7!, { at: [752.6, -2439.6, -1.71, 178], wide: 6, label: 'Read the bar', text: ['A pole lies across the road, and somebody has hung a goat bell on it. On the pole, in paint: "Pass shut. If you must, ring, and wait for somebody to say no."', 'The road goes on up without you. There is snow in the ruts.'] }];
