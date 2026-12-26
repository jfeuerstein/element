# The Stair Country: region sheet

For five builders: ground, kit, places, people, story. Folder `src/regions/stair/`; person ids like `stair.eda`.

**In short.** The river comes down a hundred metres in twelve steps. The largest city in the world lives on them. The top step is dry. Everyone will tell you so. Nobody will sign it.

**Numbers.** Metres, +x east, +z south, 0,0 the middle of the delta. Heights are absolute. *Left* and *right*: looking upstream. Story 5.6 h, with extras 11 h.

**Changed against `WORLD.md`:** the city does not look away; it tells you, and will not sign. Height is not rank. "Closing time" is the lock keepers' sleep. Nothing and nobody rides down a chute. The water was let out against a fire, not an enemy.


## 0. The family this city belongs to (added 25 December, before anything is built)

The delta and the city are one people. The delta was settled from here: its houses, clothes and food are the country cousins of these. The first kit forgot that and came out as an old town of northern Europe. So for all five builders:

- **Teachers:** the great river cities of old eastern Asia. A river city of the Song time on a market morning; white walls and dark tiles in the water towns south of the Yangtze; stilt houses and covered bridges; merchants' streets of old Kyoto and Hoi An; tile kilns and quarry villages of Korea. Learn how they work, mix them through our boatbuilders, copy no building and nobody's drawing. No real script, no religious signs. Paper money, water clocks, trackers on the towpath, lock boats, paper mills and night markets are at home there: the story needs no change.
- **Not here:** half-timbering, barn gables, arched windows with bars, plank walls, chimneys like church towers; lacing, frilled caps, bodices, waistcoats, clogs like boats, knee breeches, frock coats, ruffs.
- **Clothes** are cut like the delta's: wrapped fronts, sashes, standing collars, wide or tied-up sleeves, split skirts over trousers, cloth shoes, straw sandals on boards, rain capes and hats of straw and oiled paper. City people wear more layers, longer lines and quieter cloth with one strong lining. Where section 5 says *smock*, *tabard*, *frock*, *clogs* or *stockings*, make the thing of this family that does the same work, and keep the black shape and the colour.
- **Food:** flat bread as wide as a tray, slapped to the inside of a clay oven; buns steamed in towers of baskets; noodles, congee, pickles, river fish, tea. A *loaf* in this sheet is that wide round bread; it is torn, never cut.
- **Names:** family name first where there is one. Ten people were renamed so that they sound like neighbours of Guo Sen, Qiu Lan and Rukan.
- **Test:** a stranger who knows the delta sees one picture of the city, 200 pixels wide, and says that both are the same world.

---

## 1. Ground

### Heights come from the river

`shape.mjs` keeps this river at 8 to 12 m. The delta's own river already stands at 58 m where the two sheets meet. So: **base height = level of the nearest river point + 0.6 × the relief from `shape.mjs`**, then roads and pads. Further than 500 m from river and places, blend back to `shape.mjs` over 300 m.

| River point | x, z | Level | Half width |
|---|---|---|---|
| Delta edge | 96, −650 | 58 | 9 |
| | 100, −770 | 59 | 9 |
| | 120, −900 | 61 | 8 |
| Swaybacked Bridge | 165, −962 | 63 | 8 |
| Long Breath | 350, −1200 | 71 | 10 |
| Foot pool | 424, −1360 | 74 | 22 |
| Twelve basins | section 2 | 82 to 176 | |
| Intake | 925, −2540 | 181 | 12 |
| | 850, −2650 | 190 | 8 |
| Next region: the road's side | 620, −3100 | 236 | 6 |
| Next region: the water, in its slot (`WATER` in `folds.mjs`) | 736, −2870; 664, −2990; 562, −3096 | 197; 202; 211 | cut 38 wide, up to 27 deep |

**The Race** carries the river past the city; the basins only sip from it. A chain of falls, 6 wide, with grilles across. Points: intake; (1109, −2379) 170; (1039, −2226) 158; (951, −2064) 141; (856, −1793) 118; (718, −1622) 101; (609, −1371) 80; foot pool.

### Roads and pads

| Way | Points (x, z, height) | Slope |
|---|---|---|
| Delta road, west rim of the gorge | (60, −640) 62; (70, −800) 76; (120, −960) 94; (210, −1090) 108; **the Bench** (300, −1180) 118 | 1 in 11 |
| Bench to city | (250, −1270) 107; (330, −1300) 98; (290, −1380) 88; forecourt of the First (335, −1393) 85.1, a few steps above its wall | 1 in 9 |
| Towpath, west bank, 2.5 above the water, 2.2 wide | along the river, 820 long | rises 16 |
| Kilnback road | Fourth's west gate (445, −1770) 108; (100, −1750) 112; (−260, −1640) 120; (−430, −1560) 128; on west to (−1000, −1700) | 1 in 40 |
| Halfmountain road | Sixth's east gate (843, −1801) 125; bridge over the Race; (1200, −1750) 138; (1545, −1500) 148; trail on to (2000, −1000) | 1 in 32 |
| Sledge way, 6 wide | (1545, −1470) 148; (1250, −1400) 128; (900, −1330) 104; (600, −1320) 83.8, the yard on the right bank of the First; from there a slip goes down into the basin | 1 in 15, always down |
| Pass road | Twelfth's rim (751, −2440) 178; (745, −2560) 186; (720, −2850) 215; (620, −3100) 242 | 1 in 11 |

The atlas runs the pass road through the Twelfth at (820, −2500): move that point to (745, −2560).

- **Gorge:** 60 across at the rim, 18 at the water; 17 deep at the delta end, 45 under the Bench. Walls in blocks, a ledge every 12 to 18 m. **Bridge deck** from 96 (road) to 91.5, hanging 4.6 lower in the middle; from its east end a trail follows the rim to the sledge way at (600, −1320).
- **City sides:** west of the terraces the ground falls 1 in 12 to about 110; east of the Race it climbs to 180 to 200.
- **Sheets:** `6,4` Gullet, Kilnback, First to Fifth; `7,4` Sixth, Halfmountain; `7,3` Seventh to Twelfth, pass; `6,3` pass. The city sits on a corner of sheets, so **it loads by basin, not by sheet**.
- **Seams:** the delta edge keeps its 160 m blend; the river meets it at 58.0. The pass meets the next region at 242.

### First sight

The road climbs beside a gorge: wall and noise. At the Bench it turns, and there it is: **twelve weirs one above another, eleven glittering, the top one not.** From the eye at 119.6 the First lies 9° down and the Twelfth 2.6° up. At 1080p the falls stand 84, 34, 24, 16, 15, 8, 6, 7, 5, 6 and 6 pixels apart, so each is drawn white and at least 3 px thick. All you need to know can be seen from the road.

Keep this picture clear: nothing over 4 m high between bearings 20° and 38° out to 250 m.

### Colours, plants, weather, sound

One `KEYS` row per place. One centre is too small for a city: use one per basin.

| Place | Light, dark | Haze, mix | Tone |
|---|---|---|---|
| Open road | [1.05, 1.02, .88], [.94, .97, 1.06] | dfe0bd .38 | aaa582 dry grass |
| The Gullet | [.95, 1, 1.04], [.82, .93, 1.14] | bccbd0 .5 | 687884 wet slate |
| Twelvelock | [1.04, 1.02, .93], [.92, .97, 1.08] | d9dccb .46 | 9c9c86 old limewash |
| The Twelfth | [1.09, 1.04, .8], [.92, .98, .98] | e8e0a8 .42 | b8ac5e hay |
| Kilnback | [1.1, .98, .9], [1.03, .9, 1] | ecc8b8 .46 | b88a7c biscuit |
| Halfmountain | [1.02, 1.02, 1.02], [.88, .94, 1.1] | dfe2e2 .5 | a6a8a8 chalk |

| Place | Plants | Weather | Sound |
|---|---|---|---|
| Gullet | ferns, hanging ivy, alder | mist to the rim until 9, wind upstream | water close by, one knock per step |
| City | pollard willows, pots, duckweed at High | basin mist at dusk, thin rain | each weir one note higher than the last; the twelfth silent |
| Twelfth | oxeye, clover, eleven years of grass, no tree over 3 m | always a little wind | grass, one lark-like whistle |
| Kilnback | thyme, broom, leaning pine | dry, warm air over chimneys | every step rings |
| Halfmountain | saxifrage in cracks, birch on the rim | thunder on two afternoons in five | hammers, a late echo |

**Music:** one tune; each basin adds an instrument. In the Twelfth only a whistle is left.

---

## 2. Twelvelock

### How it feels like the largest city in the world

**You always see more than you can reach in a minute:** walls and upper storeys above, roofs and the sea below. **Something always moves:** boats rise, gates knock, washing crosses the street. **It is twelve small towns,** each with one trade, one smell, one note.

Height is not rank: trades sit where they need the water, and rich and poor doors stand on every quay. No palace, no guards. The locks rest from midnight to six; the stairs never close.

### The twelve basins

Size is length along the river × width. Upstream, in degrees east of north: 22, 23, 27, 29, 30, 30, 29, 28, 27, 24, 20, 8. **Care:** A = made with most care, walked in full; B = one quay loop; C = crossed on the stair, house fronts straight in the water.

| # | Name | Centre x, z | Size | Level | Trade and mood | What you do there | Care |
|---|---|---|---|---|---|---|---|
| 1 | Wetfoot | 456, −1431 | 140×220 | 82 | hauliers, arrivals, soup; loud and kind | get the windle, first lock | **A** |
| 2 | Weighhouse | 492, −1533 | 60×110 | 89 | tolls; everyone holds their breath | tale 4 | B |
| 3 | Clatter | 526, −1603 | 80×140 | 98 | coppersmiths, boatwrights; you shout | buy, cross | C |
| 4 | Breadwater | 577, −1698 | 120×220 | 106 | granaries, mills, ovens; warm, watchful | page, the table scene | **A** |
| 5 | Blueing | 628, −1790 | 75×140 | 113 | dyers; the water has a colour each day | dye proof | B |
| 6 | Hourwater | 686, −1890 | 140×280 | 123 | guild table, squares players; on time | page, Im Rae, Gant | **A** |
| 7 | Haggle | 739, −1985 | 60×120 | 131 | floating market; no fixed price or floor | trade, tale 5 | C |
| 8 | Softwater | 776, −2053 | 80×150 | 138 | baths, nurses; whispering | rest, heal | C |
| 9 | Paperwater | 817, −2132 | 80×140 | 147 | paper, printing, money | page, the block | B |
| 10 | Smallfry | 850, −2202 | 60×120 | 155 | hatchery by day, night school | tale 8 | C |
| 11 | Greenlid | 884, −2283 | 100×230 | 164 | floating gardens; slow | page, Miryel | B |
| 12 | The Twelfth | 916, −2407 | 140×300 | 176 on paper, floor 165 | dry: a hay meadow, one house | the great question | **A** |

