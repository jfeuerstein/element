import type { GroundData } from '../world/contract';
import { cook, DELTA, hands, survey } from './tile';
import { edge } from './ground';

/** The worker makes one tile after the other, in the order they are asked for. Regions come as text: it runs their scripts itself, since it is the one that needs their ground. */
let ground: GroundData | null = null; const G = self as unknown as { atlas: unknown; postMessage(m: unknown, t?: Transferable[]): void; onmessage: ((e: MessageEvent) => void) | null };
G.onmessage = e => {
  const m = e.data; try {
    if (m.region) { const t0 = performance.now(); G.atlas = { region: (_: string, make: (engine: unknown) => { sheets: { ground: GroundData }[] }) => { ground = make({ version: 1 }).sheets[0].ground; } }; (0, eval)(m.region); let bytes = 0; if (m.data) { const s = atob(m.data), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); bytes = a.length; } G.postMessage({ region: true, ms: performance.now() - t0, bytes }); return; }
    if (m.ready) { const t0 = performance.now(); survey(); edge(); G.postMessage({ ready: true, ms: performance.now() - t0 }); return; }
    const parts: Record<string, number> = {}, it = cook(ground!, m.sheet ?? DELTA, m.i, m.j, (w, ms) => { parts[w] = (parts[w] ?? 0) + ms; }); let r; do r = it.next(); while (!r.done); G.postMessage({ tile: r.value, parts }, hands(r.value));
  } catch (x) { G.postMessage({ error: String((x as Error)?.stack ?? x) }); }
};
