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

| Measure | Must reach | Measured, 25 December |
|---|---|---|
| Height step at the seam | 0; fail at 5 cm | 0 (84,153 pairs of points, inside and across sheets) |
| Normal step | ≤ 2° | 0.000° for the same point from both sides; the two facets that meet there differ by 1.53° at worst |
| Longest load job on the main thread | ≤ 4 ms | **Not reached to the last piece.** Middle 0.1 ms, 95 of 100 at most 0.6 ms; the longest of a ride 0.7-14.9 ms, over 4 ms 14 of 2,708 pieces at 24 m/s. The late ones are mostly the browser clearing up memory (below) |
| Frames without ground | 0 | 0 |
| Tile ready ahead of the rider | ≥ 320 m | 631 m in any direction at 24 m/s. At 150 m/s with 4-5 frames a second, as hard as 24 m/s with fewer than one, 53-381 m |
| Worker time per tile | ≤ 250 ms | 147-189 ms for the delta's four, 238 at worst; 52-60 for the neighbour's. Computing time of the thread; by the clock up to 678 while others used the machine |
| Upload | ≤ 1 MB a frame | 0.98 MB |
| Memory and `renderer.info.memory` after ten crossings | start ±5 % | +1.9 to +3.1 % after 20 crossings, +2.3 % after 60 and levelling off; geometries, textures, buffers and solids exactly as before |
| Ground memory | ≤ 60 MB | 26.7 MB (28.4 with neighbours on all sides), 35-41 with plants and solids |

The same tile made alone is `new Terrain()` to the last digit: heights, paint and rivers. What lies on the card differs from what the simulation stands on by 0.18 mm at most, and no pixel seen from above showed a hole (12 places, 1.2 km across).

How it was run: the built page from `file://`, with worker and region script as text inside the page. At 24 m/s four times there and back, once of them from the air; at 150 m/s ten times in one go, more than once. Software drawing, 4-5 frames a second, so frame times mean nothing here. Commands: `node src/spike/build.mjs`, then `node tools/world/ride.mjs dist/spike.html` with `laps=10 speed=150`, `seam`, `tiles`, `hops` or `costs`.

**Not tried:** a real graphics card, Safari, and the game's own scene (shadows, `post.ts`, water, the true plants, houses, people) while tiles come in. For the first two there is `dist/spike.html`: it opens with a double click, rides for a minute and shows four lines. Where the worker is refused it goes on without one, as it does when the region's script may not be read by address.

**People in small steps.** Unpacking a head or an outfit (`unpacking`, `figure.ts`), dressing somebody (`fitting`, `dress.ts`) and the parts of a region (`unpacking`, `parts.ts`) are generators, and `growing()` runs them with `yield*`: 50 to 85 steps to a person. Every actor grows this way, two and a half milliseconds a frame (`Actors.grow`), in the delta too. Measured on the slow test machine: the longest piece when the lock city opens went from 34 to 11 ms, the longest wait for people coming into sight from 75 to between 7 and 18 ms. Whoever calls `person()` still gets everything at once. All 156 figures are the same, byte for byte.

**The late pieces.** A trace of three laps: six pieces over 3 ms, four of them on a garbage collection that took 5.7-9.5 ms by the clock and 0.4-3.7 ms of computing; the rest was waiting for a core that others were using. So 4 ms is likely to hold on a machine of its own, but only the Mac can say. The surest cure is less garbage: each tile unpacks up to 3,400 solids into objects. Package 2 should let `Physics` read them as numbers, as they come.

**Steps under "If it fails".** Step 2, pieces half as large (`fine=2`): 11 of 900 over 4 ms, longest 8.7; no help, since size is not the cause. Step 1 was not needed, but measured: a 320 m tile of the delta takes 69-107 ms, so the same ground costs twice the work. Step 5 is built as the way out (`?noworker`): at 4 frames a second the ground never ran out under the rider, but came as near as 226 m. The delta's old recipe cannot be cut into slices: it is made before the ride and kept.

**Notes for package 2 (ground)**
- *Exact delta tiles.* Roads and the upper river read the ground along their whole length. `src/spike/delta.ts` runs them once on the few points they ask for, notes the answers and reads them back for every tile (190-400 ms with the edge, once per worker).
- `cutRiver` looks at its whole corridor for every tile: 53-57 ms of each. Give it the list of wanted points and a delta tile should take 90-135 ms (reckoned, not tried).
- *Paint is bytes now.* The game asks `path` and `sand` for thresholds, and the fingerprint is finer than a byte. Let the simulation keep floats in the delta, or it does not play exactly as before.
- *`height`* costs what it does today inside a tile (27 ns against 27.5) and about twice that where the questions jump across a border. One window of 2048 x 2048 heights read with `& 2047` costs 26 ns everywhere, 16.8 MB, and 0.14 ms to copy a tile in.
- A tile has to be let go before 960 m, or two of them want the same place in the window. Asked for at 680, let go at 760.
- three.js sends plants when they are first *drawn*. Draw a new one once with `frustumCulled = false` in the frame of its job, or it is sent when the rider turns round.
- `copyTextureToTexture` with a part of a `DataTexture` that was never used otherwise sends just that part. Never set `needsUpdate` on the window.
- Where no neighbour is loaded the last row of points is missing: the edge is pulled in by one square (`aEnd`).
- Every 5 m square throws its own dice, so tiles may be made in any order. The delta's plants are one long stream and have to stay a finished list.

