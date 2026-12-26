import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { check, RULE, scan } from '../tools/world/readers.mjs';

test('whoever reads a place in the world sends it through the middle of the drawing', () => { const bad = check(); assert.equal(bad.length, 0, bad.join('\n') + '\n\n' + RULE); });
test('and the check bites', () => {
  const wrong = ["const p = h.getWorldPosition(new THREE.Vector3());", "const s = q.set(l.x, 1, l.z).project(cam);", "const e = U.uCam.value;", "m.lookAt(a.x, 2, a.z);", "colorFrag: 'float a = texture2D( uNoise, vWP.xz/9. ).r;'", "colorFrag: 'float a = texture2D( uNoise, laid( vWP.xz, 9. ) ).r+sin( vWP.x*3. );'", "const G = `float f(vec2 p){ return texture2D(uPaint, p*.31).r; }`;", "const F = `float d = distance(vWP.xz, vec2(${RING.x.toFixed(1)}, 0.));`;", "vert: 'float k = fract(sin(dot(floor(p/3.), vec2(12.9,78.2)))*43758.5);'"];
  for (const t of wrong) assert.ok(check(scan('src/new.ts', t), {}).length, 'not found: ' + t);
  const right = ["const p = trueAt(h.getWorldPosition(new THREE.Vector3()));", "const s = toScreen(q.set(l.x, 1, l.z), cam);", "const e = U.uCam.at;", "aim(m, a);", "colorFrag: 'float a = texture2D( uNoise, laid( vWP.xz, 9. )+vWP.y*.1 ).r;'", "const F = `float d = length(vWP.xz+uOrg-vec2(${RING.x.toFixed(1)}, 0.));`;"];
  for (const t of right) assert.deepEqual(check(scan('src/new.ts', t), {}), [], t);
});
test('the worn plaster is still laid on the world by the .replace at the end of inkMat', () => { const t = readFileSync(new URL('../src/render/ink.ts', import.meta.url), 'utf8'); for (const s of ['vWP.zy+7. : vWP.xy', 'distance( vWP.xz, vec2(']) assert.equal(t.split(s).length, 3, s); });
/** Vertex shaders that inkMat puts together know the middle of the drawing only if their `vertPars` bring LAID along (GROUND and INK_PARS contain it). A type check does not see that, and what does not compile is simply not drawn. */
const WORDS = '(?:uOrg|uNear|uNext|uWin[SL]?|uRim|uHave|uSpan)\\b|(?:inWin|lieAt|known|laidK?|rimAt)(?= ?\\()';
const bare = t => { /* a piece of shader kept under a name of its own hides the words */ const names = [...t.matchAll(/\bconst ([A-Z_]+) = (['`])((?:(?!\2)[^])*)\2/g)].filter(m => new RegExp(`\\b(?:${WORDS})`).test(m[3])).map(m => m[1] + '\\b'), re = new RegExp(`\\b(?:${[WORDS, ...names].join('|')})`); return [...t.matchAll(/\bvert: /g)].filter(m => { const end = Math.min(...['colorFrag:', 'pre:', 'inkMat('].map(w => t.indexOf(w, m.index)).filter(i => i > 0), t.length), from = t.lastIndexOf('inkMat(', m.index), head = t.slice(from, m.index), text = t.slice(m.index, end); return re.test(text + head.replace(/uniforms:[^}]*\}/, '')) && !/vertPars:[^;]{0,40}\b(LAID|INK_PARS)\b/.test(head) && !/\$\{(LAID|GROUND|INK_PARS)\}/.test(head); }).length; };
test('a vertex shader that asks for the middle of the drawing brings LAID along', () => {
  const dir = new URL('../src/', import.meta.url); for (const f of readdirSync(dir, { recursive: true }).map(String).filter(f => f.endsWith('.ts') && !f.endsWith('.data.ts'))) assert.equal(bare(readFileSync(new URL(f.replaceAll('\\', '/'), dir), 'utf8')), 0, 'src/' + f + ': put LAID + in front of vertPars');
  const now = readFileSync(new URL('game/breeze.ts', dir), 'utf8'); assert.equal(bare(now.replaceAll('vertPars: LAID + ', 'vertPars: ')), 1, 'the check no longer bites on the case it was written for');
});
