import './ui/style.css';
import * as CH from './game/chapters';
import { Game } from './game/game';
import { loadSettings } from './game/state';
import { World } from './game/world';
import { tuningPanel } from './ui/tuning';
import { HERDS } from './data/cast';
import { LM, PAGES } from './data/landmarks';
import { CLUES, INKSTONES, LIES, PINS } from './data/story';
import { TUNNEL } from './models/places';

const next = () => new Promise<void>(r => { let d = false; const f = () => { if (!d) { d = true; r(); } }; requestAnimationFrame(() => setTimeout(f, 0)); setTimeout(f, 120); });
async function boot() {
  const T0 = performance.now(); let w: World; try { w = new World(); } catch { document.body.innerHTML = '<p class="nogl">This game needs WebGL, and this browser could not start it. Try an up-to-date Safari or Chrome.</p>'; return; }
  const set = loadSettings(), g = new Game(w, set); await next(); try { await document.fonts.ready; } catch { /* system fonts will do */ }
  for (const [v, s] of w.build()) { g.ui.progress(v, s); await next(); }
  w.scale = set.quality || Math.min(1.5, Math.max(1, devicePixelRatio || 1)); w.resize(w.scale); addEventListener('resize', () => w.resize()); g.init(); g.ui.progress(0.84, 'Letting the ink dry'); await next(); w.r.compile(w.sc, w.cam); g.ui.progress(0.94); await next();
  g.frame(0.016); for (const t0 = performance.now(); w.actors.pump() && performance.now() - t0 < 300;); /* the nearest people stand there before the curtain goes up */ g.ui.progress(1, 'Done'); await next(); g.ui.loaded(); (window as any).__g = g; (window as any).__d = { LM, PAGES, PINS, CLUES, LIES, INKSTONES, HERDS, TUNNEL }; (window as any).__ch = CH; (window as any).__boot = Math.round(performance.now() - T0);
  let last = performance.now(); const loop = (t: number) => { const dt = Math.max(0.0005, (t - last) / 1000); last = t; /* asked for first: a fault in one picture must not be the end of all the others */ requestAnimationFrame(loop); if (!(window as any).__hold) g.frame(dt); }; requestAnimationFrame(loop);
  (window as any).__step = (n: number, dt = 1 / 30, draw = true) => { const r = w.render; if (!draw) w.render = () => {}; for (let i = 0; i < n; i++) g.frame(dt); w.render = r; };
  tuningPanel(o => { if (o) g.inp.unlock(); else if (g.state === 'play') g.inp.lock(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { g.save(); g.au.suspend(true); if (g.state === 'play') g.pause(); } else g.au.suspend(false); }); addEventListener('pagehide', () => g.save()); addEventListener('blur', () => setTimeout(() => { if (!document.hasFocus() && g.state === 'play' && !g.inp.padUsed && !(window as any).__hold) g.pause(); }, 60)); w.canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); g.save(); location.reload(); });
}
boot();