Basins 1135 m, twelve lock walls of 8 m, lifts 102 m. A lock wall stands at the lower end of its basin. Basin floors lie 4.6 below Standing. Plan: `stair-city.svg`.

### One basin, cut across

From the middle outwards, both sides: water; quay wall; **quay street 4.5 wide, 1.8 above Standing** (7 at a loading quay); houses 9 deep; alley 2.4; second terrace 5.2 higher; alley; third terrace. Stairs between terraces are 2.4 wide, one every 40 m or less. Squares: First 24×18, Fourth 32×15, Sixth 26×26. **The Long Stair**, 3.2 wide, runs up the left quays and takes each lock wall by its wet stair. Bottom to top at a run: about four minutes.

**The two banks are not alike** (`tiersOf`, `topOf` in `places/plan.ts`; built). From the Sixth up the left bank climbs in five terraces, 25 m above its quay and 92 m deep; the right one has two, then gardens and the hill. The first two basins do the same at 19 m. That is what gives the city a shape from the Bench: high on the left with the Hour Bell on it, green on the right. The ground behind a bank must lie at `topOf(n, side)`.

- *Whole houses:* 456, by basin 70, 24, 30, 64, 30, 84, 20, 26, 32, 20, 36, 20. About 900 more behind them as far forms.
- *What repeats:* sixteen house stamps (five heights, 5.2 to 15.6, × three fronts, plus a corner).
- *Inside:* four rooms below y −100: Eda's gatehouse 8×6, Sela's bakehouse 12×8, Im Rae's note office 10×8, the night school 9×7.
- *All roofs carry you* and are finished on top.

**What stands where in the four A basins** (points in sections 5 and 6):

- **First.** Its lower wall stands in the mouth of the gorge: the lock, Kip's house beside it, two falls; whoever comes up the river sees the gate first. Stairs go up beside it, the road comes in over a forecourt further left. Left: the Thumb, the soup square under the Ladle, the Underquay below, dry only at fish. Right: Yes and No, barge sheds, Ilo's barge. Bottom right: the yard and the stone slip.
- **Fourth** (built, `src/regions/stair/places`). Left: the Warm Wall with eleven ovens along a square of 32×15, the bakehouse behind it, the Polite Gap, west gate. Right: the Aunts on a loading quay, 13 to 18 m from its edge. Under the lower wall: six mills. The chamber to the Fifth lies at the right end of the upper wall, x 48 to 68 of the basin. The second terrace begins 18.3 m from the water on the left (26 at the Gap). It has no culverts. In the Warm Wall a bench runs along the sun side and a hatch as wide as a hand opens beside it (`HATCH`); behind the ovens lies the yard with the ash buckets (`YARD`). Both wall tops are streets: five shelters each, now on one side and now on the other (`SHELTERS`), so nobody sees one from end to end.
- **Sixth.** Left: the Hour Bell. Middle: the Lily, and beside it, on a stone of its own, the Twelve Handles with the wall of pages; float bridges to both quays. Right: note office, guild hall, east gate.
- **Twelfth.** Grass wall to wall. One mown path from the gate past the Sink to the Last Door on the left. Eleven ricks on the right. Empty houses on the rim, shutters painted every year. Pass road upper left.

### How it stays under the limits

**What blocks the view.** A lock wall is 7 to 12 m high and the houses above it up to 15.6. So from a quay you see your own basin and the upper storeys of the next. Only from a wall top do you see many, all below you. **The twelve wall tops are the test spots.**

| Form | Shown | Triangles |
|---|---|---|
| Near house | to 32 m | ≤ 9,000, a corner house 9,900 |
| Middle house: box, roof, painted openings | to 160 m | ≤ 900, a corner house 990 |
| Far house, merged into the basin model | beyond | ≤ 100: eaves and a window for every floor go round it, or a terrace reads as blocks of flats |
| Basin model, houses included | any basin not next to yours | ≤ 10,000 |
| City model | beyond 600 m from the city's edge | ≤ 20,000 |

- **Three basins are alive**: yours, one up, one down. The rest are models: no shadows, no people, colliders only for roofs and walls.
- House stamps are instanced, one call per stamp and form. Each copy gets one of five plaster tints.
- **Crowd:** at most 24 full people, then a far crowd of 160 solid figures of 140 triangles, instanced, walking the quays.
- **Mist** lies in each basin at dusk, 3 m over the water. The limits must hold without it.

