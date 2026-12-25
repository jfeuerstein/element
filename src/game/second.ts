import { clamp } from '../core/math';
import { CREW } from '../data/cast';
import * as THREE from 'three';
import { parcel, TOSS } from '../models/aid';
import type { Actor } from './actors';
import { HAND, type Effects } from './effects';
import type { Game } from './game';

/** The companion as a fighter: on guard beside the ring while a bout lasts, and one blow of their own when asked for help. The drawings are theirs too (`src/models/fighters.ts`). */
const LAST = 0.75; // seconds a blow keeps them where they stand
const art = (a: Actor) => CREW.find(q => q.id === a.who.id)?.disc ?? 'tools';
const facing = (a: Actor, x: number, z: number) => { a.aim = { x, z }; return Math.hypot(x - a.x, z - a.z) > 0.2 ? Math.atan2(x - a.x, z - a.z) : a.yaw; };
export const rest = (a: Actor) => { a.pose = 'idle'; a.aim = null; a.cast = 0; a.step = 0; a.cam = undefined; if (gift) gift.visible = false; };
/** What somebody with no gift gives: it is in their hands from the first drawing, then in the air, then with the player. */
let gift: THREE.Object3D | null = null; const from = new THREE.Vector3(), v = new THREE.Vector3();
function toss(g: Game, a: Actor) {
  const t = (1 - a.cast!) * LAST, p = g.pl.p, r = a.rig, k = (t - TOSS.go) / (TOSS.there - TOSS.go), far = Math.hypot(a.x - p.x, a.y - p.y, a.z - p.z); if (!gift) g.w.fx.group.add(gift = parcel()); const was = gift.visible; gift.visible = !!r && !a.hide && k < 1 && far < 16; if (!gift.visible || !r) { if (was && k >= 1) g.w.fx.puff(p.x, p.y + 0.95, p.z, 5, 0xf2dfae, { v: 0.9, up: 1.2, s: 0.12 }); return; }
  if (k <= 0) { r.root.updateWorldMatrix(true, true); r.hL.localToWorld(from.set(0, -0.085, 0)); from.lerp(r.hR.localToWorld(v.set(0, -0.085, 0)), 0.5); from.y += 0.03; gift.position.copy(from); gift.rotation.set(0, a.yaw, 0); return; }
  gift.position.lerpVectors(from, v.set(p.x, p.y + 0.95, p.z), k); gift.position.y += (0.45 + far * 0.09) * 4 * k * (1 - k); gift.rotation.set(-k * 5.4, a.yaw, k * 0.5);
}

/** Every step of a bout, once the picture knows its side. */
export function second(g: Game) {
  const F = g.fight, a = g.s.ally ? g.w.actors.by.get(g.s.ally) : undefined; if (!a || !F || a === F.a) return; if (F.st === 'end') { if (a.pose === 'guard') rest(a); return; }
  const yaw = facing(a, F.a.x, F.a.z), t = g.w.time, w = Math.sin(t * 0.9) + Math.sin(t * 0.53 + 1); if (a.pose !== 'guard') { rest(a); a.pose = 'guard'; a.yaw = yaw; facing(a, F.a.x, F.a.z); a.run = a.speed = 0; } a.disc = art(a);
  a.step = clamp((w - 0.9) * 2) * 1.1; // now and then the weight goes from one foot to the other
  a.cam = Math.cos(yaw) * (F.sx ?? 0) - Math.sin(yaw) * (F.sz ?? 1) > 0 ? 1 : -1; // drawn towards the picture, like the two in the ring
}
/** Nobody stands on water. Wherever the companion is over it, with nothing solid under them, a floe lies under both feet: from the first drawing, ahead of them while they run, and as long as they stay. */
export function afloat(g: Game, a: Actor) {
  const lv = g.w.level(a.x, a.z), ph = g.w.ph; if (ph.indoor || lv < g.w.t.height(a.x, a.z) + 0.3 || a.y > lv + 0.45) return; const u = ph.ground(a.x, a.z, lv + 0.3, 0.15); if (u.col && u.y > lv - 0.3 && (u.col.surf !== 'ice' || u.y > lv + 0.08)) { a.y = Math.max(a.y, u.y); return; } // a deck, a rock, the bridge of ice
  const run = Math.min(1.7, a.speed * 0.2), lay = (d: number) => { const x = a.x + Math.sin(a.yaw) * d, z = a.z + Math.cos(a.yaw) * d; g.w.fx.floe(x, lv - 0.06, z, Math.hypot(x - g.pl.p.x, z - g.pl.p.z) > 1.95 /* it does not shove a swimmer aside */); }; lay(0); if (run > 0.5) lay(run); a.y = lv + 0.02;
}
/** Asked for help: they turn to what they do it to and strike. */
export function lend(a: Actor, x: number, z: number) { rest(a); a.disc = a.who.id === 'wick' ? 'give' /* no gift, and no blow: a parcel, thrown to be caught */ : art(a); a.yaw = facing(a, x, z); a.speed = 0; a.cast = 1; }
/** What they throw leaves their own hand, as it would leave the player's, and `then` happens where it lands. Nobody in the way is hurt by it. */
export function hurl(fx: Effects, a: Actor, kind: 'fire' | 'water', x: number, y: number, z: number, then: () => void) {
  const [f, u, w] = HAND[kind], s = Math.sin(a.yaw), c = Math.cos(a.yaw), o = new THREE.Vector3(a.x + s * f + c * w, a.y + u, a.z + c * f - s * w), d = new THREE.Vector3(x, y, z).sub(o), l = d.length(), sp = Math.max(15, l * 3.2), far = !a.rig || a.hide || l > 40; if (far) return then();
  fx.strike(a, a.yaw, kind, false); fx.after(0.055, () => fx.bolt(o, d.divideScalar(l || 1), kind, false, sp, [a.rig!.hL, a.rig!.hR])); fx.after(0.055 + l / sp, then); }
/** Fire that has struck the ground stands up under whoever it is to lift, and goes on the way it was thrown. */
export function lick(fx: Effects, a: Actor, x: number, y: number, z: number) { const k = Math.hypot(x - a.x, z - a.z) || 1, d = new THREE.Vector3((x - a.x) / k * 0.22, 1, (z - a.z) / k * 0.22).normalize(); fx.bolt(new THREE.Vector3(x, y + 0.5, z), d, 'fire', false, 7.5); const b = fx.bolts[fx.bolts.length - 1]; b.size = 0.55; fx.after(0.3, () => { if (b.t > 1.3) return; b.t = 2; fx.breath.breaks(b, [d.x, d.y, d.z], false); }); }
/** Every drawing outside a bout. True while a blow keeps them on the spot. A guard left over from a bout that was broken off is dropped here. */
export function tend(g: Game, a: Actor, dt: number): boolean { if (a.pose === 'guard') rest(a); if (!a.cast) return false; a.cast = Math.max(0, a.cast - dt / LAST); if (a.disc === 'give') toss(g, a); if (!a.cast) rest(a); return a.cast > 0; }
