import { fright, type Fright } from './flinch';
import * as THREE from 'three';
import { clamp, damp, dampAngle, RNG, wrapAngle } from '../core/math';
import { CAME, CREW, CROWD, NPCS, Who } from '../data/cast';
import { beast } from '../models/animals'; import { Critter, Herds } from './herds';
import { animate, Look, person, Pose, readyJobs, Rig, unmake } from '../models/people';
import { LISTEN } from '../models/stance';
import { U } from '../render/ink';
import type { Physics } from '../world/physics'; import type { Job, Spawn } from '../world/contract';

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) % 2147483646 + 1; };
export interface Actor { who: Who; rig: Rig | null; x: number; y: number; z: number; yaw: number; hx: number; hz: number; hy: number; hyaw: number; tx: number; tz: number; wait: number; pose: Pose['mode']; speed: number; near: number; /** listens to whoever is speaking */ heed?: boolean; shade: number; shT: number; hide: boolean; indoor: boolean; barkT: number; look: number; aim: { x: number; z: number } | null; run: number; /** in a bout: which art, how far through a blow, how fast the feet shuffle */ disc?: string; cast?: number; step?: number; cam?: number; /** a turn of the drawing towards the picture */ turn?: number; /** hit, and no fighter (flinch.ts) */ fright?: Fright; /** thrown off their feet, this high */ hop?: number; /** how far from the eye or the player, whichever is nearer */ off?: number; /** which region they came with */ of?: string }
/** Feet follow a slope this near to the eye (m), and for this many people in one picture. */ const SLOPE = 16, MANY = 10;
/** So many bodies are kept at once. Whoever is farthest is let go first, and only out of sight (105 m), so where more than that stand together all of them are drawn. */ const ALIVE = 25, SIGHT = 105;
/** Everybody who is not the player. Bodies are built the first time they come near. */
export class Actors {
  group = new THREE.Group(); list: Actor[] = []; crew: Actor[] = []; by = new Map<string, Actor>(); herds: Herds; beasts: Critter[]; private queue: (() => void)[] = []; private R = new RNG(77); hold = false;
  constructor(public ph: Physics) {
    for (const w of [...NPCS, ...CREW, ...CROWD, ...CAME]) { const [x, z, yaw, y] = w.at!, a = this.make(w, x, z, yaw ?? 0, y); this.list.push(a); if (CREW.includes(w as any)) this.crew.push(a); }
    this.herds = new Herds(ph, this.R); this.beasts = this.herds.beasts;
  }
  /** The first free place where somebody can stand. */
  private stand(x: number, z: number, y?: number) { const p = { x, y: y ?? Math.max(this.ph.t.height(x, z), 0) + 2.4, z }; if (y === undefined) { p.y = this.ph.ground(x, z, p.y, 0.6, false).y; for (let i = 0; i < 12; i++) if (!this.ph.resolve(p, 0.36, 1.5, 0.5)) break; p.y = this.ph.ground(p.x, p.z, p.y + 0.4, 0.6, false).y; } return p; }
  make(w: Who, x: number, z: number, yaw: number, y?: number): Actor { return this.raw(w, this.stand(x, z, y), yaw, y); }
  private raw(w: Who, p: { x: number; y: number; z: number }, yaw: number, y?: number): Actor { const a: Actor = { who: w, rig: null, x: p.x, y: p.y, z: p.z, yaw, hx: p.x, hz: p.z, hy: p.y, hyaw: yaw, tx: p.x, tz: p.z, wait: 3 + (w.id.length % 5), pose: 'idle', speed: 0, near: 999, shade: 1, shT: 0, hide: false, indoor: y !== undefined && y < -100, barkT: 0, look: 0, aim: null, run: 0 }; this.by.set(w.id, a); return a; }
  extra(id: string, look: Look, x: number, y: number, z: number, yaw = 0): Actor { const a = this.make({ id, name: '', role: '', look }, x, z, yaw, y); a.indoor = false; this.list.push(a); return a; }
  /** Who is here because of a finished page, and who is not. */
  pages(p: Record<string, string>) { for (const a of this.list) if (a.who.when) { const [id, c] = a.who.when.split(':'); a.hide = (a.of ? this.said(a.of, id) : p[id]) !== c; if (a.hide && a.rig) a.rig.root.visible = false; } }
  drop(a: Actor) { this.strip(a); this.list.splice(this.list.indexOf(a), 1); this.by.delete(a.who.id); }
  /** Gives a body back. It is made again when somebody comes near. */
  private strip(a: Actor) { if (!a.rig) return; unmake(a.rig); a.rig = null; (a as any).q = 0; }