**Worst spot, by sum** (top of the Seventh's wall, looking down, two people talking):

| | Thousand triangles | Calls |
|---|---|---|
| Hero | 250 | 6 |
| Two talking | 310 | 12 |
| Six middle, sixteen far people | 423 | 41 |
| Far crowd | 22 | 2 |
| Houses | 441 | 75 |
| Gates, walls | 78 | 18 |
| Landmarks | 45 | 18 |
| Boats | 44 | 13 |
| Street things, lamps | 76 | 34 |
| Plants | 124 | 18 |
| Ground | 160 | 26 |
| Water, falls | 24 | 3 |
| Mist, effects | 66 | 16 |
| Animals | 60 | 8 |
| Middle and far world, sky, finish | 250 | 14 |
| **Sum** | **2,373** | **304** |
| Limit | 3,000 | 400 |

### Working the water

**The windle** is a folding brass crank. Kip lends it. Each working gate has two square pegs: arrow up lets the Race in, arrow down lets water out below. Hold the button and the water moves.

Painted marks on the gauge post, for people who cannot read:

| Mark | State | Water | Note |
|---|---|---|---|
| fish | 0 Low | −4.0 | 0.6 of water is left |
| hand | 1 Standing | 0 | quay is 1.8 above |
| bird | 2 High | +1.6 | quay stays dry |

It moves at 0.25 m/s: 16 seconds from fish to hand, 6.4 from hand to bird. Boats, rafts and whoever stands on them ride along.

**Five basins work: 1, 4, 5, 6, 11.** The others stay at Standing.

**The one rule: water goes somewhere.** What leaves a basin raises the next one below by one mark, if that one works and is not at bird. Otherwise it runs into the Race. So the Sixth feeds the Fifth, and the Fifth the Fourth.

| Basin | Low opens | High opens |
|---|---|---|
| 1 Wetfoot | the Underquay, a row of vaults with stalls; culvert to the Second | rafts reach the Ladle's upper gallery |
| 4 Breadwater | burnt beams, fused grain, floor of the lost granaries; mills stop | six mills turn, hoists take grain from boats |
| 5 Blueing | the coloured pipes in the bed | dye rafts make a bridge to the far quay |
| 6 Hourwater | the bell's dry pipe; the Lily sits by the drains | the Lily is level with the balconies |
| 11 Greenlid | mooring rings under the mats | rafts reach the Lip, and the gate sill of the Twelfth at 165 |

**How boats climb.** At the right end of each lock wall a chamber, 24×20, stands in the basin above, with a low gate, a high gate and two pegs of its own. Its water goes up or down to meet either side at 0.5 m/s: about 20 seconds. The keepers pass a barge every few minutes, and you may ride it. An empty chamber always sinks back, so it is not saved. The Twelfth's has only a low gate, at the meadow's sill.

**Code:** `things['stair.water'] = [1,1,1,1,1,0]` for First, Fourth, Fifth, Sixth, Eleventh, Twelfth. The Twelfth is 0 dry, 1 a hand, 2 full, and only its page sets it. The *target* is stored, never a level half way. `fresh(x, z)` returns the current level.

**Never stuck:**
1. Any state can be reached from any other: all 243 were checked, ten turns at most.
2. Both pegs are on the wall top. Every lock wall has rungs and a wet stair that never floods.
3. Ring the bell on a gauge post and the keeper sets that basin to Standing. Sleep sets them all.
4. A gate waits while anyone is in a culvert. Every culvert has an open shaft.
5. No person or pin exists in only one state. Three clues do, each near a gauge post (Fourth, Sixth, Eleventh).
6. `tools/reach.mjs` runs once per state (243) on quays and culverts.

---

## 3. The other places

Plans: `stair-gullet.svg`, `stair-kilnback.svg`, `stair-halfmountain.svg`.

### The Gullet

A gorge, a rope, and a gap on the rope your size.

- **Plan:** towpath on the west bank, road on the rim above. At the lower end the gorge bends, and there the rope hangs in one long curve, with the First Post at its tail. Stairs come down from the road to it; half way they reach out over the river, and from there one sees the whole row. The bridge hangs just above the bend. Hut and opening two thirds up, the Bench 45 m above them; stairs up to the gate of the First at the top end. Barges can lie at 174, 474 and 760 m (measured up the river).
- **Walk:** the towpath, on brackets where the rock comes down. **Climb:** three lines from path to road with ledges at 14 and 28 m. **Glide:** from the Bench to the First Post in one breath, 480 m; morning wind upstream gives lift. **Swim:** down only.
- **Set piece, "The place on the rope"** (12 min): you take the empty loop and haul a grain barge to the foot pool. Step on the knock; miss, and the others take your weight. Half way the barge swings onto a rock, and the team holds while you free it with whatever hand you have. You cannot fail, only be slow. Sixteen people, one rope. Some loops hang empty; nobody explains them.

### Kilnback

Eighteen kiln chambers climb a hill like loaves on a board. People live in seventeen. Fire walks up through them, a chamber a day.

- **Plan:** the kiln runs 214 m from (−430, −1560) at 128 to (−600, −1690) at 176, rising 48. A ringing stair on each side, 2.4 wide; the Dinner Stair is the middle of the east one. The Mouth and the pot market at the foot, Old Cough at the top, clay pits to the south.
- **Walk:** up either stair, or through the row of cooled chambers. **Climb:** saggar walls are as good as a ladder. **Glide:** warm air stands over the burning chamber and Old Cough, 30 m high and 12 across. From there one breath carries you half way to the city.
- **Set piece, "Carrying the fire"** (8 min): at dusk Kori moves the fire up one chamber. You run beside her inside the hill, opening and closing dampers in time. Behind you the old chamber cools and rings, brick by brick.

### Halfmountain

Half a mountain. The other half is downriver, and people live in it.

- **Plan:** a horseshoe of cut rock round (1720, −1500), radius 190, open to the city; floor 150, rim 262. The face is a kilometre long and 112 high, in seven tiers of 16 with ledges 2 to 5 wide. Clerk's hut at the mouth, the round stone on the north floor, the Hat on the rim.
- **Walk:** cart zigzag to the third tier, scaffold to the fifth. **Climb:** five named lines, none over 32 m without a ledge. **Glide:** from the Hat down into the quarry. To the city it is 1,020 m and needs two updrafts over the sledge way.
- **Set piece, "The last tier"** (10 min): Ondai climbs with you, and each tier wants a different way up. At the top is the last grass of the old summit. She sits down on it, as every evening, and teaches you Three Steps, without a word.

---

## 4. Kit list

*Stored* is what the pack holds; *used* is how often it stands in the region. Made in `tools/blender/props/stair/`. Backs are finished. No writing: signs are shapes. **Colours:** stone `b9b4a2`, `97948a`, wet `6a6f6c`; timber `65503f`, `48392f`; plaster `d8cfb9` in five shades; roof tiles `6c665b`; one glaze for each basin on ridge, eaves and doors (the Fourth: honey `b0862c`, crust `88603a`); brass `b08a4a`. How the parts are used: `stair-kit.md`.

| Part | Size w×h×d | Stored | Used | What makes it ours |
|---|---|---|---|---|
| gate leaf, low | 9.5×12×0.7 | 2,650 | 24 | planks laid like fish ribs, a wet line at each mark |
| gate leaf, high | 9.5×7×0.6 | 1,800 | 22 | the same, with a walkway and rail |
| sluice frame | 1.6×2.4×0.8 | 1,400 | 24 | two square pegs, brass arrow |
| lock wall | 8×4×2.5 | 900 | 300 | every fifth stone sticks out, a step for cats |
| lock wall with rungs | 8×4×2.5 | 1,050 | 48 | rungs are old oar shafts |
| parapet | 4×0.9×0.5 | 300 | 400 | worn hollow where people lean |
| wet stair | 2.4×4×6 | 1,000 | 60 | water runs down the middle beside you |
| gauge post | 0.5×7×0.5 | 800 | 12 | fish, hand, bird; small bell |
| culvert mouth, a whole piece of wall | 8×4×2.5 | 1,800 | 8 | grille lifts like an eyelid |
| water lift | 4×14×4 | 3,600 | 3 | two tubs on one beam; the full one lifts the empty |
| quay fronts, three | 6×3.2×1 | 4,500 | 456 | a row of posts along the quay, folding fronts behind it |
| upper fronts, four | 6×2.6×1 | 2,700 | 1,400 | an open gallery, or shutters that hinge downwards and become shelves |
| corner bay | 3×5.5×3 | 1,100 | 120 | a lantern room of paper with a roof of its own |
| hoist beam | 0.3×0.6×2.4 | 320 | 120 | ends in a wooden fist |
| hanging gallery | 6×2.6×1 | 700 | 90 | plants hang below the floor |
| ridge end | 1×1.2×0.8 | 300 | 900 | the ridge bends up like a stem and holds a cup that catches rain |
| roofs, two | 7×3.6×11 | 2,400 | 456 | ridge and eave have the sheer of a hull, one strake of glaze |
| eaves between floors, six | 6–9×1×1 | 3,000 | 1,400 | a tall house is a stack of roofs |
| gable with a fish | 9×3.4×0.5 | 240 | 300 | a wooden fish hangs head down under the peak |
| end wall | 0.7×4×11 | 600 | 200 | rises over the roof with the line of a barge |
| house bridge | 3.2×3.2×2.6 | 900 | 40 | a covered way over a lane |
| old sail | 3.6×2.8×2.7 | 350 | 80 | an awning with its patches and reef cords |
| washing pole | 3.4×1.3×0.2 | 60 | 200 | out over the quay from any gallery |
| Warm Wall, three pieces | 4×5.2×2.9 | 2,800 | 24 | clay ovens as tall as a room |
| chimney | 1×1.6×1 | 350 | 300 | a limed stack under its own small roof |
| Hour Bell house | 13×63×13 | 9,000 | 1 | bell hangs mouth up, fills, tips and rings |
| granary | 11×29×11 | 4,600 | 5 | three bellied bins with an eave round each waist, a wide straw hat |
| mill wheel | 6×6×1.6 | 1,900 | 6 | paddles are bread shovels |
| pontoon | 3×1.2×8 | 950 | 24 | floats on sealed jars |
| grain barge | 16×2.6×4 | 3,000 | 14 | bow like a folded letter |
| tub boat | 2×0.9×1.4 | 600 | 40 | half a barrel with one oar |
| market raft | 6×0.6×6 | 1,400 | 10 | shop folds up when water moves |
| dye frame | 2.5×6×2.5 | 1,100 | 12 | long cloth on a wheel, dips itself |
| loft shutters | 6×4×0.4 | 800 | 10 | open and close like gills |
| hatch tray | 2×0.5×1 | 400 | 20 | slate lid with a peephole |
| garden raft | 5×0.8×3 | 600 | 26 | woven edge, roots below |
| the Twelve Handles | 6×5×6 | 2,400 | 1 | eleven bright pump handles, one green |
| the Thumb | 2.6×9×2.6 | 700 | 1 | mooring stone bent by years of rope |
| the Ladle | 2×6×1 | 900 | 1 | copper sign that pours when it rains |
| the Lily | 14×1.4×14 | 1,800 | 1 | eight wooden leaves round a games board |
| round stone | 4.4×1.6×4.4 | 1,600 | 1 | one face polished like a coin |
| the Sink | 14×0.8×14 | 1,200 | 1 | worked stone ring, 4.4 m hole |
| kiln chamber | 8×5×6 | 2,600 | 18 | clay loaf with a front door |
| pot chimney | 2×7×2 | 1,100 | 22 | jars stacked neck in neck |
| saggar wall | 4×2.2×0.6 | 900 | 30 | burnt clay drums, a lamp in some |
| the Mouth | 9×7×4 | 1,700 | 1 | three fire doors under one brow |
| ringing step | 3×0.2×0.6 | 120 | 120 | one glazed slab, four pitches |
| cut block | 3×2×2 | 260 | 120 | pick rows all lean one way |
| derrick | 5×14×5 | 3,600 | 4 | mast is a tree with its roots left on |
| stone sledge | 2×1×4.5 | 900 | 6 | runners shod with bone |
| scaffold bay | 4×3×2 | 700 | 30 | poles tied, no nails |
| haul post | 0.7×2.4×0.7 | 500 | 26 | grooves in a spiral; names on the back, where the rope does not run |
| towpath bracket | 4×2×2 | 500 | 60 | rope groove along the edge |
| bridge span | 6×1.4×1.6 | 700 | 10 | planks from old boats, no two alike |
| hut extras | 4×3×3 | 900 | 4 | chimney leans out over the gorge |

**Stored sum: 83,050 triangles** at 4.3 bytes = 357 KB. The houses take more than was planned, because eaves, roofs and galleries are modelled and not only the fronts.

- *From the shared pack:* windows, door, bracket, pendant, stall, cart, crate, barrel, basket, jars, sack, lantern, stone lamp, awning, ladder, logs, goods, trees.
- *Moving, origin at the hinge:* gate leaf, culvert grille, water lift, bell, mill wheel, loft shutters, dye frame.

---

## 5. People

Eda, Im Rae, Kip and Anka get their own bodies. The other ten wear an outfit plus one signature piece of at most 14 KB. All have their own head. Main colours are at least 45 apart (sum of three channels) from each other and from everyone in the delta; only Tull is closer, to Dalt and Daro. Skin: pale Im Rae, Ilo, Lo Wen; ruddy Sela, Tull, Anka; olive Gant, Kip, Ondai; brown Eda, Miryel, Veck; dark Nesu, Kori.

| Who (build, metres) | Black shape | Face and hair | Clothes and colour | Stands, walks |
|---|---|---|---|---|
| **Moru Eda**, 74, keeper of the Twelfth (f, reed, 1.66) | a question mark with a long ladle across both shoulders | narrow, deep eyes; two white tufts like a thistle | hay-yellow wrap coat `bfae72`, bare shins, cut-down boots | bent at the hips; lifts her feet as if out of water |
| **Im Rae**, 58, weighmaster (m, veteran, 1.78) | a plate on two sticks: round stiff collar as wide as his arms | long upper lip, tired lids; two grey wings of hair | pewter robe to the knee `8d938c`, thin dark stockings | heels together, hands under the collar; small exact steps |
| **Gant**, 46, bell-ringer (m, wedge, 1.80) | arms to the knee, head on one side | broken nose, soft mouth; quilted ear flaps, no hair seen | verdigris jerkin `5f8a7a`, long felt gloves, worn through | turns his good right ear; swings from the shoulders |
| **Kip**, 13, lock runner (f, small, 1.48) | a figure 7: all leg, crank on her back | wide mouth, chipped tooth; one side plait through a cork ring | duck-egg oilskin `93b3ae`, belt of corks | never on two feet; runs on her toes, stops too late |
| **Gi Sela**, 61, baker (f, round, 1.62) | a bell with a tall folded loaf on it | pink, a shiny scar along the jaw; hair under the cap | crust-gold smock `d6a85f`, white sleeves | feet planted, forearms crossed; rolls like a boat |
| **Tan Ilo**, 35, barge pilot (m, slight, 1.76) | a thin man under a wide winnowing tray | sharp, freckled, one raised eyebrow; fair crop | chaff-green jacket `a9b24a`, plum trousers | one hip out; sideways through crowds |
| **An Nesu**, 25, note printer (f, slight, 1.64) | a dandelion on a stem | small chin, ink on the nose; a ball of dark frizz | printer's red blouse `c4514a`, black apron to the floor | wrists held off her clothes; glides, feet hidden |
| **Miryel**, 40, gardener (f, plain, 1.68) | a haystack on two trays | flat calm face, sunburnt; straw hood, one fringe | straw rain cape over sedge green `4f6e3a`, board shoes | sinks a little; lifts each board, sets it flat |
| **Dorai Anka**, 52, haul captain (f, barrel, 1.79) | a door with crossed straps | square, split lips; grey brush of hair | rope-brown felt `93806e`, two wide straps, bare calves | leans forward even at rest; pushes the ground |
| **Veck**, 80, rope counter (m, small, 1.55) | a skein of rope with feet | nut-small, toothless, bright; four white hairs | faded blue shirt `3c4f86` under coils to the knee | fingers always counting; shuffles, one coil drags |
| **Kori**, 19, kiln hand (f, reed, 1.70) | an exclamation mark: tall wet head wrap, tongs | singed brows, high cheekbones; no hair seen | biscuit-pink tunic `c9a596`, clogs | tongs on one shoulder; quick, loud, on her heels |
| **Tull**, 66, kiln father (m, round, 1.70) | a lidded jar: felt hat with a knob | huge brows, small nose, shaved red cheeks | iron-red coat `8a3324` down to the clogs | hands on belly; turns all of himself to look |
| **Ondai**, 55, stonehand (f, plain, 1.74) | a capital A: legs wide, mallet between | straight nose, pale eyes; grey hair cut square at the jaw | chalk-blue shirt `a9bcc8`, belt of iron wedges | chin on the mallet; tests every step, even on roads |
| **Lo Wen**, 30, quarry clerk (m, reed, 1.83) | an L: writing board hung out at the chest | long neck, round eyes; centre parting, ears out | ink-violet coat `6d5fa0`, paper cuffs | peers over the board; stops to note things |

| Who | Stands at x, z | Outfit + piece | Wants | Voice (told apart by rhythm, not by words) | Says |
|---|---|---|---|---|---|
| Eda | 798, −2371 | own | to be asked properly, once | slow, exact, plain. She alone has the dry last word | "It is a very good meadow. I would swap it." |
| Im Rae | 664, −1905 | own | nobody hungry on his watch | one long, whole, courteous sentence, and then he stops. No names | "There are four million of these, and people marry on them, and pay the midwife with them." |
| Gant | 577, −1992 | `s_oil` + flaps, gloves | one whole night's sleep | short; answers the question before this one, also one that nobody heard | "Between a quarter past and ten to." |
| Kip | on the wall beside the lock, `first.kip` in `places/spots.ts` | own | to be first through every gate | one breath, commas, no full stop until the end | "Up is fish hand bird, and down is bird hand fish, and do not put your foot there!" |
| Sela | 461, −1730 | `s_mill` + loaf cap | to be told off, at last | talks to three at once: you, the dough, and Min behind you. Asks how you slept and does not wait | "Is your tea hot? In with it, in, in!" |
| Ilo | 571, −1407 | `s_rope` + tray | the last ten of 400 notes: his barge | complains, at length, and takes nothing back | "And my own cousin! He waved!" |
| Nesu | 743, −2155 | `s_vat` + floor apron | to print one true thing | explains steps, first this, then that, and hides in them; when they run out she is silent, and when somebody knocks she goes out at the back | "First you lay the paper on. Then you take a soft pencil, flat. Then you do not press." |
| Miryel | 780, −2315 | `s_vat` + cape, boards | not to be decided | waits before every half sentence. One talk only | "...I plant it. ...Then I untie it." |
| Anka | 84, −757; the Long Breath 331, −1198 after the haul | own | a reason, not an apology | gives orders and asks short questions, and ends on one or the other | "The barge is barley. Say it." |
| Veck | 329, −1194 | `s_rope` + coils | a full rope once more | counts, loses count, starts again; stops in the middle. Finishes once, before the pull | "Fifty, fifty-one, yes? What is it? Now you have made me lose it. One." |
| Kori | −452, −1577 | `s_mill` + wrap, tongs | someone to take a night | asks, says "Wait", and guesses the answer before you can give it. Forgets to look at the fire | "And at home, when you open your door at night, what does it smell of? Wait. Soup." |
| Tull | −422, −1550 | `s_desk` + hat | the kiln to be old | shouts, says one thing quietly, shouts something on top of it | "She was eight. Children can count. Not that high!" |
| Ondai | 1735, −1560; the Hat at dusk | `s_rope` + wedges, mallet | a pupil who looks first | does not speak. She points | (nothing) |
| Lo Wen | 1570, −1480 | `s_desk` + board | somebody to read his ledger | speaks as he writes: item, colon, number. Never "I" | "Blocks sold: all collected. All but one." |

Changed on 25 December, after two second readings of the written story: nobody but Eda and Veck closes a talk with a small saying, and of all the things in the city only Veck's bridge has feelings.

### Six outfits (≤ 50 KB each, six ways to wear each)

| Id | Who | Cut | Loose pieces | Colours |
|---|---|---|---|---|
| `s_rope` | hauliers | short felt jacket, trousers to the knee, wide shoulder strap | second strap, hip pad, neck cloth, coil | brown, moss, brick |
| `s_oil` | lock keepers | oilskin tabard, rolled sleeves, hip boots | hood, cork belt, wheel pouch | duck-egg, slate, mustard |
| `s_mill` | bakers, potters | wide smock gathered at the wrist | flour cap, half apron, sack | cream, crust, grey-rose |
| `s_vat` | dyers, papermakers | wrapped waxed skirt, sleeves tied up, stained forearms | bib, tongs, head cloth | the colour of the day |
| `s_desk` | guilds, clerks, nurses | long narrow coat, stand collar, paper cuffs | tablet, shoulder cape, soft hat | plum, ink, sand |
| `s_small` | children | cut-down oilskin, short trousers, cork float behind | cap, scarf, fish basket | all bright, all patched |

No lacing, no button rows. The same outfit in nearly the same colour never stands within 15 m. Heads: the eight shared ones.

### Size of the region

| | KB |
|---|---|
| 14 heads × 42 | 588 |
| 4 bodies × 110 | 440 |
| 10 signature pieces × 14 | 140 |
| 6 outfits × 50 | 300 |
| Kit | 288 |
| 4 creatures × 50 | 200 |
| Words, packed | 85 |
| Code | 70 |
| Ground and pages | 15 |
| **Sum** (limit 2,200) | **2,126** |

**This is tight.** Today a named body packs to 156 KB, a head to 50, an outfit to 85, an animal to about 90. At those sizes this list is 2.8 MB. The saving must come from shared hands, shoes and trousers, and no skin under cloth. Gate 2 proves it.

---

## 6. Story

### What happened

Eleven years ago flour dust caught fire at Breadwater. Three granaries went. Under the meadow of the Twelfth is a hole, the **Sink**, that runs down under the city, for fires; a round stone lay in it, and Eda had the handle. A hand would have been enough. She was in a hurry and lifted it all the way. The fire was out before the bell had finished. Then the stone broke and went down the hole, nothing shut any more, and the water ran until it was light. She saved the city and the winter grain of three provinces. The water ran on through the Gullet, in the dark, and took **thirty-seven people off the hauling rope**.

The city told the hauliers it was a cloudburst. Its money, the *water note*, says "payable in water, from the Twelfth", so everybody's savings are drawn on a meadow. The river charter runs "so long as twelve stand full". That is why nobody signs.

Five people each believe it was their fault, and that they alone know. **Eda** opened it, further than she had to. **Sela's** lamp lit the dust. **Gant** closed the Sixth on time, in the face of a runner. **Nesu** was that runner, fourteen, with a warning for the Gullet in her hand; she knocked politely. **Im Rae** wrote the truth the same night and signed it, and then let one word be printed over it. He also ordered a new stone, paid for it with his house, and never dared collect it. And a sixth, who says it only in exchange: **Anka's** rule on the rope was then "you do not let go", and her brother had the last loop.

Nobody here is bad.

**How the player finds out** (nobody says it in one speech, and each thing is said once). On the rope: fifty-four loops, sixteen people, names on the back of the posts, where the rope does not touch them. At the top: Eda says what she did, and in one plain line that the rest runs out into the gorge; who was there she leaves to your ears. On the doorpost: seven bundles, and three. At the Sink one stands still and hears the gorge, a long way down: by day the knock and sixteen people breathing in, at night a voice that counts. On the block: a signature. At the table, and nowhere before it: that a child was sent, and how many. (She counts one too many. Eda had cut a line for the child as well.)

### The great question

*The top basin is dry. Does the page say so?* The stone is hauled up in every ending; the page decides what it is for.

| Answer | On the page | For good | Who pays |
|---|---|---|---|
| **Publish:** Print it dry | "Basin 12: meadow." | The stone stays out of the hole and stands beside it, with thirty-seven names. The notes fail; Sela's bread notes replace them. The hauliers get the truth. | A bad day: a queue down to the Third, and by evening no bread. A note is worth a bun. Ilo loses nine years of saving, hauls, and does not forgive you. Im Rae leaves office on foot. |
| **Seal:** Print twelve full | "Basin 12: full." | The stone goes in (one hears it fit, and then one no longer hears the gorge), the water rises, the twelfth weir runs. The lie becomes true and the money holds. | The meadow and the eleven ricks drown. The hauliers have pulled the lid over their own dead, and you know it. If Anka was told, they leave the gorge to mules. |
| **Amend:** Print the level, with the date | "Basin 12: four hands and a thumb, this spring." | The stone goes in, and every basin gives a hand of water (0.1 m): 0.44 m over the meadow. A pale strip stays on every wall in the city. Notes are drawn on the true figure and lose a tenth. The names are cut in the sill. | Eda's meadow is a marsh. Everyone loses a tenth, some of them the tenth they needed, and says so every spring. Must be found: the clue is `hands` (Kori's cup, after the table: "It would not be full." "But would it be dry?"; or the bowls of the proof under the Twelfth). |

