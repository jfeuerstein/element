# The Folds: region sheet

For five builders: ground, kit, places, people, story. Folder `src/regions/folds/`; person ids like `folds.sovi`.

**In short.** Three ways go over these mountains, and somebody lives off each. The old map shows none: the sheet is folded exactly here, twice, and everybody's copy is worn through. People put a finger in the hole. At the foot of the pass stands a signpost without arms, and under it a family has waited so long that the youngest has learnt to walk.

**The sentence under everything:** *what is always folded in the same place wears through there.* It is true of the map, of a rope over a rock, of a joke that was never taken back, of a man who runs away from one story every evening. In Ropewalk they know it, and so they move everything on by a hand's breadth each month. The only house that may not move is the one that is printed.

**Numbers.** Metres, +x east, +z south, 0,0 the middle of the delta. Every number about ground, streets, ropes, ways and sight comes from `node tools/world/folds.mjs`, which reads `shape.mjs` and the levels of the Stair Country and checks itself; the plans come from `tools/world/folds-draw.mjs`. Where a number is an estimate it says *est.* Story 4.6 h, with extras 8.2 h, everything 14 h (`length.mjs`).

**Plans:** `folds.svg` (the region), `folds-ropewalk.svg` and `folds-ropewalk-cut.svg` (the town from above and cut across), `folds-pass.svg` (Letter Pass, the Teeth, the ice), `folds-teeth.svg`, `folds-loft.svg`, `folds-lamp.svg`; and four pictures projected from the data: `folds-sill.svg` (first sight of the town), `folds-lap.svg` (looking up), `folds-loft-north.svg`, `folds-loft-south.svg`.

**Changed against the first plan** (in the atlas and in `WORLD.md` since 25 December):
- **Ropewalk** moves 220 m west, to −1.84, −3.09. There the ridge has a real gap, 190 m wide, with walls of 520 on both sides. Its rocks need a hole, so the ground of the gap has fallen in: 190 × 240 m, floor at 270.
- **The Loft** moves from 2.35, −3.22 to −0.02, −3.16, a peak of 605 m between Ropewalk and Letter Pass. From the old place one sees neither the lock city nor the pass. From here one sees all three ways, the lock city, the delta and Wintermeet. Where it stood, the saddle keeps the name **the Chairs**.
- **The Post** is new: 0.741, −2.62, at the foot of the pass road. It is the sixth page and the great question. It stands 40 m over the border, on ground of the Stair Country (`gate` in the atlas), so it is there as soon as that region is, and people wait under it before there is a way.
- A new way, Ropewalk → Keel, 2.0 km.
- The Long Water runs in a slot 27 m deep below the pass (asked of the Stair Country in section 1). Its levels at the border stay as printed there.

---

## 0. One picture for each place, and whose mountains these are

### Written first; each place is built round it

Strangers who had read the delta remembered what happened to somebody, never the name of a place. So:

| Place | The picture that has to stay |
|---|---|
| **The Post** | A small boy walks round and round a signpost. When the family came, he could not walk |
| **Ropewalk** | Forty people in socks haul a house along two ropes without a sound, because an old woman is asleep in it. Her foot sticks out of the bed in the doorway. The toes count along |
| **Letter Pass** | A mother pegs up the same sentence as last year. Every spring she has changed one word |
| **The Slow River** | A man beside the ice gets up, moves his chair on by a finger's breadth, and sits down again. Good morning |
| **The Loft** | The table is laid for you. It has been since Monday, when they saw you start |
| **Last Lamp** | A man sits on a bench in the snow. When somebody comes up the road he jumps up and runs inside |

And one oddity that shows what a page can do, without a word: **Number Seven.** It hangs alone at the south end of the town, on the newest ropes there are. Nobody lives in it. Nobody hauls it. Every autumn a sack of flour is delivered to its door, because it says on the map: *Ropewalk, No. 7.*

### Teachers, and what is not here

- **Teachers:** plank roads on beams let into a cliff; bridges of three ropes; crossings where one hangs under a sloping cable, one cable there and one back; gravity ropeways that carry the harvest down and flour up by the weight of the harvest; mail on foot over glaciers; ropewalks and their coloured yarn; post mills that are turned into the wind by a tail; felt, lath and shingle, because a stone wall is too heavy to hang.
- **One family with the delta:** wrapped fronts, sashes, standing collars, split skirts over trousers. Lanterns, tea, noodles, buns. **Test:** the town from the Sill, 200 pixels wide, beside the harbour, and a stranger says that both are the same world.
- **Materials, and only these:** hemp rope, felt, lath, shingle, horn, iron, tin. Stone is what the town hangs *on*. No plaster, no carved beams, no gilding.
- **Everything is tied on.** Hats, spoons, pipes, spectacles, bread: each has its string. It is the first thing one notices and the best joke of the clothes, and it comes from the place: what falls belongs to whoever lives below.

### What we leave out, on purpose

High mountains with ropes and winds belong, in most people's heads, to living peoples, and much of it is prayer. So the sheet names what no builder may add "for atmosphere":

- strings of flags in five colours, printed squares on lines, turning wheels, stacked stones at a pass, cloth tied to trees, scarves as a greeting; slips of paper knotted to racks; monks, monasteries, chanting, horns; a holy mountain, a mountain that one must not climb;
- a bridge that a village plaits anew as a feast; carrying a house by dancing; llamas, yaks, condors; caps with ear flaps, the coat with one long sleeve off the shoulder, prayer beads, turquoise;
- real words, names or patterns; the wise old man of the mountain; porters without names who carry somebody else's story. The carriers here have names, prices and opinions.

**Letters at Letter Pass** are therefore washing: white paper folded in three, pegged by one corner with a wooden peg, on lines at breast height between posts, all of one colour, with writing inside where nobody sees it. Never tied, never high up between two peaks, never coloured, never printed.

**Nobody dead lies in the ice.** Things only. Real glaciers give back people, and real families are still waiting.

### Where it could be mistaken for something known

| Place or thing | Could be taken for | Turned away how |
|---|---|---|
| Ropewalk | *Octavia* in Italo Calvino's *Invisible Cities*: a town in a net over a gorge | ours has streets and house numbers, and is about moving house; the net is a square of 0.23 hectares, not the town. Nobody here talks about the net giving way |
| | a town of houses hung between cliffs in mist (*Misteria*, a card game); tree villages with rope bridges in films and games | no bridge from door to door: a street is a pair of ropes, and one hangs under it. No tree, no mist as a rule, no ambush |
| | the bird people's village round one rock pillar in a well-known game | three rocks, and nobody lives on them; nobody flies |
| The Loft | the mountain monasteries and flying monks of a well-known series | one untidy house on a nail, two inhabitants, no order, no bald head, no staff. Neither of them can move air. "I only live where they did" |
| The rope | hook games: *Sekiro*, *Just Cause*, *Spider-Man* | those pull you to where you look. Ours hangs, and stays |
| | *Death Stranding*: ropeways that other players use | ours are used by people of this world, by name, and some of them you would rather not have helped |
| | *Jusant*: a climb with rope and pegs, alone, for hours | we climb little, ride much, and are seldom alone |
| The Slow River | the miner found young in the salt, and his bride grown old (Hebel, Hoffmann) | no body. A post bag |
| Three ways from one post | the fairy tale of the three roads | there is no best road, and the post says nothing |

### Other mountains in other games, and ours

| They | We |
|---|---|
| up is work: hold the stick, watch the bar | up is walked in four minutes; **down is the reward**, and it is long |
| a tower at the top fills in the map | the top fills in *you*: there somebody has drawn where you have been |
| a view | a view with a question: from the Loft one sees people on the line that one left hanging |
| falling is failing | falling is allowed, soft, and somebody has to wind the stone up again |
| ice, wolves, bandits | no enemies. Three bouts, by invitation |

---

## 1. Ground

### Land

`shape.mjs`, with five things laid on it. South of the crest it follows the river as the Stair Country laid it (level + 0.6 × relief); north of it, it is as it is. From Letter Pass to the ice nothing of the Floe sheet has moved.

| Point | x, z | Height | Pad |
|---|---|---|---|
| **The Post** | 741, −2620 | 192 | 15 m round, beside the pass road |
| The Slot, road over it | 690, −2932 to 727, −2906 | 226, 224 | two rock lips, 45 m apart |
| Crest of the pass, Letter Pass | 607, −3132 | 248 | 13 |
| First sight of the ice, the ledge | 589, −3175; 650, −3240 | 248; 324 | as in the Floe sheet |
| Ropewalk, middle of the hole | −1840, −3090 | floor 270 | half axes 95 × 120, walls straight down |
| **The Sill** | −1777, −2990 | 506 | 5 |
| South door (carts) | −1840, −2966 | 418 | 12 |
| North door | −1846, −3214 | 408 | 11 |
| The Loft, its nail | −20, −3160 | 605 | 9 |
| The Chairs | 2152, −3098 | 461 | 14 |
| Last Lamp | 3946, −3112 | 482 | 24, lifted 16 |
| Foot of the Slow River | 360, −3720 | 32 | as in the Floe sheet |

**The hole at Ropewalk.** Rim 371 at the lowest, 575 at the highest; at the two walls in the west and east, where the streets end, 523 and 529. Three rocks stand in it: **the Stay** (−1882, −3046; 26 m thick at the town, top 505), **the Bread** (−1794, −3072; 30 m; 522), **the Thin One** (−1846, −3152; 24 m; 492). Below the town they get thinner by a third. Whoever looks down sees that they stand on less than they carry.

**The Slot.** The Long Water comes out from under the ice at 562, −3096 and runs 270 m between walls, up to 27 m deep, before the valley opens. The pass road lies west of it below and east of it above. So it has to cross. In winter the Slot is full of snow and mules walk over. At the end of winter it falls in, in one night, with a noise that is heard at the Post. This year that was nineteen days ago.

**The Teeth.** Sixteen rocks in a row, from the crest up to the Loft, out of a bowl of ice. Tops at 262 to 575, the tallest stands 157 m out of the ice. In between 38 to 43 m of air. Their places and heights are `TEETH` in `folds.mjs`. From the crest they are the picture of the region: a stair for somebody very large, with a small house at the top that turns.

**The Slow River.** Ice from the bowl under the Teeth to 360, −3720: 566 m from the first year to the hundredth, 80 to 144 m wide. It goes 5.7 m a year, 1.6 cm a day. Each year leaves one dark and one pale stripe. A thing that fell in at the crest nineteen years ago lies 108 m down the valley; after 61 years 345 m; after a hundred years at the foot.

### The day has a wind

Air goes up a valley in the morning and comes down in the evening. The whole region lives by it.

| Hours | Wind | Strength | What people do |
|---|---|---|---|
| 8 to 15 | from the south, "the Up" | 1; from 11 to 14 it is 2 | whoever goes north, goes now. Kites. Washing |
| 15 to 17 | none | 0 | houses are moved. Quiet |
| 17 to 23 | from the north, "the Down" | 2 | whoever comes home, comes now. The letters blow |
| 23 to 8 | from the north | 1 | |
| one day in five | one of the eight winds, all day | 3 | nobody rides across it; along it everybody does |

`wind(day, hour)` gives one of eight directions and a strength from 0 to 3, never anything between. One sees it on the tassel at every horn, on the bow of the Loft, and on every coat.

### Weather, light, colours

Two days in five clear. One in five **a sea of cloud** at 390 m: it fills the hole at Ropewalk to 30 m under the Lap, and nobody can see down. On such days children are allowed everywhere. One in five snow above 350 m, soft, without wind. One in five storm.

| Place | Light, dark | Haze, mix | Tone |
|---|---|---|---|
| The Post, the valley | [1.1, 1.0, .84], [.72, .78, .9] | d6d2b8 .4 | b7ab84 dry grass |
| Ropewalk | [1.12, 1.0, .84], [.7, .74, .88] | d2cbb0 .34 | b9ad8a rock and hemp |
| Letter Pass | [1.04, 1.0, .94], [.7, .78, .98] | cfd4cc .46 | a9a894 stone under old snow |
| The Slow River | [.96, 1.02, 1.08], [.62, .78, .98] | b9ccd0 .5 | 93aeb4 |
| The Loft | [1.1, 1.04, .92], [.68, .78, 1.0] | d8dfdc .3 | c6c2ae |
| Last Lamp | [.98, .98, 1.0], [.6, .68, .9] | aeb4bc .5 | 8d8a84, and one yellow light |

South sides are bare, with thyme and dry grass; north sides have snow from 350 up. The sky changes to that of the ice between the crest and the glacier's foot, over 900 m, as the Floe sheet wants it. **Rope is the brightest quiet thing**: new hemp `d8bb78`, a year old `b08c4e`, old `8a6a35`. One sees the age of a line from 60 m.

**The painted bottoms** (section 2) are the exception to the quiet background, and stay inside it: milk paint, weathered, no more than a third of full colour by day. At night each has one lit pane in it, and they glow.

**Plants.** Thyme, house-leek on roofs, onions in hanging boxes, one plum tree in Ropewalk, in a tub, on wheels. Larch and dwarf pine towards Last Lamp; at the Wood That Leans every trunk points south-east. On the ice nothing but red snow in spots.

**Sound.** At Ropewalk clicks: everybody clips on and off, all day, near and far; it sounds like knitting. Under it the ropes creak, slowly, like a ship. The Walk is a low hum. At Letter Pass paper. On the ice drops, and every few minutes a knock from far below. At Last Lamp, inside, thirty people who listen.

**Music.** One long tone that gets higher, held by one bowed string, never plucked: a rope that is being tightened. In Ropewalk clicks are its drum. When a line of yours is used by somebody, wherever you are, two notes.

### Ways

| Way | Length | Up, down | Run | Ride |
|---|---|---|---|---|
| Post → Letter Pass, over the Slot | 702 | 69, 13 | 1.8 min | 0.9 |
| Letter Pass → foot of the ice | 922 | 0, 216 | 2.4 | – |
| Foot → the Hinge (Floe Coast) | 474 | 0, 30 | 1.2 | 0.6 |
| Post → the Sill | 2,974 | 362, 48 | 7.7 | 3.7 |
| Sill → south door | 470 | 12, 100 | 1.2 | 0.6 |
| North door → Keel | 1,976 | 0, 401 | 5.1 | 2.4 |
| The Slot, west side → the Loft | 1,778 | 405, 0 | 4.6 | – |
| The Loft → the Sill, along the ridge | 2,200 | 130, 229 | 5.7 | – |
| Post → the Chairs | 1,891 | 321, 52 | 4.9 | 2.3 |
| The Chairs → Last Lamp | 2,443 | 156, 135 | 6.4 | 3.0 |
| Last Lamp → the Hush | 2,108 | 1, 451 | 5.5 | 2.6 |
| Soft Iron → south door | 1,773 | 387, 0 | 4.6 | 2.2 |

