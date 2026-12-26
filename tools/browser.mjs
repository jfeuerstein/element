import { createRequire } from 'node:module';
const require = createRequire('/usr/local/lib/node_modules/');
let pw; try { pw = require('playwright'); } catch { pw = createRequire(import.meta.url)('playwright'); }
/** `news`: the game tells what is new in the world by itself (the road out of the delta, once), as it does for a player. A tool that stands somewhere for its own ends does not want to be led away. */
export async function open(url, w = 1280, h = 720, dpr = 1, news = false) {
  const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr })).newPage(); const errs = [];
  p.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && /THREE|shader|WebGL/i.test(m.text()) && !/GPU stall|swiftshader|fallback/i.test(m.text()))) errs.push(m.text().slice(0, 1500)); }); p.on('pageerror', e => errs.push('PAGEERROR ' + (e.stack || e)));
  /* a browser with no window answers a held pointer with an endless stream of made-up mouse moves, more each second, until it stands still. The game falls back to dragging to look */ await p.addInitScript(() => { Element.prototype.requestPointerLock = () => Promise.reject(new Error('no window')); });
  if (!news) await p.addInitScript(() => { window.__nonews = true; });
  await p.goto(url); return { b, p, errs };
}
