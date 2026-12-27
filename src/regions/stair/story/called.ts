import { backOf, BED, FRAMES, THICK } from '../places/plan';
import { PAGES } from './pages';

const NTH = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth'], PAGE: Record<number, string> = { 1: 'first', 4: 'fourth', 6: 'sixth', 9: 'ninth', 11: 'eleventh', 12: 'twelfth' };
/** What each basin is called when one comes into it. Six of them have a page, and then it is that. */
export const NAMES = FRAMES.map(({ b }) => PAGES.find(p => p.id === PAGE[b.n]) ?? { id: `stair.b${b.n}`, title: `${b.name === 'Haggle' ? 'The ' : ''}${b.name}, the ${NTH[b.n - 1]}`, blurb: '' });
/** The basin in which one stands, from the back of one bank to the back of the other; the wall between two belongs to each up to its middle. The left bank of the Eleventh runs in under the Twelfth: there the height decides, and in a room (deep under everything) nothing but the ground plan. Outside of them: null. */
export function called(x: number, z: number, y = -999) {
  let n = -1, near = THICK / 2 + 0.5; FRAMES.forEach((F, i) => { if (y > -100 && y < F.b.level - BED - 1) return; const [a, l] = F.into(x, z), d = Math.max(Math.abs(l) - F.b.len / 2, Math.abs(a) - F.b.wide / 2 - backOf(F.b.n, Math.sign(a) || 1)); if (d < near || (d < -1 && y > -100)) { near = d; n = i; } }); return n < 0 ? null : NAMES[n];
}
