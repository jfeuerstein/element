# How the picture is built

What we aim for: a hand-drawn fighting game seen from inside. People are drawings with strong colour; the world behind them is a quiet painting. The rules below came from measuring published frames of such a game (tone, colour strength, line width, share of the frame) and then measuring ours the same way. Nothing of theirs is in the game: no design, colour set, pose, image or tracing.

## The three layers
1. **The stage.** Each district keeps to one quiet hue (`KEYS` in `src/render/keys.ts`, last value). Colour strength behind people stays well below theirs. Tone runs from 0.22 to 0.90 with the middle near 0.45. Distance lifts everything towards the sky in steps. Drawn seams (paving, roof ribs, lattice, rock cracks) are put back over the brushwork in pen.
2. **The people.** The only strong colours and the only true blacks. An outline one to two pixels wide at any distance, one hard shade whose edge runs into the folds in points (upright on skirts and capes, on the slant elsewhere), very few folds. A figure is lit as a drawing is, from above and one side of the page whatever the sun does (`CEL` in `src/render/ink.ts`), so each form carries one large shape of shade, and the far arm and leg fall into it whole. An edge light only from low sun, lamps or at night. Hair is one near-black mass with one clean grey sheen on top, toothed at its lower edge, and pointed locks that break the outline.
3. **The effects.** The brightest thing on screen, for a few drawings only.
   - Fire: a round head with a pale yellow heart (white only in the very middle of a big ball), a thick ribbon behind it, long smooth licks that peel off backward. No drawn rim: yellow melts through orange into the air. The orange round it is laid over the scene, never added, or pale walls bleach to cream. When it breaks up the pieces hang together in bunches of three or four lobes.
   - Water: one fat, twisting, see-through body in two blues with a dark current through it. Foam is a few thick crescents that hug the crest, widest in the middle, with torn ends trailing back to the hand. The tail thins to nothing at the palm.
   - Wind: a blade you can see through, brightest at the edge that leads, with two or three finer lines nested behind it and leaves and grit carried along. No fog.
   - On a hit they open behind the person struck (fire and water: `breaks` in `src/models/breath.ts`; air: `blow` in `src/game/airs.ts`), so they are read against it. Nothing covers a face. They are off their feet, folded round the blow, in their own colours after two white frames.
   - Thrown fire and water light people and the floor (`uGlow` in `src/render/ink.ts`, colours in `GLOWS` in `effects.ts`): a warm or cool edge on the side that faces it, fading across the form. It adds to the cloth's own colour and never replaces it; skin takes the least, blue least of all.
   - What stands behind a struck person is drawn in its own layer (`behind` in `src/models/flip.ts`), pulled in front of walls and always under people. The sea is see-through and would be painted over it as a pale band, so while a burst stands the sea is painted first (`under` in `src/render/water.ts`).
   - Dust: solid little clouds, cream on top, a darker side, a thin brown edge, torn to rags as they go. A heel throws tongues out behind it (`kick()`), a jump, a landing or a pillar sends a ring outward (`ring()`), something that lands makes a heap (`puff()`). Never a heap under somebody's own feet: it hides them from every side.
   - Air: one broad blade with a thinner one beside it and a few slivers, all of them modelled.
   - Stone, wind, dust and the flash of a blow are shapes made by the scripts in `tools/blender/fx`, played in `src/game/airs.ts` and coloured in `src/models/air.ts` and `stone.ts`.
   - Stone: chipped slabs with a stepped outline that lean towards the foe, broad side to the camera, each larger than the last: a lit top, a middle face and a dark end, split hard, with an outline of their own (`src/models/stone.ts`), rubble flying ahead of the blow. A slab seen edge-on is a spike, so keep the broad side turned out. Nothing comes up under the striker's own feet.
   - A hit: a star with a body, shards in the colour of the element, and the world stops for `TU.hitStop`.

