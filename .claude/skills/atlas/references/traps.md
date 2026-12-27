# Traps

Contents: Places in the world · Shaders and materials · Houses, props, city · People · Story, doors, scripts · Words and sounds · Saves · Tools

## Places in the world
- True metres in simulation, data and saves; drawn = true − `O` (`src/core/origin.ts`). From a world matrix: `trueAt`. To the picture: `drawn`, `aim` (never `lookAt` on a true place), `toScreen`. A uniform that holds a place is a `Spot`.
- `y < -100` means indoors. Rooms lie down there.
- Every new solid, plant or thing that takes part in a shared random stream moves everything after it. Give it its own stream, or `golden.mjs` differs in hundreds of places.
- `Terrain`, `Tiles`, the mesh and the grass cut each square along the same diagonal (`split` in `core/math.ts`).

## Shaders and materials
- Alpha of the scene target is the class of a pixel: write the exact values from `docs/STYLE.md`. See-through effects through `mark()`.
- A material that is patched needs its own `key` and `customProgramCacheKey`, or it shares a program with another one and which patch wins depends on what loads first.
- No `fwidth` in code that also runs in a vertex shader (skin, ink rows); no `//` comment in a one-line shader; no apostrophe in a quoted one.
- After a change to global light or shade look at Dao Mei again: her colours were approved by the owner.
- Black mesh: wound the wrong way. Missing from one side only: the same, without a hull. `scripts/backs.mjs` finds it.

## Houses, props, city
- `Geo.box`: `y` is the bottom. `k.part(name, …)` sets down what `tools/blender/props` made; `parts.data.ts` is generated.
- Parts have a plain form for distance and shadow (`FAR`), rough ones only near (`ROUGH`); boards show grain unless in `NO_WOOD`. A budget line in `tests/` fails when a kit grows: raise it only with the reason beside it.
- City: `src/regions/stair/places`. `floorOf` gives the height of a floor, `calm()` keeps water still, `across`/`wall` close terraces. An end without a neighbour needs its own end wall.
- Rooms: at least 3.4 m high, 180 k triangles, 60 calls.
- After moving anything solid: `tools/reach.mjs`.

## People
- Named heads: `tools/blender/cast/designs.py`, then `run.sh hair`, `pack.py`. After `own` or `head.ts` changes also `dump.mjs` and `run.sh head`.
- Bodies: `tools/blender/cast/body/build.sh <id>` with `HERO_BASE` set to the hero's `work/base.blend`; `MEASURE=1` after changes of size, age, `up` or `sy`, or shoulders stand beside the arms. City people: `tools/blender/cast/stair/place.sh`.
- Two build runs write the same files. Never at once.
- Packing refuses an undressed figure. Leave that check alone, and never render one either.
- All cloth, trim, ink rows and hulls move through `DRAPE`.
- Expressions stay in the hand of this game (`docs/STYLE.md`, faces). The owner turned down drawings in another taste.

## Story, doors, scripts
- `g.run()` replaces a script that is running. Check that none is, or chain it.
- Movement of the hero inside a script goes through `stroll()` (`src/game/stroll.ts`), which solves being beside steps and behind furniture. Placing him by hand once froze 110 of 423 knocks that began beside the steps.
- A door used while a chapter speaks, a knock from beside the steps, a companion sent home in the middle: `tools/abuse.mjs` has such cases; add one for each new scene.
- `later(…)` for after-effects, `Region.side` and `ends.ts` for the border between regions.
- `INKSTONES` stays 20: old saves count on it.
- A key gets one `case` only; `tools/keys.mjs` found one that was there twice and froze the game.

## Words and sounds
- Setting words in `src/data/lexicon.ts`. Tests measure the length of lines, voice rules, whether each line can be heard and whether every flag is set somewhere.
- A sound asked for by name must exist. `npm test` looks.
- Nothing named like, or looking like, something from a known work: names, costumes, creatures, places.

## Saves
Each delivered version has one in `tools/saves`. They must open, lose nothing and play on. List positions (`fire3`, stones) are part of the format.

## Tools
- `golden.mjs` holds the hour fixed: boats swing with the tide.
- The weighing tool takes the heavier of two frames, since the wide shadow is drawn every second one. On a built copy it counts far people in full; measure on a dev server.
- Relative output paths of the Blender scripts land inside the repository. `git status` before `git add -A`.
- `pgrep -f name` finds its own command line.
- Frame rate here says nothing about the owner's Mac. Give triangles, calls, bytes, milliseconds of script.
