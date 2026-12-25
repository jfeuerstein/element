# Bodies and clothes of the main cast

The hero has steps of its own (`../../hero`). Everyone else with a modelled figure is made here, from one body, one box of garments and a few lines each. The result is one packed file for each person, `src/models/bodies/<id>.ts`, which `src/models/bodies.ts` puts on the joints that person already has. Scarves, rope, hats and gear on the back stay coded.

`?hero=old` in the address shows everybody as the code builds them, to compare.

## Building

With `npm run dev` running and `HERO_BASE` set to the hero's `work/base.blend` (step `s0_base` there):

`bash tools/blender/cast/body/build.sh pao` builds, checks and packs one person in about fifteen seconds. Add `MEASURE=1` the first time and after any change to that person's row in `cast.ts`: it saves joints and widths to `rigs/<id>.json`.

`node tools/blender/cast/body/sheet.mjs out.png body pao dao` draws a sheet on a bare stage without starting the game. Kinds: `stand`, `walk`, `guard`, `blow` (eight sides, above and below; `DISC=fire` picks the art), `body`, `close`, `neck` (the head turned, bent and tilted over its collar), `top`, `sit`, `seats`, `low`, `fight`, `move`, `hands`.

| File | Holds |
| --- | --- |
| `people.py` | who wears what, and the build of each body: the only file to change for a new person |
| `figure.py` | the body, fitted to the joints; it exists in memory only |
| `wear.py` | cloth that lies on the body: coats, stand collars, cuffs, gloves, folds |
| `sewn.py` | armholes, lapels, closings, short skirts, sandals |
| `hang.py` | padded jack, shoulder pieces, belts, sashes, hanging cloth, capes, trousers, shin wraps, boots |
| `valley.py` | Rilla, Sool, Jossa and Fen, and the stiff things people carry on the belt (`swings`, `rides`) |
| `layers.py`, `layers.mjs` | the rule for a layer over a layer, and the check that counts what comes through |
| `town.py`, `town_pack.py` | the six outfits of the crowd, see below |
| `named.py` | Jin, Liang, Una, Somi and Sanna, and the small things they carry (ladle, towel, pegs, bandages, jar, notebook, rubbings, blanket roll, gourd); `tape`, `wrapped`, `leaned`, `drawn_up`, `tucked`, `painted` |
| `kit.py` | measures, palette, small shapes |
| `pack.py` | checks and packs |

## The crowd

`bash tools/blender/cast/body/town.sh o_tunic o_skirt o_smock o_robe o_apron o_child` builds the outfits of the people without a name and packs them into `src/models/bodies/town_m.ts` and `town_f.ts`, one file for each of the two grown figures they are cut on. Without names it only packs again what was built before. What is made inside `with piece(3)` is a loose piece; which are worn together is listed in `src/data/outfits.ts`. Piece 7 of the tunic is the guard's armour. `HIDES` in `town.py` says what a loose piece covers wholly: that cloth is left out while the piece is worn (`-5` in `sets`), so nothing can come through it. `panel()` colours a part of a skirt as a cloth tied over it. `sheet.mjs` and the stage know `h1:o_tunic:2`: that townsperson in the third way to wear the tunic. A child's outfit is cut on a grown figure too and only fitted to a child in the game.

- **One cloth, seen from both sides.** `hang`, `crossed` and `kerchief` in `town.py` make no lining: the colour's name says what the back looks like (`coat~coat:50~`), and the game turns the same triangles over. Use `faced(name)` for any edge one can look into; without it the outline of the far side shows there as a black slit.
- **A belt is as narrow as the coat it holds** (`snug`), and what is under it is drawn in with it (`TUCK` in `town_pack.py`), or it stands off a slender back like a hoop.
- **The collar needs a hole as wide as itself** (`hole=.054`, in front `fore=.071`), its line is evened out and laid on the cloth again, and the waistcoat stands off far enough to clear it (`gap`). The shirt starts under the coat (`lap` in `throat`): at the same height the two cut each other into teeth.
- **An upper skirt is always further out than the lower one**, also over a raised knee: `over` and the third number of `G`.
- **Thin triangles are cut the other way** (`stocky`): a splinter turns over when a shoulder folds and stands there black.

