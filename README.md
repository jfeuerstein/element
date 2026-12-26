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
| What a companion lends you | Q or right click, and Shift |
| Strike | R or click |
| Ask your companion | C, a tap |
| Change who walks with you | C, held |
| Whistle for Button, climb on or off | G |
| Dodge, let go, dive | X |
| Lantern | T |
| Map, journal | M or Tab, J |
| Pause | Esc or P |
| Tuning sliders, for testing | \` (the key above Tab) |

Keys can be changed in Settings. A game controller works too.

| With | Tap C | Q | Shift |
|---|---|---|---|
| Dao Mei | A road of stone to where you look: over a gap, up to a roof | A pillar under your feet | Runs up any hill |
| Tavik | Holds the sea open, and you walk on its bed | Thrown forward on ice | Freezes water under you, slides downhill |
| Hanzei | A fire anywhere: sit at it, or glide over it with your hands off the keys and rise | Two bursts up in the air | A start like a shot, and a fast glide |
| Wick | A kite that finds what there is to find, and puts it on your map | A long hook | Runs for longer |

Each of them has three places where they want to stop. After the third they can do more.

## Checks

| Command | What it proves |
|---|---|
| `npm test` | Movement is deterministic, and the story data holds together |
| `node tools/reach.mjs 0/1` | Lists every person, clue and pin that can be walked to |
| `node tools/bot.mjs 5 wick` | Plays the whole story to the end with key presses |
| `node tools/keys.mjs` | Presses every key once, on foot, in the air and riding, and asks that the game goes on |
| `node tools/abuse.mjs 0/1` | Plays out of order, half way and twice, looking for dead ends |
| `npm run shots` | Renders the review pictures into `shots/` |

What no tool here can check is how it feels to play. `docs/playtest.md` has the questions.
