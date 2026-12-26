/** Kinds of hands on the bucket. Each is given the hour and answers which keys are down now. They only use what a player hears and sees: how near the water is, that it is full, how far the bucket swings, the next corner. Guesses at people (a first answer takes 230 ms), not people. */
const rnd = s => () => ((s = (s * 16807) % 2147483647) / 2147483647), bell = r => r() + r() + r() + r() - 2;
/** `beat` seconds from one pull to the next, `sd` how uneven, `care` 0 to 1: how much of what he sees he acts on. */
const person = (beat, sd, care, opt = {}) => (h, seed) => { const r = rnd(seed * 977 + 13); let next = 0, till = 0, ph = '', since = 0, rest = 0;
  return t => { if (h.phase !== ph) { ph = h.phase; since = t; next = t + 0.35; till = 0; rest = 0; } const late = t - since < 0.23; if (late) return {};
    if (ph === 'down') { const left = 29 - h.rope; return { lean: care > 0.2 && left < h.v * (0.9 + 0.5 * care) && h.v > 2.1 }; }
    if (ph === 'fill' || ph === 'up') { if (ph === 'fill' && h.water < (care > 0.5 ? 1 : 0.75)) return {}; if (t >= next) { till = next + 0.62 + bell(r) * 0.05; next += beat + bell(r) * sd; } return { lean: t < till }; }
    if (ph === 'stair') { const seen = Math.abs(h.swing) > 0.36 - 0.17 * care, corner = [12, 30, 48].some(c => h.s < c && h.s > c - 1.3); if (care > 0.3 && ((seen && t > rest + 1.2) || (corner && care > 0.7 && t > rest + 1.5))) rest = t + (corner ? 0.3 : 0.75) + 0.1 * bell(r); return { lean: t > rest, run: !!opt.run }; }
    if (ph === 'tip') { const o = h.tilt - 0.24 - 0.56 * (1 - h.water); return { lean: o < 0.1 + 0.3 * (1 - care) }; }
    return { lean: ph === 'hang' && t - since > 2.5 }; }; };
export const HANDS = { careful: person(1.2, 0.05, 1), slow: person(1.7, 0.08, 0.9), usual: person(1.15, 0.11, 0.6), careless: person(1.0, 0.2, 0.1), runs: person(0.9, 0.12, 0.5, { run: 1 }), uneven: person(1.3, 0.4, 0.5), holds: () => () => ({ lean: true }), /** waits for the name of the key, every time */ late: (h, s) => { const p = person(1.15, 0.11, 0.6)(h, s); return t => (h.pt < 4 ? {} : p(t)); }, mashes: () => t => ({ lean: (t * 5) % 1 < 0.5 }) };
