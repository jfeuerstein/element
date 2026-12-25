// "Fifteen Minutes": the tide post under Ommi's pole, Low Water Bell in the drowned steeple, the pup that sleeps on its weight, and two lamps that meet across the water.
import * as THREE from 'three';
import { clamp, damp, wrapAngle } from '../../core/math';
import { animBeast, beast } from '../../models/animals'; import type { Rigged } from '../../models/beastmade'; import { heed } from '../../models/beastmove';
import { MATS } from '../../models/kit';
import { loafMove, pupMove } from '../../models/pup';
import { CROWD } from '../../data/cast';
import type { Actor } from '../actors';
import type { Co, Game } from '../game';
import { EARLY, sit } from '../pass';
import type { Seat } from '../pass';
import { Flock } from './flock';
import { Flare, signal } from './lamp';
import { eyes, putter } from './put';
import type { Shot, Side, Tales } from './index';

type Shore = 'pole' | 'stub';
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), S = Math.sin, C = Math.cos;
/** Low water, twice a day, and how far behind it the bell is while somebody sleeps on its weight. */
const LOW = [11.4, 23.4], HIGH = [5.4, 17.4], LATE = 0.25;
/** The steeple stands at (20, 404), turned by 0.5, and leans towards its own +z by 0.13 (places.ts): away from the land, which lies on the side of -z. `up` is a place in it that leans along, `by` one that does not. */
const X0 = 20, Z0 = 404, Y0 = -3.4, TURN = 0.5, LEAN = 0.13, by = (x: number, y: number, z: number) => V(X0 + x * C(TURN) + z * S(TURN), y, Z0 - x * S(TURN) + z * C(TURN)), up = (x: number, y: number, z: number) => by(x, Y0 + y * C(LEAN) - z * S(LEAN), y * S(LEAN) + z * C(LEAN));
/** The beam: its pivot; the weight hangs from its end, and the end from the wall by this much. */
const PIVOT = up(2.05, 11.45, 1.15), OUT = 1.25, FLOOR = 6.2, ALONG = TURN - Math.PI / 2;
/** The way down, on the side of the land: three ledges, then the sea. x along the wall, z where the wall is there. */
const LEDGE = [{ x: -0.55, y: 4.3, z: -1.2, n: 'bellstepA', w: 2.6, d: 1.25 }, { x: 1.7, y: 2.2, z: -1.55, n: 'bellstepB', w: 1.55, d: 1.15 }, { x: -0.6, y: 1.0, z: -1.78, n: 'bellstepC', w: 1.9, d: 1.2 }];
const POST = { x: 110, z: 318 }, POLE = V(98, 0, 300), STUB = V(150, 0, 548), TOSTUB = Math.atan2(150 - 98, 548 - 300), BOAT = { x: 101.6, z: 323.4, ry: 1.72 };
/** Away from that wall, and out along the channel, as turns. */ const toWall = TURN + Math.PI, AWAY = TURN + Math.PI * 1.25;

