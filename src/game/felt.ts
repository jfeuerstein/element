/** The felt roof of the bath, pulled up by two on one rope. Only the rule is here, no picture and no sound; `said` tells what is to be seen and heard.
 *  He leans every second and a half, and one leans with him: the same key and the same feeling as in the Gullet, but nobody knocks, and nobody shows how well it goes. Whoever is out of time is waited for; nothing is lost. Whoever only holds on is carried up half the way, and then it comes down again. */
export const BEAT = 1.5, PULLS = 6;
/** How near his lean is good, seconds; how long all of it hangs from the two of them at the end. */
const NEAR = 0.3, HOLD = 2, LEAN = 0.62;
const ease = (u: number) => { const k = Math.min(1, Math.max(0, u)); return k * k * (3 - 2 * k); }, to = (a: number, b: number, k: number) => a + (b - a) * k;
/** How high it is after so many pulls: the first one opens the lid, and light falls in. */
export const high = (n: number) => (n <= 0 ? 0 : n >= PULLS ? 1 : 0.16 + (0.84 * (n - 1)) / (PULLS - 1));
export class Felt {
  /** `beat` he leans and breathes, `waits` he holds it and waits, `sinks` it comes down again, `hangs` all of it is up, `done` */
  phase: 'beat' | 'waits' | 'sinks' | 'hangs' | 'done' = 'beat';
  /** where he is in his beat, seconds; he begins to lean at 0 */ t = BEAT * 0.4; /** pulls together */ n = 0; /** how high the roof is, 0 to 1, and how high it is wanted */ x = 0; goal = 0; /** how far each of them leans back, 0 to 1 */ his = 0; me = 0; /** he has breathed in, 0 to 1 */ breath = 0; /** seconds in this phase */ pt = 0; /** how often he has waited */ late = 0; said: string[] = [];
  private was = false; private press = -9; private used = true; private now = 0; private judged = true; private stiff = 0; private free = 0; private open = NEAR;
  /** `even`: whoever wants no beat holds the key, and that is as good */ constructor(private even = false) {}
  private go(p: Felt['phase']) { this.phase = p; this.pt = 0; this.said.push(p); }
  private both() { this.n++; this.goal = Math.max(this.goal, high(this.n)); this.used = this.judged = true; this.stiff = 0; this.said.push('both'); }
  step(dt: number, held: boolean) {
    this.now += dt; this.pt += dt; const hit = held && !this.was; this.was = held; if (hit) { this.press = this.now; this.used = false; } this.free = held ? 0 : this.free + dt;
    const p = this.phase;
    if (p === 'beat') {
      this.t += dt; if (this.t >= BEAT) { this.t -= BEAT; this.judged = false; this.said.push('lean'); }
      if (!this.judged) {
        if (!this.used && this.now - this.press <= this.t + this.open) this.both(); else if (this.even && held && this.t > 0.05) this.both();
        else if (this.t > this.open) { this.judged = true; if (held && this.used && ++this.stiff > (this.n ? 1 : 0)) this.carry(); else if (held || this.n) this.wait(); else this.said.push('alone'); }
      } else if (!this.used && this.t > this.open && this.t < BEAT - this.open) { /* he leans when he is breathing, or breathes when he leans */ this.used = true; if (this.n || this.goal) this.wait(); }
      if (this.n >= PULLS && this.x > 0.97) this.go('hangs');
    } else if (p === 'waits') { /* he does not begin again before one has let go; then he leans when you lean */
      if (hit && this.pt > 0.45) { this.t = 0; this.go('beat'); this.said.push('lean'); this.both(); } else if (held && this.pt > 2.4) { this.stiff = 2; this.back(); this.carry(); } else if (this.free > 2.6) this.back();
    } else if (p === 'sinks') { this.goal = Math.max(0, this.goal - dt / 6); if (this.goal <= 0 && this.x < 0.04 /* his own lean keeps it a little open */) { this.n = 0; this.stiff = 0; this.back(); } }
    else if (p === 'hangs' && this.pt >= HOLD) this.go('done');
    const u = this.t, pull = this.phase === 'beat', his = pull ? ease(u / 0.34) * (1 - ease((u - LEAN) / 0.42)) : this.phase === 'waits' ? 0.62 : this.phase === 'sinks' ? 0.4 : this.phase === 'hangs' ? 0.92 : 0.5, k = this.n || this.goal ? 1 : 0.45 /* before anybody helps he only tries it */;
    this.his = to(this.his, his * (pull ? k : 1), 1 - Math.exp(-dt * (pull ? 16 : 5))); this.breath = to(this.breath, pull && u > BEAT - 0.42 ? 1 : 0, 1 - Math.exp(-dt * (pull && u > BEAT - 0.42 ? 9 : 4)));
    this.me = to(this.me, this.phase === 'hangs' ? 0.95 : held ? 1 : 0, 1 - Math.exp(-dt * (held ? 9 : 6))); /* it goes up while they lean, and hangs a little lower while they breathe; alone he only gets the lid to rattle */
    const alone = this.n || this.goal ? 0 : 0.05 * this.his; this.x += (Math.max(0, this.goal - 0.012 * (1 - this.his) * (this.phase === 'beat' && this.goal > 0 ? 1 : 0)) + alone - this.x) * (1 - Math.exp(-dt * (this.phase === 'sinks' ? 3 : 4.6)));
  }
  private wait() { this.late++; this.stiff = 0; /* he listens for you: from now on he takes it less strictly */ this.open = 0.42; this.go('waits'); }
  private back() { this.t = BEAT * 0.55; this.judged = true; this.go('beat'); }
  private carry() { this.said.push('carried'); if (this.goal >= 0.5) { this.go('sinks'); return; } this.goal = Math.min(0.5, this.goal + 0.5 / 3); }
}
