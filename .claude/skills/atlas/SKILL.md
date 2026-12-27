---
name: atlas
description: Working on The Unfinished Atlas in this repository - which tool checks what, how to pose the game for a picture, how to push safely, and the traps that cost hours (dev server reloads, generated files, true and drawn metres, packed people and props, story scripts). Use this for any change to the game's code, world, people, regions, story, look or tools here, and before running its bots, checks or builds. CLAUDE.md gives the conventions; this gives the practice.
---

# The Unfinished Atlas: practice

`CLAUDE.md` holds the conventions and always wins. Then `docs/STYLE.md` (the look), `docs/ENGINE.md` (section 3: interfaces, 5: regions, 6: budgets), `docs/WORLD.md` (the larger world), `docs/DECISIONS.md` (what was tried and why not). Read the part you need, they are long. `docs/world/*.md` are the sheets for single regions.

## Which tool answers which question

| Question | Tool |
| --- | --- |
| Do types and rules hold? | `npx tsc --noEmit`, `npm test`. Faster in three parts side by side: `node --test tests/[a-c]*`, `[d-r]*`, `[s-w]*` |
| Is the old world unchanged? | `node tools/world/golden.mjs <url>`. If it differs, find out why before you write it anew |
| Can it be played to the end? | `node tools/bot.mjs <seed> <ally> <url>`, two seeds; `SAVES=<folder>` keeps saves to go on from with `FROM=` |
| Can it be broken? | `node tools/abuse.mjs 0/2 <url>` and `1/2`; `REGION=trial` for borders |
| Can everything be reached? | `node tools/reach.mjs 0/1 <url>` |
| Does some key freeze it? | `node tools/keys.mjs <url>` |
| A side story, a proof | `node tools/tale.mjs <tale> all`, `node tools/prove.mjs <proof> all` |
| The great city | `tools/stair/chapter.mjs`, and `tools/{bucket,tubs,haggle,upper,green,hay,haul,pipes}/play.mjs <save>` for its chapters |
| What does a picture cost? | `node tools/world/weigh.mjs <dev url> --places square,ship`, limit 3.0 M triangles and 400 calls. Quote full runs only (six directions, three hours) |
| Is something inside out or open? | `scripts/backs.mjs` here |
| Do regions let go of memory? | `node tools/regions.mjs` |
| Who uses a place without the moving middle? | `node tools/world/readers.mjs` (also in `npm test`) |
| Is the picture the same after a change of engine? | `node tools/world/same.mjs`, `origin.mjs`; `MIDDLE=1` before bot and abuse makes the middle jump |
| Animals and seats | `node tools/world/herds.mjs`, `seats.mjs` |
| One prop, one place from all sides | `node tools/props/look.mjs`, `tour.mjs` |
| Heads, bodies without the world | `node tools/studio/shot.mjs heads out.png dao yun` |

Every heavy one behind `scripts/slot.sh` (three places): `LIMIT=600 .claude/skills/atlas/scripts/slot.sh env PORT=5309 node …`. Variables for the command after `env`, not before `slot.sh`.

## Working copies

A dev server reloads the page whenever a source file changes, and a bot, film or weighing on it dies with "Execution context was destroyed". `npm test` also writes: `tests/ground.test.mjs` rewrites `src/regions/stair/relief.data.ts` for a moment. So:
- edit in one git worktree, check in a second, play bots on a frozen copy of `dist/` behind `node tools/serve.mjs` or any static server;
- link or copy `node_modules` into a new worktree first;
- one `npm run build` at a time.

**Push through the gate**: `scripts/gate.sh` checks a committed worktree (types, tests, fingerprint, both halves of abuse) and pushes only when all of it held. Its first lines say how to call it. It exists because a shader error once went out although a check had printed it.

## Posing the game for a picture

`tools/browser.mjs` opens it; read the whole of `errs[0]`. In the page:
- `window.__hold = true` takes the clock away, `__step(n, dt, draw)` moves it, `__fixed = true` holds hour and chance still. With `draw` false nothing is drawn: take one drawn step before a picture.
- `__g` is the game: `g.noSave = true` first; `g.cutCam = { p, l, f, k: 99, own: false }` sets the camera in true metres; `g.w.hour`; `g.setAlly('dao')`.
- A save goes into `localStorage['unfinished-atlas-0']`, then reload and press Continue. `tools/saves/` has some. `?stair` in the address opens the great city's region before the story does.
- Wait until `g.state === 'play'`, `!g.w.regions.pending` and `!g.w.ground.stream.missing`, or you photograph stand-ins. Land nobody has surveyed is white paper: `g.sv.reveal(x, z, r)`.
- Importing `/src/x.ts` in the page may give a second copy of the module with its own state.
- People blink. A face with shut eyes in one frame is not a fault.

## Traps by field

See `references/traps.md` before changing: shaders and materials, places and houses, the city, people and clothes, story scripts and doors, saves.
