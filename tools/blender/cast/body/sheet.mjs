// Pictures of people on the bare stage (stage.ts), many views on one sheet.
// node sheet.mjs out.png <body|close|top|sit|low|fight|move|hands> ids...      PORT=5199 OUT=folder CW CH QUERY=?hero=old AN=0,45,..
import { mkdirSync } from 'node:fs'; import { open } from '../../../browser.mjs';
const [out, what = 'body', ...ids] = process.argv.slice(2), cw = +(process.env.CW ?? 260), ch = +(process.env.CH ?? 460), dir = (process.env.OUT ?? 'shots').replace(/\/?$/, '/'); mkdirSync(dir, { recursive: true });
const { b, p, errs } = await open(`http://127.0.0.1:${process.env.PORT ?? 5199}/tools/blender/cast/body/stage.html${process.env.QUERY ?? ''}`, cw, ch); await p.waitForFunction(() => window.ready, null, { timeout: 120000 }).catch(e => { console.log(errs.join('\n')); throw e; });
const AN = (process.env.AN ?? '0,45,90,135,180,270').split(',').map(Number), DISC = (process.env.DISC ?? 'earth,fire,water,air').split(','), SETS = {
  body: AN.map(an => ({ an })),
  sit: AN.map(an => ({ an, y: 0.75, span: 1.5, pose: { mode: 'sit' } })),
  close: AN.map(an => ({ an, el: +(process.env.EL ?? 4), x: +(process.env.X ?? 0), y: +(process.env.Y ?? 1.2), span: +(process.env.SPAN ?? 0.9) })),
  top: [[0, 50], [60, 50], [180, 45], [0, -20], [90, -20], [180, -20]].map(([an, el]) => ({ an, el })),
  fight: DISC.flatMap(d => [{ an: 90, y: 0.8, span: 2.1, pose: { mode: 'guard', disc: d, cam: 1 } }, { an: 0, y: 0.8, span: 2.1, pose: { mode: 'guard', disc: d, cam: 1 } }, { an: 90, y: 0.8, span: 2.2, at: 0.1, pose: { mode: 'guard', disc: d, cam: 1, castKind: 'strike' } }, { an: 200, y: 0.8, span: 2.2, at: 0.1, pose: { mode: 'guard', disc: d, cam: 1, castKind: 'strike' } }]),
  low: DISC.flatMap(d => [-40, 45, 135, 215].map(an => ({ an, y: 0.75, span: 1.5, pose: { mode: 'guard', disc: d, cam: 1 } }))),
  move: [...[0, 0.12, 0.24, 0.36].map(w => ({ an: 60, warm: 1 + w, pose: { mode: 'walk', speed: 7 } })), ...[0, 0.2].map(w => ({ an: 180, warm: 1 + w, pose: { mode: 'walk', speed: 7 } })), { an: 60, pose: { mode: 'air', vy: 4 } }, { an: 60, pose: { mode: 'air', vy: 0 } }, { an: 60, pose: { mode: 'air', vy: -5 } }, { an: 100, warm: 0.9, pose: { mode: 'walk', speed: 1.6 } }, { an: 45, pose: { mode: 'sit' } }, { an: 40, pose: { mode: 'reel' } }],
  hands: [{ on: 'hL', an: 40 }, { on: 'hL', an: 130 }, { on: 'hR', an: -40 }, { on: 'hR', an: -130 }, { on: 'hL', an: 40, pose: { mode: 'guard', disc: 'earth' } }, { on: 'hR', an: -40, pose: { mode: 'guard', disc: 'earth' } }].map(s => ({ ...s, y: -0.04, span: 0.42 })),
}, shots = [];
for (const id of ids) for (const s of SETS[what]) { await p.evaluate(s => window.stage(s), { id, w: cw, h: ch, ...s }); shots.push(await p.screenshot({ type: 'png' })); }
const cols = +(process.env.COLS ?? (what === 'fight' || what === 'low' || what === 'move' ? 6 : SETS[what].length)); console.log('triangles', await p.evaluate(ids => ids.map(i => i + ' ' + window.tris(i)).join(', '), ids));
const pg = await b.newPage({ viewport: { width: cw * cols, height: ch * Math.ceil(shots.length / cols) } }); await pg.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},${cw}px)">` + shots.map(s => `<img style="display:block" src="data:image/png;base64,${s.toString('base64')}">`).join('')); await pg.waitForTimeout(200); await pg.screenshot({ path: dir + out }); console.log(errs.length ? '!!! PAGE ERRORS ' + errs.length + ' ' + errs[0].slice(0, 600) : 'no page errors', dir + out); await b.close();
