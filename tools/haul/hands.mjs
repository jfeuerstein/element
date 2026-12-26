/** Kinds of hands. Each is given the haul and answers, for a moment in time, which keys are down. They only use what a player hears and sees: the knock when it sounds, the back in front, the rope. */
const rnd = s => () => ((s = (s * 16807) % 2147483647) / 2147483647), bell = r => (r() + r() + r() + r() - 2) * 1.0; // about one wide
const beat = (sd, bias, opt = {}) => (h, seed) => { const r = rnd(seed * 977 + 13); let n = -1, heard = [], from = 0, to = 0, foot = 0, planned = -1, was = 0;
  return t => { if (h.beat.n !== n && h.beat.n) { n = h.beat.n; const loud = h.path.loud(h.at(17)) > 0.5; if (!loud || opt.eyes) heard.push(h.beat.at + (loud ? 0.12 : 0)); if (heard.length > 4) heard.shift(); }
    const L = h.beat.len, len = heard.length > 1 ? (heard.at(-1) - heard[0]) / (heard.length - 1) : L, k = heard.length ? Math.floor((t - heard.at(-1) + len * 0.4) / len) + 1 : 0, next = heard.length ? heard.at(-1) + k * len : 1e9;
    if (heard.length < 3) { /* not in the beat yet: answers what is heard */ if (heard.length && planned !== n) { planned = n; from = h.beat.at + 0.23 + bell(r) * 0.05; to = from + L * 0.42; foot ^= 1; } }
    else if (t > to && t > next - len * 0.5 && was < next - len * 0.5) { was = next; from = next + bias + bell(r) * sd; const wet = h.slab?.(); to = from + (opt.feet && h.way === 'feet' ? (wet && r() < opt.feet ? 0.2 : 0.5) : L * (0.47 + bell(r) * 0.06)); foot ^= 1; if (opt.feet && r() > opt.feet) foot ^= 1; }
    const d = t >= from && t < to; return h.way === 'feet' ? { left: d && !foot, right: d && !!foot } : { lean: d }; }; };
/** without a knock: leans when the back in front leans, a little later */
const follow = lag => h => { const q = []; return t => { const w = h.folk.find(f => f.loop === 15); q.push(w.lean > 0.35); while (q.length > lag * 120) q.shift(); return { lean: q[0] }; }; };
const both = (b, f) => (h, s) => (h.way === 'line' ? f : b)(h, s);
export const HANDS = {
  trained: both(beat(0.045, -0.02, { feet: 0.95 }), follow(0.12)), untrained: both(beat(0.09, 0.03, { feet: 0.8, eyes: 1 }), follow(0.25)), late: both(beat(0.05, 0.2, { feet: 0.8 }), follow(0.5)), deaf: both(beat(0.07, 0.09, { feet: 0.9, eyes: 1 }), follow(0.2)),
  holds: h => () => (h.way === 'feet' ? { left: true } : { lean: true }), mashes: h => t => { const d = (t * 5) % 1 < 0.5; return h.way === 'feet' ? { left: d && Math.floor(t * 5) % 2 < 1, right: d && Math.floor(t * 5) % 2 > 0 } : { lean: d }; }, nothing: () => () => ({}), talks: (h, s) => { const p = beat(0.05, 0, { feet: 0.9 })(h, s); return t => (t % 20 > 12 ? {} : p(t)); },
};
