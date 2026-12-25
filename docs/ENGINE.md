# Engine plan: one 1.28 km square to 16.6 x 14.1 km

The work order for stage 1 of `docs/WORLD.md`, written from reading the code at c625050; nothing of it is built yet. Numbers marked ~ are estimates from source. File names stand without `src/`; `ink`, `post`, `water`, `sky`, `keys`, `surface`, `flora`, `crags`, `outcrops` and `terrainMesh` are in `src/render`. Line numbers will move: search for the name.

**Recommended approach**
- The simulation keeps true metres. The scene root sits at `-origin` (middle of the current sheet), with the camera inside it. In the delta the origin is 0, so nothing changes there.
- The delta stays one unit with its old random order. Only new sheets are built in tiles.
- Nothing merges unless **GATE** passes: `npm test`, `golden.mjs` equal, `reach` 0/1, `abuse` 0/1, the usual bot seeds, and a real v3 save opens.

## 1. Facts

**Traps**

| Where | What it assumes |
|---|---|
| `world/layout.ts:92` `districtAt` | Always names one of 8 delta districts, however far away. Used in `game.ts:53,155,166-186,214-215` and `survey.ts:23` |
| `world/terrain.ts:15-42,186,197` | Everything is built in the constructor. Outside the square, `sample` returns the edge height for ever |
| `world/physics.ts:9,14` | The key puts cells beyond z ±6144 m on top of other cells (ghost walls; the world reaches ±7040). Fixed colliders can never be removed |
| `world/physics.ts`, `world/stones.ts` | Since 25 December cliff wedges and the rock of the fall are hulls: `Col.cut` holds planes in world coordinates (`d` too), `heads` counts the walkable ones. Whoever moves an origin or a sheet must move the planes with it |
| `render/flora.ts` (seeds 2024, 77, 515), `crags.ts:13`, the `Herds` constructor in `game/herds.ts` (its stream is seed 77 of `actors.ts`) | One random stream over the whole square, so splitting it moves every plant and herd |
| `models/places.ts:26,52,128` | Yards and lean-tos ask `ph.near` while building, so build order decides the result |
| `render/terrainMesh.ts:10-18` | Heights are half floats: steps of 0.125 m at 150 m, **0.5 m above 512 m**. Ridges reach 700 m |
| `terrainMesh.ts:12,50` | Normals at the edge are one-sided, which will show at a seam |
| `ink.ts:27-36`; readers `ink.ts:48,214,270`, `terrainMesh.ts:30,39`, `flora.ts:191`, `post.ts:61`, `water.ts:7,13` | One height, paint, survey and shade texture, looked up as `/1280+.5` (641 samples, so up to 1 m off at the edges) |
| `ink.ts:76`, `water.ts:50` | The world fades to paper at 566-634 m |
| `ink.ts:67,73` | Fog hides ~98 % at 1.3 km and all by 2 km |
| `post.ts:49,58,59` | Depth > .99999 counts as sky, roughly beyond 2 km |
| `sky.ts:66` | Mountains are always to the north |
| `flora.ts:136-152`, `skin.ts:80-92`, `hung.ts`, `lips.ts:23`, `water.ts:54`, `bits.ts:16`, `flip.ts:41`, `air.ts:4-11`, `ice.ts:24` | World positions in 32-bit floats: 1 mm steps at 8 km, so ink lines crawl |
| `lookAt`: `game.ts:192-196`, `effects.ts:94`, `chapters.ts:63`, `sky.ts:93`; `project`: `game.ts:156,157,214`; `matrixWorld`: `airs.ts:22,49`, `game.ts:198`, `people.ts:333`, `smear.ts:29,34`, `breath.ts:48,61,72`; `surface.ts:47`; `flora.ts:149` | Drawn position equals true position. All break once the root is shifted |
| `actors.ts:21,23,36,42` | Everybody exists from the start, loops cover all, rigs are never freed |
| `game.ts:53,132`, `actors.ts:25` | y < -100 means indoors. The 90 m sinkhole must stay above that |
| `state.ts` `loadSave` | Any version but 3 returns null, and a new game then overwrites it. `fire${i}` and `stones` are list positions. `seen` is never read |
| `tools/single.mjs:5` | Joins every script file into one module; breaks at the second chunk |
| `tools/bot-page.js:8,13` | Path keys collide beyond z ~1.2 km; the search stops at ±636 |
| `player.ts:98`, `tuning.ts:6` | Walls at ±626 m; ceiling 230 m |

