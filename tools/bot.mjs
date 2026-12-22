// Plays the game from the first morning to the last page. usage: node tools/bot.mjs [seed] [ally] [url]
import { readFileSync } from 'node:fs';
import { open } from './browser.mjs';
const seed = +(process.argv[2] ?? 1), ally = process.argv[3] ?? 'tavik', url = process.argv[4] ?? 'http://127.0.0.1:5199/', limit = +(process.env.LIMIT ?? 900) * 1000;
const P = [['publish'], ['seal'], ['amend'], ['amend', 'publish', 'seal']][seed % 4]; const all = ['flats', 'magpie', 'terns', 'tollgate', 'mirror', 'fold', 'windharp']; const order = all.slice(seed % 7).concat(all.slice(0, seed % 7));
const { b, p, errs } = await open(url, 480, 270); await p.waitForFunction(() => window.__g, null, { timeout: 180000 }); await p.evaluate(() => { window.__hold = true; window.__fixed = true; }); await p.addScriptTag({ content: readFileSync(new URL('./bot-page.js', import.meta.url), 'utf8') });
await p.evaluate(() => { __g.set.skipFights = false; [...document.querySelectorAll('.title .menu button')].find(q => /New/.test(q.textContent)).click(); }); await p.evaluate(o => __bot.start(o), { policy: P, order, ally, pao: seed % 2 === 0, pins: seed % 3 === 0, rnd: seed * 7919 + 1 });
const t0 = Date.now(); let r; do { r = await p.evaluate(() => __bot.run(4000)); for (const l of r.log) console.log(`[${seed}] ${l}`); if (errs.length) break; } while (!r.done && Date.now() - t0 < limit);
const s = await p.evaluate(() => ({ pages: __g.s.pages, fin: __g.s.flags.fin, stones: __g.s.stones.length, lies: __g.s.lies.length, named: __g.s.named.length, day: __g.s.day, walked: Math.round(__bot.walked), warps: __bot.warps, stats: __bot.stats, state: __g.state, at: __g.pl.p.toArray().map(Math.round), obj: __g.obj + ' / ' + __g.sub }));
console.log(`[${seed}] ${r.done ? 'FINISHED' : 'DID NOT FINISH'} game time ${Math.round(r.t / 60)} min, real ${Math.round((Date.now() - t0) / 1000)}s`, JSON.stringify(s), 'errors:', errs.slice(0, 3)); await b.close(); process.exit(r.done && !errs.length ? 0 : 1);