## Faces and hair
- The face is drawn, not modelled: `src/models/face.ts` paints brows, eyes, nose and mouth in a shader on a plain skull, so a line is as sharp close up as far away. One row of `EX` is one expression. The two brows, eyes and mouth corners never do quite the same thing.
- Told apart at a glance, even the quiet ones: weary drops the lids to under half and tips the head forward; a question lifts one brow well clear of the other and rolls the head; thinking looks away.
- Open mouths are box shaped with a flat upper edge, teeth as one strip, a tongue as one shape. Bared teeth are tall, with a line between the rows and a few between the teeth. No two people gasp alike (`drawFace`). Behind a beard the mouth has a width limit (`wide`).
- Grown men have narrow eyes, pressed brows and square jaws; children large round eyes set low. A nose is one line for the bridge and one solid shade under it. A short stroke of shade sits under the lower lip.
- Skulls are shallower than life (`shallow()` in `head.ts`). From 90 degrees the eye is a wedge drawn longer than it would be seen, back towards the ear, and the ear sits behind the middle with a dark line inside its rim. The side of the head is one clean plane.
- Wide locks of hair carry two or three tapered pen strokes along them (`EDGE` in `ink.ts`), narrow ones none. The front of the ear runs into the cheek without a line. They fade with distance and are never cut off by a limit, which chops them into dots.
- Every grown person has their own face: `own` in `cast.ts` sets width, length, nose, eyes, cheek, jaw, neck and mouth on top of one of five skulls, and brow weight and eye colour differ too. If two people look related, change the skull before the hair.
- Hair is a cap with a few big overlapping clumps on it (`CUTS` for whole styles, `FORE` for forelocks, both in `hair.ts`). A clump has a root, a tip, a lift and a width. Spikes added to a smooth cap read as a helmet; clumps that start inside the mass and leave it do not.
- A neck is pinched under the jaw and runs out into the shoulders, with a cord each side and, on men, one stroke at the throat (`neckF` in `head.ts`).
- Seen from the side a mouth gets shorter and stays on the front of the face (`cQ` in `skin.ts`), and a grown man's lower cheek is one plane of shade (`ink.ts`).
- A shout drops the jaw. In a high collar, or behind a big beard, part of that is done by tipping the head back, so the chin never goes into the coat.
- Each half of a moustache rides on its corner of the mouth (`mL`, `mR`), a little further than the lip goes.
- The light on hair is one leaf shape and a short one beside it (`ink.ts`), and about a third of heads have none. One swept lock hangs at each temple. Every lock thins to a point from the side as well as from in front.
- Every lock carries its own hard wedge of shade and its own dash of shine (`Mesh.lk`: which lock, how far along, how far across). Grey at the temples is a cut shape, never a gradient.
- Hair has volume over the crown (`rise` in `hair.ts`) with a dip at the parting. Tied hair is six or seven big lifted masses over a thin cap, with loose ends; under a hood the masses lie flat. Black hair is lifted so it still has a light and a dark side; white hair parts in grey.
- The heads of all named people are modelled in Blender (`tools/blender/cast`); the lines above about clumps and rows still hold for the crowd. A design starts as a silhouette: three to seven big masses, then a few locks that break the edge, no two alike. A row of equal ends reads as teeth, equal spikes as a hedgehog, two equal tufts as ears or horns.
- A hairline needs a temple, a sideburn and a nape. On younger faces some hair crosses it unevenly, or the head wears a cap.
- A profile goes down in steps: brow out, root of the nose in, lips, a dip, chin out. Under the cheekbone a woman's face comes in, and her features are a size larger than a man's.
- Nobody's shut mouth is a straight stroke: `mc`, `ms` and `mp` in `own` set how the corners and the middle rest.
- Skin well inside a beard is left out, or it shows wherever the cheek bulges between two locks. A moustache ends on the face: a tip drawn out in front of it turns into a stick when the mouth opens.
- What hangs from a plait swings as far as the plait does. Stills never show this; look at a run.
- An ear keeps its own light. A shade edge that runs level across it looks like dirt.
- Speakers are staged for the camera: turned a little, off centre, with the background painted flat (`uSoft` in `post.ts`): each spot takes the calmest patch round it, so shapes keep an edge and lose their texture; pen lines come back near by and the colours are pulled together. Whatever stands between the camera and the speaker goes soft too; people never do.