**Easy**
- `survey.ts:13-27` and `ui/map.ts:12-33` (one sheet).
- `water.ts:63` (sea plane at the origin).
- `keys.ts` (neutral elsewhere).
- `game.ts:163` (±600).
- `world.ts:30` (updraft and fire lists), `world.ts:46` (sorts all lamps).
- Shadows (±95 m box) and the sky dome already follow the player.
- `noise2` repeats every 256 cells: give each region its own offset.
- `WORLD.md`'s list of twelve files wrongly names `head` (its `HALF` is a face measure). It misses `physics`, `game`, `actors`, `sky`, `world`, `effects`, `surface`, `state`, `crags`, `main`.

## 2. The spike

New files only: `src/spike/`, `tools/world/ride.mjs`.

**Set-up**
- The delta plus one made-up northern sheet, across z = -640, where the edge is 34-66 m high.
- `?worker&inline` builds 640 m tiles of 323² samples (one row of overlap) and hands the arrays over.
- The neighbour takes the delta's edge heights and slopes and blends over 160 m.
- A moving point rides z -500 to -1780 and back ten times at 24 m/s, then flies it once. (24 is the sledge; riding is 13.5.)

| Measure | Must reach |
|---|---|
| Height step at the seam | 0; fail at 5 cm |
| Normal step | ≤ 2° |
| Longest load job on the main thread | ≤ 4 ms |
| Frames without ground | 0 |
| Tile ready ahead of the rider | ≥ 320 m |
| Worker time per tile | ≤ 250 ms (0.85 s for the delta suggests ~215) |
| Upload | ≤ 1 MB a frame (a tile is ~1.2 MB: spread it over two or more) |
| Memory and `renderer.info.memory` after ten crossings | start ±5 % |
| Ground memory | ≤ 60 MB |

**Measuring without a graphics card**
- Headless, with `__hold` and `__step`, steps paced by the wall clock because the worker needs real time.
- Wrap every load job in `performance.now()`, count uploaded bytes instead of GPU time, and compare edge rows by number.
- Also test from `file://`: the worker, and a region script injected as text.
- The 25 ms frame and Safari can only be judged on the user's Mac.

**If it fails, in this order**
1. 320 m tiles.
2. Smaller upload slices.
3. An 8 m ground always lying underneath.
4. Heights stored in files (~208 KB raw a tile).
5. Where workers are refused, the same generator on the main thread in 3 ms slices.
6. Passes or tunnels at region borders.
7. Stop and shrink the world.

## 3. Interfaces

`src/world/contract.ts`, data only, so a worker can hold it:

