import { readFileSync } from 'node:fs';
/** Who says "don't". Everybody else says "do not", and then it means something. The bench at the Warm Wall and the people in the streets shorten theirs, too. */
export const LOOSE = ['wick', 'kip', 'rin', 'veck', 'ilo', 'sela', 'min', 'harrit'], SHORT = /\b(\w+n't|\w+'(m|ve|re|ll|d)|(it|that|there|who|what|where|he|she|let|here)'s)\b/i, LONG = /\b(do not|does not|did not|is not|cannot|could not|would not|I am [a-z]|it is [a-z]|that is [a-z]|there is [a-z])/i;
export const loose = who => LOOSE.includes(who.replace('stair.', ''));
 import { inflateSync } from 'node:zlib';
// ── the box: 800 wide, less a frame of 30 and a margin of 12 on each side; two lines high (style.css, `.talk`), as in tales.test.mjs
const BOX = 800 - 60 - 24;
function widths(file, size) { // advance widths out of a .woff
  const b = readFileSync(`node_modules/@fontsource/${file}`), n = b.readUInt16BE(12), t = {}; for (let i = 0; i < n; i++) { const o = 44 + i * 20, at = b.readUInt32BE(o + 4), c = b.readUInt32BE(o + 8), l = b.readUInt32BE(o + 12), d = b.subarray(at, at + c); t[b.toString('latin1', o, o + 4)] = c < l ? inflateSync(d) : d; }
  const em = t.head.readUInt16BE(18), nh = t.hhea.readUInt16BE(34), cm = t.cmap; let sub = 0; for (let i = 0; i < cm.readUInt16BE(2); i++) { const o = cm.readUInt32BE(4 + i * 8 + 4); if (cm.readUInt16BE(o) === 4) sub = o; } const sc = cm.readUInt16BE(sub + 6) / 2;
  const glyph = ch => { for (let i = 0; i < sc; i++) { const e = cm.readUInt16BE(sub + 14 + i * 2); if (ch > e) continue; const s = cm.readUInt16BE(sub + 16 + sc * 2 + i * 2); if (ch < s) return 0; const d = cm.readUInt16BE(sub + 16 + sc * 4 + i * 2), ro = sub + 16 + sc * 6 + i * 2, r = cm.readUInt16BE(ro); return r ? cm.readUInt16BE(ro + r + (ch - s) * 2) : (ch + d) & 65535; } return 0; };
  return s => [...s].reduce((w, c) => w + t.hmtx.readUInt16BE(Math.min(glyph(c.codePointAt(0)), nh - 1) * 4), 0) / em * size;
}
export const spokenW = widths('alegreya-sans/files/alegreya-sans-latin-500-normal.woff', 21), toldW = widths('klee-one/files/klee-one-latin-600-normal.woff', 20);
export const rows = (l, w = BOX) => { const m = /^(@[\w.]+ )?\*/.test(l) ? toldW : spokenW; let n = 1, x = 0; for (const q of l.replace(/^@[\w.]+ /, '').replace(/^\*/, '').replace(/(~[a-zA-Z!] )/g, '').split(' ')) { const a = m(q); if (x && x + m(' ') + a > w) { n++; x = a; } else x += (x ? m(' ') : 0) + a; } return n; };
