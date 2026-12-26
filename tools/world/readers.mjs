// Finds whoever reads a place in the world and does not send it through the middle of the drawing (src/core/origin.ts). Runs with `npm test`.
//   node tools/world/readers.mjs            what is new since readers.json was written, with the line
//   node tools/world/readers.mjs --all      every reader, also those that do it right
//   node tools/world/readers.mjs --write    takes the counts of today into readers.json; a new entry gets the reason "?" and the test fails until somebody has written a real one
// What it cannot see: a place that has been given another name three lines before. Those show in the picture: node tools/world/origin.mjs shift.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const RULE = `What comes out of a matrix, a shader or the screen is counted from the middle of the drawing, not from the 0 of the world. In code: trueAt(getWorldPosition(...)), aim(thing, place) instead of lookAt, toScreen(place, cam) instead of project, U.uCam.at instead of .value. In a shader: laid(p, 9.) instead of p/9., laidK(p, .3) instead of p*.3, lieAt(uHeight, p) and inWin(p, uWin) for a picture of the land, p+uOrg against a list of places. If it only takes a difference or stays within one body, write the number and the reason into tools/world/readers.json. And build a region round the middle of its own sheet: set group.position to it, never write 8000 into a corner of a mesh.`;
const root = fileURLToPath(new URL('../../', import.meta.url)), LEDGER = root + 'tools/world/readers.json';
/** The pictures that lie on the world. */ const PICT = 'uNoise|uPaint|uRock|uMat|uHeight|uSurvey|uShadeMap|uLampMap';
/** What sends a place the right way, and what may be handed a drawn one because it does so inside. */
const SAFE = /\b(laid|laidK|fnl|inWin|lieAt|known|rimAt|trueAt|drawn|aim|toScreen|seat|cliff|blocks|pb0|strokes|strokesFar|strokesAt|groundColor|scuffs|tuftAt|stonesAt|inkStage|inkFinish|distance)\s*\(/g;
/** Takes the calls of SAFE out of a text, with all that is in their brackets. The length stays, so that lines can be counted. */
function bare(t) { let out = t; for (const m of t.matchAll(SAFE)) { let i = m.index + m[0].length, d = 1; while (i < t.length && d) { const c = t[i++]; if (c === '(') d++; else if (c === ')') d--; } out = out.slice(0, m.index) + out.slice(m.index, i).replace(/[^\n]/g, '\u0001') + out.slice(i); } return out; }
const comments = t => t.replace(/\/\*[\s\S]*?\*\//g, s => s.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`\\])\/\/[^\n]*/g, (s, a) => a + ' '.repeat(s.length - a.length));
/** Kind, what to look for, and what in the same statement makes it right. */
const KINDS = [
  ['matrix', /getWorldPosition\(|setFromMatrixPosition\(|setFromMatrixColumn\([^)]*, *3\)|localToWorld\(|worldToLocal\(|\.matrixWorld\b/g, null, 'a place out of a world matrix'],
  ['screen', /\.project\(|\.unproject\(|\.lookAt\(/g, null, 'the picture, or a look at something'],
  ['light', /new THREE\.(HemisphereLight|SpotLight|RectAreaLight|LightProbe)\b/g, null, 'three.js reads the place of a hemisphere light as its direction: it has to stand at O.x, 1, O.z'],
  ['uniform', /\bu(Cam|See|Ring|Glow|GlowA|Flare|Stones|MkP|Me|Foot)\.value\b/g, null, 'a place in a uniform, not through .at'],
  ['square', /\bHALF\b|\boutside\(/g, null, 'the one square of the delta'], // not asked in src/world: that is the ground as numbers, in true metres, and there HALF is the delta's own sheet
  ['copies', /\.setMatrixAt\(/g, null, 'copies set down in one buffer: seat() them, or build them round their own middle'],
  ['pattern', /\b(vWP|wp)(\.(x|z|xz|zx|xy|zy|yx|yz|xyz|zyx))?\b(?!\s*[;=,)]|\.y\b)\s*[-+*/]|\bdot\(\s*(vWP|wp)\b/g, /uOrg/, 'something drawn on the world'],
  ['picture', new RegExp(`texture2D\\(\\s*(${PICT})\\s*,`, 'g'), /uOrg|\u0001/, 'a picture that repeats or that shows the land'],
  ['hash', /fract\(\s*sin\(/g, /uOrg|\bct\b/, 'chance by place'],
  ['copy', /instanceMatrix\[ *3 *\]/g, /modelMatrix/, 'the place of a copy'],
  ['list', /\$\{[A-Z]+\.(x|z)\b/g, /uOrg/, 'a place written down in a shader'],
];
export const readers = () => readdirSync(root + 'src', { recursive: true }).map(f => String(f).replaceAll('\\', '/')).filter(f => f.endsWith('.ts') && !f.endsWith('.data.ts') && !f.startsWith('spike/') && f !== 'core/origin.ts').sort().flatMap(f => scan('src/' + f, readFileSync(root + 'src/' + f, 'utf8')));
/** All readers in the text of one file. */
export function scan(f, raw) { const L = [], t = comments(raw), b = bare(t);
    for (const [kind, re, ok, what] of KINDS) for (const m of kind === 'square' && (/src\/world\//.test(f) || !/import[^;]*\b(HALF|outside)\b[^;]*layout'/.test(t)) ? [] : t.matchAll(re)) {
      const from = kind === 'list' ? t.lastIndexOf(';', m.index) + 1 : Math.max(...[';', '{', '}'].map(c => t.lastIndexOf(c, m.index)), 0), ends = [';', '{', '}'].map(c => t.indexOf(c, m.index + m[0].length)).filter(i => i > 0), to = kind === 'list' ? t.indexOf(';', m.index) : ends.length ? Math.min(...ends) : t.length; let st = (kind === 'list' ? t : b).slice(from, to < 0 ? t.length : to);
      if (kind === 'picture') { let i = m.index + m[0].length, d = 1; while (i < t.length && d) { const c = t[i++]; if (c === '(') d++; else if (c === ')') d--; } st = b.slice(m.index, i); }
      const hidden = b[m.index] === '\u0001', right = hidden && kind !== 'list' || !!ok?.test(st); L.push({ file: f, line: raw.slice(0, m.index).split('\n').length, kind, what, right, text: raw.slice(Math.max(0, m.index - 40), m.index + 90).replace(/\s+/g, ' ') });
    }
  return L;
}
export const ledger = () => JSON.parse(readFileSync(LEDGER, 'utf8'));
/** What is wrong, in plain words; empty when all is well. */
export function check(L = readers(), book = ledger()) {
  const bad = [], n = {}; for (const r of L) if (!r.right) ((n[r.file] ??= {})[r.kind] ??= []).push(r);
  for (const [f, k] of Object.entries(n)) for (const [kind, l] of Object.entries(k)) { const [c, why] = book[f]?.[kind] ?? [0, '']; if (l.length > c) bad.push(`${f}: ${l.length} times ${l[0].what}, ${c} known${why ? ` (${why})` : ''}\n${l.map(r => `    line ${r.line}: ...${r.text}`).join('\n')}`); else if (!why || why === '?') bad.push(`${f}: ${kind} stands in readers.json without a reason`); }
  return bad;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const L = readers(); if (process.argv.includes('--write')) { let old = {}; try { old = ledger(); } catch { /* the first time */ } const o = {}; for (const r of L) if (!r.right) { const q = (o[r.file] ??= {}); q[r.kind] = [(q[r.kind]?.[0] ?? 0) + 1, old[r.file]?.[r.kind]?.[1] ?? '?']; } writeFileSync(LEDGER, '{\n' + Object.entries(o).map(([f, k]) => `  ${JSON.stringify(f)}: {\n${Object.entries(k).map(([a, b]) => `    ${JSON.stringify(a)}: [${b[0]}, ${JSON.stringify(b[1])}]`).join(',\n')}\n  }`).join(',\n') + '\n}\n'); }
  if (process.argv.includes('--all')) for (const r of L) console.log(`${r.right ? '  ' : '! '}${r.file}:${r.line} ${r.kind} ...${r.text}`);
  const bad = check(L); console.log(bad.length ? bad.join('\n') + '\n\n' + RULE : `${L.length} readers of a place, ${L.filter(r => r.right).length} through the origin, the rest known`); process.exit(bad.length ? 1 : 0);
}