```ts
export type At = [x: number, z: number, yaw?: number, y?: number];   // true metres
export interface GroundData { seed: number; base: string; sites: number[][]; rivers: number[][][]; roads: number[][][]; stamps: [kind: string, ...n: number[]][] }
export interface Sheet { id: string; /* '6,5' = delta */ region: string; ground: GroundData }
export interface Tile { sheet: string; i: number; j: number; h: Float32Array; paint: Uint8Array; fresh: Float32Array; lods: Float32Array[]; plants: Record<string, Float32Array>; cols: Col[] }
/** Terrain keeps height, normal, fresh, clear, plain and gains: */
export interface Ground { ready(x: number, z: number): boolean; drop(sheet: string): void }

export interface RegionHead { id: string; name: string; sheets: string[]; bytes: number; far: string }   // always loaded
export interface Region { id: string; sheets: Sheet[]; build(k: (name: string) => Kit): void; /* in the worker */ people: Spawn[]; pages: Page[]; talk: Record<string, Talk>; proofs: Proof[]; fires: Record<string, At>; keys: unknown; air: unknown }
export interface Spawn { id: string; /* delta ids stay bare, others 'stair.una' */ kind: 'person' | 'beast'; sheet: string; at: At; who?: Who; herd?: string; n?: number; when?: string }
export interface Jobs { add(owner: string, job: Generator<void>): void; drop(owner: string): void; run(ms: number): void }   // the only clock for load work

export type Stuff = 'stone' | 'earth' | 'wood' | 'cloth' | 'grass' | 'water' | 'ice' | 'steam' | 'metal' | 'glass';
export type Force = Discipline | 'cold' | 'weight';
export interface Rule { to?: Stuff; after?: number; gives?: Force; push?: number; spread?: number; holds?: number }
export type Rules = Record<Stuff, Partial<Record<Force, Rule>>>;
export interface Thing { stuff: Stuff; at: At; heat: number; wet: number; on?: boolean }
export declare function act(t: Thing, f: Force, k: number, dt: number): Thing;   // pure; game and solver both call it

export interface Proof { id: string; sheet: string; at: At; line: string; parts: Thing[]; links: [from: number, to: number, how: Force | 'rope' | 'lever'][]; goal: [part: number, key: keyof Thing, value: unknown][]; ways: number; min: number }
export declare function solve(p: Proof, gear: Force[], limit: number): { ways: string[][]; states: number };   // breadth first, in node

export interface Grow { breath: number; moves: string[]; wear: { head: string; body: string; feet: string }; bag: Record<string, number> }
export interface Save4 extends Omit<Save, 'v' | 'seen'> { v: 4; region: string; sheet: string; seen: Record<string, string>; things: Record<string, number[]>; proofs: string[]; grow: Grow }
export declare function lift(s: { v: number }): Save4 | null;
```

**Old saves**
- `lift` turns 3 into 4 with region `delta`, sheet `6,5` and default `grow`.
- Every old field stays, including `fire0`-`fire8` and stone positions, so those lists may only grow at the end.
- The old text is copied once to `unfinished-atlas-0-v3` before the first write. The key itself does not change.
- `seen` holds 128² bits per sheet (2 KB). The delta mask is still rebuilt from `fixed` and `pages`.

**Agreed between packages**
- Height textures become one wrapping window of 2560 m (1280², ~13 MB). Height is split over channels r and a, because a (normal y) can be worked out again.
- Delta shading then shifts by up to 1 m near the edges. Accept that once and take new reference pictures.

## 4. Work packages

