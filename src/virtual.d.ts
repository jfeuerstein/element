/** Written by the build (`tools/pack.mjs`): which regions there are beside the delta, where their scripts lie, and what those scripts take from the game. */
declare module 'virtual:regions' {
  import type { RegionHead } from './world/contract';
  export const heads: RegionHead[]; export const files: Record<string, { url: string; bytes: number }>; export const engine: Record<string, Record<string, unknown>>;
}
declare module 'virtual:regions/worker' {
  import type { Yard as Y } from './world/builder';
  export const Yard: typeof Y | null; export const engine: Record<string, Record<string, unknown>>;
}