## Bodies
- Six builds (`BODY` in `people.ts`), each with its own shoulder, waist, arm and hand size. Every named person has a standing drawing of their own (`STANCE` in `src/models/stance.ts`) and a use for their hands (`stand`, drawn in `armsOf`), and an attitude (`air`). The weight is on one leg, the hip over it rides up, the shoulders tip back the other way, and nobody has anybody else's pose. Faces in the crowd borrow a line, turned over for every second one.
- Judge a standing pose from behind first: that is where it goes flat. What still reads there is the hip pushed out, one foot in front of the other and one elbow away from the coat.
- Whoever speaks leans from the feet, not from the belt: `FEEL` in `stance.ts` moves weight, hips, chest and shoulders for each mood, and with every line the weight goes somewhere else.
- Whoever works holds the thing they work with (`src/models/work.ts`): both hands on the handle, the foot of the tool on the ground, the eyes on it.
- Shins are long, waists are a little narrower than ribs and hips (seven tenths of the hips in cloth, never less, or the figure is an hourglass), and a cloth belt lies in the cloth a little instead of on it. Forearm wraps are fuller than the wrist.
- Hands are drawn (fold set 8): fingers lie in groups with one line between them. A fist folds flat, thumb across, and the hollow in it is filled by a small pad that is only there when the hand is shut (`pL`, `pR`).
- Boots have a low forefoot, a heel and a crease (fold set 7). Each shoe's own sole is measured (`dim.sole`) and the hips are set down by it, so nobody hovers.
- The shaft of a boot goes with the shin and only the foot with the ankle, so a leg is one line down to the heel in a wide stance.
- A planted foot lies flat. `flat()` in `people.ts` levels both soles, brings the hips down to the lower one and solves each leg to the floor; the dark touch under the sole goes with it. A staff passes through the hollow of the fist and the wrist turns to suit.