### The way through

| Step | What | Where | Minutes | Flag |
|---|---|---|---|---|
| 1 Way in | Haul with Anka's team | Gullet | 12 | `st_rope` |
| 2 Learning | Kip lends the windle: first lock, then Breadwater, where Low shows burnt beams | First, Fourth | 10 | `st_windle` |
| 3 The polite wall | Everyone tells you. Im Rae explains the money, and asks you not to go up | Sixth | 6 | `st_asked` |
| 4 Up | Eda and the meadow, the doorpost, and the Sink, where one hears the gorge. Come sooner and she says: "Have they asked you not to come up here? No? Then go and let them." | Twelfth | 7 | `st_up` |
| 5 Three pieces | The gauge tile in the kiln wall; the paid stone; a printing block with a line scraped off | Kilnback, Halfmountain, Ninth | in the pages | `st_tile`, `st_stone`, `st_block` |
| 6 Turn | Sela sends buns round; five people at one table. Then you choose: you tell Anka, the five go down and tell her themselves, or she hears it at the top | bakehouse | 10 | `st_table`, `st_told` 1, 2, 3 |
| 7 Set piece | The Long Pull | all twelve | 22 | `st_pull` |
| 8 The page | At the Sink, at sunrise | Twelfth | 8 | page `twelfth` |

