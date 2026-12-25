import type { Discipline } from './player';
export type Choice = 'publish' | 'seal' | 'amend';
export interface Settings { sens: number; invert: boolean; master: number; music: number; sfx: number; text: number; contrast: boolean; reduced: boolean; skipFights: boolean; guided: boolean; quality: number; fps: boolean; drawn: boolean; fov: number; keys?: Record<string, string> }
export const DEF: Settings = { sens: 1, invert: false, master: 0.8, music: 0.6, sfx: 0.8, text: 1, contrast: false, reduced: false, skipFights: false, guided: true, quality: 0, fps: false, drawn: true, fov: 60 };
export interface Save {
  v: number; pos: number[]; yaw: number; disc: Discipline; hour: number; day: number; tide: number; flags: Record<string, number | string>; bearings: { l: string; x: number; z: number }[]; fixed: string[]; named: string[]; pages: Record<string, Choice>; heard: string[]; sketches: string[]; stones: number[]; keys: string[]; lies: string[]; ally: string; secs: number; met: string[]; log: string[]; when: number; seen: string; /** how the proofs stand (proofs/site.ts); left out as long as nobody has touched one */ proof?: Record<string, import('./proofs/site').Saved>;
}
export const fresh = (): Save => ({ v: 3, pos: [], yaw: 0, disc: 'earth', hour: 6.6, day: 1, tide: 0, flags: {}, bearings: [], fixed: [], named: [], pages: {}, heard: [], sketches: [], stones: [], keys: [], lies: [], ally: '', secs: 0, met: [], log: [], when: 0, seen: '' });
const KEY = 'unfinished-atlas';
/** Where the browser refuses storage, keep the atlas in memory so at least this visit survives a trip to the title. */
const mem = new Map<string, string>();
const get = (k: string) => { try { return localStorage.getItem(k) ?? mem.get(k) ?? null; } catch { return mem.get(k) ?? null; } }, put = (k: string, v: string) => { mem.set(k, v); try { localStorage.setItem(k, v); return true; } catch { return false; } };
/** Saves written half way through a conversation can hold half of what it was about to change. Finish the thought. */
export function mend(s: Save) { const f = s.flags; if (f.begun && !f.glass) f.begun = 0; if (s.pages.harbour && !f.open) { f.open = 1; f.q = 'open'; } for (const k of ['guo', 'tenpa']) if (!f[k]) s.keys = s.keys.filter(q => q !== k); if (s.ally) f.chose = 1; return s; }
export const loadSave = (slot = 0): Save | null => { try { const s = JSON.parse(get(`${KEY}-${slot}`) ?? 'null'); return s && s.v === 3 ? { ...fresh(), ...s } : null; } catch { return null; } };
export const writeSave = (s: Save, slot = 0) => { s.when = Date.now(); return put(`${KEY}-${slot}`, JSON.stringify(s)); };
export const loadSettings = (): Settings => { try { return { ...DEF, ...JSON.parse(get(KEY + '-set') ?? '{}') }; } catch { return { ...DEF }; } };
export const writeSettings = (s: Settings) => put(KEY + '-set', JSON.stringify(s));