Found by a search that hates to climb (`walk`), not drawn; steepest places 1 in 2, there a stair is cut. Together: **the Road** 2.1 km, **the Rope** 5.2 km, **the Long Way** 6.4 km. In the story they take one day, two days, four days.

Something handmade is always in sight: a horn with its tassel every 60 m, a carriers' shelf at hip height to rest a load on every 200, a stable wall every 600. Three empty stretches get something of their own: on the way to Ropewalk a bench for two mules, 340, −2666, and a wall with a door in it and nothing behind, −640, −2846; east of the Chairs the bones of a cart that came further than anybody thought, 2990, −3330.

### Ask the engine for this

1. **Lines as things of the world.** `Line { a, b, load[], kind, by }`: 24 bytes, saved, at most 60 in the region, 12 of them the player's. Everybody may hang on one, and its shape is a formula (section 7). Collision is with the formula, not with a mesh.
2. **A town that hangs.** Houses, nets and people on a street are stored at rest; `uStreet[17]` holds sway and sag for each street, `Physics.near` asks once which street and shifts by it. No collider moves. A house that changes streets does so in one of four set scenes.
3. **Wind** by region: direction in eight steps, strength 0 to 3, readable by cloth, gliders, lines, smoke.
4. **The glider's ceiling counts from the ground** (asked by two sheets already). From the Loft it is 605 + 230.
5. **Far pictures to 8 km.** From one spot one sees four regions (section 3). Each region gives one far model of at most 20,000 triangles that lives with the core and not with the region.
6. **The page that is not asked.** Today a page is a pin with three answers. Here six pages get their answer from the world: from where you stand, which letter you hold, how deep you went, what you put on the table, which way you walked. So: `page(id).set(value)` from any scene, and a page may have 2 to 7 values. The atlas draws the sheet from the value.
7. **Two hands on one thing** (hauling, winding): a held key with a beat, for you and up to forty others.
8. **Sheets.** The hole lies on the corner of four sheets (4 and 5 across, 2 and 3 down). The town loads as one piece, by its own ring of 700 m, not by sheets.
9. **For the Stair Country:** the bed of the Long Water between 562, −3096 (211) and 736, −2870 (197) as in `WATER`; from 850, −2650 on as it is there. Its "next region" point (620, −3100) then is the height of the *road's* side, 236, and the water runs 28 m lower.

**Never stuck.** Every rim has a way down that needs no rope. The hole at Ropewalk has a stair cut into its west wall, 640 steps, used by nobody; at its foot stands a chair. No line of the story can be taken away or worn out. Whoever has used up his twelve lines gets the oldest back in his bag. `reach.mjs` runs five times: before the Crossing, and after each of its four ends.

---

## 2. Ropewalk

*Plans: `folds-ropewalk.svg`, `folds-ropewalk-cut.svg`; pictures: `folds-sill.svg`, `folds-lap.svg`.*

57 households, 217 people (*est.* 3.8 to a house). 17 streets, 1,049 m of them. No house touches another, and none touches the ground.

### First sight, as a picture

The road from the Post divides 350 m before the town. Carts go left, to the south door. Whoever walks goes up a stair to the right, and nobody says why. One comes to **the Sill**, five metres of flat rock, and the ground stops.

*Why not from the door:* the south door lies at 418, under the floors of the houses. Who stands there looks up at them. To look down on roofs one has to be higher than the ropes, and there is one spot on the south side where the road can bring one: 506, 88 m over the door.

| Part | What one sees, from eye height 507.7, looking north-west and 19° down |
|---|---|
| **Under your feet** | nothing. A stone that you kick is heard after seven seconds, softly |
| **Near, 40 to 90 m** | on the left, below you and alone, **one red house with a tall roof, on two new ropes**, over the hole. On the right the Bread, a rock as thick as a church tower is high, so close that it takes a third of the picture. Between them the backs of two roofs; on one are cabbages, on the other a girl who is mending it, tied to the ridge. She waves without looking up |
| **Middle, 90 to 170 m** | the town: five rows of roofs one behind the other, each row hanging in a curve like washing. No two roofs alike. Under them, bright, the yellow triangle of the Lap with small people on it, sitting. Under that, brown, the Old Rope |
| **Far** | the west wall and the peaks behind it in three steps, each paler than the last; over the left shoulder, 7 km away, a thread of smoke that stands still: the Cinder Coast. **The ice is not in this picture:** the Bread stands in front of it. One gets it as a present on the first streets behind the Bread (the Long Pair, the Swallow Line), through the gap in the north, flat and pale up to the sky |
| **What moves** | everything, a little, and not together |

The lines lead there: every pair of ropes in the picture runs to one of the three rocks, and the eye runs along them. Rule for the builder: nothing over 0.5 m high on the Sill, no person standing on it, and from the last step of the stair to the edge it is four paces.

**The way in from here is a line**: from a horn on the Sill to a ledge on the Bread at 484, 69 m and 24 m down, over the backs of the roofs. Whoever does not want to takes the path to the south door, 470 m, and comes in from below.

**The second sight, from the south door, upwards.** *Near:* a gate of two ropes, shoes in a row, a boy who hands out short lines. *Middle, 25 m on and 13 m up:* Number Seven from below, bare boards, the only bottom in town that nobody has painted. *Far:* behind it, over it and beside it all the others, and every one is a picture.

**The bottoms are the fronts.** A neighbour who hangs lower sees of your house its floor. So the floor is what one paints: one large plain thing on each, a kettle, a boot, a goose, a hand, a comb, faded and painted over again. Houses have numbers nobody uses; one says "I live over the Boot". In every floor is a window as large as a tray, for light from below and to see who is there. At night, from the Lap, that is the picture of the town: fifty-odd lit panes above one's head, at all heights, and each has a shadow in it when somebody walks over.

### How it hangs

**A street** is a pair of ropes, 5 m apart, thick as a thigh, from horn to horn. A house hangs under it on four iron wheels, in a frame of ash, and can be hauled along. Beside the houses, at the height of the floors, hangs a net 1.4 m wide; between two houses it widens to the whole gap, and that is the front yard. A gap is a broom's length, 3.5 m at least: that is the law of the town, and everybody has a broom.

`hang()` in `folds.mjs` works out each street as a real rope with real loads: 2.2 t to a house; hemp of 19 cm holds about 160 t (*est.*) and is asked for at most 16.

| Street | Length | Hangs on it | Belly | Pull in each rope | When the middle one leaves, the others rise |
|---|---|---|---|---|---|
| Kitchen Line | 64 m | 5 | 4.8 m | 12 t | 0.3 m |
| Upper Middle | 87 | 5 | 6.5 | 12 | 0.45 |
| Middle Line | 87 | the Long Shop and 3 | 7.2 | 16 | 0.36 |
| Cold Side | 63 | 5 | 4.8 | 12 | 0.3 |
| First from the Door | 64 | Number Seven | 3.2 | 6 | – |
| … all 17 in `STREETS` | 26 to 87 | 1 to 5 | 1.2 to 7.2 | 2 to 16 | 0.0 to 0.45 |

**So the town feels who leaves.** When a house goes, its street stands a hand and a half higher in the morning. People say it like that: *"The street stood up when they left."* One hears doors that do not close any more. That is the most useful sentence of this sheet: whatever the story takes away from Ropewalk, the streets rise, and the player walks on them.

**The hand's breadth.** A rope wears where it lies over the horn. So once a month, on a calm afternoon, every rope in town is let on by a hand's breadth, and every house goes with it. In a lifetime one comes round half the town. Children say where they were born as sailors do: "over the Thin One, in a cold year." A house at the end of its rope must be carried across to the next street: that is moving, and it needs forty people.

**What the ropes say.** In each rope runs one thread of coloured wool: whose hand it is. Basto's is green. Under the roof of the Walk hang nine more, of people who are dead, and their ropes are still up.

**The Walk.** A gallery of 140 m on beams, in the west wall at 440, under a shingle roof. In it rope is laid, and to lay rope one goes backwards. People walk backwards here all day, eight in a row, talking to the ones they walk away from.

### Five that are not like the others

Fifty-three houses come from five stamps (5.6 to 7.3 m long, 3.8 to 5.3 m high, four kinds of roof: gable, across, one slope, round). That alone would look like beads on a string. So five things break the row, one in every view:

| What | Where, floor | Size, load | How it looks | Why |
|---|---|---|---|---|
| **Two Streets**, the hall | in the fork behind the Thin One, −1843, −3178; 436 | 15 long, 23.6 wide, 7.5 high, 15 t | a tent of shingles in the shape of a slice of cake; the only thing in town that hangs on two streets at once, and so it can never be moved | kitchen, school, and in winter the bath. **The way north goes through it**: in at one door, past the pots, out at the other |
| **The Long Shop** | in the belly of Middle Line, −1866, −3093; 441 | 22 × 6.2, 7.6 t | as long as three houses, in three pieces with leather between, like a caterpillar; it bends when somebody walks through | here wheels and hooks are made. One can hear on which side they are having dinner |
| **The Reconciliation** | Shade Line, −1905, −3071; 448 | 19.4 × 6.6, 7 t | three houses that have slid together in the belly, each roof at its own angle, gutters locked, one door between them that was once a window | three sisters who had stopped talking. Nobody hauled them apart for seven years. There are now cousins |
| **Nobody Over Twelve** | alone on Goat Line, −1911, −3035; 440 | 3.4 × 3, 0.5 t | a small house that hangs crooked: it has three wheels | the fourth turns on the practice line at the Post. They lent it to somebody who was crying |
| **Number Seven** | alone on the first street from the south door, −1859, −2993; 431 | 6.2 × 5.8, 7.2 high, 3.1 t | a roof as steep as all had a hundred years ago, a stone chimney that nobody else has any more, red shutters, nothing on a string | the only house on the old map. It must not move, and so its ropes wear through at the same two places. They are new every third year. Everybody lays a day's rope for it |

**The Lap.** A net between the three rocks, 67 × 70 × 87 m, at 424, with boards along the edges. Market, washing, weddings, meetings. In the middle it hangs 2 m deep, when all are there 4 m. Children roll downhill to wherever the fattest man sits. When something is to be decided, each sits down on the side that he means, and **a cheese** is put in the middle. It rolls to the heavier side. Whoever it touches cuts it.

**The Old Rope.** Nothing else is thrown down. A hundred years of worn-out ropes lie at the bottom, 8 m deep, brown and gold, soft as hay. It is what one falls on.

### What repeats and how it stays under the limits

| Form | Shown | Triangles |
|---|---|---|
| Near house, with bottom, wheels, yard | to 36 m | ≤ 12,000 |
| Middle house | to 110 m | ≤ 1,600 |
| Far house, instanced | beyond | ≤ 140 |
| Town model (roofs, ropes as strips, lit panes) | beyond 700 m from the middle | ≤ 9,000 |

Nothing hides anything here: no streets with walls, no ground in the way. So the worst view is honest, and it is the whole town. Counted: 976 looks from every floor, the Lap and the doors, lens of 92°, nothing taken off. The dearest is from the north end of the Long Pair southwards: 8 near, 21 middle, 5 far.

| Worst spot, by sum | Thousand triangles | Calls | From |
|---|---|---|---|
| Hero | 250 | 6 | Stair sheet |
| Two talking | 310 | 12 | Stair sheet |
| Six middle, sixteen far people | 423 | 41 | Stair sheet |
| Far crowd, 120 of 140 | 17 | 2 | Stair sheet |
| Houses, the five others counted by their size | 132 | 44 | counted |
| Ropes: 34 main ropes, 400 thin lines, nets, the Lap | 150 | 18 | *est.* |
| Three rocks, four walls of the hole | 160 | 16 | *est.* |
| Yard things: pots, tubs, washing, baskets, ladders, lifts | 260 | 44 | *est.* |
| The Walk, with people walking backwards | 46 | 8 | *est.* |
| The Old Rope | 30 | 2 | *est.* |
| Landmarks | 30 | 8 | Floe sheet |
| Goats, birds | 60 | 8 | Stair sheet |
| Breath, steam, smoke | 50 | 12 | Floe sheet |
| Middle and far world to 8 km, sky, finish | 330 | 20 | Stair sheet, and two far models more |
| **Sum** | **2,248** | **241** | |
| Limit | 3,000 | 400 | |

- What is left over, about 0.7 M triangles, belongs to the **yard things** and to the undersides, not to finer roofs. From most places one looks at the town from below.
- **Shadows** are the dearest thing here, and not in this sum: sun from the side, everything thin, everything moving. Ropes and nets throw no true shadow; houses throw a soft patch onto the Lap, the nets and each other: one flat piece for each house, moved with the sun (to be tried in the first piece).
- **Moving:** sway is a sine in the shader, one for each street, at most 6 cm and 0.4° at strength 1, 25 cm and 2° at strength 3. No collider is rewritten (section 1, engine 2).
- **Inside:** Two Streets can be entered where it stands. Yessa's room and the Long Shop too. Everything else is seen through doors and floor panes.
- **Crowd:** at most 22 full people, then the far crowd. Everybody who stands on a net has a short line to the rope above: one curved strip, no simulation.

### Getting about

- **On a net** one walks and runs as on a road; it gives 0.3 m, and a run bounces. Off the edge without a jump one never falls: the short line holds, one hangs 1.2 m lower, pushes up, and is back in 1.5 s. A **jump** unclips. So nobody falls who does not want to.
- **Between streets:** eleven standing lines with a block, two for each level; ladders in the rocks, spiral, open; three lifts with a stone on the other end. From any door to any other in under 70 s (*est.*).
- **Nets to catch** hang 22 to 26 m under the streets, one below each. You fall 1.4 s, it throws you half way back up, and a rope ladder stands ready: seven seconds, and the house you fell past has something to say.
- **To the Old Rope** one has to miss the nets on purpose. Many do; on calm afternoons the children queue for it. 153 to 199 m, four to five seconds, and one is in it to the waist. Back with **the Loop**: a sling at the end of a rope, a stone goes down past you, 168 m in 14 s, and the painted bottoms come towards you one after the other. Then one sees who winds the stone up again: always the same boy, forty turns, and he says the number aloud.

---

## 3. Height

This is the region for looking down. Four rules, before any place: **height is never only a view** (one sees somebody in it); **what one sees can be reached**, and one sees by which way; **falling is soft and costs somebody else a little work**; **up is short, down is long.**

### What one sees

Checked over the land, every 10 m, the roundness of the earth left out (`sees`, `FAR`). Degrees *down* from the horizon.

