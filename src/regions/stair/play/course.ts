import { Haul, type Keys, type Path, TEAM, type Team } from '../../../game/haul';
import { LOOPS, MOOR, river, STEP } from '../places/gullet';
import type { Event } from '../story';
import { NAMES } from '../story/base';
/** The haul up the Gullet from one end to the other, without a picture: what lies on the way, what happens where, and where one can stop. `haul.ts` shows it, tests/haul.test.mjs goes through it.
 * Three parts with a rest between them. In the first one learns the pull. In the second the stone is wet, the falls are louder than the knock, and once you fall and have to let go. In the third the barge swings onto a rock and somebody goes back for it; then you take somebody's share for a while; and at the end nobody knocks any more. */
/** Your loop, and the sixteen in which somebody still walks: every loop that has no name in the list of those who are gone. */
export const MINE = 17, WALKS = Array.from({ length: LOOPS }, (_, i) => i + 1).filter(n => n !== MINE && !NAMES.some(q => q[0] === n));
export const CREW: Team = { ...TEAM, loops: LOOPS, gap: STEP, mine: MINE, walks: WALKS };
/** From where to where the barge goes in each part. The rope is so long that its front is at the end of the path when the barge has eighty metres left; those it glides by itself. */
export const PARTS = [{ from: MOOR[0], to: 290 }, { from: 290, to: MOOR[1] }, { from: MOOR[1], to: 672 }];
/** How far ahead of the barge you walk. */
export const AHEAD = CREW.tow + (LOOPS - MINE) * STEP;
/** Wet slabs: from, to, and which half of the path: -1 by the rock, 1 by the water. Between two of them there is time for a step to the side, in the quiet. */
export const WET: [from: number, to: number, side: number][] = [[391, 395.5, 1], [399, 403.4, -1], [407.2, 412.6, -1], [416, 420.4, 1], [423.8, 428.6, -1], [432.2, 437.8, 1], [441, 445.2, 1], [448.6, 453, -1]];
/** Where water comes down beside the path so loudly that one does not hear the knock. */
export const FALLS = { from: 470, to: 524, at: 497 };
/** Counted by the barge: here the stream takes it and you fall; here lies the rock; here somebody has no breath left (and from which loop); from here on nobody knocks. */
export const TRIP = 446, ROCK = 541, SHARE = { at: 580, loop: 14, beats: 8 }, LEAD = 616;
const ease = (s: number, a: number, b: number) => Math.min(1, Math.max(0, (s - a) / (b - a)));
export const WAY: Path = { water: s => 0.22 + 2.6 / river(s).w, wet: s => WET.find(q => s >= q[0] && s < q[1])?.[2] ?? 0, loud: s => ease(s, FALLS.from - 10, FALLS.from + 6) * (1 - ease(s, FALLS.to - 6, FALLS.to + 10)) };
export type Look = 'back' | 'face' | 'bend' | 'rock' | 'fall';
export class Course {
  h: Haul; /** what is overheard just now, in order: whoever shows it empties it */ says: Event[] = []; /** from where it is seen, and since when */ look: Look = 'back'; since = 0; /** knocks since somebody else stopped pulling */ private lent = -1; private had = new Set<string>(); private missed = 0; private seen = 0;
  /** `again`: a second barge, on another day. It is one part long, and this time it is you who knocks. */
  constructor(public part: number, public again = false) { const p = again ? PARTS[0] : PARTS[part]; this.h = new Haul(p.from, WAY, CREW); this.h.stop = p.to; if (again) { this.h.lead = true; this.h.one = 0.6; } }
  private once(id: string, f: () => void) { if (this.had.has(id)) return; this.had.add(id); f(); }
  private see(l: Look) { this.look = l; this.since = this.h.t; }
  step(dt: number, k: Keys) {
    const h = this.h; h.step(dt, k); const me = h.here, b = h.b, T = h.t; if (this.look !== 'back' && this.look !== 'rock' && this.look !== 'fall' && T - this.since > (this.look === 'bend' ? 9 : 6)) this.see('back');
    if (this.again) { if (T > 0.4) this.once('start', () => this.says.push('rope_again')); if (b > PARTS[0].from + 60) this.once('face', () => this.see('face')); return; }
    if (this.part === 0) { if (T > 0.4) this.once('start', () => this.says.push('rope_start')); if (b > MOOR[0] + 26) this.once('face', () => this.see('face')); if (me > 306) this.once('bend', () => { this.says.push('rope_bend'); this.see('bend'); }); }
    if (this.part === 1) { if (b > 372) this.once('face', () => this.see('face')); if (h.path.loud(me) > 0.7) this.once('loud', () => this.says.push('rope_loud')); if (b > TRIP) this.once('trip', () => { h.trip(); this.see('fall'); }); }
    if (this.part === 2) {
      if (b > ROCK) this.once('rock', () => { h.stuck = true; h.vb = h.v = 0; this.says.push('rope_swing'); this.see('rock'); });
      if (b > SHARE.at) this.once('share', () => { this.lent = h.beat.n; h.me.share = 1; h.out = SHARE.loop; this.says.push('rope_share'); }); if (this.lent >= 0 && h.beat.n > this.lent + SHARE.beats) { this.lent = -1; h.me.share = 0; h.out = 0; }
      if (b > LEAD - 14) this.once('face', () => this.see('face')); if (b > LEAD) this.once('lead', () => { h.lead = true; }); if (b > LEAD + 4) this.once('still', () => this.says.push('rope_still'));
    }
    /* they say it once a part, when it has gone wrong three times running */ if (h.order.length !== this.seen) { this.seen = h.order.length; const g = h.order[this.seen - 1]; this.missed = g === 'in' || g === 'near' ? 0 : this.missed + 1; if (this.missed > 2 && h.beat.n > 5) this.once('miss', () => this.says.push('rope_miss')); }
  }
  /** Up again after a fall. */ up() { this.h.up(); this.see('back'); }
  /** The barge is off the rock. */ free() { this.h.free(); this.says.push('rope_free'); this.see('back'); }
}
