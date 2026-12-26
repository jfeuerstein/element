import * as THREE from 'three';
import { clamp, damp, lerp } from '../../../core/math';
import type { Game } from '../../../game/game';
import { helped } from '../../../game/haul';
import { barge, beside, MOOR, path } from '../places/gullet';
import { AHEAD, Course, PARTS, ROCK } from './course';
import { Crew } from './crew';
import { CATCH } from './hurdles';
import { type Say, Voice } from './voice';
/** The haul up the gorge: one key, a knock, sixteen people. What happens where is in `course.ts`, the rule in `src/game/haul.ts`, the bodies and the rope in `crew.ts`; here are the picture, the sound and the hands. Whoever calls it knows only this:
 * It begins with the loop over the player's shoulder. It ends when the barge is up, or at one of two rests on the way, or because somebody walked off when they were needed (`PARTS`). `say` shows what is overheard, under the picture. The return value is the part that comes next; 3 when the barge is up. */
export interface Haul { say: Say; /** in the dark: whoever is a person of their own at the rests goes into the rope, and out of it again. `n`: the part that comes next, when one has just ended */ dark(n?: number): void; /** where it was left */ part?: number; /** a second barge, on another day */ again?: boolean }
export const UP = PARTS.length;
type Act<T> = Generator<number | (() => boolean), T>;
type View = { p: THREE.Vector3; l: THREE.Vector3; f: number };
type Offer = { x: number; y: number; z: number; r: number; label: string; fn: () => void; pri?: number };
const V = (q: { x: number; y: number; z: number }, up = 0) => new THREE.Vector3(q.x, q.y + up, q.z), DARK = '#1d1820', STEP = 1 / 120;
const look = (s: number, off: number, up: number, s2: number, off2: number, up2: number, f: number): View => ({ p: V(beside(s, off, up)), l: V(beside(s2, off2, up2)), f }), walk = (s: number, off: number, up: number, s2: number, off2: number, up2: number, f: number): View => ({ p: V(path(s, off), up), l: V(path(s2, off2), up2), f });
/** From where each moment is seen. `s` is where you are. */
const EYES: Record<Course['look'] | 'near', (s: number, b: number) => View> = {
  /** where the falls are: nearer, so that one sees when the shoulders in front go down */ near: s => walk(s - 2.7, 1.75, 1.75, s + 4.6, -0.05, 1.05, 42),
  back: s => walk(s - 4.7, 3.1, 2.3, s + 4.4, -0.1, 0.95, 47), face: s => walk(s + 7.1, 1.7, 1.25, s + 3.4, -0.12, 1.12, 34), bend: s => look(s + 13, 4, 10, s - 9, -3, 2.6, 44), fall: s => walk(s - 3.1, 2.3, 0.8, s + 1.2, -0.1, 0.55, 50), rock: (_, b) => look(b + 21, -1, 6.4, b + 4, -2.6, 0.8, 42),
};
/** Where one climbs down to push the barge off, and how it lies across the stream there. */
const PUSH = CATCH.s, ASKEW = { off: -4.9, yaw: 0.3 };
/** The menus stay open to whoever is in the middle of work like this. True as long as one is open, and the work stands still. */
export function menus(g: Game) {
  const I = g.inp; let paused = false, was = false, had = false /* the browser takes the first Escape for itself, to let go of the mouse */;
  return () => { team.busy = 0.6; if (g.state === 'menu') return true; if (I.down('pause') && I.down('map') && I.down('journal')) return false /* nobody holds all three: the keys have just been forgotten after a talk (`Input.flush`) and not been read again; on a fast screen a picture comes in between */; if (paused && g.state === 'play') { paused = false; g.state = 'cine'; g.ui.letterbox(true); } const k = !I.locked && had ? 'pause' : (['pause', 'map', 'journal'] as const).find(a => I.down(a)), hit = k && !was; was = !!k; had = I.locked; if (g.state === 'cine' && hit) { paused = true; g.state = 'play'; if (k === 'pause') g.pause(); else if (k === 'map') g.openMap(); else g.openJournal(); return true; } return false; };
}
/** What the rope is doing while nobody plays a scene with it, and what one can do with it on foot. One rope, one crew: side.ts asks once a frame. */
export const team = {
  crew: null as Crew | null, /** what is being played, for the tools */ course: null as Course | null, busy: 0, /** the barge hangs on the rock and waits for you */ hung: null as null | { x: number; y: number; z: number; label: string; push(): void }, /** what has to be put away if somebody is called away in the middle */ undo: null as null | (() => void), /** what is being worked at the lock, for the tools (play/lock.ts) */ lock: null as unknown,
  get(g: Game) { return (this.crew ??= new Crew(g)); },
  /** `part`: which part comes next, or null when there is nobody at the rope. */
  tick(g: Game, dt: number, part: number | null, day: boolean) {
    if (this.busy > 0) { this.busy -= Math.max(dt, 1e-3); if (this.busy <= 0) { if (g.state !== 'play') { this.busy = 0.3; return; } /* whoever played it was sent somewhere else in the middle */ this.hung = this.course = null; this.undo?.(); g.rope = g.cutCam = null; g.ui.letterbox(false); g.ui.hush(false); g.ui.say(''); this.crew?.hide(); const a = g.s.ally && g.w.actors.by.get(g.s.ally); if (a) a.hide = false; } return; }
    const p = g.pl.p, s = part === null ? 0 : PARTS[part].from + AHEAD, q = path(s), d = Math.hypot(p.x - q.x, p.z - q.z); if (part === null || d > 260) { if (this.crew && this.crew.mode !== 'away') { this.crew.hide(); if (part === null || part === 0) barge.line(true); } return; }
    const c = this.get(g); if (c.left > 0) c.pump(); /* whoever is ready is there at once, while you are still far off: so nobody has to be handed to the drawing all in one picture */ barge.line(part === 0); c.rest(dt, PARTS[part].from, p, day, part > 0, part === 2 ? 1 : 0);
  },
  uses(U: Offer[]) { const q = this.hung; if (q) U.push({ x: q.x, y: q.y, z: q.z, r: 3.2, label: q.label, fn: () => this.hung?.push(), pri: 3 }); },
  reset(g: Game) { this.busy = 0; this.hung = null; this.undo?.(); g.rope = null; this.crew?.drop(); this.crew = null; },
};
/** Where your loop lies at the rest before a part: x, z, yaw, y. */
export const loopAt = (part: number): [number, number, number, number] => { const q = path(PARTS[part].from + AHEAD, 0.2); return [q.x, q.z, q.ry, q.y]; };