## Clothes
- A long skirt goes out over the hip and then falls (`hipOut` in `clothes.ts`): straight from the belt it is a cone. Under armour plates it lies in. A sash has its own dark backing, so its line is there over any cloth.
- A folded elbow has a corner. The skin alone bends like a hose; the first block of `DRAPE` pushes the tip out behind and draws the sides in as the arm bends.
- Garments are cut from panels in `src/models/clothes.ts`: vest, tabard, jacket, robe, tunic. Layers must differ in length, and every person has a dark, a mid and one bright trim.
- Nobody's trim is everybody's trim: `edge` in `cast.ts` says where a coat is bound (all, neck, hem, none), `fore` what is on the forearm (wrap, bracer, cuff, glove, bangle, bare), `foot` what is on the foot (boot, sandal, slipper, fur). Bright binding on every edge of every coat made one uniform out of thirty people.
- Bound edges hang straight. A rippled edge seen side on breaks into slivers.
- A cut panel only ever slides sideways off a raised thigh (the ±0.2 in the fold number, read by `DRAPE` in `skin.ts`). From the side its outline does not change, so the leg comes out from under a whole hem. Pushing cloth off the leg in any other direction tears it.
- Cloth on a raised thigh is unrolled from where each point sits on the body (front, side or back), not from one seam (`DRAPE`), or it tears into teeth there. A cape is only ever pushed further back by a leg. Plates move with the coat below them and slide as far as it does; the coat under them keeps closer to the leg. A shoulder cape is lifted off the upper arm.
- Coats are split up the back, and each tail goes with its own leg and ends in a point. A back in one piece turns into a tub in a wide stance. Where two edges meet in front, leave a gap.
- A fold is a thin line with one hard wedge of shade on one side of it (`wd()` in `skin.ts`), and no two people crease alike. A line with shade on both sides looks like a seam. On a skirt the wedges are long and straight-edged and rise from the hem (`wk()`).
- The corners of a coat front are cut square for the last inch. A sharp point seen edge-on is a row of splinters.
- On bare arms a bent elbow gets three short lines (set 9 in `folds()`), and the lines between the fingers run up between the knuckles as the hand closes.
- The last pass (`even` in `post.ts`) smooths stairs along edges after everything is drawn. Lines can be thin and dark because of it; nothing may be drawn on the screen behind its back.
- A hem falls in three or four broad waves and shallow pleats. Tight pleats seen side on break the corner of the coat into teeth.
- The outline of a lining is set well back behind the cloth where it is seen at a glance (`hullMat`), or it paints a ragged dark band down the edge of the coat.
- Shoulders are square and sit high; a cap sleeve lies over the edge of the chest. The forearm is fullest just under the elbow, and a bent elbow has a corner.
- A coat that is run in streams: the hem trails behind the belt and a wave goes round it with the stride (`DRAPE`). Cloth, ink rows and trim must be moved by the same rule, or the ink row is stretched into a black band.
- A foot that carries weight belongs to the ground, not to the body. Walks and runs (`src/models/gait.ts`) hold it where it came down until it leaves, rolling from heel to toe; the body is drawn fourteen times a second, the planted foot in every frame, and a new drawing is made whenever a foot lands. Somebody who stops or turns steps into place, one foot at a time. Measured: under 3 cm a step, mostly under 3 mm.
- Running reads from in front by what crosses: the shoulders turn against the hips, each fist comes across the breastbone, the knee drives to the height of the belt, the other heel is up behind.
- Hips are lowest just after a foot lands and highest between steps. Jump, roll, climb, glide, swim and ride are drawings too (`src/models/travel.ts`). Hands that hold something real (a bar, reins, a ledge) are given its place (`to`), not a reach. Swimming is a crawl: one arm over, one arm under, feet fluttering.
- A bent elbow has a point: the outer lines of both halves run on until they meet (the mitre in `DRAPE`), and each half keeps its own light up to the corner (`SHOULDER`). The rings lie close together there, or the corner rests on one of them and is cut flat. The top of the arm is shaded as part of the chest (`SHOULDER` in `skin.ts`).
- A panel slides over the front of a thigh that is opened to the side and gathers there; it never sits on top of the leg, where it is seen edge-on as a spike. The hem line follows the folds above it.
- A coat worn under a cape does not stream at the back, or it comes out through the cape. The cape keeps clear of the leg by the depth of the skirt under it.
- The forearm runs on into the palm as one tube (`people.ts`); a hand set on the end of a sleeve looks screwed in.
- A cape is kept outside the hips and the belt (`DRAPE`), however the body turns inside it.
- Trousers are fullest at the thigh, close in a little at the knee and hang over the binding below it. A balloon under the knee makes a leg look like a stocking. Under a long skirt they are narrower. Boots have a sole, a strap at the ankle and one over the instep.
- Skirts carry a few broad folds (eight to twenty-two round the whole body, `folds()` in `skin.ts`). More of them read as corrugated card.
- What hangs from the belt over a skirt is placed from the skirt itself (`hung` in `clothes.ts`), has its weights, and streams by its length, or it sinks in as soon as somebody moves. The ends of a sash sit on an outer layer of their own (`aFold.x` over 80) and need a flat last ring: a cap does not go through `DRAPE`. They hang from the hips alone; a raised thigh only pushes them forward. Given to the legs, they were pulled into a yellow blob in every wide stance.
- A sleeve seen end on is a bound edge round a dark hole. A light lining looks like a hoop on the arm.

