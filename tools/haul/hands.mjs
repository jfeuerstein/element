/** Kinds of hands on the rope. Each is given the haul and answers, for a moment in time, which keys are down. They only use what a player hears and sees: the knock when it sounds, the shoulders in front, wet stone two steps ahead. They are guesses at people (a first answer takes 230 ms, a trained beat is off by 45 ms, an untrained one by 90), not people. */
const rnd = s => () => ((s = (s * 16807) % 2147483647) / 2147483647), bell = r => r() + r() + r() + r() - 2;
const beat = (sd, bias, opt = {}) => (h, seed) => { const r = rnd(seed * 977 + 13); let n = -1, heard = [], from = 0, to = 0, planned = -1, was = 0, side = 0;
  return t => { if (h.beat.n !== n && h.beat.n) { n = h.beat.n; const loud = h.path.loud(h.here) > 0.5; if (!loud || opt.eyes) heard.push(h.beat.at + (loud ? 0.12 : 0)); if (heard.length > 4) heard.shift(); }
    const L = h.beat.len, len = heard.length > 1 ? (heard.at(-1) - heard[0]) / (heard.length - 1) : L, next = heard.length ? heard.at(-1) + (Math.floor((t - heard.at(-1) + len * 0.4) / len) + 1) * len : 1e9;
    if (heard.length < 3) { if (heard.length && planned !== n) { planned = n; from = h.beat.at + 0.23 + bell(r) * 0.05; to = from + L * 0.42; } } else if (t > to && t > next - len * 0.5 && was < next - len * 0.5) { was = next; from = next + bias + bell(r) * sd; to = from + L * (0.47 + bell(r) * 0.06); }
    const wet = opt.blind ? 0 : h.path.wet(h.here + 1.4); if (wet) side = -wet; return { lean: t >= from && t < to, rock: !!wet && side < 0 && h.me.side > -0.7, river: !!wet && side > 0 && h.me.side < 0.7 }; }; };
export const HANDS = {
  trained: beat(0.045, -0.02), untrained: beat(0.09, 0.03, { eyes: 1 }), late: beat(0.05, 0.2), deaf: beat(0.07, 0.09, { eyes: 1 }), blind: beat(0.05, 0, { blind: 1 }),
  holds: () => () => ({ lean: true }), mashes: () => t => ({ lean: (t * 5) % 1 < 0.5 }), nothing: () => () => ({}), talks: (h, s) => { const p = beat(0.05, 0)(h, s); return t => (t % 20 > 12 ? {} : p(t)); },
};
