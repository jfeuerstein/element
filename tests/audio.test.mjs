// Every sound the game asks for by name is made without a fault, and no name stands twice in the list. (A second "whistle" once swallowed the one that calls Button, and the whole game stood still.)
import { readdirSync, readFileSync, statSync } from 'node:fs'; import { join } from 'node:path'; import test from 'node:test'; import assert from 'node:assert/strict'; import { createServer } from 'vite';
globalThis.addEventListener = () => {}; globalThis.document = { addEventListener() {} };
const v = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } }); test.after(() => v.close());
const files = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? (f === 'spike' ? [] : files(p)) : /\.ts$/.test(f) && !/\.data\.ts$/.test(f) ? [p] : []; });
const text = readFileSync('src/audio/audio.ts', 'utf8'), from = text.indexOf('  play(n: string'), body = text.slice(from, text.indexOf('\n  }\n', from)), kinds = [...body.matchAll(/case '([a-z0-9]+)':/g)].map(m => m[1]);
test('no sound stands twice in the list', () => { assert.ok(kinds.length > 40); assert.deepEqual(kinds.filter((k, i) => kinds.indexOf(k) !== i), []); });
test('every sound that is asked for is there, and is made without a fault', async () => {
  const { AudioSys: A } = await v.ssrLoadModule('/src/audio/audio.ts'), node = () => new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 1 : k in t ? t[k] : (t[k] = node())), set: (t, k, x) => ((t[k] = x), true), apply: (_t, _s, a) => { for (const x of a) if (typeof x === 'number') assert.ok(Number.isFinite(x), 'a number that is none'); return a[0] && typeof a[0] === 'function' ? a[0] : node(); } });
  const au = new A(), ctx = node(); Object.assign(ctx, { state: 'running', currentTime: 1, sampleRate: 8000, createBuffer: (_n, l) => ({ getChannelData: () => new Float32Array(l) }) }); Object.assign(au, { ctx, sfx: node(), mus: node(), rev: node(), noise: node() });
  const asked = new Set(); for (const f of files('src')) for (const m of readFileSync(f, 'utf8').matchAll(/au\.play\((?:'([^']+)'|`([^`]+)`)/g)) asked.add(m[1] ?? m[2].replace(/([-:]?)\$\{.*$/, (_, d) => (d ? d + '1' : ''))); assert.ok(asked.size > 40);
  for (const n of asked) { const k = n.split('-')[0]; assert.ok(kinds.includes(k), `nobody makes the sound "${n}"`); assert.doesNotThrow(() => au.play(n), n); }
});