- Inside a figure there is a second pen (`uPen` in `post.ts`): one line wherever an arm, a hand, a shoulder piece or a collar crosses what lies behind it, on the far side of the edge only. It reads the figure's own alpha (body 0, hair .006, face .010, outline .016, effects .018), so it never inks an effect and never doubles the outline. A seam drawn in the ink colour (`LINE`) counts as outline for the same reason. It fades out between eight and eleven metres.
- In a close-up the outline is almost twice as heavy (`lineClose` in `tuning.ts`). Seams, wrappings and quilting stay thin: three weights of line, never one.
- A chest is planes, not a balloon: one straight shade edge with a corner at the breastbone (`ink.ts`), and one or two straight pulls from the armpit. Body and face take their shade from the same side, the head's.
- Partings and grooves in hair are tapered pen strokes. The hair gains its thickness over a smoothed hairline: a sideburn that begins at full depth shows its outline as a black bar.
- Shut lips on a turned head slide to the near side and shorten on the far half, as open ones do.
- Lit cloth is not quite flat: a soft swell of light where it faces the key (`ink.ts`). Out of the sun people keep two tones; the dark one goes lower.
- Free edges never end on the silhouette. Where two pieces of a coat meet at the hip they overlap by a hand's breadth, or a stride opens a hole and a hairline floats beside the leg.
- A short cape hangs from the points of the shoulders: its folds run from there down and in (`FOLD.mantle`). A plate is thick: close its lower edge, or one sees teeth between its two sides.
- Hanging cloth is weighed a little nearer the eye (`vertEnd` in `skin.ts`), so a thigh just under it never shows through.

