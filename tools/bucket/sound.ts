import { Hourbell } from '../../src/regions/stair/play/bellsound';
/** The sounds of the hour for the grey page, on a clock of its own. */
export class Sound {
  private h: Hourbell | null = null;
  start() { if (this.h) return; try { const c = new AudioContext(), out = c.createGain(), n = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), a = n.getChannelData(0); let s = 7; for (let i = 0; i < a.length; i++) a[i] = ((s = (s * 16807) % 2147483647) / 1073741824) - 1; out.gain.value = 0.8; out.connect(c.destination); this.h = new Hourbell(c, out, n); } catch { /* no sound here */ } }
  keep(name: string, v: number, f?: number) { this.h?.keep(name, v, f); }
  play(what: string, v: number, x: { rope: number; dish: number; round: number; far: number }) { this.h?.play(what, v, x); }
}
