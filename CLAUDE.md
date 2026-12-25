# The Unfinished Atlas

An original 3D open-world exploration game. TypeScript, three.js, Vite. Everything you see and hear is generated in code; there are no asset files apart from three open fonts. The hero, the animals, the props and the attacks are modelled in Blender by our own scripts in `tools/blender` (the only outside mesh is the CC0 base figure under the hero) and packed into the `*.data.ts` files in `src/models`, which are never edited by hand.

## Commands
- `npm run dev` serves the game at http://127.0.0.1:5199
- `npm run build` typechecks, builds `dist/`, and writes `dist/The Unfinished Atlas.html`, one file that opens with a double click
- `npm test` runs the unit tests (no browser)
- `node tools/reach.mjs 0/1` checks that every person, clue and pin can be walked to
- `node tools/bot.mjs <seed> <ally>` plays the whole story with key presses
- `node tools/abuse.mjs 0/1` plays out of order, half way and twice, to catch dead ends the bot never meets
- `node tools/tale.mjs bell all` plays a side story at reading pace, four ways, and says how many minutes it took
- `npm run shots` renders the review sheet into `shots/`

## Conventions
- The simulation runs at a fixed 120 Hz (`Game.sim`), drawing interpolates. Code that runs once per frame reads `Input.tapped`, code in the sim reads `Input.hit`.
- Every feel and camera constant is in `src/game/tuning.ts`. The backquote key opens a live tuning panel.
- All setting words live in `src/data/lexicon.ts`; people in `cast.ts`; places and pages in `landmarks.ts`; every line of dialogue in `story.ts`.
- Heads are built in `src/models/head.ts` (face builds, profile rows), faces are drawn live in `src/models/face.ts` (one row of `EX` per expression), hair, hoods and beards in `src/models/hair.ts`, bodies in `people.ts`. Judge changes from all sides: front, 25, 50, 90, 140, 180 degrees, above and below. A mesh that renders near-black has its triangles wound the wrong way.
- The scene target's alpha says what a pixel is: 1 world, 0.8 water, 0.35 leaves and grass, 0 characters and effects (with tiny steps between body, hair, face, outline and effect, see `docs/STYLE.md`: the pen inside a figure reads them, so write them exactly). The ink-line pass in `post.ts` depends on it. A see-through effect must be passed to `mark()` (`effects.ts`), or it is read as leaves or water. Characters have their own outline hull.
- The look is described in `docs/STYLE.md`: quiet one-hue background, strong colour only on people and effects. Clothes are cut in `src/models/clothes.ts`; joints are named in `J` (`src/models/skin.ts`). `stage`, `rim`, `line`, `hitStop` and `bout*` in `tuning.ts` set the picture. The bout ring is `RING` in `layout.ts`; its paving is listed in `ink.ts` and must move with it; the stage is graded round it by `uRing` in `post.ts`.
- A spoken line in `story.ts` can carry stage directions: `~x ` sets the face from there on, a capital brings the camera in (letters in `DIRECT`, `face.ts`).
- Cloth folds are drawn in `src/models/skin.ts` from the `FOLD` sets; standing styles and jump keys are tables in `people.ts`; guards, blows, hits and falls are set out in space in `moves.ts` and solved for each body; the smear behind a blow is `src/models/smear.ts`. Judge motion from frame sequences, never one still.
- The heads and hair of the 29 named people come from `tools/blender/cast` (steps in `tools/blender/hero/README.md`): change `designs.py` and pack again, never `src/models/heads/*.ts`. After changing `own` or `head.ts`, run the dump and head steps too. `head.ts` and `hair.ts` still build the crowd.
- The hero's shape is not in `people.ts`: change a step in `tools/blender/hero` and run its `build.sh` (README there), never `hero.data.ts` by hand. Joints, poses, faces and `DRAPE` are shared with everyone else. `?hero=old` shows the hero built in code. Never render or pack the figure undressed.
- Props, doors, windows, roof ends, boats, tree wood and the big landmarks are modelled in `tools/blender/props` (`build.sh` there, then `src/models/parts.data.ts`, never by hand) and set down with `k.part(name, …)` in `places.ts`. `tools/props/look.mjs` shows any of them from all sides on a bare stage.
- After moving houses, walls or props, run `tools/reach.mjs`. Never edit source while a bot is playing the dev server: a reload breaks its run. Point it at a built copy instead (`node tools/bot.mjs <seed> <ally> <url>`).
- A person's own face is `own` in `cast.ts`, their trim, forearms and shoes are `edge`, `fore` and `foot`; hair is clumps in `CUTS` and `FORE` (`hair.ts`). Any move of hanging cloth belongs in `DRAPE` (`skin.ts`), which cloth, trim, ink rows and outline all share. After changing a strike pose, measure `HAND` in `effects.ts` again, or blows start beside the fist.
- Side stories: the words are in `src/data/tales.ts`, the world side of each is one file in `src/game/tales`, and only those named in `BUILT` are offered. A talk runs one line ahead of its reader: what is to be seen with a line goes through `cue` (how to build the next one: `docs/world/tales.md`).
- Names, characters, creatures, places, nations, story and music are original. Keep it that way.
