/** The one rule of the ice, the same as in tools/world/floe.mjs. tests/bend.test.mjs holds the two against each other. */
const DIP: [number, number][] = [[0, 1], [3.5, 1.05], [5, 1.8], [5.8, 3], [6.6, 2.6], [8, 0.95], [9.6, 0.6], [13, 0.5], [30, 0.45]];
/** How much deeper the ice bends under something moving at v m/s than under the same thing at rest. */
export const dip = (v: number) => { for (let i = 1; i < DIP.length; i++) if (v <= DIP[i][0]) { const [a, p] = DIP[i - 1], [b, q] = DIP[i]; return p + (q - p) * (v - a) / (b - a); } return 0.45; };
/** Load over what the ice bears for certain. */
export const strain = (v: number, cm: number, kg = 80) => kg * dip(v) / (3.5 * cm * cm);
export type Word = 'quiet' | 'sings' | 'stars' | 'opens';
export const says = (s: number): Word => s < 1 ? 'quiet' : s < 2 ? 'sings' : s < 3.4 ? 'stars' : 'opens';
export const pitch = (cm: number) => 3200 / cm;
/** How long it holds: starred, and when it is about to open. */
export const HOLD = { stars: 0.8, opens: 0.35 };
/** Slowest wave that ice can carry, in m/s. A load that keeps up with it stays in the hollow it makes. */
export const SLOWEST = 5.8;
