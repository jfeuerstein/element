import * as THREE from 'three';
import { mixPaint, U } from '../render/ink';
import { Sky } from '../render/sky';
import type { GroundData } from '../world/contract';
import { edge } from './ground';
import { meter } from './gl';
import { Land } from './land';
import { survey } from './tile';
import Inline from './worker?worker&inline';

/**
 * The loading test. It rides from the delta into a made-up northern neighbour and back while the ground is made in a worker and brought in, and writes down every frame. The same page runs on the owner's Mac and under `tools/world/ride.mjs`; nothing is sent anywhere.
 * ?laps=1 there and back again, so many times  ?out=24 ?home=96 metres a second each way  ?fly=1 the last lap from above  ?noworker  ?wait=1 starts only when `__spike.go()` is called  ?spin=1 a job of one millisecond every frame, to see what the machine itself adds
 */
const Q = new URLSearchParams(location.search), num = (k: string, d: number) => (Q.has(k) ? +Q.get(k)! : d), $ = (i: string) => document.getElementById(i)!, say = (t: string) => { $('say').innerHTML = ''; if (t) { const s = document.createElement('span'); s.textContent = t; $('say').append(s); } };
const LAPS = num('laps', 1), OUT = num('out', 24), HOME = num('home', 96), FLY = num('fly', 0), Z0 = -500, Z1 = -1780, next = () => new Promise<void>(r => requestAnimationFrame(() => setTimeout(r, 0)));
interface Leg { name: string; frames: number; s: number; longest: number; at: number; over: number; mid: number; lead: number; ahead: number; bare: number; job: number; jobName: string; load: number; loadAt: string; sent: number; upload: number; tris: number; calls: number }

async function region() { // a region is a script that is there as text: run here for its people and proofs, and once more in the worker for its ground
  let text = $('region').textContent ?? ''; if (import.meta.env.DEV) text = (await import('./region.js?raw')).default; let got: { sheets: { id: string; ground: GroundData }[] } | null = null; (window as any).atlas = { region: (_: string, make: (e: unknown) => typeof got) => { got = make({ version: 1 }); } };
  // by a blob address the browser reads it beside the main thread, however long it is; as text between the tags it is read in one piece, and that is what happens where the first way is refused
  const t0 = performance.now(), s = document.createElement('script'), url = URL.createObjectURL(new Blob([text], { type: 'text/javascript' })), ok = await new Promise<boolean>(r => { s.onload = () => r(true); s.onerror = () => r(false); s.src = url; document.head.append(s); setTimeout(() => r(false), 5000); }); URL.revokeObjectURL(url); s.remove(); let way = 'by address'; if (!ok || !got) { way = 'as text'; const q = document.createElement('script'); q.textContent = text; document.head.append(q); q.remove(); } if (!got) throw new Error('the region did not hand itself over'); return { text, way, ms: performance.now() - t0, ground: (got as { sheets: { id: string; ground: GroundData }[] }).sheets[0].ground };
}
/** A worker that answers, or the reason why there is none. */
function hire(text: string): Promise<{ w: Worker | null; why: string; ms: number; region: number; ready: number }> {
  if (Q.has('noworker')) return Promise.resolve({ w: null, why: 'switched off', ms: 0, region: 0, ready: 0 }); const t0 = performance.now();
  return new Promise(done => { let w: Worker, over = false, reg = 0; const no = (why: string) => { if (over) return; over = true; w?.terminate(); done({ w: null, why, ms: performance.now() - t0, region: 0, ready: 0 }); }; try { w = new Inline(); } catch (e) { return no(String(e)); }
    w.onerror = e => no(e.message || 'the browser refused it'); w.onmessage = e => { const m = e.data; if (m.error) return no(m.error); if (m.region) reg = m.ms; if (m.ready && !over) { over = true; w.onerror = null; done({ w, why: '', ms: performance.now() - t0, region: reg, ready: m.ms }); } }; w.postMessage({ region: text }); w.postMessage({ ready: true }); setTimeout(() => no('no answer within 20 seconds'), 20000); });
}

