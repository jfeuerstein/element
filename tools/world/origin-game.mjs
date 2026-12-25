// For package 7: what game.ts, people.ts and beastmove.ts need before the middle of the drawing may move (src/core/origin.ts). At origin 0 nothing changes. Usage: node tools/world/origin-game.mjs [folder with src/]. Goes away once package 7 has run it
// Each text has to be there as often as said, or nothing is written.
import { readFileSync, writeFileSync } from 'node:fs';
const root = (process.argv[2] ?? new URL('../../', import.meta.url).pathname).replace(/\/$/, '') + '/src/', out = [], bad = [];
const file = (f, l) => { let t = readFileSync(root + f, 'utf8'); for (const [a, b, n = 1] of l) { const c = t.split(a).length - 1; if (c !== n) bad.push(`${f}: ${c} instead of ${n}: ${a}`); else t = t.split(a).join(b); } out.push([root + f, t]); };
file('game/game.ts', [
  ["import * as THREE from 'three';\n", "import * as THREE from 'three';\nimport { aim, toScreen, trueAt } from '../core/origin';\n"],
  ["me.rig.hand.getWorldPosition(V(0, 0, 0)).sub(", "trueAt(me.rig.hand.getWorldPosition(V(0, 0, 0))).sub("], // the staff of whoever speaks, against where they stand
  ["const h = a.rig.head.getWorldPosition(V(0, 0, 0)), x = clamp(h.x - a.x", "const h = trueAt(a.rig.head.getWorldPosition(V(0, 0, 0))), x = clamp(h.x - a.x"], // how far they lean out of where they stand
  ["q.set(l.x, y, l.z).project(cam)", "toScreen(q.set(l.x, y, l.z), cam)"], ["q.set(c.x, c.y + 0.9, c.z).project(cam)", "toScreen(q.set(c.x, c.y + 0.9, c.z), cam)"], ["V(g.x, g.y, g.z).project(c)", "toScreen(V(g.x, g.y, g.z), c)"], // marks in the spyglass and the goal
  ["U.uSee.value.set(", "U.uSee.at.set("], ["damp(U.uSee.value.w,", "damp(U.uSee.at.w,"],
  ["c.lookAt(this.camL)", "aim(c, this.camL)", 3], ["c.lookAt(f)", "aim(c, f)"], // cut and close-up, title, talk; coming back from one
]);
file('models/people.ts', [["import * as THREE from 'three';\n", "import * as THREE from 'three';\nimport { drawn } from '../core/origin';\n"], ["r.chest.worldToLocal(vA.set(p.take.x, p.take.y, p.take.z))", "r.chest.worldToLocal(drawn(vA.set(p.take.x, p.take.y, p.take.z)))"]]); // what a hand goes out for
file('models/beastmove.ts', [["import * as THREE from 'three';\n", "import * as THREE from 'three';\nimport { drawn, trueAt } from '../core/origin';\n"], // a foot stays where it was set down from one picture to the next: kept as a true place
  ["o.w.set(o.x, Y, o.z).applyMatrix4(R.matrixWorld);", "trueAt(o.w.set(o.x, Y, o.z).applyMatrix4(R.matrixWorld));"], ["o.w.set(o.x, sole[0], o.z).applyMatrix4(R.matrixWorld);", "trueAt(o.w.set(o.x, sole[0], o.z).applyMatrix4(R.matrixWorld));"], ["V1.copy(o.w).applyMatrix4(M2)", "drawn(V1.copy(o.w)).applyMatrix4(M2)", 4]]);
file('game/player.ts', [["import { HALF } from '../world/layout';\n", "import { RIM } from '../core/origin';\n"], ["const B = HALF - 14; p.x = clamp(p.x, -B, B); p.z = clamp(p.z, -B, B);", "p.x = clamp(p.x, RIM.x0 + 14, RIM.x1 - 14); p.z = clamp(p.z, RIM.z0 + 14, RIM.z1 - 14);"]]); // one walks as far as the land is drawn; a side of RIM that is open is no border
if (bad.length) { console.error('nothing written, these do not fit:\n' + bad.join('\n')); process.exit(1); } for (const [f, t] of out) writeFileSync(f, t); console.log('done', out.map(o => o[0]).join(' '));
