import { createRequire } from 'node:module';
const require = createRequire('/usr/local/lib/node_modules/');
let pw; try { pw = require('playwright'); } catch { pw = createRequire(import.meta.url)('playwright'); }
export async function open(url, w = 1280, h = 720, dpr = 1) {
  const b = await pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr })).newPage(); const errs = [];
  p.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && /THREE|shader|WebGL/i.test(m.text()) && !/GPU stall|swiftshader|fallback/i.test(m.text()))) errs.push(m.text().slice(0, 1500)); }); p.on('pageerror', e => errs.push('PAGEERROR ' + (e.stack || e)));
  await p.goto(url); return { b, p, errs };
}