Sum 75. With nine pages of 20, four proofs of 12, one teacher of 10 and 24 of road: 337 minutes, 5.6 h. Steps 1, 2, 3 and 5 in any order; 4 needs 3; 6 needs all before it. Pages at any time, the Twelfth last.

**The Long Pull.** The sixty-ton stone comes down the sledge way, is set on a raft of pontoons, and enters the First at dusk. One rope runs up the Long Stair. If Anka knows, the whole city takes hold, every empty loop is filled, and nobody sings until Veck does, on the grass. If she does not, seventeen people pull and the city watches. **Water lifts it, people move it, you work the water.** Each basin is a beat of 90 seconds: across, into the chamber, up. A raft this heavy crosses a sill only at bird. The First is plain. The Sixth empties into the Fifth, so you must think a basin ahead. At the Fifth the raft jams and you free it. In the others the keepers stand ready, and nod. At the Eleventh the gardens all go to one side, and at bird the raft floats level with the sill of the Twelfth. The last fifty metres are grass, and Anka's team pulls alone. A mistake costs time, never the run. Saved at every lock wall.

### Nine pages, nine ways of being asked

Order E1. In the delta every page has two voices, three answers and a clue, and by the fourth page a reader knew the machine. Here every page has a form of its own, and the form of the delta comes once, on the last page, as something one knows from home. Whoever is hurt is met again, and is not witty about it. No answer is the clever one. Titles are the place names; the old map says Haulage Section, Basin 1, 4, 6, 9, 11 and 12, Kiln, Stone Reserve.

| Page | Form | What one does | What it costs, and whom | When one meets them again | The way it goes wrong |
|---|---|---|---|---|---|
| **gullet** | **You read it out.** The page exists: a sheet from the city with three lines and a place for a thumb. Anka cannot read. No drawing | Read three lines aloud. The third says that for the loss "by cloudburst" nothing is owed. Read it as it stands, leave it out, or say something better | *As it stands:* she signs, because sixteen people eat, and does not look at you. *Left out:* she signs away her claim, laughing. *Something better* ("The city is sorry."): she learns it by heart | When Anka is told the truth: she asks for the third line again. At the table Im Rae hears the sentence that he never wrote | Veck cannot read either, but he counts: "There are three lines. You read two." |
| **first** | **Decided with the hands.** Nobody asks you anything | Stand at the gate with the windle for one day while Kip is away. Three are waiting: Ilo with onions, a woman who has brought her own chair, forty wet sheets. Whoever you let through first goes through first. In the evening Kip has written it down, and hangs it up as the order for every day | *Onions last:* he throws them in the river. *Chair last:* her sister's shutter is closed. *Whatever goes first, everybody wants to be that:* ONIONS stands on boats with goats in them, or a row of chairs with people on them who are quite well, or everything drips | At the gate, and at the Third | A boat without a lamp after dark. "Nobody, five." Ask who they are, and somebody small says a name, "Pem". Leave it shut, and in the morning there are the tracks of a cart, and at Halfmountain the clerk has the names (`st_boat`, `st_pem`). Open, and there are five more in the loft of the Ninth |
| **fourth** | **Everybody agrees.** One answer, and all of them are pleased with it | Everybody says eight granaries, and one can count five. Tan Ilo says what hangs on it before anybody writes: forty sacks a roof for the winter; since the war the provinces have sent half, on trust, because nobody has counted the roofs; fewer than eight, and they take back what they sent for the rest. "Five" stands among the answers from the start. Nobody sends the player to count, but one can walk along the hats, and stand in the gap where three black rings lie in the ground (`hats`, `rings`): whoever has stood there can also write "Five. Three burned." Until the third morning the page can be taken down; then it is copied. Im Rae says so in passing | *Eight:* 320 sacks for five roofs. What has no roof sprouts, so behind the wall they bake day and night; they are paid by the tray, and it is over in half the time. Whoever asks there says so while the page can still be taken down. *Five:* 200, less 120 for the other three in two winters. Eighty sacks, barley, half as many trays, twice the time; and Sela has to say why there are three fewer, before she is ready to. *Five, three burned:* the same sacks, and it says in print what nobody says aloud; she reads it before you can tell her, and from then on people blow out their lamps before they come in | Every time one passes the wall. The wet sacks lie on the quay of the Fourth | Whoever does not go there at night finds out after the third morning, and what is copied is copied |
| **sixth** | **You may leave it white.** No voice for or against: Gant and Im Rae both change the subject | A sheet with "The Hour Bell is rung by:". Write something, or walk away. Walking away is an answer: all the pages hang on the wall by the Twelve Handles, and there is a white square | *White:* people stand in front of it, then they guess, then they go up to look. Gant is found asleep on the stair by strangers. *"By Gant":* help and pity. *"By itself":* he goes on alone, and one night it does not ring, and a boat stays in the lock | At the table: his hands. On the wall, whenever one passes | White is not the same as saying nothing |
| **ninth** | **It is printed already, and too right.** You get a brush, and white for two lines | Nesu has made the page of her own basin, four lines, all true: the white water, who sleeps in the loft, how many notes there are, and that she goes out at the back when somebody knocks | Each line that goes protects one person and hides another's trouble. *Water stays:* the mill stands still, and forty people stand at its gate. *Water goes:* at the baths they think that it is them. *Loft stays:* a new lock. *Loft goes:* "nobody sleeps up there", so nobody comes when a ladder breaks | At the mill, the baths, the loft, and at her back door | On the shelf stands the block of your own page of the Magpie Shore. "That came with the post. I print what comes." |
| **eleventh** | **Somebody pays you, and says for what.** And it is the one page on which the truth hurts nobody | The guild puts sixty notes on the mat for the word "land". The gardeners put down seventeen, and pears, for the word "water". The mat goes down by a finger while you hold the pencil. "It moves." has been paid for by nobody, and is what all of them needed | *It moves:* all four sit down. The young man from the guild lies on his stomach with a notebook and waits until it lies still. *Land:* the three have to sell the pear tree. *Water:* the young man cannot go home | The three with the pear: on an empty mat, and for the seventy-seven notes they can have the tree back. Or the notes go to Teel, for the wall, or are given back on the spot. The clerk walks in the rope: "I am not heavy enough. But they have let me stay." | Miryel wants to know what the one up there sees, every morning. Eda has never seen it move, in forty years, and they have always waited until she had gone in, so as not to disturb her. Whoever carries that from one to the other has done something that is on no page |
| **kilnback** | **You were wrong, you find it out yourself, and you can take the page down** | Tull says that the fire is two hundred years old, Kori says eleven. You print one or the other. Tull says once, clearly, that it was out, and that he lit it again from the little stove. Later a bit of charcoal sits in the cup that she ran with as a child. What that means nobody says | *Eleven:* the sign is down, Tull sits beside it and does not shout, and Kori sleeps, for the first time. *Two hundred:* she lies awake for it. *Both, on one page, and the night in a cup:* Tull sells cups, whoever buys one stays for a night and looks after the fire, and one hears her snore through two walls | Kori, whichever it is. Show her the inside of the cup, and she never takes her eyes off the fire again, until the page says something else | The cup is the clue for the last page as well, and lies on the way there, so that everybody finds it |
| **halfmountain** | **You walk the line.** It lies where you walked | Lo Wen gives you a red cord and pegs. Thirty people have work until Friday. The good stone is under Ondai's house. Peg round it, or round the back, where the herbs are. She does not speak; show her the cord, and she walks along and knocks, and one can hear which stone is sound. The one at the back is, if it lies in a wall as it lay in the hill: she draws an arrow on it. Then the clerk asks what the stone is like, and that is the page | *Round her house:* the stone is good, and she comes out with the mallet and the pot. *Round the back, and "good":* everybody eats, and in the Fifth a new kitchen stands on three beams. *Round the back, with an arrow on every stone:* it holds, and they cut three blocks a day and not five, and are paid by the block | Ondai on somebody's new doorstep in the Fifth, with her hand on it. The mason who turns every stone until its arrow points up. Sela's jar: the herbs were from there | Say "it goes tock", and he has no column for it, and enters it as good |
| **twelfth** | **As at home.** Two voices, three answers, a clue; one knows this | As written: Eda, Im Rae, Anka, the stone, sunrise | As written, and one more: whoever sits behind the wall (section 2). "If it is dry, I owe nothing. And what does the one with the order book have then?" | As written | The clue makes it harder: a tenth less for everybody is a tenth less of what somebody owes, and of what somebody has saved |

A clue stands in two pages (fourth: the other hour; twelfth), and in neither is it the way out. One thread runs through all of them: the man with the list has a copy of a page of yours in his coat. What comes of a page is spread over the days after it, and half of it is only seen in passing: no label, no key, one thing a day (`passing` in `sheet.ts`).

**Hands before talk.** The First, the Sixth (ring one hour with the bucket), the Ninth and Halfmountain are done by turning, carrying, climbing, painting, pegging, listening and coming back. No player hears more than 250 words in any of them; a test counts. Years are counted at the Warm Wall and on no other page.

All nine are written: **gullet** (`src/regions/stair/story/sheet.ts`), **fourth** with the first chapter (`wall.ts`), and the other seven (`asked.ts`; of the twelfth only what is new). They are not switched on: `index.ts` still has the old form, because the page code knows only three answers. Two walks through all nine can be read with `READ=suri` or `READ=harrit node tests/stairpages.test.mjs`.

Four strangers have read the two first pages, on 25 December. The first two found that nothing hung on the player's number (now Ilo's order book does). The next two would both play on, for Suri, Anka, the lamp in the granary and the fourteen, and both wanted to climb up and count: so now one can. What eight means for whoever sits behind the wall is said once, plainly, before any sum ("Done in half the time. And no sleep until then."); Teel's question about the door says whom it is about; "(Say nothing.)" is left only where silence is a deed; Hanzei confesses once.

