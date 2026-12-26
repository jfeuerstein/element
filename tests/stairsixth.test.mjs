// The Sixth: one gets from bank to bank at every level of its water, on to the board, up to the bell and into every corner of the stone with the handles; and the pieces of the board float.
import test, { after } from 'node:test'; import assert from 'node:assert/strict';
import { ssr } from '../tools/stair/ssr.mjs';
const { load, close } = await ssr(); after(() => close());
const { Physics } = await load('/src/world/physics.ts'), { Kit } = await load('/src/models/kit.ts'), { Mover } = await load('/src/world/movers.ts'), S = await load('/src/regions/stair/places/sixth.ts'), P = await load('/src/regions/stair/places/plan.ts'), { SIX, LILY, FLOATS, PIER, WADE } = P;
await (await load('/src/regions/stair/parts.ts')).loadStair();
const T = { height: () => -200, sample: () => -200, fresh: () => -99, normal: () => [0, 1, 0], path: null }, ph = new Physics(T), kits = new Map(), kit = n => { if (!kits.has(n)) kits.set(n, new Kit(T, ph, n)); return kits.get(n); }, notes = (() => { const g = S.sixth(kit); for (;;) { const r = g.next(); if (r.done) return r.value; } })();
const life = new S.Hourwater({ mover: id => new Mover(id, kit(id).cols) }), F = P.FRAMES[5];
/** Walks along points of the basin in steps of a hand and says where the floor is missing or too high. */
function walk(way, y0) { let y = y0, bad = ''; for (let i = 1; i < way.length && !bad; i++) { const [a, b] = [way[i - 1], way[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.1); for (let q = 0; q <= n && !bad; q++) { const u = a[0] + ((b[0] - a[0]) * q) / n, v = a[1] + ((b[1] - a[1]) * q) / n, [x, z] = F.out(u, v), g = ph.ground(x, z, y, 0.5).y; if (g < y - 0.62) bad = `falls from ${y.toFixed(2)} to ${g.toFixed(2)} at ${u.toFixed(1)}, ${v.toFixed(1)} (leg ${i})`; y = g; } } return bad || +y.toFixed(2); }
const [cx, cz] = SIX.lily, W = 140, [L0, R0] = [FLOATS.left, FLOATS.right], u = (() => { const [a, b] = [R0[0], R0[1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; })(), stage = (s, o) => [R0[0][0] + u[0] * s + u[1] * o, R0[0][1] + u[1] * s - u[0] * o];
for (const [mark, y] of [['fish', 119], ['hand', 123], ['bird', 124.6]]) test(`${mark}: from the left quay over the Lily to the stone and to the right quay`, () => {
  life.swell = 0; for (let i = 0; i < 400; i++) life.step({ level: () => y }, 1 / 120); const D = y + LILY.deck, up = y => Math.max(0, Math.min(1, (y - 119) / (SIX.hump[2] - 119)));
  // down the wide steps as far as the floats lie, and on to them
  const down = Math.min(WADE.n * WADE.tread - 0.4, Math.max(0.2, ((SIX.quay - D) / WADE.rise) * WADE.tread)); assert.equal(typeof walk([[-W - 2, -26], [-W - 0.1, -26], [-W + down, -26], [-W + down, -29.4], L0[4]], SIX.quay), 'number', 'left: ' + walk([[-W - 2, -26], [-W - 0.1, -26], [-W + down, -26], [-W + down, -29.4], L0[4]], SIX.quay));
  const over = walk([...L0].reverse().slice(1).concat([[cx - 6.9, cz - 2.6], [cx - 4.8, cz - 4.4], [cx, cz - 6.3], [cx + 4.7, cz - 4.4], [cx + 6.6, cz + 2.6], R0[0], R0[1], ...R0.slice(2)]), D); assert.equal(typeof over, 'number', over);
  const s = 11 + 16 * 0.6 * (1 - up(D)), st = walk([stage(s, 0), stage(s, 2.6), stage(11.2, 2.6), stage(9.6, 3), stage(9.6, 12), [-23.2, -1.4], [-26.4, -1.9], [-37, -15.4]], D); assert.equal(st, SIX.quay, 'stone: ' + st);
  const z = PIER.z0 + (PIER.z1 - PIER.z0) * (1 - Math.min(1, (D - 119) / (SIX.quay - 119))), right = walk([[136.1, 15], [136.1, Math.max(PIER.z0 + 0.2, Math.min(PIER.z1 - 0.2, z))], [PIER.x, Math.max(PIER.z0 + 0.2, Math.min(PIER.z1 - 0.2, z))], [PIER.x, PIER.z0 + 0.15], [W + 2, PIER.z0 + 0.15]], D); assert.equal(right, SIX.quay, 'right: ' + right);
});
test('one can stand on every plank of the board, and between them is water', () => {
  for (let i = 0; i < 200; i++) life.step({ level: () => 123 }, 1 / 120); let sq = 0; for (let i = -3; i < 4; i++) for (let j = -3; j < 4; j++) if (P.square(i, j)) { sq++; const p = LILY.pitch, c = Math.cos(LILY.turn), s = Math.sin(LILY.turn), at = (a, b) => ph.ground(...F.out(cx + a * p * c + b * p * s, cz + b * p * c - a * p * s), 123.6, 0.3).y; assert.ok(at(i + 0.5, j) > 122.9, `plank ${i} ${j}`); if (!life.at(i, j)) assert.ok(at(i, j) < 120, `water ${i} ${j}`); } assert.equal(sq, 37);
});
test('a piece that is sent goes to its square and stays there', () => { const q = life.pieces[0], [i, j] = [q.i, q.j]; assert.ok(!life.send(q, 3, 3)); assert.ok(!life.send(q, life.pieces[1].i, life.pieces[1].j)); assert.ok(life.send(q, i, j + 1)); for (let n = 0; n < 480; n++) life.step({ level: () => 123 }, 1 / 120); assert.ok(Math.hypot(q.x - i * LILY.pitch, q.z - (j + 1) * LILY.pitch) < 0.06, `${q.x} ${q.z}`); });
test('up to the bell: over the roofs, along the landing, three flights, and beside the rim', () => {
  const B = P.BELL, m = SIX.way, a = (x, z) => [B.x + x, B.z + z]; assert.equal(walk([[-201, B.z], [-158.8, B.z]], SIX.five + 0.4), SIX.landing, 'gangway'); assert.equal(walk([a(1.1, 4), a(m, 0), a(m, -m), a(-m, -m), a(-m, m), a(m, m)], SIX.landing), SIX.top);
});
test('the lantern stands at the four boards at the four quarters', async () => { const H = await load('/src/regions/stair/places/hourwater.ts'); for (let i = 1; i < 5; i++) assert.ok(Math.abs(H.lanternAt(i / 4) - H.markAt(i)) < 0.05); });
test('it steps in well under a millisecond', () => { const t = performance.now(); for (let i = 0; i < 2400; i++) life.step({ level: () => 123 }, 1 / 120); const ms = (performance.now() - t) / 2400; console.log('ms a step', ms.toFixed(3)); assert.ok(ms < 0.5); });