  // ── people of a region, who come and go with it ──
  /** What stands on a page of a region: set by the game, for those who are there because of an answer. */ said: (region: string, page: string) => string = () => ''; /** a chapter or a bout has its people where it wants them: nobody is let go meanwhile */ keep = false;
  private herdsOf = new Map<string, Set<string>>(); private work: { of: string; at: [number, number, number]; job: Job }[] = [];
  /** Somebody out of a region's list. They have a name at once; they stand there as soon as there is ground (`tend`). */
  *join(region: string, people: Spawn[]): Job {
    let n = 0; for (const s of people) { if (this.by.has(s.id)) throw new Error(`${s.id} is here twice`); const [x, z, yaw = 0, y] = s.at, me = this; if (s.kind === 'beast') { let h = this.herdsOf.get(region); if (!h) this.herdsOf.set(region, (h = new Set())); h.add(s.id); this.work.push({ of: region, at: [x, z, (s.spread ?? 10) + 18], job: this.herds.join(s, hash(s.id)) }); }
      else { const a = this.raw({ ...s.who!, id: s.id, when: s.when ?? s.who!.when }, { x, y: y ?? 0, z }, yaw, y); a.of = region; if (a.who.when) a.hide = true; this.work.push({ of: region, at: [x, z, 3], job: (function* (): Job { const p = me.stand(x, z, y); me.place(a, p.x, p.y, p.z, yaw); if (a.who.when) { const [id, c] = a.who.when.split(':'); a.hide = me.said(region, id) !== c; } me.list.push(a); })() }); } if (++n % 8 === 0) yield; }
  }
  /** All of them go, in one short step. */
  leave(region: string) { this.work = this.work.filter(w => w.of !== region); for (const a of [...this.by.values()]) if (a.of === region) { this.strip(a); this.by.delete(a.who.id); } this.list = this.list.filter(a => a.of !== region); const h = this.herdsOf.get(region); if (h) { for (const b of this.herds.leave(h)) unmake(b, true); this.herdsOf.delete(region); } }
  /** A little of the waiting work a frame, the first for which the ground is there. A millisecond at the most, unless one piece takes longer. */
  private tend(x: number, z: number) { const t0 = performance.now(); let n = this.work.length; while (n-- > 0) { const w = this.work[0], [a, b, r] = w.at; if (Math.hypot(a - x, b - z) > 420 + r || !this.ph.t.ready(a, b, r)) { this.work.push(this.work.shift()!); continue; } for (;;) { if (w.job.next().done) { this.work.shift(); break; } if (performance.now() - t0 > 1) return; } if (performance.now() - t0 > 1) return; } }
  ensure(a: Actor) { if (a.rig) return a.rig; const r = person(a.who.look); r.root.position.set(a.x, a.y, a.z); a.rig = r; this.group.add(r.root); return r; }
  /** One piece of work per frame so walking somewhere new never stalls: unpack a head, unpack a body, or put one waiting person together. */
  pump() { const f = this.queue.shift(); f?.(); return this.queue.length; }
  place(a: Actor, x: number, y: number, z: number, yaw = a.yaw) { a.x = a.tx = a.hx = x; a.y = a.hy = y; a.z = a.tz = a.hz = z; a.yaw = a.hyaw = yaw; if (a.rig) { a.rig.root.position.set(x, y, z); a.rig.root.rotation.y = yaw; } }
  lit(x: number, y: number, z: number): number { if (this.ph.indoor) return 0; const d = U.uSunDir.value; this.ph.through = U.uFore.value > 0.2 ? 'ringside' : ''; /* the backdrop of a bout takes no light from the two in front of it */ const r = this.ph.ray(x, y, z, d.x, d.y, d.z, 26, 0.6); this.ph.through = ''; return r < 26 ? 0 : 1; }
  update(dt: number, t: number, cam: THREE.Vector3, me: { x: number; y: number; z: number; speed: number }, talking: string, cine = false) {
    const ph = this.ph; let feet = 0, alive = 0, worst: Actor | null = null; if (this.work.length) this.tend(me.x, me.z); for (const a of this.list) {
      const d = (a.near = Math.hypot(a.x - me.x, a.z - me.z, (a.y - me.y) * 0.5)), dc = Math.hypot(a.x - cam.x, a.z - cam.z), off = (a.off = Math.min(d, dc)), vis = !a.hide && !(a.who.id !== talking && dc < 1.5 && !cine) && off < SIGHT && (Math.abs(a.y - me.y) < 90); if (a.rig) { alive++; if (!vis && a.who.id !== talking && (a.hide || off > SIGHT + 10) && (!worst || off > worst.off!)) worst = a; } if (!vis) { if (a.rig) a.rig.root.visible = false; if (a.run && (!a.of || ph.t.ready(a.x, a.z))) this.step(a, dt); continue; } if (!a.rig) { if (!(a as any).q) { (a as any).q = 1; this.queue.push(...readyJobs(a.who.look), () => this.ensure(a)); } continue; }
      const r = a.rig; r.root.visible = true; r.hull.visible = dc < 42; r.mesh.castShadow = dc < 48; let pose = a.pose, look = 0; const isT = talking === a.who.id, duck = a.fright && !isT ? fright(a, dt) : 0; if (a.run) this.step(a, dt); else if (a.who.walk && !isT && !this.hold && !a.fright && d > 3.4) { if ((a.wait -= dt) < 0) { const an = this.R.next() * 6.28, q = this.R.next() * a.who.walk; const nx = a.hx + Math.cos(an) * q, nz = a.hz + Math.sin(an) * q; if (Math.abs(ph.ground(nx, nz, a.hy + 0.8, 0.8).y - a.hy) < 1.3) { a.tx = nx; a.tz = nz; } a.wait = 5 + this.R.next() * 8; } this.step(a, dt, 1.5); } else a.speed = damp(a.speed, 0, 10, dt);
      if (a.speed > 0.15) pose = 'walk'; else { if (pose === 'idle' && a.who.pose && !a.aim) pose = a.who.pose === 'talk' && d > 9 ? 'idle' : a.who.pose; if (isT) pose = 'talk'; const to = talking && !isT && a.who.id in LISTEN && !a.aim ? this.by.get(talking) : undefined, heed = !!to && Math.hypot(to.x - a.x, to.z - a.z) < 9; a.heed = heed; let w = heed ? Math.atan2(to!.x - a.x, to!.z - a.z) : isT || (d < 4.4 && a.speed < 0.2 && !(a.aim && (a.cast || a.pose === 'guard'))) ? Math.atan2(me.x - a.x, me.z - a.z) : a.aim ? Math.atan2(a.aim.x - a.x, a.aim.z - a.z) : a.hyaw; if (isT) { const o = wrapAngle(Math.atan2(cam.x - a.x, cam.z - a.z) - w); w += Math.sign(o) * clamp(Math.abs(o) - 0.44, 0, 1); } /* a speaker is staged for the camera: never seen from behind the cheek */ const fixed = a.who.pose === 'write' || a.who.pose === 'lean' || a.who.pose === 'sweep'; if (isT || !fixed || a.aim) a.yaw = dampAngle(a.yaw, w, isT ? 7 : 3.4, dt); look = clamp(wrapAngle(w - a.yaw), -0.9, 0.9); if (!isT && fixed && d < 4.4) look = clamp(wrapAngle(Math.atan2(me.x - a.x, me.z - a.z) - a.yaw), -1, 1); }
      if (duck) pose = 'guard'; a.look = damp(a.look, look, 5, dt); if ((a.shT -= dt) < 0) { a.shT = 0.35 + this.R.next() * 0.3; a.shade = a.indoor ? 0 : this.lit(a.x, a.y + 1.3, a.z); } if (/^s\d$/.test(a.who.id)) { r.u.uFlash.value = -0.62 * U.uFore.value; } /* the crowd belongs to the wall behind it */ r.u.uShade.value = damp(r.u.uShade.value, a.shade, 5, dt); r.root.position.set(a.x, a.y + (a.hop ?? 0), a.z); r.root.rotation.y = a.yaw + (a.turn ?? 0); const far = dc > 60; if (!far || Math.floor(t * 20) % 2) animate(r, { mode: pose, speed: pose === 'guard' ? a.step ?? 0 : a.speed, disc: a.disc, cast: a.cast, castKind: a.disc === 'give' ? 'give' : undefined, heed: pose === 'idle' && a.heed, cam: a.cam, brace: duck || undefined, look: (a.look + (a.turn ?? 0) * 1.1) || undefined, land: dc < SLOPE && feet++ < MANY ? this.land(a.y) : undefined }, t, far ? dt * 2 : dt);
    }
    if (alive > ALIVE && worst && !this.keep && !cine) this.strip(worst);
    this.herds.update(dt, t, cam, me, this.hold, this.list, c => this.queue.push(() => { c.b = beast(c.kind); this.group.add(c.b.root); }), (x, y, z) => this.lit(x, y, z));
  }
  /** Draws somebody anew in the middle of a frame, because something has just struck them. */
  now(a: Actor, t: number) { const r = a.rig; if (!r) return; r.root.position.set(a.x, a.y + (a.hop ?? 0), a.z); animate(r, { mode: a.pose, speed: 0, disc: a.disc, cast: a.cast, cam: a.cam, land: this.land(a.y) }, t, 1e-3); }
  /** The ground under a foot of somebody who stands at this height: the open ground, or whatever is stood on, but not what is beside it. */ private at = 0; private under = (x: number, z: number, up = 0.2) => this.ph.ground(x, z, this.at, up).y; land(y: number) { this.at = y; return this.under; }
  private step(a: Actor, dt: number, sp = a.run) { const dx = a.tx - a.x, dz = a.tz - a.z, L = Math.hypot(dx, dz), w = L > 0.35 ? sp : 0; a.speed = damp(a.speed, w, 7, dt); if (L > 0.2 && a.speed > 0.05) { a.yaw = dampAngle(a.yaw, Math.atan2(dx, dz), 7, dt); const m = Math.min(L, a.speed * dt), p = { x: a.x + (dx / L) * m, y: a.y, z: a.z + (dz / L) * m }; this.ph.resolve(p, 0.34, 1.5, 0.6); a.x = p.x; a.z = p.z; const g = this.ph.ground(a.x, a.z, a.y, 0.9); a.y = damp(a.y, g.y, 18, dt); } else if (a.run && L <= 0.35) a.speed = 0; }
}
