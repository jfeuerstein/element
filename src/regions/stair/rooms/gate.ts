// The one thing to do in the bell house: the leaf of the gate beside his bed. One pushes it from its plain side, as he did. It makes no sound, it falls to again by itself; and what one then sees is what he sees, from the pillow: the side with the hands.
// No word is said. The leaf itself is in places/bellhouse.ts, and hangs in the living Sixth (`LEAF`).
import * as THREE from 'three';
import { smooth } from '../../../core/math';
import type { Co, Game } from '../../../game/game';
import type { Side, Tales } from '../../../game/tales';
import { HOUSE, LEAF } from '../places/bellhouse';
import { BELL, FRAMES, SIX } from '../places/plan';

const F = FRAMES[5], L = SIX.landing, { x: hx, z: hz, w: lw } = HOUSE.leaf, out = (x: number, y: number, z: number) => { const [X, Z] = F.out(BELL.x + x, BELL.z + z); return new THREE.Vector3(X, L + y, Z); };
/** Where he stands, and what his palm lies on while the leaf stands at `a`. */
const STAND = out(hx + lw * 0.62, 0, hz - 0.62), palm = (a: number) => { const r = lw * 0.72; return out(hx + r * Math.cos(a) + 0.045 * Math.sin(a), 1.22, hz + r * Math.sin(a) - 0.045 * Math.cos(a)); };
const VIEWS = { /** beside him, so that one sees the hand and both sides */ by: { p: out(hx + 3.5, 1.75, hz - 2.2), l: out(hx + 0.75, 1.0, hz + 0.25), f: 44, k: 1e3, own: true }, /** his pillow */ bed: { p: out(HOUSE.bed.x, 1.55, hz + 3.85), l: out(HOUSE.bed.x - 0.02, 1.28, hz), f: 54, k: 1e3, own: true } };
/** Puts it into what the region's part of the story does; that part knows nothing of it. */
export function gate(g: Game, T: Tales, side: Side): Side {
  let dt = 1 / 60; const tick = side.tick.bind(side), uses = side.uses?.bind(side);
  const push = function* (l: NonNullable<typeof LEAF.now>): Co {
    const p = g.pl.p, hand = (w: number, fresh = false) => { const q = palm(l.a); g.homes.doors.touch(w, q.x, q.y, q.z, fresh); }; let t = 0; g.skip = false; g.ui.letterbox(true); g.cutCam = VIEWS.by;
    try {
      yield* g.homes.walk([STAND.x, STAND.z], 1.5, F.ry, L); hand(0.01, true); yield () => { t += dt; hand(smooth(0, 0.35, t)); return t > 0.5; };
      /* one push, and the hand goes with it as far as the arm reaches */ l.push(); t = 0; yield () => { t += dt; hand(1 - smooth(0.35, 0.8, t)); return t > 1.15 || !!g.skip; }; g.homes.doors.touch(0, 0, 0, 0);
      if (!g.skip) g.cutCam = VIEWS.bed; t = 0; yield () => { t += dt; return l.still || t > 14 || !!g.skip; }; if (!g.skip) yield 1.6;
    } finally { g.homes.doors.touch(0, 0, 0, 0); g.skip = false; g.camSnap = 0; g.ui.letterbox(false); p.y = Math.max(p.y, L - 0.05); g.s.flags.w_stair_gate = 1; }
  };
  side.tick = d => { dt = d; tick(d); const l = LEAF.now; /* wood on wood, once, and very small */ if (l?.hit) { l.hit = false; const q = palm(l.a); g.au.play('knock', q.x, L + 0.1, q.z, 0.45); } };
  side.uses = o => { uses?.(o); const l = LEAF.now, p = g.pl.p; if (!l?.still || Math.abs(p.y - L) > 0.6 || F.into(p.x, p.z)[1] - BELL.z > hz) return; o.push({ x: STAND.x, y: L, z: STAND.z, r: 1.15, label: 'Push the gate', fn: () => T.scene(() => push(l)) }); };
  return side;
}
