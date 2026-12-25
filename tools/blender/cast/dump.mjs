// Writes people as the game builds them in code to work/<id>/old.json: sculpted parts are fitted to these figures and to the places where the game draws their faces.
// usage: PORT=5199 node tools/blender/cast/dump.mjs dao tavik ...   or   all        (with the dev server running)
import { mkdirSync, writeFileSync } from 'node:fs'; import { open } from '../../browser.mjs';
const { b, p } = await open(`http://127.0.0.1:${process.env.PORT ?? 5199}/tools/studio/index.html?hero=old`, 200, 200, 1); await p.waitForFunction(() => window.studio, null, { timeout: 90000 });
let ids = process.argv.slice(2); if (ids[0] === 'all') ids = await p.evaluate(() => studio.ids.filter(i => !studio.look(i).head));
for (const id of ids) { const d = await p.evaluate(i => { const o = studio.dump(i); studio.forget(); return o; }, id), dir = new URL(`./work/${id}/`, import.meta.url); mkdirSync(dir, { recursive: true }); writeFileSync(new URL('old.json', dir), JSON.stringify(d)); console.log(id, d.look.hairStyle, 'head scale', Math.cbrt(d.bones[2].m[0] * d.bones[2].m[5] * d.bones[2].m[10]).toFixed(3)); }
await b.close();
