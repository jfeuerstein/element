import { clamp, wrapAngle } from '../core/math';
import { CREW } from '../data/cast';
import * as THREE from 'three';
import { trueAt } from '../core/origin';
import { parcel, TOSS } from '../models/aid';
import type { Actor } from './actors';
import { HAND, OUT, type Effects } from './effects';
import type { Game } from './game';

/** The companion as a fighter: on guard beside the ring while a bout lasts, and one blow of their own when asked for help. The drawings are theirs too (`src/models/fighters.ts`). */
const LAST = 0.75; // seconds a blow keeps them where they stand
const art = (a: Actor) => CREW.find(q => q.id === a.who.id)?.disc ?? 'tools';
const facing = (a: Actor, x: number, z: number) => { a.aim = { x, z }; return Math.hypot(x - a.x, z - a.z) > 0.2 ? Math.atan2(x - a.x, z - a.z) : a.yaw; };
export const rest = (a: Actor) => { a.pose = 'idle'; a.aim = null; a.cast = 0; a.step = 0; a.cam = undefined; if (gift && !held) gift.visible = false; };
/** The player's hand, put out for what is thrown to them: how far out it is, where to, which hand (1 left), and how far the head is turned. Read by `Game.pose`. */
export const grab = { w: 0, x: 0, y: 0, z: 0, s: 1 as 1 | -1, look: 0 }; let held = 0;
const REACH = 0.36, STOW = 0.5; // seconds: when the hand goes out for it, and how long they keep it before it is in the satchel
/** The hand goes to whichever side it comes from, no further round than an arm goes, and at the last to the chest. Only somebody on their feet with their hands free has one to spare. */
function reachOut(g: Game, a: Actor, w: number, home = 0) { const p = g.pl, free = p.mode === 'ground' && !p.skating && !p.cast && p.stun <= 0 && p.dodge <= 0; grab.w = free ? w : 0; if (!free) return false; const rel = wrapAngle(Math.atan2(a.x - p.p.x, a.z - p.p.z) - p.yaw); if (w < 0.05) grab.s = rel >= 0 ? 1 : -1; const an = p.yaw + clamp(rel, -1.35, 1.35) * (1 - home * 0.75), k = 0.46 - 0.24 * home; grab.x = p.p.x + Math.sin(an) * k; grab.z = p.p.z + Math.cos(an) * k; grab.y = p.p.y + 1.16 - 0.16 * home; grab.look = clamp(rel, -1.1, 1.1) * (1 - home); return true; }
const inHand = (g: Game, o: THREE.Vector3) => { const h = grab.s > 0 ? g.rig.hL : g.rig.hR; h.updateWorldMatrix(true, false); return trueAt(h.localToWorld(o.set(0, -0.085, 0))).setY(o.y + 0.03); };
/** Caught: it gives a little in the hand, comes in to the chest, and is put away. */
function keep(g: Game, a: Actor, dt: number) { if (!held || !gift) { if (grab.w > 0) grab.w = Math.max(0, grab.w - dt * 6); return; } held += dt; const q = clamp((held - 0.16) / 0.16); if (!reachOut(g, a, 1 - clamp((held - STOW) / 0.12), q * q * (3 - 2 * q)) || held > STOW) { if (gift.visible) g.w.fx.puff(gift.position.x, gift.position.y, gift.position.z, 5, 0xf2dfae, { v: 0.9, up: 1.2, s: 0.12 }); gift.visible = false; if (held > STOW + 0.12 || !grab.w) held = 0; return; } grab.y -= 0.07 * Math.sin(clamp(held / 0.16) * Math.PI); inHand(g, gift.position); gift.rotation.set(0, g.pl.yaw, 0); }
/** What somebody with no gift gives: it is in their hands from the first drawing, then in the air, then with the player. */
let gift: THREE.Object3D | null = null; const from = new THREE.Vector3(), v = new THREE.Vector3(), to = new THREE.Vector3();
function toss(g: Game, a: Actor) {
  if (held) return; const t = (1 - a.cast!) * LAST, p = g.pl.p, r = a.rig, k = (t - TOSS.go) / (TOSS.there - TOSS.go), far = Math.hypot(a.x - p.x, a.y - p.y, a.z - p.z); if (!gift) g.w.fx.group.add(gift = parcel()); const was = gift.visible; gift.visible = !!r && !a.hide && k < 1 && far < 16; if (gift.visible && t > REACH) { const q = clamp((t - REACH) / 0.15); reachOut(g, a, q * q * (3 - 2 * q)); } if (!gift.visible || !r) { if (was && k >= 1 && grab.w > 0.5) { held = 1e-3; gift.visible = true; inHand(g, gift.position); } else if (was && k >= 1) g.w.fx.puff(p.x, p.y + 0.95, p.z, 5, 0xf2dfae, { v: 0.9, up: 1.2, s: 0.12 }); return; }
  if (k <= 0) { r.root.updateWorldMatrix(true, true); trueAt(r.hL.localToWorld(from.set(0, -0.085, 0))); from.lerp(trueAt(r.hR.localToWorld(v.set(0, -0.085, 0))), 0.5); from.y += 0.03; gift.position.copy(from); gift.rotation.set(0, a.yaw, 0); return; }
  v.set(p.x, p.y + 0.95, p.z); if (grab.w > 0) v.lerp(inHand(g, to), grab.w); gift.position.lerpVectors(from, v, k); gift.position.y += (0.45 + far * 0.09) * 4 * k * (1 - k); gift.rotation.set(-k * 5.4, a.yaw, k * 0.5);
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
  const lv = g.w.level(a.x, a.z), ph = g.w.ph; if (ph.indoor || lv < g.w.t.height(a.x, a.z) + 0.3 || a.y > lv + 0.45) return; const u = ph.ground(a.x, a.z, lv + 0.3, 0.15); if (u.col && u.y > lv - 0.3 && (u.col.surf !== 'ice' || u.y > lv + 0.18)) { a.y = Math.max(a.y, u.y); return; } // a deck, a rock, the bridge of ice
  const run = Math.min(1.7, a.speed * 0.2), lay = (d: number) => { const x = a.x + Math.sin(a.yaw) * d, z = a.z + Math.cos(a.yaw) * d; g.w.fx.floe(x, lv - 0.02, z, Math.hypot(x - g.pl.p.x, z - g.pl.p.z) > 1.95 /* it does not shove a swimmer aside */); }; lay(0); if (run > 0.5) lay(run); a.y = lv + 0.14;
}
/** Asked for help: they turn to what they do it to and strike. */
export function lend(a: Actor, x: number, z: number) { rest(a); a.disc = a.who.id === 'wick' ? 'give' /* no gift, and no blow: a parcel, thrown to be caught */ : art(a); a.yaw = facing(a, x, z); a.speed = 0; a.cast = 1; }
/** What they throw leaves their own hand, as it would leave the player's, and `then` happens where it lands. Nobody in the way is hurt by it. */
export function hurl(fx: Effects, a: Actor, kind: 'fire' | 'water', x: number, y: number, z: number, then: () => void) {
  const [f, u, w] = HAND[kind], s = Math.sin(a.yaw), c = Math.cos(a.yaw), o = new THREE.Vector3(a.x + s * f + c * w, a.y + u, a.z + c * f - s * w), d = new THREE.Vector3(x, y, z).sub(o), l = d.length(), sp = Math.max(15, l * 3.2), far = !a.rig || a.hide || l > 40; if (far) return then();
  fx.strike(a, a.yaw, kind, false); fx.after(OUT, () => fx.bolt(o, d.divideScalar(l || 1), kind, false, sp, [a.rig!.hL, a.rig!.hR])); fx.after(OUT + l / sp, then); }
/** Fire that has struck the ground stands up under whoever it is to lift, and goes on the way it was thrown. */
export function lick(fx: Effects, a: Actor, x: number, y: number, z: number) { const k = Math.hypot(x - a.x, z - a.z) || 1, d = new THREE.Vector3((x - a.x) / k * 0.22, 1, (z - a.z) / k * 0.22).normalize(); fx.bolt(new THREE.Vector3(x, y + 0.5, z), d, 'fire', false, 7.5); const b = fx.bolts[fx.bolts.length - 1]; b.size = 0.55; fx.after(0.3, () => { if (b.t > 1.3) return; b.t = 2; fx.breath.breaks(b, [d.x, d.y, d.z], false); }); }
/** Every drawing outside a bout. True while a blow keeps them on the spot. A guard left over from a bout that was broken off is dropped here. */
export function tend(g: Game, a: Actor, dt: number): boolean { keep(g, a, dt); if (a.pose === 'guard') rest(a); if (!a.cast) return false; a.cast = Math.max(0, a.cast - dt / LAST); if (a.disc === 'give') toss(g, a); if (!a.cast) rest(a); return a.cast > 0; }
