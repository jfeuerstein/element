/** Proof 9 as somebody plays it, with the keys a person has: node tools/pipes/keys.mjs <save.json> [up|shut] [out.png]. env URL, PW, PH, FPS (60), ALLY, HOUR, PICS=name,name (which moments are drawn; all if empty), COLS. */
import { feet } from './feet.mjs'; const [save, end = 'up', png] = process.argv.slice(2), k = await feet(save, { png, pics: process.env.PICS });
for (const part of ['open', 'water', 'down', 'dyes', 'clay', 'lift', 'end', 'told']) await k.run(part, { end });
console.log('seconds', await k.p.evaluate(() => Math.round(K.time()))); await k.done();
