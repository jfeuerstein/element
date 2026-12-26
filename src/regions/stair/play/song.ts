import { BEAT } from './blue';
/** The dyers' song, three voices made on the spot. It is a clock: it can stop after a breath, after one line, after two, and at its end, and always sounds as if it had wanted to. */
type Note = [beats: number, /** half tones over the d below the middle; null: silence */ n: number | null];
/** Who begins, the low one, and who joins in with the second line. */
const HIGH: Note[] = [[1.5, 12], [0.5, 15], [2, 12], [1, 19], [1, 17], [2, 12], /**/ [1.5, 19], [0.5, 22], [1, 19], [1, 17], [1, 15], [1, 14], [2, 12], /**/ [1.5, 24], [0.5, 22], [2, 19], [1, 22], [1, 19], [2, 17], /**/ [1, 19], [1, 17], [1, 15], [1, 14], [1, 12], [1, 10], [2, 12]],
  LOW: Note[] = [[4, 0], [2, 5], [2, 0], /**/ [4, 0], [2, -2], [2, 0], /**/ [4, 0], [2, 3], [2, 5], /**/ [2, 3], [2, 5], [2, -5], [2, 0]],
  MID: Note[] = [[8, null], /**/ [2, 15], [2, 12], [1, 12], [1, 10], [2, 12], /**/ [2, 19], [2, 15], [2, 14], [2, 14], /**/ [2, 15], [2, 12], [1, 8], [1, 7], [2, 12]];
export const VOICES = [HIGH, LOW, MID];
/** o, a, u, e: where a mouth of this shape is loud. */ const MOUTH = [[430, 820], [700, 1150], [340, 720], [450, 1650]];
export class Dyers {
  private at = [0, 0, 0]; private from = [0, 0, 0]; private room: GainNode; private echo: GainNode; private now: GainNode | null = null; private over: AudioNode[] = [];
  constructor(private c: BaseAudioContext, out: AudioNode, private loud = 0.5) { const g = (v: number) => { const n = c.createGain(); n.gain.value = v; return n; }, d = c.createDelay(1), back = g(0.36); this.room = g(1); this.echo = g(0.3); d.delayTime.value = 0.21; this.room.connect(out); this.echo.connect(d); d.connect(back); back.connect(d); d.connect(out); this.over = [this.room, this.echo, d, back]; }
  begin() { this.hush(0.05); this.at = [0, 0, 0]; this.from = [0, 0, 0]; const n = (this.now = this.c.createGain()); n.connect(this.room); n.connect(this.echo); }
  /** `s` seconds into the song, which goes on for `long`. What begins in the next moment is set down now. */
  step(s: number, long: number, slow = 1, ahead = 0.1) { if (!this.now) return; const b = BEAT * slow; VOICES.forEach((V, v) => { for (let q = V[this.at[v]]; q && this.from[v] * b < s + ahead && this.from[v] * b < long - 0.05; q = V[this.at[v]]) { const [n, h] = q; if (h !== null) this.sing(v, h, this.c.currentTime + Math.max(0, this.from[v] * b - s) + 0.03 * v, Math.min(n * b, long - this.from[v] * b), this.at[v]); this.from[v] += n; this.at[v]++; } }); }
  /** They break off, or have come to the end. */ hush(sec = 0.35) { const n = this.now; if (!n) return; this.now = null; n.gain.setTargetAtTime(0, this.c.currentTime, sec / 3); setTimeout(() => n.disconnect(), 6000); }
  close() { this.hush(); const L = this.over; setTimeout(() => L.forEach(n => n.disconnect()), 6000); }
  private sing(v: number, half: number, t: number, len: number, i: number) {
    const c = this.c, f = 146.83 * 2 ** (half / 12), o = c.createOscillator(), o2 = c.createOscillator(), vib = c.createOscillator(), vg = c.createGain(), g = c.createGain(), end = t + len + 0.09, k = this.loud * [0.34, 0.4, 0.24][v]; o.type = 'sawtooth'; o2.type = 'triangle'; o2.detune.value = v === 1 ? -6 : 7;
    /* the voice comes from a little under the note, and only trembles once it has found it */ for (const q of [o, o2]) { q.frequency.setValueAtTime(f * 0.975, t); q.frequency.exponentialRampToValueAtTime(f, t + 0.09); } vib.frequency.value = 4.9 + 0.3 * v; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.007, t + Math.min(0.6, len)); vib.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(k, t + 0.08); g.gain.linearRampToValueAtTime(k * 0.8, t + len * 0.7); g.gain.linearRampToValueAtTime(0.0001, end);
    MOUTH[(i + v) % 4].forEach((F, j) => { const b = c.createBiquadFilter(), a = c.createGain(); b.type = 'bandpass'; b.frequency.value = F * (v === 1 ? 0.88 : 1.06); b.Q.value = j ? 7 : 4; a.gain.value = j ? 0.5 : 1.1; o.connect(b).connect(a).connect(g); }); const body = c.createGain(); body.gain.value = 0.35; o2.connect(body).connect(g); g.connect(this.now!); for (const q of [o, o2, vib]) { q.start(t); q.stop(end + 0.02); }
  }
}
