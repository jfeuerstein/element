import { clamp } from '../../../core/math';
/** The work at a lock, without a picture: two pegs and a rope, and only two hands. Hold a peg and the water moves, let go and it stands. A boat that rises has slack in its rope; with slack it wanders, and what wanders finds a wall. The windle wants both hands, so nobody can turn and pull at once. */
export interface Load { /** metres it may rise before its rope is no use */ slack: number; /** how much running water pushes it about */ rough: number; /** what pushes it even when the water stands: wind in wet sheets */ wind: number; /** how fast its rope comes in, metres a second */ haul: number; /** how slowly it gets going */ mass: number }
export type Cargo = 'onions' | 'chair' | 'sheets' | 'boat';
/** Three kinds of hands. Onions: heavy, slow to wander, slow to pull. The chair: a raft that dances as soon as the water runs fast. The sheets: light, and full of wind. */
export const LOADS: Record<Cargo, Load> = { onions: { slack: 2.6, rough: 0.7, wind: 0.05, haul: 1.5, mass: 2 }, chair: { slack: 2, rough: 2.3, wind: 0.05, haul: 2.6, mass: 0.9 }, sheets: { slack: 1.5, rough: 0.6, wind: 0.42, haul: 3.4, mass: 0.6 }, boat: { slack: 2, rough: 0.9, wind: 0.1, haul: 2.6, mass: 1 } };
export interface Hands { /** the peg with the arrow up, and the one with the arrow down */ up: boolean; down: boolean; rope: boolean }
/** Metres of water a second, at most; how fast it comes to that; how fast it stands again. */
export const RUN = { up: 1.05, down: 1.5, come: 0.9, go: 3.2, /** seconds nobody turns anything after a bump */ stop: 1.5 } as const;
export type Said = 'bump' | 'tight' | 'slack' | 'turn' | 'pull';
export class Work {
  /** how fast the water moves, plus is up */ v = 0; /** metres of rope hanging loose */ slack = 0; /** where it lies between the walls, -1 to 1, and how it leans */ x = 0; private vx = 0; roll = 0; /** how far the windle has turned, radians */ angle = 0; /** seconds until one has one's hands back */ held = 0; bumps = 0; said: Said[] = []; t = 0; /** which peg the windle is on: 1 up, -1 down */ on: 1 | -1 = 1; /** the rope is in the hands */ rope = 0; private was = { turn: false, rope: false }; private side = 1;
  constructor(readonly load: Load | null) {}
  /** One step. `room`: how far the water can still go up and down. `aboard`: the boat lies in the chamber, on its rope. `line`: it is still on its way in, but its rope is up on the wall. Gives back how fast the water shall move. */
  step(dt: number, k: Hands, room: { up: number; down: number }, aboard: boolean, line = aboard): number {
    this.t += dt; this.held = Math.max(0, this.held - dt); const L = this.load, free = this.held <= 0, rope = k.rope && line && free, dir = !free || rope || k.up === k.down ? 0 : k.up ? 1 : -1; if (dir) this.on = dir;
    const there = dir > 0 ? room.up <= 0.002 : dir < 0 ? room.down <= 0.002 : true, want = there ? 0 : dir > 0 ? RUN.up : -RUN.down, d = want - this.v; this.v += Math.sign(d) * Math.min(Math.abs(d), (want && Math.sign(want) === Math.sign(d) ? RUN.come : RUN.go) * dt); if (this.v > 0) this.v = Math.min(this.v, room.up / dt); else this.v = Math.max(this.v, -room.down / dt);
    const turns = !!dir && !there; if (turns && !this.was.turn) this.said.push('turn'); this.was.turn = turns; if (dir) this.angle += -dir * dt * (there ? 0 : 1.5 + 4 * Math.abs(this.v)); this.rope += ((rope || (!free && aboard) /* after a bump one grabs the rope without being told */ ? 1 : 0) - this.rope) * Math.min(1, dt * 9);
    if (!L || !aboard) return this.v;
    const s0 = this.slack; this.slack = Math.max(0, this.slack + Math.max(0, this.v) * dt - (rope ? L.haul * dt : free ? 0 : L.haul * 0.45 * dt)); if (rope && !this.was.rope && s0 > 0.05) this.said.push('pull'); this.was.rope = rope; if (s0 > 0 && !this.slack) this.said.push('tight'); if (s0 < L.slack && this.slack >= L.slack) this.said.push('slack');
    // loose it goes where the water pushes it; on a short rope it comes back to the middle
    const loose = clamp(this.slack / L.slack), w = Math.abs(this.v), push = (Math.sin(this.t * 0.9 + 1) + 0.6 * Math.sin(this.t * 1.7)) * (0.32 * L.rough * w ** 3 + L.wind * (0.3 + 0.7 * loose)) + this.side * 7 * Math.max(0, loose - 0.8) * (0.35 + w) * Math.min(1.4, L.mass), hold = 3.4 * (1 - loose) ** 2 + 0.05;
    this.vx += ((push - hold * this.x) / L.mass - this.vx * (0.5 + 1.8 * (1 - loose))) * dt; this.x += this.vx * dt; this.roll += (-this.vx * 0.1 * (0.5 + L.rough) - this.roll) * Math.min(1, dt * 5);
    if (Math.abs(this.x) >= 1) { this.x = Math.sign(this.x); if (Math.abs(this.vx) > 0.12) { this.bumps++; if (!this.held) this.held = RUN.stop; this.said.push('bump'); this.side = -Math.sign(this.x); } this.vx *= -0.55; }
    return this.v;
  }
  /** Whether it is time to take the rope in: for a tool, and for help that comes late. */
  get due() { return !!this.load && this.slack > this.load.slack * 0.72; }
}
/** The hands of a tool: turns, and takes the rope in when it hangs. */
export function patient(w: Work, up: boolean, st: { pulling: boolean }): Hands { if (w.due) st.pulling = true; else if (w.slack <= 0.02) st.pulling = false; return { up: up && !st.pulling, down: !up && !st.pulling, rope: st.pulling }; }