| From | Sees | Does not see |
|---|---|---|
| **The Post**, 194 | nothing but valley and the end of the road | everything. That is why people ask there |
| **The ledge** over Letter Pass, 326 | north: Wintermeet 1.9 km, 9° down; Keel 1.8, 10°. South: the chimney of Kilnback, the Windharp 3.0, the quay of Saltlantern 3.7 and the water beyond, 4.5 km, 4° down. Up: the Loft, 25° | the lock city, behind its own hill |
| **South door of Ropewalk**, 420 | Soft Iron 1.1 km, 18° down; Windharp 2.9; Saltlantern 3.8; the open water, 19° wide; the smoke of the Cinder Coast 6.9 km | the lock city; the ice |
| **North door**, 410 | the ice, from edge to edge, and where it stops, 3.0 km | Wintermeet. Its glow, at night, over a shoulder |
| **The Loft**, 617 | **all of it**: the roofs of Twelvelock 1.2 to 1.5 km, 19 to 21° down, 11° wide; its Hour Bell; Half a mountain; Kilnback; Soft Iron; Windharp; Saltlantern 3.5 km, 10° down; the water; the smoke, 8.1 km. In the north Wintermeet, 2.0 km, 17° down and **33° wide**, with the dark piece in the middle. Under it the crest, the ice, the Teeth, and whoever walks there | Keel, behind a hill; the Post; Last Lamp |
| **The chair under the sail**, 725 | Keel too, 31° down, and the Hush 5.1 km | the inn. Nobody sees the inn |
| **The Wood That Leans**, 328 | Wintermeet from the side, 3.8 km, and the edge of the ice | the inn, 290 m away |

- **Two regions at once.** From the Loft one sees the long night over the ice in the north and the morning over the delta in the south, and turns round between them. The sky needs both tables in one picture here: mix by direction, not by place, from 500 m up.
- **Far things keep their lights**: Wintermeet its cracks, Twelvelock its lock lamps, the delta its harbour. Each is drawn at least 1.5 px wide.
- **The haze** may not eat it: up here it begins at 3 km, not at 400 m.

### What one hears

Sound comes with the wind and late, 3 s for each kilometre. In the morning, with the Up: the Hour Bell of Twelvelock reaches the Loft, four seconds after its hammer has struck; one can see the hammer with the spyglass. Rinn writes down all times "less four". Kilnback breathes. In the evening, with the Down: the ice groans, forty kitchens as one warm murmur, on still nights a song with a verse missing at the front. Over the Slot one hears water and does not see it. And everywhere, near: your own line, that sings higher the faster you go.

### Falling

| Where | What happens | Back after |
|---|---|---|
| Off a net or a ledge, not jumping | the short line holds | 1.5 s |
| In the belly of a line | you hang; hand over hand to either end | 2 to 8 s |
| An end that was badly tied slips | you swing on the good end, against the wall, onto the next ledge | 3 to 6 s |
| Off a street, jumping | net, half way up again, ladder | 7 s |
| Into the hole on purpose | the Old Rope; then the Loop | 25 s |
| Off the Teeth | the bowl of ice, deep snow, nine rope ends with loops hang there, each with its stone | 8 to 14 s |
| Into the Slot | water to the hip, cold, a net 40 m down the stream, steps in the wall | 12 s |
| Anywhere | the glider, always | – |

No damage, no stun on nets, snow or rope. (Today a hard landing from more than 20 m stuns for 0.9 s: on these three it does not.) `toSafe()` stays as it is, for whatever we have not thought of.

**What a fall costs** is seen, not counted. At each stone somebody winds it up again. If you fall from the Teeth often enough, a second person stands there on the next day, and then a kettle.

---

## 4. The other places

### The Post and the Slot

*Plan:* `folds-pass.svg`, lower part.

A meadow of 30 m where the valley gets narrow. In the middle a larch trunk, 3.4 m, and at its top four notches where arms were. In the war somebody took them down so that no army would find the way. They were good wood. They are all still in use: one is a shelf at Nebba's, one the lintel at Last Lamp, one a perch for the goats at Ropewalk, one the third step of a stair in the lock city. (Four small finds; each knows its direction.)

Under the trunk live forty-one people with their luggage, since the snow in the Slot fell in: carters, a doctor, a family of five, women with flour, an old gentleman with a measuring rod. They have hung up washing. There is a queue for the frying pan. Each has the old map, and each map has the hole, and most have patched it with what they had: a stamp, a bit of shirt, a drawing of where they would like to go.

**The practice line** hangs beside the camp from trunk to larch, 22 m, 2 m lower at the far end, so high that one's feet just miss the grass. Children have it in use from morning till night. Its block has a wheel that is much too good for it.

**The Slot**, 390 m further. Three ropes go over, side by side, 45 m. **One line carries you. Two carry others. Three carry a mule.** Nobody says it; one watches a mule hang there in three slings, chewing, before the third rope is taken off: it is worn through at the horn. That is why everybody waits: *without a third no mule, and without a mule no flour, and nobody goes ahead who does not know where it leads.*

### Letter Pass

A saddle 40 m wide. On the north side **the Washing**: nine lines between eighteen posts, 1.4 m high, with white letters on them, some hundred and forty, pegged by one corner. When the Down comes at five in the evening they all stand up at once, and then some go. They fly down over the ice; the wind turns at the rock below and carries most of them round and back to the hut's own doorstep. She knows that. She has never told anybody.

**Nineteen Springs** is the hut: one room built *into* the lee of a rock, one window, a table with a shelf for a leaf. Inside, on strings, the letters that have come back, by year.

### The Slow River

One walks down beside it on the east bank, over **the Scratches**: two fine lines in the rock, hand in hand, for 108 m, with a mark for each morning. At their end sits Osk. Left of him the ice in stripes. Counting is the game: a dark one and a pale one make a year, every tenth somebody has marked with a peg. Four shafts can be dug (section 8, page `slowriver`). A shaft is 7 m deep, 1.2 wide, and blue; one stands in it as in a bottle.

The ice carries the pass road. Early it is hard; from ten in the morning the top turns to porridge, water runs, and small holes get large. Every shaft lets water in: with each the road has to go round one more hole.

### The Loft

*Plan:* `folds-loft.svg`.

A house of 25 × 18 m from ship's ribs and sails, on an iron nail as thick as a barrel, at the very top. Under it a turntable of planks, round it eight doorsteps, one for each wind. The bow looks into the wind, the tail sail lies behind it, the door is under the tail. **So the way in is never where you left it,** and what one saw through a window at breakfast is not there at lunch. Inside, one large room round the nail; everything that must not turn hangs from it: the lamp, the log, the clock. Everything else goes round. Cups stand on the nail's side.

**The Log.** Whatever moves on the mountains is written down: time, number, from where, where to. On the long table the big sheet. Upstairs three telescopes on rails.

**The Sail with a Chair.** On days with strength 2 and more a kite of 9 × 5 m goes up from the tail on 140 m of line, and under it hangs a chair. 725 m above the sea. Rinn is not allowed. You are.

**The Ninth Doorstep** stands 31 m away, where no wind ever puts the door. "Eight are for coming in."

**The Teeth** begin 20 m below it.

### Last Lamp

*Plan:* `folds-lamp.svg`.

A long low house in a hollow of the highest pass, 24 × 13 m, larch logs, turf roof, one door on the west side. Behind it a stable for fourteen mules. Inside one table, eleven metres, for thirty people, a stove at each end, and one rule: *whoever comes in last tells.* Under the ceiling, in rows, hang the things that people have put on the table for it: a glove, half a wheel, a tooth, a key.

**The lamp cannot be seen.** The hollow hides it: from the west one has it in sight for the last 69 m, from the north for the last 152. Many turned round before that.

**The Bench Outside** stands on the shoulder, 70 m off. From there one sees the road from the Chairs for more than a kilometre, and the way from the ice for half a one. Dask sits there. He knows of you for three minutes before you know of the inn.

**The Wood That Leans**, on the way down north: dead larches, all bent the same way. In the gap they leave, for the first time, one sees the ice.

**Not to be taken for:** the inn at the end of the world with a hooded stranger in the corner. The corners are the warm places here, and there sit the children.

---

## 5. Kit list

*Stored* is what the pack holds, *used* how often it stands in the region (*est.* but for houses, streets and Teeth). Made in `tools/blender/props/folds/`. **Undersides are finished first**, tops second. No writing. **Colours:** new hemp `d8bb78`, a year `b08c4e`, old `8a6a35`; ash wood `b59a6c`, larch, weathered `8d8371`; shingle `7a7466`; felt `a79f8d`, oat `cbbf9f`; horn `d8c9a4`; iron `4c4a48`; rock `a99c7a`, in shadow `6f6a5c`; ice as in the Floe sheet; milk paint: brick `a4553f`, sea `56707a`, corn `c09a4e`, moss `6f7650`, plum `7a5566`, chalk `d3c7a8`.

| Part | Size w×h×d | Stored | Used | What makes it ours |
|---|---|---|---|---|
| house frame, 5 stamps, put together from the next ten | – | – | 53 | ash, open at the corners, wheels always seen |
| wall panel, felt on lath, three | 2.6×2.7 | 900 | 520 | rolled up on fine days like a blind |
| roof, gable | 6.8×1.7×5.6 | 1,100 | 14 | shingles hung on strings; they lift in the wind and lie down again |
| roof, across; one slope; round | 6.8×1.7×5.6 | 3,000 | 39 | a rail all round, for things to be tied to |
| floor with frame, painted | 6.4×0.4×5.2 | 700 | 53 | the best side of the house is the lower one |
| floor painting, nine pictures | 3.6×3 | 1,080 | 53 | one plain thing each, cut in flat shapes, not a picture file |
| pane in the floor | 0.9×0.6 | 60 | 57 | horn, lit from inside; a shadow crosses it |
| wheel head: four wheels, axle, brake | 0.7×0.9×5.2 | 1,300 | 114 | the brake is a wooden shoe, a real one |
| hanger rope with spreader | 0.1×3.4 | 180 | 228 | one coloured thread |
| door with folding step | 1×2×0.8 | 520 | 90 | the step is on a string |
| stove pipe with hat | 0.3×1.8×0.3 | 220 | 56 | a hat of tin that turns its back to the wind |
| yard set: tub, pots, hooks, broom | 3×1.4×2 | 2,400 | 60 | each thing hangs from something; the broom is 3.5 m long |
| middle form of each house (5) | – | 7,400 | – | same outline, ropes as strips |
| Two Streets | 23.6×7.5×15 | 9,800 | 1 | a slice of cake; one looks up into its ribs and sees where it was once cut open and made larger |
| Long Shop, one third, two ends | 7.4×4.2×6.2 | 5,200 | 1 | leather bellows between the pieces |
| Reconciliation: joints and gutters | 19×5×7 | 2,600 | 1 | everything that once kept them apart now holds something |
| Nobody Over Twelve | 3.4×3.2×3 | 2,300 | 1 | three wheels; the fourth corner hangs on a skipping rope |
| Number Seven | 6.2×7.2×5.8 | 6,400 | 1 | shingles nailed, nothing on strings; the chimney has birds in it |
| main rope, 8 m | 0.19×8 | 380 | 270 | three strands, one thread in each |
| rope horn in rock, two | 1.6×1.2×1.4 | 900 | 34 | worn on one side; Number Seven's worn through to half |
| net street, 6 m | 1.4×0.2×6 | 620 | 170 | a board for prams along one side |
| yard net, wide | 5×0.2×3.6 | 480 | 60 | patched with other people's rope |
| the Lap: net field, edge, corner | 8×0.4×8 | 1,900 | 52 | edges of old doors |
| catch net on springs | 14×1×9 | 700 | 17 | the springs are bent larches |
| rock ladder, stairs in a spiral, 4 m | 1.2×4×1 | 560 | 70 | steps of wheel spokes |
| stone lift: head, loop, stone | 1.4×2.4×1.4 | 1,500 | 16 | each stone has a face that somebody scratched on it, all in a bad mood |
| lift winder with handle | 1.2×1.6×1 | 900 | 16 | forty turns; notches for counting |
| the Walk, 7 m bay | 7×3.6×4 | 1,900 | 20 | hung from the wall by its own first rope |
| rope-laying carriage, tops, hooks | 2×1.4×1 | 1,700 | 3 | runs on a rail of horn |
| the Old Rope, three heaps | 14×4×10 | 3,300 | 30 | loops large enough to sit in |
| pillar rock, three | 30×240×30 | – | 3 | by code, 4,500 triangles each: rings of rock, thinner below; ledges where people have sat |
| Tooth, sixteen | 14×20 to 157×14 | – | 16 | by code, 1,800 each; all lean one degree to the south |
| block with hook, yours and others' | 0.3×0.5×0.2 | 520 | 80 | the wheel is bone; it sings |
| three-legged horn, yours | 0.8×0.9×0.8 | 460 | 12 | folds; stands on rock, ice and roofs |
| mule sling | 1.8×1.4×1 | 700 | 6 | three straps, and one for the chin |
| signpost trunk | 0.5×3.4×0.5 | 500 | 1 | four notches |
| arm of the signpost | 1.6×0.3×0.1 | 160 | 5 | found four times doing another job |
| camp at the Post: tilt, bed stack, stove, queue board | 4×2×3 | 3,400 | 7 | everyone's luggage has been turned into a room |
| practice line set | 22 m | 600 | 1 | the good wheel |
| carriers' shelf | 1.4×1×0.5 | 260 | 32 | at hip height: one leans the load on it and does not take it off |
| milestone wall, stable wall | 5×1.6×1 | 700 | 24 | lying slates, a hole for a lamp |
| plank road, 4 m, with beams | 2×1×4 | 620 | 90 | beams let into the rock; two of three are new |
| letter post and line, 5 m | 0.1×1.6×5 | 220 | 18 | pegs of plum wood |
| letter, three folds | 0.12×0.2 | 24 | 140 | white, pegged by one corner |
| Nineteen Springs | 6×3×5 | 4,600 | 1 | built round a rock that is also the back of the stove |
| ice wall with stripes, 6 m | 6×5×1.5 | 800 | 40 | one dark, one pale; the colour is a row of numbers, no picture |
| shaft with collar and winder | 2.4×2.6×2.4 | 1,900 | 4 | the winder is a mangle |
| Osk's chair; the pegs | 0.5×1×0.5 | 700 | 1 | its feet are worn slanting |
| boots, a pair, three states | 0.3×0.4×0.3 | 420 | 40 | set neatly side by side, pointing home |
| post bag; survey sledge with tube | 2.4×0.8×0.8 | 2,100 | 1 | the tube is sealed with candle |
| the Loft: hull, ribs, sails, nail, turntable | 25×12×18 | 17,500 | 1 | the ribs come from a ship that nobody can explain, up here |
| the Loft inside: table, log, telescopes on rails | 14×4×8 | 6,800 | 1 | whatever hangs from the nail stands still |
| doorstep, nine | 4×0.6×4 | 300 | 9 | each worn to a different depth; the ninth hardly |
| kite sail with chair | 9×5 | 1,200 | 1 | a dining chair, with a cushion |
| Last Lamp: house | 24×6×13 | 8,900 | 1 | the lintel has a point at one end: an arm of the post |
| Last Lamp inside: table, stoves, bunks, hung things | 22×3×11 | 9,200 | 1 | sixty objects on hooks, each a story that was told |
| lamp on its mast | 0.5×6×0.5 | 500 | 1 | one side blacked, so that it does not shine into the bedrooms |
| bench outside, with a hollow in it | 1.6×1×0.6 | 380 | 1 | worn at one end only, the end nearest the door |
| larch, leaning, three; dwarf pine, two | 5×9×5 | 4,800 | 700 | needles in three flat fans |
| rock set, scree, snow lip | – | 4,200 | 900 | |

