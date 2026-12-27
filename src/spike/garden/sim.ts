import * as THREE from 'three';
import { clamp } from '../../core/math';
import type { Input } from '../../core/input';
import { out, Poling, Rafts, type Man } from '../../game/gardens';
import { Player, type FX } from '../../game/player';
import { Physics, type Col } from '../../world/physics';
import type { Terrain } from '../../world/terrain';
import { BED, BEDS, DEEP, HALF, LAND, LONG, OLD, QUAY, STAIR, STILL, type P2 } from './basin';

/** What a hand can do to the player: the game's own Input, or a list of keys in a test. */
export type Hands = Pick<Input, 'lx' | 'ly' | 'down' | 'hit'>;
/** Posts and the tree, in a garden's own frame: one goes round them. */
export const POSTS: P2[] = [[-2.7, -0.9], [-0.9, -0.9], [0.9, -0.9], [2.7, -0.9], [-2.7, 0.9], [-0.9, 0.9], [0.9, 0.9], [2.7, 0.9]], TREE: P2 = [0.4, 0.2];
const AROUND = POSTS.map(([x, z]) => [x, z, 0.34] as const), TRUNK = [[...TREE, 0.62] as const];
/** Eight small boxes make a garden with its corners cut off. */
const parts = (() => { const { w, d, cut: c } = BED, L = [[0, 0, w / 2, d / 2 - c, 0], [0, 0, w / 2 - c, d / 2, 0]], h = (c * Math.SQRT2) / 2; for (const s of [1, -1]) for (const t of [1, -1]) L.push([s * (w / 2 - c / 2 - h * Math.SQRT1_2), t * (d / 2 - c / 2 - h * Math.SQRT1_2), h, h, Math.PI / 4]); return L; })();
/** The player as the rule sees him: here the frame of the water is the world. */
const manOf = (pl: Player): Man => ({ get x() { return pl.p.x; }, get z() { return pl.p.z; }, get y() { return pl.p.y; }, set y(v) { pl.p.y = v; }, get yaw() { return pl.yaw; }, set yaw(v) { pl.yaw = v; }, get speed() { return pl.speed; }, set speed(v) { pl.speed = v; }, get mode() { return pl.mode; }, set mode(v) { pl.mode = v as Player['mode']; }, go(x, z) { pl.p.x = x; pl.p.z = z; }, stop() { pl.v.set(0, 0, 0); }, add(x, z) { pl.v.x += x; pl.v.z += z; } });

/** The rule of src/game/gardens.ts with the grey basin round it and the game's player on it. */
export class Garden extends Poling {
  time = 0; ph: Physics; pl: Player; private cols: Col[][]; override log = { sets: 0, gone: 0, set: 0, in: 0, top: 0, start: -1, there: -1, touches: [] as number[], hard: 0, stop: -1, far: 0 };
  constructor(fx: FX) {
    const t = { height: (x: number, z: number) => ground(x, z), normal: () => [0, 1, 0], sample: () => 0, sand: 'sand', path: 'path', fresh: () => -99 };
    const ph = new Physics(t as unknown as Terrain), pl = new Player(ph, fx, { level: (x, z) => Math.abs(x) < HALF && Math.abs(z) < LONG ? 0 : -99, updraft: () => 0, wind: () => [0, 0, 0] }); super(new Rafts(BEDS, STILL, BED), manOf(pl), i => (i === 7 ? TRUNK : AROUND), (x, z) => z > LONG - 5 && Math.abs(x - STAIR.x) < STAIR.wide / 2); this.ph = ph; this.pl = pl; pl.disc = 'tools'; pl.noGlide = true; pl.place(STAIR.x, 0.1, LONG - STAIR.n * STAIR.run + 0.8, Math.PI);
    const wall = (x0: number, x1: number, z0: number, z1: number, y: number) => this.ph.add({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, y0: DEEP, y1: y, hw: (x1 - x0) / 2, hd: (z1 - z0) / 2, s: 0, c: 1, surf: 'stone' }); for (const q of STILL) if (q.name !== 'the stair' && q.name !== 'lower wall') { const X = q.p.map(p => p[0]), Z = q.p.map(p => p[1]); wall(Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z), q.y); }
    this.cols = this.rafts.beds.map(() => parts.map(([, , hw, hd]) => this.ph.add({ x: 0, z: 0, y0: -BED.under, y1: BED.y, hw, hd, s: 0, c: 1, surf: 'wood', dyn: true }))); this.lay();
  }
  private lay() { this.rafts.beds.forEach((b, i) => parts.forEach(([x, z, , , a], k) => { const c = this.cols[i][k], [X, Z] = out(b, x, z); c.x = X; c.z = Z; c.s = Math.sin(b.a + a); c.c = Math.cos(b.a + a); })); }
  step(dt: number, inp: Hands, yaw: number, pitch: number, aim: THREE.Vector3) {
    this.time += dt; const { pl, rafts, log: L } = this, p = pl.p, was = p.clone(); rafts.step(dt); this.lay();
    for (const q of rafts.touches) { this.say('touch', q.v, q.x, q.z); if (q.a === this.on || q.b === this.on) { L.touches.push(q.v); L.hard = Math.max(L.hard, q.v); if (q.b === 104 || (q.b >= 100 && this.on >= 0 && p.z < -25)) L.stop = q.v; } } rafts.touches.length = 0;
    this.below(true); if (this.on >= 0 && L.start < 0) L.start = this.time; const sy = Math.sin(yaw), cy = Math.cos(yaw), wx = inp.lx * cy - inp.ly * sy, wz = -inp.lx * sy - inp.ly * cy, mag = Math.min(1, Math.hypot(wx, wz)); this.hands(dt, inp.down('use'), wx, wz, mag);
    if (this.haul) this.climbs(dt); else if (this.pole) this.leans(dt, wx, wz, mag); else { const air = pl.mode === 'air'; pl.update(dt, inp as Input, yaw, pitch, aim); this.walked(dt, wx, wz, mag, inp.down('jump'), air); }
    pl.prev.copy(was); L.far = Math.max(L.far, 50 - p.z); if (L.there < 0 && pl.mode === 'ground' && !this.haul && p.z < LAND.z1 && p.y > 0.3 && this.on < 0 && p.x > LAND.x0 && p.x < LAND.x1) { L.there = this.time; this.say('there'); }
  }
}
/** The bottom, the lower quay and the stair down from it. */
function ground(x: number, z: number) { if (z < LONG && Math.abs(x - STAIR.x) < STAIR.wide / 2) { const d = LONG - z, end = STAIR.n * STAIR.run; if (d < end) return QUAY - QUAY * clamp(d / end); if (d < end + 2) return -(d - end) * 0.7; } return z >= LONG ? QUAY : DEEP; }
export { OLD };
