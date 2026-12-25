import type { Kit } from '../../../models/kit';
import type { Life, Place } from '../../../world/contract';
import type { Mover } from '../../../world/movers';
import { GATE, type Spot } from './where';
/** What comes to the gate of the First only at night: a boat without a lamp, with five people in it who are nobody. In grey, and its people are part of it until there are better ones (order M1e). It lies far under the ground while it is not there. */
const DARK = 0x7d7266, WOOD = 0x9a8f80, AWAY = -420; let boat: Mover | null = null;
/** Sets it down, or takes it away. Nothing happens while the place is not there: whoever keeps the story says it again. */
export function lay(at: Spot | null) { if (!boat) return; if (at) boat.to(at[0], at[3], at[1], at[2]); else boat.to(GATE.peg[0], AWAY, GATE.peg[1]); }
function sitter(k: Kit, x: number, z: number, h: number, c: number) { k.g.lathe([[0.3 * h, 0], [0.26 * h, 0.35 * h], [0.24 * h, 0.75 * h], [0.1 * h, 0.95 * h]], 9, c, x, 0.2, z); k.g.lathe([[0, 0], [0.12, 0.05], [0.13, 0.16], [0, 0.27]], 8, 0xb98a62, x, 0.2 + 0.93 * h, z); }
export const nobody: Place = {
  id: 'nobody', at: [GATE.peg[0], GATE.peg[1]], r: 40, near: 300, later: true,
  *build(kit): Generator<void, null> { const n = kit('boat'); n.loose = true; n.at(0, 0, 0, 0); n.g.box(1.7, 0.16, 6, DARK, 0, -0.06, 0); for (const s of [-1, 1]) n.g.box(0.12, 0.55, 6, WOOD, s * 0.85, 0, 0); for (const s of [-1, 1]) n.g.box(1.7, 0.55, 0.12, WOOD, 0, 0, s * 3); sitter(n, 0.1, -2.1, 1, 0x56514a); sitter(n, -0.4, -1, 0.95, 0x4a4f52); sitter(n, 0.42, -0.7, 1, 0x5c5348); sitter(n, -0.1, 1.9, 1.02, 0x4b4a44); n.g.lathe([[0.4, 0], [0.36, 0.3], [0.2, 0.62], [0, 0.72]], 9, 0x8a7d68, 0.25, 0.1, 0.7); n.col(1.7, 0.5, 6, 0, -0.1, 0, { dyn: true, surf: 'wood' }); return null; },
  *live(h): Generator<void, Life> { boat = h.mover('boat'); lay(null); return { close() { boat = null; } }; },
};