## Animals
- Every kind is modelled in Blender (`tools/blender/beasts`) and has to be known by its outline alone from every side: horns and ringed tail, fish tail on a hare, a bell on two feet. One animal takes over most of the outline, the other shows in one or two big parts.
- Three or four flat colours and one strong one. Marks are few, large and cut as clean shapes; spots under about two hand widths vanish at the distance the player sees them.
- Fur and feathers are a few big locks where the outline can show them (throat, nape, brow, flank). Thin ones under the belly or behind the elbow read as thorns.
- Eyes stand out of the skull a little, with a dark lid line, so they are seen from the side as well as from the front. An animal shows no white: the iris fills the eye, the lid is a thin line. White round the iris and a heavy lid make a cartoon of it at once.
- Long hair is one coat with a few long, uneven locks at its edge. Many short rows look like a pine cone. Moss, too, hangs in clumps of uneven width: long and short strands in turn look like teeth.
- A foot that stands does not slide: it is held to a point in the world and laid there on every picture, even though the body is only drawn 12 to 16 times a second (`beastmove.ts`). Weight is in the back coming down on each step, and in the tail and ears that follow late. In a turn an animal takes more and shorter steps, and what is heavy turns slowly (`TURN` in `actors.ts`).
- Light inside a thing (the crab's thin shell) is a colour that shines by night, `lit` in `kit.py`, with one weak lamp that goes along on the ground. No windows, no lines of light.
- Animals of a kind keep their distance from each other (`ROOM` in `actors.ts`): two big ones in one place look like one broken one.

## Houses, props and trees
- The player walks round everything, so a thing is done when its back, its underside and its top are done. The back of a house has shutters propped on sticks, a rail of tools, a ladder; the back of a stall is its shelves.
- Every timber and stone has its edges taken off and is a little out of true (`box` in `tools/blender/props/kit.py`). The bevel is what catches the pen: a sharp corner gets one hard line, a taken-off one gets a line and a lit edge.
- Nooks, undersides and the foot of a thing are painted darker, and this is stored in the part itself. It is what makes boards lie on each other.
- A roof is as thick as a hand at the eave, boarded below, with rafters whose ends show. A row of round tile ends with nothing behind them looks like loose coins.
- Things hang from something: a lantern has its cord up to the rafters, a tool its peg.
- A tree is a twisted trunk that opens into four or five limbs, and one flat-bottomed mass of leaves on the tip of each, with air between. The far tree has the same masses in the same places, so nothing changes shape as you come near.
- A big thing made from smooth tubes (bones, an arch of rock, the harp) needs joints, ledges and bindings, or it looks like bent pipe.
- Small things give way to plain ones 62 m off (`FAR` in `src/models/parts.ts`). A part that is new and small belongs in that table.
- `tools/props/look.mjs` photographs one thing from any side on an empty stage. Judge a prop there first, then in its place.

## Animals
- Every kind is modelled in Blender (`tools/blender/beasts`) and has to be known by its outline alone from every side: horns and ringed tail, fish tail on a hare, a bell on two feet. One animal takes over most of the outline, the other shows in one or two big parts.
- Three or four flat colours and one strong one. Marks are few, large and cut as clean shapes; spots under about two hand widths vanish at the distance the player sees them.
- Fur and feathers are a few big locks where the outline can show them (throat, nape, brow, flank). Thin ones under the belly or behind the elbow read as thorns.
- Eyes stand out of the skull a little, with a dark lid line, so they are seen from the side as well as from the front.
- A foot that stands does not slide: the leg is folded to reach it (`beastmove.ts`). Weight is in the back coming down on each step, and in the tail and ears that follow late.

## Fighting
- Every fighting pose is a drawing set out in the round in `src/models/moves.ts`: where the hips are over the ground, which way hips, chest and head are turned, where each hand is from its shoulder, where each foot stands. `solve` finds the joints for each body, so a tall person and a heavy one hold the same line, and a planted sole is exactly on the floor. Change a pose there, never joint by joint. A heavy body stays higher and stands wider in the same drawing (`solve` sees to it): sunk as deep as a slim one it is a heap of coat.
- Each art moves in its own way. Stone: square, low, both feet flat, driving up from the ground with both palms. Fire: a long thrust, hip turned, back heel up. Water: round and sat back, one arm leading the other. Wind: tall and light, open hands, one foot off the ground, a kick from a turn. A staff runs through the hollow of both fists; in one hand it is held away from the body.
- A pose is judged by its silhouette from eight sides and from above, filled in black: head, both hands, both feet and the lean must read from at least six. What makes it hold from in front and behind: feet apart across as well as along, hips and chest turned by different amounts, elbows off the ribs, hands at two heights. Seen along the line of the feet a stance is a post, so one arm goes out across that line.
- All drawings of one art open the chest to the same side, so the feet never change places between the guard and the blow. The drawing is turned over (`cam`) when the picture is taken from the other side; the figure itself is not turned towards the picture any more (`boutTurn`), because that spoilt it from every other side.
- Between two drawings the hands travel on arcs round their shoulders: mix drawings (`between`), never joint angles.
- Struck: the first drawing goes round the blow (stone folds, fire throws open, water takes the legs away, wind spins), the second flies, then a knee and a hand on the floor, sliding, and up into the guard (`reelOf`, `riseOf`). The last blow of a bout puts someone flat on the back, then up on one arm (`floor`).
- The ring is a built place (`src/models/places.ts`): a surveyors' signal mound: a tripod of spars with a great brass ring hung in it, a palisade of planks and old boat sides, a beacon in an iron basket with two slatted arms, a relief map cut into the wall and left unfinished, a floor drawn on like a map sheet (a square frame with a scale, a measuring point in the middle, the delta's coast in pale stone), a gallery, banners with a rubbed-off mark, one fallen bay. The people watching each have their own attitude, and none sits where a fighter stands.
- One tongue of a water burst leads, up and onward, and the rest follow. A fire is lit at the fist: a small round flame, hot in the middle.
- The crowd at a bout is lighter than the wall it sits against and keeps its outline.
- The bout is watched from the side: both people whole, feet on the floor, close to half the frame high when they stand, survey stakes with a flagged cord out of focus in the lower corners, and a palisade, the tripod and tree crowns up to the top edge. While it lasts everything behind them drops to one key, rose where the light falls and slate violet in the shade (`uFore` in `src/render/post.ts`), the seated crowd included, and one pool of light lies on the floor while walls and trees fall away from it; the sky stays bright in the gaps. The stage is graded in four planes by distance from the ring (`uRing`): what stands near is one dark violet mass, the trees behind it one pale blue one, the sky is left alone, and the floor is split by the edge of the light. Effects, dust, stones thrown up inside the ring and people are left out of it. The floor is laid in narrow courses round a carved stone, brushed along the course like planks, with lime lying along the joints in a few long slivers that taper out. Evenly scattered patches read as camouflage. Plaster has come away from brick on the walls. Each layer behind the last is paler: nothing back there is ever black. Light falls in slants. A dry, pale brush runs along every edge that sticks out. `boutRoom`, `boutLow`, `boutFov` and `boutGap` in `tuning.ts` set it.