**Stored sum: 132,464 triangles** at 4.1 bytes = 543 KB. A near house is put together from the parts above and comes to 8,000 to 12,000.

- *From the shared pack:* lantern, crate, barrel, basket, sack, jars, bench, stall, ladder, goods, handcart. *From the Floe Coast:* sledge, snow set.
- *Moving, origin at the hinge:* wheels, brakes, door steps, pipe hats, stones of the lifts, winder, block, tail sail, kite.
- **Rule for everything in town:** if it stands, it is wrong. It hangs, leans or is tied.
- **Rule for rope:** a rope always goes *over* something and is worn there. A rope that ends without a knot is a mistake; so is a knot that carries nothing.

---

## 6. People

Nine. Sovi, Basto, Nebba and Ivra get their own bodies; five wear an outfit and one signature piece of at most 14 KB. All have their own head. Main colours are at least 50 apart (sum of three channels) from each other and from everybody in the delta, the Stair Country and the Floe Coast; `folds.mjs` checks it. Skin: dark brown Nebba, Sovi; warm brown Yessa, Basto; olive Osk, Hetta; ruddy Ivra, Dask; pale and freckled Rinn. Names are ours.

| Who (build, metres) | Black shape | Face and hair | Clothes and colour | The one thing nobody else wears | Stands, moves |
|---|---|---|---|---|---|
| **Sovi**, 16, goat carrier (f, slight, 1.58) | a girl with two heads: the second is a goat's, over her shoulder | round chin, chapped lips, a scar through one eyebrow; hair in a stub that sticks up through a hole in her cap | orange jacket `e2602c`, short, crossed; sash twice round the waist and once round each thigh, for it carries her | a goat kid in a sling on her back, and it looks where she does not | one hand is always on something. On flat ground she walks like a sailor, and does not like it |
| **Yessa**, 81 (f, small, 1.50) | a bed on wheels, with a foot | broad, black awake eyes, deep creases from not laughing out loud; white plait over the edge of the bed | apricot bed jacket `f4c08c`, eleven shawls, each from somebody who thought she was cold | the bed | lies like a log. Only the foot has opinions |
| **Basto**, 58, rope master, her son (m, wedge, 1.86) | a man with a wheel of rope across his chest, in socks | heavy, brows like two brushes, bald, a moustache he twists without knowing it, three strands | forest-green long vest `2c5a2a`, bare forearms like rope | a coil as wide as he is, with nine coloured threads | goes backwards as easily as forwards. In front of his mother's house on tiptoe, 1.86 m of him |
| **Nebba**, 67, keeper of the lines at Letter Pass (f, reed, 1.70) | a thin tree with birds on one branch: pegs, all along her collar | long, laugh lines round a mouth that has stopped using them; grey hair in a knot, a peg through it | washed-out blue coat `5b86c9`, sleeves pinned up | pegs, also in her mouth: she talks round them, and takes them out when it matters | reaches up, turns, looks where the wind is, all in one |
| **Osk**, 49, once a post carrier (m, slight, 1.74) | a man who sits upright where nothing is | narrow, shaved every morning, ears that stick out under a cap; pale eyes used to counting | yellow-green post coat `c9c23a`, with a darker stripe over the shoulder where the bag hung | the kitchen chair; when he walks he wears it on his back | sits with his hands on his knees. Gets up once a day |
| **Ivra**, 70, keeper of the Log (f, reed, 1.80) | a flagpole in the wind, also indoors: everything on her hangs to one side | beak of a nose, one eye always shut; short white hair combed by weather | ice-blue long coat `b9d7ef`, starched by frost on the left | a slate on a ribbon, a speaking horn on her belt | leans, a little, against a wind that is not there |
| **Rinn**, 12, her pupil (f, small, 1.40) | a roll of paper with legs | freckles, squint of somebody who lives with telescopes, two pencils in her red hair and one lost in it | magenta jacket `d23a78`, both cuffs grey with graphite | a sheet of 1.6 m on her back | steps high, as if stairs were everywhere. She has never been on a meadow |
| **Dask**, 55 (m, barrel, 1.78) | a man on the edge of a bench, one foot ahead, like a runner | round, friendly, frost-bitten cheeks, eyes that ask you not to ask | oxblood coat `6a2420`, a scarf up to the ears | a cushion tied on behind, with a bow | sits. Then, all at once, does not |
| **Hetta**, 61, innkeeper (f, barrel, 1.66) | a jug with two handles: fists on her hips | square, grey crop, burn marks on both forearms, a mouth that waits | sea-green wrap apron `3f9a78`, dark blouse, clogs | eleven keys, each on a string of another length: she finds them without looking | goes sideways along a table faster than others go forwards |

| Who | Stands at x, z | Outfit + piece | Hand | Wants | Voice | Says |
|---|---|---|---|---|---|---|
| Sovi | 748, −2628 | own | plain | somebody to go over with who does not scream | short, over her shoulder, usually to the goat | "Hold on first. Then let go. Not the other way round. ~ I know somebody who did it the other way round." |
| Yessa | −1846, −3118 | bed jacket + bed | tide | to live in Number Seven, where nobody ever pulls | whispers, because she is asleep | "They take such trouble. I would not for anything have them know." |
| Basto | −1862, −3104 | own | stone | that nobody goes | talks about rope and means people | "A new rope stretches. That is not weakness. It has only just met you." |
| Nebba | 624, −3126 | own | plain | an answer | dry; one word a year, and then she gives it away | "It was a joke. ~ You would think that one could write that. 'It was a joke.' I have tried. It looks like an excuse." |
| Osk | 541, −3262 | `r_carry` + chair, cap | ember, cold for years | that it is still sealed | exact; mentions figures so as not to mention the rest | "One point six this morning. In July it is nearly two." |
| Ivra | −17, −3164 | own | plain | that somebody writes down *her* | short, like an entry: time, number, from where | "Ten past four. One, from below, wet. ~ That is you. Come in." |
| Rinn | −25, −3156 | `r_felt` + roll | wind | to stand on something flat | fast, asks and writes the answer down | "Were you eating there, or were you afraid? I need it for the legend." |
| Dask | 3899, −3163 | `r_felt` + cushion | stone | somebody behind him | polite to the point of violence | "After you. ~ No, please. ~ PLEASE." |
| Hetta | 3944, −3114 | `r_inn` + keys | ember | to hear something she has not heard | orders, with a pause in them for you to do it | "You were last. Sit. Eat. Then it is your turn." |

**With a name and a head from the crowd maker:** at the Post *Pirre*, 38, carter with fourteen mules; *Lubo* and *Kesse* with *Mim*, 9, *Tock*, 6, and *Bo*, one and a bit, who walks; *Doctor Sallow*, 44, who cannot look down; *Captain Shale*, 78, with a measuring rod; *Grit* and *Olla*, flour. Elsewhere *Tamsa*, 19, Basto's daughter; *Anneth*; *Halla of Dry Socks* and her son *Edo*, 5; the *Winder*, 10, who counts aloud.

### Six outfits (≤ 50 KB each, six ways to wear each)

| Id | Who | Cut | Loose pieces | Colours |
|---|---|---|---|---|
| `r_felt` | townspeople | short felt coat crossed high, sash that carries, split skirt over trousers, soft boots with a string | hat on a cord, spoon on a cord, shawl, spectacles on a cord | oat, slate, moss |
| `r_haul` | haulers, rope-layers | vest to the knee, bare arms, leather palms, thick socks, boots hung round the neck | coil, hook, sash end over the shoulder | hemp, brick, dark green |
| `r_carry` | carriers, post, carters | short jacket, leg wraps, back frame, a stick with a fork to rest the load on | tilt, lamp, tin cup, whip without a lash | ochre, plum grey, rust |
| `r_ice` | people from the glacier's edge | quilted coat, felt over the boots, dark goggles of horn | rod, pegs, scraper | grey blue, chalk |
| `r_inn` | innkeepers, cooks, travellers | wrap apron, sleeves tied up; over it, for travellers, everything they own | bowls, blanket roll, umbrella | sea green, onion, soot |
| `r_small` | children | grown-up's coat, cut off; a sash with a ring at the back, by which one can lift them | hoop, tied-on doll, one mitten | all bright |

**The string rule** is cloth, too: every loose thing hangs from the wearer by a cord, and swings. In `DRAPE` that is one new kind, a weight on a cord, used thirty times.

### Size of the region

| | KB |
|---|---|
| 9 heads × 42 | 378 |
| 4 bodies × 110 | 440 |
| 5 signature pieces × 14 | 70 |
| 6 outfits × 50 | 300 |
| Kit | 543 |
| 4 new creatures × 50 | 200 |
| Words, packed | 85 |
| Code: rope, town, wind, Log | 95 |
| Ground, streets, lists, two far models | 45 |
| **Sum** (limit 2,200) | **2,156** |

At the sizes things pack to today (head 50, body 156, outfit 85, animal 90) the same list is 2,782. If that cannot be bettered, in this order: Ivra gets an outfit instead of a body (−142), Basto shares the wedge body of the Floe Coast's Ruvan (−150), `r_ice` becomes colours of `r_carry` (−85), the soot fleas are sixty triangles by code and no animal (−90), the Loft is stored as one half and mirrored (−45), the insides of Loft and inn are put together from stock (−60), the Old Rope is made by code (−14). That makes 2,196.

---

## 7. The sag: the mountains' own way of moving

**A line stays, and it hangs.** You throw, tie, clip on, and go. Under you the rope goes down, and what it goes down you have to come up again at the other end. So a line that is level leaves you in the middle.

> **One in twelve carries you. One in twenty-five leaves you short. Level leaves you in the middle.**
> **One line carries you. Two carry others. Three carry a mule.**

It is true: every ropeway in the world is laid out by this sum. In numbers, `sag()` and `ride()` in `folds.mjs`:

- depth of the belly = length × (0.02 + 0.0004 × kilograms): under one person a twentieth, under two a twelfth, under a mule on one line a seventh.
- the block runs at 4 % loss; air holds; 16 m/s is the most.
- wind along the line acts like a slope of 1 in 25 for each step, twice that with the coat held open.

| Line | Empty | A child, 30 kg | You, 80 | You and somebody, 160 | A mule, 320 |
|---|---|---|---|---|---|
| 12 m | 0.2 | 0.4 | 0.6 | 1.0 | 1.8 |
| 20 m | 0.4 | 0.6 | 1.0 | 1.7 | 3.0 |
| 38 m | 0.8 | 1.2 | 2.0 | 3.2 | 5.6 |
| 60 m | 1.2 | 1.9 | 3.1 | 5.0 | 8.9 |

*How a ride ends, 38 m of line, you alone, a push at the start:*

| Far end lower by | Against the wind, 2 | Still | With the wind, 2 |
|---|---|---|---|
| 1.5 m (1 in 25) | short by 16 m | short by 3 | there, 9 m/s |
| **3 m (1 in 12)** | short by 10 | **there, 5 m/s** | there, 11 |
| 6 m (1 in 6) | there, 5 | there, 11 | there, 15 |
| level, coat open | – | short by 9 | there, 11 |
| 4 m *higher*, coat open, strength 3 | – | – | there, 10 |

*Short* is where you turn. Hold on there and go on by hand; whoever does not hold rolls back and settles in the middle.

So the wind has a say, in steps of 45° and never finer: along the line, half along, or across. **In the morning one goes north, in the evening one comes home.** Nobody has to work anything out: the tassel at the horn stands out towards where it is easy.

### How it differs from the hook of today

Today only Wick has a hook (`tryRise` and `mode === 'grapple'` in `src/game/player.ts`), and only while he is with you: tap, 38 m, you fly there at 24 m/s, and the rope is gone.

| | Wick's hook | The line |
|---|---|---|
| Whose | his | yours, for good, from the Post on; everybody else's too |
| Key | tap "rise" | its own key, **held**: aim, throw; let go: tie |
| Takes you | to where you look, at once | nowhere. It is a road; you go when you like |
| Afterwards | nothing | it hangs there, tomorrow too, and people use it |
| Asks | is there something to hook? | how low is the other end, how heavy am I, where is the wind |

They do not cancel each other: Wick's stays the quick one. With Wick beside you he throws your line, too, 50 m instead of 38, and ties the far end; that is his gift to the region. **A new thing in the bag must not make the old map small:** see "On wrong ground".

### The moves

| Move | How | What it gives | Numbers |
|---|---|---|---|
| **Throw** | hold the line key, aim | the hook bites wood, rock edges, iron, rope. Not snow, plaster, leaves, bare ice, or anybody | 38 m; a small ring shows what bites, green, white, none; no ring in the air |
| **Tie** | let go of the key where you stand | the near end on a horn: rock, post, ring, or your own three-legged one | 0.6 s; at once a dotted curve shows how it will hang under *you* |
| **Carry the end** | walk, ride or **fly** with it | lines longer than a throw | rope is 60 m; it runs out behind you and hums before it ends |
| **Ride** | jump on from a horn | down to the belly and up to where your speed takes you | table above; crouch brakes |
| **Hand over hand** | push the stick | out of every belly | 2.4 m/s level, 1.2 uphill, to 35°; steeper is rope climbing, 0.9. Costs a third of what rock costs; hanging still rests |
| **The change** | hold the next line before the last one ends | keeps your speed, up to 12 m/s, from line to line without touching rock. The deep part: a row of lines becomes one road | 0.25 s; missed: you stand on the horn, nothing worse |
| **Go down by weight** | hang something on: a stone, a sack, a friend | the belly is a lift. A ledge 3 m under a line is out of reach for one and not for two | 0.4 mm for each kilo and metre |
| **Stone and loop** | one rope over a block, a weight on each end | the heavier goes down, the lighter up. You are 80 | 0.8 to 5 m/s; below 5 % difference nothing moves |
| **Two on one line** | somebody clips on behind | you arrive faster and hang lower. A friend at the far end hauls you in: 4 m/s | |
| **Coat open** | glide key on the line | the wind counts double | |
| **Shake it out** | hold the line key at its end, 1 s | the far knot lets go and the rope comes home | only a line with nobody on it, and only your own |
| **Let go** | jump | you swing, drop, glide | the glider opens as always |