**Notes for package 3 (picture)**
- Every `/1280.0+.5` of the ground shader became `*1/2560 + .5/1280` on a repeating texture, the paper rim measures from the edge of the loaded sheets, and the slope comes from channels g and b. `groundMat` in `src/spike/land.ts` lists the places; it throws when the shader has changed.
- `uShadeMap`, `uLampMap` and `uSurvey` are still one square. The spike leaves them empty.
- A mesh without a `normal` attribute is drawn in flat facets, even if the shader never reads it.
- From the air one sees where the loaded ground ends (680-1,300 m). Fog hides it only from about 1.3 km; package 8 has to put its middle ground there.

**The middle of the drawing (package 3; on since package 7 wherever there is land beside the delta)**
- `src/core/origin.ts` says it in full. TRUE places are the simulation's; what a matrix, a shader or the screen holds is a DRAWN place, true - `O`. `root(scene, cam)` once, `follow(x, z)` at the start of a frame, before anything is updated. It moves in whole sheets and only 90 m past their edge.
- Code: `trueAt`, `drawn`, `aim`, `toScreen`; a uniform with a place in it is a `Spot` (`.at` to read and write, `.value` is for the shader). Shader: `laid(p, 9.)` for `p/9.`, `laidK(p, .3)` for `p*.3`, `p+uOrg` against a list of places.
- Pictures of the land are read through windows: `WIN.land` (height, paint, shade of the crowns), `WIN.survey`, `WIN.lamps`, each a middle and a size. The spike's 2 x 2 sheets with half a point more are `{ x: 1279, z: 1279, size: 2560 }` on a repeating picture.
- `RIM` is where the land ends in paper and mist. A side with a neighbour is `Infinity`; then the sea reaches three times as far.
- A region is built round the middle of its own sheet and its group stands there (`group.position`), never with thousands of metres in the corners of a mesh. The sway of its plants is counted within the group.
- `npm test` fails when a new reader of a place goes past all this (`tools/world/readers.mjs`, known ones with their reasons in `readers.json`). A place renamed three lines earlier it cannot see: `tools/world/origin.mjs` compares pictures with the middle elsewhere, or with the whole delta carried 8 km out.
- Only the brush strokes between 12 and 140 m and the hatching of what is not yet mapped are counted from the middle itself, because their scale grows with the distance. They change once at a step.
- `Game.middle` calls `follow` at the start of a frame. The marks that are counted from the middle go over into the new ones within 8 s (`fade`); `settle` does it at once after a cut or a load; `pin` is for the tools.
- **Specks** (`src/render/specks.ts`): while the eye is outside the delta, meshes that stand loose on the scene (or in a group of up to 24) and are over 1200 m off and smaller than a dot are left out, by their layer, so that `visible` stays with the game. In the Fifth that is 49 calls of 370. Nothing else in the game uses layers.
- A region has to bring its own paving and stage: which squares are paved and where the bout ring lies are lists of true places in `ink.ts` and `layout.ts`.
- Measured: at 0 the same picture as before. With the whole delta 8.1 km out, 12 views and 17 short scenes are the same point for point, but for one foot (its two ways to stand flip at home too, after a shift of 1e-10 m). Without the middle all 12 views differ, by up to 6.9 % of the points. Going to another middle and back in every second picture leaves nothing behind.

**Notes for package 6 (regions)**
- A region of 1.9 MB as an inline script stops the page for 14-16 ms in one piece. By a blob address the longest stop was 0.7-3.4 ms, and that works from `file://` too.
- A page with strict rules (Content-Security-Policy) may refuse a script made in memory and `new Function`. Then a region's script comes from its own file (`regions/<id>.js`), in the page and in the worker (`importScripts`), and only last as an inline script. Tested on 26 December with `script-src 'self' 'unsafe-inline'`: the city comes in whole. If scripts are allowed from nowhere but `assets/`, it does not, and the road stays barred.
- Leave packed data as text and hand it to the worker (0.8 ms). Unpacking it on the main thread takes 9-14 ms.

