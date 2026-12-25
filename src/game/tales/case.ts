// The flat case under the map table on the Patient Heron: five locks for the keys of the five, and eight empty covers. The words are `theCase` in src/data/story.ts; here is what one sees while they are said.
import * as THREE from 'three';
import { clamp, damp } from '../../core/math';
import { CASE, COVERS, LOCKS, theCase } from '../../data/story';
import type { Y } from '../../data/story';
import { SHIP } from '../../models/places';
import type { Game } from '../game';
import { inkMat } from '../../render/ink';
import { putter } from './put';
import type { Shot, Side, Tales } from './index';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** Where it stands: under the long side of the table that looks away from Ruyen, between the legs. The front is +z. */
const AT = V(SHIP.x + 1.7, SHIP.deck + 0.6, SHIP.z - 1.155), WHO = Object.keys(LOCKS), LX = [-0.41, -0.205, 0, 0.205, 0.41], LY = 0.072, FRONT = 0.4;
/** What is to be seen with a line of the talk. The words belong to the story, so the test in tests/case.test.mjs reads them all and says if one of these finds nothing any more. */
export const seenWith = (line: string): string => { const k = WHO.findIndex(q => LOCKS[q].turn === line); return k >= 0 ? 'turn' + k : /lid comes up/.test(line) ? 'open' : /lid moves/.test(line) ? 'gap' : /your own pages in/.test(line) ? 'page' : Object.values(COVERS).some(c => c.look === line) || /covers for eight|five different hands|eight houses/.test(line) ? 'covers' : /I am not looking/.test(line) ? 'back' : line[0] === '@' ? 'said' : 'wide'; };

export function deckCase(g: Game, T: Tales): Side {
  const root = new THREE.Group(), { put } = putter(root), f = () => g.s.flags; root.position.copy(AT); g.w.sc.add(root);
  put(q => q.part('casebody')); put(q => q.part('casecovers', 0, 0.03, 0)); const lid = put(q => q.part('caselid')); lid.position.set(0, 0.145, -0.375);
  /** The page that is laid in is the one they finished last, drawn as the atlas draws it. */ const page = put(q => q.box(0.6, 0.004, 0.42, 0xf2e6cc, 0, 0.099, 0.004)), sheet = document.createElement('canvas'), print = new THREE.CanvasTexture(sheet); sheet.width = 1000; sheet.height = 700; print.colorSpace = THREE.SRGBColorSpace; print.anisotropy = 4; let drawn = '';
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.42).rotateX(-Math.PI / 2), inkMat({ map: print, paint: 0, key: 'page' })); m.position.set(0, 0.1038, 0.004); m.receiveShadow = true; page.add(m); }
  const draw = () => { const id = Object.keys(g.s.pages).at(-1) ?? 'harbour', k = id + g.s.pages[id] + g.s.bearings.length + g.s.named.length; if (k === drawn) return; drawn = k; g.mv.sheet(sheet, id); print.needsUpdate = true; };
  const keys = WHO.map((_, i) => put(q => q.part('casekey' + (i + 1)))); keys.forEach((k, i) => k.position.set(LX[i] + (i === 4 ? 0.01 : 0), LY, FRONT));
  /** Which keys stand in their locks, and for how long already: a key goes in, and then it turns. */ const turned = WHO.map(() => -1); let look = '', back = false, open = 0, laid = false, watched = false;
  /** How far the lid stands open: at four keys by a sheet of paper, at five so far that it rests against the table. */ const angle = () => f().case_open || ['open', 'covers', 'page'].includes(look) ? 1.0 : turned.filter(q => q >= 0).length === 4 && !look.startsWith('turn') ? 0.022 : 0;
  const cue = (n: string) => { back = n === 'back'; if (back || n === 'said') return; look = n; if (n.startsWith('turn')) turned[+n[4]] = Math.max(0, turned[+n[4]]); if (n === 'open') g.au.play('land', undefined, undefined, undefined, 0.5); if (n === 'gap') g.au.play('tick', undefined, undefined, undefined, 2); if (n === 'page') { laid = true; g.au.play('open'); } };
  const shots: Record<string, () => Shot> = {
    wide: () => ({ p: V(0.34, 0.62, 1.42), l: V(0, 0.12, 0.1), f: 46 }), gap: () => ({ p: V(0.5, 0.36, 1.02), l: V(0.06, 0.13, 0.2), f: 38 }), open: () => ({ p: V(0.3, 0.74, 1.3), l: V(0, 0.22, 0), f: 46 }), covers: () => ({ p: V(0.12, 0.8, 0.98), l: V(0, 0.1, 0.02), f: 44 }), page: () => ({ p: V(0.12, 0.8, 0.98), l: V(0, 0.1, 0.02), f: 44 }),
  };
  const run = () => { const had = !!f().case_open; watched = true; T.watch('case', 'case', [AT.x, AT.z], function* (c) { const it = theCase(c, g.s.keys); let r = it.next(); while (!r.done) { const v = r.value as Y, n = typeof v === 'string' ? seenWith(v) : ''; if (n) c.act('cue:' + n); r = it.next(yield v); } }, () => { watched = false; look = ''; g.hidePl = false; if (!had && f().case_open) { g.au.play('found'); g.ui.toast(CASE.toast[0], CASE.toast[1]); } g.save(); }); };
  return {
    is: {}, act: {}, cue: n => { if (!n) look = 'wide'; else cue(n); }, reset: () => { look = ''; watched = false; laid = false; turned.fill(-1); open = NaN; },
    uses: out => { const p = g.pl.p; if (!f().begun || g.chapter || p.z < AT.z + 0.35 || Math.hypot(p.x - AT.x, p.z - AT.z) > 2.1) return; out.push({ x: AT.x, y: AT.y, z: AT.z, r: 2.1, label: f().case_open ? CASE.open : CASE.shut, fn: run }); },
    /* he says that he is not looking, and he is not */ turns: () => !back,
    shot: () => { const n = look.startsWith('turn') ? +look[4] : -1, s = n >= 0 ? { p: V(LX[n] + 0.13, 0.17, 1.0), l: V(LX[n] + 0.02, LY + 0.005, FRONT), f: 26 } : (shots[look] ?? shots.wide)(); s.p.add(AT); s.l.add(AT); return { ...s, alone: true }; },
    tick: dt => {
      root.visible = g.state === 'title' || Math.hypot(g.pl.p.x - AT.x, g.pl.p.z - AT.z) < 45; if (!root.visible) return; const F = f();
      WHO.forEach((k, i) => { if (!watched) turned[i] = F['case_' + k] ? 9 : -1; const m = keys[i], t = turned[i]; m.visible = t >= 0; if (t < 0) return; if (t < 2) { turned[i] = t + dt; if (t < 0.55 && t + dt >= 0.55) g.au.play('tick', undefined, undefined, undefined, 2.4); if (t < 0.9 && t + dt >= 0.9) g.au.play('land', undefined, undefined, undefined, 0.35); } const go = clamp((t - 0.1) / 0.4), r = clamp((t - 0.6) / 0.35); m.position.z = FRONT + 0.11 * (1 - go) ** 2; m.rotation.z = -Math.PI / 2 * r * r * (3 - 2 * r); });
      const want = angle(); open = Number.isNaN(open) || (!watched && Math.abs(want - open) > 0.5) ? want : damp(open, want, 4, dt); lid.rotation.x = -open; page.visible = F.fin !== 2 && (laid || (!!F.case_open && !watched)); if (page.visible) draw(); if (F.case_open && !watched) laid = true;
    },
  };
}
