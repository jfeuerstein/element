# How the picture is built

What we aim for: a hand-drawn fighting game seen from inside. People are drawings with strong colour; the world behind them is a quiet painting. The rules below came from measuring published frames of such a game (tone, colour strength, line width, share of the frame) and then measuring ours the same way. Nothing of theirs is in the game: no design, colour set, pose, image or tracing.

## The three layers
1. **The stage.** Each district keeps to one quiet hue (`KEYS` in `src/render/keys.ts`, last value). Colour strength behind people stays well below theirs. Tone runs from 0.22 to 0.90 with the middle near 0.45. Distance lifts everything towards the sky in steps. Drawn seams (paving, roof ribs, lattice, rock cracks) are put back over the brushwork in pen.
2. **The people.** The only strong colours and the only true blacks. An outline one to two pixels wide at any distance, one hard shade, very few folds. An edge light only from low sun, lamps or at night. Hair is one near-black mass with one slightly lighter band.
3. **The effects.** The brightest thing on screen, for a few drawings only.
   - Fire: white-yellow heart, orange body, red-orange rim; bursts into lobes.
   - Water: deep blue body with long current strokes; the front breaks into fingers; white only on the edge.
   - Air: many thin tapering streaks and a few crescents, never a solid shape.
   - Stone: a light face and a dark face split hard, tapered cracks, rubble flying ahead of the blow.
   - A hit: a crossed flare, a thin ring, shards in the colour of the element, and the world stops for `TU.hitStop`.

## Clothes
- Garments are cut from panels in `src/models/clothes.ts`: vest, tabard, jacket, robe, tunic. Layers must differ in length, and every person has a dark, a mid and one bright trim.
- Bound edges hang straight. A rippled edge seen side on breaks into slivers.
- A panel goes round a raised thigh by one side only (the ±0.2 in the fold number, read by `DRAPE` in `skin.ts`). A panel split by the thigh shows as a bright patch.
- Trousers are full to the knee and gathered; under a long skirt they are cut narrower.

## Fighting
- One guard per element (`GUARD` in `people.ts`), one recoil (`REEL`), a wind-up and a full reach held.
- The bout is watched from the side: both people whole, feet on the floor, about two fifths of the frame high, dark blades out of focus in the lower corners. `boutRoom`, `boutLow`, `boutFov` and `boutGap` in `tuning.ts` set it.

## How to judge a change
- Put four people in the square at eye height and compare with the goal at the same scale, side by side. Then look at real play, night, indoors and a conversation.
- Judge motion from a row of frames, people from all sides.
- If a face or a coat looks busy, take something away first.
