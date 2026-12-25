// Breadwater as something one can play, without a picture: the ground of the stage, the place, the water, the real player. The page (stage.ts) and the tests in node (walk.mjs, turns.mjs) both run this.
import { Player, type FX } from '../../src/game/player';
import { Kit } from '../../src/models/kit';
import { loadStair } from '../../src/regions/stair/parts';
import { build, settle, waterAt, type Peg, type Place } from '../../src/regions/stair/places/breadwater';
import { F4 } from '../../src/regions/stair/places/plan';
import { Locks, type Way } from '../../src/regions/stair/places/water';
import type { Mover } from '../../src/regions/stair/places/movers';
import { Physics } from '../../src/world/physics';
import { segDist } from '../../src/core/math';
import { Land, RACE } from './land';
const no = () => {}; export const SILENT = new Proxy({}, { get: () => no }) as unknown as FX;
/** The player keeps himself inside the delta (`HALF` in player.ts, `integrate`): 577, -1698 lies outside it. The same step without that fence, until the engine has taken it down. */
export function unfenced(p: Player) { (p as any).integrate = function (this: any, dt: number, step: number) { const p = this.p, v = this.v, n = Math.max(1, Math.ceil((Math.hypot(v.x, v.z) * dt) / 0.3)); let hit: any = null; for (let i = 0; i < n; i++) { p.x += (v.x * dt) / n; p.z += (v.z * dt) / n; const h = this.ph.resolve(p, this.mode === 'mount' ? 0.6 : 0.34, 1.6, step); if (h) { hit = h; const d = v.x * h.nx + v.z * h.nz; if (d < 0) { v.x -= d * h.nx; v.z -= d * h.nz; } } } p.y += v.y * dt; return hit; }; return p; }
export class Play {
  land: Land; ph: Physics; place: Place; locks = new Locks((n, what) => this.busy(n, what)); pl: Player; t = 0; private rides = new Map<unknown, unknown>();
  constructor(fx: ((ph: Physics) => FX) | null = null, paint = false) {
    this.land = new Land(paint); this.ph = new Physics(this.land as any); this.ph.owner = 'stair'; this.place = build(n => new Kit(this.land as any, this.ph, n)); this.land.level = (x, z) => this.level(x, z);
    this.pl = unfenced(new Player(this.ph, fx?.(this.ph) ?? SILENT, { level: (x, z) => this.level(x, z), updraft: () => 0, wind: () => [0, 0, 0] })); this.pl.noGlide = false; this.settle(0);
  }
  static async open(fx: ((ph: Physics) => FX) | null = null, paint = false) { await loadStair(); return new Play(fx, paint); }
  level(x: number, z: number) { const y = waterAt(this.place, this.locks, x, z); if (y > -90) return y; for (let i = 1; i < RACE.length; i++) { const a = RACE[i - 1], b = RACE[i], [d, t] = segDist(x, z, a[0], a[1], b[0], b[1]); if (d < 3) return a[2] + (b[2] - a[2]) * t; } return -99; }
  /** Somebody stands where a gate is about to close: it waits. */
  private under(m: Mover) { const g = this.pl?.mode === 'ground' ? this.pl.ground : null; return !!g?.dyn && m.cols.some(c => g.x === c.x && g.z === c.z && g.y1 === c.y1); }
  private busy(n: number, what: Way) { if (what === 'basin') return false; if (what[1] === 'n') return this.place.movers.some(m => m.id.startsWith(`gate ${n} ${what.slice(3)}`) && this.under(m)); const m = this.place.movers.filter(m => m.id.startsWith(`gate ${n} ${what}`)), p = this.pl?.p; return !!p && m.some(q => { const c = Math.cos(q.ry), s = Math.sin(q.ry), dx = p.x - q.x, dz = p.z - q.z, u = dx * c - dz * s, v = dx * s + dz * c; return u > -0.6 && u < 10 && Math.abs(v) < 1.3 && p.y < q.y + 12 && p.y + 1.7 > q.y; }); }
  /** Whoever swims just ahead of the barge makes it wait. */
  private settle(dt: number) { const p = this.pl?.p; const [u, v] = p ? F4.into(p.x, p.z) : [1e3, 1e3], swims = !!p && this.pl.mode === 'swim'; settle(this.place, this.locks, this.t, dt, (x, z) => !swims || Math.hypot(u - x, v - z) > 4); }
  private inside = (n: number) => { const p = this.pl.p, [u, v] = F4.into(p.x, p.z); return n === 5 ? u > 48 && u < 68 && v > -93 && v < -62 : n === 4 && u > 48 && u < 68 && v > 35 && v < 66; };
  /** The peg he can reach from where he stands. */
  peg(): Peg | null { const p = this.pl.p; return this.place.pegs.find(q => Math.hypot(q.at[0] - p.x, q.at[1] - p.z) < 2.4 && Math.abs(q.at[3]! - p.y) < 1.5) ?? null; }
  /** One turn of the windle. What came of it, or '' when it does not move. */
  turn(q: Pick<Peg, 'kind' | 'n'>, up: boolean) { const L = this.locks; return q.kind === 'bell' ? (L.bell(q.n), 'bell') : q.kind === 'lock' ? (L.lift(q.n, up) ? 'lock' : '') : L.peg(q.n, up) ? 'basin' : ''; }
  door() { const p = this.pl.p; for (const d of this.place.doors) for (const [a, b] of [[d.at, d.to], [d.to, d.at]]) if (Math.hypot(a[0] - p.x, a[1] - p.z) < 1.9 && Math.abs(a[3]! - p.y) < 1.5) return { name: d.name, out: a === d.to, go: () => { this.ph.indoor = b[3]! < -100; p.set(b[0], b[3]! + 0.02, b[1]); this.pl.place(b[0], b[3]! + 0.02, b[1], b[2] ?? 0); } }; return null; }
  /** One step of the simulation: the water, what floats and turns, whoever is carried along, and then the player himself. */
  tick(dt: number, inp: any, yaw = 0, pitch = 0, aim: any = { x: 0, y: 0, z: -1, clone() { return this; } }) {
    const p = this.pl; this.t += dt; const on = p.mode === 'ground' && p.ground?.dyn ? this.place.movers.find(m => m.cols.some(c => p.ground!.x === c.x && p.ground!.z === c.z && p.ground!.y1 === c.y1)) : null; this.locks.step(dt, this.inside); this.settle(dt); if (on) { on.carry(p.p); p.p.y += on.dy; p.yaw += on.turn; } p.update(dt, inp, yaw, pitch, aim);
  }
}
