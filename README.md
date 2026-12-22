# The Unfinished Atlas

A 3D open-world exploration game you play in a browser. You are the last surveyor of Meridian House, finishing the last blank page in the world after a long war. You look at a landmark from two places, cross the lines to fix it, hear both sides, and then decide what goes on the page. Each choice changes the place itself.

Eight pages, 24 landmarks, four companions with their own way of moving, a creature to ride, and an ending.

It takes the mood of hand-drawn adventure cartoons about elemental arts: painted landscapes, inked people, animals that are two animals. The setting is original. The characters, creatures, nations, places, story and music are all its own, and nothing is taken from an existing show or game. Every setting word is in `src/data/lexicon.ts` if you want to rename the world.

## Play it on a Mac

**One file.** Run `npm run build`, then double click `dist/The Unfinished Atlas.html`. It needs no server and no internet. Chrome or Safari both should work; Chrome is what it was tested in.

**From source.** Node 22 or later:

```
npm install
npm run dev      # http://127.0.0.1:5199
```

Progress saves in the browser by itself. A save made in the single file does not carry over to the dev server, or the other way round.

## Controls

| | |
|---|---|
| Look | Mouse or trackpad (click the game once to capture it), or arrow keys |
| Move, run | W A S D, Shift |
| Jump, glide | Space, then Space again in the air |
| Climb | Run into a wall. X lets go |
| Spyglass | F to raise it, E or click to mark a line |
| Talk, use | E |
| Companion's travel move | Q or right click |
| Strike | R or click |
| Ask your companion | C |
| Whistle for Button, climb on or off | G |
| Dodge, let go, dive | X |
| Lantern | T |
| Map, journal | M or Tab, J |
| Pause | Esc or P |
| Tuning sliders, for testing | \` (the key above Tab) |

Keys can be changed in Settings. A game controller works too.

## Checks

| Command | What it proves |
|---|---|
| `npm test` | Movement is deterministic, and the story data holds together |
| `node tools/reach.mjs 0/1` | Lists every person, clue and pin that can be walked to |
| `node tools/bot.mjs 5 wick` | Plays the whole story to the end with key presses |
| `node tools/abuse.mjs 0/1` | Plays out of order, half way and twice, looking for dead ends |
| `npm run shots` | Renders the review pictures into `shots/` |

What no tool here can check is how it feels to play. `docs/playtest.md` has the questions.
