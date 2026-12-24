import { clamp } from '../core/math';
import { CREW } from '../data/cast';
import type { Actor } from './actors';
import type { Game } from './game';

/** The companion as a fighter: on guard beside the ring while a bout lasts, and one blow of their own when asked for help. The drawings are theirs too (`src/models/fighters.ts`). */
const LAST = 0.75; // seconds a blow keeps them where they stand
const art = (a: Actor) => CREW.find(q => q.id === a.who.id)?.disc ?? 'tools';
const facing = (a: Actor, x: number, z: number) => { a.aim = { x, z }; return Math.hypot(x - a.x, z - a.z) > 0.2 ? Math.atan2(x - a.x, z - a.z) : a.yaw; };
export const rest = (a: Actor) => { a.pose = 'idle'; a.aim = null; a.cast = 0; a.step = 0; a.cam = undefined; };

/** Every step of a bout, once the picture knows its side. */
export function second(g: Game) {
  const F = g.fight, a = g.s.ally ? g.w.actors.by.get(g.s.ally) : undefined; if (!a || !F || a === F.a) return; if (F.st === 'end') { if (a.pose === 'guard') rest(a); return; }
  const yaw = facing(a, F.a.x, F.a.z), t = g.w.time, w = Math.sin(t * 0.9) + Math.sin(t * 0.53 + 1); if (a.pose !== 'guard') { a.pose = 'guard'; a.yaw = yaw; a.run = a.speed = 0; } a.disc = art(a);
  a.step = clamp((w - 0.9) * 2) * 1.1; // now and then the weight goes from one foot to the other
  a.cam = Math.cos(yaw) * (F.sx ?? 0) - Math.sin(yaw) * (F.sz ?? 1) > 0 ? 1 : -1; // drawn towards the picture, like the two in the ring
}
/** Nobody stands on water. Wherever the companion is over it, with nothing solid under them, a floe lies under both feet: from the first drawing, ahead of them while they run, and as long as they stay. */
export function afloat(g: Game, a: Actor) {
  const lv = g.w.level(a.x, a.z), ph = g.w.ph; if (ph.indoor || lv < g.w.t.height(a.x, a.z) + 0.3 || a.y > lv + 0.45) return; const u = ph.ground(a.x, a.z, lv + 0.3, 0.15); if (u.col && u.y > lv - 0.3 && (u.col.surf !== 'ice' || u.y > lv + 0.08)) { a.y = Math.max(a.y, u.y); return; } // a deck, a rock, the bridge of ice
  const run = Math.min(1.7, a.speed * 0.2), lay = (d: number) => { const x = a.x + Math.sin(a.yaw) * d, z = a.z + Math.cos(a.yaw) * d; g.w.fx.floe(x, lv - 0.06, z, Math.hypot(x - g.pl.p.x, z - g.pl.p.z) > 1.95 /* it does not shove a swimmer aside */); }; lay(0); if (run > 0.5) lay(run); a.y = lv + 0.02;
}
/** Asked for help: they turn to what they do it to and strike. */
export function lend(a: Actor, x: number, z: number) { rest(a); a.disc = art(a); a.yaw = facing(a, x, z); a.speed = 0; a.cast = 1; }
/** Every drawing outside a bout. True while a blow keeps them on the spot. A guard left over from a bout that was broken off is dropped here. */
export function tend(a: Actor, dt: number): boolean { if (a.pose === 'guard') rest(a); if (!a.cast) return false; a.cast = Math.max(0, a.cast - dt / LAST); if (!a.cast) rest(a); return a.cast > 0; }