**Measuring without a graphics card**
- Headless, with `__hold` and `__step`, steps paced by the wall clock because the worker needs real time.
- Wrap every load job in `performance.now()`, count uploaded bytes instead of GPU time, and compare edge rows by number.
- Also test from `file://`: the worker, and a region script injected as text.
- The 25 ms frame and Safari can only be judged on the user's Mac (`dist/spike.html`).

**If it fails, in this order**
1. 320 m tiles.
2. Smaller upload slices.
3. An 8 m ground always lying underneath.
4. Heights stored in files (~208 KB raw a tile).
5. Where workers are refused, the same generator on the main thread in 3 ms slices.
6. Passes or tunnels at region borders.
7. Stop and shrink the world.

### Package 2, as built

`src/world/`: `solids.ts` and `physics.ts` (what stands in the way, as numbers and by owner), `tiles.ts` (the window of heights), `tile.ts` and `lay.ts` (how a tile is made), `ground.worker.ts`, `stream.ts` (asks, takes in, lets go), `jobs.ts` (the clock). Only the test flag starts it: `?land=north` or `?land=round`, with `&noworker` to make tiles in the page. Checks: `tools/world/cross.mjs`, `tools/world/height.mjs`, `tests/{ground,tiles,seam,cross}.test.mjs`.

**What a question costs**, in ns, least of several processes, on a busy machine:

| | Before | Delta alone | A neighbour loaded |
|---|---|---|---|
| `height`, bare loop | 14-34 | -5 to +7 % | 5-9 more (+20 to +37 %) |
| `normal` | 95-103 | -2 to +7 % | +6 to +15 % |
| `Physics.ground`, bare land | 49-56 | -3 to +6 % | -5 to +8 % |

The limit of 10 % holds for the delta alone; that is why `height` is swapped only when the first tile comes. With a neighbour the bare question misses it: any look-up that can answer "not here" costs about that much. `height.mjs` stops at 10 ns more, a limit set after measuring. Standing among 2,000 solids a tile costs `Physics.ground` 40 % more than standing on bare land; that is the solids, not the tiles.

**Where ground is missing** `ready` says no and `height` answers with the nearest there is. Whoever walks, rides or flies there meets an upright wall (`Physics.resolve`, tag `edge`), which is gone when the tile comes. Nobody falls.

**Sizes, each in one place:** tile `TILE` in `tiles.ts`; what a frame may spend on loading `FRAME` in `jobs.ts`; when tiles are asked for and let go `LOAD`, `LEAVE` in `stream.ts`. A tile must be gone before 960 m.

**A frame's worth of questions** (built page, script time, best of 40): what the harbour really asks, 171 questions a frame with 19 people within 100 m, 0.014 ms. 25 people who all walk at 120 steps a second (`resolve`, `ground`, two heights for the feet): 0.03 ms in the harbour, 0.015 ms on a new tile, 0.25-0.28 ms with 2,000 solids packed within 40 m round them.

**Where new sheets meet** (`Lie` in `lay.ts`, `tests/seam.test.mjs`)
- The made-up ground goes over from one sheet into the other within 160 m on both sides of a shared edge, half and half on it; round a corner all of them have a part. It is worked out while a tile is made, so `height` costs nothing more; a corner tile takes the worker about 10 ms longer.
- Rivers, then sites, then roads are laid on top for the whole world, in full. One sheet names them, the others need not; a site named twice counts once.
- The delta's edge keeps its height, its slope and its own 160 m, whatever lies beside the neighbours.
- Steepness, 40 pairs of seeds, 5,160 places on the edge: 86 % no steeper than the steeper of the two sheets alone. At most the mixing adds 3.0 m over 4 m, where the two lie 186 m apart; 99 of 100 below 1.7 m. The steepest place on an edge is never steeper than the steepest beside it (24 edges).
- **Give the sheets of one region the same base, seed and rivers.** Then there is nothing to mix and the edge cannot be found at all.
- Tell every sheet's `GroundData` before the first tile is made (`Maker.tell`; it is only numbers). One that comes too late is refused, because it would meet its neighbours in a cliff.

**Notes for package 6 (regions)**
- `Physics.put(owner, solids)` and `drop(owner)`: a region's solids go as they came. Make them with `packing` in the worker; it stops at every 128.
- Whoever builds something for a tile listens with `Terrain.hear((tile, came) => …)` and puts the work on `stream.clock`, in steps under 4 ms.
- `Maker.know(sheet, { ground, grow })` takes functions, which cannot cross. So a region's script has to run in the worker as well. `forget` takes back what stands there, not the ground.
- `resolve` and `near` may give two objects for one solid. Compare by what they say, never with `===`.
- The build must stay one script chunk, or the single file breaks: `?worker&inline`.
- The delta's own ground is always kept (about 20 MB). The window (16.8 MB) is made only when a sheet is loaded.

