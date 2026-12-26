// The side stories in the world: what every one of them shares. The words are in src/data/tales.ts; each tale that is built has one file here (`bell.ts`) that answers its questions, does its deeds and moves its things.
// To build the next one: write its file, add it to MAKE below, and its name to BUILT in src/data/tales.ts. Nothing else in the game has to know of it.
import * as THREE from 'three';
import { BOS, TALES, BUILT, DEEDS, WORLD, sights, play } from '../../data/tales';
import type { Beat, Deed, Event, Q, Tale, TC } from '../../data/tales';
import type { C, Talk } from '../../data/story';
import type { Co, Game } from '../game';
import { seats, sit, turning } from '../pass';
import type { Seat } from '../pass';
import { bell } from './bell';
import { deckCase } from './case';
import { stone } from './stone';

/** `alone`: taken from where the player's own eyes are, so nobody stands in front of it. */
export interface Shot { p: THREE.Vector3; l: THREE.Vector3; f: number; alone?: boolean }
type Use = { x: number; y: number; z: number; r: number; label: string; fn: () => void; pri?: number };
/** One tale's side of the world. Whatever has to be remembered goes into the flags of the save under `w_<tale>_...`, so old saves open as they are and nothing else has to be stored. */
export interface Side {
  /** Its questions (WORLD) and deeds (DEEDS). What is not answered here is answered no. */ is: Partial<Record<Q, () => boolean>>; act: Partial<Record<Deed, () => void>>;
  /** Once for every picture, also while somebody talks; dt is 0 in the menus. */ tick(dt: number): void;
  /** The clock went from h0 to h1 (h1 > h0) while the game was being played, not skipped. */ clock?(h0: number, h1: number): void;
  /** `cue:<name>` out of a talk: something to be seen between two lines. '' when a look begins. */ cue?(name: string): void;
  /** From where the picture is taken while something is being looked at. */ shot?(beat: string): Shot | null;
  /** Whether a thing to look at can be looked at just now. */ open?(beat: string): boolean;
  /** Whether whoever speaks up turns to you. */ turns?(): boolean;
  /** Things to look at that belong to no beat. */ uses?(out: Use[]): void;
  /** Where one can sit until the water turns (pass.ts). */ seats?: Seat[];
  /** Nothing is left of it that somebody would still want to go to. Without it a tale is over with its ending. */ over?(): boolean;
  /** Something short that stands under its line in the corner while it is on. */ line?(): string; /** A sheet of paper that lies beside the atlas while one looks at it. */ paper?(): HTMLCanvasElement | null;
  /** For tests: what is going on. */ peek?(): unknown;
  /* What follows is for a region (`Region.side`), whose words are its own and in none of the lists here. */
  /** A question of its own (`c.is`). Undefined: not mine. */ asks?(q: string): boolean | undefined; /** What a talk tells the world with the region's name before it: `c.act('stair:settle:first:open')` comes here as 'settle:first:open'. */ told?(what: string): void;
  /** What its talks see beyond what all talks see, or see differently: how a page of its own was answered. */ give?(c: C): void;
  /** Something in the middle of a talk that is neither a line nor a choice: a sheet of paper. Whoever takes it (true) says when it has been read, and what the talk hears of it. */ shows?(what: object, read: (answer?: unknown) => void): boolean;
  /** Whether this person has nothing to say just now: then there is no key beside them. */ mum?(id: string): boolean;
  /** What the notebook has of it: only what has been noticed. */ notes?(): { title: string; text: string; done: boolean }[];
  /** Another save was opened: everything back to where its flags say. */ reset(): void; /** Its region goes. */ close?(): void;
}
const MAKE: Record<string, (g: Game, t: Tales) => Side> = { bell, stone };