**Three in the bag** (five after the third teacher), **twelve standing** in the region. A line that you leave is gone from the bag. That is the choice of every crossing, small, and always the same: *take it along, for you, or leave it, for whoever comes.*

**With the four hands.** *Stone:* raises a horn where there is none, 3 m, and stays; or is the weight. *Tide:* ices a rope: 1 % loss instead of 4, and the brake holds half; or freezes a horn into snow for as long as it is cold. *Ember:* warms the air under a coat: one step of wind upwards, for 5 s. *Wind:* sets the wind on one line, for 4 s. *Plainhand* throws the hook round corners: it swings and bites from behind. Bare hands are always enough.

### What the first minute teaches

1. **0 s.** At the Post a child of six runs, hangs on the practice line, 22 m, and drops off at the end into a pile of straw. Another. Then a larger one, who sticks just before the end, because she put her feet down. Laughter. The block is pulled back on a string.
2. **15 s.** You hang on it. No text; the key is shown once, small, as everywhere. 80 kg on 22 m go down 1.1 m; the grass touches your feet in the middle, and **you see and feel the belly**: you arrive with 5.7 m/s and roll.
3. **40 s.** The girl you have just met turns the frame at the far end one notch up. Now it is level. She goes, gets three quarters of the way, rolls back, hangs in the middle and kicks. You go. You hang in the middle.
4. **60 s.** Sovi goes over the Slot, 390 m up the road, with a goat on her back, not looking. Three metres before the other side she stops, puts one hand before the other, and steps off. Everybody can see how deep it is.

After that you have a line of your own, and the third rope of the Slot is yours to carry over: *with the end at your belt, on the second line.* That is the first throw that is too long to throw.

### How one fails

Never by falling to death, always by hanging there. **Every failure is back in play in under eight seconds** on a line you can throw (table in section 3); on 60 m the belly can take 12, or you whistle and somebody pulls. The four commonest, and what tells you:

| Mistake | One sees | One hears |
|---|---|---|
| Level, or nearly | the dotted curve goes *up* at the far end, and is drawn thicker there | – |
| Against the wind | the tassel at the horn points at you | the rope is dull instead of bright |
| Too heavy: two on one | the curve is deeper; your feet are in the thyme | a low note |
| Bad hold: rotten wood, loose stone | the ring is white, not green | a click too few |

### On wrong ground

**In the region, where nothing was made for it:** every horn in the world is wood, rock, iron or rope, so the rule asks the material and not a list of places. A test in the ground checker throws 4,000 lines at random and rides them: none may end inside a rock, over the edge of the world, or behind a door of the story. Doors of the story are inside, and lines do not go through windows smaller than 1.2 m.

**Taken along,** and one will: the line stays in the bag for good.

| Where | What it can do there | What it must not | How that is held |
|---|---|---|---|
| **The delta** | from the masts of Saltlantern to the quay; over the sluice; up at the Windharp from terrace to terrace | skip a page, a seal, a proof, or the first climb of the Windharp | proofs, seals and pages already ask for hands and clues, not for places. To check: 14 spots where today height alone is the lock (*est.*; the list is the first job of whoever builds this). Where one is found, its surface is plaster |
| **Stair Country** | over basins, off the crane at Steepwater, along the gates | cross the gates of the Long Pull while it is played | in set pieces lines can be thrown and not left |
| **Floe Coast** | from mast to mast over opening streets | replace the bend: a line over First Reach | nothing near the lanes gives a hold: ice and snow do not bite. A line tied to a floe that moves goes slack or tight, and comes home |
| **Everywhere** | three in the bag, and outside the Folds only **three standing**, for a day | become a second road network | a rope left in the wet is grey the next morning and in your bag |

### Fun for hours

| Run | Length | What it asks | Good time (*est.*) |
|---|---|---|---|
| Practice line, level, coat open | 22 m | to wait for the wind | 5 s |
| The Slot and back | 2 × 45 m | it lies askew to the wind: one way it helps, one way it does not | 14 s |
| Kitchen Line to the Walk, never on a net | 210 m | six changes, one lift | 40 s |
| **Down the Teeth** | 607 m, 313 m down | fourteen changes; four gaps are nearly level | 53 s; with none caught 72; with the wind and a clean one, 49 |
| The Teeth, a goat on your back | the same | 35 kg more: deeper bellies, more speed | 60 s |
| From the Loft to the Post | 1.9 km | the Teeth, the glider, the Slot, no foot on the ground | 2.5 min |
| Round the three rocks | 240 m | against the wind on one side | 45 s |

**The Teeth are yours to build.** Three of the fifteen lines hang there. Twelve gaps are left, and twelve lines are what you may leave in the region. (The grey page says nine, not twelve: see below.) From below nothing can be thrown: they stand in ice, 100 m tall. One walks up to the Loft and *flies* the ropes down, from top to top, with the end at the belt. It takes an evening. Then it hangs there, seen from three places, and from the next day on there are small dots on it that are not you. Page `loft` is about that.

Why it lasts: the first line is about you, the second about the wind, and the tenth about who else is on it.

**Bouts.** Three, by invitation, all hanging: Sovi (a race, she with a goat), Basto (on the Lap; each step tilts it), and the Loft itself, which hits back with its own tail when it turns. No fights on the road.

### Order for a grey page, ready to give out

> **Order: the sag, in grey.** One page, as `src/spike/bend` was: `src/spike/sag/`, own folder, one file by double click, five minutes, nothing sent anywhere. Read first: this section, `ROPE`, `sag`, `ride`, `lift`, `TEETH`, `down` in `tools/world/folds.mjs`; `src/spike/bend/` for the form; `src/game/player.ts` for how he moves. Use the game's own player, camera and input. No model, no name, no word that gives the rule away.
>
> **The ground, all grey, in the order one meets it:** (1) a meadow with the practice line of 22 m and three figures who go first; a frame that can be set 2 m lower, level, 1 m higher. (2) The Slot: 45 m, 27 deep, two ropes; you carry a third over. (3) Five of the Teeth, `TEETH[10]` to `TEETH[6]`, true to size: falls of 2, 30, 26 and 12 m; two lines hanging, two for you. (4) Six grey boxes on two streets of Ropewalk with nets, a lift with a stone, a catch net, the Old Rope 60 m down. (5) A ledge 3 m under a line: too low for one, right for two; somebody stands there and can be asked by whistling.
>
> **What has to be true, tested without a picture first:** depth of the belly and end of the ride equal the tables above to a tenth of a metre and of a second; nothing ever ends inside a rock; 4,000 random lines and rides without anybody stuck; from every failure back in play in under 8 s; twelve standing lines, forty people on them, under 0.5 ms of script a frame; saved and loaded, all lines hang where they hung.
>
> **What has to be drawn:** the rope as one curve that goes down under you and comes up behind you; the dotted curve before you go; the tassel; the coat; hands that change. The rope tightens *before* you leave the horn. From the side one must see in black and white who is heavy.
>
> **Script proofs with the game's keys:** somebody who always throws level; somebody who never looks at the tassel; somebody who only goes down; somebody who builds the Teeth from the top; somebody who lets go everywhere.
>
> **Questions at the end, shown as text to copy:** What did the rope do that you did not expect? When did you know that you would not get there? Did you leave a line anywhere on purpose, and for whom? Would you go down the Teeth again now?
>
> **It is good when** four of five say the first rule in their own words after five minutes, three go back up without being asked, and one of them leaves a line for the figure behind him before the game gives a reason. **If not:** first draw the belly deeper than it is (1.5×); then take the wind out; then lines hang only between horns that we have set.
>
> **Do not:** build the town, the people, the glacier; change the player's file (say what you need); make anything that pulls one along by a key press.

### What the grey page has taught so far

It stands: `src/spike/sag/`, one file with `node src/spike/sag/build.mjs`, played by five scripts (`node tools/world/sag.mjs`), held by `tests/sag.test.mjs`. **Nobody has sat down at it yet.** What follows was learnt by building it; whether the rule is felt is for five people to say.

- **Flying a rope down works only where it falls little.** The tops are 5.8 m wide. Of eighteen ways to steer from one to the next, twelve land where it falls 0.3 m for each metre, five at 0.63, four at 0.74. Six of the fifteen gaps of the Teeth fall more than 0.7. So those six hang from the start, or get a shelf a little lower that one can land on; *nine* are left to build, not twelve. On the page the two upper lines hang and the two lower ones are the player's.
- **The first look is from the side.** One starts next to the practice line, not behind it, and sees the first small one go down, come to a stand and pull herself up before one has touched a key. Behind the line one sees a dot.
- **The game's jump key is let go, catch, and change in one.** It works because of one rule: a press in the last moments of a line means *on to the next one*, a press a little earlier does nothing worse than let him stand on the horn. Without that second half everybody who is early falls.
- **The coat needs a key of its own.** The glider's key is the key to let go. On the page it is the one for running.
- **Aim and take home share a key** and are told apart by where one looks: ahead to throw, back along one's own line to take it home. No script has ever mixed them up; people may.
- **A line over an edge ends at the edge.** One hangs under it and has to pull oneself up (0.85 s). It needs no horn, but every place where a hook may bite needs a free spot of 70 cm behind the edge.
- **The larger child says the rule from the other side.** She goes third, puts her feet down half way, then sets the frame level and hangs in the middle, on purpose, laughing. It costs one figure. Whether anybody sees it is a question for the first five.

---
## 8. Story

### What happened

**A hundred years ago** *Jory Latch* surveyed these mountains for the office in the south. He found three ways and drew all three on one sheet, and he never folded it: *"It would tear just where it matters."* The office had room for one, and asked which. He asked back: for whom? They wrote that this was not an answer. In autumn he went up once more, to look at the three with that question in his head, with the sheet in a tube on a sledge. On the crest the snow let go. He came to the inn on foot that night, last of all and without his hat, and had to explain himself. They laughed until the lamp was out. It has been the rule since then. He stayed, kept the inn for thirty-one years, and whenever a traveller asked him the best way he said: for whom?

The office printed what it had. That was his first letter from the spring: "I am lodged at Ropewalk, No. 7." The rest of the sheet stayed white, and through the white they folded it.

**Sixty-one years ago** the Crown sent forty men up to take the pass. Their map showed nothing there. They sat on the crest for nine days. In the tenth night they took off their boots, set them down in pairs with the toes pointing home, and went down in their socks, *because a man without boots cannot be sent any further.* Somebody pushed the boots into a crack in the ice, so that nobody would count them. One of the forty had frozen feet and only got as far as the inn. He was the last in. He told them that he had held the pass, alone, against thirty-nine. It is a good story, and nobody at that table has ever been obliged to tell a true one. His son is Dask, and heard it every winter.

