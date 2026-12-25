/** How long the world is to play, added up from what each region holds. `node tools/world/length.mjs` prints it and writes the tables in docs/WORLD.md.
 * The minutes are estimates for a first visit until people have played: only the delta has been timed, and only by the bot (27 to 30 minutes, knowing the way and reading nothing).
 * main: how many of them the story asks for; extra: the share of the rest that a curious player does. Correct `min` from playtests, never the target. */
import fs from 'node:fs'; import * as A from './atlas.mjs';
export const TARGET = { main: [45, 60], extra: [90, 115], all: [170, 210] };
export const KINDS = {
  thread: { name: 'Region story', min: 75, extra: 1, words: 3000, what: 'the way in, learning the region\'s own thing to do, the turn, one great set piece' },
  page: { name: 'Pages', min: 20, extra: 1, words: 900, what: 'a place with a question and three answers, as in the delta' },
  proof: { name: 'Proofs', min: 12, extra: 0.8, words: 60, what: 'a small built place where an old surveyor claims something about the world and you prove or break it with your hands' },
  tale: { name: 'Tales', min: 14, extra: 0.85, words: 700, what: 'a named person who needs something, in two to five steps, with a result that stays' },
  master: { name: 'Teachers', min: 10, extra: 0.8, words: 250, what: 'a bout that ends in a new move' },
  creature: { name: 'Creatures', min: 5, extra: 0.4, words: 40, what: 'an animal to find, watch and draw' },
  lie: { name: 'Wrong notes', min: 6, extra: 0.3, words: 60, what: 'something the old map says that is not so' },
  find: { name: 'Small finds', min: 4, extra: 0.1, words: 25, what: 'a view with a bench, a camp with a story, a stray leaf of paper, a shortcut' },
  road: { name: 'Hours on the road', min: 60, extra: 1, words: 0, what: 'getting from one to the next' },
};
/** What a region holds: [how many, how many of them the story asks for]. The delta's row is what is there today plus what stage 1 adds to try all of this out. */
const R = (page, proof, tale, master, creature, lie, find, road, thread = 1) => ({ thread: [thread, thread], page: [page, page], proof, tale: [tale, 0], master, creature: [creature, 0], lie: [lie, 0], find: [find, 0], road: [road, road] });
export const HOLDS = {
  delta: { ...R(8, [6, 0], 8, [2, 0], 10, 4, 40, 0.5, 0) },
  stair: R(9, [14, 4], 14, [3, 1], 4, 14, 90, 0.4), folds: R(6, [10, 3], 7, [2, 1], 4, 10, 70, 0.6), floe: R(7, [10, 3], 9, [3, 1], 6, 10, 70, 0.6), sea: R(4, [6, 2], 6, [1, 0], 5, 8, 50, 0.8), isles: R(6, [9, 3], 8, [2, 1], 5, 10, 60, 0.4),
  orchard: R(6, [9, 3], 9, [2, 1], 4, 12, 70, 0.4), kettle: R(5, [8, 3], 8, [2, 1], 5, 8, 60, 0.4), cinder: R(8, [11, 4], 11, [3, 1], 4, 12, 70, 0.5), wood: R(6, [9, 3], 7, [2, 1], 8, 10, 70, 0.4), blank: R(5, [9, 3], 5, [1, 0], 3, 12, 70, 0.7), hour: R(5, [9, 3], 6, [1, 1], 3, 8, 50, 0.3), grass: R(5, [7, 2], 7, [2, 1], 6, 8, 70, 0.7, 2),
};
const ids = A.REGIONS.map(r => r.id), miss = ids.filter(i => !HOLDS[i]), odd = Object.keys(HOLDS).filter(i => !ids.includes(i)); if (miss.length || odd.length) { console.error('regions and contents differ:', { miss, odd }); process.exit(1); }
const sum = { main: 0, extra: 0, all: 0, words: 0 }, tot = {}, per = {};
for (const id of ids) { const q = per[id] = { main: 0, extra: 0, all: 0, words: 0 }; for (const [k, [n, m]] of Object.entries(HOLDS[id])) { const K = KINDS[k], a = m * K.min / 60, b = (m + (n - m) * K.extra) * K.min / 60, c = n * K.min / 60; q.main += a; q.extra += b; q.all += c; q.words += n * K.words; const t = tot[k] ??= { n: 0, m: 0 }; t.n += n; t.m += m; } for (const k in sum) sum[k] += q[k]; }
const f1 = x => x.toFixed(x < 10 ? 1 : 0), ok = Object.entries(TARGET).map(([k, [a, b]]) => [k, sum[k] >= a && sum[k] <= b]);
let o = '| What | How many | Asked for by the story | Minutes each | What it is |\n|---|---|---|---|---|\n'; for (const [k, t] of Object.entries(tot)) o += `| ${KINDS[k].name} | ${k === 'road' ? f1(t.n) : t.n} | ${k === 'road' ? f1(t.m) : t.m} | ${KINDS[k].min} | ${KINDS[k].what} |\n`;
o += '\n| Region | Story | With extras | Everything | Words |\n|---|---|---|---|---|\n'; for (const r of [...A.REGIONS].sort((a, b) => a.stage - b.stage)) { const q = per[r.id]; o += `| ${r.name} | ${f1(q.main)} h | ${f1(q.extra)} h | ${f1(q.all)} h | ${Math.round(q.words / 1000)}k |\n`; } o += `| **All** | **${f1(sum.main)} h** | **${f1(sum.extra)} h** | **${f1(sum.all)} h** | **${Math.round(sum.words / 1000)}k** |\n`;
const f = new URL('../../docs/WORLD.md', import.meta.url), s = fs.readFileSync(f, 'utf8'), A0 = '<!-- length -->\n', A1 = '<!-- /length -->'; if (s.includes(A0)) fs.writeFileSync(f, s.slice(0, s.indexOf(A0) + A0.length) + o + s.slice(s.indexOf(A1)));
console.log(o); console.log(ok.map(([k, y]) => `${k} ${f1(sum[k])} h, wanted ${TARGET[k].join(' to ')}: ${y ? 'yes' : 'NO'}`).join('\n')); process.exitCode = ok.every(x => x[1]) ? 0 : 1;