- A thrown element starts where the hand or foot is when it is let go (`HAND` in `effects.ts`, measured from the poses) and is drawn along the line back to that point until it lands. Change a strike pose and that table has to be measured again.
- Fire is mostly full yellow: about a fifth pale heart, three fifths yellow, one fifth orange, and a wide soft orange glow round it (`FIRE` in `looks.ts`). Pale nearly to the edge with a thin even rim read as cream in an outline. Its tail is streaked gold and orange along its length. In flight it comes on in round lobes; where it lands it is one mass, three swellings grown together with a soft crease where they overlap and a few torn licks. Water comes to a point with claws of foam ahead of it; what trails behind a blow that has landed is thinner, so the person struck can be read.
- Thrown fire and water are sculpted, not painted on cards: every drawing of the flame or the wave is a small mesh made in Blender (`tools/blender/fx`, run its `build.sh`), changed fourteen times a second (`flip.ts`). A card turned to the camera is a stub from behind and a patch from above; a sculpted drawing holds from every side. What they look like is in `src/models/looks.ts`.
   - Their tones are flat and come from two things only: how squarely the surface faces the eye, and how thick the body is there (baked). Light from the sun is not used; fire has no shadow side.
   - Sculpt few broad shapes. Nineteen thin tongues were a cactus, one round mass was a balloon; about sixteen broad curling flames of three sizes, all leaning the same way round, are a burst.
   - Pieces left over at the end are what the big shapes shrink to, not new round lumps: a foot, a long curled end, no two alike.
   - A wave needs a thick body, an uneven crest that runs ahead on one side, and foam only where it breaks. Foam all along both edges is a ribbon.
   - The tail of a throw is stretched back to the hand that threw it (`TRAIL`). It is thinner than the head and drawn a little further off than it is, so a kicked leg stays in front of it.
   - The burst is always under people. Only the loop of water round the hips is at its true depth, and it stays below the ribs.