async function main() {
  const reg = await region(), hand = await hire(reg.text), cv = $('view') as HTMLCanvasElement; let r: THREE.WebGLRenderer; try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); } catch { say('This test needs WebGL, and this browser could not start it.'); return; }
  const gl = r.getContext() as WebGL2RenderingContext, M = meter(gl), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(58, 1, 0.3, 1400); r.info.autoReset = false; r.toneMapping = THREE.NoToneMapping; const size = () => { r.setPixelRatio(Math.min(2, num('dpr', devicePixelRatio || 1))); r.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; size(); addEventListener('resize', size);
  mixPaint(); const sky = new Sky(sc); sky.sun.castShadow = false; const sheets = new Set(['6,5', '6,4']); if (Q.has('wide')) for (const a of [5, 7]) for (const b of [4, 5]) sheets.add(`${a},${b}`); if (!hand.w) { say('Making the ground, without a worker'); await next(); survey(); await next(); edge(); await next(); }
  const land = new Land(r, reg.ground, sheets, hand.w); sc.add(land.group);

  // the way: along the road of the made-up region, and straight on into the delta
  const road = reg.ground.roads[0].pts, wx = (z: number) => { let s = 0; for (let k = -3; k <= 3; k++) { const q = z + k * 14; let x = road[0][0]; for (let i = 1; i < road.length; i++) if (q < road[i - 1][1]) { const t = Math.min(1, (q - road[i - 1][1]) / (road[i][1] - road[i - 1][1])); x = road[i - 1][0] + (road[i][0] - road[i - 1][0]) * t; } s += x; } return s / 7; };
  const me = { z: Z0, x: wx(Z0), dir: -1, lap: 0, y: 0, t: 0 }, look = new THREE.Vector3(); let flying = false;
  const stand = (dt: number) => { const g = land.height(me.x, me.z), want = flying ? 75 + Math.max(g, land.height(me.x, me.z + me.dir * 60)) : g + 2.7; me.y = dt ? me.y + (want - me.y) * (1 - Math.exp(-dt * (flying ? 1.5 : 9))) : want; me.y = Math.max(me.y, g + 1.4); cam.position.set(me.x, me.y, me.z); const a = 0.55 * Math.sin(me.t * 0.21), dx = wx(me.z + me.dir * 20) - me.x, l = Math.hypot(dx, 20), ux = dx / l, uz = (me.dir * 20) / l, c = Math.cos(a), s = Math.sin(a); look.set(me.x + (ux * c - uz * s) * 20, me.y + (flying ? -7 : -1.2), me.z + (ux * s + uz * c) * 20); cam.lookAt(look); cam.updateMatrixWorld(); U.uCam.value.copy(cam.position); sky.set(10.5, cam.position, 0); };
  const draw = () => { land.look(cam); r.info.reset(); r.render(sc, cam); land.drawn(); };

  // everything near is brought in before the ride begins, and drawn once
  const T0 = performance.now(); say('Making the ground'); while (!land.ready(me.x, me.z, land.LOAD) || land.clock.left) { land.update(me.x, me.z); land.clock.run(hand.w ? 30 : 60, 8e6); if (land.log.worst) throw new Error(land.log.worst); say(`Making the ground: ${land.log.tiles.length} of ${land.tiles(me.x, me.z)}`); await next(); }
  stand(0); try { await r.compileAsync(sc, cam); } catch { r.compile(sc, cam); } for (let i = 0; i < 12; i++) { stand(0); cam.rotateY(i * 0.53); cam.updateMatrixWorld(); draw(); await next(); } gl.finish(); const begun = performance.now() - T0;

  const legs: Leg[] = [], times: number[] = [], fresh = (name: string): Leg => ({ name, frames: 0, s: 0, longest: 0, at: 0, over: 0, mid: 0, lead: 1e9, ahead: 1e9, bare: 0, job: 0, jobName: '', load: 0, loadAt: '', sent: 0, upload: 0, tris: 0, calls: 0 }); let leg = fresh('out 1'), spin = 0, spins = 0, spun = 0, sends = 0, slow = 0, hid = false, going = false, done = false, last = 0; const tileFrom = land.log.tiles.length;
  document.addEventListener('visibilitychange', () => { if (document.hidden && going && !done) hid = true; });
  const start = () => { me.z = Z0; me.x = wx(Z0); me.dir = -1; me.lap = 0; me.t = 0; flying = FLY > 0 && LAPS <= FLY; legs.length = times.length = 0; leg = fresh('out 1'); last = 0; land.clock.worst = { ms: 0, name: '' }; land.log.message = land.clock.steps = land.clock.slow = 0; spin = spins = spun = sends = slow = 0; going = true; stand(0); say(LAPS > 1 || Q.has('wait') ? '' : 'This takes about a minute. Please leave this window in front.'); };
  const close = () => { times.sort((a, b) => a - b); leg.mid = times[times.length >> 1] ?? 0; times.length = 0; legs.push(leg); };
  let msg = 0; if (hand.w) { const f = hand.w.onmessage!; hand.w.onmessage = e => { const t = performance.now(); f.call(hand.w!, e); msg = Math.max(msg, performance.now() - t); }; }
  const frame = (now: number) => {
    if (done) return; requestAnimationFrame(frame); if (!going) { if (!S.hold) draw(); return; } if (hid) { if (document.hidden) return; hid = false; start(); say('The window was hidden, so the test starts again.'); }
    const dt = last ? (now - last) / 1000 : 0, ms = dt * 1000; last = now; me.t += dt; if (dt) { leg.frames++; leg.s += dt; times.push(ms); if (ms > leg.longest) { leg.longest = ms; leg.at = Math.round(me.z); } if (ms > 25) leg.over++; }
    me.z += me.dir * (me.dir < 0 ? OUT : HOME) * dt; if (me.dir < 0 ? me.z <= Z1 : me.z >= Z0) { me.z = me.dir < 0 ? Z1 : Z0; close(); if (me.dir > 0) me.lap++; me.dir = -me.dir; if (me.lap >= LAPS) { done = true; finish(); return; } flying = FLY > 0 && me.lap >= LAPS - FLY; leg = fresh((flying ? 'flight ' : '') + (me.dir < 0 ? 'out ' : 'home ') + (me.lap + 1)); } me.x = wx(me.z);
    const t0 = performance.now(), w = land.clock.worst; w.ms = M.sent = 0; land.update(me.x, me.z); const t1 = performance.now(), job = land.clock.run(hand.w ? 4 : 3, 1e6), t2 = performance.now(); if (Q.has('spin')) { while (performance.now() - t2 < 1); const d = performance.now() - t2; spin = Math.max(spin, d); spins++; if (d > 4) spun++; }
    stand(dt); M.ms = 0; draw(); const upd = t1 - t0, all = upd + (t2 - t1) + msg + M.ms, big = Math.max(w.ms, upd, msg, M.ms); // three uploads what is new when it draws, so that time belongs to the load work too
    if (M.sent > 2e5) sends++; if (M.ms > 4) slow++; if (big > leg.job) { leg.job = big; leg.jobName = big === w.ms ? w.name : big === upd ? 'update' : big === msg ? 'message' : 'upload'; } if (all > leg.load) { leg.load = all; leg.loadAt = `steps ${job.ms.toFixed(1)}, asking ${upd.toFixed(1)}, taking ${msg.toFixed(1)}, sending ${M.ms.toFixed(1)}`; } msg = 0;
    leg.sent = Math.max(leg.sent, M.sent); leg.upload += M.sent; leg.tris = Math.max(leg.tris, r.info.render.triangles); leg.calls = Math.max(leg.calls, r.info.render.calls);
    leg.lead = Math.min(leg.lead, land.lead(me.x, me.z)); const d = wx(me.z + me.dir * 20) - me.x, l = Math.hypot(d, 20); leg.ahead = Math.min(leg.ahead, land.ahead(me.x, me.z, d / l, (me.dir * 20) / l)); if (!land.ready(me.x, me.z, 4)) leg.bare++;
    S.frame?.(leg, me);
  };
  const finish = () => {
    const f = legs.reduce((s, l) => s + l.frames, 0), longest = Math.max(...legs.map(l => l.longest)), over = legs.reduce((s, l) => s + l.over, 0), lead = Math.min(...legs.map(l => l.lead)), bare = legs.reduce((s, l) => s + l.bare, 0), T = land.log.tiles.slice(tileFrom), ms = T.map(t => t.ms).sort((a, b) => a - b), miss = bare > 0 || lead < 320;
    const res = (S.result = { worker: !!hand.w, why: hand.why, frames: f, longest, over, lead, ahead: Math.min(...legs.map(l => l.ahead)), bare, legs, tiles: { n: T.length, worst: ms[ms.length - 1] ?? 0, mid: ms[ms.length >> 1] ?? 0, ready: Math.max(0, ...T.map(t => t.ready)), wait: Math.max(0, ...T.map(t => t.wait)), all: T }, region: reg.ms, way: reg.way, hire: hand, begun, spin, spins, spun, steps: land.clock.steps, slow: land.clock.slow + slow, sends, bytes: land.bytes(), card: { buffers: M.buffers, textures: M.textures }, info: { ...r.info.memory, programs: r.info.programs?.length } });
    say(''); if (Q.has('wait')) return; const E = $('end'); E.hidden = false; E.innerHTML = ''; const h = document.createElement('h1'); h.textContent = 'The test is over. Please pass on these four lines, or a picture of this page.'; const dl = document.createElement('dl'), row = (a: string, b: string, bad: boolean) => { const t = document.createElement('dt'), d = document.createElement('dd'); t.textContent = a; d.textContent = b; if (bad) d.className = 'bad'; dl.append(t, d); };
    row('Worker', hand.w ? 'yes' : 'no', !hand.w); row('Longest frame', longest.toFixed(0) + ' ms', longest > 25); row('Frames over 25 ms', `${over} of ${f}`, over > 0); row('Missing ground', miss ? 'yes' : 'no', miss);
    const p = document.createElement('div'), x = gl.getExtension('WEBGL_debug_renderer_info'); p.className = 'small'; p.textContent = [hand.why && 'No worker: ' + hand.why, ...legs.map(l => `${l.name}: ${l.s.toFixed(0)} s, ${l.frames} frames, middle ${l.mid.toFixed(1)} ms, longest ${l.longest.toFixed(0)} ms at ${l.at}, over 25 ms: ${l.over}. Load work: longest piece ${l.job.toFixed(1)} ms (${l.jobName}), most in a frame ${l.load.toFixed(1)} ms (${l.loadAt}), most sent in a frame ${(l.sent / 1e6).toFixed(2)} MB. Nearest missing ground ${l.lead > 1e8 ? 'none' : l.lead.toFixed(0) + ' m'}.`), `Tiles made: ${T.length}, middle ${res.tiles.mid.toFixed(0)} ms, longest ${res.tiles.worst.toFixed(0)} ms. Before the ride: ${(begun / 1000).toFixed(1)} s. The region's script was read ${reg.way}.`, `${cv.width} x ${cv.height} points. ${x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''}`, 'Nothing was sent anywhere: all this stays on this page.'].filter(Boolean).join('\n');
    const again = document.createElement('button'); again.textContent = 'Once more'; again.onclick = () => location.reload(); const other = document.createElement('button'); other.textContent = hand.w ? 'Once more without a worker' : 'Once more with a worker'; other.onclick = () => { location.search = hand.w ? '?noworker' : ''; }; E.append(h, dl, p, again, other);
  };
  const S: { result: unknown; frame: ((l: Leg, m: typeof me) => void) | null; hold?: boolean; [k: string]: unknown } = { result: null, frame: null, go: start, three: { WebGLRenderTarget: THREE.WebGLRenderTarget, OrthographicCamera: THREE.OrthographicCamera, Color: THREE.Color }, land, r, sc, cam, gl, meter: M, worker: hand.w, region: reg.text, me, draw, stand, set: (z: number, dir = -1, fly = false) => { me.z = z; me.x = wx(z); me.dir = dir; flying = fly; stand(0); }, wx,
    /** Lets everything that is on its way arrive, and draws it once. */ settle: async () => { do { land.update(me.x, me.z); land.clock.run(4, 1e6); draw(); await next(); } while (!land.ready(me.x, me.z, land.LOAD) || land.clock.left); draw(); } }; (window as any).__spike = S; S.ready = true;
  if (!Q.has('wait')) start(); requestAnimationFrame(frame);
}
main().catch(e => { (window as any).__spikeError = String(e?.stack ?? e); say('The test could not start: ' + (e?.message ?? e)); });
