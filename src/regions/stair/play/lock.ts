import * as THREE from 'three';
import { clamp, damp, lerp } from '../../../core/math';
import { trueAt } from '../../../core/origin';
import type { Game } from '../../../game/game';
import type { Pull } from '../../../models/pull';
import { PEG } from '../../../models/pull';
import type { FirstLife } from '../places';
import { water } from '../places';
import { type Cargo, LOADS, Work } from './chamber';
import { menus, team } from './haul';
import { Rods } from './rods';
import { type Say, Voice } from './voice';
import { EYE, GATE, inLock, LOCK, type Spot } from './where';
/** The lock of the First as it is worked: two square pegs under two arrows, a rope, and two hands. The rule is in `chamber.ts`; the gates, the water and the boats are the real ones (places/first.ts, places/water.ts). Whoever stands on the wall waves to one of the boats below, walks to the pegs, lets the water out, takes the boat in on its rope, and lets the water in again; while it rises the rope goes slack, and wants to be taken in. */
export interface Lock {
  /** Whoever goes up: 0 onions, 1 chair, 2 sheets, or what lies there at night; nobody the first time. */ who: number | 'boat' | null; /** the first one of the day: the lock still stands open below */ open?: boolean; /** The water moves on by itself for as long as it takes, all in one moment: only in the dark. */ on(till: () => boolean): void;
  /** What is overheard. The first time: the windle was on the wrong peg, the gate opens. From the three of the day: it comes, it has bumped, it is up. */ say: Say; /** the boat of the night */ dark?: Craft;
}
/** A boat, for whoever works the lock. */
export interface Craft { /** in the frame of the First */ spot(): [x: number, z: number, ry: number]; come(): void; /** it lies in the chamber and waits for the water */ inside(): boolean; leave(): void; tow(k: number): void; sway(x: number, roll: number): void; /** where its rope is made fast: across, up, along */ cleat: [number, number, number] }
type Act<T> = Generator<number | (() => boolean), T>;
export const seen = ([p, l]: readonly [Spot, Spot], f = 46) => ({ p: new THREE.Vector3(p[0], p[3], p[1]), l: new THREE.Vector3(l[0], l[3], l[1]), f });
const CARGO: Cargo[] = ['onions', 'chair', 'sheets'], DARK = '#1d1820', HEMP = new THREE.Color(0xb89a68), IRON = new THREE.Color(0x4c4a4a), GRIP = new THREE.Color(0x8a6238), v3 = (q: Spot) => new THREE.Vector3(q[0], q[3], q[1]), at = (x: number, z: number, y: number) => v3(inLock(x, z, y));
/** One of the three of the day. */
export const craft = (L: FirstLife, i: number): Craft => ({ spot: () => L.run.spot(i), come: () => L.run.call(i), inside: () => L.run.inside(i), leave() {}, tow: k => { L.run.tow = k; }, sway: (x, roll) => { L.run.sway = { i, x, roll }; }, cleat: i ? [-1.4, 0.7, 2] : [-1.8, 1.1, 4] });
/** True when it is done; false when whoever stood at the pegs has walked off. */
export function* lock(g: Game, L: FirstLife, o: Lock): Act<boolean> {
  const I = g.inp, w = g.w, C = () => water.chamber(1), n = o.who, boat = n === null ? null : n === 'boat' ? o.dark! : craft(L, n), work = new Work(n === null ? null : LOADS[n === 'boat' ? 'boat' : CARGO[n]]), rods = new Rods(60), halt = menus(g), me: Pull = { lean: 0, l: [0, 0], r: [0, 0], down: 0, way: 0, look: 0, t: 0, crank: { at: 1, turn: 0, on: 0 }, tug: 0 }, S = GATE.work, low = () => water.level(0), new_ = n === null || !g.s.flags.st_g1;
  const keys = { up: I.label('left'), down: I.label('right'), rope: I.label('back') }; let last = w.time, roar = 0, foam = 0, idle = 0, turned = 0, told = new Set<string>(), called = false, lay = false, stood = 0, tint = 0;
  const time = () => { const dt = Math.min(0.1, Math.max(0, w.time - last)); last = w.time; voice.tick(dt); return dt; }, voice = new Voice(o.say, t => { g.ui.hush(!!t); g.ui.say(t); }), /** what the one in the boat says; the boat without a lamp says nothing */ calls = (e: 'gate_come' | 'gate_bump' | 'gate_up') => { if (typeof n === 'number') voice.say(e, n); }, help = (id: string, t: string) => { if (told.has(id) || voice.left > 0) return; told.add(id); voice.help(t); };
  /** The rope from the hands over the edge of the wall down to the boat, and the windle on its peg. */
  const things = () => {
    const y = LOCK.top; rods.begin(S[0], S[3], S[1]); const wall = (x: number, up: number, z: number) => at(x, z, y + up);
    if (me.crank && g.rope) { const x = LOCK.edge - 1.4 - PEG.side * me.crank.at, z = 71.4 + 0.3, a = me.crank.turn, hub = wall(x, PEG.up, z), out = wall(x, PEG.up, z + 0.1), end = wall(x - PEG.arm * Math.cos(a), PEG.up + PEG.arm * Math.sin(a), z + 0.1), grip = wall(x - PEG.arm * Math.cos(a), PEG.up + PEG.arm * Math.sin(a), z + 0.34); rods.rod(hub, out, 0.075, IRON); rods.rod(out, end, 0.05, IRON); rods.rod(end, grip, 0.05, GRIP); }
    if (boat && called) { const [bx, bz, r] = boat.spot(), c = boat.cleat, i = boat.inside() || bz < 78; if (i && bz > 47) { const f = water.chamber(1).y, h = Math.max(f, 0), b = at(bx + c[0] * Math.cos(r) + c[2] * Math.sin(r), bz - c[0] * Math.sin(r) + c[2] * Math.cos(r), h + c[1]), edge = at(LOCK.edge + 0.04, lerp(70.2, clamp(bz + c[2], 58, 70), 0.35), y + 0.05), rig = g.rig; let hand = at(LOCK.edge - 0.7, 70.6, y + 0.12); if ((me.tug ?? 0) > 0.4 && g.rope) { rig.hL.updateWorldMatrix(true, false); hand = trueAt(new THREE.Vector3().setFromMatrixPosition(rig.hL.matrixWorld)); const k = rig.hR; k.updateWorldMatrix(true, false); const q = trueAt(new THREE.Vector3().setFromMatrixPosition(k.matrixWorld)); rods.rod(hand, q, 0.045, HEMP); const e = at(LOCK.edge - 1.9, 72.4, y + 0.04); rods.rope(q, e, 0.045, HEMP, 0.25, 6); } else rods.rod(hand, at(LOCK.edge - 0.9, 70.9, y + 0.04), 0.045, HEMP); rods.rope(hand, edge, 0.045, HEMP, 0, 2); rods.rope(edge, b, 0.045, HEMP, Math.min(3.2, 0.1 + work.slack * 0.75), 14); } }
    rods.end();
  };
  const undo = () => { if (team.undo !== undo) return; team.undo = team.lock = null; delete C().hand; boat?.tow(0); boat?.sway(0, 0); L.run.sway = null; rods.drop(); g.rope = null; }; team.undo?.(); team.undo = undo; team.lock = { work, chamber: C, boat, who: n };
  /** Whoever walks along has a place of their own, beside the post, and looks on. A gate waits for everybody who stands over it, and at the pegs nobody would know what it waits for. */
  const mate = () => { const a = g.s.ally ? w.actors.by.get(g.s.ally) : undefined, q = at(LOCK.edge - 3.3, 69.4, LOCK.top); if (a) { a.hide = false; a.run = 0; w.actors.place(a, q.x, q.y, q.z, S[2] - Math.PI / 2); } };
  /** From behind the shoulder down into the chamber, the lower the lower the water stands. */
  const eye = (dt: number, first = false) => { const k = clamp((C().y - low()) / Math.max(1, water.level(1) - low())), e = { p: at(LOCK.edge - 0.75, 77.3, LOCK.top + 2.75), l: at(LOCK.edge + (n === null ? 1.4 /* Kip stands by */ : 3.4), 63, lerp(LOCK.top - 5, LOCK.top - 1.6, k)), f: 56 }; void dt; g.cutCam = { ...e, k: first ? 1e3 : 2.5 }; };
  try {
    g.seated = false; w.sc.add(rods.mesh); C().hand = 0;
    if (boat && n !== 'boat') { // whoever is waved to, comes
      const p = v3(GATE.wave), [bx, bz] = boat.spot(), b = at(bx, bz, low() + 1), d = Math.atan2(b.x - p.x, b.z - p.z), r = new THREE.Vector3(Math.cos(d), 0, -Math.sin(d)), f = new THREE.Vector3(Math.sin(d), 0, Math.cos(d)); let t = 0, rung = false;
      yield* g.cut(() => { g.ui.letterbox(true); g.pl.place(p.x, p.y, p.z, d); mate(); if (o.open) { L.turn({ kind: 'lock', n: 1 }, false); o.on(() => C().low > 0.98); } else { L.turn({ kind: 'lock', n: 1 }, true); delete C().hand; o.on(() => C().high > 0.98); C().hand = 0; } me.crank = undefined; me.wave = 0; g.rope = me; g.cutCam = { p: p.clone().addScaledVector(f, -2.7).addScaledVector(r, -0.95).setY(p.y + 2.1), l: b.clone().lerp(p, 0.12), f: 44, k: 1e3 }; last = w.time; }, DARK);
      yield () => { if (halt()) return false; const dt = time(); t += dt; me.t += dt; me.wave = damp(me.wave ?? 0, t > 0.3 && t < 2.6 ? 1 : 0, 7, dt); if (t > 1.3 && !rung) { rung = called = true; boat.come(); g.sv.reveal(b.x, b.z, 26); g.au.play('bell', b.x, b.y, b.z, 0.5); calls('gate_come'); w.fx.splash(b.x, low(), b.z, 0.8); } return t > 3.2; };
      me.wave = undefined; g.rope = null;
    }
    for (let there = n === null || n === 'boat' || !new_ /* whoever has done it once is at the pegs with the wave */; ; there = false) {
      if (!there) { // on foot along the wall to the pegs
        g.ui.letterbox(false); g.cutCam = null; g.camSnap = 0; g.state = 'play'; team.busy = 0.6; let on = false, gone = false; const q = v3(S); team.hung = { x: q.x, y: q.y, z: q.z, label: 'Put the windle on the peg', push: () => { on = true; g.state = 'cine'; } };
        yield () => { team.busy = 0.6; if (g.state === 'menu') return false; time(); if (boat) C().hand = 0; things(); const p = g.pl.p; gone = Math.hypot(p.x - q.x, p.z - q.z) > 75; return on || gone; };
        team.hung = null; if (gone) { L.run.put(L.run.state.map(s => s === 2)); return false; }
      }
      yield* g.cut(() => { g.state = 'cine'; g.ui.letterbox(true); g.pl.place(S[0], S[3] + 0.02, S[1], S[2]); mate(); if (n === null) { L.turn({ kind: 'lock', n: 1 }, false); delete C().hand; o.on(() => C().low > 0.98); C().hand = 0; } if (n === 'boat' && !told.size) { L.turn({ kind: 'lock', n: 1 }, true); delete C().hand; o.on(() => C().high > 0.98); C().hand = 0; } me.crank = { at: 1, turn: 0, on: 0 }; me.tug = 0; g.rope = me; eye(0, true); things(); last = w.time; }, DARK);
      let away = false, lost = 0; stood = 0;
      yield () => {
        if (halt()) return false; const dt = time(), c = C(), stick = I.vx, k = { up: I.down('left') || stick < -0.4, down: I.down('right') || stick > 0.4, rope: I.down('back') || I.vy < -0.4 }, any = k.up || k.down || k.rope, aboard = !!boat && called && boat.inside(); lay ||= aboard; stood += dt; idle = any ? 0 : idle + dt; if (idle > 8) { idle = 0; told.delete('pegs'); told.delete('rope'); }
        if (n === 'boat' && !called && c.low > 0.98) { called = true; boat!.come(); }
        // which way the gates go is up to the peg; they swing by themselves, and only then the water moves
        const want = k.rope ? 0 : k.up && !k.down ? 1 : k.down && !k.up ? -1 : 0; if (want > 0 && !c.want && (n === null || aboard)) L.turn({ kind: 'lock', n: 1 }, true); else if (want < 0 && c.want) L.turn({ kind: 'lock', n: 1 }, false);
        const swings = c.want ? c.low > 0 : c.high > 0, right = want > 0 ? c.want === 1 : want < 0 && c.want === 0; c.hand = work.step(dt, k, swings ? { up: 0, down: 0 } : { up: water.level(1) - c.y, down: c.y - low() }, aboard, aboard || (!!boat && called && c.low > 0.5)); if (swings && right) work.angle -= want * dt * 1.6;
        if (want && !swings && ((want > 0 && !right) || (want < 0 && c.low > 0.9) || (want > 0 && c.high > 0.9))) { if ((lost += dt) > 0.25 && lost < 9) { lost = 10; g.au.play('no'); if (n === null && want < 0 && !told.has('upside')) { told.add('upside'); voice.done(); voice.say('gate_upside'); } } } else if (!want) lost = 0;
        for (const e of work.said.splice(0)) { const [bx, bz] = boat?.spot() ?? [0, 0, 0], q = at(bx, bz, c.y); if (e === 'bump') { g.au.play('land', q.x, q.y, q.z, 1.3); w.fx.splash(q.x, q.y, q.z, 1.4); g.quake(0.12); calls('gate_bump'); } else if (e === 'pull' || e === 'tight') g.au.play('strain', q.x, q.y, q.z, e === 'tight' ? 0.9 : 0.5); }
        if (Math.abs(work.angle - turned) > 0.8) { turned = work.angle; g.au.play('tick', S[0], S[3] + 1, S[1], 2.2); }
        const v = Math.abs(work.v); if (v > 0.12) { if ((roar -= dt) < 0) { roar = 0.8; g.au.play('falls', undefined, undefined, undefined, 0.3 + 0.8 * v); } if ((foam -= dt) < 0) { foam = 0.16; const up = work.v > 0, q = at(LOCK.mid + (Math.random() - 0.5) * 15, up ? 47.4 : 77.4, up ? c.y : low()); w.fx.splash(q.x, q.y, q.z, 0.5 + v); } }
        if (n === null && c.high > 0.02 && !told.has('first')) { told.add('first'); voice.done(); voice.say('gate_first'); }
        if (stood > 0.8 && new_) help('pegs', `${keys.up} and ${keys.down}: the two pegs. Keep holding, and the water moves.`); if (boat && (work.due || (called && !aboard && c.low > 0.5 && stood > 1.2)) && (new_ || work.bumps > 1 || !told.size)) help('rope', `${keys.rope}: take in the rope.`);
        boat?.tow(aboard ? 0 : work.rope); if (aboard) boat!.sway(lerp(0, -2.2, clamp(stood / 3)) + 4.2 * work.x, work.roll); else if (boat && c.high > 0.5) boat.sway(4.2 * work.x * (1 - c.high), 0);
        if (work.v && !tint) { /* the ground takes its colour from the water that goes over it */ tint = 1; const q = at(LOCK.mid, 60, 0); g.sv.reveal(q.x, q.z, 30); }
        me.t += dt * (work.rope > 0.3 ? 1 : 0.25); me.tug = damp(me.tug ?? 0, work.rope, 12, dt); me.crank!.at = damp(me.crank!.at, work.on, 9, dt); me.crank!.turn = work.angle; me.crank!.on = damp(me.crank!.on, want && work.held <= 0 ? 1 : 0, 9, dt); me.look = damp(me.look, me.crank!.on > 0.5 ? 0 : -0.45, 3, dt); g.pl.place(S[0], S[3] + 0.02, S[1], S[2]); things(); eye(dt);
        if (I.down('use') && stood > 0.8 && c.high < 0.5) away = true; return away || (c.high > 0.98 && c.want === 1 && (n === null || lay));
      };
      if (!away) break;
    }
    // it goes out by itself, and somebody looks after it
    { const q = at(LOCK.mid, 26, 0); g.sv.reveal(q.x, q.z, 34); } let t = 0; me.crank = undefined; me.tug = 0; me.wave = 0; boat?.leave(); if (n !== null) { g.ui.hush(false); g.ui.say(''); }
    yield () => { if (halt()) return false; const dt = time(); t += dt; me.t += dt; if (t > 0.8) calls('gate_up'); me.wave = damp(me.wave ?? 0, n !== 'boat' && t > 0.8 && t < 3.6 ? 1 : 0, 7, dt); things(); const z = boat ? Math.max(30, boat.spot()[1]) : 40; g.cutCam = { p: at(LOCK.edge + 0.6, 77.2, LOCK.top + 2.7), l: at(LOCK.mid - 1.5, z, LOCK.top - 1), f: 42, k: 2 }; return t > (n === null ? 3.6 : 6); };
    return true;
  } finally { undo(); team.hung = null; team.busy = 0; g.cutCam = null; g.ui.letterbox(false); g.ui.hush(false); g.ui.say(''); }
}
