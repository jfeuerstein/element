// The people of every region beyond the delta, for the picture tools: the game itself loads a region only when somebody walks into it.
import type { Who } from '../src/data/cast'; import type { Outfit } from '../src/data/outfits'; import type { Look } from '../src/models/people';
interface Folk { PEOPLE: Who[]; OUTFITS?: Outfit[]; CARRY?: Record<string, string[]>; laden?: (l: Look) => Look; wear?: (l: Look, id: string, way?: number, dye?: number) => Look; open: () => void }
const ALL = Object.values(import.meta.glob('../src/regions/*/people/index.ts', { eager: true }) as Record<string, Folk>);
export const FOLK: Who[] = ALL.flatMap(f => { f.open(); return f.PEOPLE; });
/** The grown figure an outfit of a region is cut on, and somebody dressed in it; nothing, if no region has it. */
export const cutOn = (id: string): Look | undefined => ALL.flatMap(f => f.OUTFITS ?? []).find(o => o.id === id)?.look;
export const dressIn = (l: Look, id: string, way: number, dye: number): Look | undefined => ALL.find(f => f.OUTFITS?.some(o => o.id === id))?.wear?.(l, id, way, dye);
/** Somebody with what they carry at work. */
export const ladenAs = (l: Look): Look => ALL.find(f => f.CARRY?.[l.id ?? ''])?.laden?.(l) ?? l;