Readers five and six read all nine, on 25 December. Both would play on, both can name everybody with something they want, and "Ask the bench. It is their bread." was what both wanted to say. What was mended after them: the hill was a test ("I saw the trap at the second step") and is now walked once, and there is a line that spares her and feeds the thirty; every true answer hurt somebody, so the garden has one that does not; both could name two of the five at the table, so now each of the five puts something from that night into your hand first (`five.ts`; how the table is played: stair-story.md, section 5a); the sprouting grain is seen before the question is asked (a sack with grass on it, a tray with white tails); the day on which the money ends has a door behind which there is no bread, and Ilo on his barge; and Hanzei can be asked who could end that law. Nobody has read it since then. The next strangers are to play it.

**When it is switched on, these go** (about 2,900 words): the talks `anka_page`, `veck_page`, `kip_page`, `ilo_first`, `sela_page`, `imrae_page`, `gant_milk`, `kip_bell`, `kip_bell2`, `nesu_page`, `lowen_page`, `kori_hill`; `REACT` for all pages but the twelfth; and in `idle` every line that hangs on how one of the eight pages was answered (`by(c, 'first', …)` and so on), because each page now has scenes of its own for that. What other talks ask of them (`said(c, 'kip_page')` and the like) moves to the scene that takes their place. Three things in them must not get lost: Nesu's straps in the drawer and the pool full of bricks (`nesu_page`), the flower on the Hat (`lowen_page`), Kori measuring the hill with her thumb (`kori_hill`). They fit into the talks that stay. The region then has about 20,000 spoken words (22,900 today, less these 2,900; the table takes about 500 more with it when it is played), and 2,900 that are called in the streets. Agreed were 18,000. One player hears between 4,000 and 8,000 of it; of the new scenes alone about 3,700, and never more than 4,900. One who asks everybody until nothing new comes may come to 11,000, where 9,000 was agreed. That is cut when the pages are switched on and it can be measured on one walk, not before.

Agreed: Min speaks once, on the day of the five granaries, and never again anywhere. The word that Dao was shown in the gorge comes back once, in one line at the Sink, when she can read (`dao_reads`; it takes the place of her line in `twelfth`).

### The first chapter: the wall asks whether it is sunny

**What one sees.** The Warm Wall in the Fourth: ovens behind it, a bench in front of it, and the whole district leans there. In the wall is a hatch for bread. Once a day, at noon, a voice behind it asks: "Is it sunny?" The bench answers, all together, without looking up: "It is sunny." They like it, and they argue about it ("It is raining." "It is raining, and it is sunny."). A hand comes out with a bun in it. A player of the delta knows that hand.

**In which hands she is.** Teel, Office of Years, on Hourwater; on his door it still says "Flour". He is a heavy man with a brass tube in his belt for looking into sacks, and says what a thing weighs and costs as other people say hello. Every noon he eats at that wall, standing, and he has never answered the question: "They do not know who is asking. I do." Whoever ran away from the army is on a list, and whoever buys the list may fetch them and keep them until they have worked it off: that is still the law. Two winters ago a man sold such a list. Two others wanted it for the salt pits. Teel paid first, with the bread money, and that winter there was no wheat in the bread. Suri costs two hundred and fifty notes, at five a month: four years and two months. Nine have gone home. "They were the cheap ones."

**His question has an answer, and he has never dared to try it.** There is one more list, fourteen names. "If I let the ones behind the wall go, what do I buy these with?" The player can say: "Ask the bench. It is their bread." Suri has said by then that they must not be told. If he asks them (`asks`), they put up their hands, and the fourteen go home. A woman whose girl was ill in that winter gets up and does not come back. For those whose bread they eat nobody puts up a hand: "They've nearly finished, haven't they?" And from then on the bench is kind to the wall, and the wall has nothing left to ask.

**Why nobody walks out.** The door is never locked. Whoever goes leaves their years to the others. Take her with you, and she comes: she sits on the bench at night, leans back, asks whether it is sunny from the other side, and works out what it costs each of the others. She goes as far as the boat, puts one foot in, and turns round by herself: "And who tells Brenn?" Teel does not write it down before the third morning. How many they are is said once, by Suri. Teel never says it.

**If the player never put her in danger** (or never finished the Magpie page): the same hatch, the same hour, another voice. "Is she still lying on her side?" The bench thinks it is the moon, or a cow. It is Harrit, third boiler of the same ship, who ran first and believes that all the others are dead. Then Teel asks the player whether the ship has a second door. One for one, that is allowed: he says first that he would fetch Suri, that she would sit there until she has paid, and that Harrit would go home tonight. The player is told plainly who is missing on his list. For the first player the pull is guilt, for the second it is a temptation. Say yes, and it happens (`stair:sold`), and Suri asks who knew about the door.

**What it has to do with the great question.** The city promises water that is not there and years that are not its own, on the same paper from the same mill.

| Last page | What becomes of whoever sits there |
|---|---|
| Dry | The notes are worth nothing, and so is every debt written in them, Teel's own to the bread money, too. That is why he can lose a list now, and could not two years ago. Teel reads it out himself and takes down the board. The door stands open, the ovens are out (that is why there is no bread that evening), and she sits on the bench in the sun and is hungry like everybody. The man with the lists is first in the queue, brings back the notes, and wants his names |
| Full | The notes have never been so good, and so is what she owes. Teel has bought the fourteen that same morning, and they will sit there, too ("You could have asked the bench." "Yes. They were all up there, dancing."); if he has asked the bench, there are two new lists, and he has to ask again |
| The level | A tenth less for everybody, and a tenth less of her years. It was enough for fourteen, now it is enough for thirteen |

Nobody is given back, and nobody goes home that day.

### What the page code needs for this

For whoever builds it; nobody has to read `asked.ts` to find it out. Switched on, a scene of these files is called like every other beat.

1. **An answer is any word** of the page's own. `Page` gets `form` and `ways` in place of `publish`, `seal`, `amend`; for the delta nothing changes.
2. **A page is settled from inside a talk:** `c.act('stair:settle:<page>:<word>')`. The code stores the word; the talk itself has stored the day (`st_d_<page>`). A page can be settled again: the fourth until it is copied, the kiln once more at the very end.
3. **One new screen, a sheet of paper.** In a talk: `yield { sheet: title, lines: [...] }`. It stays until the talk ends or the next sheet comes. `____` in a line is where the pencil goes; an empty line is an empty line. With `paint: 2` the player has a brush for two lines, and gets back the numbers of those that are gone.
4. **A scene in passing** has `pass: true` and no label: when the player comes within about eight metres of the spot its lines stand under the picture, as an overheard line does, and one walks on. One a day; that is taken care of.
5. **Questions to the world** (`ASK` in `wall.ts` and `asked.ts`) only ever ask what is so now, never how long ago it was.
6. **A wall for the finished pages** beside the Twelve Handles, on which each hangs as it was settled: with white paint on it, with an empty line, with a cord drawn on it.
7. Bearings stay, because they give the land its colour. They open the question only on the twelfth.
8. Money is not needed: seventy-seven notes in the bag are two flags.

**Page by page**

