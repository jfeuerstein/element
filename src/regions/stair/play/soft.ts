/** The quiet sounds of the upper city, made on the spot: somebody who breathes in and leans, a rope in a wooden block, the lid of the roof, and a pencil on paper. */
export class Soft {
  private rub: { g: GainNode; f: BiquadFilterNode; n: AudioBufferSourceNode } | null = null;
  constructor(private c: AudioContext, private out: AudioNode, private hiss: AudioBuffer) {}
  private noise(len: number, f0: number, f1: number, q: number, v: number, rise: number, type: BiquadFilterType = 'bandpass', at = 0) { const c = this.c, t = c.currentTime + 0.005 + at, n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); n.buffer = this.hiss; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + len); n.connect(f).connect(g).connect(this.out); n.start(t, Math.random()); n.stop(t + len + 0.05); }
  private tone(len: number, f0: number, f1: number, v: number, type: OscillatorType = 'triangle', at = 0) { const c = this.c, t = c.currentTime + 0.005 + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + len * 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(this.out); o.start(t); o.stop(t + len + 0.05); }
  play(what: 'in' | 'lean' | 'block' | 'lid' | 'eighty', v = 1) {
    if (what === 'in') this.noise(0.42, 620, 1500, 1.4, 0.075 * v, 0.3); if (what === 'lean') { this.noise(0.6, 900, 380, 1.1, 0.1 * v, 0.07); this.noise(0.5, 180, 120, 2, 0.16 * v, 0.1); }
    if (what === 'block') { this.tone(0.5, 118, 176, 0.05 * v, 'sawtooth'); this.tone(0.3, 236, 300, 0.03 * v, 'triangle', 0.12); this.noise(0.45, 420, 700, 5, 0.09 * v, 0.12); } if (what === 'lid') { this.noise(0.8, 260, 150, 1, 0.3 * v, 0.05, 'lowpass'); this.noise(1.6, 900, 2600, 0.7, 0.05 * v, 0.5); }
    if (what === 'eighty') { for (let i = 0; i < 5; i++) this.noise(1.7 + 0.25 * i, 760 + 90 * i, 300 + 30 * i, 1, 0.045 * v, 0.25 + 0.06 * i, 'bandpass', 0.07 * i); }
  }
  /** The pencil: how loud, and how hard. */
  pencil(v: number, hard: number) { if (!this.rub) { if (v < 0.01) return; const c = this.c, n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); n.buffer = this.hiss; n.loop = true; f.type = 'bandpass'; f.Q.value = 0.9; g.gain.value = 0; n.connect(f).connect(g).connect(this.out); n.start(); this.rub = { g, f, n }; } const t = this.c.currentTime; this.rub.g.gain.setTargetAtTime(0.16 * v * (0.5 + 0.9 * hard), t, 0.03); this.rub.f.frequency.setTargetAtTime(2100 + 1500 * v - 900 * hard, t, 0.05); }
  close() { if (this.rub) { const r = this.rub; r.g.gain.setTargetAtTime(0, this.c.currentTime, 0.05); r.n.stop(this.c.currentTime + 0.4); this.rub = null; } }
}
