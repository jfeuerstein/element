import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { check, RULE, scan } from '../tools/world/readers.mjs';

test('whoever reads a place in the world sends it through the middle of the drawing', () => { const bad = check(); assert.equal(bad.length, 0, bad.join('\n') + '\n\n' + RULE); });
test('and the check bites', () => {
  const wrong = ["const p = h.getWorldPosition(new THREE.Vector3());", "const s = q.set(l.x, 1, l.z).project(cam);", "const e = U.uCam.value;", "m.lookAt(a.x, 2, a.z);", "colorFrag: 'float a = texture2D( uNoise, vWP.xz/9. ).r;'", "colorFrag: 'float a = texture2D( uNoise, laid( vWP.xz, 9. ) ).r+sin( vWP.x*3. );'", "const G = `float f(vec2 p){ return texture2D(uPaint, p*.31).r; }`;", "const F = `float d = distance(vWP.xz, vec2(${RING.x.toFixed(1)}, 0.));`;", "vert: 'float k = fract(sin(dot(floor(p/3.), vec2(12.9,78.2)))*43758.5);'"];
  for (const t of wrong) assert.ok(check(scan('src/new.ts', t), {}).length, 'not found: ' + t);
  const right = ["const p = trueAt(h.getWorldPosition(new THREE.Vector3()));", "const s = toScreen(q.set(l.x, 1, l.z), cam);", "const e = U.uCam.at;", "aim(m, a);", "colorFrag: 'float a = texture2D( uNoise, laid( vWP.xz, 9. )+vWP.y*.1 ).r;'", "const F = `float d = length(vWP.xz+uOrg-vec2(${RING.x.toFixed(1)}, 0.));`;"];
  for (const t of right) assert.deepEqual(check(scan('src/new.ts', t), {}), [], t);
});
test('the worn plaster is still laid on the world by the .replace at the end of inkMat', () => { const t = readFileSync(new URL('../src/render/ink.ts', import.meta.url), 'utf8'); for (const s of ['vWP.zy+7. : vWP.xy', 'distance( vWP.xz, vec2(']) assert.equal(t.split(s).length, 3, s); });
