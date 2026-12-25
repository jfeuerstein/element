// How alike two people look from across a square, and who can be seen together. Clothes are handed out by it (outfits.ts), so that nobody has a copy of themselves in the same view.
import type { Look } from '../models/people';
import type { Who } from './cast';
export const away = (a: number, b: number) => [16, 8, 0].reduce((s, k) => s + Math.abs(((a >> k) & 255) - ((b >> k) & 255)), 0);
/** Two people who can be there at the same time: people who came because of a page are only there if it was finished their way. */
export const together = (a: Who, b: Who) => { if (!a.when || !b.when) return true; const [p, c] = a.when.split(':'), [q, d] = b.when.split(':'); return p !== q || c === d; };
/** How far apart they can come. */
export const gap = (a: Who, b: Who) => Math.hypot(a.at![0] - b.at![0], a.at![1] - b.at![1]) - (a.walk ?? 0) - (b.walk ?? 0);
/** 1 for people side by side, 0 from 60 m on, where nobody can tell. */
export const near = (d: number) => Math.min(1, Math.max(0, (60 - d) / 48));
const close = (a: number, b: number) => Math.max(0, 1 - away(a, b) / 120);
/** Clothes with the same outline from afar: long skirts, short coats over trousers. */
const LONG = new Set(['o_skirt', 'o_robe']), over = (l: Look) => l.dress!.on.some(k => k === 1 || k === 4) && l.dress!.id !== 'o_robe';
/** What is seen beside the coat: a waistcoat or an apron, the long coat under a wrapped skirt, else the trousers. */
const second = (l: Look) => (l.dress!.id === 'o_skirt' ? l.dress!.layer : l.dress!.id === 'o_apron' || over(l) ? l.dress!.over : l.pants!);
/** 0 to about 1: the clothes count for most, then the head, then what is on it or on the back. From .72 on one would say it is the same person. */
export function alike(a: Look, b: Look): number {
  const p = a.dress!, q = b.dress!, same = p.id === q.id, hat = (l: Look) => l.hat ?? 'none', pack = (l: Look) => (l.gear === 'cane' ? 'none' : l.gear ?? 'none');
  let s = (same ? 0.26 : LONG.has(p.id) === LONG.has(q.id) ? 0.1 : 0) + 0.3 * close(a.coat!, b.coat!) + 0.14 * close(second(a), second(b));
  if (same) s += 0.1 * (p.on.filter(k => q.on.includes(k)).length * 2 + 0.01) / (p.on.length + q.on.length + 0.01);
  if (a.head && b.head && a.head.id === b.head.id) s += 0.12 + (a.head.on.join() === b.head.on.join() ? 0.04 : 0);
  if (hat(a) === 'none' && hat(b) === 'none') s += 0.08 * close(a.hair ?? 0, b.hair ?? 0); else s += hat(a) === hat(b) ? 0.06 : -0.12;
  if (pack(a) !== pack(b)) s -= 0.1; if ((a.age === 'child') !== (b.age === 'child')) s -= 0.3; if (Math.abs((a.stout ?? 1) - (b.stout ?? 1)) > 0.1) s -= 0.06; return s;
}
