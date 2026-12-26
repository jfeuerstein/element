/** A wet sheet of paper, carried by two corners. It hangs from the hands and swings with what the body does: whoever goes level carries it as soup, whoever runs or turns sharply makes it drip. Nobody shows a number: one sees a drop grow at its lowest corner, and it goes back if one slows down.
 *  Lengths in metres, time in seconds; the same at every number of steps a second. */
export const WET = { /** how fast one goes, by itself and in a hurry */ walk: 1.3, run: 3.0, /** from standing to walking, metres a second in a second */ pick: 2.6, /** how soon one has turned (a second): softly while one goes slowly */ turn: 6.5,
  /** its own swing: how stiff, and how soon it is still */ k: 14, c: 2.4, /** how far it may swing before water runs down, radians */ calm: 0.3, /** what runs down then, and what every hurried metre costs */ slosh: 3.6, hurry: 0.7, /** what goes back in a second */ dry: 0.22 } as const;
export class Wet {
  x = 0; z = 0; /** which way he looks: 0 along +z, a quarter turn along +x */ yaw = 0; v = 0; /** how far it hangs back (+) or ahead, and out to his left (+) or right */ back = 0; side = 0; private vb = 0; private vs = 0; /** the drop: 1 falls */ bead = 0; /** how many have fallen, and since when */ n = 0; since = 9; said: 'drop'[] = [];
  constructor(at: { x: number; z: number; yaw: number }, /** keeps him on the boards */ private keep: (q: { x: number; z: number }) => void = () => {}) { this.x = at.x; this.z = at.z; this.yaw = at.yaw; }
  /** `wx`, `wz`: which way one wants to go, up to length 1. `fast`: in a hurry. */
  step(dt: number, wx: number, wz: number, fast: boolean) {
    const L = Math.min(1, Math.hypot(wx, wz)), want = L * (fast ? WET.run : WET.walk), v0 = this.v, y0 = this.yaw, x0 = this.x, z0 = this.z; this.since += dt;
    if (L > 0.05) { const d = Math.atan2(Math.sin(Math.atan2(wx, wz) - this.yaw), Math.cos(Math.atan2(wx, wz) - this.yaw)); this.yaw += d * (1 - Math.exp(-dt * WET.turn)); }
    const up = WET.pick * (fast ? 2 : 1); this.v += Math.max(-up * 1.3 * dt, Math.min(up * dt, want - this.v)); const to = { x: this.x + Math.sin(this.yaw) * this.v * dt, z: this.z + Math.cos(this.yaw) * this.v * dt }; this.keep(to); this.x = to.x; this.z = to.z; { const go = Math.hypot(this.x - x0, this.z - z0) / dt; if (go < this.v - 0.02) this.v += (go - this.v) * (1 - Math.exp(-dt * 10)); /* a rail stops him softly */ }
    // the hands go away from under it: along the way, and round the corner
    const a = (this.v - v0) / dt, w = ((this.yaw - y0) / dt) * this.v; this.vb += (a / 0.7 - WET.k * this.back - WET.c * this.vb) * dt; this.vs += (-w / 0.7 - WET.k * this.side - WET.c * this.vs) * dt; this.back += this.vb * dt; this.side += this.vs * dt;
    const s = Math.hypot(this.back, this.side), over = Math.max(0, s - WET.calm), fastly = Math.max(0, this.v - WET.walk * 1.12); this.bead = Math.max(0, this.bead + (over * WET.slosh + fastly * WET.hurry - (over || fastly ? 0 : WET.dry)) * dt); if (this.bead >= 1) { this.bead = 0; this.n++; this.since = 0; this.said.push('drop'); }
  }
}
