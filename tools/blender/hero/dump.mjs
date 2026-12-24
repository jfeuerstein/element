// Writes the hero that is built in code to work/old.json: the sculpted head is fitted to the places where the game draws eyes, brows and mouth.
// usage: node tools/blender/hero/dump.mjs   (with the dev server running)
import { mkdirSync, writeFileSync } from 'node:fs'; import { open } from '../../browser.mjs';
const { b, p } = await open((process.argv[2] ?? 'http://127.0.0.1:5199/') + '?hero=old', 400, 300, 1); await p.waitForFunction(() => window.__g, null, { timeout: 180000 });
const d = await p.evaluate(() => { const g = window.__g, r = g.rig, sk = r.mesh.skeleton, geo = r.mesh.geometry, out = { bones: [], attrs: {}, look: r.look, dim: r.dim, keep: r.root.scale.x };
  out.bones = sk.boneInverses.map((m, i) => ({ i, parent: sk.bones.indexOf(sk.bones[i].parent), m: m.clone().invert().elements.slice(), s: sk.bones[i].scale.toArray() }));
  const b64 = a => { const u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
  for (const k in geo.attributes) { const a = geo.attributes[k]; out.attrs[k] = { size: a.itemSize, type: a.array.constructor.name, data: b64(a.array) }; } out.index = { type: geo.index.array.constructor.name, data: b64(geo.index.array) }; return out; });
const dir = new URL('./work/', import.meta.url); mkdirSync(dir, { recursive: true }); writeFileSync(new URL('old.json', dir), JSON.stringify(d)); await b.close(); console.log('work/old.json written');
