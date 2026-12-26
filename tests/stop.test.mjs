// The hero sets off at any moment of a small step on the spot, and stops at any moment of a stride: before a second is over both feet are on the ground under him.
import test from 'node:test'; import assert from 'node:assert/strict'; import { createServer } from 'vite';
globalThis.document = { createElement: () => ({ getContext: () => null, style: {} }), addEventListener() {} };
const v = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } }); test.after(() => v.close()); const load = p => v.ssrLoadModule('/src/' + p);
const P = await load('models/people.ts'), { PLAYER } = await load('data/cast.ts'), T = await import('three');
const make = () => { const g = P.growing(PLAYER); let r; do r = g.next(); while (!r.done); return r.value; };
for (const [flow, name] of [[true, 'drawn in every frame'], [false, 'fourteen drawings a second']]) test('he comes to rest with both feet on the ground, ' + name, () => {
  const r = make(), at = new T.Vector3(); let t = 0; const go = (mode, speed, s) => { for (let k = Math.round(s * 60); k > 0; k--) { t += 1 / 60; r.root.position.x += Math.sin(r.root.rotation.y) * speed / 60; r.root.position.z += Math.cos(r.root.rotation.y) * speed / 60; P.animate(r, { mode, speed, flow }, t, 1 / 60); } };
  const bad = []; for (const speed of [2.2, 6.4]) for (let k = 0; k < 16; k++) for (const s of [0.31, 0.44, 0.57]) { go('idle', 0, 1.1); r.root.rotation.y += k % 2 ? 0.9 : -0.9; /* he turns, so the feet follow one after the other */ go('idle', 0, 0.05 + k / 40); go('walk', speed, s + k * 0.017); go('idle', 0, 0.95); r.root.updateMatrixWorld(true);
    [r.tL, r.tR].forEach((f, i) => { r.root.worldToLocal(f.getWorldPosition(at)); if (at.y > 0.13 || Math.hypot(at.x, at.z) > 0.32) bad.push(`${i ? 'right' : 'left'} ${at.toArray().map(q => q.toFixed(2))} after ${speed} m/s, ${k}, ${s}`); }); }
  assert.deepEqual(bad.slice(0, 5), [], bad.length + ' times a foot is left behind'); });