- Inside a burst of fire run three long strokes of the brush, orange, each the way it flies (`FIRE` in `looks.ts`), and where lobes meet the seam is orange, never olive. On the side of the hand it is torn into tongues of different length with air between them; a few plain points there read as a star.
- A burst of fire ends by being eaten away from inside (`tools/blender/fx/fire.py`): rags with thin curled ends, bright in the middle, burnt orange along each torn edge. Its glow must be cut by the same tear, or an empty outline is left hanging.
- Ground is laid in level dabs that follow the slope, two close values and never round spots. A terrace is a lit lip over a pen line that breaks off here and there (`groundColor` in `ink.ts`).
- A burst of wind has no body, only turning: crescents of clear air wound round the place that was struck, each with one bright drawn edge and a few hairs behind it, opening as they spin off (`hit` in `tools/blender/fx/wind.py`, `WIND_LOOK` in `air.ts`). That edge is a brush line: it swells, thins to a hair and lifts off in places. One width all along is a glass tube. Three turns round a person, no more. It never shares its outline with water.
- The glow round a flame is faint, a deep orange and never brighter than what is behind it (`FIRE_HALO` in `looks.ts`). A strong pale one has an outer edge of its own, and the fire looks like a sticker with a border.
- A burst of water is one breaking wave (`burst` in `tools/blender/fx/water.py`): three flat blues, foam only on the crest and on the tips of four fingers that all curl one way, round drops flying off. The old fan of strokes (`crown`) stays for things that fall into water.
- An effect is judged from eight sides (side, far side, front, back, both quarters, above, low). A card that turns to face the camera passes from one side only; a modelled shape passes from all.
- The light on stone and dust belongs to the page, not to the sun: from above and from one side of the picture, so every camera sees a light top, a middle side and a dark side. Three flat tones, no fourth.
- Stone heaves up in steps toward whoever is struck, low in the middle and tall only on the side away from the camera, so chest and face stay open. It comes up where they stand (`foe` in `effects.ts`), not at a fixed distance. Grey, with a weak brush along its layers: brown with a strong brush was wood.
- Loose stones come in three sizes. The big ones stay low.
- Wind that wraps a body is wound round it, so a part of it always faces the eye. The kick's own blade comes round on the side away from the camera (mirrored in `blow()`), or it crosses the kicker's chest.
- Wind has a thin cool line round it (`rim` in `WIND_LOOK`), or it is lost on pale ground.
- Seen from behind, the dust of a strike parts into two small tongues beside the boots (`rear` in `strike`). A heap behind the heel would stand between the eye and the feet.
- The flash of a blow is three drawings of a star with a body and one long lance along the blow, white with a rim in the element's colour. It stands a hand's breadth toward the eye, or the body swallows half of it.
- What is held in the hand is part of the figure: `MATS.held` and an outline of its own, so firelight does not turn a staff into a yellow bar.
- Wind in a bout is one or two broad blades you can see the ring through: a bright solid edge where it leads, one cool tone behind it, nested lines, a clean point at each end. No thin sine lines.
- Effects mark their own pixels (`mark()` in `effects.ts`): the colour is drawn first, then a second pass writes the alpha that tells `post.ts` this is an effect. A half-clear effect left unmarked is read as leaves or water and comes out cream with hairlines.
- A burst comes round the person it lands on: most of it opens behind them, one lobe passes in front of the hip and hangs together with the rest, and none of it crosses the face. Small separate splashes in front looked like stickers.
- Stone comes up in three shapes (a column snapped off square, a slab chipped in steps, a wedge), with a cut edge that runs from a hair to a hand wide. The tallest meets the ribs and stands a little behind the person, so no foot comes through it.
- The strokes inside a gust are uneven: one broad, one hair-thin that gives out early, one that starts late. Evenly spaced lines look ruled.
- Where timber meets leaves the marks in the alpha mix. Such pixels count as background unless a figure touches them (`edge` in `post.ts`), or a brown thread is left along every post.
- A foot points no further than an ankle can (0.8 rad); past that the ankle stands out of the shoe like a ball.
- A burst is close to solid whatever is behind it: over a bright sky a clear one shows the fence through its middle. Depth comes from drawn currents inside the body, not from letting the background through.
- Whoever is caught in a blow stands against its light: their colours sink towards its colour and their edges burn (`GLOW` in `ink.ts`; the light is moved to them in `effects.ts` when it lands). Scraps of fire are pointed at both ends and bright to the edge. The burning edge is a line of a few pixels (`gth`), never a wash across the form.
- That edge light is about two pixels wide and only on the side that faces the blast.
- The people watching have soft slate lines, a tone near the wall's, and features pressed harder than anyone else's, because their faces are a few pixels high (`cr` in `post.ts`, `uFlash < 0` in `skin.ts`).
- Unmapped land is paper: near-white, one thin line to an edge, hatching only in deep shade and only close by (`ink.ts`, `post.ts`). Grey washes under many lines made the people hard to find. Lines on both sides of a thin post make a black bar of it.
- However hard a brow comes down, a sliver of skin stays between it and the lid.
- The garrison wears a padded coat with upright channels, one steel plate on the left shoulder and a padded roll on the right.

## How to judge a change
- Put four people in the square at eye height and compare with the goal at the same scale, side by side. Then look at real play, night, indoors and a conversation.
- Judge motion from a row of frames, people from all sides.
- A blow bursts on the body, not in front of it, and the picture freezes on the recoil, never on the stance before it (`hold` in `chapters.ts`).
- If a face or a coat looks busy, take something away first.
