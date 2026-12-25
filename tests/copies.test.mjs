import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createServer } from 'vite';
globalThis.document ??= { createElement: () => ({ getContext: () => null, style: {} }), addEventListener() {}, getElementById: () => null };
const v = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } }); after(() => v.close());
const { Copies, rows } = await v.ssrLoadModule('/src/render/copies.ts');
const put = P => P.flatMap(([x, y, z, s = 1]) => [s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, x, y, z, 1]), geo = () => new THREE.BoxGeometry(1, 1, 1), mat = new THREE.MeshBasicMaterial();
/** An eye that sees everything within `far`. */ const eye = (x, y, z, far = 1e9) => ({ x, y, z, sees: (a, b, c, r) => (Math.hypot(a - x, b - y, c - z) - r < far ? 2 : 0), shaded: () => 2 }), sun = new THREE.Vector3(0, 1, 0);
const xs = m => Array.from({ length: m.count }, (_, i) => m.instanceMatrix.array[i * 16 + 12]).sort((a, b) => a - b);

test('places are put in order by stretches of ground, each with a ball that holds its copies', () => {
  const P = []; for (let i = 0; i < 300; i++) P.push([(i * 37) % 101, (i * 7) % 13, 5000 + ((i * 53) % 97), 1 + (i % 3)]); const R = rows(put(P), [0, 0.5, 0, 0.9], 16, P.flatMap((_, i) => [i, 0, 0]), { x: 0, z: 5120 }), n = R.cells.length / 6; assert.equal(R.at.length, 300 * 16); let next = 0;
  for (let c = 0; c < n; c++) { const [x, y, z, r, a, b] = R.cells.subarray(c * 6, c * 6 + 6); assert.equal(a, next); assert.ok(b > a); next = b; for (let i = a; i < b; i++) { const [X, Y, Z] = R.at.subarray(i * 16 + 12, i * 16 + 15), s = R.at[i * 16], q = P[R.tint[i * 3]]; assert.deepEqual([X, Y, Z + 5120, s], q, 'each keeps its colour'); assert.ok(Math.hypot(X - x, Y + s * 0.5 - y, Z - z) + 0.9 * s <= r + 1e-9); } } assert.equal(next, 300); assert.ok(n > 20 && n < 120, String(n));
  assert.equal(rows(put(P), [0, 0, 0, 1], 0).cells.length / 6, 300, 'a house is a cell of its own');
});
test('near ones in full, far ones plainly, and nobody twice; a list is written only when it changes', () => {
  const P = []; for (let i = 0; i < 400; i++) P.push([i, 0, 0]); const C = new Copies({ x: 0, z: 0 }), a = geo(), b = geo(), w = geo(), d = geo(); C.add({ rows: rows(put(P), [0, 0, 0, 0.5], 16), forms: [{ to: 38, bits: [{ geo: a, mat }, { geo: w, mat }] }, { to: Infinity, bits: [{ geo: b, mat }] }], dark: { geo: d, mat, to: 105 } }); const [A, W, B, D] = C.group.children; assert.equal(A.instanceMatrix, W.instanceMatrix); assert.deepEqual(C.darks, [D]);
  C.look(eye(100, 0, 0), sun); assert.equal(A.count + B.count, 400); assert.equal(W.count, A.count); assert.deepEqual([...xs(A), ...xs(B)].sort((p, q) => p - q), P.map(p => p[0])); assert.ok(xs(A).every(x => Math.abs(x - 100) < 38 + 17)); assert.ok(xs(B).every(x => Math.abs(x - 100) >= 36)); assert.ok(D.count > A.count && D.count < 260); assert.ok(!D.visible && D.castShadow, 'the shadow is never seen itself'); assert.ok(C.wrote > 0);
  C.look(eye(100, 0, 0), sun); assert.equal(C.wrote, 0); C.look(eye(100.4, 0, 0), sun); assert.equal(C.wrote, 0);
  /* to and fro over the line: it does not flicker */ let turns = 0; for (let i = 0; i < 40; i++) { C.look(eye(100 + (i % 2) * 1.2, 0, 0), sun); if (i > 1 && C.wrote) turns++; } assert.equal(turns, 0);
  C.look(eye(100, 0, 0, 60), sun); assert.ok(A.count + B.count < 200); assert.equal(C.drawn, A.count + B.count); C.look(eye(1e5, 0, 0, 60), sun, true); assert.equal(A.count + B.count + D.count, 0); assert.ok(!A.visible && !B.visible && !D.castShadow);
});
test('a town and its quays, for an eye that walks: what one look costs', () => {
  const C = new Copies({ x: 1280, z: -1280 }), R = (i, k) => (Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1; for (let s = 0; s < 8; s++) { const P = []; for (let i = 0; i < 320; i++) P.push([1280 + R(i, s) * 200, 100 + R(i, 9) * 20, -1280 + R(i, s + 20) * 200]); C.add({ rows: rows(put(P), [0, 0, 0, 1], 16, undefined, { x: 1280, z: -1280 }), forms: [{ to: 38, bits: [{ geo: geo(), mat }] }, { to: Infinity, bits: [{ geo: geo(), mat }] }], dark: { geo: geo(), mat, to: 105 } }); }
  for (let s = 0; s < 12; s++) { const P = []; for (let i = 0; i < 45; i++) P.push([1280 + R(i, s) * 300, 100, -1280 + R(i, s + 20) * 300]); C.add({ rows: rows(put(P), [0, 4, 0, 7], 0, P.flatMap(() => [1, 1, 1]), { x: 1280, z: -1280 }), forms: [32, 118, Infinity].map(to => ({ to, bits: [{ geo: geo(), mat }, { geo: geo(), mat }] })), dark: { geo: geo(), mat, to: 105 } }); }
  assert.equal(C.count, 8 * 320 + 540); const T = []; let bytes = 0, most = 0; for (let i = 0; i < 600; i++) { const c = process.cpuUsage(); C.look(eye(1080 + i * 0.7, 105, -1280, 260), sun); const u = process.cpuUsage(c); T.push((u.user + u.system) / 1000); bytes += C.wrote; most = Math.max(most, C.wrote); } T.splice(0, 60); T.sort((a, b) => a - b); console.log(`a look over ${C.count} copies: mean ${(T.reduce((a, b) => a + b) / T.length).toFixed(2)} ms, 99 of 100 under ${T[Math.floor(T.length * 0.99)].toFixed(2)} ms; ${(bytes / 600 / 1000).toFixed(0)} KB written a frame, most ${(most / 1000).toFixed(0)} KB`); assert.ok(most < 700000);
});