| # | Goal | Owns | Needs | Accepted when | What could go wrong |
|---|---|---|---|---|---|
| 1 Spike, contracts, golden | Prove loading; freeze the interfaces; hash delta heights, paint, colliders, plant matrices, people and stone positions | `src/spike/*`, `world/contract.ts`, `tools/world/{ride,golden}.mjs`, a v3 save fixture | nothing | Table in 2; golden equal twice running | Browsers differ in the last digit: round to 1 mm |
| 2 Ground | Sheets, tiles, worker, removable colliders | `world/{layout,terrain,physics,knolls,stream}.ts`, `terrainMesh.ts` | 1 | GATE; every seam 0 cm; `new Terrain()` still works in tests | Dispatch slows `height`: ≤ 10 % |
| 3 Picture | Origin, window look-ups, rim off beside a neighbour | `ink`, `post`, `water`, `sky`, `keys`, `surface`; `game/{bits,effects,airs}.ts`; `models/{flip,air,ice,stone,skin,hung,lips,breath,smear}.ts`; `core/origin.ts` with `aim`, `toScreen`, `trueAt` | 1 | Origin 0: same pixels, bar the edge shift. The same scene at 0 and at 8 km: < 0.1 % of pixels differ | One forgotten reader |
| 4 Weight | Harbour to 3 M / 400 | `models/{kit,parts,places}.ts`, `flora.ts`, `crags.ts`, `outcrops.ts`, `tools/world/weigh.mjs` | far people merged | Every place ≤ 3 M and ≤ 400 calls; colliders and plants golden | Popping house shells |
| 5 Rules and solver | Table, `act`, `solve`, then six proofs | `game/{rules,proof,solve}.ts`, `tests/rules.test.mjs` | contract | Every pair defined; each proof ≥ `ways` solutions, ≥ `min` moves, < 5 s | States explode: round positions to 0.5 m |
| 6 Regions and builds | Delta as `src/regions/delta`; load and unload; both builds | `vite.config.ts`, `tools/{single,regions}.mjs`, `src/regions/**`, `game/world.ts`, `main.ts`, `src/data/*`, `places.ts` after 4 | 2, 3, 4 | GATE on both builds; a dummy region in and out ten times returns memory to ±5 % | Import loops back into the engine |
| 7 Life and saves | People per sheet, save 4, map steps, player limits | `game/{actors,state,survey,player,game,chapters}.ts`, `tuning.ts`, `people.ts`, `ui/map.ts`, `tools/{reach,bot,abuse,bot-page}` | 2, 3, 5 | GATE; v3 fixture to 4 and back loses nothing; ≤ 25 rigs alive | Load places the player before ground exists: wait on `ready` |
| 8 Far world, grey ride | Horizon layer, 8 m middle ground, long fog, all sheets in grey | `render/{horizon,middle}.ts`, `regions/*/ground.ts`, new `tools/world/` files; takes over `ink`, `post`, `sky` | 6, 7 | Every road ridden end to end; every seam < 5 cm; ≤ 0.4 M triangles for the far layer | Far depth: own pass |

**Order**
- **A:** 1 alone. Only 5 may run beside it.
- **B, together:** 2, 3, 4, 5. Origin stays 0.
- **C, together:** 6 and 7. 7 switches `game.ts`, `chapters.ts` and `people.ts` to `aim` and `trueAt`, then turns the origin on.
- **D, together:** 8, and 5's second half (six proofs, growth, food), which takes over `game.ts` from 7.
- 2 and 3 start only after the look round is merged. 4 belongs to the look round itself (`docs/WORLD.md`, "When the look is finished") and runs first.
- The rules live in `src/game/rules.ts` (`world.ts` already has the other name).

## 5. Regions as packages, both builds

- **One format for both:** each region becomes a classic script that calls `atlas.region(id, engine => Region)`, plus packed data as text. It imports nothing; the engine is passed in.
- **Server:** the script by `<script src>`, the data by `fetch`.
- **One file:** `<script type="text/plain" id="r-stair">`, unread until needed. Then its text goes into a new script element. This needs no `import()` from a blob, which is the part I trust least in Safari.
- **Sizes:** 2 MB shared + 5 MB delta + 12 x 2.2 MB = ~33.4 MB, against a limit of 36. The one file is 8.5 MB today, so 1.5 MB must move or shrink.
- **Loading:** begin 900 m before the border (37 s at 24 m/s). The worker unpacks and runs `build`, so `Kit.mesh()` must be split into arrays (worker) and meshes (main thread). It needs its own `Physics`, because yards read colliders.
- **Without a hitch:** one `Jobs` clock of 4 ms. Today three things spend separately: up to two ground pieces a frame (`terrainMesh.ts`), `actors.pump()`, and up to 4 ms in the unfinished `far.ts`. Compile materials with `compileAsync` before anything is shown.
- **Throwing away:** at 1600 m, by owner tag: geometry, textures, skeletons, colliders, lamps, updrafts, `raws` in `heads.ts` and `bodies.ts`. Never while a talk, bout or proof runs.

## 6. Frame budget

**Done and measured** (`tools/world/weigh.mjs`, worst of six directions by day, dusk and night). Limit: 3.0 M triangles and 400 calls.

