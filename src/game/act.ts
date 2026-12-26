// What an act in a house is made of, and the small things all of them do: say something, turn a page, sit down.
import type * as THREE from 'three';
import { thing } from '../models/rooms';
import type { Homes, Live } from './houses';

export type Spot = [number, number, number, number];
export type Put = (name: string, o: THREE.Object3D, at: Spot) => void;
export type Reach = (spot: string, r: number, label: string, fn: () => void, pri?: number) => void;
export interface Act {
  /** the lamp, if it is not one of paper on a stand, and how far it shines */ lamp?: { make?: (h: Homes) => THREE.Object3D; far?: number };
  /** what moves by itself, a little in each step */ make(h: Homes, q: Live, put: Put): Generator<void>;
  tick(h: Homes, q: Live, dt: number, night: number, low: number): void;
  uses(h: Homes, q: Live, reach: Reach): void;
}
export const tell = (h: Homes, ...l: string[]) => h.g.talk('you', function* () { yield* l; });
/** One after the other, and then again from the front. */
export const next = (h: Homes, k: string, l: string[]) => { const f = h.g.s.flags, i = Number(f['i_' + k] ?? 0); f['i_' + k] = i + 1; tell(h, l[i % l.length]); };
/** A list to read from, as often as one likes. */
export const pages = (h: Homes, L: [string, string[]][]) => h.g.talk('you', function* () { for (;;) { const i = (yield [...L.map(s => s[0]), 'Step back.']) as number; if (i >= L.length) return; yield* L[i][1]; } });
export const flag = (h: Homes, k: string) => Number(h.g.s.flags[k] ?? 0);
export const part = (h: Homes, n: string, tint: number[] = [], more?: Parameters<typeof thing>[4]) => thing(h.g.w.t, h.g.w.ph, n, tint, more);
export const move = (o: THREE.Object3D, s: Spot) => { o.position.set(s[0], s[1], s[2]); o.rotation.y = s[3]; };
export const clock = (h: number) => { const m = Math.round((((h % 24) + 24) % 24) * 60); return `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`; };
export const until = (h: number) => { const m = Math.max(1, Math.round(h * 60)), a = Math.floor(m / 60), b = m % 60; return a ? `${a} hour${a > 1 ? 's' : ''}${b > 7 ? ` and ${b} minutes` : ''}` : `${b} minutes`; };
/** Sitting down by something warm. */
export const rest = (h: Homes, q: Live, spot: string, l: string[]) => { const g = h.g; h.sitAt(q, spot); g.talk('you', function* () { g.seated = true; yield* l; }, () => { g.pl.stamina = g.pl.maxStamina; g.seated = true; }); };
