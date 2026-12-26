import type { Growth } from '../world/contract'; import type { Discipline } from './player';
export type Choice = 'publish' | 'seal' | 'amend';
export interface Settings { sens: number; invert: boolean; master: number; music: number; sfx: number; text: number; contrast: boolean; reduced: boolean; skipFights: boolean; guided: boolean; quality: number; fps: boolean; drawn: boolean; fov: number; /** the haul and the bucket want a beat; without it, holding the key does the whole of the work */ rhythm: boolean; keys?: Record<string, string> }
export const DEF: Settings = { sens: 1, invert: false, master: 0.8, music: 0.6, sfx: 0.8, text: 1, contrast: false, reduced: false, skipFights: false, guided: true, quality: 0, fps: false, drawn: true, fov: 60, rhythm: true };
/** What stands on a page. `way`: a short word of the page's own, '' as long as nothing is settled. `day`: when it was written, 0 if nobody knows. `fixed`: copied, it can no longer be taken down. `round`: how far one is on a page that is asked in rounds. */
export interface Answer { way: string; day: number; fixed: boolean; round: number }
export interface Save {
  v: 4; /** where one is, in words of the world map: a region and a sheet of it */ region: string; sheet: string; /** what is uncovered of each sheet but the delta's own, whose picture is made again from `fixed` and `pages`: 128 x 128 bits as base64 */ seen: Record<string, string>; /** things that were moved or changed, by name */ things: Record<string, number[]>; /** proofs that are solved */ proofs: string[]; grow: Growth; /** the pages of every region but the delta, by region and page; a region that is not loaded knows its answers all the same. Read with `answer`, written with `give` and `ask`. Of the delta only the day stands here, its word is in `pages` */ answers: Record<string, Record<string, Answer>>;
  pos: number[]; yaw: number; disc: Discipline; hour: number; day: number; tide: number; flags: Record<string, number | string>; bearings: { l: string; x: number; z: number }[]; fixed: string[]; named: string[]; pages: Record<string, Choice>; heard: string[]; sketches: string[]; stones: number[]; keys: string[]; lies: string[]; ally: string; secs: number; met: string[]; log: string[]; when: number; /** how the proofs stand (proofs/site.ts); left out as long as nobody has touched one */ proof?: Record<string, import('./proofs/site').Saved>;
}
/** What the game wrote until Christmas 2026. */
export type Save3 = Omit<Save, 'v' | 'region' | 'sheet' | 'seen' | 'things' | 'proofs' | 'grow' | 'answers'> & { v: 3; seen: string };
export const fresh = (): Save => ({ v: 4, region: 'delta', sheet: '6,5', seen: {}, things: {}, proofs: [], grow: { breath: 0, moves: [], wear: { head: '', body: '', feet: '' }, bag: {} }, answers: {}, pos: [], yaw: 0, disc: 'earth', hour: 6.6, day: 1, tide: 0, flags: {}, bearings: [], fixed: [], named: [], pages: {}, heard: [], sketches: [], stones: [], keys: [], lies: [], ally: '', secs: 0, met: [], log: [], when: 0 });
const KEY = 'unfinished-atlas';
/** Where the browser refuses storage, keep the atlas in memory so at least this visit survives a trip to the title. What is in there is newer than what lies in storage. */
const mem = new Map<string, string>();
const get = (k: string) => { try { return mem.get(k) ?? localStorage.getItem(k); } catch { return null; } }, put = (k: string, v: string) => { try { localStorage.setItem(k, v); mem.delete(k); return true; } catch { mem.set(k, v); return false; } };
/** Saves written half way through a conversation can hold half of what it was about to change. Finish the thought. */
export function mend(s: Save) { const f = s.flags; if (f.begun && !f.glass) f.begun = 0; if (s.pages.harbour && !f.open) { f.open = 1; f.q = 'open'; } for (const k of ['guo', 'tenpa']) if (!f[k]) s.keys = s.keys.filter(q => q !== k); if (s.ally) f.chose = 1; return s; }
const leaf = (s: Save, region: string, page: string): Answer => ((s.answers[region] ??= {})[page] ??= { way: '', day: 0, fixed: false, round: 0 });
/** What stands on a page, wherever one is. In the delta every answer is fixed at once. */
export const answer = (s: Save, region: string, page: string): Answer => { const a = s.answers[region]?.[page] ?? { way: '', day: 0, fixed: false, round: 0 }; if (region !== 'delta') return { ...a }; const way = s.pages[page]; return way ? { ...a, way, fixed: true } : { way: '', day: 0, fixed: false, round: a.round }; };
/** Writes an answer down, today. What has been copied stays as it is. An empty word takes the page down again. */
export function give(s: Save, region: string, page: string, way: string, fixed = region === 'delta'): boolean { if (region === 'delta') { s.pages[page] = way as Choice; leaf(s, region, page).day = s.day; return true; } const a = leaf(s, region, page); if (a.fixed) return false; a.way = way; a.day = way ? s.day : 0; a.fixed = fixed && !!way; return true; }
/** How far one is on a page that is asked in rounds. */
export const ask = (s: Save, region: string, page: string, round: number) => { leaf(s, region, page).round = round; };
/** From any older version to today's; what is no save, or one from a later version, gives nothing. Every field stays as it was: `fire0` to `fire8` and the numbers in `stones` are places in lists of the delta, so those lists may only grow at the end. */
export function lift(s: { v: number } | null): Save | null { if (!s || typeof s !== 'object') return null; if (s.v === 4) { const o = s as Save, n = fresh(); return { ...n, ...o, grow: { ...n.grow, ...o.grow } }; } if (s.v !== 3) return null; const { v: _, seen: __, ...o } = s as Save3; return { ...fresh(), ...o }; }
const read = (k: string): any => { try { return JSON.parse(get(k) ?? 'null'); } catch { return null; } };
/** Whether a later version of the game has been here. Its atlas is left as it is: this version cannot read it, and keeps its own beside it. */
export const later = (slot = 0): boolean => { const v = read(`${KEY}-${slot}`)?.v; return typeof v === 'number' && v > fresh().v; };
const own = (slot: number) => `${KEY}-${slot}${later(slot) ? '-v' + fresh().v : ''}`;
export const loadSave = (slot = 0): Save | null => { try { return lift(read(own(slot))); } catch { return null; } };
/** The last text of an older version is kept once beside the new one, before that is written over it. */
export const writeSave = (s: Save, slot = 0) => { const k = own(slot), old = read(k); if (old?.v === 3 && get(`${k}-v3`) === null) put(`${k}-v3`, get(k)!); s.when = Date.now(); return put(k, JSON.stringify(s)); };
export const loadSettings = (): Settings => { try { return { ...DEF, ...JSON.parse(get(KEY + '-set') ?? '{}') }; } catch { return { ...DEF }; } };
export const writeSettings = (s: Settings) => put(KEY + '-set', JSON.stringify(s));