export function* haul(g: Game, o: Haul): Act<number> {
  const I = g.inp, w = g.w, crew = team.get(g), c = new Course(o.part ?? 0, o.again), h = c.h, /** whoever walks along just now */ mate = () => (g.s.ally ? w.actors.by.get(g.s.ally) : undefined), wood = (x: number, y: number, z: number) => w.ph.ground(x, z, y + 0.4, 0.8).col?.surf === 'wood';
  let last = w.time, acc = 0, bump = 0, down = 0, fallen = 0, knock = 0, view: Course['look'] | '' = '', idle = 0, told = 0, breath = false, roar = 0, off = 0.4, yaw = 0, wet = 0, slow = 1; const ear = new THREE.Vector3();
  const halt = menus(g);
  const time = () => { const dt = Math.min(0.1, Math.max(0, w.time - last)); last = w.time; team.busy = 0.6; voice.tick(dt); return dt; }, voice = new Voice(o.say, t => { g.ui.hush(!!t); g.ui.say(t); }), help = (t: string) => voice.help(t);
  const my = () => h.here + 0.55, side = () => -0.08 + 0.46 * h.me.side, mine = new THREE.Vector3(); let stay = 0, close = 0, lean0 = false;
  const set = () => { const s = h.fall?.let ? stay : my(), q = path(s, side()); mine.set(q.x, q.y, q.z); g.pl.place(q.x, q.y + 0.02, q.z, q.ry); return s; };
  const show = (dt: number, on = true) => { const s = on ? set() : my(); crew.show(dt, { x: h.x, b: h.b, v: h.v, pull: h.pull, folk: h.folk, stuck: h.stuck, down, bump, you: { on, lean: h.me.lean, steps: h.me.steps, side: h.me.side, s, pull: h.pull, stick: o.again }, knock: h.lead || h.stuck ? -1 : knock, bargeAt: { off, yaw } }, n => (h.out === n ? 0.7 : 0)); knock = 0; };
  const eye = (k = 6) => { const near = c.look === 'back' && h.path.loud(h.here) > 0.4, e = EYES[near ? 'near' : c.look](h.fall?.let ? stay : my(), h.b); close = near ? 2 : Math.max(0, close - 1 / 90); g.cutCam = { ...e, k: view !== c.look ? 1e3 : close > 0 ? 2.2 : k }; view = c.look; };
  const steps = (dt: number) => { for (const q of [...crew.people, null]) { const f = q ? q.feet : crew.feet; if (!f.down) continue; const p = q ? V(path(q.s, q.off)) : mine; if (p.distanceTo(mine) < 26) g.au.play(wood(p.x, p.y, p.z) ? 'step-wood' : 'step-stone', p.x, p.y, p.z, q ? 0.62 : 0.8); } const loud = h.path.loud(h.here); if (loud > 0 && (roar -= dt) < 0) { roar = 0.8; g.au.play('falls', undefined, undefined, undefined, loud); } };
  const heard = () => { ear.copy(mine); for (const e of h.events) { const [x, y, z] = [mine.x, mine.y, mine.z]; if (e.what === 'knock' && e.v > 0) { knock = 1; const q = path(crew.rin.s, -1); g.au.play('iron', q.x, q.y + 1, q.z, e.v); breath = true; } else if (e.what === 'knock') { breath = true; if (o.again && lean0) g.au.play('iron', x, y + 1, z, 0.9); } else if (e.what === 'in' && e.v > 0.5) g.au.play('strain', x, y, z, 0.5 * e.v); else if (e.what === 'late' || e.what === 'early' || e.what === 'held') { bump = 0.5 * e.v; g.au.play('cloth', x, y, z, 0.6); } else if (e.what === 'slip') { bump = 1; g.au.play('step-sand', x, y, z, 1.2); w.fx.splash(x, y + 0.05, z, 0.35); } else if (e.what === 'fall') { bump = 1; stay = my(); g.au.play('land', x, y, z, 0.9); g.au.play('strain', x, y, z, 1.6); voice.say('rope_fall'); } else if (e.what === 'let' || e.what === 'caught') { stay = my(); voice.done(); if (e.what === 'caught') voice.say('rope_miss'); } } h.events.length = 0; };
  team.course = c;
  try {
    // the loop goes over the shoulder in the dark
    g.fade(1, DARK); g.ui.letterbox(true); yield 0.55; yield () => { team.busy = 0.6; return !crew.pump(8); /* it is dark */ };
    g.seated = false; o.dark(); barge.line(false); g.rope = crew.me; crew.feet.set(my()); for (const q of crew.people) q.feet.set(h.at(q.loop) + 0.55); time(); show(1 / 60); eye(); yield 0.2; g.fade(0, DARK); last = w.time;
    for (;;) {
      yield () => {
        if (halt()) return false; const dt = time(), key = I.label('fwd'), lean = (lean0 = I.down('fwd') || I.vy > 0.4), beat = g.set.rhythm;
        for (acc += dt; acc >= STEP; acc -= STEP) { slow = damp(slow, h.done ? 0 : 1, 3, STEP); const k = beat ? { lean, rock: I.down('left') || I.vx < -0.4, river: I.down('right') || I.vx > 0.4 } : helped(h, lean); lean0 = k.lean; c.step(STEP, k); heard(); }
        // what the hands have to know, and nothing beyond it
        idle = lean ? 0 : idle + dt; if (!told && h.beat.n >= 2 && voice.left <= 0) { told = 1; if (!beat) help(`Hold ${key}, and you pull with the others.`); else if (c.part === 0 || o.again) help(h.lead ? `You have the stick: ${key} to knock. They lean when you do. Let go, and they breathe.` : `Hold ${key} on the knock. Let go when it is quiet.`); else idle = 0; } else if (told && idle > 7 && h.path.loud(h.here) < 0.5) { idle = 0; help(!beat ? `Hold ${key}.` : h.lead ? `Nobody knocks any more. They lean when you lean: ${key}.` : `Hold ${key} on the knock. Let go when it is quiet.`); } if (h.path.wet(h.here + 2.4) && !wet && beat) { wet = 1; help(`Wet stone. ${I.label('left')} and ${I.label('right')}: walk where it is dry.`); }
        // down, and up again
        bump = damp(bump, 0, 5, dt); if (h.fall) { fallen += dt; if (!h.fall.let && fallen > 0.5 && voice.left <= 0 && beat) help(`Let go of ${key}.`); down = damp(down, fallen > (h.fall.let ? 1.9 : 9) ? 0 : 1, 6, dt); if (h.fall.let) { if (fallen > 2.2) stay = damp(stay, my(), 2.4, dt); if (fallen > 3.6) { fallen = 0; c.up(); voice.soon('rope_up', 1.8); } } } else down = damp(down, 0, 5, dt);
        if (breath && h.t - h.beat.at > h.beat.len * 0.5) { breath = false; g.au.play('heave', mine.x, mine.y, mine.z, 0.4 + 0.8 * h.one); }
        const e = c.says.shift(), a = mate(); if (a) a.hide = true; if (e === 'rope_free') voice.soon(e, 3.6); else if (e) voice.say(e); show(dt); steps(dt); eye(); return h.done || h.stuck;
      };
      if (!h.stuck) break; const went = yield* rock(); if (!went) return 2;
    }
    g.ui.hush(false); g.ui.say(''); if (!o.again && c.part < UP - 1) { yield* g.cut(() => { team.busy = 0; g.rope = null; g.cutCam = null; g.camSnap = 0; g.ui.letterbox(false); /* at the first rest one stands where the others sit down, at the second in front of whoever looks after the straps */ const q = path(my() + (c.part ? 1.1 : -2.3), -0.2); g.pl.place(q.x, q.y + 0.05, q.z, q.ry); g.yaw = q.ry + Math.PI; g.pitch = -0.08; team.course = null; o.dark(c.part + 1); }, DARK); return c.part + 1; }
    yield* glide(); return UP;
  } finally { g.rope = null; team.hung = team.course = null; team.busy = 0; crew.hide(); const a = mate(); if (a) a.hide = false; g.ui.hush(false); g.ui.say(''); }

  /** The barge lies across the stream and on a rock. The others hold it; somebody has to go back along the rope, past all of them, and that is whoever is in the last loop but the dead. True when it is free. */
  function* rock(): Act<boolean> {
    let t = 0, pushed = false, gone = false, here = false; g.au.play('strain', mine.x, mine.y, mine.z, 2);
    yield () => { if (halt()) return false; const dt = time(); t += dt; const u = clamp(t / 1.5), k = u * u * (3 - 2 * u); off = lerp(0.4, ASKEW.off, k); yaw = lerp(0, ASKEW.yaw, k); if (u >= 1 && !here) { here = true; const q = beside(CATCH.s, CATCH.off(CATCH.s), 0.2); w.fx.splash(q.x, q.y, q.z, 1.6); g.au.play('land', undefined, undefined, undefined, 1); g.au.play('strain', undefined, undefined, undefined, 2); } const e = c.says.shift(); if (e) voice.say(e); h.step(dt, { lean: false, rock: false, river: false }); show(dt); eye(); return t > 5; };
    yield* g.cut(() => { g.rope = null; g.cutCam = null; g.camSnap = 0; g.ui.letterbox(false); const q = path(my(), 0.1); g.pl.place(q.x, q.y + 0.05, q.z, q.ry + Math.PI); g.yaw = q.ry; g.pitch = -0.1; show(1 / 60, false); }, DARK); g.state = 'play'; team.busy = 0.6 /* it ran out while it was dark */; g.ui.hint('Follow the rope back to the barge.', 7); voice.read = 2.6; team.hung = { ...path(PUSH, 0.6), label: 'Push the barge off the rock', push: () => { pushed = true; g.state = 'cine'; } }; const at = path(PUSH, 0.6), s0 = path(my()); let came = false;
    yield () => { const dt = time(); if (g.state === 'menu') return false; h.step(dt, { lean: false, rock: false, river: false }); h.events.length = 0; show(dt, false); const p = g.pl.p, d = Math.hypot(p.x - at.x, p.z - at.z), e = Math.hypot(p.x - s0.x, p.z - s0.z); { /* those whom one walks past, one in each third of the way */ const u = 1 - d / Math.hypot(at.x - s0.x, at.z - s0.z); if (u > 0.06 && u < 0.8) voice.say('rope_back', Math.min(2, Math.floor(u * 3.6))); } const a = mate(); if (a && !came) { a.hide = d >= 24; if (d < 24) { came = true; const q = path(PUSH - 2.2, -0.4); w.actors.place(a, q.x, q.y, q.z, q.ry); } } gone = d > 130 && e > 60; return pushed || gone; };
    team.hung = null; if (gone) { team.busy = 0; g.ui.hint('They have tied the barge up again. It waits at the second mooring.', 7); g.rope = null; return false; }
    // each in their own way; whoever is alone has a shoulder, and the knock from far up the path
    g.state = 'cine'; g.ui.letterbox(true); const ally = mate(), s1 = PUSH, q1 = beside(s1 - 0.1, CATCH.off(s1) + 0.12, CATCH.top), need = ally ? 1 : 3, bow = V(beside(s1, CATCH.off(s1) + 1.3, 0)); let done = 0, tt = 0, beat = 0, was = false, press = -9, free = 0, cast = false, caught = false; const push = { ...crew.me, l: [-0.35, 0] as [number, number], r: [-0.62, 0] as [number, number], left: false, down: 0, lean: 0.3, way: 0 };
    g.pl.place(q1.x, q1.y + 0.02, q1.z, q1.ry - Math.PI / 2); g.rope = push; if (ally) { /* up on the edge of the path, where one sees what they do */ const q = path(PUSH - 0.6, 0.95); ally.hide = false; w.actors.place(ally, q.x, q.y, q.z, q1.ry - Math.PI / 2); } help(`Lean on it with ${I.label('fwd')}.`);
    yield () => {
      if (halt()) return false; const dt = time(), lean = I.down('fwd') || I.vy > 0.4; tt += dt; beat += dt; if (beat > 1.7) { beat = 0; g.au.play('iron', undefined, undefined, undefined, 0.35); if (!was) idle += 1; } if (lean && !was) press = tt; if (((!lean && was && tt - press > 0.3) || (!g.set.rhythm && lean && tt - press > 0.9)) && !free) { done++; voice.done(); if (!ally) voice.say('rope_push'); press = tt; g.au.play('strain', undefined, undefined, undefined, 1.4); w.fx.splash(bow.x, bow.y, bow.z, 0.7); } was = lean; push.lean = damp(push.lean, lean ? 1 : 0.3, 9, dt); push.t += dt; if (idle > 4) { idle = 0; done++; }
      if (ally && !ally.hide) { const a = ally; if (!cast) { a.yaw = q1.ry - Math.PI / 2; } if (done >= need && !cast) { cast = true; a.cast = 1; voice.done(); own(a.who.id, bow); } if (cast && free < 1.5) voice.say('rope_push'); if (cast && a.who.id === 'wick' && free < 2.5) { /* the claw flies to the bow and draws it up the river; its line is there as long as it pulls */ const q = beside(h.b, off, 1.9), k = q.ry + yaw, u = clamp(free / 0.3), from = V({ x: a.x + 0.4 * Math.sin(a.yaw), y: a.y + 1.25, z: a.z + 0.4 * Math.cos(a.yaw) }); w.fx.line(from, V({ x: lerp(from.x, q.x + 6.9 * Math.sin(k), u), y: lerp(from.y, q.y, u) + 1.2 * Math.sin(u * Math.PI), z: lerp(from.z, q.z + 6.9 * Math.cos(k), u) })); if (u >= 1 && !caught) { caught = true; g.au.play('strain', q.x, q.y, q.z, 1.2); } } else if (caught) { caught = false; w.fx.line(null); } }
      if (done >= need && !free) free = 1e-3; if (free) free += dt; const loose = clamp((free - (ally ? 0.7 : 0)) / 1.8), k = loose * loose * (3 - 2 * loose), give = 0.05 * done * (1 - k); yaw = lerp(ASKEW.yaw - give, 0, k); off = lerp(ASKEW.off + give * 4, 0.4, k); h.step(dt, { lean: false, rock: false, river: false }); h.events.length = 0; g.pl.place(q1.x, q1.y + 0.02, q1.z, q1.ry - Math.PI / 2); show(dt, false); g.cutCam = { ...look(PUSH + 5.8, CATCH.off(PUSH) + 1.9, 2.3, PUSH - 1.2, CATCH.off(PUSH) + 0.7, 2.0, 48), k: tt < 0.1 ? 1e3 : 5 }; return free > 2.8;
    };
    yield* g.cut(() => { off = 0.4; yaw = 0; if (ally) { ally.hide = true; ally.cast = 0; w.fx.line(null); } g.rope = crew.me; crew.feet.set(my()); c.free(); view = ''; show(1 / 60); eye(); }, DARK); idle = 0; return true;
  }
  /** What each of them does about a rock. */
  function own(id: string, at: THREE.Vector3) { const F = w.fx; if (id === 'dao') { F.pillar(at.x, at.y - 0.6, at.z, 1.5, 'stone', 6); g.au.play('rise-earth', at.x, at.y, at.z); } else if (id === 'tavik') { F.pillar(at.x, at.y - 0.4, at.z, 1.6, 'ice', 6); g.au.play('rise-water', at.x, at.y, at.z); } else if (id === 'hanzei') { for (let i = 0; i < 5; i++) F.puff(at.x + (i - 2) * 0.5, at.y + 0.3, at.z, 5, 0xf2ece0, { up: 2.4, s: 0.5, life: 1.4 }); g.au.play('rise-fire', at.x, at.y, at.z); } else g.au.play('grapple', at.x, at.y, at.z); }
  /** The front of the rope is at the end of the path, and the barge comes up by itself. */
  function* glide(): Act<void> { let t = 0, spoken = false; const from = h.b, x = o.again ? PARTS[2].to + AHEAD + 20.6 : h.x, b0 = o.again ? PARTS[2].to : from, S = 9; if (o.again) { g.fade(1, DARK); yield 0.55; h.x = x; h.b = b0; }
    else { g.fade(1, DARK); yield 0.45; } h.v = 0; view = ''; yield () => { const dt = time(); h.pull = 0; h.me.lean = 0; for (const f of h.folk) f.lean = damp(f.lean, 0, 3, dt); const u = clamp(t / S); h.b = b0 + (MOOR[2] - b0) * (1 - (1 - u) ** 2.2); t += dt; show(dt); { /* the ground takes its colour from the barge as well: it is what they have all been walking for */ const q = beside(h.b, 0); g.sv.update(dt, q.x, q.z); } g.cutCam = { ...look(778, -2.5, 6.2, 726 + 16 * u, -1.5, 0.8, 42), k: t < 0.1 ? 1e3 : 3 }; if (t > 0.3) g.fade(0, DARK); if (t > S - 4.5 && !spoken) { spoken = true; voice.say(o.again ? 'rope_again_done' : 'rope_done'); } return t > S + 1.6; }; }
}
