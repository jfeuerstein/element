// The notebook: what has been found out, page by page, with the drawings the game makes for it (game/sketch.ts).
import type { Input } from '../core/input';
import { CREATURES, CREW, NPCS } from '../data/cast';
import { LM, PAGES, page } from '../data/landmarks';
import { DISC_VERB } from '../data/lexicon'; import { FOR } from '../data/near';
import { COVERS, INKSTONES, PINS } from '../data/story';
import { districtAt } from '../world/layout';
import type { Save } from '../game/state';

export interface Note { title: string; text: string; done: boolean }
export interface Notebook { tales: Note[]; proofs: Note[]; /** which page one is standing on */ here?: string; /** asks for a drawing; it appears in the canvas as soon as it is made */ draw: (key: string, to: HTMLCanvasElement) => void; /** what was open last */ at: { tab: string; page?: string; who?: string; beast?: string } }
export const TABS = ['Pages', 'Tales', 'Proofs', 'People', 'Creatures', 'The five', 'How to'];

const E = <K extends keyof HTMLElementTagNameMap>(t: K, cls = '', html = ''): HTMLElementTagNameMap[K] => { const e = document.createElement(t); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const soft = (t: string) => `<p class="soft">${t}</p>`;

export function notebook(S: HTMLElement, s: Save, on: Notebook, inp: Input, tick: () => void, tab = on.at.tab) {
  on.at.tab = tab; S.innerHTML = ''; const sh = E('div', 'sheet'), j = E('div', 'jr'), n = E('nav'), c = E('section', 'j-' + tab.replace(/ /g, '').toLowerCase());
  for (const t of TABS) { const b = E('button', t === tab ? 'sel' : '', t); b.onclick = () => { tick(); notebook(S, s, on, inp, tick, t); [...S.querySelectorAll<HTMLElement>('nav button')][TABS.indexOf(t)]?.focus({ preventScroll: true }); }; n.append(b); }
  const pic = (key: string, cls: string) => { const q = E('canvas', cls); on.draw(key, q); return q; };
  /** A row of things to choose from on the left, and the one chosen on the right. */
  const pair = (list: HTMLElement, items: { id: string; b: HTMLButtonElement }[], first: string, show: (id: string, to: HTMLElement) => void, keep: (id: string) => void) => { const w = E('div', 'pair'), r = E('div', 'one'); const go = (id: string) => { keep(id); for (const q of items) q.b.classList.toggle('sel', q.id === id); r.innerHTML = ''; r.scrollTop = 0; show(id, r); }; for (const q of items) q.b.onclick = () => { tick(); go(q.id); }; w.append(list, r); c.append(w); if (first) go(first); };
  const plain = (title: string, L: Note[], none: string) => { c.append(E('h2', '', title)); c.append(E('div', 'notes', L.map(t => `<article class="${t.done ? 'done' : ''}"><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></article>`).join('') || soft(none))); };

  if (tab === 'Pages') {
    const list = E('div', 'list'), items = PAGES.map(p => { const L = LM.filter(l => l.page === p.id), k = L.filter(l => s.fixed.includes(l.id)).length, seen = k > 0 || L.some(l => s.bearings.some(b => b.l === l.id)) || !!s.pages[p.id], ch = s.pages[p.id], b = E('button', seen ? '' : 'white', `<b>${esc(p.title)}</b><i>${ch ? esc(p[ch][0]) : seen ? `${k} of ${L.length} marks` : 'Still white'}</i>`); list.append(b); return { id: p.id, b }; });
    c.append(E('h2', '', 'Pages')); pair(list, items, on.at.page ?? on.here ?? ([...PAGES].reverse().find(p => s.pages[p.id]) ?? PAGES[0]).id, (id, r) => {
      const p = page(id), L = LM.filter(l => l.page === id), v = s.flags.case_open ? COVERS[id] : null, ch = s.pages[id]; if (v) r.append(E('p', 'cover', `<b>${esc(v.text)}</b><span>${esc(v.hand)}</span>`)); r.append(E('h3', 'head', `${esc(p.title)} <span class="war">${esc(p.war)}</span>`));
      if (!L.some(l => s.fixed.includes(l.id) || s.bearings.some(b => b.l === l.id)) && !ch) r.append(E('p', 'soft', 'Still white.')); else r.append(E('p', '', p.blurb));
      const f = E('div', 'views'); for (const l of L) { const g = E('figure'), has = s.fixed.includes(l.id); g.append(has ? pic('at:' + l.id, 'view-p') : E('div', 'blank'), E('figcaption', '', !has ? '<span class="soft">Not fixed yet</span>' : s.named.includes(l.id) ? `<b>${esc(l.id === 'bridge' && s.flags.mercy ? "Guo's Mercy" : l.name)}</b>. ${esc(l.note)}` : `${esc(l.crown)}. Nobody has told you its real name yet.`)); f.append(g); } r.append(f, E('p', 'soft away', 'Too far away to paint it from here. Open this page again in the delta.'));
      if (ch) r.append(E('p', 'chose', `You chose: <b>${esc(p[ch][0])}</b>. ${esc(p[ch][1])}`)); else if (s.flags['c_' + p.clue]) r.append(E('p', 'chose', `Something you found: ${esc(p.clueText)}`));
    }, id => (on.at.page = id));
  }
  if (tab === 'Tales') plain('Tales', on.tales, 'Nothing yet. People talk more once they know you.');
  if (tab === 'Proofs') plain('Proofs', on.proofs, 'Nothing yet. The first surveyors cut sentences into low grey stones. Not all of them are true.');
  if (tab === 'People') {
    const who = [...CREW, ...NPCS].filter(w => s.met.includes(w.id)), list = E('div', 'cast'); c.append(E('h2', '', 'People')); if (!who.length) c.append(E('p', 'soft', 'Nobody yet.'));
    const items = who.map(w => { const b = E('button', 'face'); b.append(pic('face:' + w.id, 'por'), E('span', '', esc(w.name))); list.append(b); return { id: w.id, b }; });
    if (who.length) pair(list, items, on.at.who && who.some(w => w.id === on.at.who) ? on.at.who : s.ally || who[0].id, (id, r) => { const w = who.find(q => q.id === id)!, k = CREW.find(q => q.id === id); r.append(pic('who:' + id, 'big')); const t = E('div', 'say', `<h3>${esc(w.name)}</h3><p>${esc(w.role)}</p>`); if (k) t.append(E('p', '', `With ${esc(w.name)} you get ${esc(FOR[id].short)}.`)); else if (w.at) t.append(E('p', 'soft', esc(page(districtAt(w.at[0], w.at[1])).title))); r.append(t); }, id => (on.at.who = id));
  }
  if (tab === 'Creatures') {
    const list = E('div', 'cast wide'), ids = Object.keys(CREATURES), has = (k: string) => s.sketches.includes(k); c.append(E('h2', '', 'Creatures'), E('p', '', 'Look at an animal through the spyglass and draw it. Each drawing teaches you something.'));
    const items = ids.map(k => { const b = E('button', 'face' + (has(k) ? '' : ' none')); b.append(has(k) ? pic('beast:' + k, 'por') : E('div', 'blank'), E('span', '', has(k) ? esc(CREATURES[k].name) : 'Not drawn yet')); if (!has(k)) b.disabled = true; list.append(b); return { id: k, b }; }), first = on.at.beast ?? ids.find(has) ?? '';
    pair(list, items, first, (k, r) => { const q = CREATURES[k]; r.append(pic('beast:' + k, 'big')); r.append(E('div', 'say', `<h3>${esc(q.name)}</h3><p>${esc(q.note)}</p><p><b>${esc(q.what)}.</b></p>`)); }, k => (on.at.beast = k)); c.append(E('p', 'soft', `Ink stones: ${s.stones.length} of ${INKSTONES.length}. Each one gives you a little more breath.`));
  }
  if (tab === 'The five') { c.append(E('h2', '', 'The five'), E('p', '', 'They came to finish this page a hundred years ago.')); c.append(E('div', 'notes', PINS.map(p => s.keys.includes(p.id) ? `<article><h3>${esc(p.who)}</h3><p class="hand">${esc(p.note[1])}</p><p>${esc(p.gift)}.</p></article>` : '<article class="none"><h3>A brass pin, somewhere</h3></article>').join(''))); }
  if (tab === 'How to') { const k = (a: any) => `<kbd>${inp.label(a)}</kbd>`; c.append(E('h2', '', 'How to')); c.append(E('div', 'notes', `<article><h3>Fix a landmark</h3>${CROSS}<p>${k('spy')} raises the spyglass. Put a landmark in the ring and press ${k('use')} or click to mark a line. Go somewhere else and mark it again. If the two lines cross at 20 degrees or more, you have it.</p></article><article><h3>Finish a page</h3><p>Fix its three landmarks and hear both sides. Then tell either of them you are ready. There is no hurry. Look around first.</p></article><article><h3>Move</h3><p>Look around with the mouse, the trackpad or the arrow keys. ${k('jump')} jumps, and again in the air opens the glider. Rising air is full of drifting seeds. Run into a wall to climb it. ${k('sprint')} runs. ${k('down')} lets go, or dodges.</p></article><article><h3>Who walks with you</h3><p>Tap ${k('ally')} to ask them for help. Hold ${k('ally')} to change who comes along, anywhere. ${k('rise')} and ${k('sprint')} do something else with each of them.</p>${CREW.map(c => `<p><b>${c.name}</b>, ${FOR[c.id].short}. ${k('ally')} ${FOR[c.id].ask}. ${k('rise')} ${DISC_VERB[c.disc].rise}. ${k('sprint')} ${DISC_VERB[c.disc].run}.</p>`).join('')}</article><article><h3>Button</h3><p>${k('mount')} whistles for her, and again to climb on or off. She can run up almost anything.</p></article><article><h3>The sea</h3><p>It goes out and comes back twice a day. When the bell rings on the flats, it is coming back.</p></article>`)); }
  j.append(n, c); sh.append(j); S.append(sh);
}
/** Two lines from two places, and what stands where they cross. */
const CROSS = '<svg class="cross" viewBox="0 0 300 120" aria-hidden="true"><g fill="none" stroke="#2a2126" stroke-width="2" stroke-linecap="round"><path d="M34 100 Q60 88 90 92 T160 96 T266 100" opacity=".35"/><path d="M46 96 L196 25" stroke="#b8402e" stroke-dasharray="7 6"/><path d="M252 98 L146 18" stroke="#b8402e" stroke-dasharray="7 6"/><path d="M160 84 V44 M182 84 V44 M156 44 H186 M160 44 L171 30 L182 44 M160 62 H182"/><circle cx="46" cy="97" r="5" fill="#2a2126"/><circle cx="252" cy="99" r="5" fill="#2a2126"/></g></svg>';