**Notes for package 8 (far world)**
- More kinds of land go into `BASES` in `lay.ts`; there is one now, `hills`. A base is asked up to 160 m beyond its own sheet. `lakes` and `stamps` are not built yet: `Lie.tell` throws.
- A tile is drawn with the delta's three meshes and not yet from `look` on the card. Its colours are wrong until the picture's window is in (package 3).

### Packages 7 and 9, as built: life, saves, the map, and what grows

**Where one may walk.** `Player.fence` stops him 14 m before ground that is not `ready`, and before a place whose walls have not come (`Player.open`, set to `Regions.ready`). In the delta alone that is +-626 m as before. Loading a save far out goes through `Game.arrive`: the page stays blank, the eye goes ahead, and he is set down when ground and houses are there; after 40 s he wakes up beside the ship.

**People and herds** (`actors.ts`). `join(owner, people)` and `leave(owner)` are called by the regions. A name is known at once, the body comes when somebody is near. At most 25 bodies are on the card; whoever is let go is kept built in memory (`REST`, 48), because making one again costs 30 to 90 ms and taking it back nothing. While `Regions.busy` says so (talk, scene, bout, chapter, spyglass) nobody comes and nothing goes.

**Save 4** (`state.ts`). `region`, `sheet`, `things`, `proofs`, `grow`, `answers`, and `seen`: 128 x 128 bits for every sheet one has set foot on. An empty text means "been there, nothing drawn". The delta's picture still follows from `fixed` and `pages`.

**What is known** (`survey.ts`). One paper of 256 x 256 squares per sheet. With a neighbour the shaders read a picture of three by three sheets round the middle of the drawing (`WIN.survey`, 590 KB); it is laid anew when the middle moves. Where no sheet lies the edge of the nearest goes on. A finished page of a region is coloured with `Survey.page(id)`.

**The atlas** (`ui/map.ts`). Three steps: this sheet, the land around, the whole atlas (13 x 11 sheets). Sheets one has been on are drawn where the ground is made (`sketch.ts`, `Stream.sketch`, 320 x 320 points a tile, one at a time, only while the atlas is open); the others are white paper, each with a white of its own. Alone, the delta's map is what it was.

**What grows** (`growth.ts`, in the worker). Rules, no lists. A sheet says what it likes in `GroundData.wild` (`Wild`, `Taste` in `contract.ts`); without it, it grows what the delta grows. The dice hang on places of a grid over the whole world, so the same place always grows the same thing whichever tile is made first.
- Grids: 7.2 m for trees, 3.9 m for small things, 128 m for sights (a lone tree, a group of stones, a clearing): that is the one-minute rule.
- Borders: the delta's woods run 190 m out into the new land, two unlike sheets mix within 130 m.
- Nothing stands on a road, in a site, in `clear`, in water it does not like. Doors and pages outside a site have to be named in `clear`.
- `src/world/wilds.ts` is the example. New kinds: wood in `tools/blender/props/trees` (a pack of its own, `src/models/trees.data.ts`), crown in `MODELS` (`flora.ts`), thickness and shade in `GIRTH` and `SHADE` (`growth.ts`); a test compares them.

**How plants are drawn** (`flora.ts`, `field.ts`). Those of a tile stand in the same lists as the delta's, so a tile costs no draw call. Blocks of 160 m are asked first. A tree has four shapes: near, middle, far (beyond 200 m), and `dot` (beyond 400 m). `aReach` says for each piece of a shape between which distances it grows in and shrinks away, so no shape is put in the place of another at once. Their shade on far ground is the third picture of the land window (`Tile.shade`).

**Tools.** `REGION=trial` before `reach.mjs`, `abuse.mjs` or `bot.mjs` runs them on that region instead of the delta. `MIDDLE=1` moves the middle while they play.

**Still tied to the delta.** None of it is wrong abroad, it only knows nothing there. A region that wants one of these has to open it:
- `airs.lit` reads the delta's own picture of shade, `districtAt` picks the music and the name of the district, `toFire` ("I am stuck") goes to the nearest of the delta's `FIRES`.
- `Game.spot`, where the camera stands for a bearing, looks only within 600 m of the middle of the delta.
- `objective`, `LIES`, `CLUES`, `PINS`, `INKSTONES` and the journal's 'Pages' read the delta's lists. `MORE.pages` and `MORE.lm` hold what the regions add; the atlas and the spyglass read those already.
- `tools/world/origin-move.js` blocks what must not be asked while the middle moves; a new reader of true places belongs in its list.

## 3. Interfaces

