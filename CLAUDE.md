# The Unfinished Atlas

An original 3D open-world exploration game. TypeScript, three.js, Vite. Everything you see and hear is generated in code; there are no asset files apart from three open fonts.

## Commands
- `npm run dev` serves the game at http://127.0.0.1:5199
- `npm run build` typechecks, builds `dist/`, and writes `dist/The Unfinished Atlas.html`, one file that opens with a double click
- `npm test` runs the unit tests (no browser)
- `node tools/reach.mjs 0/1` checks that every person, clue and pin can be walked to
- `node tools/bot.mjs <seed> <ally>` plays the whole story with key presses
- `node tools/abuse.mjs 0/1` plays out of order, half way and twice, to catch dead ends the bot never meets
- `npm run shots` renders the review sheet into `shots/`

## Conventions
- The simulation runs at a fixed 120 Hz (`Game.sim`), drawing interpolates. Code that runs once per frame reads `Input.tapped`, code in the sim reads `Input.hit`.
- Every feel and camera constant is in `src/game/tuning.ts`. The backquote key opens a live tuning panel.
- All setting words live in `src/data/lexicon.ts`; people in `cast.ts`; places and pages in `landmarks.ts`; every line of dialogue in `story.ts`.
- Heads are built in `src/models/head.ts` (face builds, profile rows), hair, hoods and beards in `src/models/hair.ts`, bodies and painted faces in `people.ts`. Judge changes from all sides: front, 25, 50, 90, 140, 180 degrees, above and below. A mesh that renders near-black has its triangles wound the wrong way.
- Characters write alpha 0 so the ink-line pass skips them; they have their own outline hull.
- Names, characters, creatures, places, nations, story and music are original. Keep it that way.