| Page | What the hands touch | What the world has to do or answer | What is saved, besides the word and the day | What is seen of it afterwards, and where |
|---|---|---|---|---|
| **gullet** read, left, sorry | nothing; the sheet with three lines is on the screen while one reads aloud | `hauled`: the barge is up. Sixteen people in the hut, who stop talking | `st_word`: Dao has been told what the word on the plate means | Her thumb on the sheet from then on. The brass plate at the head of the stairs. The sheet again, when she knows |
| **first** onions, chair, sheets | the windle on the peg, three times down and up; at night once more, or not | `stair:gate_day` begins the day: Kip gone, three waiting (Ilo's barge, a woman on a chair, two men with a tub of wet sheets). `gate_day`, `gate_shut` (all up, evening, Kip back), `gate_dark` (a boat without a lamp lies at the gate until midnight, five in it, one under a blanket) | by the gate: `st_g1`, `st_g2`, `st_g3`, who went up first, second, last (1 onions, 2 chair, 3 sheets); `st_boat`, 1 let up, 2 still there when it got light. In talk: `st_pem` the name was asked, `st_wrote` what stands in the log (1 "Nobody", 2 the truth) | Day 1: two cart tracks in the mud, if the boat was left. From day 2: ONIONS on every boat and goats on one, or a row of chairs, or everything drips. From day 4, at the Third: her chair in front of a shut shutter, or two chairs. The cart at Halfmountain, the blanket in the loft of the Ninth |
| **fourth** eight, five, burned | the pencil at noon; the pins, on one of the next two mornings; the hatch, the door to the yard | `noon` (you sit on the bench), `yard` (night, behind the ovens), `hats` (walked past all five), `rings` (standing on one of three black rings), `after` (noon on the day after the last page). The page hangs beside the hatch and can be read. `stair:sold` | `st_counted`, `st_rings`, `st_order` (Ilo has said what hangs on the number), `st_out`, `st_door` (1 told Teel nothing, 2 told him), `st_ask` (the day on which he promises to ask the bench), `st_purse` 2 and `st_notes` | Before: a sack with grass growing out of it, in Sela's door. Day 3: somebody copies it, on the bench. Day 7, eight: sacks on the quay as far as the bridge, green ones among them, the hatch shut at noon, all ovens lit at night. Day 7, five: two ovens lit. Burned: people blow out their lamps before they go in |
| **sixth** gant, self, white | the bucket: let down, fill, pull up, carry up the stair, tip; three times | `stair:ring_one` puts the loop over your shoulder, Gant sits down and sleeps. `rung`: the bell has rung four by you | `st_gantno`: he has said no | Day 1, white: seven people in front of the wall of pages. Day 3, Gant's name: six people at the bucket, talking. Itself: a boat in the lock, a string on his foot. White: a coat on him that is not his |
| **ninth** the letters of the lines that are gone (w, l, n, k), or all | a brush, over up to two of four printed lines | the page as a print, with white on it; from the back one can still read it. The number of people in the loft is 19, or 24 if the boat was let up | `st_paint`, the lines as bits | Day 2: the loft, with a new lock, or a broken ladder. Day 3: a knock at the back door. Day 4: the mill stands still, forty aprons in front of it; or, at the baths, a man with a red neck |
| **eleventh** land, water, moves | the notes, taken or left lying; the mat, which goes down by a finger while the pencil is out | a mat that gives when one stands on it, and moves as slowly as can be. Miryel's garden and Eda's wall can see each other. `stair:pear_back`: the tree is theirs again | `st_sixty`, `st_pears` (1 taken, 2 not); `st_never`, she knows it from you; `st_purse` (1 the tree bought back, 2 to Teel, 3 given back) | Moves, day 3: the young man on his stomach, with a notebook. Day 5: a letter; Eda on a chair on her wall. Land, day 4: the pear tree tied to the Thumb, with a stranger under it; day 5: three people on an empty mat; two days after the notes: the tree going up through the locks. Water, day 3: they throw you a pear; day 5: the young man in the rope |
| **kilnback** eleven, old, once, cup | the pencil; two shovels with fire, sixty steps up; the cup, to look into; the pins | `carried`. The page hangs beside the Mouth, warm. Whoever has the cup is given the look into it on the way up to the last page | `st_cup`; `st_fire` (1 she has seen the inside, 2 she has not) | Day 4, eleven: the sign down, Tull beside it, Kori asleep on the logs. Old: nine guests with a hand on the wall. Cup, next day: cups for sale, four guests in front of the fire, a snore through two walls |
| **halfmountain** house, good, arrow | the cord and up to eight pegs, set wherever one stands; a knock on the stone, anywhere: it rings, or it goes tock; Ondai, who walks along when she has seen the cord | `stair:cord` gives them. `stair:ondai_along`: she comes along, stops in front of her door (`ring_door`) and among the herbs (`ring_back`), and knocks. `line`: the cord goes from one edge of the cut to the other, and holds enough for a winter; `line_house`: her house is inside. `stair:unpeg` takes it all up again | the pegs (`st_pegs`, eight points): from the fifth day on the hill ends there. If the ground cannot be cut along any line, two ready shapes, house and back, and the nearer one is taken. `st_bed`, one knows how the stone has to lie; `st_tock` | Day 2: Sela's jar is empty. Day 5: the hill ends at the cord. Day 6, at the Fifth: a kitchen on three beams, or a mason with stones that have arrows on them and one upside down, or Ondai on a new doorstep |
| **twelfth** as at home | the pull, the stone | as written in stair-story.md; `after` | as at home | The next day at noon: a queue and an empty wall, Min in front of a shut door, Ilo in the middle of the basin; or one man on the bench |

**Places that do not exist yet:** a hatch in the Warm Wall; a yard behind it with a step, and a board beside the salt; the wall of pages; a log on a post at the First; the loft with a ladder; an edge of the hill that can move; a doorstep, a kitchen and a mason's yard in the Fifth. **People:** Teel, Harrit, Suri (the first time that one sees all of her), the man with the hat and his wife, one who copies, Brenn (only coughs), the woman with the chair, two men with a tub, a boat with five people and the small one, the young man from the guild, the three with the pear, a girl under the loft, thirty on the step (six are enough), the mason and a boy with chalk on his nose.

### Twenty-seven landmarks

Range: how near you must be to take a bearing.

| Page | Name | Old map | x, z | Range | Note |
|---|---|---|---|---|---|
| gullet | The First Post | Haul Post 1 | 95, −844 | 70 | A hand thinner than it was. Hands did it. |
| | The Swaybacked Bridge | Rope Bridge | 165, −962 | 95 | It has never fallen. Somebody asks it every morning. |
| | The Long Breath | Halting Place 4 | 331, −1198 | 80 | A hut with a crooked chimney. Everybody sits here. |
| first | The Thumb | Mooring 1 | 329, −1426 | 80 | Captains are rude about it, and tie up to it. |
| | Yes and No | Lift, public | 580, −1414 | 90 | Two tubs on one beam. People have watched it all their lives. |
| | The Ladle | Relief Kitchen | 333, −1469 | 75 | When it rains, the sign pours. |
| fourth | The Aunts | Granaries, 8 | 696, −1645 | 120 | Five of them, in hats. |
| | The Warm Wall | Ovens | 450, −1729 | 70 | Ovens behind it, and a row of backs in front. |
| | The Polite Gap | Granaries 6 to 8 | 481, −1789 | 80 | People walk round walls that are not there. |
| sixth | The Hour Bell | Clock | 575, −2001 | 140 | It hangs with its mouth up, fills, tips, and says that you are late. |
| | The Lily | Ornamental Water | 646, −1909 | 90 | Eight wooden leaves round a games board. The same game since spring. |
| | The Twelve Handles | Charter Stone | 661, −1918 | 80 | One for each basin. One is green. |
| ninth | Monday | Drying Loft 1 | 896, −2103 | 100 | The largest of seven. Friday leaks. |
| | The Stamper | Mill | 737, −2160 | 75 | It has been beating rags for ninety years. |
| | Milk Street | Channel 3 | 764, −2116 | 70 | White, warm, and not milk. |
| eleventh | The Old Bed | Island | 824, −2294 | 80 | The only garden that stays where it is. |
| | The Seasick Pear | Tree | 930, −2292 | 85 | It has leaned in every direction in turn. Excellent pears. |
| | The Lip | Weir 12 | 901, −2329 | 110 | All the weirs make a noise. This one does not. |
| kilnback | The Mouth | Kiln | −430, −1560 | 90 | It is fed before anybody else is. |
| | The Dinner Stair | Steps, 60 | −512, −1626 | 75 | One can hear who is late. |
| | Old Cough | Chimney 18 | −600, −1690 | 120 | It coughs at dusk. Something small lives in it. |
| halfmountain | The Other Half | Quarry Face | 1830, −1420 | 140 | For the rest, see downriver. |
| | Nobody's Millstone | (not on map) | 1655, −1640 | 80 | Sixty tons, round, and paid for. So it is somebody's. |
| | The Hat | Summit | 1850, −1640 | 120 | What is left of the top. They mean to take it last. |
| twelfth | The Sink | Basin 12, centre | 914, −2387 | 80 | The path goes round it. |
| | The Last Door | Gatehouse | 787, −2365 | 80 | It opens before you have knocked. |
| | Eleven Ricks | Basin 12, water | 1007, −2404 | 90 | One for every summer. Ask her who they are for. |

### Key scenes

Written out in `src/regions/stair/story/`, and described in `stair-story.md`; the drafts that stood here are gone, so that there is one text and not two. To read one walk as a player hears it: `READ=thorough node tests/stairstory.test.mjs`.

| Scene | Where it is written | What it turns on |
|---|---|---|
| The rope | `gullet.ts`, `anka_size` | "If you fall, you let go. Say it." |
| The small line | `hour.ts`, `imrae_first` | a man who shows you the lie himself, and asks you not to look |
| The meadow, and the hole | `top.ts`, `eda_meadow`, `sink` | she says "I"; the rest you hear |
| The block | `high.ts`, `nesu_block` | he signed once |
| One loaf | `turn.ts`, `table` | everybody wants to have been the one. Nobody accuses anybody. Two things are said for the first time |
| Telling Anka | `turn.ts`, `anka_told`, `anka_five`, `anka_knew` | what it costs her, once, whoever tells her |
| The page | `turn.ts`, `twelfth` | the line in print, the stone, then the people |

### What people say about the delta

One line each, after that page is done, for every answer: Anka on the flats, Sela on the tollgate, Gant on the mirror, Lo Wen on the fold, and Kip on how the atlas ended. There were twelve of these; a player who has forgotten the delta, or never finished it, hears a stranger talking about nothing, so the rest are out. None of them is said between the voice in the hole and the table. Once, Sela, on Pell's tale of the day the river smelled of toast.

### What the rope has left lying about

Between the haul and the table the rope is felt once in every basin, by a thing and never by a remark. All of them stand on the Long Stair or beside it. Only the swing and the song book have a label; the plate, the gong, the mugs, the straps on the stall and the tub just stand there. The room that this made belongs to Gant, who oils a hinge without a gate, and Nesu, who leaves the room when somebody knocks.

| Basin | Thing |
|---|---|
| gorge | the pipe from the Sink ends in the rock, its bars bent outwards; the air from it smells of hay |
| 1 | Kip's basket, with a loop of hauling rope on it |
| 2 | a brass plate at the scales: take off fifty-four people |
| 3 | a gong with a hauling knot, the only thing that nobody hits |
| 4 | fifty-four numbered mugs, sixteen of them wet, the rest with their faces to the wall |
| 5 | a swing with five loops, and "not that one" |
| 6 | the rope on Gant's bucket still has a loop, and he leans in it |
| 7 | a pair of straps, hardly worn, among the ducks on a stall |
| 8 | the largest tub: "The rope, on Sundays" |
| 9 | worn straps among the rags, kept in a drawer |
| 10 | a hauling song in the school book, the only clean page |
| 11 | the gardens lie moored on it |
| 12 | eleven ricks, tied for a mule, and the sound |

---

## 7. The rest of the hours

### Fourteen proofs

Each has a stone with one line by Orsa Pike, who surveyed this sheet a hundred years ago. **S** = the story needs it. The program solves each first; each has at least two ways.

| # | Line on the stone | Where | Idea and twist |
|---|---|---|---|
| 1 **S** | "Water finds its level." | Gullet, below the bridge | Two bowls, one pipe: lift one to fill the other. The second is over your head; ice does not spill. |
| 2 **S** | "A full boat sits lower." | under the First | A boat must pass a low arch, then stand high enough to step off. Load it; unload it inside. |
| 3 **S** | "Fire eats dust before wood." | cellar in the Fourth | Clear a door with flour in the air. Then stop the next room doing the same. |
| 4 **S** | "One hand from each is enough." | under the Twelfth | Eleven bowls, one empty. A big gift stops a wheel you need. The amend answer, in small. |
| 5 | "No stone rolls uphill." | Halfmountain, tier 2 | Prove it false: wheel, weight and rope roll one up. |
| 6 | "Cold opens what iron cannot." | Halfmountain, tier 4 | Wet the crack, freeze it, twice. A third time splits the floor you stand on. |
| 7 | "Warm air carries a sheet, not a stone." | Kilnback yard | Send a key up a shaft on a sail. Too heavy, until a second bowl burns. |
| 8 | "What is fired cannot be made soft." | chamber 5 | One brick in the wall was never fired. Listen: it alone does not ring. Water does the rest. |
| 9 | "Colour tells where it has been." | bed of the Fifth | Five pipes, two pots of dye. Find which feeds which in two tries. |
| 10 | "The wheel does not care which side." | under the Hour Bell | A door needs the wheel turned both ways, by the same water. |
| 11 | "Wind on a wet sail is wasted." | wall of the Race | Spray wets every sail. Dry one and catch the gust before the next wave. |
| 12 | "Steam climbs, and comes down as rain." | bath vault, Eighth | Fill a bowl nobody can reach: boil another, and cool the right piece of ceiling. |
| 13 | "Mud bears a patient man." | bed of the Eleventh | Stand and you sink; run and you sink faster. The plate is where you stopped. |
| 14 | "Nothing here is level." | pass road | Nine plates look flat. A bowl of water knows which one is. The bowl leaks. |

### Fourteen tales

| # | Name, place | What you do | Twist, and what stays |
|---|---|---|---|
| 1 | The Thirty-Eighth, Gullet and Eighth | Veck has 37 gaps but knots 38. Find the man | He let go in time, and nurses in Softwater from shame. He walks the rope again |
| 2 | Second-hand Soup, First | the soup has lost its taste | It was the old copper ladle, now a weathercock in Breadwater. Swap them; the soup gives more breath |
| 3 | Number Nine and a Half, Fifth | a letter for a house between two houses | The window shows at bird. She writes to herself so that the postman keeps coming |
| 4 | Lighter Than Empty, Second | a barge weighs less than nothing | The weigher shaved the stone so that hauliers' widows pay nothing. Post a widows' rate, or put it right |
| 5 | One Coin Round the Haggle, Seventh | nine traders each owe the next | One coin goes round and all are free. The last nails it to the mast |
| 6 | The Colour of Tuesday, Fifth | two dye houses claim one colour | Milk Street made it. If the pool is dug it is gone; one flag remains |
| 7 | The Important Man, Eighth | everyone serves a guest nobody dares ask | A tired barge cook. In a bath nobody can tell. The nurses knew |
| 8 | The Back Row, Tenth | why does one pupil never read aloud? | He has signed the lock log for eleven years and cannot read it. He signs your page with his own name |
| 9 | Raft to Let, Eleventh | a garden moors elsewhere every night | The owner died in spring. Neighbours move it so that the clerk still counts her. Moor it; a bench stays |
| 10 | A Cup a Night, Kilnback | someone steals cups | Sootmartens line nests with warm shards. The potters now leave one out |
| 11 | Bed Seven, Kilnback | who sleeps in the warmest bed by day? | Gant. It is the only place he cannot hear his bell. He gets it by deed |
| 12 | A Stone With Two Names, Halfmountain and First | find where a summit block went | Ondai and Anka cut their names in it at twenty. It is a doorstep. They share a bench again |
| 13 | The Late Echo, Gullet | the echo has better manners than the team | A boy in the hut answers so that they will keep calling. He becomes the caller |
| 14 | Toast, Fourth | a delta boy seeks the bakery the river once smelled of | It was the fire. Tell him or not. He stays with Sela, or goes home with a loaf |

### Three teachers

| Teacher | Bout | Move |
|---|---|---|
| **Ondai**, stone, the Hat (**S**) | she stands on tiers and never comes down | **Three Steps:** three slabs rise ahead of your run, each a metre higher; in a bout the third throws |
| **Eda**, tide, the dry floor of the Twelfth | she has one ladle of water for the whole bout | **Held Water:** a block of water, 3×3×5, stands for six seconds; swim up through it, or catch a blow in it |
| **Anka**, rope and hook, the Long Breath | she never lets the line go slack | **The Haul:** hook something heavy, set your feet and walk; it comes along |

### Four creatures

| Creature | Where | Outline and colours | What it does |
|---|---|---|---|
| **Stepling** | stairs, all day, in tens | a partridge, round as a fist, with a hedgehog's back of broad flat spines. Dun, cream; orange feet | hops up in single file, rolls down for fun |
| **Slate hog** | Halfmountain, dawn | a low heavy boar under overlapping roof slates; no legs seen. Grey, chalk; pink snout | rubs against the face; the polished stripes are the best climbing lines |
| **Sootmarten** | Kilnback chimneys, dusk | a marten's long body between two narrow swift's wings. Black, ash; ember throat | dozens spiral up out of Old Cough and show you the warm air |
| **Sill newt** | culverts, at fish | a three-metre newt with a walrus's whiskers and a back like wet timber. Dark oak, moss; yellow belly | asleep across the way; raise the water and it floats off, still asleep |

### Wrong notes (14) and small finds (90)

1. A wrong note is one thing the old map says that your eyes deny within 30 m. Look, and correct it in three words. It pays ink and one dry line.
2. Finds: 22 views with a bench, 18 camps or rooms with a story, 26 stray leaves, 24 shortcuts. 40 in the city, 10 in each other place, 20 between.
3. None within 60 m of its own kind. From each, the next small thing can be seen or heard.
4. A camp tells its story in five objects, no text. A leaf: 30 words. A shortcut: 40 seconds saved. A bench looks at something that changes.
5. Never reward lifting a stone, completing a ring, or matching a shape.

| Wrong note | Truth | | Find | What |
|---|---|---|---|---|
| "Ferry", foot pool | a restaurant now, still moored | | bench, Swaybacked Bridge | carved "sit here if you are second" |
| "Danger", Long Breath | a kettle | | bench, the Lip | faces the wrong way: towards the grass |
| "Wall, sound", First | three cats live in it | | bench, Warm Wall | warm at five, when bread goes in |
| "Eight granaries" | five, and three gaps | | camp, tier 5 | two mugs, one dusty, one used today |
| "Statue", Sixth | a very patient fisherman | | room behind Milk Street | a child's height marks, stopping at fourteen |
| "No echo", Halfmountain | it is late, not absent | | camp, sledge way | six ropes, one mended with a hair ribbon |
| "Well", Kilnback | a chimney | | room under the Thumb | a full bed, a full plate, an oar across the door |
| "Uninhabited", Eleventh | someone waves | | leaf, Second | "Weighed today: one wardrobe, one apology." |
| | | | leaf, haul post 12 | "If found, keep. If kept, sing." |
| | | | leaf, Tenth | a child's sum: "11 basins + 1 = do not ask" |
| | | | shortcut, Third | washing pole over an alley, holds one |
| | | | shortcut, Ninth | paper chute from Monday to the quay, six seconds |

---

## 8. Order of building

### Ask the engine first

1. `GroundData` gets `basins: [id, x, z, turn, length, width, level, works]`; `fresh()` reads the current level.
2. One water mesh, with a level per basin and per lock chamber (23).
3. The glider's ceiling `TU.skyTop` (230) must count from the ground. Halfmountain's rim is 262.
4. Instanced house stamps, a far crowd, basin models that load alone. A swap distance per region: 32 m here, not 62.
5. At most 20 moving colliders; other boats carry nobody.
6. The delta's general props move to the shared pack.

### First: one basin, one gate, one crowd

**Breadwater, the Fourth.** Build it whole, with one working gate, 24 people and the far crowd. The other eleven stand in place as grey models.

| Test, from the Fourth's upper wall top and the Bench | Pass | If not |
|---|---|---|
| Triangles, calls | ≤ 2.4 M, ≤ 320 | near houses from 32 to 22 m; then basin models without shadow |
| Frame on the Mac, at the user's window size | ≤ 12 ms | half the near houses in B and C basins |
| Longest load step | ≤ 4 ms | split stamps by height |
| Memory of three live basins | ≤ 90 MB | two live basins, one coming |
| Picture: Bench, small, black and white | a stranger counts ten steps, and says the top one is different | falls wider, fewer houses near them |
| Picture: quay at noon beside the delta harbour | nobody can say which is newer | mend the stamps before any other basin |
| 200 random turns of the water | nobody stuck, wet or in the air | fixed boats only |

**Measured on 25 December, in the region itself** (`tools/stair/enter.mjs`, `walk.mjs`, `keys.mjs`; Gullet, First and Breadwater dressed):

| Test | Result |
|---|---|
| Bench, noon | 2.18 M triangles, 222 calls |
| Gullet at 17 h, six views | 0.80 to 2.29 M, 139 to 248 |
| First: from the air / from the foot pool, noon and 19 h | 2.66 M, 322 and 2.74 M, 348 / 2.60 M, 318 and 2.70 M, 343 |
| First: soup square / sheds / the Second's quay | 1.26 M, 232 / 1.36 M, 256 / 2.45 M, 360 |
| Breadwater: quay noon / quay dusk / square noon | 1.64 M, 330 / 1.91 M, 372 / 2.00 M, 378 to 388, by who walks past |
| Memory, ten visits in and out | 870.3 to 871.5 MB: about 0.1 MB more each time, the same number of geometries and textures. Of 0.6 MB in four visits 0.1 was found (sheets of ground and grass), nothing of it made by the places |
| Water, 200 random turns | 0 stuck, wet or in the air; longest way out 45 s |
| Load step, middle of five visits on a busy machine | **not kept:** 54 of 3450 steps take over 4 ms, 51 of them while the people of Breadwater are made (`sk.build`), the longest 34 (at its best 13.5). The First 1.5, the Gullet 0.6 |
| On foot, with keys | the road, the landing, the towpath, both stairs, the hut, the opening, three moorings, the First on both banks, the Long Stair |
| Frame on the Mac | not tried |

**The gate at the Fifth, decided.** It holds hands and feet: a cornice over wet smooth stone, no hold on the gate (`keys.mjs`, 'the Fifth holds'). Whoever gets over it with a pillar, ice, fire or wind, or glides in, may look at the plain basins behind it and finds the way out by the wall. That is meant so; no rule in `player.ts`.

**What would change the plan.** If a frame still takes over 15 ms, lock walls get closed gatehouses; only the Bench and the Twelfth keep the long view. If a body cannot be packed under 130 KB, only Eda and Anka keep their own and one outfit goes.

### Then

| Gate | Work | Side by side | Done when |
|---|---|---|---|
| 0 | engine list above | alone | delta pictures unchanged |
| 1 | Breadwater test | ground (all, rough), kit (first 20 parts), places | table above passes |
| 2 | Eda and one wardrobe person (Sela); one outfit | people; kit and ground finish | 110 and 14 KB; told apart in black at 60 px |
| 3 | First, Sixth, Twelfth; Gullet | two place builders; people make the other twelve; story works with grey stand-ins | reach in 243 states; the way in plays |
| 4 | the eight B and C basins; Kilnback; Halfmountain | three place builders; proofs 1–4, teachers | bot plays steps 1 to 6 |
| 5 | the Long Pull; three endings | story and play; nobody else in the city | bot through all, told and not told |
| 6 | tales, ten proofs, creatures, finds, sound, music | all | one small thing a minute on every road |
| 7 | whole-region pass | one judge, beside the delta | limits, size, reading aloud |

**Who waits for whom.** Story and people need only this sheet. Places need the kit's *sizes*: grey boxes on day one. Ground freezes river, pads and basins at gate 1.
