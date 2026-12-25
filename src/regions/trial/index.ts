import * as THREE from 'three';
import type { Who } from '../../data/cast';
import { MATS } from '../../models/kit';
import { PARTS } from '../../models/places';
import type { Region, Spawn } from '../../world/contract';
import { lock } from './lock';
import { grow } from './wood';

const who = (id: string, name: string, role: string, look: Who['look'], o: Partial<Who> = {}): Who => ({ id: 'trial.' + id, name, role, look: { id: 'trial.' + id, seed: id.length * 31, ...look }, ...o });
const PEOPLE: Spawn[] = [
  { id: 'trial.oda', kind: 'person', sheet: '6,4', at: [21, -882, 0.6], who: who('oda', 'Oda', 'Keeps the green', { build: 'wedge', face: 4, skin: 0xb87c50, hair: 0x4a3226, eye: 0x5a4a34, fem: 1, age: 'adult', hairStyle: 'bun', cut: 'tunic', neck: 'cross', belt: 'sash', sleeve: 'tight', legs: 'loose', length: 'knee', coat: 0x5d7467, trim: 0xe2cf9a, under: 0xe9dcbc, pants: 0x5a4a40, sash: 0x9a5a3a, boot: 0x3f332c }, { pose: 'talk' }) },
  { id: 'trial.benno', kind: 'person', sheet: '6,4', at: [8, -874, 2.2], who: who('benno', 'Benno', 'Mends the vane', { build: 'reed', face: 2, skin: 0xd8a882, hair: 0x8a8278, eye: 0x4a5a60, age: 'elder', hairStyle: 'crop', beard: 'full', cut: 'jacket', neck: 'high', belt: 'wide', sleeve: 'tight', legs: 'tall', coat: 0x6a5140, trim: 0xd9cba4, under: 0xe4dbc4, pants: 0x4c4640, sash: 0x3a4a52, boot: 0x33291f }, { pose: 'idle', pitch: 0.8 }) },
];
/** How deep the cellar lies. */
const ROOM = -290;
/** The vane on its pole: a kit that moves, so `live` can show how that is done. */
const VANE = { x: 2, z: -880, y: 6.4 };
const region: Region = {
  id: 'trial', people: PEOPLE, proofs: [], fires: {}, keys: null, air: null, grow, /* houses stand closer here than in the delta: they turn plain a little earlier */ swap: { from: 32 },
  /* how a region takes part in what is played: a question, a deed, a page of its own answered in a word of its own, a sheet of paper */
  side: g => { let read: (() => void) | null = null; const F = () => g.s.flags; return { is: {}, act: {}, asks: q => (q === 'trial_wet' ? g.w.hour > 18 : undefined), told(what) { const [deed, page, word] = what.split(':'); if (deed === 'settle') F()[`pg_trial_${page}`] = word; }, give(c) { const was = c.page; c.page = p => (F()[`pg_trial_${p}`] as ReturnType<typeof was>) ?? was(p); },
    shows(what, on) { if (!('sheet' in what)) return false; read = on; g.ui.hint(String(what.sheet), 3); return true; }, tick() { if (read && g.inp.tapped('use')) { const f = read; read = null; f(); } }, reset() { read = null; } }; },
  pages: [{ id: 'trial.green', title: 'The green', war: 'Sheet 4', lm: [], blurb: 'Three houses, two people, and a vane that is never right.', q: 'Which way is the wind here?', publish: ['Print the wind rose', 'It is wrong on two days out of three.'], seal: ['Print no wind', 'Then everybody asks Benno.'], amend: ['Print where the vane sticks', 'Now it is right about being wrong.'], clue: 'trial.vane', clueText: 'The vane sticks when it is wet.' }],
  talk: {
    *'trial.oda'(c) { yield c.f['t_oda'] ? 'Still here. So is the green.' : 'You have come up from the delta. Then the road is good again.'; c.f['t_oda'] = 1; const i = yield ['Who lives here?', 'Goodbye.']; if (i === 0) { yield 'I do, and Benno. The third house is for whoever comes.'; yield '@trial.benno It has been empty for a while.'; } },
    *'trial.benno'(c) { yield 'The vane sticks when it is wet. So on wet days I know that it is wet.'; c.clue('trial.vane'); },
  },
  places: [lock, { /* the same three houses for whoever is still far away: plain boxes, one can stand on them, and they step aside when the real ones are there */
    id: 'afar', at: [16, -884], r: 34, near: 1200, later: true, instead: 'green',
    *build(kit) { const k = kit('houses'); for (const [x, z, ry, w] of [[4, -897, 0.2, 6], [28, -899, -0.35, 5.6], [-6, -872, 1.45, 5.4]] as const) { k.at(x, z, ry); k.g.box(w, 3, w * 0.8, 0xded2b6); k.g.box(w + 1, 2.2, w * 0.8 + 1, 0x587067, 0, 3, 0, 0.3); k.col(w, 4, w * 0.8, 0, 0, 0, { surf: 'wood' }); yield; } },
  }, {
    id: 'green', at: [16, -884], r: 34,
    *build(kit) {
      { /* a cellar under the first house: a room far under the ground, with a fire in it */ const c = kit('cellar'); c.at(4, -897, 0, ROOM); c.solid(8, 0.5, 6, 0x8f7a60, 0, -0.5, 0); for (const [w, d, x, z] of [[8.6, 0.3, 0, -3.1], [8.6, 0.3, 0, 3.1], [0.3, 6, -4.1, 0], [0.3, 6, 4.1, 0]] as const) c.solid(w, 3.2, d, 0xd8cdb4, x, 0, z, { climb: false }); yield; }
      const k = kit('green'); for (const [x, z, ry, o] of [[4, -897, 0.2, { w: 6, roof: 0x4d6864 }], [28, -899, -0.35, { w: 5.6, roof: 0x587067, porch: true }], [-6, -872, 1.45, { w: 5.4, roof: 0x76604a }]] as const) { k.at(x, z, ry); PARTS.house(k, { ...o }); yield; }
      k.at(16, -884, 0); PARTS.stoneLamp(k, 6, 5); PARTS.stoneLamp(k, -8, -3); PARTS.crate(k, 3, 8.5); PARTS.barrel(k, -3.5, 9); PARTS.campfire(k, 2, -2); yield;
      /* the lane has an edge of flat stones, and a low wall runs behind the green: long rows of one thing are `many` */ k.at(0, 0, 0, 0); for (let i = 0; i < 60; i++) for (const s of [-1, 1]) { const x = 74 - i * 0.92, z = -850 - i * 0.5 + s * 1.5; k.many('lipStone', x, k.t.height(x, z) - 0.06, z, -0.5 + i, 0.8); } for (let i = 0; i < 90; i++) { const x = -20 + i * 0.8, z = -912 + Math.sin(i * 0.12) * 1.6; k.many('boulderA', x, k.t.height(x, z) - 0.1, z, i * 1.7, 0.55 + (i % 3) * 0.08); } yield;
      const v = kit('vane'); v.loose = true; v.at(0, 0, 0, 0); v.g.box(1.7, 0.36, 0.05, 0xc05a3a, 0.55, -0.18, 0); v.g.cyl(0.06, 0.06, 0.5, 6, 0x4a382c, 0, -0.25, 0); v.g.box(0.36, 0.1, 0.09, 0xe2cf9a, -0.5, -0.05, 0); v.col(2, 0.4, 0.2, 0.3, -0.2, 0, { dyn: true, surf: 'wood' });
      const p = kit('pole'); p.at(VANE.x, VANE.z, 0); p.g.cyl(0.1, 0.07, VANE.y + 0.4, 7, 0x5a4334, 0, -0.4, 0); p.colCyl(0.12, VANE.y, 0, 0, 0); return { vane: [VANE.x, k.t.height(VANE.x, VANE.z) + VANE.y, VANE.z] };
    },
    *live(here) {
      here.door({ at: [5.2, -892.6, 0], to: [4, -894.6, Math.PI, ROOM], label: 'Go down into the cellar' }); here.fire(4, ROOM, -899, 0.8);
      const [x, y, z] = (here.data as { vane: number[] }).vane, m = here.kit('vane').mesh, at = here.kit('vane').cols[0]; let t = 0; m.position.set(x, y, z); at.x = x; at.z = z; at.y0 += y; at.y1 += y; yield;
      /* and something of its own: a hoop of brass above it, built round the middle of the sheet like everything that is drawn here */ const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 6, 20), MATS.char); hoop.position.set(x, y + 0.75, z); here.show(hoop); here.updraft(18, y - 6, -886, 2.4, 26, 6); yield;
      return { step(dt) { t += dt; m.rotation.y = Math.sin(t * 0.37) * 0.8 + Math.sin(t * 1.3) * 0.12; m.updateMatrixWorld(true); hoop.rotation.y = t * 0.5; } };
    },
  }],
};
export default region;