| Place | Before | After |
|---|---|---|
| Square | 4.24 M, 595 | 2.64 M, 216 |
| Harbour | 4.01 M, 558 | 2.65 M, 204 |
| Ship | 3.68 M, 594 | 2.45 M, 241 |
| Ring, looking out | 3.42 M, 712 | 2.29 M, 219 |
| Bout | 2.86 M, 478 | 1.84 M, 162 |

How it works now:
- **Places** (`kit.ts`, `geo.ts`, `parts.ts`, `fewer.ts`): every builder call writes a second, plain version, off by 2 cm at most. It is the shadow map's only source, and stands in for a square of 34 m beyond 38 m. Small things are thinned from 16 m.
- **Plants** (`flora.ts`, `field.ts`): three lists for each kind, by plots of 40 m, holding only what is in view. In a walk at most two lists a frame are written ahead of time; after a jump or a cut all of them at once.
- **Shadows**: nothing is drawn into the map whose shadow misses the picture.

New parts: a block that is laid against a wall may set `g.only` to the sides that show. The outline test in `tests/` fails if a plain version loses a slat. After any change here run `golden.mjs` (nothing moved), `weigh.mjs` (the weight) and `same.mjs` (the picture).

The rest of this section is the older count by reading, kept for its reasons.

Seen from the harbour quay, by reading:

| What | Triangles |
|---|---|
| Hero: 121,990, drawn three times (figure, outline, shadow) | 0.37 M |
| Dao, Tavik, Hanzei, Wick, Zhan: 74-83 k each, three times (outline < 42 m, shadow < 48 m, `actors.ts:38`) | 1.16 M |
| Yun, once; Ruyen and two townspeople | ~0.3 M |
| 36 houses at ~12-15 k, drawn again for shadow; no far version; `World.cull` hides nothing | ~1.0 M |
| Grass: 70,000 x 4, never culled | 0.28 M |
| Ground | < 0.2 M |
| Landmarks (tower 21 k, cranes 13 k), stalls | ~0.1 M |

That explains ~3.4 M of the 6.5. **The rest was not found by reading.** Suspected: near trees (~1,150 each in about nine 160 m cells, plus shadows) and small props. So package 4 starts with `weigh.mjs`, which hides one group at a time.

The 554 calls: ~200 from town squares (34 m, up to four materials, near/far groups, shadows), ~150 plant cells, ~40 ground pieces, ~50 people, ~10 post passes; the rest unknown.

**Cut in this order**
1. **Far people** (in work: ≤ 15,000 triangles beyond ~7 m, ≤ 4,500 beyond ~17 m): about -1.1 M.
2. **Shadows:** only from far versions; none from props beyond 30 m: about -0.5 M.
3. **House shells** beyond ~45 m, one merged mesh per square: about -0.4 M, -120 calls.
4. **Trees:** choose near or far per 40 m, not per 160 m cell; one call per kind for far trees: about -60 calls.
5. **Grass** in eight wedges, those behind the eye off: about -0.15 M, +4 calls.
6. **Ground** pieces merged beyond 230 m: about -20 calls.

If `weigh.mjs` shows the unknown part is mostly shadow, do 2 first.

## 7. Biggest risks

| Risk | Earliest sign |
|---|---|
| Upload or shader compiling stutters where no script can see it | On the Mac, the first crossing is slower than the second |
| Lines crawl far from the middle | Package 3's picture at 8 km differs from the one at 0 |
| The delta drifts | A golden hash differs after a merge that "only moved files" |
| Memory does not come back | `renderer.info.memory` higher after the second dummy load than after the first |
| Safari refuses the worker or the long file from `file://` | The spike page fails on the Mac. Ask for that test in wave A, not at the end |

**Not found out by reading:** GPU times; anything in Safari; the exact Vite 8 options for a second build; how long one town takes to build; real tree counts per view; and whether a 36 MB page also costs double memory while its text is read.
