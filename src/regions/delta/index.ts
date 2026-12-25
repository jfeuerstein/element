import { CAME, CREW, CROWD, HERDS, NPCS } from '../../data/cast';
import { LM, PAGES } from '../../data/landmarks';
import { TALK } from '../../data/story';
import { buildPlaces, FIRES } from '../../models/places';
import type { At, Region, Spawn } from '../../world/contract';

const SHEET = '6,5';
/** Everybody and every beast of the delta, in the order in which they have always been set down: who comes later is moved aside by who stands there already, so the order is part of the place. */
export const PEOPLE: Spawn[] = [...NPCS, ...CREW, ...CROWD, ...CAME].map((who): Spawn => ({ id: who.id, kind: 'person', sheet: SHEET, at: who.at!, who, when: who.when })), BEASTS: Spawn[] = HERDS.map(([herd, x, z, n, spread], i): Spawn => ({ id: `${herd}${i}`, kind: 'beast', sheet: SHEET, at: [x, z], herd, n, spread }));
/**
 * The delta, given the way every other region is given. It is part of the game's own script and never leaves: whoever opens the game stands in it, so a script of its own would save nothing at the start (docs/ENGINE.md, "The delta as a region").
 * Its people, pages and talk stay in `src/data`, where they are written; this only hands them over.
 */
export const DELTA: Region = {
  id: 'delta', people: [...PEOPLE, ...BEASTS], pages: PAGES, landmarks: LM, talk: TALK, proofs: [], fires: Object.fromEntries(FIRES.map(([x, z], i) => ['fire' + i, [x, z] as At])), keys: null, air: null,
  places: [{ id: 'delta', at: [0, 0], r: 905, build: (k, { t, ph }) => { buildPlaces(t, ph, k); } }],
};
