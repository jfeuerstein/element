# How the picture is built

What we aim for: a hand-drawn fighting game seen from inside. People are drawings with strong colour; the world behind them is a quiet painting. The rules below came from measuring published frames of such a game (tone, colour strength, line width, share of the frame) and then measuring ours the same way. Nothing of theirs is in the game: no design, colour set, pose, image or tracing.

## The three layers
1. **The stage.** Each district keeps to one quiet hue (`KEYS` in `src/render/keys.ts`, last value). Colour strength behind people stays well below theirs. Tone runs from 0.22 to 0.90 with the middle near 0.45. Distance lifts everything towards the sky in steps. Drawn seams (paving, roof ribs, lattice, rock cracks) are put back over the brushwork in pen.
2. **The people.** The only strong colours and the only true blacks. An outline one to two pixels wide at any distance, one hard shade, very few folds. A figure is lit as a drawing is, from above and one side of the page whatever the sun does (`CEL` in `src/render/ink.ts`), so each form carries one large shape of shade, and the far arm and leg fall into it whole. An edge light only from low sun, lamps or at night. Hair is one near-black mass with one clean grey sheen on top, toothed at its lower edge, and pointed locks that break the outline.
3. **The effects.** The brightest thing on screen, for a few drawings only.
   - Fire: a round head with a white-yellow heart, a thick ribbon behind it, long smooth licks that peel off backward, a thin orange rim. It runs from the fist to its nose as one drawing.
   - Water: one fat, twisting, see-through body in two blues with a dark current through it. Foam is torn rags that start on the crest, cross the body and split into fingers trailing back to the hand. The tail thins to nothing at the palm.
   - Wind: a pale body you can see through, wound with long bowed strokes.
   - On a hit all three fan out in two wings behind the person struck (`burst` in `effects.ts`), so they are read against it. Nothing covers a face. They are off their feet, folded round the blow, in their own colours after two white frames.
   - Thrown fire and water light people and the floor (`uGlow` in `src/render/ink.ts`, colours in `GLOWS` in `effects.ts`): a warm or cool edge on the side that faces it, fading across the form. It adds to the cloth's own colour and never replaces it; skin takes the least, blue least of all.
   - The wings behind a struck person are drawn in their own layer (`back` in `effects.ts`), pulled in front of walls and always under people.
   - Dust under a heel: tall see-through tongues that curl over at the top and fade out at the ground.
   - Air: many thin tapering streaks and a few crescents; a pale plume where it lands.
   - Ground: a heel or a landing throws up curling tongues with a drawn edge (`SH.kick`).
   - Stone: a light face and a dark face split hard, tapered cracks, rubble flying ahead of the blow.
   - A hit: a crossed flare, a thin ring, shards in the colour of the element, and the world stops for `TU.hitStop`.

## Clothes
- Garments are cut from panels in `src/models/clothes.ts`: vest, tabard, jacket, robe, tunic. Layers must differ in length, and every person has a dark, a mid and one bright trim.
- Bound edges hang straight. A rippled edge seen side on breaks into slivers.
- A cut panel only ever slides sideways off a raised thigh (the ±0.2 in the fold number, read by `DRAPE` in `skin.ts`). From the side its outline does not change, so the leg comes out from under a whole hem. Pushing cloth off the leg in any other direction tears it.
- Coats are split up the back, and each tail goes with its own leg and ends in a point. A back in one piece turns into a tub in a wide stance. Where two edges meet in front, leave a gap.
- A cape is kept outside the hips and the belt (`DRAPE`), however the body turns inside it.
- Trousers are cut close at the knee and full below it, gathered so they hang over the binding; under a long skirt they are narrower. Boots have a sole, a strap at the ankle and one over the instep.

## Fighting
- One guard per element (`GUARD` in `people.ts`), one warning (`COIL`: the staff goes up behind the head), two recoils (`REEL`: the body folds round the blow; `REEL_B`: the chest is thrown open and the head tucked so the face still shows), a wind-up and a full reach held. The face fights too (`FIGHT`): set teeth, a shout, a wince.
- In a bout the drawing is turned over when it would show a back (`faced` in `people.ts`), and each body turns a third of a radian towards the picture, so chests and faces always show. A blow with no hip turn of its own keeps its legs flat to the picture.
- The ring is a built place (`src/models/places.ts`): a curved gate with a carved disc, an arched shrine with a stone heron, a gallery, banners with a rubbed-off mark, one fallen bay. The people watching each have their own attitude, and none sits where a fighter stands.
- The bout is watched from the side: both people whole, feet on the floor, close to half the frame high when they stand, a few dark blades out of focus in the lower corners, and a wall, a gateway and tree crowns up to the top edge. While it lasts everything behind them drops to one grey-olive key (`uFore` in `src/render/post.ts`), the seated crowd included, and one pool of light lies on the floor while walls and trees fall away from it; the sky stays bright in the gaps. The floor is laid in narrow courses round a carved stone, brushed along the course like planks, with lime lying along the joints in a few long slivers that taper out. Evenly scattered patches read as camouflage. Plaster has come away from brick on the walls. Each layer behind the last is paler: nothing back there is ever black. Light falls in slants. A dry, pale brush runs along every edge that sticks out. `boutRoom`, `boutLow`, `boutFov` and `boutGap` in `tuning.ts` set it.

## How to judge a change
- Put four people in the square at eye height and compare with the goal at the same scale, side by side. Then look at real play, night, indoors and a conversation.
- Judge motion from a row of frames, people from all sides.
- A blow bursts on the body, not in front of it, and the picture freezes on the recoil, never on the stance before it (`hold` in `chapters.ts`).
- If a face or a coat looks busy, take something away first.
