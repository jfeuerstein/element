// People of the street who are indoors at times: they have their work and their words outside, and in a house they are the same people with something else to say. Which house, which hours and which words: `guests` in src/data/houses.ts.
import { VOICES, type Who } from '../data/cast';
import { type Guest, HOMES } from '../data/houses';
import { LATER as L2 } from '../data/houses2';
import { LATER3 } from '../data/houses3';
import { trueAt } from '../core/origin';
import * as THREE from 'three';
import { growing, type Pose } from '../models/people';
import { deepOf } from '../models/rooms';
import type { Talk } from '../data/story';
import type { Actor } from './actors';
import type { Homes, Live } from './houses';

const LATER = [...L2, ...LATER3];
interface Kept { g: Guest; who: Who; at: [number, number, number, number]; pose: Pose['mode']; hide: boolean; indoor: boolean; /** on the way in from the door: seconds */ way: number }
/** Whoever was seen in the street so short a time ago (s) cannot be sitting here, unless it is next door (m). */
const JUST = 14, DOOR = 34;

export class Lodgers {
  private at: Live | null = null; private kept = new Map<string, Kept>(); /** not in the street, because they are in there */ private hid = new Map<string, [number, number]>(); private seen = new Map<string, number>(); private wait = 0;
  constructor(private h: Homes) {}
  private get all() { return Object.entries(HOMES).flatMap(([id, H]) => (H.guests ?? []).map(g => ({ id, g }))); }
  /** Their bodies, before one comes in: made with the room, a little in each step. */
  *grow(q: Live): Generator<void> { for (const { id } of HOMES[q.d.id].guests ?? []) { const a = this.h.g.w.actors.by.get(id); if (!a || a.rig || a.rest) continue; const r = yield* growing(a.who.look); if (!a.rig && !a.rest) a.rest = r; } }
  /** Who is at a place of the room, if anybody. */
  who(spot: string): Actor | undefined { for (const [id, k] of this.kept) if (k.g.spot === spot && k.way <= 0) return this.h.g.w.actors.by.get(id); return undefined; }
  private hour(g: Guest) { const h = this.h.g.w.hour; if (g.when && !g.when(this.h.g.s.flags)) return false; return !g.hours || g.hours.some(([a, b]) => h >= a && h < b); }
  private due(q: Live, g: Guest, first: boolean) {
    const G = this.h.g, a = G.w.actors.by.get(g.id); if (!a || a.of || a.who.id === G.s.ally || !this.hour(g) || (a.hide && !this.hid.has(g.id)) || G.tales.mum(g.id) || G.goes(a)) return false; if (!first || g.walks || g.comes || g.mask || this.hid.has(g.id)) return true;
    const t = this.seen.get(g.id); return t === undefined || G.w.time - t > JUST || Math.hypot(a.hx - q.d.x, a.hz - q.d.z) < DOOR;
  }
  private take(q: Live, g: Guest, first: boolean) {
    const G = this.h.g, w = G.w, a = w.actors.by.get(g.id)!, s = q.room!.spots[g.spot], Y = deepOf(q.i), t = this.seen.get(g.id), walks = first && !!g.walks && t !== undefined && G.w.time - t < JUST;
    this.kept.set(g.id, { g, who: a.who, at: [a.hx, a.hy, a.hz, a.hyaw], pose: a.pose, hide: this.hid.has(g.id) ? false : a.hide, indoor: a.indoor, way: walks ? 9 : 0 }); this.hid.delete(g.id); w.actors.ensure(a); a.hide = false; a.indoor = true; a.fright = undefined; a.run = 0; a.who = { ...a.who, walk: 0, name: a.who.name || g.label!, pose: g.pose === 'low' || g.pose === 'work' ? undefined : g.pose };
    if (g.name) VOICES[g.id] = { name: g.name, pitch: g.pitch ?? 1 }; if (walks) { const [x, z] = this.h.at(q.d, 0.75, q.room!.d / 2 - 0.9); w.actors.place(a, x, Y, z, q.d.ry + Math.PI); const [tx, tz] = this.h.at(q.d, s[0], s[2]); a.pose = 'idle'; a.tx = tx; a.tz = tz; a.run = 1.5; } else this.settle(q, g, a);
  }
  private settle(q: Live, g: Guest, a: Actor) { const s = q.room!.spots[g.spot], [x, z] = this.h.at(q.d, s[0], s[2]), p = g.pose; a.run = 0; a.sits = p === 'low' || !!p?.startsWith('sit'); this.h.g.w.actors.place(a, x, deepOf(q.i) + (p === 'sit' ? s[1] - 0.49 : s[1]), z, s[3] + q.d.ry); a.pose = p === 'low' ? 'sitlow' : 'idle'; if (a.rig) a.rig.job = p === 'work' ? 'peel' : undefined; }
  /** Back to where they were, unless their hours are not over: then they are still in there, and not to be seen outside. */
  private give(id: string, k: Kept) { const w = this.h.g.w, a = w.actors.by.get(id); this.kept.delete(id); if (k.g.name) delete VOICES[id]; if (!a) return; a.who = k.who; a.pose = k.pose; a.indoor = k.indoor; a.run = 0; a.sits = false; if (a.rig) a.rig.job = undefined; w.actors.place(a, k.at[0], k.at[1], k.at[2], k.at[3]); a.hide = k.hide; if (k.g.hours && this.hour(k.g) && !k.hide && this.h.g.state !== 'title') { a.hide = true; this.hid.set(id, [k.at[0], k.at[2]]); } }
  private show(id: string) { const a = this.h.g.w.actors.by.get(id); this.hid.delete(id); if (a) a.hide = false; }
  /** Everybody is where they belong: before a chapter, at the title. */
  clear() { for (const [id, k] of [...this.kept]) this.give(id, k); for (const id of [...this.hid.keys()]) this.show(id); this.at = null; this.seen.clear(); }
  tick(dt: number) {
    const h = this.h, G = h.g, w = G.w, q = h.in; if (q !== this.at) { for (const [id, k] of [...this.kept]) this.give(id, k); this.at = q; this.wait = 0; if (q) for (const g of HOMES[q.d.id].guests ?? []) if (this.due(q, g, true)) this.take(q, g, true); }
    if (q) { // time goes by in here: some have to go, others come. As long as somebody is looking, all of them stay
      for (const [id, k] of this.kept) if (k.way > 0) { const a = w.actors.by.get(id)!, talk = G.state === 'talk'; if (!talk) k.way -= dt; if (k.way <= 0 || Math.hypot(a.tx - a.x, a.tz - a.z) < 0.4) { k.way = 0; this.settle(q, k.g, a); } }
      if (G.state !== 'cine' || (this.wait -= dt) > 0) return; this.wait = 0.4; for (const g of HOMES[q.d.id].guests ?? []) { const k = this.kept.get(g.id), on = this.due(q, g, false); if (k && !this.hour(g)) this.give(g.id, k); else if (!k && on) this.take(q, g, false); } return;
    }
    if ((this.wait -= dt) > 0) return; this.wait = 0.25; const c = w.cam, still = !!G.chapter;
    for (const { g } of this.all) {
      const a = w.actors.by.get(g.id); if (!a) continue; if (a.near < 40 && !a.hide) this.seen.set(g.id, w.time); if (!g.hours) continue; const on = this.hour(g), was = this.hid.get(g.id), out = a.near > 60 || behind(c, a);
      if (was) { if (still || Math.hypot(a.hx - was[0], a.hz - was[1]) > 1 || (!on && out) || (!g.mask && a.near > 60)) this.show(g.id); } else if (g.mask && on && !a.hide && a.near > 60 && !still && !a.run && !G.tales.mum(g.id)) { a.hide = true; this.hid.set(g.id, [a.hx, a.hz]); }
    }
  }
  /** What somebody says who is in a house, or who has heard of what was done in one. Otherwise nothing, and they say what they always say. */
  says(id: string): Talk | undefined {
    const G = this.h.g, f = G.s.flags, k = this.kept.get(id); if (k) return c => { Object.assign(c.f, { hour: G.w.hour, today: G.s.day, ally: G.s.ally, signs_left: G.stops.all.filter(n => !G.stops.done(n.id)).map(n => n.id).join() }); return k.g.talk(c); }; if (this.h.in) return; const L = LATER.find(l => l.who === id && !f[l.key] && l.when(f)); return L && function* () { f[L.key] = 1; yield* L.lines; };
  }
}
/** Not in the picture. */
function behind(c: THREE.Camera, a: Actor) { const p = trueAt(P.copy(c.position)), dx = a.x - p.x, dz = a.z - p.z; c.getWorldDirection(W); return a.near > 9 && (dx * W.x + dz * W.z) / (Math.hypot(dx, dz) || 1) < 0.2; }
const P = new THREE.Vector3(), W = new THREE.Vector3();