**Nineteen years ago** a boy went down from Letter Pass with forty spoons to sell. At the door his mother said: "Do not come home until you have sold the spoons." It was a joke. At the bend he turned round and nodded. In the delta one meets him under the name of Dobb. (Not yet: until the owner has said yes, no line in the Folds calls him her son, and none says he is not. The delta's words are frozen and stay as they are.) That autumn he wrote to her that all forty were sold. The letter was in the bag that Osk, the carrier, dropped through the snow on the crest; two hundred and twelve letters. Osk said that the post was late. Then that it had been a bad year. In spring he put a chair beside the ice.

**In the war** the arms were taken off the signpost. Nobody has put them back, because nobody could agree on what should stand on them.

**This spring** the war is over, somebody in the south prints new maps, and everybody who has been waiting for that has come to the foot of the pass and is waiting there.

**What each one knows.** *Yessa* knows that the town moves her out of love and that it is the wrong direction. *Basto* knows that his daughter is going to leave; he can feel it in the rope, she steps differently. *Nebba* knows where the wind takes her letters. *Osk* knows what is in the bag, from the envelopes. *Ivra* knows about everybody who was ever a dot. *Dask* does not want to know. Nobody here is bad, and nobody is asked by anybody else.

### The great question

*Which pass do you print, and who does that ruin?*

There is no best way, and no fourth answer. The three ways go to three different places on the coast, for three different kinds of people. Whatever is printed is used by all of them.

| The arm says | For good | Who pays, by name | Met again |
|---|---|---|---|
| **By Letter Pass. One day** (the Road) | `folds.way` 1. A deck on the Slot, ash on the ice, twelve flour wagons a day. Wintermeet has a doctor by evening. Nebba's letters leave in a bag | **Hetta**: the inn stands empty, she takes the numbers off the doors. **Dask** sits on the bench in front of a dark house. **Pirre** drives in the third week when the ice is grey, because the page says one day: her mule comes down alone. Four days later Rinn's Log finds her. She keeps her life and three fingers of the left hand | Hetta at the Post with a bundle of keys, asking for work. Pirre there, too; she holds the reins with her elbow. She says: "It said one day" |
| **By Ropewalk. Two days. No animals** (the Rope) | 2. The two streets that the way uses may not be let on by a hand's breadth any more: they are printed. Tolls, stalls, a second hall. Keel gets everything that is small and dear | **Yessa**: her house hangs on Middle Line, and that is now the road. Strangers look in at the foot of her bed, day and night. **Pirre** sells fourteen mules, one after another. **Doctor Sallow** cannot do it without a shoulder to hold on to. Alone he gets as far as the Sill, every Monday | Yessa has drawn her foot in. Pirre at the Post among fourteen rings and one halter. Sallow on the Sill, with his bag, back to the edge |
| **By the Chairs and Last Lamp. Four days. Any day of the year** (the Long Way) | 3. The inn is full to the stairs. Nobody is lost any more | **Halla** of Dry Socks: Edo has a fever, and the doctor comes on the fifth day, for four is what it takes and one went by before he heard. **Nebba**: nobody passes; the lines hang empty but for hers. **Hetta** has thirty coming in at the same moment, and nobody is last: the rule is over. She gives out numbers | Halla on the stairs of the inn, with the boy across her knees. She has set off herself. They must have passed the doctor. Nebba takes in the lines and rolls them up |
| **Nothing** (the Post stays bare) | 0, and closed. The page prints a hole, with its worn edge | people go up with a finger in it. **Lubo** did. Kesse and the children went on ahead by another way, because they had agreed to meet | A lamp at the edge of the Slot. It has been filled up twice, by different people. Mim asks whether you are the one who draws |

**Nobody with a name dies by a page.** Pirre keeps her life, Edo gets well. *Lubo* is found after eleven days, by the goat, behind a stable wall on the wrong side; he does not talk about it, and puts the lamp back where it stood, for the next. (For now this stays as it is, until the owner says otherwise. The sheet is written so that nothing else changes if he does.)

**What it changes in Ropewalk is weight.** After each end some leave and some come, and the streets stand higher or lower: Road, nine houses fewer, streets up to 0.8 m higher, doors that no longer close; Rope, four houses more, and the Lap hangs so deep that the catch nets have to be lowered; Long Way, four fewer; bare, as it was. One walks over it and knows without being told.

### How the pages ask

Seven strangers read the delta. Two said they would stop if the next region again asked for one, against one, and a clever third. So: **the delta's form does not occur here at all.** Six pages, six ways of asking, none twice, agreed with whoever writes the lock city, so that nothing meets its double there. No voice a, no voice b, no list to choose from, and no clue that opens a way out.

| Page | Form | What one does | What it costs, and whom | When one meets them again | The way it goes wrong |
|---|---|---|---|---|---|
| **ropewalk** | **Your weight.** The town is asked and cannot decide: 108 want their houses printed ("a doctor who finds the Boot at night"), 108 want the rocks printed and themselves left out ("what is printed cannot move") | They sit down on the Lap, half in the north, half in the south (the two hundred and seventeenth is asleep, they say), and put the cheese in the middle. It does not move. It has not moved for eleven years. You are the only one here who weighs anything new. You walk across the net, and the cheese comes after you | *Houses:* **Basto.** No house may move any more. He goes round at night and lays his hand on the horns, where the ropes lie, always at the same place. *Rocks:* **Lubo's boy Tock** has a cough. The parcel is addressed to "Rock 3" and comes back | Basto buys hemp at the Post, more than the Walk can lay, with the money for his mother's roof. Tock stands at the signpost with the parcel. He can read the label. He is six and very proud of it | You can bring somebody. Yessa weighs forty-one kilos, and the one thing she wants is a house that never moves. Then they know that she is awake, and always was. The cheese rolls. Basto looks at the forty people in socks |
| **letterpass** | **Who it is for.** The page has one line, and that is about the pass. On Nebba's lines hang five letters that ask for it. You take one off, and what it asks for is printed | Read five letters from people who are not there. You answer one. The other four stay on the line | Each needs a different sentence. *Halla:* "Please write: half a day." The doctor sets out. In March he lies for two nights in the snow. *Dov Harrow, carter:* "Please write how long it takes when it is bad." Nine days. Nobody goes at all. *Captain Shale:* "Kindly state the width." Two metres. In autumn two men in grey stand there with a tape, and they have not come because of the socks. *Isk, 8:* "Is there a well? My brother says not. I have bet my knife." There is. She sets out to drink from it. *One without a name:* "Do not write that there is a hut. He can read." So it says nothing about a hut, and Harrow's boy stands in the fog until morning, forty metres from the door | All five, whichever you took. Halla with Edo at the inn, or on the ice. Harrow with two mules' harness and one mule. Shale comes with his rod: he measures where his father stood in his socks. Isk comes to see the well, alone, eight years old, over the pass. **Anneth**, in the room above the stable at Last Lamp, chair against the door, or no longer there | The four letters left over hang on. You pass them each time. The one from the captain sounds the most dangerous, and is not |
| **slowriver** | **How far down.** Osk needs a second one for the winder. You go down into the ice, a year at a time, and what comes up is printed. You stop when you stop | Four shafts, 19, 61 and a hundred years down the valley, and one near the top, last winter. After each he asks only: "Again?" | *Last winter:* a school reader with a name in it, Oren's. *Nineteen:* the bag. *Sixty-one:* forty pairs of boots, a name in each. *A hundred:* the tube, and in it the only map that was never folded, with all three ways. On its back stands who lives off each, by name, and one knows the names: they are the grandparents | **Osk**: they come to his chair one after another and ask whether there was something for them. **Nebba** has a letter. **Dask**, pair seventeen. **Brakka**, in the delta, if you bring her the reader. And each shaft makes the ice weaker for whoever goes over it in the Crossing | It comes out at the bottom anyway. The tube next summer, without you. The bag in eighty-one years. "The ice gives everything back," says Osk. "It is only never in a hurry about to whom" |
| **loft** | **Somebody has drawn you.** The page is finished. It is about you | Rinn has followed you for days, a dot. On the sheet are your ways, the spot where you stood for so long, every line that you left hanging, and **who has used it since.** A map needs the name of somebody who was there. You sign, or you do not | *Signed:* your lines become ways. Ropewalk looks after them, and you cannot take them down again. **Basto** sees on the sheet by which one Tamsa went, at what hour, with a small box, alone. *Not signed:* Rinn takes them down, rolls them up neatly and brings them to you. **Doctor Sallow** uses one of them every Tuesday, with his eyes shut, to a patient. **Tamsa** cannot come back by the way she went | Sallow stands where the line was. He has not understood yet; his hand is feeling for it. Basto sits on the horn that the line hung from. Tamsa works at Last Lamp, and asks who told | Whoever takes every line home finds a tidy sheet, with walks and no ropes. "That is all of it," says Rinn. "You took everything with you." Then she shows where on Tuesday somebody stood |
| **lastlamp** | **Last in tells.** Nobody asks for a page. They ask for a story | You come in last (or you wait outside with Dask until somebody comes, and in a snowstorm nobody comes). You put something from your bag on the table and tell how you came by it. What lies in your bag is what you have done in this region. The page of the inn prints what was told there on the night it was drawn | Everything in the bag belongs to somebody. A boot: **Dask** is at the table. A bit of apricot wool: **Yessa** is found out. An envelope: **Osk.** A small box that you were to carry: **Tamsa**, who is just bringing the soup. Something from the delta costs nothing here, and they say politely that it was nice | By next evening everybody in the region knows it. In each place one person looks at you differently, and one says it to the wrong person | You may tell it wrongly. Dask's father did |
| **post** | **The way you led them.** Nobody asks you anything. Forty-one people stand up and take their bundles | You walk. They walk behind you. "Where you go, we go," says Mim. "And where we have gone, everybody goes." What is on the arm afterwards is the way you took | the table above | the table above | You know all three by then, and who lives there. No list is read out at the end. The arm is in your bag (whoever has found none of the four gets Nebba's shelf; she takes the jars off it). You hang it up. Or you put it down |

**For whoever builds pages** (`landmarks.ts`, `chapters.ts`): each page keeps its pin and its three landmarks to measure; when these are done the sheet lies on the table and waits, without a question, until the world has answered. Values: ropewalk 2, letterpass 5, slowriver 0 to 4 (a set of bits), loft 2 (and how many lines), lastlamp one of up to 12 objects, post 4.

**What one is told, and what one is not.** On each place something odd shows that a page works here: Number Seven; five letters that ask for the *same* line; pegs in the ice with nothing beside them; your own name on a table in a house you have never been in; sixty objects under a ceiling; four empty notches. Nobody explains. If somebody still stands there after two visits, a child says one sentence, never two.

### The way through

| Step | What | Where | Minutes | Flag |
|---|---|---|---|---|
| 1 The Post | the hole in the map; the practice line; Sovi goes over; you carry the third rope across the Slot, and the first mule hangs in it, chewing | Post, Slot | 11 | `fo_in` |
| 2 Moving day | one hand is missing on the last rope. Forty people in socks; nobody speaks; a foot | Ropewalk | 9 | `fo_move` |
| 3 Last in | the bench, a race that is lost, the table | Last Lamp | 9 | `fo_lamp` |
| 4 The dots | the table that is laid; the chair under the sail; from up there you see that somebody has already set out, on your line, without waiting for a page | the Loft | 8 | `fo_dots` |
| 5 The Crossing | set piece | the way you take | 23 | `fo_over` 1, 2, 3 |
| 6 The arm | back at the Post, alone. The trunk, the notches, the arm in your bag | the Post | 8 | page `post` |
| 7 The third day | the first who come by the page. And one who does not | one of four places | 7 | `fo_after` |

Sum 75. With six pages of 20 (120), three proofs of 12 (36), one teacher of 10 and the road (36): 277 minutes, 4.6 h, as in `length.mjs`. Step 1 first; 2, 3 and 4 in any order; 5 needs all three, **because one can only lead where one has been**. Pages at any time, before or after; what you have done there is in the Crossing. Post last.

**Whoever comes from the ice** reaches the crest, the north door of Ropewalk, or the inn first, and comes to the Post from behind. All forty-one ask at once: "It is open? You came from there?" and pick up their bundles, and put them down again when they see that you were alone. Second openings are needed for steps 1, 2 and 3.

**The Crossing** (23 min; three of them, as decided, and beats are shared wherever the ground is shared: that saves about a third). *You asked nobody to come. They come.* Saved after each beat; a mistake costs time, never a life.

*Setting out* (3 min, for all ways). Thirteen people and two mules; the others will come after. Doctor Sallow, Pirre, Lubo, Kesse, Mim, Tock and Bo, Captain Shale, Grit, Olla, Harrow, a woman with her shawl in front of her face, and a young man with a hen. The dog stays. Mim counts, and says: fourteen. There are thirteen. She has counted you. Bo is walking.

| Beat | The Road | The Rope | The Long Way |
|---|---|---|---|
| **One** (5.5) | **The Slot.** Three ropes, two mules, thirteen people, one at a time. Pirre talks to the mules all the way over, and it is not about mules. If you never hung the third rope for good, you hold it now | **The Sill.** Pirre has come along to here, though everybody knew. She takes the packs off the mules, puts them down in a row, and turns round. She says to the grey one: "Say goodbye." He does not | **The Chairs.** Stones to sit on, as if made for it. All sit down. Captain Shale does not get up again. Somebody has to carry something for somebody, and you give out the loads with your hands: whoever carries too much is last on the next hill |
| **Two** (5.5) | **The hut, evening.** Nebba has blankets for six. There are thirteen. You hand them out. The wind gets up, and all the letters rise. Whoever has a letter on the line looks for it in the dark | **Kitchen Line.** Sallow goes with his eyes shut and a hand on your shoulder. "What is under us?" You tell him. Whatever you tell him he will tell others. On Middle Line they come past a foot, and all go on tiptoe without being asked. The Down begins: from now on you ride against it, two on a line | **The storm.** The lamp cannot be seen, and nobody believes you that there is one. Then steps, very fast, in the snow in front of you: somebody is running away from you. *That way* |
| **Three** (5.5) | **The ice, before the sun.** Your shafts are holes now, and you go round each. In the middle the grey mule stops. Ears flat. Pirre says that she is lazy. **Brakka told you about this.** Go on ahead, to show her that it is safe? Or believe her? | **Through Two Streets.** The way north goes through the kitchen, and it is dinner time. Everybody gets a bowl. A house can be put down, somebody says; nobody laughs. Then down the last line with a child on your back who has fallen asleep | **The table.** Thirteen people come in at the same moment. Who was last? They look at each other. Then Captain Shale says that it was he, sits down, and tells about forty pairs of socks. Dask is standing in the door |
| **Arrival** (3.5) | the Hinge. A woman with a pole | Keel. A bell | the Hush. From one step to the next nobody hears the others any more; they hold on to one line |

*The mule.* If you go ahead, the snow under you lets go, as it did for Oren. You hang on your own line, if you tied yourself on; if you did not, on Pirre's arm, for a while. Then all go round, twenty minutes. If you believe her, all go round, twenty minutes. The only difference is who has learnt it. Nobody comments.

At the end Mim counts again. Fourteen. On the Rope it is thirteen, and she looks round for Pirre.

### Eighteen landmarks

Range: how near you must be to take a bearing.

| Page | Name | Old map | x, z | Range | Note |
|---|---|---|---|---|---|
| post | The Post | Signpost | 741, −2620 | 90 | It points at nothing, in four directions. |
|  | The Bent Third | Bridge, 3 lines | 708, −2919 | 85 | One for you, two for you and me, three for the mule. |
|  | The First Drop | Source, presumed | 562, −3096 | 70 | It has been snow for a hundred years, and water for a minute. |
| ropewalk | Number Seven | Ropewalk | −1859, −2993 | 120 | Nobody lives here. It has a very good roof. |
|  | The Lap | (not on map) | −1841, −3092 | 90 | Sit down where you mean it. |
|  | The Thin One | Rock 3 | −1846, −3152 | 140 | Do not look down it. It gets no better. |
| letterpass | The Washing | Obstruction | 607, −3150 | 110 | White sheets, folded in three. Some of them are answered. |
|  | Nineteen Springs | Hut | 628, −3124 | 75 | One word a year. She is not a fast writer. |
|  | The Bench for Two | Viewpoint | 650, −3240 | 80 | It is one person wide. Somebody scratched "two". |
| slowriver | The Scratches | Rock, scored | 556, −3212 | 70 | A chair was here, every morning, for nineteen years. |
|  | The Hundred Stripes | Ice | 430, −3500 | 130 | Dark for summer, pale for winter. Count from the top. |
|  | The Sledge That Waited | (not on map) | 352, −3690 | 75 | It set out a hundred years ago. It is nearly there. |
| loft | The Loft | House, facing SW | −20, −3160 | 140 | It was, that day. |
|  | The Ninth Doorstep | Entrance | 0, −3136 | 60 | Eight are for coming in. |
|  | The Sail with a Chair | Balloon, hostile | −24, −3236 | 130 | It has a cushion. How hostile can it be? |
| lastlamp | Last Lamp | Relay Station 9 | 3946, −3112 | 140 | You will see the light when you are there. |
|  | The Bench Outside | Bench | 3897, −3161 | 70 | Warm at one end. |
|  | The Wood That Leans | Timber | 3900, −3400 | 100 | They all heard the same wind. |

*(The bench on the ledge was a small find of the Floe sheet. It is a landmark here, and there a camp stands in its place.)*

### Key scenes

**The hole.** `*mim`, the Post, first meeting; opens step 1.
```
yield '*A signpost without arms. Under it people sit on their luggage. They have been here long enough to hang up washing.';
yield '~t You have a map. ~w Everybody has a map.';
yield '*She holds hers up. Where the folds cross it is worn through. She puts a finger in the hole and wriggles it.';
yield '~j That is where we live now.';
const i = yield ['(Hold yours up beside it.)', 'How long have you been waiting?'];
yield i === 0 ? '*There is a hole in yours, in the same place. You look at each other through both.' : '~w Bo could not walk when we came. ~d Now he walks round the post.';
yield '~q Which way do they go? The arms. ~w Somebody took them off, so that the soldiers would not find it.';
yield '~D We are not soldiers. ~d We told it that.';
```

**Moving day.** Ropewalk. You take the last hand's breadth of a rope. Nobody speaks. The only sound is hooks, forty at a time. Sets `fo_move`.
```
yield '*The house goes on by the width of a door. In the doorway stands the end of a bed, and out of the bed sticks a foot.';
yield '*The toes are counting along.';
yield '*She is eighty-one, and wide awake. She puts a finger on her lips.';
const i = yield ['(Put your finger on yours.)', '(Whisper.) You are awake.'];
yield i === 0 ? '@yessa ~w Good. ~y You can keep your boots on, too.' : '@yessa ~w Since the first time. ~d Eleven years. They are so careful.';
yield '@yessa ~w That is my son, in front. ~D He has taken his boots off.';
const j = yield ['Where are they taking you?', 'Where do you want to go?'];
yield j === 0 ? '@yessa ~w North. ~d Every year. He thinks that the door keeps me awake.' : '@yessa ~w To Seven. ~D Nobody has ever pulled Seven.';
yield '@yessa ~D Do not tell him. ~d It is what he does instead of saying it.';
yield '*In the morning the street stands a hand and a half higher.';
```

**One word a year.** `*nebba`; the hut. Sets `fo_nebba`.
```
yield '*She takes a sheet off the line and pegs up another. They say almost the same.';
yield '*"Do not come home until you have sold the spoons." There are eighteen more below it. This year\'s says: "Do come home. We have spoons."';
const i = yield c.f.t_dobb ? ['Who is it for?', 'I know a man with forty spoons.'] : ['Who is it for?', 'Does he answer?'];
if (i === 0) { yield '~D My son. ~d I made a joke at the door. He turned round at the bend and nodded.'; return; }
if (!c.f.t_dobb) { yield '~y He is not much of a writer. ~d Neither am I.'; return; }
yield '*She goes on pegging. She pegs the same corner twice.';
yield '~D Is he thin?';
const j = yield ['He sells baskets now.', 'He still has all forty.', 'He thinks you meant it.'];
yield j === 0 ? '~y Baskets. ~D ...Is he good at it?' : j === 1 ? '~D All of them. ~d Oh, you stupid boy.' : '*She takes the pegs out of her mouth, one by one, and lays them down in a row.';
yield '~D Do not tell me which town. ~d I would have to decide something.';
```

**A finger's breadth.** `*osk`. Sets `fo_osk`; opens the winder.
```
yield '*A man in a kitchen chair, beside the ice. He gets up, moves the chair by a finger\'s breadth, and sits down again.';
yield '~w Good morning. ~n That was today\'s.';
const i = yield ['What are you waiting for?', 'You moved your chair.'];
yield i === 0 ? '~w A bag. It is just there. ~n It comes out at the bottom. ~d In eighty-one years.' : '~w It moves. I keep up. ~n One point six.';
const j = yield ['What is in it?', 'Why does nobody dig?'];
yield j === 0 ? '~n Two hundred and twelve. ~d I know most of the envelopes.' : '~n It takes two. One has to wind. ~D And then one has to say what for.';
yield '*The marks of the chair go back along the rock, as far as you can see. They are very even.';
```

**The one from Monday.** `*rinn`, `@ivra`; the Loft. Sets `fo_dots`.
```
yield '*A long table. One place is laid. The soup is hot.';
yield '@ivra ~n Ten past four. One, from below, wet. ~w That is you. We laid it on Monday.';
yield '~j You are much bigger!';
yield '*Before her lies a sheet with a thin line on it. It starts at the bottom edge, and wanders.';
yield '~t You stood here for a long time. ~q Were you eating, or were you afraid?';
const i = yield ['Eating.', 'Afraid.'];
yield '*She writes it down. She writes small, and does not look up.';
yield '~t That is your rope. ~s And these are the others.';
yield '~s Tuesday, one, slowly, with a bag. He stops in the middle every time. ~w Ivra says he has his eyes shut. ~r One cannot see that from here.';
yield '@ivra ~n One can.';
yield '~s Thursday, at night, one, from the town. Quick. With a small box. ~d I left the end of the line open. She has not come back yet.';
```

**After you.** `*dask`, the bench; then the table. Sets `fo_lamp`.
```
yield '*A man on a bench. Beside him lies a great deal of snow. On him there is none.';
yield '~w After you.';
const i = yield ['After you.', '(Sit down beside him.)'];
yield i === 0 ? '~s No, please.' : '*It is warm at this end. He moves over. ~ He moves over very little.';
yield '*Far down on the road somebody coughs. He has heard it before you.';
yield '~! Somebody is coming. ~s PLEASE.';
yield '*He is through the door before you are on your feet. Inside, it goes quiet.';
yield '@hetta ~s You were last. ~w Sit. Eat. ~n Then it is your turn.';
yield '@hetta ~w Put something on the table. ~n Whatever you have with you. We want to know how you came by it.';
```
It was the wind that coughed. Nobody else comes that night.

**Pair seventeen.** `*dask`, after the boots have come up; the bench, by day.
```
yield '*He has the boot on his knees. He has cleaned it.';
yield '~D His name is in it. ~d In his own writing. He made his D like that.';
const i = yield ['I am sorry.', '(Say nothing.)'];
yield '~D Thirty-nine others. ~d They all went home and told somebody, I suppose.';
yield '~q Is it worse?';
const j = yield ['Than holding the pass? No.', 'I do not know.'];
yield j === 0 ? '~D You did not hear him tell it. ~d He cried at the same place every time. I thought, that is where it was dangerous.' : '~d No. ~D He cried at the same place every time.';
```
From that evening on he goes in last. He has not told it yet. They wait.

**The third day.** One of four; the player goes there because the way leads there, not because of a pin. Here the Long Way: Last Lamp, the stairs. Nobody jokes in these.
```
yield '*There is no room at the table. On the stairs sits a woman with a boy across her knees. He sleeps with his mouth open.';
yield '@halla We started on Monday. ~d It says four days, and it is four days.';
yield '@halla The first night he was warm. I thought, good, he is warm.';
const i = yield ['Is there a doctor in the house?', '(Sit down on the step below.)'];
yield i === 0 ? '@halla He went over on Sunday. To us. ~d We must have passed him.' : '*After a while his feet are in your lap. They are very hot.';
yield '@halla ~q Do you know how far it still is?';
```
*What becomes of Edo* is decided by nobody at the table. Three visits later he sits there and eats, thin, and Halla has a grey streak; the ward in Wintermeet has got four beds, and four days between it and the next. The Road would have been one.

**The arm.** `REACT.post`, one line each, some days later, where they are.
```
road: ['@mim ~w It is quite heavy, an arm. ~n Where shall I hold it?', '@nebba ~d Forty wagons. They wave. ~D Not one of them has stopped.', '@pirre It said one day. ~D It was one day, twenty times.'],
rope: ['@basto ~D They have asked me to leave these two where they are. ~d For good. ~D I said yes. They were so pleased.', '@sallow ~D Is there another way? ~d No. I only thought that you would know.', '*A foot is drawn in under a blanket.'],
long: ['@hetta ~D Number thirty-one, please. ~d ...They came in all together. I do not know who was last.', '@nebba ~w I have taken the lines in. ~d The wind was asking for them.', '@ivra ~n Every hour eight. Same place. Same pace. ~D One need not look up.'],
bare: ['@mim ~q Are you the one who draws?', '@rinn ~s Tuesday. One, from below, with a lamp. ~d It stops here. ~D Perhaps he is eating.', '*A lamp stands at the edge of the Slot. It is full. Somebody has turned the wick down, to save it.'],
```

### What people say about the delta

One line each, after that page is done.

| Delta page | Who | Publish / Seal / Amend |
|---|---|---|
| harbour | Osk | "Port Vigilance. I would not send a card there." / "Saltlantern. Two Ls. It was mostly spelt with one." / "Two names. Then one needs two bags." |
| flats | Dask | "A road over the mud. So one can be first." / "No road printed. Then nobody arrives last. I like that." / "*When*, and not where. ~ The next one comes at six." |
| magpie | Hetta | "The whole crew is on the map. Did anybody let them sit down first?" / "A wreck, it says. We had one of those in room four." / "Two doors. In winter one wants one." |
| terns | Nebba | "Lines in the fields. Do they come back?" / "No lines. Then how do they quarrel?" / "It says who planted it. ~d I would have signed mine. He knows the writing." |
| tollgate | Basto | "Through the mountain. And what holds it up? ~ Rock is only a rope that has stopped." / "Over the top, then. They will want rope." / "Lessons at a gate. Can they do knots?" |
| mirror | Yessa | "They queue for a lake. I can see one from my bed, if I am parked well." / "Only a lake. ~w Of course." / "Opening hours. I have those too. They think that I am asleep." |
| fold | Rinn | "You found a whole valley? ~ We knew the smoke. Ivra said, do not write that down." / "You left it white. ~w So did we." / "A letterbox. How big? If it is red one can see it from here." |
| windharp | Ivra | "All the stairs, printed. Then they will come." / "Unclimbable. One writes that about somebody one likes." / "Bring something down. Good. Everybody only ever brings something up." |
| `c.f.fin` 1, 2, 3 | Sovi | "You were in the paper. She ate it." / "They say you left something out. She says so too." / "You wrote on it yourself. With a pencil! ~r She does not like pencil." |

**Guests from the delta.** *Dobb*, if Nebba's letter has been carried down to him: he comes up on the last day of the region, in the evening, with the wind against him, and sits at the Post until it is dark. Whether he goes on is his affair; the player sees it from the Loft, as a dot, and Rinn asks who that is. *Brakka* leads the first mules, if the Road is printed, and stops at one place, where nothing is, and takes off her hat. *Tenpa*'s five pages stand in the Log: "Five sheets of paper, very high, going out to sea. Nobody we know." *Una* sends Doctor Sallow a line: "Look at the horizon, not at your feet. If there is no horizon, sing."

---
## 9. The rest of the hours

### Ten proofs

Each has a stone with one line by Lim Ossa. **S** = the story needs it. Bare hands are always enough; the program solves each before a person sees it. All ten are about weight, wind or time.

| # | Line on the stone | Where | Idea and twist |
|---|---|---|---|
| 1 **S** | "What goes down pays for what goes up." | south door of Ropewalk, the goods lift | Stones of 30, 50 and 80, a rope over a wheel, and you, 80. The stone of 80 has to go up. It is as heavy as you, so nothing moves: you need the smallest one in your arms. Then it is up, you are down, and the 30 has to follow you |
| 2 **S** | "A long rope forgives." | the Slot, west lip | A rope that is pulled tight breaks its old horn out of the wall. Let it hang deeper and the horn holds, but now one hangs in the water. Three horns, three depths. The one that holds is not the strongest, it is the highest |
| 3 **S** | "The door is where the wind has been." | under the Loft | A small house like the large one, on a small nail, with a real sail. It has four rooms and one door. Turn it with flaps so that the door comes to the step with the key; it goes on turning while you are inside |
| 4 | "Ice keeps the order." | the Hundred Stripes | Five things lie in five stripes. Put five people in the order in which they came over. One thing lies much too deep for its year: it fell into a crack. Which? |
| 5 | "The lowest place is not always the middle." | the Lap, under the boards | A ring runs free on a rope and rings a bell where it comes to rest. There are three bells. You hang weights; the ring goes to the heavier end, but only so far |
| 6 | "Dark sinks. Pale stands." | the ice, by day | Ash on ice melts a hole; a pale stone shades its spot and in the end stands on a stalk. Make a stair of six out of a flat field. It takes a day, and one sits beside it or goes away |
| 7 | "Up there is another wind." | the Chairs | Three kites on three lengths of string pull in three directions. Send each letter to its shelf. Two strings have to be the same length, and then they tangle |
| 8 | "The wall answers late." | the west wall of the hole, on the stair | A latch that opens when two knocks fall together. You have one hammer. The far wall is 190 m away and answers after one second |
| 9 | "Two hold what one can only pull." | the Walk | Needs somebody at the other end, anybody. The child from Nobody Over Twelve is too light, Captain Shale too slow, the goat pulls back. All three can do it, each otherwise |
| 10 | "Trodden snow stays." | the Wood That Leans | The wind has blown the loose snow away, and the old footprints stand up like small tables. Six people went here, one came back. Walk only on his |

### Seven tales

| # | Name, place | What you do | Twist, and what stays |
|---|---|---|---|
| 1 | Forty Pairs, from the ice to four regions | carry boots home by the names in them | At the last door sits the man himself, eighty-one, in socks. He asks about the laces. If you left the boots in the ice, one pair waits at the foot of it, the first to come out by itself: his. *Stays:* forty hooks at Last Lamp, one of them with a boot |
| 2 | The Fourth Wheel, Ropewalk | fetch the wheel back from the practice line, so that Nobody Over Twelve hangs straight | It hangs straight, and now nothing rolls. They hold a meeting and ask you to take it away again. One of them has just turned thirteen and has to go home. *Stays:* the house, as they want it |
| 3 | Forty Turns, the Loop | the boy who winds the stone counts, and he is at 31,860. At a hundred thousand his father will be back, his father said | He has been past it once, and has begun again. You can wind for a while. You can also fall less often. *Stays:* a second handle; whoever comes by gives it ten |
| 4 | Eleven Shawls, Ropewalk | Yessa is too hot. Take the shawls back to those who gave them, and do not say why | Each is pleased that she is warm enough, and starts on a new one. *Stays:* on every third house of the town a shawl somewhere: over a pot, a goat, a broken pane |
| 5 | The Ship on the Peak, the Loft | whose ribs are these? The marks lead to Keel | She was the worst boat Keel has ever built: she turned her bow into the wind by herself and could not be talked out of it. For a ship that is a fault. A couple carried her up in four hundred pieces. *Stays:* her name over the door, wherever that is |
| 6 | Backwards, the Walk | lay a rope with Basto, 140 m, walking backwards, talking | He puts a tenth thread in, a colour he does not explain, and gives you the rope at the end: "For whoever goes down somewhere." *Stays:* it hangs at a window over the stable of Last Lamp. Tamsa knows the hand. If you signed Rinn's sheet he is the one who hangs it there, and does not knock |
| 7 | The Goat Called No, everywhere with ropes | bring Sovi's goat back to its owner in Keel, over everything there is | It does not want to. It is the third time that Sovi has taken it back; it is always home before her. The owner sees you come and shuts the door. *Stays:* it stands on the highest thing in sight, wherever you are, and looks down |

### Three teachers

| Teacher | Bout | Move |
|---|---|---|
| **Sovi**, plain, the Slot (**S**) | a race on two lines side by side, she with the goat | **The Change:** take hold of the next line before the last one has ended. Anywhere: from the glider to a mast, from a mast to a lift, from Ilko's sledge to a door |
| **Basto**, stone, the Lap | on the net, in socks. Each step tilts it, and he weighs a hundred and ten | **The Heavy Foot:** one stamp counts as three of you. A net throws up whatever lies on the other side; so does a plank, a punt, an ice floe |
| **Ivra**, plain, on the roof of the Loft, strength 2 | she stands still, and the house does it for her: the tail comes round every nine seconds | **The Lean:** open the coat standing up. A gust takes you 6 m up or 14 m along. And two more lines in the bag, five in all |

### Four creatures

| Creature | Where | Outline and colours | What it does |
|---|---|---|---|
| **Splice** | in the Old Rope, on every rope at night | a marten as long as an arm, tail longer than itself and ringed like laid rope, hemp and rust | runs along the *underside* of ropes. Steals the coloured threads. In its nest one finds all nine, and a tenth |
| **Peg birds** | lines, in rows of thirty | small, slate, round, with a pale beak split like a clothes peg; always one wing apart | when somebody rides below they hop up one after the other as he passes, a wave of birds. They pull pegs; Nebba speaks to them by numbers |
| **Tablecloth** | the Thin One; in the evening on the Down | flat and square, a cloak with a small worried face at one corner, fur in checks of oat and brick | glides across once a day and hangs itself up to sleep, on the first line it sees. One of the blankets out there is looking at you |
| **Soot fleas** | the ice, by the ten thousand | black specks on white that hop; one shape, instanced | gather where the ice is warm and wet: over a hidden crack there is a grey line that moves. Whoever has seen it never needs to be told |

No wolf, no eagle, no beast of burden with long hair. The mules are mules, and have names.

### Wrong notes (10) and small finds (70)

A wrong note is one thing the old map says that your eyes deny within 30 m. Look, and correct it in three words.

| Wrong note | Truth | | Find | What |
|---|---|---|---|---|
| "Ropewalk: one house" | fifty-seven, and that one empty | | bench, the Sill path | behind a wall, looks at nothing. On it: "For those who do not want to look" |
| "Stream" (the Slow River) | come back in a year | | bench for two mules, 340, −2666 | hip height for a mule. Rubbed smooth at two places |
| "Rock 2, rock 3" (rock 1 is missing) | the Stay. They thought that it was the mountain | | camp, under the first Tooth | a tent for one, and two cups |
| "Balloon, hostile" | a chair with a cushion | | camp, in the wall of the Slot | a dry shelf with a mattress for a mule |
| "House, facing south-west" | wait | | room, behind the Walk | every knot there is, on a board, with names; one hook is empty |
| "Road, passable" (to the Chairs) | the cart lies there | | leaf, in a letter shelf | "Dear Sir, there is no pass. Yours from the top of it" |
| "Good water" (Nineteen Springs) | it is called that because of the years | | leaf, in the Old Rope | a page of somebody's copybook: "I must not jump. I must not jump." |
| "Echo" (the hole) | the Winder, who repeats things | | leaf, under the inn's table | "He told it differently last time" |
| "Edge of the paper" | walk on | | shortcut, Two Streets to the Lap | the slide for potato sacks, four seconds |
| "Uninhabited" (the Slot) | forty-one, since the thaw | | shortcut, back of the Loft | the old rudder, still turns, still leads down |

1. Finds: 14 benches with a view, 12 camps or rooms with a story, 22 stray leaves, 18 shortcuts, 4 arms of the signpost. 24 in Ropewalk, half of them on undersides; 8 each at Post and Slot, Letter Pass, ice, Loft, inn; 6 on the ways.
2. None within 60 m of its own kind, except in Ropewalk, where it is 60 m *or* 15 m of height.
3. A camp tells its story in five objects, no text. A leaf: 30 words. A shortcut: 40 seconds saved. A bench looks at something that changes.
4. A find that can only be reached by a line can be seen from where one would tie it.

---

## 10. For the ice coast: its seven pages, read with the same eyes

The order speaks of nine pages; the sheet of the Floe Coast has seven (nine is the number of its people). They were written in the delta's form, all seven: one voice, another voice, and a third answer for whoever finds the clue. After the seven readers that is what they would stop for, twice over: the third answer is the clever one each time, and hardly anybody who is hurt has a name. Nothing is rewritten yet; this says what has to change.

| Page | What stays, because it is good | What is wrong | Has to change? | Another way of asking |
|---|---|---|---|---|
| **hinge** | thin ice sings; the stripe for whoever cannot hear | "two get wet a week": nobody. The third is simply right | **yes** | The number is measured, by you: what is printed is the thickness of your own thinnest step over First Reach. Whoever went boldly prints a bold page. One person follows it: *Wen Tabi*, by name |
| **keel** | Varri's boats that are roofs | "with their names, as houses" pleases everybody | **yes** | Asked by a silence: the surveyor's form has one box, *fault*. You find one, make one or write "none", and *whoever lives under the roof* either stays or moves out |
| **supper** | two halves, one street | the third costs nobody anything | **may stay as it is**, the only one: here the form is a joke that people on both sides know. The third needs a price: one bell for both, and *Bexa* never again hears whose turn it is | "as at home", once |
| **brick** | the hall that melts | "twelve thousand bricks, and a date" is the clever one again | **yes** | A page that expires. It has a year on it. Next winter it is wrong, and somebody stands before a field of snow with it in hand. You may come back and print it again, each game-year, or leave the old one lying |
| **breathing** | the queue; Smew's list | "print the order of turns. It suits them" | **yes** | You queue. Nobody asks you anything until it is your turn. Then you may say one sentence, and what you say is printed. Whoever goes away before that has printed nothing. *Smew* sees who went |
| **hush** | the woman nobody finds; two sets of tracks | "whoever can follow them may knock" is a way out | **yes, most of all** | Not a question. You leave tracks when you go there. Before you go home you sweep them, all the way back, or you do not. *Esker* has soup, or visitors |
| **wintermeet** | three cities, all three lasting; approved | the three answers may stay, **the asking** may not: the third has the best scene and costs least | **yes, half** | Whoever has the pole in the last scene decides where people walk. And the third ending gets its price: the missing place stays marked, so *Mirrel* has to walk past it every morning |

Six of seven, then, one of them half. The forms are taken neither from the delta nor from this sheet; whoever writes them should lay them beside the lock city's first. The set piece, the song, the scenes, the people and all ground stay as they are. *Est.* two days of writing, none of building.

---

## 11. Order of building

### First: the grey page, then one street and a half

Nothing before the grey page of section 7 has been played. Then **Middle Line with the Long Shop, Kitchen Line above it, the Lap below, Number Seven, and the Sill to see them from.** The other thirteen streets hang there as ropes with grey boxes, the rocks and walls complete. One day, the Up in the morning, the Down in the evening.

| Test | Pass | If not |
|---|---|---|
| **The sag, in grey** | the order in section 7 | as said there |
| Sixty lines, forty people on them, seventeen streets swaying, for a minute, colliders on | ≤ 0.5 ms of script a frame; no collider rewritten; hero on a street within 1 cm of his place on it | streets sway only in the picture, not under the feet |
| Triangles, calls, from the Sill, from the north end of the Long Pair southwards, from the Lap upwards | ≤ 2.5 M, ≤ 270 | near houses from 36 to 26 m; yard things before roofs |
| Shadows in the same three views | flat patches cannot be told from true ones in motion | only the Lap gets them |
| Frame on the owner's Mac at his window size | ≤ 12 ms | far models of the neighbours from 20,000 to 8,000 |
| Loading, on the glider at 12.5 m/s and on a line at 16 | no step over 4 ms; the town as one piece | ropes and roofs first, bottoms second, yards last |
| Picture: the Sill, 200 pixels wide, black and white | a stranger says "houses on washing lines", and points to the one that is alone | Number Seven 10 m further from the others |
| Picture: the Lap at night beside the harbour at night | the same world; and nobody names a series, a film or a country | fewer ropes in the air, more cloth, more buns |
| Three people who do not like heights | they say what they did: went on, went round, or stopped | the lower street as a way round; the net thicker; the camera looks less far down when standing |

**What would change the plan.** *If the sag is no fun in grey after two weeks:* lines hang only where people hung them, one rides them as a road; page `loft` then speaks of footprints instead of lines, everything else stands. *If a town that moves cannot be had:* it stands still, and creaks. *If three variants of the Crossing are too dear:* the Rope and the Long Way share the evening and the table, and only the Road has its own middle; saves about a third. *If one cannot see 8 km:* the Loft keeps Twelvelock and Wintermeet, the delta becomes a line of light.

### Then

| Gate | Work | Side by side | Done when |
|---|---|---|---|
| 0 | engine list in section 1: lines, wind by region, streets that sway, far pictures, pages that get their answer from the world | alone, after the sheets of the locks are in | the delta plays and looks as before; `golden` equal |
| 1 | the grey page; then the grey town | play; ground | the first row above, and nobody stuck in 4,000 rides |
| 2 | Sovi (own body, sash that carries, goat) and Dask (`r_felt` + cushion) | people; kit makes ropes, horns, nets, bottoms | ≤ 110 and ≤ 14 KB; told apart in black at 60 px |
| 3 | Middle Line and Kitchen Line in full, five others, the Lap, the Sill | two place builders; people make the other seven; story runs with stand-ins | steps 1 and 2 play; limits hold |
| 4 | the rest of the town; Post and Slot; hut and ice; Loft; inn | three place builders; proofs 1 to 3; teachers | the bot plays steps 1 to 4; `reach` before the Crossing |
| 5 | the Crossing, three times; six pages; four ends | story and play | bot along each way and with a bare Post; `reach` five times; each hurt person found by name in each end |
| 6 | tales, seven proofs, creatures, finds, sound, music | all | one small thing a minute on every way |
| 7 | whole region | one judge, beside delta, locks, ice | limits, size, reading aloud, and the seven readers once more |

**Who waits for whom.** The plan is data today: `folds.mjs` gives every house, street, rope, rock, tooth, way and pin. Ground freezes the hole, the three rocks and the horns at gate 1; after that nobody moves a street without running it. Places need the kit's sizes only. Story and people need only this sheet. The ice coast needs the arrivals (Hinge, Keel, Hush) and nothing else. The Stair Country has to agree to the river (section 1, 9).

**Five builders, five first questions.**

- *Ground:* how do I make a hole in a height field? The floor at 270 is ground; walls and rocks are pieces set into it, with the field cut out along the rim, as at the lock walls. The catch: the way between south and north door goes through the town and nowhere else, for feet and for the walker in `reach`.
- *Kit:* what first? Main rope, horn, wheel head, floor with painting, net street, yard net. With these six a street hangs. Roofs last.
- *Places:* how do I hang a street in an hour? Street, floor and place of each house from `HOUSES`, stamp and roof from the same list, belly from `hang()`; the broom's length stays free; then yards, then who lives there: one thing on a string that tells it.
- *People:* who first? Sovi: she hangs. If shoulders, sash and hands are right on her, they are right on everybody.
- *Story:* where do I start? With the four ends of step 7, not with step 1. Who sits there is what the region is about. Then the Post.

---

## 12. Where it comes from

**Measured in this project:** `atlas.mjs`, `shape.mjs`, `length.mjs`, `tuning.ts`, `player.ts`; everything printed by `tools/world/folds.mjs`. Costs marked "Stair sheet" or "Floe sheet" were sums there too, not measurements. The strength of hemp, 217 people and all numbers with *est.* are estimates.

**Read for this sheet, 25 December.** Facts only; no pattern, picture, name or story was taken.

- *Goods that go down and pull goods up.* https://en.wikipedia.org/wiki/Ropeways_in_Nepal · https://practicalaction.org/our-work/tilak/
- *Crossing a gorge under a sloping rope, one there and one back.* https://www.nationalgeographic.com/magazine/article/in-this-remote-corner-of-china-locals-use-zip-lines-to-get-around · https://www.gokunming.com/en/blog/item/3652/crossing-the-angry-river-the-old-way · https://www.taipeitimes.com/News/world/archives/2018/05/26/2003693766
- *How deep a rope hangs, and how hard it pulls.* https://www.engineeringtoolbox.com/cable-loads-d_1816.html · https://www.eng-tips.com/threads/another-catenary-problem.398700 · https://www.ziplinegear.com/blogs/engineering-and-design/zipline-slope-sag-guide
- *Rope bridges and plank roads.* https://en.wikipedia.org/wiki/Inca_rope_bridge · https://www.smithsonianmag.com/blogs/national-museum-american-indian/2017/08/05/qeswachaka-last-inka-suspension-bridge/ · https://en.wikipedia.org/wiki/Gallery_road · https://en.wikipedia.org/wiki/Shudao
- *Coloured yarn in rope.* https://www.pbo.co.uk/nautical-almanac/glossary-of-nautical-terms/rogues-yarn-8601 · https://www.readyayeready.com/jackspeak/termview.php?id=1691
- *Post out of a glacier, and why things come out at the end.* https://www.thelocal.com/20120829/indian-mail-found-in-alps-46-years-after-crash · https://www.dawn.com/news/746721 · https://www.frontiersin.org/journals/earth-science/articles/10.3389/feart.2019.00170/pdf
- *A stripe for each year.* https://www.cambridge.org/core/product/3C21919DA75197D576440F00EC8F8FDD · https://www.cambridge.org/core/services/aop-cambridge-core/content/view/34177B3A43DC498F379E0882647BE836/S002214300001683Xa.pdf/part_i_the_ogive_banding.pdf
- *Signposts taken down in a war.* https://api.parliament.uk/historic-hansard/commons/1940/aug/15/direction-signs-removal · https://www.yorkshiremilestones.co.uk/?p=1166
- *A house that turns into the wind.* https://historicengland.org.uk/services-skills/education/educational-images/saxtead-green-post-mill-saxtead-10479 · https://wikipedia.com/wiki/Mill_machinery
- *Houses and towns high up.* https://www.studiomatrx.org/guides/vernacular-architecture-ladakh · https://kaarwan.com/blog/architecture/traditional-building-techniques-of-ladakh-architecture?id=398 · https://www.mentalfloss.com/article/67395/livin-edge-precarious-architecture-7-european-cliff-cities
- *What is not ours to use.* https://www.magicalnepal.com/blog/prayer-flags/ · https://www.pbs.org/wgbh/nova/tibet/tour-12.html · https://eternal-landscapes.co.uk/?p=7932
- *What exists already, to keep away from.* https://artsbenicia.org/octavia · https://nathaneastwood.github.io/fablore/world-of-rathe/misteria/between-the-cliffs.html · https://tech.yahoo.com/general/articles/jusant-review-vertical-limit-153034243.html

**From general knowledge, not looked up:** *Death Stranding*, *Sekiro*, *Just Cause*, Hebel's miner, the villages of the bird people; valley winds that turn at noon; pale stones that stand on stalks of ice, dark ones that sink; trodden snow that stays standing; insects on glaciers. To be checked before it is printed anywhere outside the project.