## Worth knowing

- **A band sewn on is a `tape`** (`named.py`). It is laid on the folded and thinned cloth that is really there, and is as high all across as the highest point under it. `band` follows every dent, and round a neck it comes out ragged. Thin the coat first, sew afterwards.
- **A wrapped front is one band** (`wrapped`): up one side, round the edge of the neck, down the other. Two bands meeting at the nape show their ends.
- **A belt is a straight tube, a back is not** (`leaned`): on a flat oval waist its upper half leans in to the coat, or it stands off the back like a shelf.
- **No `ball` with thick bare arms.** It holds the cloth inside the arm, and the skin comes through at the armhole.
- **Two skirts one over the other** take `two=True` in the person's row: the tube round a raised thigh is then as wide as two layers need.
- **After `thin` comes `faced`.** Thinning turns a few triangles over, and the black outline shows through them as spots.
- **A hem that does not run level** is a level `robe` first and then `drawn_up`: every point is moved up its own thread, and its weights and the place it hangs from (second number of a fold) with it. The length (last number) stays one for the whole piece, or the packer refuses it. Set `floor` so that the dark sheet inside lies above the highest part of the hem. A slant is one plane through the whole skirt (`1 - s * (.5 + .5 * cos(a - side))`), never a bump at one place: that looks like a dent. Give it a wide trim and `edge`, so the trim keeps its width where the cloth is drawn up most. Keep the slant small (.05 for Somi): the hips tilt when somebody stands on one leg and add about a hand to it. Judge it standing, not walking.
- **A hard thing beside a long skirt hangs 4 cm clear of it** (`out` in `book`). In the game the cloth falls further out than it stands in Blender, and swallows whatever lies on it.
- **Cloth pulled up through a belt has no lower edge** (`tucked`): it turns back in. With an edge it is a pocket.
- **A black spot is found by asking, not by guessing.** Draw once without the outline: if the spot goes, a triangle there is turned over; if it stays, something dark from the layer below is coming through.
- **The packing itself is shared** with the hero and the heads: `../../figure_pack.py`, see the hero's README.
- **Nobody is packed undressed.** `pack.py` stops when a garment in `need` is missing or skin lies anywhere but on the arms, shins and feet a person's row allows. Nothing before the dressed figure is saved or drawn.
- **Places are given on cloth, not in space.** Heights count from the hip joint, places on a leg from 0 (hip) over 1 (knee) to 2 (ankle), on an arm in metres from the shoulder. The same line then fits a boy and a sergeant.
- **Skirts start under the belt**, and the belt stands out over them. A belt cut to the hips is hidden by its own skirt.
- **One rule for a layer over a layer**, run by `build.py` for shirt under coat and coat under jack: cloth further than 28 mm inside the edge of what lies over it is left out, and the strip that stays takes the weights of the cloth over it and lies 7 mm below. Nothing is to be called; a new pair goes into `PAIRS` in `layers.py`. To see whether it holds: `LAYERS=1 BODY_OUT=/tmp/marked bash build.sh yun`, then `MARKED=/tmp/marked node layers.mjs out.png yun` counts the strip in 28 poses from eight sides. A few pixels at a neck or an armhole are the shirt one is meant to see.
- **Each person has one thing nobody else wears**, told in a line in their own function, and an outline of their own from 25 m. Say both before cutting.
- **A stiff thing on the belt** (slate, tokens) goes through `swings`: fold mark .042, all of it hangs by the one thread its foot lies on, so it leans as the skirt leans and never bends. Lay it on the slope of the cloth first (`slope`). What sticks in the back of a sash goes through `rides` and moves with the belt.
- **Under a skirt the trousers begin where its lining still hides them** (10 cm below the hip joint, `skirt` in `valley.py`): higher up they come through as soon as a leg is raised.
- **What is always covered goes** (`under`): a coat below a jack costs triangles and bites through it in a deep stance.
- **`waist` says how straight a person is**: the waist measured against the chest, .80 to .90 for the slim, 1 and more for the broad. The sculpt below is an hourglass, and a jacket cut on it hangs like a dress.
- **`ball` is how far cloth stands off the shoulder joint** (`shell`). An arm swung back turns the front of the shoulder up, and whatever stood out in front becomes a hump.
- **Lay a binding on the edge that is there** (`neckedge`), not on a circle: beside the edge it leaves a strip of torn-looking cloth inside.
- **The shade on a back is drawn by normals** (`back` in `wear.py`): two shoulder blades and the furrow of the spine. The surface itself stays plain.
- **A collar is cut to the neck it will hold.** `stand` reads the person's modelled head (`src/models/heads/<id>.ts`) and clears its neck on every side, so build the head first. Its lining closes round the neck, as `throat` does under an open one: from above one sees cloth, never the inside of a coat. The neck of a packed head draws in below the jaw: `post` sets the person's own neck there, shaded in one piece, and every open or stand collar needs it.
- **An armhole stands nearly upright.** Cut square to the arm, it runs into the side of the chest.
- **Colours are names from the person's row**: `coat`, `coat:50` (half way to the dark), `coat+30` (towards white). A change of colour in `cast.ts` needs no new build.
- **After any change to `up` or `sy` in `people.ts`** the joints have moved: build with `MEASURE=1`, or the shoulders stand beside the arms.
- **Hanging cloth is marked in the third number of a fold** (`hung=True` in `hang`): .04 sewn at the sides, .06 slit (`slit=True`), .05 one panel in the middle, .045 (`wrap=True`) what never parts: two fronts that lap far over each other, a ring of plates; minus for the back. The first number says how far out it lies: over 64 plates and sash ends, under -20 linings, -82 a lower skirt and -88 its back (no leg moves that out, it stays behind its cloth), 74.5 to 80 an apron over a skirt, -100 `underskirt`. The last two numbers are kept by kind, not by point: one value for each piece.
- Skirts leave the belt along the hip and widen lower down. `hung=True` in `hang()` does that by itself (curve `e4`, half the clearance near the belt), and `hung.ts` keeps the tube round a standing thigh narrow at the hip; nothing else is to be set. If trousers show through just under the belt, call `slim('trousers')` after the skirt.
- `flare` for a hung piece: (.046, .046) for the skirt of a coat, up to (.074, .076) for a full one, (.056, .062) with `round_=.05` down to the ankle. `lay` only sorts neighbours: +.004 for the piece on top, -.003 to -.006 for the one below.
- **A long skirt wants an `underskirt`**, a plain dark sheet across the inside: from below or in a deep lunge one sees cloth and no tube. Shoes under it reach up to where the trousers end (`top`).
- **The coat turns with the belt at the waist** (`coat` in `wear.py` does it); let the shirt end above the lower edge of the belt.
- **Elders, children and traders are in `elders.py`** (one function and one row per person), the garments the others do not wear in `folk.py` (`robe`, `bell`, `snug`, `bindings`, `mantle`, `shawl`, `sling`, `laid`, `netting`, `feathers`, `smears`, `tallies`, `mapcase`). `people.py` takes the rows in on its last line. Before a new one is cut, write down the outline from 25 m, the one thing nobody else wears and the stance; no two may share an outline, and only two elders wear a long robe.
- **What is always covered is left out**: `unseen()` keeps of a shirt under an open coat only the strip in front, the arms that show and a ring at the neck. A shirt that lies complete under a coat comes through it at the shoulder blades as soon as an arm goes forward.
- **Children stay under 45 k triangles** with `thin()`, called last. It is for sculpted cloth, skin and shoes only: pieces made as a grid (skirts, bell sleeves, bands) pack best as they are, and thinned they take more kilobytes than before.
- **A strap goes on with `sling()`**, dropped onto the clothes from outside; the nearest cloth may be the shirt under an open jacket.
- **Say the trade with one large thing, not with five small ones.** A net over the back of the sash, two handprints in clay on an apron, feathers under a bag strap can be read from 10 m. Beads, tools and knots under 3 cm turn into specks there: keep them few and beside the large thing.
- **What is caught in hanging cloth or sewn on it takes the marks of the cloth next to it** (`stick_to`): the net and the handprints go wherever the skirt or apron under them goes. Small hard things on a cord go all of a piece (`rides`).
- **An apron or front panel is less than 1.9 wide** (`a1 - a0` in `hang`). From there on `hang` marks it as sewn at the sides, and together with a layer number over 64 the game takes it for the end of a sash: it moves as its middle does and a raised knee stands through it. `backed` lays the back of such a piece one layer further in.
- **A cloth laid over a gap is drawn tight again** (`evened`): a bib over an open neck, a shawl beside the throat (`even=` in `shawl`) dips into the opening and its edge comes out torn. Do not cut a worn edge with `hidden`, it follows the triangles; let the grid end there.
- **A ray that meets no cloth gives a place in the air.** Whatever is laid on the clothes near the belt has the coat, the belt and the skirt in its surface (`over_all`, `PS`), and starts a few millimetres above the coat's lower edge: a bib that began below it stood out like a tray, a net flew off sideways.
- **`shirtfront` is for a shirt under a closed coat.** It takes the sleeves off as well; where they show, use `unseen`.
- **Who wears sandals needs feet**: `calves` down to the floor, even under wound shins.
- **A belt on a child** follows the coat all round (`even=0`). Evened towards a circle it stands off a narrow back when the child leans forward.
- **A closed robe needs slits** (`slit=`): without them the hem is one ring, and the heel that swings back drags a notch into the side of the other leg. A robe stops above the ankle bone (`dn(1.83)`), so that the shoe shows behind it in a stride. Its front panel is narrow under the belt and wide at the hem, or it folds over the hip when he sits.
- **Trousers take their colour from `pants`**, or the test that everyone is dressed does not find them.
- **When the back of a shirt is left out, leave out its fold strokes too** (`S=()`): they are laid on the shirt, not on the coat, and come through it.
- **Both sides of a shoulder cape are lifted to one height by the arm**, and the lining shows in spots. Its marks tell the lining of an arm 10 mm lower and 7 mm nearer in. The lining of a bell sleeve keeps away from the bent elbow for the same reason.
- **A long robe is one closed ring of cloth** (`robe`), not three pieces, and a band down its front is sewn into it as a colour with its own edges. Cloth that hangs over other cloth swings less in a stride, and what is under it bites through at the knee.
- **An elder's back is built, not posed** (`stoop`): the hump is filled between the shoulder blades, the hollow of the back closed and the shoulders lowered before any cloth is cut, so every garment follows it.
- **Cloth round the neck keeps with the chest** (`still`), whatever the arms do. With both hands behind the head it would be drawn off the nape.
- **A shoulder cape carries the marks of the coded one** (last number -.2 less half the shoulder width), then the arms lift it. The coded one is not drawn on a person with a modelled body.
- **Drop what is never seen** (`hidden`, `linings`): trousers above the knee under a robe, the shirt under a coat, the lining above the underskirt.
- **The hem of `coat` runs round the whole hip**, however wide it is beside the shoulders, so nothing is to be taken off below the belt.
- **A jacket needs about 17 cm below the hip joint to lie on a lap** (`hung.ts` begins to turn it along the thigh 3 cm below the joint and takes 14 over it). Shorter, it stands up round the legs of whoever sits.
- **Hanging cloth lies on this person's own thighs.** `build.py` measures them (`dim.thigh` in the pack: how far cloth stands off near the hip and at the knee, and how far down the knee is) and `hung.ts` reads it as `uThigh`. A pack without it gets the hero's legs. No garment marks itself as `not moved` instead: such a mark (x under -90) means an underskirt, and the back of a short jacket marked so falls in at every kicked-up heel. Two skirts one over the other take the hero's wider thighs (`keep` in `town.py`): the lower one lies 16 mm further in, and the knee has to stay under that too.
- **A hem with teeth is a rule that jumps from thread to thread.** In `hung.ts` whatever moves the hem is weighed by where round the body a thread hangs (`at`), never by its own depth (`p0`): the threads of a fold lie deeper and shallower in turn, and went up and down in turn. Every such weight fades over several centimetres as seen from behind, and no push begins with a corner.
- **An edge that ends in the open gets a turned edge**: `rim=True` on a shoulder piece; at a neck `neckrim` draws the cloth itself into one clean line first and gives it back for `band`, `throat` and `post`. `stayed` keeps all layers at a neck with the chest when an arm goes up.
- **The back of a fluted cloth follows its deepest folds** (`level` in `town.py`). Thinned out for the pack, a back that follows every fold comes through as dark specks.
- **`slim(name, q, crease)`**: crease (.026 under a long skirt) takes the front of the trousers back at the bend of the hip, or it shows beside the belt when somebody sits. `side` (.060) does the same at the outer front of the hip: full trousers come through a short jacket skirt there, right under the belt, where `hung.ts` leaves the cloth alone. Do not take the whole leg in further down: the seat tears into slivers. The creases drawn on the cloth (`marks`) are placed before this; with `side` they go in with it. Without, they hang in the air beside the leg and lie on the skirt as short dark strokes.
- **Bare arms want `shoulders()`** (called first, like `stoop`): it makes the ball of the joint smaller before coat and arm are cut from it, so the shoulder slopes. `ball` in `shell` narrows only the coat, and the arm comes through it.
- **A skirt starts higher behind than in front** (`rise` in `hang` and `jacket_skirt`): a belt lifts off the back when somebody leans, and the trousers showed in the gap. In front the buckle must stay free.
- **Nothing pale lies under a coded hood** (`hoodMesh` in `hair.ts`, Harl): it ends on the shoulders, turns with the head, and cuts a scalloped line into any cloth of another colour there. Cloth crossed on the breast starts beside the neck, under the hood's front edge.
- **The hem band of a shoulder cape is lifted as one**: all its rows carry the height of the row above the band. Each lifted by its own height, the arm folded the band to a line and left a dark scrap.
- **The lining of a shoulder cape is marked by +20 on its angle**: the arm lifts it by a thinner arm (`R` in `skin.ts`). Beside the arm the lining is nearer the arm's middle than the cloth above it, was lifted further, and showed as a dark blot.
- **A coat under a steel plate gets a `ball`** (.049 in `garrison`), or the back of the shoulder comes through the plate when the arm hangs.
- **Whoever puts both hands behind the head needs `still` on shirt and coat, and `unseen` on the shirt** (Wick, `SAY` in `people.ts`): that is a pose of his talk, not of his idle stance. Look at it with `STANCE.<id>.arm = 30`.
- **People and outfits of a region** are built by the same steps from `tools/blender/cast/stair` (see `docs/world/stair-people.md`). `CAST_RIGS`, `CAST_KIND`, `HEAD_OUT`, `BODY_OUT`, `TOWN_WORK` and `TOWN_NAME` say where the joints lie, how fine the pack is and where it goes; without them everything is built as before.
- **How far hanging cloth keeps off the thigh is `aFold.x`**: over 64 it is 22 mm, over 25 8 mm, under -20 -6 mm, under -50 -16 mm. A flap that lies on a coat takes its marks and weights from the coat.
- **A head of one's own over an outfit** gets the long neck of the crowd's heads (`dress` in the row, `head.py`).
