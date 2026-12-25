// The real player walks every way that the sheet promises through Breadwater, in node, without a picture: node tools/stair/walk.mjs [name of a way]
// Each way is a list of points in the frame of the basin (x to the right bank, z down the river); a number behind them is the height he must have there, a word what he does on the way there.
import { ssr, stand } from './ssr.mjs';
const { load, close } = await ssr(), { F4, B } = await load('/src/regions/stair/places/plan.ts');
const Q = B.quay, T = B.two, R = B.three, U = B.up;
export const WAYS = {
  'left quay, end to end': [[-112.6, 58, Q], [-112.6, -44, Q], [-112.6, 58, Q]],
  'Long Stair, from the Third to the Fifth': [[-71.6, 82, B.low], [-71.6, 66, Q], [-112, 64, Q], [-112.6, -44, Q], [-111.7, -47, Q], [-111.7, -61.5, U], [-111.7, -64, U], [-76, -64, U], [-72.4, -72, U]],
  'right quay, end to end': [[112.6, 58, Q], [113, 24, Q], [113, -50, Q], [112.6, 58, Q]],
  'lower wall, bank to bank over the gate': [[-112, 64, Q], [-92, 65.6, Q], [-77, 65.6, Q], [-65, 62.6, Q], [-49, 62.6, Q], [-34, 65.4, Q], [-17, 65.4, Q], [-8, 63.6, Q], [22, 62.2, Q], [37, 62.2, Q], [46, 63, Q], [47.3, 60, Q], [47.3, 36, Q], [48.4, 35.5, Q], [58, 34.35, Q], [67.6, 35.5, Q], [68.7, 36.2, Q], [68.7, 62, Q], [112, 64, Q]],
  'upper wall, bank to bank over the gate': [[-111.7, -46.9, Q], [-111.7, -62, U], [-104, -63.8, U], [-73, -65.7, U], [-59, -65.7, U], [-46, -62.6, U], [-29, -62.6, U], [-15, -65.5, U], [-2, -65.5, U], [16, -62.9, U], [31, -62.7, U], [46, -63.4, U], [47.3, -69, U], [47.3, -92, U], [48.4, -92.5, U, 'gate'], [58, -93.65, U], [67.6, -92.5, U], [68.7, -92, U], [68.7, -64, U], [112, -64, U]],
  'stair by the road, on to the slab, west gate': [[-112.6, -9.1, Q], [-117, -9.1, Q], [-127.5, -9.1, T], [-130, -9.1, T], [-130, 12, T], [-130, -9.1, T], [-117, -9.1, Q], [-112.6, 1, Q], [-153, 1, Q]],
  'second stair on the left, to the third terrace and along it': [[-117, 24, Q], [-112.6, 41, Q], [-112.6, 56, Q], [-112.6, -9.1, Q], [-117, -9.1, Q], [-129.6, -9.1, T], [-130, 41, T], [-131.5, 41, T], [-142, 41, R], [-144.6, 41, R], [-144.6, 58, R], [-144.6, -8, R]],
  'Gap: the stair under the wall, terrace, up again': [[-114.6, -50, Q], [-125, -57.6, Q], [-128, -57.6, Q], [-138, -57.6, T], [-138, -39.6, T], [-140.2, -39.6, T], [-151, -39.6, R], [-152.4, -39.6, R], [-152.4, -14, R]],
  'terrace to the wall of the Fifth': [[-138, -20, T], [-138, -54, T], [-137.8, -56.5, T], [-137.8, -61.5, U]],
  'into the yard behind the ovens, on to the step': [[-130, 40, T], [-130.2, 23.9, T], [-134, 23.9, T], [-135.6, 25.6, T], [-135.6, 26.75, T + 0.37]],
  'past the five hats': [[113.5, 26, Q], [114.5, 15.8, Q], [115, 2.6, Q], [114.5, -10.8, Q], [115, -24.2, Q], [113.6, -37.6, Q], [113.6, -48, Q]],
  'into the gap and over the three rings': [[-114, -6, Q], [-122.4, -18, Q], [-122.4, -34.5, Q], [-122.4, -51, Q], [-114, -51, Q]],
  'along the bench in the sun': [[-124.2, 12, Q], [-124.2, 24.8, Q], [-123.9, 22, Q]],
  'right: three terraces in one line': [[112.6, 38.9, Q], [115, 38.9, Q], [124, 38.9, T], [127.6, 38.9, T], [130, 38.9, T], [140, 38.9, R], [142.4, 38.9, R], [142.4, -46.2, R], [140, -46.2, R], [130, -46.2, T], [127.6, -46.2, T], [124.5, -46.2, T], [114.6, -46.2, Q]],
  'behind the Aunts': [[113, 23.3, Q], [127.5, 23.3, Q], [136.4, 23.3, T], [138, 23.3, T], [138, -40, T], [138, 23.3, T], [127.5, 23.3, Q], [116, 12, Q]],
  'between the Aunts': [[113, 9.4, Q], [130, 9.4, Q], [130, 9.8, Q], [133.8, 9.6, Q], [134.6, -4, Q]],
  'square, warm alley, lane': [[-112.6, 38, Q], [-120, 36, Q], [-123.9, 33.3, Q], [-124.2, 45, Q], [-124.2, 57.8, Q], [-112.6, 58, Q]],
  'alleys behind the quay houses': [[-112.6, 10.6, Q], [-116.4, 10.6, Q], [-125, 10.9, Q], [-125.5, 4.5, Q], [-124.6, 1, Q], [-112.6, 1, Q]],
  'right alley': [[124.8, 57, Q], [124.8, 41, Q], [124.8, 26, Q]],
  'out of the water by the stairs': [[-90, 40, 0, 'fall'], [-107, 57.6], [-111.4, 57.6], [-111.4, 48], [-111.4, 43.5, Q], [-112.6, 40, Q]],
  'out of the water by the stairs, right': [[90, 30, 0, 'fall'], [109, 41], [111.3, 40.6], [111.3, 27.4, Q], [112.6, 26, Q]],
  'out of the water up a wall': [[-90, 14, 0, 'fall'], [-109, 14], [-112.6, 14, Q, 'climb']],
  'up the wall of the Fifth by the rungs': [[88, -20, 0, 'fall'], [88, -59], [88, -62, U, 'climb']],
  'up a house on to its roof, along the roofs, down by a glide to the wall': [[-124.2, 56, Q], [-124.4, 53, Q], [-119, 53, 0, 'climb'], [-119, 47.6, 0, 'roof'], [-96, 56, 0, 'glide'], [-74, 64, Q, 'glide']],
  'from the third terrace over the whole water to the Aunts': [[-144.6, -4.8, R], [-144.4, -9, R], [-138, -9, 0, 'glide'], [-60, -8, 0, 'glide'], [60, -8, 0, 'glide'], [112.8, -4, Q, 'glide']],
};
/** The Gullet's, in true metres. Points beside the river are written as metres up it and to the side (`G.beside`). */
const G = await load('/src/regions/stair/places/gullet.ts'), at = (s, off, y) => { const q = G.beside(s, off); return [q.x, q.z, y]; }, on = (s, off = 0) => { const q = G.path(s, off); return [q.x, q.z]; }, loc = (s, x, z, y) => { const q = G.beside(s, 0), c = Math.cos(q.ry), d = Math.sin(q.ry); return [q.x + x * c + z * d, q.z - x * d + z * c, y]; }, B0 = G.BRIDGE, V = G.VIEW, true_ = { out: (x, z) => [x, z], into: (x, z) => [x, z] };
const GULLET = {
  'towpath, from the delta to the foot pool': [[89.5, -672, 0], ...Array.from({ length: 24 }, (_, i) => on(60 + i * 30.5)), on(765)],
  'from the road down the stairs, over the landing, to the First Post': [[82, -838, 0], loc(190, 18, -9.7, 77.2), loc(190, 15.9, -8.6), loc(190, 15.9, -2, V.y), loc(190, 13.8, 2.6, V.y), loc(190, 3, 2.6, V.y), loc(190, 13.7, 2.4, V.y), loc(190, 13.7, -1, V.y), loc(190, 13.7, -3.4), loc(190, 13.7, -21.6, G.path(169).y), on(172), on(201, -0.5)],
  'and up again to the road': [on(172), loc(190, 13.7, -21.8, G.path(169).y), loc(190, 13.7, -2.4, V.y), loc(190, 15.9, -2, V.y), loc(190, 15.9, -9, 77.2), [82, -838, 0]],
  'out of the gorge by the upper stairs, to the gate': [on(765), loc(780, 23.7, -2.4), loc(780, 23.7, 12, 83.9), loc(780, 27.6, 12.3, 83.9), loc(780, 32, 12, 0), [333, -1390, 0]],
  'down by the upper stairs': [[333, -1390, 0], loc(780, 32, 12, 0), loc(780, 27.6, 12.3, 83.9), loc(780, 23.7, 12, 83.9), loc(780, 23.7, -3), on(765)],
  'bridge, from the road to the rim trail and back': [[136, -983, 0], at(B0.s, B0.west - 3), at(B0.s, B0.west + 2), at(B0.s, -3), at(B0.s, B0.east - 1), at(B0.s, B0.east + 4), at(B0.s + 30, B0.east + 12), at(B0.s, B0.east + 4), at(B0.s, B0.east - 1), at(B0.s, -3), at(B0.s, B0.west + 2), at(B0.s, B0.west - 3), [136, -983, 0]],
  'rim trail, from the bridge to the sledge way': [at(B0.s, B0.east + 4), at(420, 40), at(500, 40), at(580, 40), at(660, 40), at(740, 40), at(790, 48), [480, -1345, 0]],
  'the hut and the opening': [on(612), on(G.MOUTH), on(622), [331, -1198, 0], on(640)],
  'from the Bench on the wind to the First Post': [[300, -1180, 0], [304, -1170, 0], at(560, -6, 0), at(480, 0, 0), at(400, 0, 0), at(330, 0, 0), at(270, -3, 0), on(212, -0.4)].map((p, i) => (i > 1 ? [p[0], p[1], 0, 'glide'] : p)),
}; for (const w of Object.values(GULLET)) w.frame = true_;
/** The First's, in its own frame, and up the Long Stair to the gate that is shut. */
const P1 = await load('/src/regions/stair/places/plan.ts'), F1 = P1.FRAMES[0], q1 = 83.8, fl = P1.flightOf(2), up2 = P1.basin(2).level + P1.QUAY;
const FIRST = {
  'First: from the road over the forecourt, past the keeper, over the gate, to the right bank': [[-126, 100, 0], [-112, 89, 0], [-102, 84, 0], [-98, 79, 85.2], [-98, 74, 85.2], [-89, 74, q1], [-70, 74, q1], [-42, 76, q1], [-33, 76, q1], [-31, 73, q1], [-29.8, 70, q1], [-29.8, 46, q1], [-28.7, 45.5, q1], [-19, 44.35, q1], [-9.5, 45.5, q1], [-8.4, 46.2, q1], [-8.4, 72, q1], [0, 73, q1], [50, 74, q1], [112, 74, q1]],
  'First: from the river straight up to the gate': [[-26.6, 104, 0], [-30, 93, 0], [-30, 89.5, 0], [-30, 77.4, q1], [-30, 76, q1]],
  'First: down from the trail along the rim': [[50, 95, 0], [50, 86, 0], [50, 77.4, q1], [50, 74, q1]],
  'First: left quay, up the Long Stair to the Second': [[-91, 74, q1], [-105.4, 73.8, q1], [-112.6, 66, q1], [-112.6, fl.foot + 1, q1], [fl.x, fl.foot, q1], [fl.x, fl.z - 0.5, up2]],
  'First: soup square, terrace and back': [[-112.6, 14, q1], [-119, 6, q1], [-112.6, 30, q1], [-112.6, 33, q1], [-117, 33, q1], [-127.4, 33, 89], [-128, 33, 89], [-128, -43, 89], [-117, -43, q1], [-112.6, -43, q1]],
  'First: right quay, sheds, terrace and back': [[112, 74, q1], [113, 60, q1], [112.6, 24, q1], [117, 24, q1], [127.4, 24, 89], [128, 24, 89], [128, -45, 89], [117, -45, q1], [112.6, -45, q1], [112.6, 0, q1], [119, -5, q1]],
  'First: through the yard out on the sledge way': [[114, 58, q1], [126, 58.5, q1], [150, 55, q1], [166, 52, 0]],
  'First: into the water by the slip and out again': [[113, 69, q1], [107.3, 67, 0], [107.3, 54, 0], [107.3, 67, 0], [113, 69, q1]],
}; for (const w of Object.values(FIRST)) w.frame = F1;
const act = (n) => ({ hit: a => n.hit.has(a), down: a => n.down.has(a), get lx() { return n.lx; }, get ly() { return n.ly; } });
export async function walk(g, way, log = () => {}, start) {
  const F = way.frame ?? F4;
  const p = g.pl, I = { hit: new Set(), down: new Set(), lx: 0, ly: 0 }, inp = act(I), dt = 1 / 120; let s0 = way[0], [x, z] = F.out(s0[0], s0[1]); g.ph.indoor = false; if (!start) { p.place(x, s0[3] === 'fall' ? 112 : s0[2] || Q, z, 0); p.stamina = p.maxStamina; p.tired = false; } let run = 0, far = 0, low = 1e9; const seen = [];
  for (let i = 1; i < way.length; i++) { const [lx, lz, y, how] = way[i]; [x, z] = F.out(lx, lz); if (how === 'gate') { I.lx = I.ly = 0; I.hit.clear(); for (let q = 0; q < 200 && g.life('b4').run.leaves.some(l => l.n === 5 && l.gate === 'high' && Math.abs(Math.cos(l.m.ry - F4.ry)) < 0.99); q += dt) g.tick(dt, inp); } let t = 0, best = 1e9, stale = 0, ok = false, prev = p.p.clone(); while (t < 60) { const dx = x - p.p.x, dz = z - p.p.z, d = Math.hypot(dx, dz); I.hit.clear(); I.down.clear();
      if (d < (how === 'glide' && i < way.length - 1 ? 3 : 0.55) && (!y || Math.abs(p.p.y - y) < 0.5 || how === 'glide' && i < way.length - 1)) { ok = true; break; } const k = Math.min(1, d / 0.8 + 0.25); I.lx = (dx / (d || 1)) * k; I.ly = -(dz / (d || 1)) * k; if (how === 'glide' && p.mode === 'ground' && t > 0.05) I.hit.add('jump'); if (how === 'glide' && p.mode === 'air' && p.v.y < 1 && p.airTime > 0.3) I.hit.add('jump'); if (how === 'roof' && p.mode === 'ground' && stale > 0.3) I.hit.add('jump'); if (how === 'climb' && p.mode === 'ground' && stale > 0.6) I.hit.add('jump');
      g.tick(dt, inp); t += dt; if (p.p.distanceTo(prev) < 3) far += p.p.distanceTo(prev); prev.copy(p.p); low = Math.min(low, p.stamina); if (d < best - 0.01) { best = d; stale = 0; } else stale += dt; if (stale > (how === 'climb' ? 14 : how === 'glide' ? 12 : 5)) break; if (p.rescue) { p.rescue = false; break; } }
    run += t; if (!ok) { const [u, v] = F.into(p.p.x, p.p.z); return { ok: false, at: i, want: way[i], is: [u.toFixed(1), v.toFixed(1), p.p.y.toFixed(2)], mode: p.mode, on: p.ground?.group ?? '', run, far, low }; } seen.push(p.mode); }
  return { ok: true, run, far, low };
}
if (process.argv[1].endsWith('walk.mjs')) {
  const g = await stand(load, F4.out(0, 0)), only = process.argv[2]; let bad = 0; console.log(JSON.stringify(g.places), Object.values(g.ph.owners).reduce((a, b) => a + b, 0), 'solids,', g.doors.movers.list.size, 'moving');
  for (const [name, way] of [...Object.entries(WAYS), ...Object.entries(GULLET)]) { if (only && !name.includes(only)) continue; const r = await walk(g, way); if (!r.ok) bad++; console.log(r.ok ? 'ok  ' : 'STOP', name.padEnd(76), r.ok ? `${r.run.toFixed(0)} s, ${r.far.toFixed(0)} m, breath down to ${r.low.toFixed(0)}` : JSON.stringify(r)); }
  if (!only || 'First'.includes(only.slice(0, 5))) {
    await g.come(...F1.out(0, 0), true); for (const [name, way] of Object.entries(FIRST)) { if (only && !name.includes(only)) continue; const r = await walk(g, way); if (!r.ok) bad++; console.log(r.ok ? 'ok  ' : 'STOP', name.padEnd(90), r.ok ? `${r.run.toFixed(0)} s, ${r.far.toFixed(0)} m` : JSON.stringify(r)); }
    if (!only || only === 'First') { // the pegs of its lock, three times; the lift; the Underquay when the basin stands at fish
      const L = g.life('b1'), idle = { hit: () => false, down: () => false, lx: 0, ly: 0 }, wait = (s, till = () => false) => { let t = 0; for (; t < s && !till(); t += 1 / 60) g.tick(1 / 60, idle); return Math.round(t); }, times = []; g.pl.place(...((a) => [a[0], q1, a[1]])(F1.out(-36, 76)), 0);
      for (const i of [1, 0, 2]) { L.run.call(i); L.turn({ kind: 'lock', n: 1 }, false); const a = wait(120, () => L.run.state[i] === 1 && Math.abs(L.run.boats[i].z - 61) < 0.4), up = L.turn({ kind: 'lock', n: 1 }, true), b = wait(120, () => L.run.boats[i].z < 36); L.turn({ kind: 'lock', n: 1 }, false); times.push([L.notes && i, a, up, b]); } wait(90); const all = L.run.state.every(s => s === 2), slow = times.some(t => t[1] > 118 || t[3] > 118 || !t[2]); if (!all || slow) bad++; console.log(all && !slow ? 'ok  ' : 'STOP', 'First: the lock lets three through', JSON.stringify(times), JSON.stringify(L.run.state));
      { const [x, z] = F1.out(P1.ONE.yes[0] - 0.2, P1.ONE.yes[1] + 3.2); wait(30, () => L.run.tubs[1][0].y < 84); g.pl.place(x, 84.2, z, 0); let hi = 0; wait(30, () => ((hi = Math.max(hi, g.pl.p.y)), false)); if (hi < 88.6) bad++; console.log(hi > 88.6 ? 'ok  ' : 'STOP', 'First: the lift carries him up to', hi.toFixed(2)); }
      L.turn({ kind: 'basin', n: 1 }, false); wait(20); const fish = g.level(...F1.out(-60, 0)); const w = [[-112.6, 42, q1], [-108.7, 40.4, q1], [-108.7, 26, 78.2], [-108.7, 5, 78.2], [-114, 5, 78.2], [-108.7, 5, 78.2], [-108.7, 26, 78.2], [-108.7, 40.4, q1], [-112.6, 42, q1]]; w.frame = F1; const r = await walk(g, w); L.turn({ kind: 'bell', n: 1 }, true); if (!r.ok) bad++; console.log(r.ok ? 'ok  ' : 'STOP', 'First: the Underquay at fish', r.ok ? '' : JSON.stringify(r), 'water', fish.toFixed(2));
    } await g.come(...F4.out(0, 0), true); }
  // and the lines along which the crowd goes: nothing in the way, floor under every foot, also for whoever walks half a metre to one side
  if (!only || only === 'crowd') { const { WALKS, PEOPLE } = await load('/src/regions/stair/places/folk.ts'), { FRAMES } = await load('/src/regions/stair/places/plan.ts'); let hits = 0, steps = 0; const lines = [...WALKS.map(w => [`crowd, basin ${w.frame}`, w.frame, w.y, w.at, 0.45]), ...PEOPLE.filter(q => q.way).map(q => [q.id, 4, q.y, q.way, 0])]; for (const [name, n, y, at, wide] of lines) for (let i = 1; i < at.length; i++) { const [a, b] = [at[i - 1], at[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L; for (let s = 0; s <= L; s += 0.4) for (const o of wide ? [-wide, 0, wide] : [0]) { const u = a[0] + ((b[0] - a[0]) * s) / L + nx * o, v = a[1] + ((b[1] - a[1]) * s) / L + nz * o, [x, z] = FRAMES[n - 1].out(u, v), q = { x, y: y + 0.02, z }, h = g.ph.resolve(q, 0.22, 1.5, 0.4), f = g.ph.ground(x, z, y + 0.2, 0.3).y; steps++; if (h || Math.abs(f - y) > 0.12) { if (hits++ < 24) console.log('  in the way:', name, u.toFixed(1), v.toFixed(1), h ? 'solid ' + h.col.group + ' ' + h.col.y0.toFixed(1) + '..' + h.col.y1.toFixed(1) : 'floor ' + f.toFixed(2)); } } } console.log(hits ? 'STOP' : 'ok  ', 'the crowd', hits, 'of', steps); bad += hits > 0; for (const q of PEOPLE) if (!q.way && q.afloat === undefined) { const [x, z] = FRAMES[3].out(q.x, q.z), f = g.ph.ground(x, z, q.y + 0.2, 0.3).y, c = g.ph.resolve({ x, y: q.y + 0.02, z }, 0.18, 1.5, 0.5); if (Math.abs(f - q.y) > 0.12 && q.does !== 'sit' || (c && q.does !== 'sit')) console.log('  stands badly:', q.id, 'floor', f.toFixed(2), 'wants', q.y, c ? c.col.group : ''); } }
  await close(); process.exit(bad ? 1 : 0);
}
