import { engine, Yard } from 'virtual:regions/worker';
import type { Pack } from '../models/parts';
import type { Built } from './builder';
import type { GroundData, Tile } from './contract';
import { MADE, ROUND } from './made';
import type { Sketch } from './sketch';
import { hands, Maker } from './tile';

/**
 * The worker: makes one tile after the other, in the order they are asked for, and hands them over. It is told the ground of every sheet at the start (`tell`), or a made-up land by its name (`know`).
 * A region comes as the text of its script, because the functions that build its places cannot cross; it is run here a second time (`open`), and its places are built one by one (`build`). `Yard` is the builder (`builder.ts`), and nothing at all in a game that has no region but the delta.
 */
export type Ask = { know: 'north' | 'round' } | { tell: Record<string, GroundData>; parts: Pack } | { open: string; text: string; sheets: string[]; url?: string } | { close: string; sheets: string[] } | { build: [region: string, place: string] } | { sketch: [sheet: string, i: number, j: number] } | { sheet: string; i: number; j: number };
export type Reply = { sketch: Sketch } | { ready: true } | { opened: string } | { built: Built } | { tile: Tile } | { error: string; of?: string };
const M = new Maker(), Y = Yard && new Yard(M), G = self as unknown as { postMessage(m: Reply, t?: Transferable[]): void; onmessage: ((e: MessageEvent<Ask>) => void) | null }, end = <T>(it: Generator<unknown, T>): T => { let r; do r = it.next(); while (!r.done); return r.value; };
G.onmessage = e => {
  const m = e.data; let of: string | undefined; try {
    if ('know' in m) { const L = m.know === 'round' ? ROUND : MADE; end(M.warm()); for (const k in L) M.know(k, L[k]); G.postMessage({ ready: true }); }
    else if ('tell' in m) { end(M.warm()); for (const k in m.tell) M.tell(k, m.tell[k]); Y?.share(m.parts); G.postMessage({ ready: true }); }
    else if ('open' in m) { of = m.open; Y!.open(m.text, engine, m.sheets, m.url); G.postMessage({ opened: of }); }
    else if ('close' in m) Y!.leave(m.close, m.sheets);
    else if ('build' in m) { of = m.build.join('/'); const b: Built = end(Y!.build(m.build[0], m.build[1])); G.postMessage({ built: b }, Y!.parcels(b)); }
    else if ('sketch' in m) { of = 'map'; const k = M.sketch(...m.sketch); G.postMessage({ sketch: k }, [k.ink.buffer, k.col.buffer]); }
    else { of = m.sheet; const t = end(M.make(m.sheet, m.i, m.j)); G.postMessage({ tile: t }, hands(t)); }
  } catch (x) { G.postMessage({ error: String((x as Error)?.stack ?? x), of }); }
};
