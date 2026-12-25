// The side stories in the world: what every one of them shares. The words are in src/data/tales.ts; each tale that is built has one file here (`bell.ts`) that answers its questions, does its deeds and moves its things.
// To build the next one: write its file, add it to MAKE below, and its name to BUILT in src/data/tales.ts. Nothing else in the game has to know of it.
import * as THREE from 'three';
import { TALES, BUILT, sights, play } from '../../data/tales';
import type { Beat, Deed, Event, Q, Tale, TC } from '../../data/tales';
import type { C } from '../../data/story';
import type { Co, Game } from '../game';
import { bell } from './bell';

export interface Shot { p: THREE.Vector3; l: THREE.Vector3; f: number }
/** One tale's side of the world. Whatever has to be remembered goes into the flags of the save under `w_<tale>_...`, so old saves open as they are and nothing else has to be stored. */
export interface Side {
  /** Its questions (WORLD) and deeds (DEEDS). What is not answered here is answered no. */ is: Partial<Record<Q, () => boolean>>; act: Partial<Record<Deed, () => void>>;
  /** Once for every picture, also while somebody talks; dt is 0 in the menus. */ tick(dt: number): void;
  /** The clock went from h0 to h1 (h1 > h0) while the game was being played, not skipped. */ clock?(h0: number, h1: number): void;
  /** `cue:<name>` out of a talk: something to be seen between two lines. '' when a look begins. */ cue?(name: string): void;
  /** From where the picture is taken while something is being looked at. */ shot?(beat: string): Shot | null;
  /** Whether a thing to look at can be looked at just now. */ open?(beat: string): boolean;
  /** For tests: what is going on. */ peek?(): unknown;
  /** Another save was opened: everything back to where its flags say. */ reset(): void;
}
const MAKE: Record<string, (g: Game, t: Tales) => Side> = { bell };

export class Tales {
  private side = new Map<string, Side>(); private seen: { t: Tale; b: Beat } | null = null; private list: [Tale, Beat][] = []; private listT = 0;
  /** A talk is always one line ahead of its reader (`next` in game.ts), so what is to be seen with a line waits here until the line before it has been put away. */ private due: string[] = []; private dueAt = '';
  constructor(private g: Game) { for (const id of BUILT) this.side.set(id, MAKE[id](g, this)); }
  /** Days and hours as one number of hours, for "since" and "until". */
  get now() { return this.g.s.day * 24 + this.g.w.hour; }
  is(q: Q): boolean { for (const s of this.side.values()) { const f = s.is[q]; if (f) return f(); } return false; }
  act(a: string) { const d = a.slice(5) as Deed; if (a.startsWith('cue:')) { if (this.due.length || (this.g.ui.read === 0 && !this.g.ui.done)) { this.dueAt = this.g.ui.saying; this.due.push(a.slice(4)); } else this.show(a.slice(4)); return; } for (const s of this.side.values()) { const f = s.act[d]; if (f) { f(); return; } } }
  private show(n: string) { if (this.seen) this.side.get(this.seen.t.id)!.cue?.(n); }
  /** What a tale sees beyond what every talk sees. */
  give(c: C): C { const g = this.g; return Object.assign(c, { is: (q: Q) => this.is(q), ally: g.s.ally, day: g.s.day }); }
  private get free() { return !!this.g.s.flags.open && !this.g.chapter; }
  /** Things to look at near by. */
  uses(out: { x: number; y: number; z: number; r: number; label: string; fn: () => void; pri?: number }[]) {
    if (!this.free) return; const g = this.g, p = g.pl.p; if (performance.now() - this.listT > 200) { this.listT = performance.now(); this.list = sights(g.ctx() as TC); }
    for (const [t, b] of this.list) { const [x, z, y] = b.at!; if (Math.hypot(x - p.x, z - p.z) > 3.4 || this.side.get(t.id)!.open?.(b.id) === false) continue; out.push({ x, y: y ?? g.w.ph.ground(x, z, p.y + 1).y, z, r: 3.2, label: b.label!, fn: () => this.look(t, b), pri: 1 }); }
  }
  /** Look at one thing: a talk with nobody. */
  look(t: Tale, b: Beat) { const g = this.g; this.listT = 0; this.seen = { t, b }; this.due.length = 0; this.show(''); if (b.at && Math.hypot(b.at[0] - g.pl.p.x, b.at[1] - g.pl.p.z) > 0.4) g.pl.yaw = Math.atan2(b.at[0] - g.pl.p.x, b.at[1] - g.pl.p.z); g.talk('you', function* (c) { yield* play(c as TC, t, b); }, () => { for (const n of this.due.splice(0)) this.show(n); this.seen = null; g.cutCam = null; }); }
  lookAt(tale: string, beat: string) { const t = TALES.find(q => q.id === tale)!; this.look(t, t.beats.find(q => q.id === beat)!); }
  /** After this talk: a scene of its own. */
  then(f: () => Co) { const g = this.g, was = g.after; g.after = () => { was?.(); g.state = 'cine'; g.run((function* (): Co { yield* f(); g.state = 'play'; g.cutCam = null; g.inp.flush(); g.save(); })()); }; }
  /** Let time go by, up to an hour of the day, in the dark between two pictures. */
  *until(hour: number, also?: () => void): Co { const g = this.g; yield* g.cut(() => { if (hour <= g.w.hour) g.s.day++; g.w.hour = hour; g.pl.stamina = g.pl.maxStamina; also?.(); }, '#1d1820'); }
  /** One overheard line, shown where hints are shown. */
  call(tale: string, on: Event, sec = 7) { const k = TALES.find(t => t.id === tale)!.calls.find(q => q.on === on)!; this.g.ui.hint(k.text, sec); }
  notes(): { title: string; text: string; done: boolean }[] { if (!this.g.s.flags.open) return []; const c = this.g.ctx() as TC; return TALES.filter(t => BUILT.includes(t.id)).map(t => ({ title: t.title, text: t.note(c), done: +(c.f['tale_' + t.id] ?? 0) > 0 })); }
  clock(h0: number, h1: number) { for (const s of this.side.values()) s.clock?.(h0, h1); }
  tick(dt: number) {
    const g = this.g, q = this.seen, talking = q && g.state === 'talk' && g.talkId === 'you'; if (this.due.length && (!talking || g.ui.saying !== this.dueAt)) for (const n of this.due.splice(0)) this.show(n);
    for (const s of this.side.values()) s.tick(dt); if (!q || !talking) return;
    /* who walks beside you speaks from off the picture, unless they really stand there */ const a = g.ui.told ? null : g.w.actors.by.get(g.speaker), by = a && Math.hypot(a.x - g.pl.p.x, a.z - g.pl.p.z) < 5 && Math.abs(a.y - g.pl.p.y) < 1.2, s = by ? null : this.side.get(q.t.id)!.shot?.(q.b.id); if (!s) { g.cutCam = null; return; }
    /* the words lie over the lower third and the answers over the left: what is looked at goes a little up and to the right */ const d = s.l.clone().sub(s.p), k = d.length() * Math.tan((s.f * Math.PI) / 360), r = new THREE.Vector3(-d.z, 0, d.x).normalize(); s.l.addScaledVector(r, -k * 0.24).setY(s.l.y - k * 0.24); g.cutCam = { ...s, k: 5 }; g.ui.optsLeft(true);
  }
  reset() { this.seen = null; this.due.length = 0; this.listT = 0; for (const s of this.side.values()) s.reset(); }
}
