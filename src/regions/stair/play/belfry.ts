import type { Kit } from '../../../models/kit';
import type { Here, Life, Place } from '../../../world/contract';
import type { Mover } from '../../../world/movers';
import type { SixthLife } from '../places';
import { BELL, FRAMES, QUAY, SIX } from '../places/plan';
import { inside } from '../places/well';
import { levelOf } from '../places/wet';
import { boats, Shutters } from './downriver';
import { DECK, END, GAP, HEAD, HIGH, HOLE, LIP, PIN, WHEEL } from './bellway';
/** What one carries water with in the tower of the Sixth: wheel, rope, bucket, the lid over the hole, the wooden channel and the water in it. The tower, the bell and the lantern in it are the city's own (places/sixth.ts); all that the play knows of any of it is `tower`. */
export const F6 = FRAMES[5], BASE = F6.b.level + QUAY + HIGH;
/** From the numbers of bellway.ts to true metres, and back. */
export const out = (x: number, y: number, z: number): [number, number, number] => { const [X, Z] = F6.out(x + BELL.x, z + BELL.z); return [X, y + BASE, Z]; };
const WOOD = 0xb98a56, OILED = 0x5e4a3a, MILK = 0xf1f3ee, ROPE = 0xb39a6c, PLANK = [0x9a7a54, 0x86694a, 0xa58560];
const NAMES = ['wheel', 'lid', 'pail', 'lip', 'gutter', 'inside'] as const; type Part = (typeof NAMES)[number];
const parts: Partial<Record<Part, Mover>> = {}; let here: Here | null = null, shutters: Shutters | null = null;
const put = (id: Part, x: number, y: number, z: number, rz = 0, rx = 0) => { const m = parts[id]; if (m) { const [X, Y, Z] = out(x, y, z); m.to(X, Y, Z, F6.ry, rx, rz); } }, away = (id: Part) => put(id, 0, -500, 0), run = () => (here?.other('b6')?.life as SixthLife | undefined)?.run;
/** Everything about it that moves. */
export const tower = {
  get here() { return !!here && !!run(); }, /** the place itself, and the shutters over there on the other bank: for whoever sees what a stroke does (downriver.ts) */ get place() { return here ?? undefined; }, get shutters() { return shutters; }, /** somebody is at work there */ busy: false, turned: 0, runs: false,
  /** where the water stands in the well, counted from the landing: as high as in the basin */ get well() { return (here ? here.level(levelOf(6)) : SIX.water) - BASE; },
  /** how far the bell leans out to the river (radians), and how much is in its lip (0 to 1) */ bell(lean: number, dish: number) { const r = run(); if (r) r.lean = lean / SIX.bell.lean; const y = LIP.y - PIN + 0.02 + 0.3 * dish, c = Math.cos(-lean), s = Math.sin(-lean); if (dish > 0.02) put('lip', LIP.x * c - y * s, PIN + LIP.x * s + y * c, 0, -lean); else away('lip'); },
  wheel(turn: number) { this.turned = turn; put('wheel', WHEEL.x, WHEEL.y, WHEEL.z, turn); }, gutter(on: boolean) { this.runs = on; if (on) put('gutter', 0, 0, 0); else away('gutter'); }, /** what the lantern says: 45 a quarter to, 60 the hour, more is late. Null: it goes by the clock */ lamp(clock: number | null) { const r = run(); if (r) r.full = clock === null ? null : clock / 60; },
  /** what stands between the bell and the stair: out of the way while one looks from there */ clear(on: boolean) { if (on) away('inside'); else put('inside', 0, 0, 0); },
  /** Lid up, bucket off its nail: `work(true)`. And back again, everything as it is while nobody is there. */ work(on: boolean) { this.busy = on; this.clear(false); put('lid', HOLE.x, on ? 0.09 : 0.02, -GAP, 0, on ? -3.1 : 0); if (on) { away('pail'); return; } put('pail', HOLE.x, WHEEL.y, 0); this.wheel(0.3); this.gutter(false); this.bell(0, 0); this.lamp(null); },
};
const loose = (kit: (id: string) => Kit, id: Part, f: (k: Kit) => void) => { const k = kit(id); k.loose = true; k.at(0, 0, 0, 0); k.asOne(() => f(k)); };
export const belfry: Place = {
  id: 'belfry', at: F6.out(BELL.x, BELL.z), r: 60, near: 330 /* as far as the hall on the other quay */, later: true,
  *build(kit): Generator<void, null> {
    const k = kit('belfry'), g = k.g, [X, , Z] = out(0, 0, 0); k.at(X, Z, F6.ry, BASE); k.asOne(() => { // the channel, and two low steps before its head
      const a = Math.atan2(HEAD.x - END.x, HEAD.z - END.z), c = Math.cos(a) * 0.33, s = -Math.sin(a) * 0.33; for (const e of [-1, 1]) g.beam([HEAD.x + e * c, HEAD.y + 0.14, HEAD.z + e * s], [END.x + e * c, END.y + 0.14, END.z + e * s], 0.07, WOOD, 0.4); g.beam([HEAD.x, HEAD.y - 0.04, HEAD.z], [END.x, END.y - 0.04, END.z], 0.66, 0xa57a4a, 0.07); g.box(0.66, 0.42, 0.07, WOOD, HEAD.x + Math.sin(a) * 0.03, HEAD.y - 0.06, HEAD.z + 0.03);
      g.box(0.9, 0.25, 1.1, PLANK[0], 6.9, DECK, 7.2); g.box(0.5, 0.25, 0.85, PLANK[2], 6.7, DECK + 0.25, 7.08); for (const [x, z] of [[HOLE.x - GAP - 0.06, 0], [HOLE.x + GAP + 0.06, 0]]) g.box(0.1, 0.07, 2 * GAP + 0.2, OILED, x, 0, z); }); yield;
    // what moves
    loose(kit, 'wheel', q => { for (let i = 0; i < 16; i++) { const u = (i / 16) * Math.PI * 2; q.g.push(Math.cos(u) * 0.3, Math.sin(u) * 0.3, 0, 0, 0, u); q.g.box(0.08, 0.125, 0.1, OILED, 0, -0.06, 0); q.g.pop(); } for (let i = 0; i < 4; i++) { q.g.push(0, 0, 0, 0, 0, (i * Math.PI) / 4); q.g.box(0.05, 0.56, 0.05, WOOD, 0, -0.28, 0); q.g.pop(); } });
    loose(kit, 'lid', q => { for (let i = 0; i < 5; i++) q.g.box(2 * GAP, 0.05, 0.22, PLANK[i % 3], 0, 0, 0.13 + i * 0.235); for (const x of [-0.42, 0.42]) q.g.box(0.1, 0.05, 1.1, OILED, x, 0.05, 0.6); });
    loose(kit, 'pail', q => { q.g.beam([0.22, 0, 0], [0.22, -1.95, 0], 0.045, ROPE); q.g.beam([-0.28, 0, 0], [-0.28, -2.2, 0], 0.045, ROPE); q.g.lathe([[0.158, -2.7], [0.2, -2.34], [0.182, -2.34], [0.142, -2.67], [0, -2.67]], 12, [0x7a6a55, 0x8a7a62, 0x5f5344, 0x5f5344], 0.22); q.g.tube([[0.03, -2.36, 0], [0.09, -2.1, 0], [0.22, -1.98, 0], [0.35, -2.1, 0], [0.41, -2.36, 0]], 0.012, 0.012, 5, 0x4c4a4a); });
    loose(kit, 'inside', inside); loose(kit, 'lip', q => q.g.box(1.36, 0.02, 1.84, MILK)); loose(kit, 'gutter', q => { q.g.beam([HEAD.x, HEAD.y + 0.06, HEAD.z - 0.1], [END.x, END.y + 0.06, END.z], 0.56, MILK, 0.06); q.g.beam([END.x, END.y + 0.05, END.z - 0.05], [END.x - 0.05, LIP.y - 0.2, END.z - 0.4], 0.34, MILK, 0.1); });
    yield; boats(kit); return null;
  },
  *live(h): Generator<void, Life> { here = h; const [x, , z] = out(0, 0, 0); h.pool({ of: levelOf(6), x, z, ry: F6.ry, hw: SIX.well, hd: SIX.well }); for (const id of NAMES) parts[id] = h.mover(id); tower.work(false); for (let i = 0; i < 4; i++) h.mover('waits ' + i).to(x, -500, z, 0); shutters = new Shutters(); h.show(shutters.mesh); return { close() { here = shutters = null; for (const id in parts) delete parts[id as Part]; } }; },
};
