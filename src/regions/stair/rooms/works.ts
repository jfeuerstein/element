// What one can put a hand to out of doors in the Fifth and the Sixth, without a word: the rope of the yellow line, which is heavy with water; and the numbers, of which there are many. And two benches.
import * as THREE from 'three';
import { smooth } from '../../../core/math';
import { Geo } from '../../../models/geo';
import type { Co, Game } from '../../../game/game';
import type { Side, Tales } from '../../../game/tales';
import { inkMat } from '../../../render/ink';
import { ROPED } from '../places/fifth';
import type { FifthLife } from '../places';
import { FRAMES, QUAY, TURN } from '../places/plan';

const F5 = FRAMES[4], F6 = FRAMES[5], Q5 = F5.b.level + QUAY, W5 = F5.b.wide / 2, W6 = F6.b.wide / 2, H = Math.PI / 2, on = (F: typeof F5, x: number, y: number, z: number) => { const [X, Z] = F.out(x, z); return new THREE.Vector3(X, y, Z); };
/** Everything the hand does here goes the same way: he walks up, the hand goes out, something happens, and he lets go. */
export function works(g: Game, T: Tales, side: Side): Side {
  let dt = 1 / 60, tile: THREE.Mesh | null = null; const tick = side.tick.bind(side), uses = side.uses?.bind(side), five = () => g.w.regions.place('stair', 'b5')?.life as FifthLife | undefined, for_ = (sec: number, f?: (t: number) => void) => { let t = 0; return () => { t += dt; f?.(t); return t > sec || !!g.skip; }; };
  const act = function* (at: THREE.Vector3, yaw: number, view: { p: THREE.Vector3; l: THREE.Vector3; f: number }, f: (hand: (p: THREE.Vector3, w: number, fresh?: boolean) => void, cut: (p: THREE.Vector3, l: THREE.Vector3, f: number) => void) => Co): Co {
    const cut = (p: THREE.Vector3, l: THREE.Vector3, q: number) => { g.cutCam = { p, l, f: q, k: 1e3, own: true }; }; g.skip = false; g.ui.letterbox(true); cut(view.p, view.l, view.f);
    try { yield* g.homes.walk([at.x, at.z], 1.5, yaw, at.y); yield* f((p, w, fresh = false) => g.homes.doors.touch(w, p.x, p.y, p.z, fresh), cut); } finally { g.homes.doors.touch(0, 0, 0, 0); g.skip = false; g.camSnap = 0.5; g.ui.letterbox(false); if (tile) tile.visible = false; }
  };
  const rope = (l: FifthLife) => act(on(F5, ROPED.x + 0.62, Q5, ROPED.z - 0.1), F5.ry - H, { /* the lantern post stands at the edge of the picture, he on one side, the cloth on the other, and between them what comes down */ p: on(F5, ROPED.x + 1.35, Q5 + 1.5, ROPED.z - 3.1), l: on(F5, ROPED.x + 2.0, Q5 + 2.25, ROPED.z + 1.5), f: 60 }, function* (hand) {
    const p = (y: number) => on(F5, ROPED.x + 0.05, Q5 + y, ROPED.z + 0.12); yield for_(0.45, t => hand(p(1.45), smooth(0, 0.35, t), t < 0.03)); g.au.play('peg'); /* down with it, and up it goes again, and what hung on it does not */ yield for_(0.35, t => hand(p(1.45 - 0.42 * smooth(0, 0.3, t)), 1)); l.small.shaken = 2.6; g.au.play('cloth'); yield for_(0.5, t => hand(p(1.03 + 0.42 * smooth(0, 0.5, t)), 1 - smooth(0.3, 0.5, t))); g.homes.doors.touch(0, 0, 0, 0); g.au.play('splash', on(F5, -W5 + 8, Q5 - 1, -12).x, Q5 - 1, on(F5, -W5 + 8, Q5 - 1, -12).z, 0.5); yield for_(3.0);
  });
  const number = () => act(on(F6, TURN.x - 0.78, TURN.y, TURN.z + 0.12), F6.ry + H, { p: on(F6, TURN.x - 3.0, TURN.y + 1.95, TURN.z - 1.9), l: on(F6, TURN.x - 0.3, TURN.y + 1.5, TURN.z + 0.1), f: 44 }, function* (hand, cut) {
    /* a tile like the others: seven bundles of five, and two */ if (!tile) { const q = new Geo(); q.box(0.13, 0.17, 0.02, 0xd9b483, 0, -0.085, 0); for (let i = 0; i < 37; i++) { const b = Math.floor(i / 5), j = i % 5, x = -0.045 + (b % 4) * 0.028, y = 0.028 - Math.floor(b / 4) * 0.06; if (j < 4) q.box(0.003, 0.042, 0.003, 0x4a3a30, x + j * 0.0055, y, 0.011); else q.beam([x - 0.003, y + 0.006, 0.0125], [x + 0.02, y + 0.036, 0.0125], 0.003, 0x4a3a30); } q.box(0.012, 0.02, 0.004, 0x5f4a3a, 0, 0.078, 0.01); const m = inkMat({ vertexColors: true, paint: 0.2, key: 'number' }); m.userData.region = true; tile = new THREE.Mesh(q.build(), m); g.w.sc.add(tile); }
    const from = on(F6, TURN.x - 0.12, TURN.y + 1.4, TURN.z + 0.12), to = on(F6, TURN.x - 0.5, TURN.y + 1.36, TURN.z + 0.1), at = from.clone(), T0 = tile; const show = (w: number, u: number, fresh = false) => { at.lerpVectors(from, to, u); hand(at.clone().add(new THREE.Vector3(0, -0.09, 0)), w, fresh); T0.position.copy(at); T0.rotation.set(-0.25 * u, F6.ry - H, 0); }; T0.visible = true;
    yield for_(0.5, t => show(smooth(0, 0.4, t), 0, t < 0.03)); g.au.play('latch', from.x, from.y, from.z, 0.6); yield for_(0.5, t => show(1, smooth(0, 0.45, t)));
    /* his own */ cut(to.clone().add(new THREE.Vector3().subVectors(to, from).setY(0).normalize().multiplyScalar(0.42)).setY(to.y + 0.1), to, 34); g.hidePl = true; yield for_(1.8, () => show(1, 1)); /* and whose turn it is */ if (!g.skip) { cut(on(F6, TURN.x - 1.5, TURN.y + 2.05, TURN.z - 0.2), on(F6, TURN.x, TURN.y + 2.18, TURN.z), 36); g.au.play('tick', from.x, from.y + 0.6, from.z, 0.6); yield for_(1.5, () => show(1, 1)); } g.hidePl = false; cut(on(F6, TURN.x - 3.0, TURN.y + 1.95, TURN.z - 1.9), on(F6, TURN.x - 0.3, TURN.y + 1.5, TURN.z + 0.1), 44);
    yield for_(0.7, t => show(1 - smooth(0.5, 0.7, t), 1 - smooth(0.05, 0.5, t))); g.au.play('latch', from.x, from.y, from.z, 0.5); yield 0.3;
  });
  side.tick = d => { dt = d; tick(d); if (g.state === 'play' && g.hidePl) g.hidePl = false; };
  side.uses = o => { uses?.(o); const p = g.pl.p, near = (q: THREE.Vector3, r: number) => Math.abs(p.y - q.y) < 0.8 && Math.hypot(p.x - q.x, p.z - q.z) < r + 1; const a = on(F5, ROPED.x + 0.62, Q5, ROPED.z), b = on(F6, TURN.x - 0.78, TURN.y, TURN.z), l = near(a, 1.2) ? five() : undefined; if (l && !l.small.shaken) o.push({ x: a.x, y: a.y, z: a.z, r: 1.2, label: 'Pull the rope', fn: () => T.scene(() => rope(l)) }); if (near(b, 1.15)) o.push({ x: b.x, y: b.y, z: b.z, r: 1.15, label: 'Take a number', fn: () => T.scene(number) }); };
  const bench = (F: typeof F5, x: number, y: number, z: number, yaw: number) => { const q = on(F, x, y, z); return { x: q.x, z: q.z, y, yaw: F.ry + yaw, r: 0.95 }; }; side.seats = [...(side.seats ?? []), bench(F5, -W5 - 3.32, Q5, 22.9, H), bench(F6, W6 + 3.62, TURN.y, 23.5, -H)];
  return side;
}
