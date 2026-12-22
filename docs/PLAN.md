# Plan

Milestones and the check each had to pass.

| Milestone | Holds | Passed when |
|---|---|---|
| M0 Look | Cel shading, ink lines, painted sky, 120 Hz sim | A still from any region reads as a painted cartoon frame |
| M1 Feel | Walk, sprint, climb, swim, glide, ride | Player sim is deterministic in `npm test`; every constant is in `tuning.ts` |
| M2 World | Eight regions, eight pages, tunnel | `node tools/reach.mjs 0/1` finds a way to every person, clue and pin |
| M3 Story | Dialogue, page decisions, companions, flashbacks, ending | `node tools/bot.mjs` reaches THE END on each decision policy with no forced moves |
| M4 People and wildlife | Drawn faces, hair, clothes, ten animals | `npm run shots`, looked at one by one |
| M5 Finish | Menus, settings, saves, single file | `npm run build`, then the built file plays from a double click |

Not checked by any tool: how it feels in the hand, how the pacing lands, and frame rate on a real Mac. Those are the questions in `playtest.md`.
