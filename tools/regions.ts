// The people of every region beyond the delta, for the picture tools: the game itself loads a region only when somebody walks into it.
import type { Who } from '../src/data/cast';
interface Folk { PEOPLE: Who[]; open: () => void }
export const FOLK: Who[] = Object.values(import.meta.glob('../src/regions/*/people/index.ts', { eager: true }) as Record<string, Folk>).flatMap(f => { f.open(); return f.PEOPLE; });