They are in `src/world/contract.ts`: types and nothing else (`tests/contract.test.mjs` checks that no line of it runs), so a worker, a region script, a test and the game can all hold it. `src/spike/fits.ts` puts today's data into them without a change.

**What differs from the first plan, and why**

| Planned | Now | Reason |
|---|---|---|
| `sites`, `rivers`, `roads` as bare numbers | `Site[]`, `River`, `Road` with id, depth, bank, width, grade; `lakes` added | `terrain.ts` decides by id and width, and the lake is ground |
| A road reads its height from the ground | Every road point of a new region has its height | It would have to read the ground on both sides of a tile's edge. Only the delta may, see "Notes for package 2" |
| `Tile.lods`: ground meshes | Gone. `look` instead: height, slope east, slope south, rest of the height, 320² x 4 half floats | Three shared grids read the height on the card. No ground mesh is made, sent or freed; a tile costs 1.23 MB once |
| `Tile.paint` | 320² x 4 bytes: sand, field, path, wood | Same as the texture of today |
| `Tile.plants` | In the order of 16 x 16 plots of 40 m, with `starts` | A plot near the eye can be picked out without a look at the rest |
| `Tile.cols: Col[]` | `solids`: 11 numbers each, cuts of stones apart | `Col.over` is a function and cannot cross. 3,400 objects, one wooded tile, take 4-9 ms to unpack here, in one piece and before any clock is asked |
| - | `Tile.span` (lowest and highest point per 128 m piece), `ms` | Nothing behind the eye is drawn |
| `Ground` keeps `plain` | Dropped; `tint(what, x, z)` instead of `sample(t.path, x, z)`; `ready(x, z, r)` | `plain` is only read while building. `sample` needs one array for the world |
| `Jobs.run(ms)` | `run(ms, bytes)`, gives back what it cost; a step says how many bytes it sent | 1 MB a frame cannot be kept by a clock |
| `Region` crosses into the worker | A region's script runs twice, in the page and in the worker | `talk` and `build` are functions |
| `Spawn` | `spread` added | `HERDS` has it |
| `Stuff`, `Force`, `Thing`, `Proof` | Longer, as in `docs/world/delta-stage1.md` A2 and B2 | That order came later and is more exact |
| `declare function act, solve, lift` | Types `Act`, `Solve`, `Lift` | A declared function in a module is an import that is missing when the game runs |

Kept as it is and easy to trip over: `INKSTONES` are x, z, y and no `At`. `fire0`-`fire8` and `stones` are places in a list. The delta owns the row of points on its edge.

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
| 2 Ground | Sheets, tiles, worker, removable colliders | `world/{layout,terrain,physics,knolls,stream}.ts`, `terrainMesh.ts` | 1 | GATE; every seam 0 cm; `new Terrain()` still works in tests | Dispatch slows `height`: delta alone ≤ 10 %; with a neighbour loaded about 6 ns more, accepted (below, "Package 2, as built") |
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

**Package 6, as built** (`src/regions/index.ts`, `src/world/{contract,builder,jobs,stream}.ts`, `tools/{pack,single,regions}.mjs`)
- A region is a folder `src/regions/<id>`: `head.ts` is always there (name, sheets with their ground, gates), `index.ts` is the package and gives out one `Region`. `tools/pack.mjs` turns it into one classic script, `atlas.region("<id>", engine => …)`. It imports nothing: whatever it takes from the game is handed in, and the packer stops when it asks for something the game does not hand out.
- **Server:** `regions/<id>.js?<its hash>`, fetched as text and run through a blob address. **One file:** the same text in `<script type="text/plain" id="r-<id>">`, unread until somebody comes near. Both ways end in the same line of code, so what works in one works in the other.
- The script runs twice, in the page and in the worker. There `build` makes a place on the very ground the page will have, and arrays cross. `live` runs in the page only.
- **Coming**, by the distance to the region's sheets: 420 m the script (`COME`; it was 900, and then the northern half of the delta carried the city's memory and draw calls); then the ground; a place at its own distance (`near`, else 660 m) once no tile is missing; solids before what is seen; people last. **Going:** a place at 1.15 times that, the region at 800 m. Everything is given back by the name of its owner, `<region>/<place>`.
- All of it goes through `stream.clock` (3 ms or 700 KB a frame). A single step has to be short by itself: no clock can stop one.
- **Missing or broken:** nothing of it is laid down, the ground ends there in the mist as it does everywhere, a bar with a board stands across the road (`gates`), and one line goes to the console. It is asked for again after 15 seconds, then 30, then every minute, and the bar goes when it has come.
- `ready(x, z)` says whether somebody may be set down there, houses and rooms too. After a jump or a load wait for it; `Game.arrive` does, and there is no second way of waiting.
- **Not for everybody yet:** a head with `only: true` is known to a page only with `?<id>` in its address, and goes into a build only with `<ID>=1` (`STAIR=1 npm run build`). `early` in the head lays a tile that is looked at from further off sooner than its distance would (at most 960 m).
- **Rooms** lie under their own door at a height below -100, where the game counts as indoors. `here.door({ at, to, label })` in `live` makes both ways through it. A kit that lies down there with all of it, and a fire, are drawn only for whoever is inside. Example: the cellar in `src/regions/trial`.
- **A region's story** plugs in as a tale of the delta does: `Region.side(g, tales)` gives a `Side` (`src/game/tales/index.ts`). `asks` answers its own questions (`c.is`), `told` hears `c.act('<id>:…')` with the name taken off, `give` changes what its talks see (a page answered in a word of its own), `shows` takes a sheet of paper out of a talk and says when it has been read, `notes` is what stands in the notebook, `mum` says who has nothing to say just now (then there is no key beside them). What is to be kept goes into the flags of the save. The region is asked before a name counts as unknown.
- **People** of a region are put together in steps (`growing` in `src/models/people.ts`), two and a half milliseconds a frame. `person` is the same at once.
- **Seen from outside**, houses and plants more than 1.4 km off are left out (`BEHIND`, `src/world/layout.ts`), and the air over 70 m is clearer. Inside the delta neither counts.

