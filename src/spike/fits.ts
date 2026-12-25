import { HERDS, NPCS } from '../data/cast';
import { PAGES } from '../data/landmarks';
import { TALK } from '../data/story';
import type { Save } from '../game/state';
import type { Ground, GroundData, Lift, Region, Save4, Sheet, Solid, Spawn } from '../world/contract';
import { LAKES, RIVERS, ROADS, SITES } from '../world/layout';
import type { Col } from '../world/physics';
import type { Terrain } from '../world/terrain';

/** Does what the delta is made of today fit the contract without being changed? The typechecker answers, and `tests/contract.test.mjs` counts. Nothing here is used by the game. */
export const deltaGround: GroundData = { seed: 0, base: 'delta', sites: SITES, rivers: RIVERS, roads: ROADS, lakes: LAKES, stamps: [] };
export const deltaSheet: Sheet = { id: '6,5', region: 'delta', ground: deltaGround };
export const deltaPeople: Spawn[] = [...NPCS.filter(w => w.at).map((who): Spawn => ({ id: who.id, kind: 'person', sheet: '6,5', at: who.at!, who, when: who.when })), ...HERDS.map(([herd, x, z, n, spread], i): Spawn => ({ id: `${herd}${i}`, kind: 'beast', sheet: '6,5', at: [x, z], herd, n, spread }))];
export const deltaRegion: Region = { id: 'delta', sheets: [deltaSheet], build() {}, people: deltaPeople, pages: PAGES, talk: TALK, proofs: [], fires: {}, keys: null, air: null };
/** `Terrain` as the contract asks for the ground. Only the last three have to be written. */
export const asGround = (t: Terrain): Ground => ({ height: (x, z) => t.height(x, z), normal: (x, z, e) => t.normal(x, z, e), fresh: (x, z) => t.fresh(x, z), clear: (...a) => t.clear(...a), tint: (what, x, z) => t.sample(t[what], x, z), ready: () => true, drop() {} });
/** Today's obstacles, less the one function that cannot cross. */
export const asSolid = ({ over: _, ...c }: Col): Solid => c;
/** The first half of what version 4 has to do with a save of version 3: nothing that was in it is lost. Which squares of the map were seen was never read, so it starts anew. */
export const lift: Lift = s => { if (s.v !== 3) return null; const { seen: _, v: __, ...o } = s as Save; const n: Save4 = { ...o, v: 4, region: 'delta', sheet: '6,5', seen: {}, things: {}, proofs: [], grow: { breath: 0, moves: [], wear: { head: '', body: '', feet: '' }, bag: {} } }; return n; };
