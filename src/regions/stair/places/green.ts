// The numbers of the Eleventh, in its own frame: the stair that ends in the water, the landing under the Lip, the one garden that stands still, and the eight that do not. Whoever plays them says where each of them is; nothing is laid out here.
import { FRAMES, QUAY } from './plan';
const F = FRAMES[10];
/** The water, the wall one comes from (its edge at z `l`), and half the width. */
export const GR = { water: F.b.level, quay: F.b.level + QUAY, l: F.b.len / 2, w: F.b.wide / 2 } as const;
/** The lower stair: its middle, how wide, how many steps; the last ones lie under water. */
export const DOWN11 = { x: -64.5, wide: 3.4, n: 9, run: 0.44, rise: 0.29 } as const;
/** Planks over the steps that lie under water, as high as a garden. */
export const JETTY = { z0: 46.08, z1: 47.74, y: GR.water + 0.42 } as const;
/** The bench at its head, on the wall: one looks out over the water. */
export const SEAT11 = { x: -68.9, z: 51.7 } as const;
/** The landing under the Lip, in the frame of the Twelfth: from the edge of the weir down to where a garden touches. `y` its floor. */
export const LAND = { x0: -10, x1: 3.6, z0: 78, z1: 83.4, y: GR.water + 0.5, steps: [-6.6, 0.2] } as const;
/** The Old Bed, the only one that stays where it is. */
export const OLDBED = { x: -60.1, z: 10.2, w: 15, d: 10.5, y: GR.water + 0.95 } as const;
/** A garden: x along it, z across, 0 the water. `y` is what one walks on, `under` how deep it lies in, `cut` what is missing at each corner. All eight have the same edge, so that any two lie well together. */
export const BED = { w: 10, d: 7, y: 0.42, under: 0.16, cut: 1.3, edge: 0.95 } as const;
export const GARDENS = ['beans', 'cabbages', 'hens', 'the Seasick Pear', 'pumpkins', 'onions and bees', 'sunflowers', 'a chair'] as const;
/** The kit of garden `i`, 0 to 7. */
export const gardenId = (i: number) => 'garden ' + (i + 1);
/** Its edge as eight corners, clockwise from above, `o` metres further in. */
export const outline = (o = 0): [x: number, z: number][] => { const w = BED.w / 2 - o, d = BED.d / 2 - o, c = BED.cut - o * 0.41; return [[-w, -d + c], [-w + c, -d], [w - c, -d], [w, -d + c], [w, d - c], [w - c, d], [-w + c, d], [-w, d - c]]; };
