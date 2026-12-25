// The ice page played by scripts: hands that press the game's keys, for tests/bend.test.mjs (no browser), and the same hands in the real page.
//   node tools/world/bend.mjs             plays everybody in node and prints what each of them met
//   node tools/world/bend.mjs page <dir>  opens dist/Ice Test.html, presses real keys, measures, and puts sequences of small pictures into <dir>
const { hypot, atan2, sin, cos, PI, max, min, abs } = Math;
/** A keyboard and a mouse. `press` takes the keys that are down now, by their names in the game. */
export class Keys {
  now = new Set(); prev = new Set(); yaw = 0; lx = 0; ly = 0;
  press(...k) { this.prev = this.now; this.now = new Set(k.flat().filter(Boolean)); const x = +this.now.has('right') - +this.now.has('left'), y = +this.now.has('fwd') - +this.now.has('back'), l = max(1, hypot(x, y)); this.lx = x / l; this.ly = y / l; }
  down(a) { return this.now.has(a); } hit(a) { return this.now.has(a) && !this.prev.has(a); }
}
export const wrap = a => atan2(sin(a), cos(a));
/** Somebody at the keys. `mind(s)` says what is pressed and where the eye looks, 120 times a second; people turn their eye no faster than a hand turns a mouse. */
export function play(B, V3, mind, secs, dt = 1 / 120) { const K = new Keys(), aim = new V3(0, 0, -1); let n = Math.round(secs / dt), out; const from = B.time; while (n-- > 0) { const m = mind(B, B.time - from) ?? {}; if (m.done) { out = m.done; break; } if (m.look !== undefined) K.yaw += max(-6 * dt, min(6 * dt, wrap(m.look - K.yaw))); K.press(m.keys ?? []); aim.set(-sin(K.yaw), 0, -cos(K.yaw)); B.step(dt, K, K.yaw, 0, aim); } return { t: B.time - from, out, K }; }
export const towards = (B, x, z) => atan2(-(x - B.pl.p.x), -(z - B.pl.p.z));
/** Out of the water the way anybody finds: forward, and jump. */
const wet = (B, t, a) => ({ look: a, keys: ['fwd', B.atEdge && t % 0.5 < 0.1 && 'jump'] });
/** From place to place. `pace(B)` says how: 'low', 'run' or 'fast'. */
export const along = (way, pace, near = 1.2) => { let i = 0; return (B, t) => { const p = B.pl.p, q = way[i]; if (!q) return { done: 'there' }; if (hypot(q[0] - p.x, q[1] - p.z) < near) { i++; return {}; } const a = towards(B, ...q); if (B.swimT > 0 || B.roll) return wet(B, t, a); const h = pace(B); return { look: a, keys: ['fwd', h === 'low' && 'down', h === 'fast' && 'sprint'] }; }; };
/** Round holes, over white where there is some. For whoever must come across whatever has happened to the ice: looks for a way on a grid of two metres. */
export function find(B, from, to, least = 3.75) {
  const G = 2, id = (i, j) => i * 1000 + j, I = v => Math.round(v / G) + 100, seen = new Map(), cost = (x, z) => { const k = x * 1000 + z; if (!seen.has(k)) seen.set(k, dear(x, z)); return seen.get(k); }, dear = (x, z) => { const c = B.cm(x, z); if (c < least) return 0; for (let k = 0; k < 6; k++) { const q = B.cm(x + sin(k * 1.05) * 1.3, z + cos(k * 1.05) * 1.3); if (q < least) return 0; } return c < 9 ? 3.4 : 1; };
  const s = [I(from[0]), I(from[1])], e = [I(to[0]), I(to[1])], D = new Map([[id(...s), 0]]), P = new Map(), rows = [[[0, ...s]]] /* by whole metres of cost: the nearest row first */; for (let r = 0; r < rows.length; r++) while (rows[r]?.length) { const [d, i, j] = rows[r].pop(); if (i === e[0] && j === e[1]) { const w = []; let k = id(i, j); while (k !== undefined) { w.unshift([(Math.floor(k / 1000) - 100) * G, (k % 1000 - 100) * G]); k = P.get(k); } return w; } if (d > D.get(id(i, j))) continue;
    for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const n = [i + a, j + c], x = (n[0] - 100) * G, z = (n[1] - 100) * G; if (x < -100 || x > 280 || abs(z) > 140) continue; const w = cost(x, z); if (!w) continue; const g = d + hypot(a, c) * w, k = id(...n); if (g < (D.get(k) ?? 1e9)) { D.set(k, g); P.set(k, id(i, j)); (rows[Math.floor(g)] ??= []).push([g, ...n]); } } } return null;
}
/** Creeps where it is black, runs where it is white. */
export const careful = B => { const p = B.pl.p, v = B.pl.v, l = hypot(v.x, v.z) || 1; for (const d of [0, 0.8, 1.6, 2.4]) if (B.cm(p.x + v.x / l * d, p.z + v.z / l * d) < 9) return 'low'; return 'run'; };
/** Every pan on one line: an order in which no bend is too tight, found by trying. */
export function order(PANS, start, tight = 27) {
  const n = PANS.length, turn = (a, b, c) => { const x = b[0] - a[0], z = b[1] - a[1], X = c[0] - b[0], Z = c[1] - b[1], q = abs(wrap(atan2(X, Z) - atan2(x, z))), r = min(hypot(x, z), hypot(X, Z)) / 2 / Math.tan(q / 2 + 1e-6); return r + b[2] * 0.5; };
  let best = null, tries = 0; const go = (path, left) => { if (best || tries++ > 4e5) return; if (!left.size) { best = path; return; } const b = path.at(-1), a = path.at(-2); [...left].map(i => [i, turn(a, b, PANS[i]), hypot(PANS[i][0] - b[0], PANS[i][1] - b[1])]).filter(q => q[1] > tight && q[2] < 75).sort((p, q) => p[2] - q[2]).forEach(([i]) => { left.delete(i); go([...path, PANS[i]], left); left.add(i); }); };
  for (let i = 0; i < n && !best; i++) { tries = 0; go([start, PANS[i]], new Set([...Array(n).keys()].filter(j => j !== i))); } return best && best.slice(1);
}
/** Everybody who might sit down at the page. */
export const PEOPLE = {
  careful: (I, B) => along(I.WAY, careful), 'only fast': () => along([[0, 82], [0, -100], [5, -110]], () => 'fast'), 'only runs': () => along([[0, 82], [0, -100], [5, -110]], () => 'run'), 'only stands': () => () => ({}), 'runs to the black, then stands': () => (B, t) => (B.pl.p.z > 34 ? { look: 0, keys: ['fwd', B.pl.p.z < 46 && 'down'] } : {}),
};
/** The same hands in the real page: every key goes in as a key press the page hears, the page's own Input makes of it what it makes. Runs inside the browser; the script moves the clock. */
export class Real { was = new Set(); static CODE = { fwd: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD', sprint: 'ShiftLeft', down: 'KeyX', jump: 'Space', mount: 'KeyG', use: 'KeyE' };
  press(keys) { const n = new Set(keys.filter(Boolean)); for (const k of n) if (!this.was.has(k)) dispatchEvent(new KeyboardEvent('keydown', { code: Real.CODE[k], bubbles: true })); for (const k of this.was) if (!n.has(k)) dispatchEvent(new KeyboardEvent('keyup', { code: Real.CODE[k], bubbles: true })); this.was = n; } }
export function drive(b, mind, secs, each = null, fps = 60) { const K = new Real(), dt = 1 / fps, from = b.B.time; let look = b.yaw, t = 0; for (let i = 0; i < secs * fps; i++) { t = b.B.time - from; const m = mind(b.B, t) ?? {}; if (m.done) { K.press([]); return { t, out: m.done }; } if (m.look !== undefined) look += max(-6 * dt, min(6 * dt, wrap(m.look - look))); b.eye(look, m.tilt); K.press(m.keys ?? []); b.frame(dt, false); each?.(b.B, t, i); } K.press([]); return { t }; }
const main = typeof process !== 'undefined' && process.argv[1] && import.meta.url === new URL('file://' + process.argv[1]).href;
if (main && process.argv[2] !== 'page') {
  const { createServer } = await import('vite'); globalThis.document = { createElement: () => ({ getContext: () => null, style: {} }), addEventListener() {} }; globalThis.addEventListener = () => {}; globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  const v = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } }), { Bend } = await v.ssrLoadModule('/src/spike/bend/sim.ts'), I = await v.ssrLoadModule('/src/spike/bend/ice.ts'), { Vector3 } = await import('three'), none = new Proxy({}, { get: () => () => {} });
  for (const [name, who] of Object.entries(PEOPLE)) { const B = new Bend(none), f = who(I, B), met = [], near = []; let seen = 0; play(B, Vector3, (B, t) => { for (; seen < B.events.length; seen++) { const e = B.events[seen]; if (t < 60) met.push([t.toFixed(0), e.k]); } if (Math.abs(t % 5) < 1 / 121 && t < 60) near.push(hypot(B.mate.x - B.pl.p.x, B.mate.z - B.pl.p.z).toFixed(0)); const m = f(B, t); return m.done && t < 60 ? {} : m; }, 200);
    const L = B.log, n = {}; for (const [, k] of met) n[k] = (n[k] ?? 0) + 1; console.log(`${name}: in the water ${L.in.length} times (${L.in.map(q => `${q.t.toFixed(0)} s at ${q.v.toFixed(1)} on ${q.cm.toFixed(1)}`).join(', ')}), ${L.wet.toFixed(0)} s of it, across after ${L.across < 0 ? 'never' : L.across.toFixed(0) + ' s'}\n   first minute: ${Object.entries(n).map(q => q.join(' ')).join(', ')}; the mate is so far off, every five seconds: ${near.join(' ')}`); } await v.close();
}
