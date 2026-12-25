// Photographs animals from all round on a bare stage, or measures their feet. usage: node tools/beasts/look.mjs out.png <what> <kind> ...
// what: sides (five sides) | one or more of stand,lie,walk,trot,run,turn,climb,jump,look,fright,fly with commas (a row over time for each side) | feet: no picture, <kind> is then kind:speed[:turn]
// env: PORT, CW, CH, N pictures in a row, AN=0,45,90,... sides, EL height of the eye in degrees, Z zoom, AT=x,y,z point looked at, SP speed for walk
import { writeFileSync } from 'node:fs'; import { open } from '../browser.mjs';
const [out, what, ...ids] = process.argv.slice(2), E = process.env, url = 'http://127.0.0.1:' + (E.PORT ?? 5199) + '/', { b, p, errs } = await open('about:blank', 400, 300);
await p.route('**/__stage', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><body><script type="module" src="/tools/beasts/stage.ts"></script>' })); await p.goto(url + '__stage'); await p.waitForFunction(() => window.__ready, null, { timeout: 120000 });
if (what === 'feet') for (const a of ids) { const [k, sp, tu] = a.split(':'); console.log(await p.evaluate(([k, s, t]) => __slide(k, s, t), [k, +(sp ?? 1), +(tu ?? 0)])); }
else {
  const AT = E.AT ? E.AT.split(',').map(Number) : undefined, AN = (E.AN ?? (what === 'sides' ? '40,90,145,0' : '35,90,145')).split(',').map(Number), N = +(E.N ?? 8), cells = [];
  const DO = { jump: [3, .15, { jump: 3.05, sp: 8 }], turn: [3, .11, { turn: 1.6 }], climb: [3, .12, { slope: .62, sp: 3.2, ridden: 1 }], stand: [3, .8, {}], lie: [14.4, .3, {}], walk: [3, .1, { sp: +(E.SP ?? 1.5) }], trot: [3, .0714, { sp: 3.5 }], run: [3, .0714, { sp: +(E.SP ?? 11) }], look: [3, .3, { heed: [+(E.SIDE ?? 1.1), 1.6, 3] }], fright: [3, .3, { heed: [+(E.SIDE ?? 1.1), 1.6, 2, 1] }], fly: [3, .2, { fly: 3 }] };
  if (what === 'sides') for (const k of ids) { for (const an of AN) cells.push({ k, an, el: +(E.EL ?? 7), z: +(E.Z ?? 1.15), at: AT, t: 1.2, steps: [.9] }); if (!E.AN) cells.push({ k, an: 60, el: 50, z: 1.1, t: 1.2, steps: [.9] }); }
  else for (const k of ids) for (const w of what.split(',')) for (const an of AN) for (let i = 0; i < N; i++) { const [t0, dt, o] = DO[w]; cells.push({ k, an, el: +(E.EL ?? 6), z: +(E.Z ?? .95), at: AT, floor: 1, t: t0 + i * dt, steps: [w === 'lie' ? .5 : 2], s: i ? '' : `${k} ${w} ${an}`, ...o }); }
  const cols = what === 'sides' ? AN.length + (E.AN ? 0 : 1) : N; await p.evaluate(([c, n, w, h]) => __sheet(c, n, w, h), [cells, cols, +(E.CW ?? (what === 'sides' ? 430 : 240)), +(E.CH ?? (what === 'sides' ? 330 : 210))]); writeFileSync(out, Buffer.from((await p.evaluate(() => document.getElementById('out').toDataURL('image/png'))).split(',')[1], 'base64')); console.log('wrote ' + out);
}
console.log(errs.length ? '!!! ' + errs.slice(0, 2).join('\n').slice(0, 1500) : 'no page errors'); await b.close();
