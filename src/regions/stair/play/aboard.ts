import * as THREE from 'three';
import { damp } from '../../../core/math';
import { giveHeads } from '../../../data/crowd';
import type { Who } from '../../../data/cast';
import { dressing } from '../../../data/outfits';
import type { Actor } from '../../../game/actors';
import type { Game } from '../../../game/game';
import { animate, growing, type Look, type Pose, type Rig, unmake } from '../../../models/people';
import { wear } from '../people';
import type { FirstLife } from '../places';
import { GATE } from './where';
/** Who sits and stands on the two rafts before the gate of the First: the woman on her own chair, and the two from the baths with their tub. Tan Ilo stands on the quay and shouts, he is a person of his own; when his onions are waved in he is on board (`ride`). The two wear what is worn at the vats; she has come from elsewhere, in what the crowd of the delta wears. */
const LOOKS = function* (): Generator<void, Look[]> { const all = [{ seed: 211, fem: 1, hairStyle: 'bun', age: 'elder', skin: 0xc98d62, hair: 0x9a9288, coat: 0x7d5a63, trim: 0xe2d2bc, pants: 0x5a5048, scale: 0.96 }, { seed: 307, skin: 0xb87a50, hair: 0x2a1d1c, coat: 0xe9e2d2, trim: 0x3a6478, pants: 0x6a7f86, scale: 1.02, stout: 1.1 }, { seed: 389, skin: 0xe0b088, hair: 0x5a3220, coat: 0xe9e2d2, trim: 0x3a6478, pants: 0x5f6f74, scale: 0.98, hat: 'band', hatCol: 0xefe6d2 }].map((look, i) => ({ id: 'gate.' + i, name: '', role: '', at: [i * 4, 0], look: { build: 'plain', ...look } as Look })) as unknown as Who[]; giveHeads(all); yield* dressing(all.slice(0, 1)); return all.map((w, i) => (i ? wear({ ...w.look, id: w.id } as Look, 's_vat', i - 1, 0) : { ...w.look, id: w.id })); };
/** On which boat, where on it, which way they look, and how. */
const PLACES: { boat: number; at: [number, number, number]; yaw: number; pose: Pose['mode'] }[] = [{ boat: 1, at: [0, 0.45, 0.56], yaw: Math.PI, pose: 'sit' }, { boat: 2, at: [-0.5, 0.45, -1.9], yaw: Math.PI - 0.4, pose: 'idle' }, { boat: 2, at: [0.7, 0.45, 2.1], yaw: Math.PI + 0.3, pose: 'idle' }];
export class Aboard {
  group = new THREE.Group(); private rigs: (Rig | null)[] = [null, null, null]; private job: Generator<void, void> | null = null; private shade = [1, 1, 1]; private T = 0;
  constructor(private g: Game) { g.w.sc.add(this.group); }
  private *make(): Generator<void, void> { const L = yield* LOOKS(); for (const [i, l] of L.entries()) { const r = yield* growing(l); r.root.rotation.order = 'YXZ'; r.mesh.userData.fine = 0.72; r.hull.userData.fine = 0.42; r.root.visible = false; this.group.add(r.root); this.rigs[i] = r; } }
  /** `on`: whether whoever belongs to this boat is still on it. Two and a half milliseconds a picture until they are there. */
  tick(dt: number, L: FirstLife | undefined, on: (boat: number) => boolean) {
    const p = this.g.pl.p, t = this.g.w.time, far = Math.hypot(p.x - GATE.wave[0], p.z - GATE.wave[1]); this.group.visible = !!L && far < 170; if (!this.group.visible) return;
    if (far < 130 && !this.rigs[2]) { this.job ??= this.make(); const t0 = performance.now(); while (!this.job.next().done && performance.now() - t0 < 2.5); }
    const look = (this.T -= dt) < 0; if (look) this.T = 0.5; const c = this.g.w.cam.position;
    PLACES.forEach((q, i) => { const r = this.rigs[i]; if (!r) return; const m = L!.run.deck(q.boat), R = r.root; R.visible = on(q.boat); if (!R.visible) return;
      R.position.set(...q.at).applyEuler(E.set(m.rx, m.ry, m.rz, 'YXZ')); R.position.x += m.x; R.position.y += m.y; R.position.z += m.z; R.rotation.set(m.rx, m.ry + q.yaw, m.rz); const d = R.position.distanceTo(c); r.hull.visible = d < 24; r.mesh.castShadow = d < 40; if (look) this.shade[i] = this.g.w.actors.lit(R.position.x, R.position.y + 1.3, R.position.z); r.u.uShade.value = damp(r.u.uShade.value, this.shade[i], 5, dt); if (d < 60 || look) animate(r, { mode: q.pose }, t + i * 2.3, dt); });
  }
  /** Somebody who is there already, on the deck of the barge while it is taken up. */
  ride(a: Actor, L: FirstLife) { const m = L.run.deck(0), q = V.set(0.2, 0.76, 6.2).applyEuler(E.set(m.rx, m.ry, m.rz, 'YXZ')); a.hide = false; a.pose = 'idle'; a.run = 0; this.g.w.actors.place(a, m.x + q.x, m.y + q.y, m.z + q.z, m.ry + Math.PI * 0.86); if (a.rig) a.rig.root.visible = true; }
  drop() { this.job = null; for (const r of this.rigs) if (r) unmake(r); this.rigs = [null, null, null]; this.g.w.sc.remove(this.group); }
}
const E = new THREE.Euler(), V = new THREE.Vector3();
