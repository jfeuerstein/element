import * as THREE from 'three';
import type { Actor } from '../../../game/actors';
import type { Co, Game } from '../../../game/game';
import { between, type Draw, type Hand } from '../../../models/moves';
import type { Pull } from '../../../models/pull';
import { PACE } from '../places/folk';
import { FIVE, type Running, SHUT } from '../places/breadwater';
import { B, F4, FRAMES } from '../places/plan';
import { wear } from '../people/outfits';
import { Hourbell } from './bellsound';
import { draw, type Stand, Tread } from './carry';
import { ease, mix, V } from './bellway';
import { Few } from './downriver';
/** The morning on which the Hour Bell rings again: late, and not once but on and on, as if somebody were leaning on it. Everybody in the city stands still and counts, and at the Fifth the two of the Watch read their own board, shrug, and carry the beam away. Nine seconds, from wherever one is. */
/** When it strikes, in seconds: nobody rings it, and so it has no beat. */ export const STROKES = [0.1, 1.6, 2.6, 4.0, 4.8, 6.1, 6.9, 8.2];
const DARK = '#1d1820', at = (x: number, y: number, z: number) => { const [X, Z] = F4.out(x, z); return V(X, B.up + y, Z); }, BELL = FRAMES[5].out(-151.6, -40.6), PI = Math.PI;
/** Palms up, elbows in: how should I know. */ const OPEN = (s: number): Hand => ({ at: [s * 0.52, -0.42, 0.4], el: [s, -0.8, -0.3], fist: 0.08, f: [s * 0.62, 0.12, 0.76], p: [s * -0.1, 0.98, 0.05] }), HANG = (s: number): Hand => ({ at: [s * 0.14, -0.94, 0.08], el: [s * 0.8, -0.3, -0.6], fist: 0.4 });
/** Two of the Watch. Borrowed clothes, until they have their own: slate and brass, like whoever stands in the spray. */
const LOOKS = () => [wear({ id: 'watch.a', seed: 3, build: 'barrel', scale: 1.06, stout: 1.08, face: 4, skin: 0xb87c50, hair: 0x3a2a22, hairStyle: 'crop', beard: 'moustache', hat: 'cone', hatCol: 0x5a4a3a, coat: 0 } as never, 's_oil', 1), wear({ id: 'watch.b', seed: 8, build: 'reed', scale: 1.0, fem: 1, face: 2, skin: 0xd6a57c, hair: 0x5a3220, hairStyle: 'bun', hat: 'cone', hatCol: 0x5a4a3a, coat: 0 } as never, 's_oil', 1)];
/** `gate`: the two leaves and the beam, as soon as the Fourth is there. `done`: from now on it is open (also when somebody does not want to see it). */
export function* morning(g: Game, o: { gate: () => Running['five'] | undefined; done: () => void }): Co {
  const w = g.w, two: Actor[] = [], pulls: Pull[] = [], T = [new Tread(), new Tread()], few = new Few(8); let t = 0, last = w.time, struck = 0, bell: Hourbell | null = null, opened = false;
  const far = () => { const c = w.cam.position; return Math.min(1.4, Math.hypot(c.x - BELL[0], c.z - BELL[1]) / 340); }, home = g.pl.p.clone();
  /* one clock for what is heard and what is seen; in the dark it goes on */ const tick = () => { const dt = Math.min(0.1, Math.max(0, w.time - last)); last = w.time; t += dt; bell ??= g.au.bench && new Hourbell(g.au.bench.c, g.au.bench.out, g.au.bench.noise); while (struck < STROKES.length && t >= STROKES[struck]) { bell?.play('stroke', 1, { rope: 0, dish: 0, round: 0, far: far() }); struck++; } PACE.now = t < STROKES[STROKES.length - 1] + 0.7 ? 0 : 1.3; return dt; };
  const wait = (f: () => boolean) => () => { tick(); return g.skip || f(); }, for_ = (s: number) => { const e = t + s; return wait(() => t >= e); };
  const see = (p: THREE.Vector3, l: THREE.Vector3, f: number) => { g.cutCam = { p, l, f, k: 1e3 }; };
  try {
    g.ui.letterbox(true); g.ui.hush(true); yield for_(1.9);
    g.fade(1, DARK); { /* one has heard of it now, and with that it gets its colour */ const c = at(FIVE.x, 0, SHUT.z); g.sv.reveal(c.x, c.z, 46); } yield for_(0.45);
    // before the gate of the Fifth
    see(at(-74.2, 1.45, -63.6), at(-79.3, 1.42, -69.6), 50); const t0 = t; let q: Running['five'] | undefined; yield () => { last = w.time; q = o.gate(); return g.skip || (!!q && w.regions.ready(...F4.out(-78, -66), 6)) || (t += 1 / 60) - t0 > 7; }; t = t0;
    if (q && !g.skip) {
      const five = q, S0 = t; LOOKS().forEach((l, i) => { const p = at(FIVE.x + (i ? 1.1 : -1.1), 0, SHUT.z + 1), a = w.actors.extra('stair.watch' + i, l, p.x, p.y, p.z, PI + F4.ry); w.actors.ensure(a); a.sits = true; a.pose = 'haul'; const pull: Pull = { lean: 0, l: [0, 0], r: [0, 0], down: 0, way: 0, look: 0, t: i * 1.7 }; a.pull = pull; two.push(a); pulls.push(pull); }); w.sc.add(few.mesh);
      const crowd = (go: number, u: number) => { few.begin(at(-94, 0, -65)); [[-88.6, -64.6, 1.9], [-90.4, -65.8, 1.75], [-93.2, -64.4, 1.6], [-95, -65.6, 1.7], [-97.5, -64.9, 1.55]].forEach(([x, z, y], i) => few.put(at(x + go * (0.9 + 0.1 * i), 0, z), y + F4.ry, i + 2, go > 0 ? 0.9 : 0, u * 3.2 + i, 0.05)); few.end(); };
      /** 0 to 1.0 he reads it; until 2.1 the shrug; until 2.7 they take hold; then up with it, and away */ const show = (dt: number) => {
        const u = t - S0, lift = Math.max(0, u - 2.65); if (lift > 0) { opened = true; /* no faster than one can walk with it */ const s = Math.min(1, (1.75 * Math.max(0, lift - 0.55)) / (FIVE.half + 0.3)), n = Math.min(0.15, lift * 0.24) + 0.3 * (0.5 - Math.sin(Math.asin(1 - 2 * s) / 3)); if (five.now < 0.45) five.open = five.now = Math.max(five.now, Math.min(0.45, n)); if (five.now >= 0.45) five.open = 1; }
        const [bx, bz] = F4.into(five.beam.x, five.beam.z), by = five.beam.y - B.up, hold = ease((u - 2.1) / 0.5), side = ease((lift - 0.5) / 0.4);
        two.forEach((a, i) => { const e = i ? 1 : -1, px = bx + e * 1.05, p = V(px, 0, bz + mix(0.8, 0.5, hold)), yaw = PI + mix(i ? 0.42 : -0.3, 0.1, hold) + 0.5 * side /* first half turned to each other */, shrug = ease((u - (i ? 1.45 : 1.0)) / 0.25) * (1 - ease((u - (i ? 2.0 : 1.75)) / 0.3)), size = a.rig?.root.scale.y ?? 1, up = V(px, by - 0.12, bz + 0.14), feet = T[i].step(dt, p, yaw, 0.3, 0.05);
          const q0: Stand = { p, yaw, h: mix(0.985, 0.97, hold), tilt: 0.02 + 0.1 * hold * (1 - side), side: 0, twist: 0, nod: i ? 0.05 : 0.16 * (1 - ease((u - 0.9) / 0.3)), look: i ? 0.35 * (1 - hold) /* up to where it comes from, then at him */ : u < 0.95 ? 0.16 * Math.sin(u * 5.2) : 0.75 * (1 - hold), feet, hands: [HANG(1), HANG(-1)] }, still = draw(q0, size), hands = draw({ ...q0, hands: [up.clone().add(V(-0.22, 0, 0)), up.clone().add(V(0.22, 0, 0))] }, size), ask: Draw = { ...still, h: still.h + 0.012, L: OPEN(1), R: OPEN(-1), head: [still.head[0], still.head[1] - 0.05, i ? -0.16 : 0.2] };
          pulls[i].as = hold > 0 ? between(still, hands, hold) : between(still, ask, shrug); pulls[i].t += dt; const W = at(p.x, 0, p.z), y = w.ph.ground(W.x, W.z, B.up + 1, 1).y; w.actors.place(a, W.x, Math.abs(y - B.up) < 0.5 ? y : B.up, W.z, yaw + F4.ry); a.pull = pulls[i]; a.pose = 'haul'; a.run = 0; });
      };
      show(1 / 60); crowd(0, 0); g.fade(0, DARK); yield () => { show(tick()); crowd(0, 0); return g.skip || t - S0 > 5.05; };
      // from over the water: the leaves turn, and whoever stood there goes on
      see(at(-69.4, 3.9, -61.6), at(-80.6, 1.5, -70), 52); five.now = Math.max(five.now, 0.45); five.open = 1; opened = true; const S1 = t; yield () => { const dt = tick(); show(dt); const u = t - S1 - 0.9; crowd(Math.max(0, u), Math.max(0, u)); return g.skip || t - S1 > 2.2; };
      g.fade(1, DARK); yield for_(0.45);
    }
    g.cutCam = null; g.camSnap = 0; const e = w.time; yield () => { last = w.time; return w.regions.ready(home.x, home.z, 4) || w.time - e > 8; };
  } finally { PACE.now = 1; (bell as Hourbell | null)?.stop(); for (const a of two) w.actors.drop(a); few.drop(); if (opened || g.skip) { const q = o.gate(); if (q) q.open = q.now = 1; } g.skip = false; o.done(); g.cutCam = null; g.ui.letterbox(false); g.ui.hush(false); g.fade(0, DARK); }
}
