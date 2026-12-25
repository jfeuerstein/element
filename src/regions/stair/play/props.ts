import type { Kit } from '../../../models/kit';
import type { Life, Place } from '../../../world/contract';
import type { Mover } from '../../../world/movers';
import { GATE, STANDS, type Spot } from './where';
/** What comes to the gate of the First only at night: a boat without a lamp, with five people in it who are nobody. In grey, and its people are part of it until there are better ones (order M1e). It lies far under the ground while it is not there. */
const DARK = 0x7d7266, WOOD = 0x9a8f80, AWAY = -420; let boat: Mover | null = null;
/** Sets it down, or takes it away. Nothing happens while the place is not there: whoever keeps the story says it again. */
export function lay(at: Spot | null) { if (!boat) return; if (at) boat.to(at[0], at[3], at[1], at[2]); else boat.to(GATE.peg[0], AWAY, GATE.peg[1]); }
/** What comes of a page of the First, days later: a row of chairs at the gate, and at the Third one chair or two. */
const seats: Record<string, Mover> = {}, chair = (k: Kit, x: number, who: number) => { k.g.box(0.5, 0.07, 0.5, 0x8a6a49, x, 0.45, 0); k.g.box(0.5, 0.55, 0.06, 0x8a6a49, x, 0.52, -0.22); for (const s of [-1, 1]) for (const z of [-1, 1]) k.g.box(0.06, 0.45, 0.06, 0x6f543a, x + s * 0.2, 0, z * 0.2); if (who) { k.g.push(0, 0.3, 0); sitter(k, x, 0, 0.88, who); k.g.pop(); k.g.box(0.4, 0.5, 0.14, who, x, 0.02, 0.33); } };
export function stand(id: 'row' | 'one' | 'two', on: boolean) { const m = seats[id], q = STANDS[id === 'row' ? 'row' : 'third']; if (m) m.to(q[0], on ? q[3] : AWAY, q[1], q[2]); }
function sitter(k: Kit, x: number, z: number, h: number, c: number) { k.g.lathe([[0.3 * h, 0], [0.26 * h, 0.35 * h], [0.24 * h, 0.75 * h], [0.1 * h, 0.95 * h]], 9, c, x, 0.2, z); k.g.lathe([[0, 0], [0.12, 0.05], [0.13, 0.16], [0, 0.27]], 8, 0xb98a62, x, 0.2 + 0.93 * h, z); }
const part = (kit: (id: string) => Kit, id: string, f: (k: Kit) => void) => { const k = kit(id); k.loose = true; k.at(0, 0, 0, 0); f(k); };
export const chairs: Place = {
  id: 'chairs', at: [STANDS.third[0], STANDS.third[1]], r: 20, near: 200, later: true,
  *build(kit): Generator<void, null> { part(kit, 'one', k => { chair(k, 0, 0); sitter(k, 1.1, 0.5, 1.1, 0x6b5260); }); part(kit, 'two', k => { chair(k, -0.45, 0x6b5260); chair(k, 0.45, 0x5a6352); }); return null; },
  *live(h): Generator<void, Life> { for (const id of ['one', 'two'] as const) { seats[id] = h.mover(id); stand(id, false); } return { close() { delete seats.one; delete seats.two; } }; },
};
export const nobody: Place = {
  id: 'nobody', at: [GATE.peg[0], GATE.peg[1]], r: 40, near: 300, later: true,
  *build(kit): Generator<void, null> { const n = kit('boat'); n.loose = true; n.at(0, 0, 0, 0); n.g.box(1.7, 0.16, 6, DARK, 0, -0.06, 0); for (const s of [-1, 1]) n.g.box(0.12, 0.55, 6, WOOD, s * 0.85, 0, 0); for (const s of [-1, 1]) n.g.box(1.7, 0.55, 0.12, WOOD, 0, 0, s * 3); sitter(n, 0.1, -2.1, 1, 0x56514a); sitter(n, -0.4, -1, 0.95, 0x4a4f52); sitter(n, 0.42, -0.7, 1, 0x5c5348); sitter(n, -0.1, 1.9, 1.02, 0x4b4a44); n.g.lathe([[0.4, 0], [0.36, 0.3], [0.2, 0.62], [0, 0.72]], 9, 0x8a7d68, 0.25, 0.1, 0.7); n.col(1.7, 0.5, 6, 0, -0.1, 0, { dyn: true, surf: 'wood' }); part(kit, 'row', k => [0x56514a, 0x6b5260, 0x5c5348, 0x4a4f52, 0x6d6040].forEach((c, i) => chair(k, i * 0.95 - 1.9, c))); return null; },
  *live(h): Generator<void, Life> { boat = h.mover('boat'); seats.row = h.mover('row'); lay(null); stand('row', false); return { close() { boat = null; delete seats.row; } }; },
};