const told = new Set<string>();
/** Stops the dev server and the tests. In a built copy somebody may be playing: there it is said once in the console, where the checks read it, and the answer is no. */
function nameless(what: string) { if (import.meta.env.DEV) throw new Error(what); if (!told.has(what)) { told.add(what); console.error(what); } }
export class Tales {
  private side = new Map<string, Side>(); private seen: { id: string; beat: string } | null = null; private list: [Tale, Beat][] = []; private listT = 0;
  /** A talk is always one line ahead of its reader (`next` in game.ts), so what is to be seen with a line waits here until the line before it (`at`) has been put away. */ private due: { n: string; at: string }[] = [];
  /** A thing is in the picture and not a face. */ film = false; /** Who has just spoken up while something is looked at, and turns to you for it. */ voice = '';
  constructor(private g: Game) { for (const id of BUILT) this.side.set(id, MAKE[id](g, this)); /* not a tale, but looked at in the same way */ this.side.set('case', deckCase(g, this)); }
  /** The tale that is being lived just now, since when (played seconds), and how far the main story was then. */ private live = { id: '', at: 0, main: '' }; private onT = 0; private onNow: { title: string; text: string } | null = null;
  /** How far the main story is. */ private get story() { const s = this.g.s; return `${Object.keys(s.pages).length} ${s.fixed.length} ${s.bearings.length} ${Object.keys(s.flags).filter(k => k.startsWith('h_')).length}`; }
  /** While a tale is on, the main story keeps quiet. It is on from its first word, and until it is over; or nothing of it has happened for seven minutes; or somebody has walked away from all its places; or has gone on with the main story. */
  get on() {
    const t = performance.now(); if (t - this.onT < 300) return this.onNow; this.onT = t; const l = this.live, s = this.g.s, q = TALES.find(e => e.id === l.id); if (!q) return (this.onNow = null); const p = this.g.pl.p, c = this.g.ctx() as TC, side = this.side.get(l.id);
    if (s.secs - l.at > 420 || l.main !== this.story || (side?.over ? side.over() : +(c.f['tale_' + l.id] ?? 0) > 0) || Object.values(q.places).every(([x, z]) => Math.hypot(x - p.x, z - p.z) > 330)) { l.id = ''; return (this.onNow = null); }
    return (this.onNow = { title: q.title, text: [q.note(c), side?.line?.() ?? ''].filter(Boolean).join(' ') });
  }
  /** Days and hours as one number of hours, for "since" and "until". */
  get now() { return this.g.s.day * 24 + this.g.w.hour; }
  /** A region is asked first, for its own questions are in its own list. A name that is in no list at all is a slip of the pen: the game itself cannot make one (the compiler knows the names), a tool that asks from outside can, and `false` would hide it. */ is(q: Q): boolean { for (const s of this.side.values()) { const f = s.is[q]; if (f) return f(); const a = s.asks?.(q); if (a !== undefined) return a; } if (!(q in WORLD)) nameless(`no such fact in WORLD: ${q}`); return false; }
  /** A region has come, or goes (regions/index.ts). What it did not finish it finds again in the flags of the save. */
  join(id: string, make: (g: Game, t: Tales) => Side) { const s = make(this.g, this); this.side.set(id, s); s.reset(); this.listT = 0; }
  leave(id: string) { const s = this.side.get(id); s?.reset(); s?.close?.(); this.side.delete(id); }
  mum(id: string) { for (const s of this.side.values()) if (s.mum?.(id)) return true; return false; }
  /** Hands on what a talk shows. False: nobody here knows it. */ shows(what: object, read: (answer?: unknown) => void) { for (const s of this.side.values()) if (s.shows?.(what, read)) return true; return false; }
  act(a: string) { const i = a.indexOf(':'), own = this.side.get(a.slice(0, i)); if (own?.told) { own.told(a.slice(i + 1)); return; } const d = a.slice(5) as Deed; if (a.startsWith('beat:')) { this.live = { id: d as string, at: this.g.s.secs, main: this.story }; this.onT = 0; return; } if (a.startsWith('cue:')) { const n = a.slice(4), u = this.g.ui; if (u.read === 0 && !u.done) this.due.push({ n, at: u.saying }); else this.show(n); return; } if (!(d in DEEDS)) { nameless(`no such deed in DEEDS: ${a}`); return; } for (const s of this.side.values()) { const f = s.act[d]; if (f) { f(); return; } } }
  /** While something is looked at, whose it is; in a talk with a person, the tale they have just begun. */ private show(n: string) { this.side.get(this.seen?.id ?? this.live.id)?.cue?.(n); }
  /** What a tale sees beyond what every talk sees. */
  give(c: C): C { const g = this.g; Object.defineProperties(c, Object.getOwnPropertyDescriptors({ is: (q: Q) => this.is(q), ally: g.s.ally, day: g.s.day })); for (const s of this.side.values()) s.give?.(c); return c; }
  private get free() { return !!this.g.s.flags.open && !this.g.chapter; }
  /** Things to look at near by. */
  uses(out: Use[]) {
    for (const s of this.side.values()) s.uses?.(out); if (!this.free) return; const g = this.g, p = g.pl.p; for (const s of this.side.values()) if (s.seats) seats(g, s.seats, out, q => this.rest(q)); if (performance.now() - this.listT > 200) { this.listT = performance.now(); this.list = sights(g.ctx() as TC); }
    for (const [t, b] of this.list) { const [x, z, y] = b.at!; if (Math.hypot(x - p.x, z - p.z) > 3.4 || this.side.get(t.id)!.open?.(b.id) === false) continue; out.push({ x, y: y ?? g.w.ph.ground(x, z, p.y + 1).y, z, r: 3.2, label: b.label!, fn: () => this.look(t, b), pri: 1 }); }
  }
  /** Look at one thing: a talk with nobody. */
  look(t: Tale, b: Beat) { this.watch(t.id, b.id, b.at, function* (c) { yield* play(c as TC, t, b); }); }
  /** The same for words from elsewhere: `id` says whose `cue` and `shot` are asked. */
  watch(id: string, beat: string, at: [x: number, z: number, y?: number] | undefined, words: Talk, done?: () => void) { const g = this.g; this.listT = 0; this.seen = { id, beat }; this.due.length = 0; this.show(''); if (at && Math.hypot(at[0] - g.pl.p.x, at[1] - g.pl.p.z) > 0.4) g.pl.yaw = Math.atan2(at[0] - g.pl.p.x, at[1] - g.pl.p.z); g.talk('you', words, () => { for (const q of this.due.splice(0)) this.show(q.n); this.seen = null; g.cutCam = null; g.hidePl = false; done?.(); }); }
  lookAt(tale: string, beat: string) { const t = TALES.find(q => q.id === tale)!; this.look(t, t.beats.find(q => q.id === beat)!); }
  /** Sit there until the water turns. */
  rest(at?: Seat) { const g = this.g; this.scene(() => sit(g, { to: turning(g.w.hour), at })); }
  /** A scene of its own. */
  scene(f: () => Co) { const g = this.g; g.state = 'cine'; g.run((function* (): Co { yield* f(); g.state = 'play'; g.cutCam = null; g.inp.flush(); g.save(); })()); }
  /** The same after this talk. */
  then(f: () => Co) { const g = this.g, was = g.after; g.after = () => { was?.(); this.scene(f); }; }
  /** Let time go by, up to an hour of the day, in the dark between two pictures. */
  *until(hour: number, also?: () => void): Co { const g = this.g; yield* g.cut(() => { if (hour <= g.w.hour) g.s.day++; g.w.hour = hour; g.pl.stamina = g.pl.maxStamina; also?.(); }, '#1d1820'); }
  /** One overheard line, shown where hints are shown. `{use}` in it is the key for that. */
  call(tale: string, on: Event, sec = 7) { const g = this.g, k = TALES.find(t => t.id === tale)!.calls.find(q => q.on === on)!; g.ui.hint(k.text.replace(/\{(\w+)\}/g, (_, a) => `<kbd>${g.inp.label(a)}</kbd>`), sec); }
  /** So many of something, for a moment. */ count(n: number) { this.g.ui.hint(BOS[Math.min(n, BOS.length - 1)] + '.', 1.7); }
  /** What lies beside the atlas. */ get paper() { for (const s of this.side.values()) { const c = s.paper?.(); if (c) return c; } return null; }
  /** What the notebook has: a tale stands in it from the moment it was noticed. */
  notes(): { title: string; text: string; done: boolean }[] { const far = [...this.side.values()].flatMap(q => q.notes?.() ?? []); if (!this.g.s.flags.open) return far; const c = this.g.ctx() as TC; const had = Object.keys(this.g.s.flags); return [...TALES.filter(t => BUILT.includes(t.id) && had.some(k => k.startsWith(`t_${t.id}_`) || k === `w_${t.id}_odd`)).map(t => ({ title: t.title, text: t.note(c), done: +(c.f['tale_' + t.id] ?? 0) > 0 })), ...far]; }
  clock(h0: number, h1: number) { for (const s of this.side.values()) s.clock?.(h0, h1); }
  tick(dt: number) {
    const g = this.g, q = this.seen, talking = g.state === 'talk' && (!q || g.talkId === 'you'); while (this.due.length && (!talking || g.ui.saying !== this.due[0].at)) this.show(this.due.shift()!.n);
    this.film = false; this.voice = '';
    for (const s of this.side.values()) s.tick(dt); if (!q || !talking) return;
    /* who walks beside you speaks from off the picture, unless they really stand there */ const a = g.ui.told ? null : g.w.actors.by.get(g.speaker), by = a && Math.hypot(a.x - g.pl.p.x, a.z - g.pl.p.z) < 5 && Math.abs(a.y - g.pl.p.y) < 1.2, s = by ? null : this.side.get(q.id)!.shot?.(q.beat); g.hidePl = !!s?.alone; this.film = !!s; if (by && this.side.get(q.id)!.turns?.() !== false) this.voice = g.speaker; if (!s) { g.cutCam = null; return; }
    /* the words lie over the lower third and the answers over the left: what is looked at goes a little up and to the right */ const d = s.l.clone().sub(s.p), k = d.length() * Math.tan((s.f * Math.PI) / 360), r = new THREE.Vector3(-d.z, 0, d.x).normalize(); s.l.addScaledVector(r, -k * 0.24).setY(s.l.y - k * 0.24); g.cutCam = { ...s, k: 5 }; g.ui.optsLeft(true);
  }
  reset() { if (this.seen) this.g.hidePl = false; this.seen = null; this.due.length = 0; this.listT = this.onT = 0; this.live.id = ''; for (const s of this.side.values()) s.reset(); }
}