export function bell(g: Game, T: Tales): Side {
  const w = g.w, sc = w.sc, f = () => g.s.flags, h0 = (x: number, z: number) => w.t.height(x, z), { put, all } = putter(sc);
  // ── things that stand there from the first day
  const postY = h0(POST.x, POST.z), face = Math.atan2(X0 - POST.x, Z0 - POST.z) - Math.PI / 2; // the arm swings between the land and the steeple
  put(q => q.part('tidepost', POST.x, postY, POST.z, face + Math.PI)); w.ph.add({ x: POST.x, z: POST.z, y0: postY - 1, y1: postY + 3.7, hw: 0.3, hd: 0.3, s: 0, c: 1, r: 0.3, climb: false });
  { /* a lantern on the post: at night one finds it, and sees which way the arm lies */ const x = POST.x + S(face) * 0.42, z = POST.z + C(face) * 0.42, y = postY + 2.55; put(q => { q.part('lanternS', x, y, z); q.tube([[POST.x, y + 0.42, POST.z], [x, y + 0.46, z], [x, y + 0.1, z]], 0.018, 0.014, 5, 0x3a3634); }); put(q => q.cyl(0.085, 0.085, 0.2, 8, 0xffb45a, x, y - 0.1, z), sc, MATS.lit); w.lamps.push({ live: true, k: 0.6, x, y: y + 0.6, z, r: 0.2 }); }
  const arm = put(q => q.part('tidearm')); arm.position.set(POST.x, postY + 3.6, POST.z); arm.rotation.order = 'YXZ'; arm.rotation.y = face; arm.translateZ(-0.24);
  const cork = put(q => q.part('tidefloat')); cork.position.set(POST.x + S(face + Math.PI) * 0.53, postY, POST.z + C(face + Math.PI) * 0.53);
  put(q => { q.push(X0, Y0, Z0, TURN, LEAN, 0); q.part('bellyoke', 2.05, 12.75, 1.15, -Math.PI / 2); q.pop(); for (const l of LEDGE) { const p = by(l.x, l.y, l.z); q.part(l.n, p.x, l.y, p.z, toWall); } });
  for (const l of LEDGE) { const p = by(l.x, 0, l.z - l.d / 2 + 0.1); w.ph.add({ x: p.x, z: p.z, y0: l.y - 0.32, y1: l.y, hw: l.w / 2, hd: l.d / 2 + 0.1, s: S(toWall), c: C(toWall), climb: true, surf: 'stone' }); }
  const beam = put(q => q.part('bellbeam')); beam.position.copy(PIVOT); beam.rotation.order = 'YXZ'; beam.rotation.y = ALONG;
  const weight = put(q => q.part('bellweight')), chain = put(q => { for (let i = 0; i < 4; i++) { q.push(0, -0.06 - i * 0.11, 0, i % 2 ? 1.57 : 0); q.box(0.07, 0.13, 0.026, 0x55504c, 0, -0.065, 0); q.pop(); } }), line = put(q => q.cyl(0.018, 0.018, 1, 5, 0xb89f74, 0, -1, 0)), buoy = put(q => q.part('tidefloat', 0, 0, 0, 0, 1.7));
  const boat = put(q => q.part('sampan', 0, 0, 0, 0, 1, [0x8a5a3e])), hull = w.ph.add({ x: BOAT.x, z: BOAT.z, y0: 0, y1: 0.66, hw: 0.75, hd: 2.2, s: S(BOAT.ry), c: C(BOAT.ry), climb: true, surf: 'wood' }); boat.rotation.y = BOAT.ry;
  /* on an arm of its own, clear of the lookout */ const AX = -C(TOSTUB), AZ = S(TOSTUB), LY = h0(98, 300) + 15.0, LAMP = V(98 + AX * 1.95, LY, 300 + AZ * 1.95), hung = [put(q => { q.part('lantern', LAMP.x, LY, LAMP.z, 0.4, 1.35); q.tube([[98 + AX * 1.05, LY - 1.1, 300 + AZ * 1.05], [98 + AX * 1.12, LY + 0.75, 300 + AZ * 1.12], [98 + AX * 1.35, LY + 1.02, 300 + AZ * 1.35], [LAMP.x, LY + 1.02, LAMP.z], [LAMP.x, LY + 0.3, LAMP.z]], 0.05, 0.02, 6, 0x5a3f30); }), put(q => q.cyl(0.24, 0.24, 0.4, 9, 0xffd98a, LAMP.x, LAMP.y - 0.2, LAMP.z), sc, MATS.lit)];
  const finger = new Flare(sc, LAMP, 1.5), stub = new Flare(sc, V(150, h0(150, 548) + 12.3, 548), 2.2); w.lamps.push(finger.lamp, stub.lamp);
  /** The shutter of the big lamp, drawn up under the roof while nobody signals. */ const blind = put(q => { q.cyl(1.27, 1.27, 1.74, 12, 0x2c2a33, 0, -1.74, 0); for (let i = 0; i < 5; i++) q.cyl(1.3, 1.3, 0.05, 12, 0x45414a, 0, -0.3 - i * 0.33, 0); }); blind.position.set(150, h0(150, 548) + 13.12, 548); blind.visible = false;
  // ── who lives there
  /** On the ridges of the roof, one behind the other. */ const flock = new Flock(sc, up(0, 17, 0), [[0, 0], [1, 0.42], [1, 0.75], [2, 0.3], [2, 0.58], [2, 0.86], [3, 0.5], [0, 0.4], [0, 0.7]].map(([e, k]) => up((e === 0 || e === 3 ? 1 : -1) * k * 3.1, 15.2 - k * 2.3, (e < 2 ? 1 : -1) * k * 3.1)));
  const loaf = beast('puploaf') as Rigged, pup = beast('sealpup') as Rigged, mum = beast('heronseal') as Rigged; for (const b of [loaf, pup, mum]) { b.root.rotation.order = 'YXZ'; b.root.visible = false; sc.add(b.root); b.u.uShade.value = 1; }

  // ── what is so
  const num = (k: string) => +(f()[k] ?? 0), /** the ninth low water of the lamps is also the first at which the bell is right: they agree once, and then the lamps are no longer needed */ ninth = () => !!f().w_bell_lamps && T.now >= (num('w_bell_lamps') + 9) * 24 + 23.35, gone = () => !!f().w_bell_off || ninth(), late = () => !gone();
  /** It grew into this: two minutes at first. Since the third week it has been fifteen, and that is when Noro began to doubt himself. */
  const lateBy = () => !late() ? 0 : f().c_ledger || f().t_ommi ? LATE : LATE * Math.min(1, [0.13, 0.27, 0.47, 0.7][g.s.day - 1] ?? 1), size = () => (0.72 + 0.28 * (lateBy() / LATE)) * (1 + (f().w_bell_lamps ? Math.min(9, g.s.day - num('w_bell_lamps')) * 0.012 : 0));
  const angry = () => T.now < num('w_bell_mum');
  // ── what moves
  let tip = NaN, kick = 0, rung = 0, count = -1, countH = 0, eye = 0, eyeTo = 0, turned = 0.35, unseen = 0, look = '', lampT = -1, held = 0, side = 0, tilt = 0, bootS = 0, bootT = 0, low = NaN, oddT = 6, ask: Shore | '' = '';
  /** The pup on its way down: which place it has reached, and where it is in the hop to the next. */
  let stared = 0, led = -1, hop = -1, from = V(0, 0, 0), to = V(0, 0, 0), wait = 0, alone = 0, boot = false, swim = -1; const at = V(0, 0, 0), aim = V(0, 0, 0);
  const STEP = [up(1.9, 9.55, 0.6), up(0.9, 9.55, -2.1), ...LEDGE.map(l => by(l.x, l.y, l.z - 0.62))];
  const end = () => V(0, 0, 0).copy(PIVOT).add(V(C(TURN) * OUT * C(beam.rotation.x), OUT * S(beam.rotation.x) - 0.2, -S(TURN) * OUT * C(beam.rotation.x)));
  /** Can the player see this? Only what is in the picture, near enough, and not behind a wall. */
  const sees = eyes(g);
  const near = (x: number, z: number, r: number) => Math.hypot(g.pl.p.x - x, g.pl.p.z - z) < r, show = (b: Rigged, on: boolean) => { b.root.visible = on; return on; };
  const place = (b: Rigged, p: THREE.Vector3, yaw: number, k = 1) => { b.root.position.copy(p); b.root.rotation.set(0, yaw, 0); b.root.scale.setScalar(k); };
  const strike = (v = 1) => { kick = 1; rung = 0; g.au.play('bell', undefined, undefined, undefined, v); }, breath = (p = 0.55, v = 1.1) => g.au.play(`beast${p > 0 ? '-' + p : ''}`, undefined, undefined, undefined, v);
  /** Nine people on the mud, who believe a bell. They are the crowd's own looks, made once and kept out of sight afterwards; the fourth has brought the stove. */
  const mud: Actor[] = []; let runT = 0;
  const run = () => { if (!mud.length) CROWD.filter(q => q.look.age !== 'elder' && q.look.gear !== 'cane').slice(0, 9).forEach((q, i) => { const a = w.actors.extra('mud' + i, q.look, 90, 1, 350); mud.push(a); if (i === 3) { const r = w.actors.ensure(a); put(o => { o.box(0.5, 0.52, 0.42, 0x3a3634, 0, 1.12, 0.42); o.box(0.3, 0.2, 0.03, 0x8a5a3c, 0, 1.1, 0.64); o.cyl(0.06, 0.06, 0.5, 7, 0x4a4542, 0.14, 1.6, 0.36); }, r.root); } }); mud.forEach((a, i) => { const x = 36.5 + ((i * 5) % 7) * 0.8, z = 440 + i * 2 + ((i * 3) % 4); w.actors.place(a, x, h0(x, z), z, 2.9); a.hide = false; a.tx = 43 + (i % 4) * 1.6; a.tz = z - 34; a.run = 4.4 + ((i * 7) % 5) * 0.35 - (i === 3 ? 0.9 : 0); }); runT = 16; };
  /** It turns round and settles another way, but never with its back to whoever comes to look: the beak is the best of it. */ const turn = () => { turned = turned > 0.35 ? -0.55 + Math.random() * 0.5 : 0.6 + Math.random() * 0.5; };
  const quit = () => { led = -1; hop = -1; boot = false; };

  /** It turns over in its sleep, and the bell says one soft word. That is how one notices from the road that something is the matter: a stroke at the wrong hour, and birds that go up from the roof. Before anybody has asked it comes often; later now and then. */
  const mutter = (v: number) => { kick = Math.max(kick, 0.3); rung = 0; g.au.play('bell', undefined, undefined, undefined, v); }, odd = (dt: number, far: number) => {
    if (!late() || g.state !== 'play' || g.chapter || !f().open || far < 25 || far > 260 || g.pl.p.y > 60 || LOW.some(h => w.hour > h - 0.3 && w.hour < h + LATE + 0.2)) return; if ((oddT -= dt) > 0) return;
    const asked = Object.keys(f()).some(k => k.startsWith('t_bell_')); oddT = (asked ? 160 : 60) + Math.random() * 25; turn(); mutter(0.5 * (1 - far / 420)); flock.rise(); if (!asked && !f().w_bell_odd) { f().w_bell_odd = 1; T.call('bell', 'odd_stroke', 7); }
  };

  // ── the arm, the count and the bell
  const clock = (a: number, b: number) => {
    const over = (h: number) => a < h && b >= h, d = near(POST.x, POST.z, 26);
    if ([...LOW, ...HIGH].some(over) && near(POST.x, POST.z, 60)) { g.au.play('tick', undefined, undefined, undefined, 3); g.au.play('land', undefined, undefined, undefined, 0.6); }
    for (const h of LOW) {
      if (over(h)) { if (d && late() && !f().w_bell_seen) { count = 0; countH = h; T.call('bell', 'post_tips', 6); } if (f().w_bell_lamps) meet(); }
      if (over(h + lateBy())) { strike(); const D = Math.hypot(g.pl.p.x - X0, g.pl.p.z - Z0); if (count >= 0) { count = -1; f().w_bell_seen = 1; g.ui.hint('Fifteen. <b>Low Water Bell.</b>', 7); g.save(); } else if (D < 420) g.ui.hint(late() && f().w_bell_seen ? 'The Low Water Bell, fifteen minutes late.' : late() ? 'The Low Water Bell.' : f().w_bell_ok ? 'The Low Water Bell. The sea is turning round.' : 'The Low Water Bell. Eleven twenty-four, to the minute.', 7); if (!late()) f().w_bell_ok = 1; }
    }
  };
  /** Once a minute, out loud: nobody should have to look at a clock to know how long fifteen minutes are. */
  const WORDS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen'];
  const counting = () => { if (count < 0) return; if (!near(POST.x, POST.z, 60) || g.state !== 'play') { if (!near(POST.x, POST.z, 60)) count = -1; return; } const n = Math.floor((w.hour - countH) * 60 + 1e-6); if (n > count && n > 3 && n <= 14) { count = n; g.au.play('tick'); g.ui.hint(WORDS.slice(Math.max(0, n - 3), n).join('. ') + '.', 3); } };

  // ── the lamps
  const meet = () => { lampT = 0; f().w_bell_met = num('w_bell_met') + 1; if (w.hour > 19 || w.hour < 5) if (g.state === 'play' && (near(98, 300, 200) || near(150, 548, 160))) T.call('bell', 'lamps_meet', 9); };
  /** Two flashes and a steady light from the pole; a moment later, the same from the Stub. Then, some nights, one more thing that is not a signal. */
  const flash = (t: number) => (t < 0 ? 0 : t < 0.55 ? 1 : t < 1.0 ? 0 : t < 1.55 ? 1 : t < 2.1 ? 0 : 0.8), more = () => (gone() ? 3 : num('w_bell_met') > 1 ? 2 : 0);
  let shut = false; const lamps = (dt: number) => { blind.visible = shut; hung[1].visible = !!f().w_bell_lamps && (!shut || finger.level > 0.4); if (shut) { blind.scale.y = Math.max(0.05, 1 - stub.level); return; } const on = lampT >= 0; if (on) { lampT += dt; const e = 24 + more() * 1.4, u = (t0: number) => { const q = lampT - t0; if (q < 0) return 0; if (q < 18) return flash(q); const r = q - 18, k = Math.floor(r / 1.4); return k < more() ? (r - k * 1.4 < 0.7 ? 0 : 1) : r < e - 18 ? 0.8 : 0; }; finger.set(u(0.4), dt); stub.set(u(3.6), dt); if (lampT > e + 10) lampT = -1; } else { finger.set(0, dt); stub.set(0, dt); } };
  /** Where one sits to wait, on either shore, looking over to the other. */
  const SEAT = { pole: { x: 98 - C(TOSTUB) * 2.2 + S(TOSTUB) * 1.4, z: 300 + S(TOSTUB) * 2.2 + C(TOSTUB) * 1.4, y: h0(98, 300) + 2, yaw: TOSTUB }, stub: { x: 149.3, z: 544.3, y: h0(150, 548) + 1.5, yaw: TOSTUB + Math.PI } }, here = (): Shore => (near(STUB.x, STUB.z, 60) ? 'stub' : 'pole');
  /** The picture the story ends on: from behind the one lamp and over the trees, one light close and one far, with the dark water between. */
  const night = (at: Shore, more = 0): Shot => {
    const o = at === 'pole' ? POLE : STUB, q = at === 'pole' ? STUB : POLE, d = V(q.x - o.x, 0, q.z - o.z).normalize(), y = at === 'pole' ? h0(98, 300) + 14.6 : h0(150, 548) + 12, side = (at === 'pole' ? 5.5 : 9.5) + more, p = V(o.x - d.x * 17 - d.z * side, y - 1.2, o.z - d.z * 17 + d.x * side);
    if (at === 'pole') return { p, l: V(o.x + d.x * 40 + d.z * 0.5, y - 0.9, o.z + d.z * 40 - d.x * 0.5), f: 34 };
    /* half way between the two lamps */ const e = V(o.x - p.x, 0, o.z - p.z).normalize().add(V(q.x - p.x, 0, q.z - p.z).normalize()).normalize(); return { p, l: p.clone().addScaledVector(e, 40).setY(y - 0.9), f: 34 };
  };
  function* hold(sec: number): Co { const t0 = w.time; g.skip = false; yield () => w.time - t0 > sec || g.skip; }
  /** The fire beside the Stub burns low while the two lamps are in the picture: the strokes of its warm air are as bright as they are, and its smoke hangs behind the tower like a white cloth. */ const still = (on: boolean) => { const by = (s: { x: number; z: number }) => Math.hypot(s.x - STUB.x, s.z - STUB.z) < 14; for (const s of w.fx.statics) if (by(s)) s.t = on ? 0 : undefined; for (const s of w.air.fires) if (by(s)) s.size = on ? 0 : 1; };
  /** The evening comes, and with low water the lamp on this shore is in the player's hand. On the last of the nine nights they need nobody. */
  function* lampScene(at: Shore, days = 0): Co {
    yield* sit(g, { to: LOW[1], days, at: { ...SEAT[at], view: () => { still(true); return [night(at, 2.5), night(at)]; } }, sec: 6.5, stay: true }); lampT = -1; f().w_bell_met = num('w_bell_met') + 1;
    if (!late()) { strike(0.8); lampT = 0; g.save(); yield* hold(1.4); T.call('bell', 'lamps_meet', 9); yield* hold(12); }
    else {
      const t0 = w.time; let rang = false, met = false; const mine = at === 'pole' ? finger : stub, k = 'w_bell_sent_' + at[0];
      shut = true; mine.close(true); g.au.play('tick'); yield* signal(g, mine, mine === finger ? stub : finger, { rounds: 3, ask: () => T.call('bell', 'shutter', 7), got: () => T.call('bell', 'lamp_answers', 4), both: () => { if (!met) { met = true; T.call('bell', 'lamps_meet', 9); } },
        each: () => { if (!rang && w.time - t0 > LATE * 60) { rang = true; strike(0.8); } return rang && w.time - t0 > LATE * 60 + 2.5; }, end: n => { if (n && !f()[k]) f()[k] = n; } }); shut = false; mine.close(false); w.hour = LOW[1] + LATE + 0.01; ask = at;
    }
    yield* g.cut(() => { still(false); g.cutCam = null; g.ui.letterbox(false); g.yaw = SEAT[at].yaw + Math.PI; g.pitch = 0.02; }, '#1d1820');
  }

  // ── looking
  /** From here the arm is seen from the side, and swings from one edge of the picture to the other. */ const BACK = V(-S(face + Math.PI / 2) * 0.55 + C(face + Math.PI / 2) * 0.83, 0, -C(face + Math.PI / 2) * 0.55 - S(face + Math.PI / 2) * 0.83);
  const POSTSEAT: Seat = { x: POST.x + BACK.x * 4.4, z: POST.z + BACK.z * 4.4, y: postY + 1.5, yaw: Math.atan2(-BACK.x, -BACK.z) };
  /** What is to be there or not changes only while nobody is looking at the place. */
  const was = new Map<string, boolean>(), calm = (k: string, want: boolean, p: () => THREE.Vector3) => { const o = was.get(k) ?? want, r = o !== want && g.state !== 'title' && sees(p().setY(p().y + 0.4)) ? o : want; was.set(k, r); return r; };
  const shots: Record<string, () => Shot> = {
    post: () => ({ p: V(POST.x + BACK.x * 9, postY + 1.8, POST.z + BACK.z * 9), l: V(POST.x, postY + 3.5, POST.z), f: 46 }),
    wide: () => ({ p: by(5.6, 7.7, -1.6), l: by(2.7, 6.65, 2.3), f: 44 }), close: () => ({ p: by(4.9, 6.75, 0.9), l: V(0, 0.32, 0).add(weight.position), f: 34 }),
    sea: () => ({ p: by(-2.3, 7.9, 2.0), l: by(-14, 6.3, 9), f: 52 }), boot: () => { const free = (s: number) => w.ph.ray(at.x, at.y + 0.6, at.z, S(g.pl.yaw + s), 0.05, C(g.pl.yaw + s), 2.3, 0.12), s = bootS ||= [0.75, -0.75, 0.4, -0.4, 1.2, -1.2].find(q => free(q) > 2.2) ?? 0.75, r = Math.min(2.1, free(s)); return { p: V(at.x + S(g.pl.yaw + s) * r, at.y + 0.72, at.z + C(g.pl.yaw + s) * r), l: V(at.x, at.y + 0.5, at.z), f: 40 }; },
    bell: () => ({ p: by(4.4, 7.2, -0.9), l: up(0.3, 10.9, 0.3), f: 50 }), far: () => ({ p: by(3.1, 7.2, 3.1), l: V(40, 1.6, 432), f: 24 }), over: () => ({ p: by(-1.5, 8.1, -1.7), l: by(LEDGE[0].x + 0.1, 4.7, LEDGE[0].z - 0.75), f: 52 }), mother: () => ({ p: by(-3.3, 5.6, -4.2), l: by(-0.4, 5.2, -1.6), f: 46 }), down: () => { const d = V(at.x, at.y, at.z), o = by(-1.5, 0, -3.1), c = by(0, 0, 0); return { p: d.clone().add(V(o.x - c.x, 1.05, o.z - c.z)), l: d.lerp(g.pl.p, 0.25).setY(at.y + 0.42), f: 40 }; }, gone: () => ({ p: by(-0.1, 3.1, -2.6), l: pup.root.position.clone().setY(0.1), f: 48 }), /* from the post, out to where the bell hangs */ spire: () => { const d = V(X0 - POST.x, 0, Z0 - POST.z).normalize(); return { p: V(POST.x - d.x * 4 - d.z * 2.2, postY + 3.2, POST.z - d.z * 4 + d.x * 2.2), l: V(X0, 6.5, Z0), f: 22 }; }, stub: () => ({ p: V(143.5, h0(150, 548) + 1.6, 535.5), l: V(150.3, h0(150, 548) + 6.2, 548), f: 58 }), pole: () => ({ p: V(92.5, h0(98, 300) + 1.5, 293), l: V(99, h0(98, 300) + 6.5, 302), f: 55 }),
  };
  const FIRST: Record<string, string> = { post: 'post', pup: 'wide', mother: 'mother', down: 'down', night: 'pole', night_s: 'stub' };
  const cue = (n: string) => {
    if (!n || n in shots) look = n; if (n === 'close') eyeTo = 1; if (n === 'shut') eyeTo = 0; if (n === 'boot') { boot = true; bootS = 0; const y = g.pl.yaw; at.set(g.pl.p.x + S(y + 0.9) * 0.4, g.pl.p.y, g.pl.p.z + C(y + 0.9) * 0.4); bootT = 0; side = 0; breath(3.1, 0.5); }
    if (n === 'back') { boot = false; eyeTo = 0; turn(); } if (n === 'held') { held = 1; breath(3.4, 0.7); } if (n === 'bell') run(); if (n === 'mumble') { turn(); mutter(0.35); } if (n === 'over') breath(0.45, 1.6); if (n === 'gone') { quit(); swim = 0; const e = by(-0.9, 0, -4.4); from.copy(pup.root.position); to.set(e.x, w.tide - 0.1, e.z); }
  };

  // ── every picture
  const tick = (dt: number) => {
    const t = w.time, sea = w.tide, hour = w.hour, rising = C(((hour - 2.4) / 12) * Math.PI * 2) > 0, play = g.state === 'play', P = g.pl.p, far = Math.hypot(w.cam.position.x - X0, w.cam.position.z - Z0) > 330, title = g.state === 'title';
    // the arm of the post falls over, bounces, and lies still
    const want = rising ? 1 : -1; if (!(Math.abs(tip) <= 1.2)) tip = want; { const d = want - tip; tilt += (d * 26 - tilt * 3.1) * dt; tip += tilt * dt; if (tip * want > 1) { tip = want; tilt *= -0.32; if (Math.abs(tilt) < 0.25) tilt = 0; } } arm.rotation.z = -tip * 1.02; cork.position.y = Math.max(postY + 0.12, sea + 0.05);
    // the beam goes up and down with the sea; when the bell is struck it falls and comes back
    kick = Math.max(0, kick - dt * 0.45); rung += dt; { const want = loaf.root.visible || (late() && far) ? -0.10 * size() : 0; low = Number.isNaN(low) ? (late() ? -0.10 * size() : 0) : damp(low, want, 1.1, dt); } const a = sea * 0.20 + low + (kick > 0 ? S(rung * 9) * 0.16 * kick ** 2 : 0) + S(t * 0.9) * 0.006; beam.rotation.x = a; const E = end(); chain.position.copy(E); weight.position.set(E.x + S(t * 0.8) * 0.02 * (1 + kick * 3), E.y - 0.38 - 1.12, E.z + S(t * 0.63 + 1) * 0.02); weight.rotation.y = 0.35 + S(t * 0.21) * 0.10 + kick * S(rung * 5) * 0.2;
    { const y0 = weight.position.y - 0.42, y1 = sea + 0.12; line.position.set(weight.position.x, y0, weight.position.z); line.scale.y = Math.max(0.1, y0 - y1); buoy.position.set(weight.position.x, sea + 0.03 + S(t * 1.7) * 0.03, weight.position.z); buoy.rotation.z = S(t * 1.1) * 0.10; }
    // Ommi's boat: afloat, or on the mud
    { const y = Math.max(h0(BOAT.x, BOAT.z) + 0.02, sea - 0.22), fl = y > h0(BOAT.x, BOAT.z) + 0.04; boat.position.set(BOAT.x, y + (fl ? S(t * 1.2) * 0.015 : 0), BOAT.z); boat.rotation.z = fl ? S(t * 0.9) * 0.02 : 0.07; hull.y0 = y; hull.y1 = y + 0.66; }
    if (runT > 0 && (runT -= dt) <= 0) for (const a of mud) { a.hide = true; a.run = 0; }
    if (play) boot = false; odd(dt, Math.hypot(P.x - X0, P.z - Z0)); flock.tick(dt, t, w.cam.position, !title); if (ask && play) { const q = ask; ask = ''; T.lookAt('bell', q === 'pole' ? 'night' : 'night_s'); }
    counting(); lamps(dt); hung[0].visible = !!f().w_bell_lamps; if (far && Math.hypot(P.x - 160, P.z - 540) > 200 && Math.hypot(P.x - 100, P.z - 320) > 260) { for (const b of [loaf, pup, mum]) b.root.visible = false; return; }

    // the pup, asleep. It breathes; it moves when nobody looks
    const L = weight.position, on = led < 0 && !boot && swim < 0 && !title && !held && (f().w_bell_off ? false : calm('loaf', late(), () => L.clone())), seen = sees(aim.copy(L).setY(L.y + 0.3).clone()); if (on) { if (seen || g.state !== 'play') unseen = 0; else if ((unseen += dt) > 5) { unseen = -20 - 20 * Math.random(); turn(); } }
    eye = damp(eye, eyeTo, 14, dt); if (g.state !== 'talk') eyeTo = 0; if (show(loaf, on)) { place(loaf, L, weight.rotation.y + turned + TURN, 1.3 * size()); loaf.root.rotation.z = kick * S(rung * 9) * 0.05; loafMove(loaf, t, eye); }
    // the pup, awake
    if (held > 0) { held -= dt * 0.5; at.copy(L); if (held <= 0) held = 0; }
    if (led >= 0) lead(dt, play);
    if (swim >= 0) { swim += dt; const q = pup.root.position; if (swim < 0.6) { const k = swim / 0.6; q.lerpVectors(from, to, k); q.y += S(k * Math.PI) * 0.5; place(pup, q, toWall, 1.15); pupMove(pup, t, { flat: 0, side: 0, up: 0.2, clap: 1 }); if (swim + dt >= 0.6) { w.fx.splash(to.x, sea, to.z, 0.7); g.au.play('splash', undefined, undefined, undefined, 0.7); } } else { const k = (swim - 0.6) * 1.1, e = by(-0.9 - k * 0.7, 0, -4.4 - k * 0.7); place(pup, V(e.x, sea - 0.13 + S(t * 2.2) * 0.03, e.z), AWAY, 1.15); pupMove(pup, t, { swim: 1, side: S(t * 0.7) * 0.5, up: 0.15 }); if (swim > 46) swim = -1; } show(pup, swim >= 0); }
    else if (held > 0 || boot || led >= 0) { show(pup, true); if (boot && led < 0) { /* it looks at the sea as well, as if it had come up for the view; then it looks up, to see how long this is going to take */ bootT += dt; const k = clamp((bootT - 1.6) / 0.4); place(pup, at, g.pl.yaw, 1.15); pupMove(pup, t, { side: -0.75 * k, up: 0.1 + 0.8 * k }); } else if (held > 0) { place(pup, V(at.x, at.y, at.z), toWall + Math.PI * 0.75, 1.15); pupMove(pup, t, { clap: held > 0.6 ? 1 : 0, up: 0.4, flat: 0.2 }); } }
    else after(t, sea, hour);
    mother(t, sea, hour);
  };
  /** It comes down behind you, a ledge at a time, while you look at something else. Looked at, it is only sitting there. */
  const lead = (dt: number, play: boolean) => {
    const P = g.pl.p, t = w.time, here = STEP[led], next = STEP[led + 1], seen = sees(V(at.x, at.y + 0.35, at.z), 0.62) /* at the edge of the picture it dares: that is where one sees it move */; if (play && seen && next && hop < 0 && wait < 0 && P.y < here.y - 0.4) { const s = stared; stared += dt; if (s < 5 && stared >= 5) T.call('bell', 'pup_waits', 6); } else if (!seen) stared = Math.min(stared, 5.1); /* whoever stares at it all the same: in the end it was going that way anyway */ const go1 = !seen || stared > 15; if (hop >= 0) { hop += dt / 0.55; const k = clamp(hop); at.lerpVectors(from, to, k); at.y = from.y + (to.y - from.y) * k * k + S(k * Math.PI) * 0.35; if (hop >= 1) { hop = -1; at.copy(to); led++; wait = 0.5 + Math.random() * 0.5; breath(3 + Math.random() * 0.5, 0.35); } }
    else { if (play) { wait -= dt; const ahead = P.y < (led < 3 && next ? next.y : here.y) - 0.4 || Math.hypot(P.x - here.x, P.z - here.z) > 3.2 || (led === 0 && P.y < FLOOR - 0.6); if (!late()) return; if (next && go1 && wait < 0 && (ahead || led === 0)) { hop = 0; stared = Math.min(stared, 5.1); from.copy(at); to.copy(next); /* not onto somebody's feet */ const q = (P.x - next.x) * C(TURN) - (P.z - next.z) * S(TURN); if (Math.hypot(P.x - next.x, P.z - next.z) < 1 && Math.abs(P.y - next.y) < 0.6) { const m = q > 0 ? -0.5 : 0.5; to.x += m * C(TURN); to.z -= m * S(TURN); } } if (!next && wait < 0 && Math.hypot(P.x - here.x, P.z - here.z) < 9 && g.pl.mode !== 'climb' && g.pl.mode !== 'air') { T.lookAt('bell', 'down'); return; } } }
    if (play) { alone = Math.hypot(P.x - X0, P.z - Z0) > 48 ? alone + dt : 0; if (alone > 4) { quit(); return; } }
    const a = wrapAngle(Math.atan2(P.x - at.x, P.z - at.z)), sea = toWall - 0.6, yaw = seen && play ? sea : a; side = damp(side, wrapAngle(yaw - pup.root.rotation.y), 6, dt); const go = hop >= 0 ? Math.atan2(to.x - from.x, to.z - from.z) : seen ? pup.root.rotation.y : a; place(pup, at, pup.root.rotation.y + wrapAngle(go - pup.root.rotation.y) * (1 - Math.exp(-10 * dt)), 1.15); show(pup, true); pupMove(pup, t, { side: clamp(side, -1.1, 1.1), up: seen ? 0.1 : 0.5, flat: hop >= 0 ? (hop < 0.15 || hop > 0.9 ? 1 : 0) : 0 });
  };
  /** On the round step of the lighthouse, so far round from the side where he stands. */ const STEPYAW = Math.atan2(154.5 - 150, 543.4 - 548), onStep = (a: number) => { const x = 150 + S(STEPYAW + a) * 3.45, z = 548 + C(STEPYAW + a) * 3.45; return V(x, w.ph.ground(x, z, h0(154.5, 543.4) + 1, 0.6).y, z); };
  /** When it is over: mornings on the step of the Stub, beside Noro, or all day behind Ommi's boat. */
  const after = (t: number, sea: number, hour: number) => {
    if (late() || g.state === 'title') { was.set('boat', false); show(pup, false); return; } const two = !!f().w_bell_lamps && num('tale_bell') === 2;
    if (two) { if (!calm('boat', true, () => V(BOAT.x, 0.6, BOAT.z))) { show(pup, false); return; } const c = C(BOAT.ry), s = S(BOAT.ry), k = S(t * 0.23) * 0.9, x = BOAT.x - s * 3.5 + c * k, z = BOAT.z - c * 3.5 - s * k, y = h0(x, z), fl = sea - 0.13 > y; place(pup, V(x, Math.max(y, sea - 0.13) + (fl ? S(t * 2) * 0.03 : 0), z), fl ? BOAT.ry + S(t * 0.23 + 1.2) * 0.8 : BOAT.ry + 0.5, 1.35); pupMove(pup, t, { swim: fl ? 1 : 0, side: S(t * 0.37) * 0.7, up: 0.4 + S(t * 0.2) * 0.3 }); show(pup, true); return; }
    const on = calm('step', hour > 4.6 && hour < 11.2, () => onStep(0.68)); if (show(pup, on)) { place(pup, onStep(0.5), STEPYAW + 0.35, 1.2); pupMove(pup, t, { side: S(t * 0.31) * 0.8, up: 0.4, clap: S(t * 0.5) > 0.93 ? 1 : 0 }); }
  };
  /** Its mother: on the uppermost ledge when it has been picked up, in the water when it comes down, and with it in the mornings. */
  const mother = (t: number, sea: number, hour: number) => {
    const P = g.pl.p; let p: THREE.Vector3 | null = null, yaw = 0, sp = 0; if (g.state === 'title') { show(mum, false); return; }
    const ledge = by(LEDGE[0].x + 0.1, LEDGE[0].y, LEDGE[0].z - 0.62), lies = angry() || calm('mum', false, () => ledge.clone()); if (angry()) was.set('mum', true);
    if (lies) { p = ledge; yaw = toWall + Math.PI / 2 + 0.12; }
    else if (swim >= 0) { const k = Math.max(0, swim - 2) * 1.05, e = by(-2.4 - k * 0.7, 0, -6.4 - k * 0.7); p = V(e.x, sea - 0.16, e.z); yaw = AWAY - (swim < 2.4 ? 1.9 * (1 - clamp((swim - 1.6) / 0.8)) : 0); sp = swim > 2 ? 0.6 : 0; }
    else if (gone() && num('tale_bell') === 1 && was.get('step')) { p = onStep(0.86); yaw = STEPYAW + 1.25; }
    if (!show(mum, !!p)) return; place(mum, p!, yaw, 1); const a = wrapAngle(Math.atan2(P.x - p!.x, P.z - p!.z) - yaw), d = Math.hypot(P.x - p!.x, P.z - p!.z); heed(mum, d < 14 && swim < 0, clamp(a, -2.1, 2.1), P.y + 1.4 - p!.y, d, false); animBeast(mum, t, sp, 0.7); 
  };

  return {
    is: {
      bell_late: late, tide_in: () => C(((w.hour - 2.4) / 12) * Math.PI * 2) > 0, post_seen: () => !!f().w_bell_seen, mother: angry, bell_rung: () => !!f().w_bell_rung && T.now - num('w_bell_rung') < 24, ten_days: () => gone() && !!f().w_bell_lamps, bell_right: () => ninth() || (!!f().w_bell_off && T.now > Math.floor(num('w_bell_off') / 24) * 24 + (LOW.find(h => h > num('w_bell_off') % 24) ?? LOW[0] + 24)), pup_down: () => late() && led === STEP.length - 1 && hop < 0,
    },
    act: {
      wait_turn: () => T.then(function* () { yield* sit(g, { to: (LOW.find(h => h > w.hour) ?? LOW[0]) - EARLY, at: POSTSEAT }); }),
      wait_lamps: () => T.then(function* () { yield* lampScene(here()); }), stay_ten: () => T.then(function* () { yield* lampScene(here(), Math.max(1, num('w_bell_lamps') + 9 - g.s.day)); }),
      wait_ebb: () => T.then(function* () { yield* sit(g, { to: ((HIGH.find(q => q > w.hour) ?? HIGH[0]) + 0.05) % 24, also: () => { f().w_bell_mum = 0; } }); }),
      lead_pup: () => { if (!boot) at.copy(STEP[0]); boot = false; stared = 0; led = 0; hop = -1; wait = 0.2; alone = 0; }, coax_pup: () => { f().w_bell_off = T.now; }, wake_mother: () => { f().w_bell_mum = T.now + (HIGH.map(q => (q - w.hour + 24) % 24 || 24).sort((a, b) => a - b)[0]); }, ring_bell: () => { f().w_bell_rung = T.now; strike(1.4); }, two_lamps: () => { f().w_bell_lamps = g.s.day + (w.hour > 23.3 ? 1 : 0); f().w_bell_met = 0; },
    },
    peek: () => ({ led, hop: +hop.toFixed(2), seen: led >= 0 && sees(V(at.x, at.y + 0.35, at.z)), wait: +wait.toFixed(1), at, me: g.pl.p.toArray().map(v => +v.toFixed(1)), mode: g.pl.mode, beam: +beam.rotation.x.toFixed(3) }), tick, clock, cue: n => cue(n), open: b => (b === 'pup' ? led < 0 : b === 'down' ? led === STEP.length - 1 && hop < 0 : true),
    seats: [{ ...POSTSEAT, when: () => num('tale_bell') > 0 }, { ...SEAT.stub, when: () => num('tale_bell') === 1 }], over: () => num('tale_bell') === 1 ? !!f().t_bell_red && !!f().t_bell_right : num('tale_bell') === 2 && !!f().t_bell_red2 && !!f().t_bell_pays,
    shot: b => { const s = shots[look || FIRST[b]]; return s ? s() : null; },
    reset: () => { quit(); swim = -1; lampT = -1; count = -1; held = 0; eye = eyeTo = 0; look = ''; tip = NaN; kick = 0; runT = 0; low = NaN; oddT = 6; ask = ''; shut = false; still(false); finger.close(false); stub.close(false); was.clear(); for (const a of mud) { a.hide = true; a.run = 0; } },
  };
}