**The delta as a region:** `src/regions/delta` holds its head and a door for the others (`door.ts`). It stays in the main bundle, because moving it out saves nothing at the start: everybody begins there. What weighs, of 13.8 MB of script: people 6.69, hero and effects 2.14, engine 1.40, beasts 1.17, props 1.13, three.js 0.91, words 0.27, places 0.11.

**Measured** (`node tools/regions.mjs`, in and out ten times on a built copy; this machine has no graphics card and is shared by many jobs, so a step is judged by the time the script itself had, and the clock's count stands beside it)

| | |
|---|---|
| Memory after ten times | +0.8 %, flat on the way (557.8 to 558.1 MB); geometries, textures, listeners, solids, lamps the same each time |
| Load work in one frame, script's own time | 3.1 ms the first time, 2.7 ms later; the longest single step 2.8 ms by the clock |
| Frames over 4 ms by the clock, collector apart | 19 of 509 the first time, 16 of 224 later, each with less than 1 ms of script in its longest step |
| Coming in, going out | 1.2 to 1.7 s, 0.2 to 0.3 s |
| Missing, broken, there again, no worker, `file://` | all pass. |

**How large it may get** (decided 25 December): the one file may grow with the world, up to 45 MB. What may not grow is the start. So the delta and the engine stay under 16 MB of what is parsed at the start (13.9 now, on 26 December; it was 14 MB until then. Measured: 11 of the 13.9 MB are 122 long packed strings, which cost a parser almost nothing, and the whole file is parsed in 0.17 s on the slow machine that builds it. Those strings are packed already: squeezing them once more saves nothing), and every other region lies in the file as text that nobody reads until it is called for. The builder for the worker costs 0.31 MB once, as soon as there is a region at all. The Stair Country, the largest region that is planned, may take up to 2.6 MB of that file (2,600 kB, decided 26 December); rooms in it are paid with shared parts first.

**What the start costs**, in processor time until the first picture stands (a shared machine without a graphics card: the clock scatters by 12 s, processor time by half a second; five runs of the split builds, four of the files, in turn):

| | the page's own thread, middle value (range) | all of the page, worker too |
|---|---|---|
| split build before there were regions | 5.65 s (5.36 to 5.92) | 9.67 s |
| split build with the door | 5.53 s (5.38 to 5.79) | 9.43 s |
| one file, 13.0 MB | 5.83 s (5.68 to 5.84) | 9.49 s |
| one file with eleven more regions of 2.2 MB, 37.2 MB | 5.82 s (5.74 to 6.15) | 9.37 s |

So neither the door nor eleven more regions cost anything that can be told from chance here (the means of the two files lie 0.1 s apart), and gzip is not needed. Not in these numbers: reading 24 MB more from the disk, and Safari. If a file ever has to be smaller: gzip brings 13.0 MB to 9.0, every browser since 2023 unpacks it by itself (`DecompressionStream`).

**When there is no worker:** only if the browser refuses to make one, if it dies or answers with something that cannot be read, if it says nothing for 8 s (`PATIENCE`, `src/world/stream.ts`), or with `?noworker`. No browser we know of does that, neither from a server nor from disk. Then the page builds places itself, and one step of that takes up to 834 ms by the clock: a hitch when a place is brought in, and nothing is missing. It is left like that.

**A new region in an hour**
1. Copy `src/regions/trial` to `src/regions/<id>` and change the id everywhere. Names of people, pages, clues and marks begin with `<id>.`; words go into the region's own lexicon.
2. In `head.ts` give its sheets one base, one seed and the same rivers. Every road point has its height. A site is a flat place: x, z, r, height, and how far it fades out.
3. Put the gates on the delta's side, about 55 m before the end of the land (z -584 at the north edge). Further out the mist hides the board.
4. Look at the ground before anything stands on it: put its tables into `ground.ts` (as `src/regions/stair/ground.ts`), then `node tools/world/relief.mjs <id>` for the wide land and `node tools/world/ground.mjs <id> <picture.png> walk`. No browser, ten seconds.
5. A place is `{ id, at, r, build, live }`. `build(kit)` runs in the worker: only `k.g`, `k.col`, `PARTS`, `k.part`; no `document`, no material of your own. `yield` after each house. What it gives back is `here.data` in `live`.
6. Whatever moves is a kit of its own with `loose = true`, built round 0,0,0, and `here.mover('<kit>')` in `live`; at most 20 moving solids at once. Water with a level is `here.level` and `here.pool`, a fall over a sill `here.weir`. The same thing many times is `k.many`.
7. People are `Spawn`s with `who`; talk is a generator by id; pages stand in `pages`, their clues in the places.
8. Nothing has to be registered: the packer takes every folder that has both files (with `only` see above). `npm run dev` with `?trial` shows how the made-up one behaves.
9. `node --test tests/regions.test.mjs`, then a built copy and `node tools/regions.mjs <url> --region <id> --at <x,z> --look <eye,target> --shot <dir>`: in and out, memory, long steps, pictures.
10. `node tools/world/walk.mjs` walks from the harbour to the rim of the Twelfth and back without a browser, `node tools/world/play.mjs <url>` the same with keys in the game.
11. Before it is handed over: `tools/world/readers.mjs` finds whoever reads a place past the drawing's middle; `weigh.mjs` counts triangles and calls.

### What is going on when somebody walks out of the delta

`later: true` in a head: the region is not fetched, and its road is barred with a board, until `Regions.may` says yes (`flags.open`: the first finished page). `news` in the head is how one hears of it: five quiet seconds later the road is shown once (`roads` in `game.ts`, `road` in `chapters.ts`), in an old save as well. `ends` and `stops` say where the drawn land stops inside the sheets (`src/world/ends.ts`): mist for every way of moving, and a bar or something to read on every road and gate that would go on.

| What is going on | At the border |
|---|---|
| A memory or a chapter of the delta (`g.chapter`: the bridge, the ring flight, the last evening) | He does not get out: mist, as before there was a road (`kept`). Regions neither come nor go (`busy`) |
| A bout (`g.fight`) | The same; it ends by itself anyway when he is 20 m from the other |
| A talk, a cut, a decision, something looked at (`talk`, `cine`, `menu`) | Nobody moves; regions wait |
| The spy glass | Regions wait while it is held up; he stands |
| A tale (stone, bell, the lamp) | It has no clock that runs out. Farther than 330 m from all its places it is quiet, its things stay where they are, its flags are in the save, and the next beat of it brings it back. What hangs on an hour (low water, the lamps at night) comes again each day |
| A proof (Liar's Hill): a torch, something in both hands | Only his hands know of it. The torch burns down, what he carries falls when he falls, swims, climbs or rides; the stones stand where he left them |
| The companion | Comes along. A helping hand that is running (the parted sea, the road of stone, a narrow way) ends by its own time wherever he is |
| The mule | Comes along, may be left there and called from anywhere |
| What the main story wants next | Not said abroad (`away`), nothing of it counts down; it is there again at the border. The ends of the story begin only in the delta |
| The region's own chapter (`side`) | Its flags are in the save. What was on the way (a rope, a boat) is put back to the last rest when the region goes |

### Package 6b, as built: water with levels, a whole city, high land

| What | Where | How it works |
|---|---|---|
| Levels | `src/world/waters.ts`, `here.level/pool/strip` | A level has a name, a piece of water (turned rectangle, or a line) names its level. Swimming, boats, splashes and the picture all ask `Terrain.fresh`, which asks here first |
| Saving | `here.keep('water', [2, 1, 0])` | Only the marks the water goes to, never a height on the way. It lies in `Save.things` under `<region>.water` |
| Water, drawn | `src/render/pools.ts` | One mesh for each place, in the delta's own pond water. Only pieces whose level moved are sent again |
| Falls | `src/render/weirs.ts`, `here.weir` | By sill, level above, level below, and `open` for a gate. 1.3 m over the sill it runs full. One mesh, one call, at most 24 in a place |
| Smoke, fire | `src/render/smoke.ts`, `here.smoke`, `here.fire` | One mesh and one call each for a place. Alpha .785 and .018, see STYLE.md |
| What moves | `src/world/movers.ts`, `here.mover/on/within` | Each step: who stands on what, then water and things move, then riders are taken along, then people walk. Whoever is in the way is eased out by 2 cm a step, and a still wall has the last word. A gate asks `within` first and waits |
| The same thing often | `src/render/copies.ts`, `k.many`, `here.many` | One geometry for each form. Lists are written again only when the eye changes its cell |
| Forms by distance | `Region.swap` | From how far off its places are drawn plainly. The delta keeps its own numbers |
| Seen from afar | `Place.instead` | A plain model with a larger `near`; it steps aside, solids and all, while the real place stands |
| Ground | base `relief`, `lakes`, `stamps`, `River.wall` in `src/world/lay.ts` | Wide land from a grid of heights (80 m); cut into it: rivers in rock that climbs in ledges, round pools, basins with a town on both banks, a quarry in steps, a lookout nothing stands before |
| Ceiling, wind | `Terrain.lift`, `World.ceiling` | How much higher the wide land lies than in the delta, exactly 0 there. 230 m over the delta stays 230; over the Bench it is 294, over the Twelfth 366, over the pass 436 |

- **`GroundData.basins` does not exist, on purpose.** The order asked for it. But the ground is data that is sent to the worker once and never changes, and a level changes all the time, so levels belong to the place that turns the water (`live`). The ground holds only the bed.
- **The shared pack:** the delta's props are loaded once, in the main bundle, and once in the worker with the builder. A region takes them by name (`k.part`, `PARTS`) and brings only its own (`Region.packs`).
- **Measured in node:** a whole city's water, 23 pieces (6,100 triangles, one call) and 22 falls (24,300 triangles, one call): 0.005 ms a frame with every level moving, 40 KB sent; nothing when all is still. Building it takes steps of 0.7 ms at the most (4 ms for the very first, before the code is warm). Asking for the level at a place: 1 to 2 µs. 30 movers with 60 solids and 60 riders 0.10 ms a step, 0.09 when nothing moves. 3,100 copies: 0.27 ms a frame in the middle, 99 of 100 frames under 0.73 ms, 69 KB sent a frame, 145 KB at the most. 200 random turns of the lock with 19 bodies in it, on it, under it and between its gates: nobody thrown, stuck, crushed or under the floor (five seeds, `tests/regions.test.mjs`).
- **The Stair Country's ground** (`src/regions/stair/ground.ts`, four sheets, one ground, no seam): seven ways of 5.4 km together, every point on its height, all walked there and back by the player's own legs, no step of it climbed or swum; water in every river; from the Bench all twelve basins can be seen. It has no `head.ts` and `index.ts` yet, so nothing of it reaches the game.

## 6. Frame budget

**Done and measured** (`tools/world/weigh.mjs`, worst of six directions by day, dusk and night). Limit: 3.0 M triangles and 400 calls.

| Place | Before | After |
|---|---|---|
| Square | 4.24 M, 595 | 2.64 M, 216 |
| Harbour | 4.01 M, 558 | 2.65 M, 204 |
| Ship | 3.68 M, 594 | 2.45 M, 241 |
| Ring, looking out | 3.42 M, 712 | 2.29 M, 219 |
| Bout | 2.86 M, 478 | 1.84 M, 162 |

After the graphics round (turf, second shadow, finer trunks, yards, 27 December), worst of six directions at 10 and at 21 o'clock: harbour 2.89 M, 234; the banyan where they listen 2.87 M, 168; square 2.72 M, 243; magpie 2.45 M, 257; ship 2.34 M, 272; mirror 2.28 M, 200; fold 2.25 M, 214; forest 2.23 M, 182; terns 1.83 M, 216. A room with its people is 0.3 to 0.55 M and 33 to 71 calls.

How it works now:
- **Places** (`kit.ts`, `geo.ts`, `parts.ts`, `fewer.ts`): every builder call writes a second, plain version, off by 2 cm at most. It is the shadow map's only source, and stands in for a square of 34 m beyond 38 m. Small things are thinned from 16 m; they are switched by quarters of a square (17 m, `Bits`), so a stall behind you is not drawn because one in front of you is.
- **Plants** (`flora.ts`, `field.ts`): three lists for each kind, by plots of 40 m, holding only what is in view. In a walk at most two lists a frame are written ahead of time; after a jump or a cut all of them at once.
- **Ground**: a square of two metres is cut along the diagonal that falls less (`split` in `core/math.ts`), and everybody who asks for a height cuts it the same way: `Terrain`, `Tiles`, the mesh (`TerrainMesh.cut`) and the grass in its shader (`onLand`). Only what grows is dealt out on the old cut (`Terrain.bed`).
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
