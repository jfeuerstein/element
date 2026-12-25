import { Kit } from '../../models/kit';
import type { Place } from '../../world/contract';
import type { Physics } from '../../world/physics';
import { build, settle } from './places/breadwater';
import { TONE } from './places/city';
import { FRAMES, basin, type House } from './places/plan';
import { type Tile, Tiling } from './places/tiles';
import { Town } from './places/town';
import { Locks } from './places/water';

/** Breadwater and the near ends of the Third and the Fifth, as they stand in `places/` today, handed to the engine: its water, falls, smoke and fires go through the engine's own, gates and boats stand still. It is here until `places/` hands itself over; then this file goes. */
const MOVES = /^(gate|mill|barge|pontoon|tub|at anchor|the ) ?/, HERE = [3, 4, 5], of = (n: number, chamber?: boolean) => (chamber ? 'stair.c' : 'stair.b') + n;
type Data = { houses: House[]; of: number[]; tiles: Tile[]; set: [id: string, x: number, y: number, z: number, ry: number][]; pools: { of: string; x: number; z: number; ry: number; hw: number; hd: number; first?: boolean }[]; levels: [string, number][]; falls: { a: [number, number]; b: [number, number]; y: number; from: string; into: string; still: number; spout: boolean }[]; smoke: { x: number; y: number; z: number; big?: boolean }[]; fires: { x: number; y: number; z: number; s: number }[] };
export const fourth: Place = {
  id: 'b4', at: [577, -1698], r: 190, near: 900,
  *build(kit, plot): Generator<void, Data> {
    /* it writes the whole city; what belongs to other basins goes into a kit that nobody keeps */ const none = new Kit(plot.t, { add: (c: unknown) => c } as unknown as Physics, 'none');
    const P = build(n => { if (n.startsWith('city.')) return none; const k = kit(n); if (MOVES.test(n)) k.loose = true; return k; }), w = new Locks(); yield;
    const was = P.movers.map(m => m.k.cols.map(c => ({ ...c }))); settle(P, w, 0, 0); const set = P.movers.map((m): Data['set'][0] => [m.id, m.x, m.y, m.z, m.ry]); P.movers.forEach((m, i) => { m.k.cols = was[i]; }); yield;
    const mine = P.houses.map((_, i) => i).filter(i => HERE.includes(P.basinOf[i]));
    return { houses: mine.map(i => P.houses[i]), of: mine.map(i => P.basinOf[i]), tiles: [...P.tiles.values()], set, smoke: P.smoke, fires: P.fires, levels: [...HERE.map((n): [string, number] => [of(n), basin(n).level]), ...[4, 5].map((n): [string, number] => [of(n, true), w.chamber(n).y])],
      pools: P.pools.filter(p => HERE.includes(p.frame)).map(p => { const f = FRAMES[p.frame - 1], [x, z] = f.out((p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2); return { of: of(p.of, p.chamber), x, z, ry: f.ry, hw: (p.x1 - p.x0) / 2, hd: (p.z1 - p.z0) / 2, first: p.chamber }; }),
      falls: P.falls.filter(q => q.frame === 4).map(q => { const f = FRAMES[3]; return { a: f.out(q.x0, q.z), b: f.out(q.x1, q.z), y: q.y, from: of(q.from), into: of(q.into), still: basin(q.into).level, spout: q.kind === 'spout' }; }) };
  },
  *live(here) {
    const D = here.data as Data; for (const [n, y] of D.levels) here.level(n, y); yield; for (const p of D.pools) here.pool(p); for (const q of D.falls) here.weir(q); for (const s of D.smoke) here.smoke(s.x, s.y, s.z, s.big); for (const f of D.fires) if (f.y > 0) here.fire(f.x, f.y, f.z, f.s); yield;
    for (const [id, x, y, z, ry] of D.set) if (id !== 'the rope' && id !== 'the load') { here.mover(id).to(x, y, z, ry); yield; }
    const town = new Town(D.houses, here.mid, i => TONE[D.of[i]].wash); yield; const walls = new Tiling(new Map(D.tiles.map((t, i) => [String(i), t])), here.mid); yield; here.show(town.group); here.show(walls.group);
    return { look(eye, sun) { town.look(eye, sun); walls.look(eye, sun); } };
  },
};
