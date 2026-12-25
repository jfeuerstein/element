import { hands, Maker } from './tile';
import { MADE, ROUND } from './made';

/** The worker: makes one tile after the other, in the order they are asked for, and hands them over. What a sheet is like is told by name, because the functions that make it cannot cross. Regions will bring theirs as a script that is run here too (package 6; `src/spike/worker.ts` shows how). */
export type Ask = { know: 'north' | 'round' } | { sheet: string; i: number; j: number };
const M = new Maker(), G = self as unknown as { postMessage(m: unknown, t?: Transferable[]): void; onmessage: ((e: MessageEvent<Ask>) => void) | null };
G.onmessage = e => {
  const m = e.data; try {
    if ('know' in m) { const L = m.know === 'round' ? ROUND : MADE; for (const _ of M.warm()); for (const k in L) M.know(k, L[k]); G.postMessage({ ready: true }); return; }
    const it = M.make(m.sheet, m.i, m.j); let r; do r = it.next(); while (!r.done); G.postMessage({ tile: r.value }, hands(r.value));
  } catch (x) { G.postMessage({ error: String((x as Error)?.stack ?? x) }); }
};
