import { TU } from '../game/tuning';
/** Backquote opens every feel constant as a slider, live. For testing, not for players. */
const BASE = { ...TU } as Record<string, number>;
/** `only`: the names one page is about; all of them without it. */
export function tuningPanel(onOpen: (open: boolean) => void, only?: RegExp) {
  let el: HTMLElement | null = null; const T = TU as unknown as Record<string, number>;
  addEventListener('keydown', e => {
    if (e.code !== 'Backquote') return; if (el) { el.remove(); el = null; onOpen(false); return; }
    el = document.createElement('div'); el.className = 'tune'; const head = document.createElement('p'); head.textContent = 'Tuning. Changes last until you reload.'; const copy = document.createElement('button'); copy.textContent = 'Show changes as text'; const out = document.createElement('pre'); copy.onclick = () => { out.textContent = Object.keys(T).filter(k => T[k] !== BASE[k]).map(k => `${k}: ${T[k]}`).join('\n') || 'Nothing changed.'; }; el.append(head, copy, out);
    for (const k of Object.keys(T).filter(k => !only || only.test(k))) { const l = document.createElement('label'), i = document.createElement('input'), v = document.createElement('b'); i.type = 'range'; i.min = String(BASE[k] * 0.25); i.max = String(BASE[k] * 2.5); i.step = String(BASE[k] / 40); i.value = String(T[k]); v.textContent = T[k].toFixed(2); i.oninput = () => { T[k] = +i.value; v.textContent = T[k].toFixed(2); }; l.append(k, i, v); el.append(l); } document.body.append(el); onOpen(true);
  });
}
