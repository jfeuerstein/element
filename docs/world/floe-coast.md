# The Floe Coast: region sheet

For five builders: ground, kit, places, people, story. Folder `src/regions/floe/`; person ids like `floe.tolva`.

**In short.** Forty towns live on forty ice floes. In the long night they freeze together into one city, and light runs in the cracks between them. They say that they have never held still for anybody. Every winter they come back to exactly the places an old map printed for them, and leave one empty.

**Numbers.** Metres, +x east, +z south, 0,0 the middle of the delta. Every number about ground, ice, city, ways and sight comes from `node tools/world/floe.mjs`, which reads `shape.mjs` and checks itself; the plans come from `tools/world/floe-draw.mjs`. Where a number is an estimate it says *est.* Story 5.0 h, with extras 9.1 h, everything 15 h (`length.mjs`).

**Plans:** `floe-coast.svg` (the ice), `floe-city.svg` (closed), `floe-spring.svg` (open), `floe-keel.svg`, `floe-breathing.svg`, `floe-hush.svg`, `floe-firstsight.svg` and `floe-ledge.svg` (what the eye sees from the pass, projected from the data).

**Changed against `WORLD.md`:** Wintermeet needs 0.76 km round its middle in spring, 0.88 if it is printed as water, not 0.58; the atlas says 0.88 now. Keel lies 311 m from the nearest sea, so its slipway is the longest anyone has seen; that is now what Keel is about. The northern lights are weather and mean nothing.

---

## 0. Whose coast this is

### Teachers, and what is not here

- **Teachers:** how skin boats are framed and lashed so that they bend and do not break; winter houses with a low cold passage; sledges tied, never nailed; driftwood halls; sailmakers' quilting; the wrapped, sashed, layered clothes of the delta, made for cold. In Europe too, poor fishing towns lived under old boats turned over, tarred, with a stove and a window. We learn how such a thing stands up and keeps warm. We copy none of them.
- **One family with the delta:** wrapped fronts, sashes, standing collars, split skirts over trousers. Lanterns, tea, noodles, buns. Family name is the name of the town: *Mirrel of Low Voice*. **Test:** one picture of the city, 200 pixels wide, beside one of the delta, and a stranger says that both are the same world.
- **Materials, and only these:** old planks, tarred or limed; sailcloth, quilted, waxed or frozen; rope; snow cut in bricks; horn; copper rivets. No carved ivory, no fur trim as decoration. Fur is seen only inside a hood or a mitten.

### What we leave out, on purpose

The peoples of the Arctic coast are alive, and much of what is known about them belongs to them. So the sheet names what no builder may add "for atmosphere":

- stone figures and stacked cairns shaped like people; masks, amulets, drums, dance, throat singing; shamans; a mother of the sea; the dead playing in the northern lights, and whistling at them;
- tattooed faces; the parka cut with a hood for a child, and the hem and yoke patterns of real parkas; Ainu patterns on cloth, shaved sticks, anything to do with a bear;
- real words or names; snow houses in a dome, and every joke about them; raw meat as a joke; wise natives, children of nature, "they have a hundred words for snow".

People here are townspeople. They argue about soup, mend things, keep accounts, are wrong about their own history, and want a doctor. What they know about ice is a trade, learnt and taught, and the best at it is a girl of eleven who has been told to stay in her chair.

### Where it could be mistaken for something known

| Place or thing | Could be taken for | Turned away how |
|---|---|---|
| Wintermeet | the white ice city with canals, tower palace, moon pool and great wall in the owner's favourite series | no wall, tower, canal, temple or pool. Nothing is carved of ice. Nothing is higher than a mast. It is brown, low, patched, lit from the cracks. Its streets are ice to walk on, not water to row on |
| | cities made of ships roped together (*The Scar*, *Snow Crash*) | nobody here is a pirate or a refugee; a floe is ground, the boats are roofs, and the city comes apart on purpose once a year |
| | a city of about forty ships that parts before storms and for the winter and finds itself again round a magnet ship (*Solon and the Sea*, a short story on the web; found after the plan stood) | ours gathers in winter and parts in spring, lies on ice, and is about being printed. So: no magnet, no compass that points home, no plague |
| People of the floes | a tribe of water masters | of our nine, two are tidehands, and neither is the best on ice. Nobody rules through a gift. There is no chief: there is a table |
| The Breathing Hole | a spirit pool with a wise being in it | a queue. It is loud and smells of fish. The large animal in it is not wise, only polite |
| The Hush | an enchanted wood with wolves | no wolf, no fight, no voice in the head. The one who follows you is a woman with a broom |
| The mooring ring | a buried machine or a seal on something evil | an iron ring, for ropes |
| Northern lights | omens, dragons, souls | "High weather." |

### Other snow in other games, and ours

What reviewers and players write (sources at the end): forests and slopes "with absolutely nothing in it"; the same enemies again, only paler ("copy-paste at its finest", says a player); a cold meter that one answers with torches every minute; a white line on a white slope that nobody can see.

| They | We |
|---|---|
| white | ice has four colours, and each means something; night, warm cracks, tarred wood; people in the strongest colours of the game |
| empty | forty kitchens, each with one dish and one thing that stands nowhere else; on the way one handmade thing always in sight |
| slow | the fastest ground in the world: 13 m/s on runners, 24 on a sledge. Slowness is a choice for thin ice |
| one enemy after another | no enemies at all. Five bouts, by invitation: first wet loses |
| cold takes something away | cold gives six things (section 6). There is no cold meter |

---

## 1. Ground

### Land

`shape.mjs` as it is. The coast is low, 6 to 8 m, and behind it the mountains go up to 600 m within 800 m. Only pads and roads are laid on it.

| Point | x, z | Height | Pad |
|---|---|---|---|
| Crest of the pass | 607, −3132 | 248 | Letter Pass, another sheet |
| **First sight** | 589, −3175 | 248 | flat 8×6, nothing over 1 m high on the north side |
| The ledge | 650, −3240 | 324 | flat 5×4, stair from the crest |
| Lost, then found again | 560, −3300 and 520, −3400 | 176, 170 | road cut 4 wide |
| Slow River, foot | 360, −3720 | 32 | Folds, another sheet |
| Shore, way in | 366, −4183 to −4259 | 2 to 0.3 | beach 60 wide |
| Keel | −950, −4120 | 7.4 | radius 105, level 7.4 |
| Foot of the slip | −730, −4346 | 0.3 | |
| The Hush | 4900, −4350 | 34 to 40 | none: ground as it lies |
| The last hull | 4985, −4285 | 36.7 | 18×9 |
| Shore below the Hush, west | 2464, −5170 | 6 | beach |

**Keel lies far from the water.** The nearest sea is 311 m from its middle. The slip is 235 m long and falls 6.7 m, 1 in 35; a boat needs about 1 in 16 to go by itself (*est.*). We keep that. It makes the best picture in the village and the best run for a sledge.

### Sea ice is ground

Sea level is 0 here and the tide of the delta (±0.82) fades out over the pass, so ice lies still. Top of the ice +0.3. A large floe stands 1.2 over the sea, a middle one 0.9, a small one 0.6. So a street lies 0.3 to 0.9 below the towns beside it: every seam has steps, and nobody needs a rail.

`ice(x, z)` in `floe.mjs` answers how thick the winter ice is, in cm. It is made from few numbers and nothing has to be stored: 130,000 points take 0.46 s on one core, so a tile of 640 m on a 10 m grid costs a worker 14 ms.

| Kind | Thickness | Of 9.44 km² of sea on this sheet | Looks | Sounds (3,200 ÷ cm, in Hz) |
|---|---|---|---|---|
| **black** | 2.5 to 6 cm | 0.59 | dark, glassy; you see down; the sky lies in it | 1,280 to 530, a bright ping |
| **grey** | 6 to 15 | 0.28 | milk in tea; white hair cracks | 530 to 210 |
| **white** | 15 to 60 | 4.21 | dull, wind-ribbed snow | 210 to 53, a knock |
| **old** | over 60 | 2.24 | snow, blue only in the cracks | below hearing: a thud |
| water | 0 | 2.11, all beyond the Flaw but for the pool | flat dark teal, hard white rim | |

**The lanes** are where the ice opened and froze again. All of it is where you can skate, and all of it can also be crept over: no way on the sheet has less than 3.9 cm on it.

| Lane | Middle | Width | Crossed by |
|---|---|---|---|
| The Hinge, all along the shore | 7 cm | 6 to 12 | every way; the tide works in it |
| First Reach | 4.0 | 34 | the way in, for 32 m at 373, −4446 |
| Keel Reach | 4.6 | 44 | Keel to the city, 58 m at −383, −4772 |
| The Plait, three strands | 4.4, 4.0, 5.2 | 28, 24, 36 | city to the Breathing Hole, three times |
| Long Reach | 4.4 | 64 | Breathing Hole to the shore: 430 m along it |
| Ship's Way | 5 | 26 | out of Long Street to the north-east, 560 m |
| **The Board** | 4.0, with 51 white pans of 7 to 16 m radius | 660 × 470 | nobody has to. Everybody does |

Edge of the world: the **Flaw**, z about −6,120: open water with drift ice that moves west at 0.3 m/s and carries nobody back. Swimming out, the current turns you round; the engine's usual border stands behind it.

### The four states

`things['floe.ice']` is a number, and only the story changes it. Ground, houses, people and sounds read it; no state is ever stored half way.

| | State | Sky | Sea ice | City |
|---|---|---|---|---|
| 0 | **Long night** | no sun; blue hours round noon | as above | closed, winter order; streets 32 cm thick |
| 1 | **The Opening**, one evening, 21 min | night, then the first sun | lanes grow, streets lose 1 cm in 10 s | comes apart, up to 36 m between towns; the furthest goes 135 m |
| 2 | **Moored** (publish) | spring | by day a belt of 50 m along the shore, open water beyond; **by night black ice everywhere** | closed for good, winter order, three towns missing |
| 3 | **Wide** (seal) | spring | the same | spring order, 43 to 64 m apart for good, rim 876 m, nearest land 62 m |
| 4 | **Breathing** (amend) | spring | the same | touching at night (6 m), 20 to 28 m apart by day, rim 758 m; the empty place is taken |

**Breathing** goes from 5 to 7 in the morning and back from 19 to 21: two game hours, two minutes, at most 0.75 m/s at the rim. One can stand on a mast top and watch a city open like a hand.

**After the Opening: water by day, black ice by night, in every ending.** Spring nights are cold. From 20.5 to 5.5 everything south of the Flaw skins over with black ice of 4 to 6 cm, and the whole sea is one Board with towns for pans. An hour before sunrise it begins to sing higher; then it goes, first where it was black in winter. So nobody loses the bend by finishing the story. Who is caught out there swims, and is warmed.

| Way, by day, in states 2 to 4 | How |
|---|---|
| Shore → city | the big ferry, a raft of 6 × 4 on a rope, from the beach at 640, −4320, 281 m along the shore from the Hinge, to the nearest town: 318 m to Left Boot (2), 62 m to Low Voice (3), 170 m to Low Voice (4; at night 233, and one skates). 5 m/s; a bell calls it |
| City → Breathing Hole | *Smew's Walk*: pans moored on a line, gaps of 3 to 4 m, about 60 of them (*est.*). The ring of thick ice round the pool, out to 150 m, stays all year |
| Breathing Hole → shore below the Hush | the same, about 40 pans |
| Keel → city | by land over the Slow River, or with the boat of the year, twice a day |

Between 1 and 2, 3 or 4 the page is written, and three weeks pass behind it. The towns are never seen to change their order.

### Ask the engine for this

1. **Ice as ground.** `ice(x, z, state, hour)`: state 0 is written, as `ice(x, z)` in `floe.mjs`; the belt, the moored pans and the black ice of spring nights are rules in the table above and **still to be written**. `height(x, z)` answers the floe, else the ice top where there is ice, else the sea bed with water over it. A pure function of place, state and hour; tiles draw it as one flat sheet in the colours of a mask, one byte per 10 m, 130 KB for the region.
2. **Holes.** The last 64 broken places as x, z, radius, time. A hole skins over in 40 s (3 cm) and is as before after 3 minutes. Not saved, but none under anybody's feet after loading.
3. **Forty rigid frames.** Everything on a floe (hulls, colliders, lamps, plants, people, pins) is stored in the *winter* place and never rewritten. A list of 41 offsets moves it: `uTown[41]` in the shaders, one lookup in `Physics.near` (which town, then ask at x − offset). So a city that moves costs one uniform a frame and no collider moves. Whoever stands on a floe is carried, as the moored boats of the delta do it today. **No turning**, only sliding: the lookup stays exact.
4. **The city does not load by sheets.** It lies across the border between sheets 6,1 and 7,1, and a town may cross it. It loads by town: 41 records, near ones first; ground beneath is only ice.
5. **Region sky.** `sky.ts` takes a second table by region, mixed over 900 m from the pass to the glacier's foot.
6. **Under-sky**, the map in the clouds: one flat layer at 320 m that shows the ice mask, blurred.
7. The glider ceiling counts from the ground (asked by the Stair Country too).
8. Sheets: the city lies in 6,1 and 7,1, Keel in 5,2, the Hush in 10,2, the Breathing Hole in 7,1 and 8,1, its north rim only 80 m from row 0. Row 0 holds nothing but ice, the Flaw and Ship's Way.

### The ways in

| Way | Length | On ice | Run | Runners | Sledge | Thin places |
|---|---|---|---|---|---|---|
| Slow River → city | 959 | 434 | 2.5 min | 1.2 | 0.7 | Hinge; First Reach |
| Slow River → Keel | 1,363 | 0 | 3.5 | – | 0.9 on snow | none |
| Keel → city | 1,247 | 1,024 | 3.2 | 1.6 | 0.9 | Hinge; Keel Reach |
| City → Breathing Hole | 1,085 | all | 2.8 | 1.4 | 0.8 | the Plait, three strands |
| Breathing Hole → Hush | 3,014 | 672 | 7.8 | 3.9 | 2.1 | Long Reach, 430 m |
| Last Lamp → Hush | 564 | 0 | 1.5 | – | 0.4 | none |

Something handmade is always in sight: a stake with a spoon on it every 40 m, a snow-brick windbreak every 160, a sledge left standing on its end, and the forty lamps: all of them are seen from Smew's chair, from the bow at Keel and from the hill above the Hush (counted).

Breathing Hole → Hush is the long one. It gets three things of its own: the birch-legs' crossing at 2700, −5010; a sledge-sail club hut at 3240, −4830; the shore bench at 3800, −4700, from where the under-sky is seen best.

### First sight

*Pictures, projected from the data: `floe-firstsight.svg` (the road), `floe-ledge.svg` (the ledge).* Three looks, one after another:

| Where | Eye | Sees | |
|---|---|---|---|
| Crest of the pass, 607, −3132 | 250 | 0 % | only sky, and a green light in it |
| **The turn**, 589, −3175, 47 m on | 250 | 81 %, the right side cut off by the shoulder of the mountain | the promise. Then the road dips, and it is gone |
| **The ledge**, 650, −3240, by a stair from the crest: 116 m along, 76 up | 326 | all | for whoever climbs. The best picture of the region; a bench, one person's width |
| The road again, 540, −3405, and from there on | 183 | all | whole, and it stays |

- From the ledge the city lies 7.6° to 14° **below** the horizon, 1.9 km away and 33° wide: 29 % of the width of the picture, a brooch on a dark coat.
- What one sees: **a dark plate that is cracked, and light in the cracks.** 92 streets glow warm between forty dark shapes. Over each shape stands one lamp on a mast. In the middle one piece is missing, and it is dark. Everybody sees that; nobody can say yet that it means something.
- Light comes from nowhere else. The mountains left and right are four flat cut-outs, darker to the front. Behind the city the ice is blue-grey, with the black lanes in it like brush strokes, and above it three flat folds of pale green.
- **Rules for it:** no lamp between the pass and the shore burns as warm. No snow in the air at this one point. The streets are drawn in the far model as light, 1.5 px at least at 1080p: 6 to 17 m at 2 km are 3 to 8 px where a street runs towards the eye, and only 0.4 to 1 px where it runs across.
- First line spoken here, by whoever is with you; Tavik's: `~t From up here it looks like something somebody dropped. ~w Do not tell my aunt I said so.`

### Colours, light, weather, plants, sound

| Place | Light, dark | Haze, mix | Tone |
|---|---|---|---|
| Open ice, long night | [.86, .96, 1.12], [.62, .76, 1.08] | 8fa3b4 .42 | 8296a6 cold slate |
| Wintermeet, long night | [1.06, .96, .82], [.66, .76, 1.04] | 9a9aa0 .4 | 8b8579 tarred plank under snow |
| Keel | [1.0, .97, .88], [.7, .8, 1.02] | b4b6ae .4 | 9b8f74 shavings |
| Breathing Hole | [.92, 1.0, 1.04], [.62, .8, .98] | 9fb6b4 .5 | 5f7a7c wet slate |
| The Hush | [1.02, 1.02, 1.0], [.84, .9, 1.02] | dcdcd6 .62 | c4c2b6 birch |
| All, spring | [1.12, 1.02, .86], [.8, .9, 1.1] | dfe0d4 .36 | a9b0a4 melting snow |

**Snow is not white.** In the long night it is blue-grey (tone .35 to .5), and its lit side is only one step lighter. Real white is kept for four things: the broken rim of ice, breath, the eyes of animals, and Esker's coat. Blue belongs to water and to shadow. The warm colour belongs to lamps, and where a lamp shines the snow is butter yellow with a hard edge.

**The day.** Long night: from 9.5 to 11.5 blue with a pink band in the south; from 11.5 to 13 the brightest, sun 5° under the edge, light from the south at 6°; back to blue until 15; then night with moon. Spring: sun from 4.5 to 20, never higher than 14°, long gold shadows; that is the present the story gives.

**The lights.** Three flat folded bands, sharp lower edge, soft upper one, pale green `9fd0b4`, rarely a red seam on top; three nights in five from 21 to 2; 400 triangles, one call. They are useful: black ice mirrors them and no other ice does, so on such nights the thin ice shines. People call them high weather. If asked: `~r It is light. We have tried asking it things.`

**The under-sky.** On two days in five the clouds hang at 320 m, and the ice below shows in them: pale over white ice, dark over black ice and water, warm over the city. Real travellers steer by this. So the only complete map of the moving city hangs over it, and is an hour behind. Smew teaches you to read it.

**Weather.** Clear and still, 2 in 5. Low sky, 2 in 5. Wind with drifting snow at knee height, 1 in 5: it hides the ice, uncovers the lanes, and fills sails. Never a white-out one cannot walk in: the spoons on the stakes can always be heard.

**Plants.** On ice: frost flowers, palm-sized, only on ice under 10 cm, so they too tell. Moss and saxifrage in the joints of old hulls; beans in glass jars over stoves. Ashore: dwarf willow, sea buckthorn with orange berries. In the Hush only birch.

**Sound.** On ice your own steps are the tune: each step sounds the note of the ice under it, set to the scale of the region's music. Streets: forty kitchens, each a little different; one hears where one is. Spoons, ropes, sledge runners that yelp like puppies. Every few minutes the whole ice groans, far off to near. The Hush: nothing. All busses to zero in 6 m, also music, also steps. When one comes out again, the first sound is one's own breath.

**Music.** The city's tune starts at its second bar. Whoever knows music notices; nobody else can say what is odd. In the Hush, cut in a plank, stands the first bar. From then on the tune is whole.

---

## 2. Wintermeet

Plan: `floe-city.svg`. Forty towns, 56 ha of floe, 1,474 hulls, about 6,000 people (*est.*, four to a hull), 92 streets of together 6.6 km, 99 crossings. Rim 573 m from the middle.

### How it feels like forty towns and one city

1. **You always know which town you are in.** Every town has a mast with its own sail, furled, in its own colour; the same cloth is the lining of everybody's coat there, seen when they move. Forty colours, all quiet but one step apart (table in the kit's code; rule: no two neighbours in either order nearer than 60, sum of three channels).
2. **Each town has one dish and one thing that stands nowhere else.** Both can be seen from its court.
3. **A street is not a street.** It is the gap. Doors never face it; towns turn their sterns to it. One goes down into the light and up into a town.
4. **From a mast one sees all forty lamps**, and the one dark place.
5. **Nothing is level with anything else.** Three sizes of floe, three heights over the ice.

### The forty

In the order of their seats at the Table. *Size:* L, M, S and number of hulls. *Care:* **A** built with story in it (10 towns), **B** one place to go in and something to do (12), **C** kit, court, kitchen and its one thing (18).

| # | Town | Size | Care | Middle | Kitchen | Stands only there |
|---|---|---|---|---|---|---|
| 1 | Restless | M 31 | A | 398, -5072 | fish soup with a story | the iron ring, under a wooden lid with a bench on it |
| 2 | Supper | L 72 | A | 479, -5288 | half of the red stew | a pot 2.4 across on four stoves; half of a lid split down the middle |
| 3 | Seconds | L 73 | A | 623, -5165 | the other half | the same pot; the other half of the lid |
| 4 | Guest | M 34 | A | 315, -4970 | porridge from a ship's kettle | a hall of ship's ribs; a bell that has no clapper; the Table |
| 5 | Elbow | S 5 | B | 602, -5288 | dumplings, too hot | a dent. The survey ship hit it. Yard of the seam-setters, forty folding bridges on racks |
| 6 | Thimble | M 32 | A | 529, -5049 | broth through a quilted funnel | quilters' loft; a tunnel of quilted sail that children slide through |
| 7 | Blue Spoon | S 8 | C | 556, -4939 | sour milk, one spoon for all | one blue spoon on a chain |
| 8 | Both Sides | M 32 | B | 644, -4869 | fried on one side, raw on the other | a house that a crack went through. The family lives in both halves and shouts |
| 9 | Aunt's Side | M 38 | C | 512, -4836 | more | eleven chairs round one stove. You are made to sit |
| 10 | Right Boot | M 32 | C | 444, -4949 | the same, they say better | right runners, hung up by size |
| 11 | Lend Me | M 47 | B | 657, -4738 | whatever you brought | a wall of lent things, each with a name |
| 12 | Borrowed | S 12 | C | 430, -4758 | next door's soup | a doorway that has another door every week |
| 13 | Kettleside | L 89 | B | 215, -4817 | black tea, never empty | forty kettles on one rack, tuned |
| 14 | Left Boot | M 44 | A | 530, -4706 | barley tea with fat | left runners, and a hill of left boots |
| 15 | Thursday | S 17 | C | 337, -4737 | Wednesday's soup | a clock without hands. It is Thursday |
| 16 | Good Enough | M 36 | B | 361, -4847 | noodles of uneven length | a house that leans, and the house that props it up |
| 17 | Dry Socks | M 42 | B | 845, -5074 | steamed buns, from the laundry | forty-one washing lines; one hangs full of children's clothes that nobody owns |
| 18 | Hush-Now | M 31 | C | 651, -5000 | warm milk | the night nursery: cradles hung from one beam, rocked by the ice |
| 19 | Whistlebread | M 51 | B | 928, -4973 | bread that whistles as it cools | an oven under a whole hull; loaves whistle on a rack in the wind |
| 20 | Button Box | S 14 | C | 742, -4813 | small dumplings, sorted | a house front of six hundred small drawers |
| 21 | Bellyful | L 74 | A | 785, -4935 | bean stew by weight | a pair of scales: you are weighed before and after, and pay the difference |
| 22 | Overslept | S 19 | C | 825, -5283 | breakfast, all day | stars painted inside the shutters. Nobody is up before noon |
| 23 | Candle End | S 12 | C | 732, -5078 | roe on toast by one candle | a lighthouse, 3 m high, with one candle |
| 24 | Low Voice | M 38 | A | 772, -5183 | honey for the throat | the song school; talking pipes from hull to hull |
| 25 | North Door | L 91 | B | 679, -5520 | smoked char | a door, alone, at the edge of the city, facing north. Somebody knocks sometimes. It is the wind |
| 26 | Patience | M 52 | B | 802, -5412 | nothing yet | eight holes, eight stools, eight people who do not turn round |
| 27 | Herringbone | M 42 | C | 398, -5413 | herring, eaten in rows | every hull lies aslant to the next; drying racks like combs |
| 28 | Loose Net | S 13 | C | 289, -5381 | what got away | one net over the whole town, for sleeping in, high up |
| 29 | Salt Lid | M 41 | C | 594, -5398 | pickles under a stone | a stone of 300 kg on a barrel. It is lifted once a year, for one pickle |
| 30 | Last In | S 6 | B | 351, -5310 | leftovers, excellent | six places, all laid, for whoever comes last |
| 31 | Ask Again | M 40 | C | 714, -5302 | soup of the day; ask again | a board of questions pinned over older questions |
| 32 | Crumb | S 18 | C | 500, -5460 | one biscuit | one inhabitant. Every evening he lights eighteen lamps, so that it looks like a town |
| 33 | Brick | L 65 | A | 247, -5102 | baked roots out of the snow | the Hall Again: 44 × 18, 11 high, built every winter |
| 34 | Cold Shoulder | M 35 | B | 115, -5171 | cold meat, of course | larders cut in the ice; every door turned away from Knuckle, since a quarrel about a sledge |
| 35 | Tilt | S 17 | A | 100, -5283 | soup in a bowl with one high side | the floe tips. Houses have one long and one short wall |
| 36 | Old Rope | M 33 | C | 360, -5198 | long noodles | a ropewalk, 60 long; all rope here is older than the people |
| 37 | New Rope | M 39 | C | 183, -4962 | longer noodles | the same ropewalk, mirrored. They unpick what Old Rope makes |
| 38 | Windfall | S 18 | C | 36, -5090 | dried apples from the south | an apple tree inside a hull, between warm jars. One apple a year |
| 39 | Knuckle | L 72 | B | 229, -5267 | bone broth | a ring of packed snow: first wet loses |
| 40 | Skittle | S 9 | C | 125, -5059 | nine round potatoes | a lane of black ice and nine pins |

**Five sides, five tempers.** *Middle* (1 to 8): old, grand in its way, everybody's business. *Land side* (9 to 16): first met; borrowing, lending, tea. *Lee side* (17 to 24): sheltered; washing, sleep, bread, song. *Far side* (25 to 32): fishers, few words. *Weather side* (33 to 40): takes the wind for the rest, makes bricks and rope, and mentions it.

**Boots.** On the way in, Left Boot takes your left boot and gives you a left runner. The right one is at Right Boot, 260 m further, through the town. It is how they make people look at it. For those 260 m you skate on one leg, and everybody comes to the door.

### Long Street

407 m from the Room to the open ice, 17 wide. A hundred years ago the survey ship *Precise* broke her way in here, met Elbow with her bow, and stopped where the Room is. The street has a bend because Elbow did not move. It freezes later than the others: 32 cm at the Room, 12 at North Door. Here sledges race, here the two halves of the stew meet, and here everything opens first.

### One street, cut across

From the middle outwards, both sides the same: ice, 3 to 5 wide (Long Street 8.5), swept; a gutter of light where lamps hang low on the floe's flank, so that the light lies on the ice and not in the eyes; the flank of the floe, 0.3, 0.6 or 0.9 high, tarred planks frozen into it as steps every 15 m; a net to climb out by every 20 m; a walk 3 wide; then the sterns of the first hulls, slanting, because every bow lies into the north-west wind. Lines of flags, soup ropes and talking pipes cross above at 4.5.

### A hull house

An old boat, 13 × 6, keel up, on a wall of snow brick 1.3 high: ridge at 4.0.

- Door in the stern, away from the wind. One goes **down 0.4 into a porch and up 0.9 into the room**: cold air stays below, like water in a pot. That is why it is warm.
- Light comes out where the planks do not meet, through oiled cloth: thin warm lines along the whole hull. A house is seen by its seams, as the city is.
- **The keel is a path**: a board 0.4 wide with a hand rope. Side by side the keels are 8.8 apart, clear gap 2.8 at the walls; end to end 4.5. A running jump carries 4.5 m, a sprint 6.7 (from `tuning.ts`: 7.4 up, gravity 21). So the whole of a town can be crossed on its keels, and a narrow street too, with a sprint.
- Bows take the wind: drifts lie on the north-west sides only. That is a compass.

### What repeats and how it stays under the limits

Eight house stamps: plain hull; hull with long porch; with a sail lean-to; two in a row; on a double wall (ridge 5.2); half hull as shed; workshop with one side open; kitchen, 22 × 8, one in each town. Five tints of plank, three of wall. Forty masts of three heights (22, 18, 14).

| Form | Shown | Triangles |
|---|---|---|
| Near hull | to 48 m | ≤ 11,000 |
| Middle hull | to 200 m | ≤ 1,400 |
| Far hull, instanced for all forty towns | beyond | ≤ 90 |
| City model (floes, streets of light, hull stubs, masts) | beyond 600 m from the rim | ≤ 20,000 |

**The city is low and wide, so it is cheap.** The dearest look at the hulls, of 2,224 tried (every court and crossing, sixteen ways, lens of 92°, nothing taken off for what hides behind something else), is from Cold Shoulder eastwards: 7 near, 87 middle, 1,001 far hulls. Most looks cost half of that.

| Worst spot, by sum | Thousand triangles | Calls | From |
|---|---|---|---|
| Hero | 250 | 6 | Stair sheet |
| Two talking | 310 | 12 | Stair sheet |
| Six middle, sixteen far people | 423 | 41 | Stair sheet |
| Far crowd, 160 of 140 | 22 | 2 | Stair sheet |
| Hulls | 289 | 36 | counted |
| Halls, kitchens, masts, flags | 55 | 16 | *est.* |
| Seam steps, bridges, nets | 24 | 8 | *est.* |
| Street things: sledges, racks, spoons, lamps, pipes | 140 | 38 | *est.* |
| Landmarks | 30 | 8 | *est.* |
| Ground: floes and ice | 160 | 26 | Stair sheet |
| Holes, cracks, under-ice lights | 30 | 6 | *est.* |
| Water, lights, under-sky | 12 | 4 | counted |
| Breath, steam, drift snow | 66 | 16 | Stair sheet |
| Animals | 60 | 8 | Stair sheet |
| Middle and far world, sky, finish | 250 | 14 | Stair sheet |
| **Sum** | **2,121** | **241** | |
| Limit | 3,000 | 400 | |

What is left over, about 0.9 M triangles, belongs to the **street things**, not to finer hulls: this city is rich in what hangs, leans and dries.

- **Calls:** a hull stamp is two calls (solid, light) in each form; the far form is one stamp for all. Towns are not separate groups: the offset of a town is read in the shader (section 1, engine 3), so a city that moves costs no more calls than one that stands.
- **Shadows:** no sun in the long night; the moon's shadow is weak and reaches 95 m as now. Lamps are painted pools, but for the three nearest.
- **Crowd:** at most 24 full people, then the far crowd. On ice they slide: one pose, no walk, cheap and right.
- **Moving colliders:** none for the towns. At most 12 for hand ferries (states 3 and 4) and 6 sledges.
- **Inside:** four rooms under y −100: the hall of Guest 20×8, Supper's kitchen 12×8 (Seconds' is the same room mirrored), song school 10×7, Dry Socks 12×8. All others are seen through the open door.

### Getting about when it is open

| | Breathing, by day | Wide |
|---|---|---|
| Gap | 20 to 28 | 43 to 64 |
| Hand ferry: a raft on a rope. They hang on the 39 shortest gaps that tie all towns together, laid out by code; nobody is ever more than one swim from one | 12 s | 25 s |
| Glide from keel or mast (22 m high) | yes | from a mast |
| Tidehand's plates, stonehand's stones thrown as steps | 6 to 9 plates | with rest on drift pans, 2 in each gap |
| Swim (3.4 m/s) | 8 s, then wet | 16 s, then wet |
| **By night** | the city is closed | skate from town to town: 4 to 6 cm, no pad but the towns |

### Never stuck

1. In the long night no way has less than 3.9 cm: whoever creeps gets across. Everywhere.
2. Towns never close further than 6 m. Nobody can be caught between two of them, in any state.
3. In water a current carries you to the nearest flank, and there is a net every 20 m.
4. People, pins and pages belong to towns and move with them. No landmark stands in Thursday, Windfall or Crumb, the three that leave in the *Moored* city. What stands on open ice (Spoon Line, First Reach, the Cutting Floor, proof 4) lies in spring on a moored pan of 20 m at the same place, one ferry stop or one night's skating away.
5. `reach.mjs` runs seven times: state 0, and 2, 3 and 4 at noon and at midnight.
6. Broken ice heals. A hole is never saved.
7. A town waits if the hero stands on a ferry rope or between ferry and flank.

---

## 3. The other places

### Keel

*One boat a year. Seventeen roofs.* Plan: `floe-keel.svg`.

- **Plan:** seventeen hulls, keel up, in two rows round a yard: seven at 56 m, ten at 92 m from (−950, −4120), doors to the yard. At the north-east end the boat that is being built stands open, 24 m long, and from her bow the Long Slip runs 235 m to the sea. List post in the middle. Sail loft and steam box at the yard's north side.
- **Walk:** round the yard; under the ribs. **Climb:** the ribs, 8 m, to the bow. **Glide:** from the bow down the slip on to the ice, 260 m. **Slide:** the slip itself; on a sledge from the top one arrives at the Hinge with about 11 m/s (a push of 6, then 1 in 35 on ice; *est.*).
- **What it is about.** Each year Keel launches one boat, and in most years one more "fails her trials" and becomes a house. The boats that failed are the best built of all. A family needed a roof, and nobody wanted to have asked for one.
- **Set piece, "Nine nights of water"** (10 min): the slip is too flat. So for nine nights the village pours water on it, thin, from the top, and on the tenth pulls. You come on the ninth. You pour (or freeze, or keep the kettle hot, or fan the frost), and must keep one long sheet even: a dip stops a boat, a bump turns it. Then eighty people take hold, and she goes; you run in front of her with the lamp, because somebody has to, and the only brake is that everybody lets go at the same moment.
- **Not to be taken for:** a dwarf forge or a shipbreakers' beach. It is a village that is bad at saying a kind thing aloud.

### The Breathing Hole

*A queue.* Plan: `floe-breathing.svg`.

- **Plan:** open water, 96 m across, at (1920, −5680). Round it 10 m of black ice, 5 to 20 cm, then grey, then white from 150 m on. On the west side a rampart of snow brick, 1.2 high, open to the south-east, where the ways come in. Nine small holes along it: the waiting places. Smew's hut and chair at the east rim; from there she sees all forty lamps, and they see hers.
- **How it works.** Everything in this sea breathes here. Whoever comes up to one of the nine small holes is waiting; whoever is in the pool is having a turn: ten breaths, then under. Order of size does not count. The seals grumble. Twice in a day somebody pushes in, and the whole row turns to look.
- **Walk:** creep, by the rampart. **Swim:** in the pool; the row looks at you too. **Climb, glide:** the Large One comes up in the middle once in a game hour, for twenty seconds. If you stand still where it will be, it carries you up 6 m and breathes out: an updraft of 14 m/s, enough for a glide to the city, 1.4 km, in good wind (*est.*). Somebody once left a chair on its back. It is still there.
- **Set piece, "Your turn"** (8 min): you need what lies on the ledge under the pool's rim, one breath deep. So you stand in the queue. In front of you: three heron-seals, a shoal, something with whiskers. You do nothing, for once, for two whole minutes, while the row tells you with small movements how it is done. If you jump the queue, the pool empties and you wait longer.
- **Why it matters.** The animals know first when the ice is going. When everything breathes at once and nobody waits, it goes tonight.
- **Not to be taken for:** a spirit pool. No glow, no carp, no wisdom. It smells, and Smew has a list.

### The Hush

*You track by eye. So does somebody else.* Plan: `floe-hush.svg`.

- **Plan:** 240 m round (4900, −4350), about 2,500 birches on open ground between 34 and 40 m, snow 1.2 deep, paths trodden to the knee. At the west edge, on the way in from both sides, the Last Sound: a bell on a post. A loop of tracks, 800 m. In the clearing at (4985, −4285) a boat, the right way up, bow to the sea. Outside the circle, on a rise beside the way from Last Lamp at 4700, −4090, 59 m high, a trodden place: **the Count**. From there, and from nowhere in the wood, all forty lamps of Wintermeet can be seen, 4.4 km away.
- **The rule:** within the circle all sound is zero. No music, no steps, no words: people speak with their hands, and the words stand on the screen as always. **What you would hear, you see instead:** snow falls from a bough where somebody passed; breath stands in the air for eight seconds; tracks have an age (sharp, crumbled, filled).
- **Walk:** in tracks 6.4 m/s, in deep snow 2.2. **Climb:** birches bend; hang on one and it lays you down gently on the other side of a drift. **Jump:** shake a bough on your own tracks, and they are gone.
- **Set piece, "Two sets of tracks"** (12 min): you follow prints. After a full round you find your own, with somebody else's in them. Now you think. Walk backwards, wait under a bough, go round the other way, stand still and let your breath go inside your collar. She is always half the loop away, she walks at your speed, she stops when you stop, and she sweeps. There are four ways to meet her; the plainest is to sit down in the middle and take out food for two.
- **Not to be taken for:** a haunted wood. Nothing in it wants to hurt you. It is the best place in the world to not be found, and somebody has overdone it.

### Between them

The ice is the fourth place. **The Board** (−930, −5270), a black field of 660 × 470 with 51 white pans in it, is where the coast comes to play (section 6). West of it stand the sledge club's six chairs.

---

## 4. Kit list

*Stored* is what the pack holds, *used* how often it stands in the region (*est.* but for hulls, masts, kitchens). Made in `tools/blender/props/floe/`. Backs and undersides are finished: one walks on keels and looks up into hulls. No writing. **Colours:** tarred plank `4a4038`, limed `b9b09a`, bare `8f7a5c`; snow brick `b7c1c8`, lit `e8d39a`; sailcloth `cbbf9f`; rope `93805a`; horn `d8c9a4`; copper `a8693f`; ice, two facets `6f8f98`, `a9bec0`, rim `eef3ee`.

| Part | Size w×h×d | Stored | Used | What makes it ours |
|---|---|---|---|---|
| hull skin 13 m, one half | 13×2.7×3 | 2,600 | 2,700 | a second, smaller plank skin leaves a gap that light runs in; mirrored by the builder |
| hull skin 22 m, one half | 22×4×4 | 3,600 | 100 | the same, with a hatch that smoke goes out of |
| hull inside, one half | 12×2.5×2.8 | 1,400 | 240 | ribs, hammocks, a shelf that follows the bend; seen through doors only |
| stern with door, two | 6×2.7×0.5 | 1,300 | 1,474 | the rudder is the door handle |
| porch | 2.4×1.8×2.6 | 900 | 1,474 | dips before it climbs; a brush for the snow, a hook for the runners |
| sail lean-to | 7×2.4×3 | 800 | 190 | stiff with ice, and rings when knocked |
| sleeve between two hulls | 2×2.2×2.4 | 400 | 90 | joins them stern to stern, like two people talking |
| open workshop side | 9×2.4×1.5 | 700 | 64 | lifted on two oars |
| keel path, 4 m | 0.4×0.5×4 | 160 | 4,600 | a hand rope on horn hooks, worn bright |
| stove pipe | 0.5×1.6×0.5 | 260 | 1,474 | three jars without bottoms, the last one bent to the lee |
| middle form of each (8) | – | 8,800 | – | same outline, light painted |
| snow-brick wall | 4×1.3×0.5 | 380 | 900 | every course leans in; bricks marked with the thumb of whoever cut them |
| snow-brick windbreak | 5×2×1 | 520 | 60 | bent like a hand round a match |
| the Hall Again | 44×11×18 | 9,000 | 1 | vault in the shape of an upturned boat, ribs of real ribs, sail for a roof; no dome |
| mast, three heights | 1×22×1 | 2,100 | 40 | carries lamp, furled sail and washing at once |
| sail, set | 12×9 | 600 | 40 | one colour, one town |
| flank step | 2×0.9×0.8 | 180 | 420 | planks frozen in, sanded with ash |
| climbing net | 3×1.2 | 240 | 330 | each knot has a wooden bead for cold hands |
| folding bridge | 1.6×0.6×8 | 900 | 24 | a ladder that is a spine: folds on one back |
| hand ferry | 3×0.5×4 | 700 | 12 | half a barrel hoop as a rail; you pull yourself over |
| talking pipe | 0.2×4×12 | 260 | 80 | ends in a mitten that one takes off to speak |
| spoon stake | 0.1×1.8×0.1 | 90 | 140 | two spoons, one tin, one wood: they answer each other |
| sledge, long | 0.8×0.7×4 | 1,300 | 50 | tied, no nail; it bends round a bump |
| chair sledge | 0.7×1.3×1.6 | 1,500 | 12 | a kitchen chair that nobody could spare, on runners |
| ice sail-sledge | 2.4×6×4.5 | 2,200 | 6 | two old hatch covers and a tablecloth |
| runners, pair | 0.1×0.1×0.4 | 160 | 200 | horn, curled once, never twice the same way round |
| drying rack | 3×2.4×1 | 420 | 160 | comb of old oars |
| kettle rack | 6×2×1 | 1,900 | 1 | forty kettles |
| stew pot with half lid | 2.4×2.6×2.4 | 1,700 | 2 | the lids fit only each other |
| fishing hole and stool | 1×0.6×1 | 300 | 30 | a lid with a coat hook |
| washing line | 9×1.8 | 420 | 90 | frozen shirts stand up by themselves |
| snow brick, pile and sledge | 1.2×1×0.8 | 280 | 80 | cut on the slant, so that it stacks as a curve |
| mooring ring | 1.8×0.7×1.8 | 1,100 | 1 | worn on the side towards the Room |
| the Table | 9×0.8×5 | 2,600 | 1 | forty boards of different wood, one gap |
| ship's ribs, set | 18×8×10 | 3,400 | 1 | the only straight timber in the city |
| dumb bell | 1.2×1.4×1.2 | 700 | 1 | no clapper; a mitten hangs in it |
| Crumb's lamps | 0.3×1×0.3 | 140 | 18 | each a different jar |
| the big scales | 4×4×1.5 | 1,600 | 1 | pans are boats |
| candle light tower | 1.6×3×1.6 | 800 | 1 | one candle, forty mirrors of tin |
| apple hull | 14×6×6 | 3,000 | 1 | ribs glazed with ice panes |
| tilt pivot houses | 13×4×6 | 2,400 | 2 | one wall long, one short |
| Keel: boat in build | 24×8×8 | 7,800 | 1 | ribs steamed over kettles; no two planks from one ship |
| Keel: slip cradle | 6×1.2×3 | 900 | 2 | runs on ice, steered by two people with nothing to hold |
| Keel: steam box, pitch kettle | 6×2×1.5 | 1,500 | 1 | as long as the longest plank, and it breathes |
| Keel: sail loft | 38×6×14 | 3,800 | 1 | floor waxed, for sliding a sail about; one works in socks |
| Keel: list post | 0.5×4×0.5 | 700 | 1 | a plank for each year, nailed over the last |
| rampart, Breathing Hole | 4×1.2×1.5 | 420 | 28 | with elbow rests at three heights |
| Smew's hut | 9×3.4×4.6 | 2,900 | 1 | window on all sides, chair outside |
| pool rim | 8×0.6×3 | 600 | 40 | broken plates, two flat facets, one bright edge |
| ice plate, wave-lifted | 3×1.5×0.6 | 180 | 120 | finger edges, slid over each other |
| pressure ridge | 8×3×4 | 700 | 60 | blocks as big as tables, one always with a face-high step |
| frost flower patch | 1×0.1×1 | 140 | 400 | grows only where it is thin |
| birch, five | 4×11×4 | 7,500 | 2,500 | snow lies in forks like sleeping cats |
| fallen birch arch | 7×3×2 | 900 | 14 | crawl under, or shake it |
| snow bough, dropping | 3×1×2 | 300 | 60 | falls without a sound |
| last hull on her cradle | 16×6×6 | 6,200 | 1 | the right way up; ready |
| bell post | 0.4×2.6×0.4 | 400 | 1 | rings outside, not inside |
| drift hut, on the land way | 5×3×4 | 1,600 | 2 | a wardrobe laid on its back |

**Stored sum: 98,350 triangles** at 4.1 bytes = 403 KB. The eight house stamps are put together from the first ten parts and are not stored; a near stamp comes to 7,000 to 11,000. The far model of the city (19,000 triangles: streets are light, towns are shadow) is laid out by code from the list of towns.

- *From the shared pack:* lantern, stone lamp, crate, barrel, basket, jars, sack, bench, stall, ladder, logs, goods.
- *Moving, origin at the hinge:* folding bridge, sails, kettle lids, lift of the wooden lid on the ring, scales, slip cradle, snow boughs, ferries.
- **Rule for all planks:** a hull is lashed, and where it is lashed one sees rope. Copper rivets only at stem and stern. A boat from here gives when it is hit.
- **Rule for snow brick:** courses follow the curve of a hull, never of a ball. If a thing looks like a dome, it is wrong.

---

## 5. People

Nine, and Tavik when he is with you. Tolva, Mirrel, Smew and Esker get their own bodies; the other five wear an outfit and one signature piece of at most 14 KB. All have their own head. Main colours are at least 49 apart (sum of three channels) from each other and from everybody in the delta and the Stair Country; `floe.mjs` checks it. Skin: dark brown Tolva, Varri; warm brown Mirrel, Smew, Ruvan (as Tavik and Una); olive Oddo, Esker; ruddy Bexa, Ilko. Names are ours; none was taken from a people of the north.

| Who (build, metres) | Black shape | Face and hair | Clothes and colour | The one thing nobody else wears | Stands, moves |
|---|---|---|---|---|---|
| **Tolva of Restless**, 71, speaker of the Table (f, reed, 1.75) | a mast with its sail furled on one side | long, hollow cheeks, very still eyes; white hair cropped like a brush | silver sailcloth wrap coat to the ankle `c9ced6`, one shoulder rolled thick; dark sash | a bell clapper on a cord, long as a forearm | straight as a plank; puts her stick down before each word, not each step |
| **Mirrel of Low Voice**, 58, ice pilot, keeper of the song, Tavik's aunt (f, barrel, 1.64) | a bell with a long pole across it | broad, laughing creases, one eyelid lower; hair in two loops, grey at the front | plum quilted coat `8e2f86`, skirt split in four; hat brim of waxed sail, turned to the wind like a small sail | pole of 2.6 m with eight horn rings and one groove without a ring | feet flat, wide; taps before she stands |
| **Ruvan of Elbow**, 39, seam-setter (m, wedge, 1.84) | a man with a ladder folded on his back | square, tired, short beard, soft eyes | vermilion short jacket `c2331a`, grey trousers to the calf, felt boots | a lamp on his chest, always lit, so that his daughter can see his hands | turns his front to whoever he talks to; bends his knees to her |
| **Smew of Elbow**, 11, counts the turns (f, small, 1.37) | a chair with a flag, and a very large hood in it | round, gap in her teeth, brows that do the shouting; black fringe | yellow coat `f0b62e` with two rows of pockets, thick socks | boots tied round her neck: she reads the ice with her feet | never leans back; hands never still; on ice she slides one foot and stops |
| **Oddo of Supper**, 52, cook (m, reed, 1.88) | tall and bent, half a round shield on his left arm | long nose, wet eyes from onions; thin moustache | beet-red wrap apron `7a1238` over cream sleeves tied up | the left half of a pot lid | tastes the air; steps back from everything to look at it |
| **Bexa of Seconds**, 50, cook (f, round, 1.52) | short and wide, half a round shield on her right arm | dimples, chin first; a knot of hair with a spoon through it | salmon wrap apron `d98a72`, dark blouse | the right half of that lid | arrives before her voice is finished |
| **Ilko of Brick**, 23, brick runner (m, slight, 1.71) | five steps of snow on a back frame, leaning forward | wind-red, sharp cheekbones, split eyebrow; fair hair frozen to one side | ice-teal jacket `4fa39a`, leg wraps, sleeves tarred to the elbow | the frame, always loaded, always dripping | cannot stand still or the bricks drip on him; drifts in small circles |
| **Varri of Keel**, 64, shipwright (f, barrel, 1.72) | an anvil: huge shoulders, narrow below | heavy brows, burn on one cheek, small neat mouth; iron plait round her head | tar-black coat `17181c` with one line of copper rivets | a collar of twelve wooden clamps | runs a thumb along whatever she talks about, people too |
| **Esker**, 29, keeper of the last hull (f, plain, 1.73) | a broken birch with a broom for roots | wide-set grey eyes, lips cracked, no smile lines yet; pale brown hair under the hood | birch-white coat `e6e2d6` with torn dark dashes, wrapped twice round | a birch broom hung behind that sweeps out her tracks | walks heel in your print; stops when you stop |

| Who | Stands at x, z | Outfit + piece | Hand | Wants | Voice | Says |
|---|---|---|---|---|---|---|
| Tolva | 392, −5063 | own | plain | not to be the one who says it | few words, each put down like a stone | "We have never held still for anybody. Write that. Do not write that I looked away." |
| Mirrel | 777, −5190 | own | plain | that Tavik comes home before she forgets a verse | sings, stops, talks through it | "It starts at the second verse. We are modest." |
| Ruvan | 594, −5274 | `f_seam` + ladder, lamp | stone | a doctor who can find the door | short, practical; his hands say the rest | "A song is lovely. She cannot hear it. Print me." |
| Smew | 1990, −5668 | own | plain | to be asked about ice and not about her ears | with her hands: exact, rude, funny | *"Everybody looks at my ears. The ice is over there."* |
| Oddo | 483, −5298 | `f_kitchen` + lid | ember | Bexa to say that his half is the better one | sighs, adjectives | "Mine is the half with the reason in it." |
| Bexa | 617, −5157 | `f_kitchen` + lid | plain | Oddo to come over and fetch the pot himself | orders, laughter, orders | "Tell him it wants salt. It does not. Tell him." |
| Ilko | 259, −5092 | `f_brick` + frame | tide | a rival | one breath behind himself | "Cannot stop. They melt. Come along if it is long." |
| Varri | −884, −4166 | `f_keel` + clamps | stone | a boat that nobody needs as a roof | measures, then talks | "She failed her trials. ~ Do not look at me. She failed them very well." |
| Esker | 4972, −4274 | own | tide | that somebody asks for nine hulls and not for one | hands; outside the Hush she whispers, out of practice | "On still nights I hear them sing, from the hill. They leave us out so carefully." |

**Smew.** A fever last spring took her hearing. She is not sad, not wise, and not healed at the end. She is good at a dangerous thing and tired of being carried. Everybody on the floes speaks with their hands, and has for a hundred years: *far-hand*, the pilots' language, made for talking across water and wind. So nobody had to learn anything for her, and she is ruder in it than anybody. Her lines are written like all others; the first time, once: `'*She says it with her hands. Everybody here can.'` The hands are drawn: twelve gestures of our own (`moves.ts`), not taken from any real sign language, and shown to somebody who signs before they are kept.

**Far-hand** is also for the player. With the spyglass up, one can talk across a street or 300 m of ice. Four things can be asked at a distance: *come, wait, how thick, where to.*

### Six outfits (≤ 50 KB each, six ways to wear each)

| Id | Who | Cut | Loose pieces | Colours |
|---|---|---|---|---|
| `f_quilt` | townspeople | quilted wrap coat to the knee, sash twice round, split skirt, felt boots | brim hat, collar shawl, mittens on a cord, basket | tar brown, slate, moss |
| `f_seam` | seam-setters, pilots | short jacket crossed high, trousers in leg wraps, runners on the belt | rope coil, pole, chest lamp, hood | brick, plum grey, ochre |
| `f_brick` | brick runners, sledgers | tight quilted vest over a tarred shirt, wraps to the knee | back frame, wrist guards, goggles knitted with two slots | teal grey, sand, rust |
| `f_kitchen` | cooks, bakers, laundry | wrap apron to the floor, sleeves tied up with a cord | head cloth, ladle belt, hot cloths | cream, beet, onion |
| `f_keel` | shipwrights, ropers | stiff tarred coat, open at the sides, wool below | tool collar, knee pads, shavings hat | black, copper, rope |
| `f_small` | children | grown-up's coat cut off and turned, two pockets too many | flag stick, tied-on cushion, big hood | all bright, all patched with sail |

**The lining.** Everybody's coat is lined with the old sail of their town. It is seen when they run, bend or fight: one flash of colour. In the crowd it is one number per person, and tells you where somebody is from. Not fur. No row of patterns at the hem.

### Size of the region

| | KB |
|---|---|
| 9 heads × 42 | 378 |
| 4 bodies × 110 | 440 |
| 5 signature pieces × 14 | 70 |
| 6 outfits × 50 | 300 |
| Kit | 403 |
| 5 new creatures × 50 | 250 |
| Words, packed | 85 |
| Code | 80 |
| Ground, list of towns, pages | 15 |
| **Sum** (limit 2,200) | **2,021** |

At the sizes things really pack to today (head 50, body 156, outfit 85, animal 90) the same list is 2,687. If gate 2 cannot do better, then in this order: Tolva and Esker get an outfit instead of a body (−284), two outfits become colours of others (−170), the ladletail shares the seal's skeleton (−40), the Hall Again and the sail loft are put together from stock (−50). That makes 2,143.

---

## 6. The bend: the coast's own way of moving

**Ice bends under you, and the bend travels with you.** You outrun it, or you wait for it to settle, or it breaks. That is the whole rule, and it is true: a team drove a snow scooter over sea ice 17 cm thick and measured it. Up to 3.5 m/s the ice lies under the load in a quiet dish. At 5.8 the dish is three times as deep. From 8 on the wave runs ahead and the ice under the scooter sinks *less than when it stands*.

Our paces fit it as if made for it: walk 1.8, **run 6.4**, sprint 9.6, runners 13, sledge 24.

> **Slow is dry. Fast is dry. Running is wet.**

`strain(v, cm, kg)` in `floe.mjs` is the rule as a function: `80 kg × dip(v) / (3.5 × cm²)`. 3.5 kg on a square centimetre is what engineers let ice carry with certainty.

| Ice | Creep, walk ≤ 3.4 | **Run 6.4** | Sprint 9.6 | Runners 13 | Sledge 24 |
|---|---|---|---|---|---|
| 3 cm | 2.6 stars | 6.9 opens | 1.5 sings | 1.3 sings | 1.2 sings |
| 4 cm | 1.5 sings | **3.9 opens** | 0.9 quiet | 0.7 quiet | 0.7 quiet |
| 5 cm | 0.9 quiet | 2.5 stars | 0.5 quiet | 0.5 quiet | 0.4 quiet |
| 6 cm | 0.7 quiet | 1.7 sings | 0.4 | 0.3 | 0.3 |
| 8 cm | 0.4 | 1.0 sings | 0.2 | 0.2 | 0.2 |

- **Quiet** under 1. **Sings** to 2: a clear note, frost jumps. **Stars** to 3.4: white cracks under you, 0.8 s, then it opens if the load is still there. **Opens** over 3.4: after 0.35 s.
- **Heavier things.** The same function with another weight. Button is 400 kg: at a gallop he needs 6 cm, standing 11. He knows it, and sits down where it is less. A sledge lies on 4 m of runner, so it counts as one person, laden or not.
- **Where we bend the truth:** in nature the bad speed is lower on thinner ice (about 3.6 m/s on 5 cm in deep water, *est.*). We keep one speed, the measured 5.8, for all ice, because a rule must be the same everywhere to be learnt. And 3.5 is the careful figure: real ice holds more. Nobody should learn from a game where to walk; the sheet's one safety line is Mirrel's: `~s This is a story. ~D On real ice you stay behind me.`

### How you know

| Sense | Thin | Thick | For whom |
|---|---|---|---|
| **Eye** | black, mirrors the lights, frost flowers | white, ribbed | everybody |
| **Ear** | high clear note (3,200 ÷ cm, in Hz) | low knock | who hears |
| **Foot** | the edge of the picture trembles once; the pad buzzes short and fast | long and slow | who does not |
| **Under-sky** | dark patch in the clouds | pale | who looks up |

Any one is enough. They never disagree. A setting shows the thickness as rings round the feet, for whoever wants it.

### The moves

| Move | How | What it gives | Numbers |
|---|---|---|---|
| **Creep** | hold the low key (a keyboard has no walk, so it needs a key of its own) | crosses all ice from 4 cm; lying flat (hold crouch): from 3 | 1.8 m/s; lying 1.1, load × 0.6 |
| **Pad** | get fast where it is white | the bad speeds happen on good ice | push 6 m/s²: 8 m/s after 5.3 m, 13 after 14 m |
| **Line** | from pad to pad without dropping under 8 | the skater's puzzle | tightest bend at 13 m/s: radius 24; coast loses 0.35 m/s² |
| **The hump** | on black ice, push through 5 to 6.6 without a break | starting where there is no pad | 0.27 s at full push; the ice opens after 0.35. Two stars open behind you and you are through. Works from 3.7 cm; on 3 it does not |
| **The Throw** (Ilko teaches it) | stop dead on ice of 6 to 15 cm | your own wave arrives 0.4 s later and throws you. On ice under 5 cm it breaks it instead: **never stop dead on black** | 0.24 m up for each m/s over 6: 1.7 m from runners, 4.3 from a sledge |
| **Borrowed wave** | hop when a wave passes under you: a friend's, a sledge's, your own come back from a wall | a jump half as high again | waves run at 5.8 m/s and turn at every flank and pressure ridge |
| **Knock** | run in a circle on purpose | a hole just where you want one | radius 6, each round doubles the load, for you run in your own wave: 6 cm opens after one, 10 cm after three |
| **Tow** | rope and hook to a sledge, a sail hare, a friend | speed for nothing | to 24 m/s |

So running, the thing one does everywhere else in this world, is here a tool for breaking. That is what makes old players new again.

**With the four hands:** tide makes plates (6 s; here always 12, it is night) and mends stars before they open. Stone throws a weight ahead: where it stays, you may go. Ember must keep its hands in its pockets, or uses them: a warm line drawn across a floe is a saw. Wind pushes you through the hump, from any pad and none. Plainhand has the pole: laid across, it saves you from every hole once.

### What the grey page taught

The rule was built before any model: `src/spike/bend`, one page (`node src/spike/bend/build.mjs`), First Reach and fifteen pans of the Board, played so far only by scripts (`node tools/world/bend.mjs`, `tests/bend.test.mjs`). Until people have played it, read this as what the numbers say, not as what is fun.

1. **The bend has to be drawn, and as a map draws a hill.** One line for each 3 cm down or up. Slow, it is round and lies under you. At a run it is three times as deep and a crest stands before your feet. Fast, you run on the crest and the hollow lies behind. The picture comes from a true wave field (128 × 128 over 64 m, 0.7 ms) and is as deep as the rule says at every pace to within a tenth, up to a sprint.
2. **"Fast is dry" hides the rule from whoever always sprints.** They cross First Reach in 22 s and meet nothing. So the wind puts **deep snow, 11 m of it, before the first black ice**: nobody leaves it faster than 4.8 m/s. A sprinter then hears two stars open behind them within ten seconds, and comes through dry. A runner gets wet. A creeper hears it sing. First Reach needs this drift, and so does every place where the rule is met for the first time.
3. **Black ice that teaches is 3.8 to 4.2 cm.** At 4.3 a run only makes stars and never opens; under 3.7 the hump cannot be done. Lanes of 4.4 to 5 cm in the table of section 1 forgive a run: right for Long Reach, too kind for First Reach and the Board. Both are 4.0 now, and vary by no more than 0.2 (the other lanes by 0.4).
4. **Spots of 3 cm** (frost flowers) belong at least 8 m behind the edge, where one is fast again.
5. **Letting go is the commonest way in.** In boots you slide from a sprint through the bad pace within two seconds: wet. On blades it takes 170 m, and then: wet. Stop on white. This is the second half of the rule, and nobody will guess it from the first.
6. **The one who goes first must be seen.** Mirrel waits at the edge of the black until you are within 20 m (14 s at most), goes low, and shows her own rings.

### Falling in

You fall in often. It costs eight seconds and some dignity: 7.3 from the splash until you stand.

1.3 s without breath, in which you hardly swim. Then to the edge *you want*, not the one you came from: the way out should lead on, or the lane is never crossed. Hold on; jump, or just keep pushing for two seconds. Out on your belly (1.6 s), roll 2.5 m away from the hole, lie, kneel, stand (2.2 s). The hole stays for 45 s and then skins over. Then you are wet, and in 20 s your coat is frozen: you clatter, glide 15 % shorter, slide twice as far, and the first blow in a bout breaks ice instead of you. Any kitchen, any fire, five seconds, and you are dry. No damage, no meter, no death by cold. People throw you a rope and a remark. Forty kitchens have forty remarks.

### What cold gives you, and no other region does

1. **Water is a building material, always.** Plates and columns last twice as long: 12, 52 and 80 s. By a cold wall for good.
2. **Wet cloth becomes a plank.** Dip a sail, hang it over an edge, wait 6 s: a bridge, a slide, a roof, a shield. By a fire it is cloth again.
3. **Snow is cut, carried, stacked.** A brick is 0.9 × 0.6 × 0.4. Three make a step, nine a windbreak, and behind a windbreak a fire burns.
4. **Breath shows.** Yours the wind; other people's, that they are behind the wall.
5. **Ground remembers.** Every track stays till the next wind, with its age.
6. **Everything carries.** One sledge for a house, a voice for a mile, a pipe from hull to hull.

### Fun for hours: what there is to do with it

| Run | Length | What it asks | Good time (*est.*) |
|---|---|---|---|
| The Way In | 456 m | one lane, creep or fly | 40 s |
| Left Boot to Right Boot | 260 m | on one runner: only left bends are easy | 45 s |
| Ship's Way and back through Long Street | 970 m | bend at Elbow at 13 m/s: radius 24 does not fit; use the flank | 85 s |
| The Plait | 1,085 m | three strands, 28, 24 and 36 wide, slanting | 95 s |
| Long Reach | 430 m black, no pad | one breath of speed, no stop | 33 s |
| Round the city | 3.9 km | wind from behind for a third, against for a third | 5.5 min |
| **The Board** | 51 pans | see below | – |
| Down the Long Slip | 235 m | sledge; brake before the Hinge | 25 s |

**The Board.** 51 white pans in black ice of 4 cm; from edge to edge the nearest is 21 to 46 m away. Start on one, and link as many as you can without ever dropping under 8 m/s and without touching the same one twice. The first line of ten is easy. Thirty needs the Throw. All 51 can be done: a search found such a line with no bend under 24 m (geometry only; nobody has skated it). The whole coast plays it, each town has a best line, scratched on a slate at the edge; Ilko's is 38. After every wind the drift changes six pans.

Why it lasts: speed is safety, so the player who dares more is safer. That is the reverse of every other cold region.

**Fights.** None on the road. Five bouts, by invitation, on ice of 8 cm inside a ring of packed snow, *first wet loses*: Knuckle's champion, Ilko, Oddo and Bexa together with the lid, Varri on her slip, and a heron-seal, which wins the first time. The ice under a bout gets thinner where people stand still: both must keep moving, and each blow sends a wave.

---

## 7. Story

### What happened

**A hundred years ago** the survey ship *Precise* broke into the winter city with **Lim Ossa** on board, who was to draw this sheet. Only what stays in its place can be printed, and only what is printed is sent flour. It had been a bad year. So forty-one towns agreed to hold still until she had finished. She had a ring set in the one floe that sits on a rock, and forty-one lines were made fast to it.

She was thorough. Spring came, the ice went, and the city could not. The lines hummed, floes climbed on each other. The smallest town was **Not Yet**: nine hulls of woodcutters, who spent half of every winter in the birches on the east shore, so that the song of the way began with them. In the night one of them went over the lines to the ring and cut them, one after the other, with a kitchen knife. Everybody was saved. Not Yet lay nearest to the ring. When it was light, it was gone.

The city told Lim Ossa that nobody had ever held still for her. It told its children that Not Yet had cut itself loose, because it did not like its neighbours. The song lost its first verse, because that was Not Yet's. But every winter since then all forty come back to exactly the places of the printed sheet, because the flour once came there, and leave one place free. They say it is chance. They have a word that means both *lost* and *kept*.

**Last spring** a fever went round. The healer, Una, had left for the war and stayed in the south. A carrier, Wen Tabi, came over the pass with her medicine. He had the old map: at the printed place was open water. He had the song: in the delta he had learnt it from Tavik, eight verses. Without the first he began on the wrong beach. It took him nine days. Everybody lived. Smew of Elbow does not hear any more.

**What each one knows.** Everybody tells you the story of Not Yet, gladly, and it is wrong. **Tolva** knows the truth: it is told to each new speaker, at the door. **Mirrel** has always known that there are nine rings on a pilot's pole and eight verses; since spring she knows what that cost, and has told nobody. **Esker**, great-granddaughter of the one with the knife, saw Tabi's lamp go by the wrong way, broke her family's silence, and called for an hour. She stood inside the Hush. **Smew** has worked most of it out. Nobody has asked her.

Nobody here is bad. They were ashamed of a thank-you, and let it grow old.

### The great question

*How do you print a city that moves?* Both ways of finding it have already failed once: the map, because the city moved; the song, because a verse was missing.

| Answer | On the page | For good | Who pays |
|---|---|---|---|
| **Publish:** print it where it lies | "Wintermeet. 40 towns. Moored." | State 2. New lines to the ring. The city never opens again. A doctor moves into Candle End, the carrier comes every week, the streets get names. The Room becomes a post office | Three towns, Thursday, Windfall and Crumb, are gone the next morning. Keel launches no more boats. The song becomes a skipping rhyme. In summer the streets are slush and people hack ice at night to keep the floes from grinding. Esker sends back the bell |
| **Seal:** print water | "Open water. No soundings." | State 3. They sail, all forty, sails up, wide apart. The song is sung whole, nine verses, and those who can sing it find them | Nobody else does. No doctor comes. Ruvan and Smew leave by sledge for the south (they are met again at Last Lamp); the chair stands empty. Supper and Seconds lie 50 m apart, and the stew is eaten in halves |
| **Amend:** print the pieces and the way to lay them (needs the clue) | A pocket with forty-one loose pieces of sailcloth, and nine verses. "Lay it yourself." | State 4. The city breathes: open by day, closed at night. The last hull is hauled to the Room, and a lamp is lit there. Whoever has the pieces finds it in a day: by ear, by eye, or by hand | The truth is said aloud at the Table; Tolva lays down her office. The survey calls the page unfinished. Nobody finds the way without learning something. And the one who teaches it, out there, on the ice, in all weathers, is Smew. Her father stands at the Hinge until he cannot see her any more, and then a while |

### The way through

| Step | What | Where | Minutes | Flag |
|---|---|---|---|---|
| 1 Way in | Mirrel at the Spoon Line; black ice; a song that starts in the middle | First Reach | 11 | `fl_in` |
| 2 One boot | Left runner, right runner; the first two kitchens; everybody tells you about Not Yet | Left Boot to Right Boot | 9 | `fl_boots` |
| 3 The Table | Ruvan wants a dot, Mirrel does not. **You** need three still days to draw. They say yes. Forty lines go to the ring | Guest | 9 | `fl_lines` |
| 4 Far-hand | Smew in her chair: turns, the under-sky, what nobody asks her | Breathing Hole | 7 | `fl_smew` |
| 5 Three pieces | the launch list; the cut end in the ring; the first verse, with the rope that fits | Keel, Restless, the Hush | in the pages | `fl_list`, `fl_rope`, `fl_verse` |
| 6 The Room | Tolva sweeps. She tells you. Then you choose: tell the Table tonight, or wait until the page is drawn. It decides who sings, who cuts first, and who comes | the Room | 9 | `fl_room`, `fl_told` |
| 7 Set piece | The Opening | everywhere | 21 | `fl_open` |
| 8 The page | On the ring, at the first sunrise | Restless | 9 | page `wintermeet` |

Sum 75. With seven pages of 20 (140), three proofs of 12 (36), one teacher of 10 and the road (36): 297 minutes, 5.0 h, as in `length.mjs`. Steps 1, 2, 4 and 5 in any order; whoever comes from Last Lamp meets the Hush first, and hears the first verse before anybody sings him the second. 3 needs 1 or 2; 6 needs 3 and all of 5. Pages at any time, Wintermeet last.

**The Opening** (21 min). *You asked them to hold still. That is why it happens.* Saved after every beat; a mistake costs time, never the run.

1. **Everything breathes at once** (2 min). At the Breathing Hole the queue breaks: seals, shoal, the Large One, all together, and then nobody. The water is quite flat. Smew signs one word. It is three weeks early.
2. **Home** (3 min). 1,085 m on runners with Smew on your back, tapping your shoulder: left, right, *faster*. Behind you the Plait turns from black to water. All rules of section 6, now in earnest; ice under 5 cm everywhere.
3. **The lines hum** (6 min). Forty ropes to one ring, each with its note: the higher, the tighter. If the inner ones are cut first, the whole weight hangs on the rest; so it goes from outside in. Mirrel sings from Low Voice, and with each verse five towns cut. You run where nobody has heard: eight towns, over opening streets, throwing yourself from your own wave. **Told before:** each town has its knife ready, and its oldest child holds it. **Not told:** nobody will be the first to cut, *because that is what Not Yet did*, and you must say it at each door.
4. **The pot** (2 min). Long Street goes, 17, 20, 25 m. Supper has the pot, Seconds the bread. Oddo jumps.
5. **The ninth line** (4 min). Eight verses are sung, and the ring still holds: the oldest rope of all, a hundred years frozen in, one end cut. Mirrel has no more verses. **Told before:** that evening a child put a lamp in the Room. On her hill Esker counted forty-one, counted again, and came: she sings the first one, out of practice, from the ice of the empty place. **Not told:** no lamp, nobody came, and you play it yourself, on eight plates, as you read it in the last hull. Tolva puts the clapper back into the bell in Guest.
6. **The knife** (1 min). You hold it. Give it to Tolva, to Ruvan, or, if she is there, to Esker. No answer is wrong; each says something else over the rope.
7. **Morning** (3 min). It opens. No crash: a long breath out. Forty masts, forty sails, forty colours nobody has seen together in a hundred years, and over them, for the first time on this coast, the sun.

### Seven pages

In italics the two voices, a / b. Every answer changes the place at once. Titles are the place names; the old map says Ice, sound; Wreckage; Kitchens 2 and 3; Hall, permanent; Fishing Ground; Limit of Survey; Wintermeet, 41 towns, position fixed.

| Page and question | Publish | Seal | Amend (needs the clue) | Clue, x, z |
|---|---|---|---|---|
| **hinge** How thick does the page say it is? *Mirrel / Ruvan* | *Forty centimetres.* Everybody takes the same line until it is not | *Nothing.* Each finds out alone. Two get wet a week | *Print the note.* A tuning fork hangs at the Hinge, and a black, grey and white stripe for whoever does not hear | Mirrel's pole: nine places, eight rings; 370, −4370 |
| **keel** Did she fail? *Varri / Ilko* | *Failed.* Orders go elsewhere. Roofs are begged for, aloud | *Launched, one a year.* The best boats of the coast stay roofs, and nobody knows it | *Print the hulls with their names, as houses.* Keel builds two a year, one of them on purpose | list post, year of the *Precise*: "lent: nine"; −950, −4112 |
| **supper** Is Long Street a street? *Oddo / Bexa* | *Street.* A sledge line is laid; the ice is worn thin by spring | *Water.* Nobody crosses; each half gets worse | *Street, until the lamps go out.* One bell for both kitchens | under the split lid, one recipe in one hand; 548, −5223 |
| **brick** How do you draw a hall that melts? *Ilko / Tolva* | *As it stands.* It must look like that every year. Ilko makes bricks, not halls | *Leave it out.* Nobody comes to help cut | *Twelve thousand bricks, and a date.* Every year another hall. Come and argue | last year's hall is in the wall: one brick with a drawing in it; 247, −5128 |
| **breathing** Is there always open water? *Smew / Varri* | *Always open.* Boats come to fish. The queue is gone in a month | *Nothing marked.* In the first fog a sledge drives in | *Print the order of turns.* People wait too. It suits them | Smew's list, with a line for "man"; 1990, −5668 |
| **hush** Does somebody live here? *Esker / Mirrel* | *One inhabitant.* Letters, soup, and visitors who whisper | *Limit of Survey.* She stays lost. She goes on counting lamps | *Print the tracks, not the house.* Whoever can follow them may knock | the first verse and a rope's end, in the last hull; 4985, −4285 |
| **wintermeet** How do you print a city that moves? *Ruvan / Mirrel* | above | above | above | the three pieces of step 5 |

### The song

Nine verses, nine legs of one way: from the Hush over Long Reach, the Breathing Hole, the Plait, round the lee, down Long Street, across the city, over Keel Reach, up the slip. In spring the lanes open where they were black in winter; so it holds all year. The tune of a verse is the ice of that leg: high notes thin, low notes thick. Everybody starts here:

> Keep the lamp behind your ear,
> keep the low ice on your right.
> Where it sings out high and clear
> go by quickly, go by light.

And this is the verse nobody sings. It is older than the quarrel: it only told people to leave the woodcutters room.

> Start from where you cannot hear.
> Nine of ours are in the white.
> Keep their place, and keep it clear,
> put a lamp out there at night.

### Twenty-one landmarks

Range: how near you must be to take a bearing. Coordinates for the winter city; in every other state the landmark goes with its town, or stands on its pan.

| Page | Name | Old map | x, z | Range | Note |
|---|---|---|---|---|---|
| hinge | The Hinge | Shoreline | 366, −4259 | 80 | The sea goes up and down. The land does not. This is where they discuss it. |
|  | The Spoon Line | Safe Route | 370, −4370 | 75 | If they ring, stay at home. |
|  | First Reach | Ice, sound | 372, −4462 | 90 | One can see a long way down. Do not stop to look. |
| keel | The Long Slip | Slipway | −811, −4262 | 110 | Boats do not slide down it. They are persuaded. |
|  | Next Year | Vessel, incomplete | −893, −4177 | 90 | It has been next year for as long as anyone remembers. |
|  | The Good Roof | Wreck 4 | −988, −4079 | 75 | She failed her trials. Nobody says which. |
| supper | The Hot Half | Kitchen 2 | 479, −5288 | 80 | Half of the red stew. The half with the reason in it. |
|  | The Passing Place | Street, 17 m | 548, −5223 | 80 | Two ladles meet here at six. |
|  | The Better Half | Kitchen 3 | 623, −5165 | 80 | The other half. Ask them which is better, and stand back. |
| brick | The Hall Again | Hall, permanent | 247, −5128 | 110 | Built every winter from memory. The memory has got bigger. |
|  | The Cutting Floor | Snow | −140, −5130 | 95 | A white field with corners. |
|  | Tilt | Level Ground | 100, −5283 | 80 | Walk to the middle. Everybody else does. |
| breathing | The Queue | Fishing Ground | 1920, −5628 | 90 | Nobody pushes. Somebody should study this. |
|  | Smew's Chair | (not on map) | 1988, −5668 | 70 | It faces the water. The stove faces the chair. |
|  | The Large One | Reef, uncharted | 1916, −5690 | 130 | Reefs do not usually breathe out. |
| hush | The Last Sound | Limit of Survey | 4680, −4390 | 80 | Ring it. Now take one step. |
|  | Two Sets of Tracks | No Inhabitants | 4900, −4500 | 70 | One of them is yours. |
|  | The Right Way Up | (not on map) | 4985, −4285 | 90 | The only boat on this coast that is not a roof. |
| wintermeet | The Room | Town 41 | 481, −5144 | 90 | Swept every morning. Nobody says for whom. |
|  | Restless | Mooring Stone | 398, −5072 | 90 | It has not moved for a hundred years. They are touchy about it. |
|  | The Table | Assembly | 315, −4970 | 85 | Forty boards, one from each town. It wobbles. That is the point. |

### Key scenes

**The second verse.** `*mirrel`, first meeting; sets `fl_in`.
```
yield '~s Stop. ~w No. Where you were.';
yield '*She taps the ice with her pole. It answers high and clear, like a cup.';
yield '~t Hear that? Four centimetres, and an opinion.';
const i = yield ['How do I get across?', 'Is it safe?'];
yield i === 0 ? '~w Slowly. Or very fast. ~S Not the way you came running just now.' : '~r No. ~w It is honest. That is better.';
yield '*She sings as she walks. It begins in the middle of something.';
const j = yield ['Is that how it starts?', 'What is it about?'];
yield j === 0 ? '~p At the second verse. Everybody asks. ~y We are modest.' : '~w Where to put your feet.';
```

**Three days.** Hall of Guest; sets `fl_lines`.
```
yield '*Forty boards, laid side by side. Each town brings its own and takes it home. In the middle is a gap, a hand wide.';
yield '@tolva ~s We have never held still for anybody.';
yield '@ruvan ~s Nine days. ~D There was a man out there with her medicine, and your map, and your song.';
yield '@ruvan ~d He stood where we are printed. It was water.';
yield '@mirrel ~D He sang it all the way. ~y He sang it well.';
const i = yield ['I can print you. I need three days, and you must not move.', 'Do you want to be found?'];
if (i === 1) yield '@bexa ~w By some. ~r Not by all of them on the same evening.';
yield '@bexa ~j Three days! We have waited longer for Oddo.';
yield '@oddo ~w I was thinking.';
yield '*A child lays a biscuit in the gap. Somebody takes it out again, gently, and nobody says anything.';
```

**The chair.** `*smew`, sets `fl_smew`.
```
yield '*She says it with her hands. Everybody here can.';
yield '~s You are standing in my light.';
const i = yield ['What do you count?', 'Sorry. (Try it with your hands.)'];
yield i === 0 ? '~t Turns. The fat one has had two. ~g He knows I know.' : '~r You said "soup". ~j Good soup, though.';
yield '~n They tell me the song is beautiful. ~d You should see their faces when they remember.';
yield '~S Ask me something about ice.';
```

**What one finds easier.** `*tolva`, the Room, at night; needs all three pieces; sets `fl_room`.
```
yield '*She sweeps the empty place. There is nothing on it.';
yield '~d They tell you at the door, when you become speaker. ~y Then they shake your hand, so that you cannot leave.';
yield '~D We did hold still. Once. For a map, and for flour.';
yield '~D And someone from here came over the lines in the night, and cut us loose. All of us. ~d With a kitchen knife.';
const i = yield ['She saved you.', 'And what did you tell your children?'];
yield i === 0 ? '~y Yes. That is what they tell you at the door.' : '~d That she did not like us.';
yield '~D It was easier to miss them than to thank them.';
const j = yield ['Say it at the Table. Tonight.', 'Let me finish the page first.'];
```

**An hour.** `*esker`, the last hull; sets `fl_verse`.
```
yield '*She talks with her hands, as one must in here.';
yield '~w From the hill one can see your lamps. Forty. We count them.';
yield '~d In spring a man went by with a lamp. He was singing. He had no first verse. I knew where he would come out.';
yield '~D I called him. ~d We do not call. I called for an hour.';
yield '*She does it again, so that you see how. Her mouth opens. Snow lies in the forks of the trees, and does not stir.';
const i = yield ['He could not hear you. Not from in here.', '(Say nothing.)'];
yield i === 0 ? '~D No. ~y I have worked out where I was standing.' : '~y Yes. ~d That is what he said, too.';
yield '~q The place. Do they still leave it free?';
const j = yield ['Every winter. They sweep it.', 'Nobody will say what it is for.'];
yield j === 0 ? '~D Who does?' : '~y No. ~d They would have to say it to somebody.';
```
She does not come with you. `~w If there is ever a lamp on it, I will see it. ~r I count very carefully.`

**Eight verses.** Only with Tavik, after the last scene; otherwise as a letter in Guest.
```
yield '@tavik ~d He came to me. In the delta. He asked if I knew the way, and I was so pleased.';
yield '@tavik ~D He asked me twice whether that was all of it.';
yield '@mirrel ~D I taught you eight. ~y I counted them for you on my own pole. There is a ninth groove on it. I said it was for luck.';
```

**The page.** `REACT.wintermeet`.
```
publish: ['@ruvan ~D There. ~w It is a very small dot. ~d It is the best thing I have ever seen.', '@mirrel ~y They skip to the fourth verse now. It has a good rhythm for that.', '*In the morning three towns are gone. They have rolled up the washing lines and left them, neatly, at the edge.'],
seal: ['@mirrel ~l Nine! ~w I can do it in one breath.', '@oddo ~d She is over there. I can see her ladle. ~D It is not the same, with a ladle.', '*A sledge leaves for the pass. On it are a man, a girl, and a kitchen chair.'],
amend: ['@smew ~s The third piece is upside down. ~j No. The other third.', '@tolva ~D I have something to say at the Table. ~y It is short. It should have been shorter a long time ago.', '@esker ~q Forty-one. ~d I counted again. ~D Forty-one.', '@ruvan ~s She goes with him as far as the Hinge. ~d As far as the pass. ~D ...As far as he needs.'],
```

### What people say about the delta

One line each, after that page is done.

| Delta page | Who | Publish / Seal / Amend |
|---|---|---|
| harbour | Bexa | "Port Vigilance. Does it bite?" / "Saltlantern. That I could eat." / "Halfway. To us, it is." |
| flats | Ilko | "They built a road on mud. I would have run." / "No road printed. Good. Quicker." / "A page that says *when*. Smew says that is a proper page." |
| magpie | Tolva | "So the whole crew is on the map. Were they asked?" / "A wreck, it says. We know about that kind of wreck." / "Two doors. I would have liked to be so clever." |
| terns | Oddo | "Lines in wet fields. They move. I sympathise." / "No lines? Then who do they not talk to?" / "It says who planted it. One should do that with soup." |
| tollgate | Varri | "Through the mountain. And who holds it up?" / "Over the top, then. They will need runners." / "Lessons at a gate. I would fail someone on purpose." |
| mirror | Mirrel | "They queue for a lake. We have a queue. Send them here." / "Only a lake. Say it often enough." / "Opening hours. The ice laughs at that." |
| fold | Esker | "A whole valley was found." *She is quiet for a while.* / "The white patch. I know that white." / "A letterbox. ...How big?" |
| windharp | Ruvan | "All those stairs, printed. Who carries the children?" / "Unclimbable. Tell that to a girl of eleven." / "Bring something down. Good rule." |
| `c.f.fin` 1, 2, 3 | Smew | "You were in the paper. You had your mouth open." / "They say you left things out. Which?" / "You wrote on it. With your hand! ~j So can I." |

Una sends one letter if she still lives in the Fold: `*Two spoons, morning and evening. Do not let Mirrel sing at the patient.*`

---

## 8. The rest of the hours

### Ten proofs

Each has a stone with one line by Lim Ossa. **S** = the story needs it. Bare hands are always enough; the program solves each before a person sees it.

| # | Line on the stone | Where | Idea and twist |
|---|---|---|---|
| 1 **S** | "Thin ice sings higher." | the Hinge | Five black plates, one weight, one good plate. Tap them. Then set the weight down: now they all sing lower, and the order has changed. |
| 2 **S** | "A frozen sheet is a plank." | Keel, under the sail loft | Dip a sail, hang it over the gap, wait. The far door needs the plank *and* a fire. Which first? |
| 3 **S** | "Everyone gets a turn." | rampart of the Breathing Hole | Three gates on one bag of air. Whatever you open shuts another. The answer has one move in which you do nothing. |
| 4 | "Fast is lighter than slow." | the Board, west edge | A sledge with a stone on it must cross 30 m of black ice. Pushed, it sinks. Find it a slope. |
| 5 | "Ice lifts what it holds." | Salt Lid | Freeze the 300 kg stone into a tub, let water in under the ice, and it comes up. Set it down on the other side: melt which end first? |
| 6 | "Snow keeps things warm." | Brick, in the wall | One bowl of water must stay water all night while the rest must freeze. Bury it. Then the bowl beside the fire freezes and the buried one does not. |
| 7 | "A wave comes back from a wall." | Both Sides, in the crack | A latch 20 m off, out of reach. Run, stop: your wave lifts it, falls, lifts it again. The door needs both at the same moment as a second one. |
| 8 | "Breath shows the draught." | Dry Socks, cellar | Four doors, one leads out. Breathe. The steam from the laundry lies about it. |
| 9 | "What tilts one way can tilt the other." | Tilt | The whole floe is the balance. You are the weight, so are the nine people having dinner. |
| 10 | "Ice can light a fire." | Keel, foot of the slip, on land | A bowl of water, frozen, is a lens. It cannot be solved in the long night, and the stone says so: "Not today." After the Opening it can. |

### Nine tales

| # | Name, place | What you do | Twist, and what stays |
|---|---|---|---|
| 1 | Forty Spoons, everywhere | eat in each kitchen, wash up, and get its spoon | Patience says "nothing yet": you sit until something bites, three real minutes. With all forty, your own board is let into the Table, beside the gap |
| 2 | Half a Recipe, Supper and Seconds | find out who took the other half | Nobody. They tore it themselves, at twenty, so that the two towns would always have to lie side by side. Each knows the whole by heart. Tell, or do not |
| 3 | The Bell That Does Not, Guest | why has it no clapper? | It hung in the *Precise*, and rang "all is well" that whole night. Tolva wears the clapper so that it never says so again |
| 4 | Nine Days, on the ice | follow Wen Tabi's old sledge track by what he threw away | At the end stands the sledge with five letters, undelivered. One is to him. He lost two toes; he comes back for the sledge, and for the soup |
| 5 | The Forty-First Line, Dry Socks | whose are the children's clothes? | They are washed every week and never worn. Every few years somebody quietly makes them one size larger. Esker has a cousin of six |
| 6 | Population: One, Crumb | count the inhabitants for the page | He counts himself eighteen times, by lamp. Invite somebody, or print eighteen |
| 7 | She Fails Her Trials, Keel | the new boat is perfect, and a couple at Good Enough is expecting | Help Varri find a fault. There is none, so you must make one that does not hurt her. Or launch her, and build a roof honestly |
| 8 | Three Rounds, the Board | race Ilko; race a sail hare; race Ilko with five bricks that melt | The third is lost by whoever arrives first: the bricks must be dry. The brick you saved is in the hall for good, with your thumb in it |
| 9 | A Knock at the North Door, North Door | somebody knocks at night | It is the wind. And once it is not: an ice pilot from another coast, who thought that nobody lived here. He has a page, too, and we are not on it |

### Three teachers

| Teacher | Bout | Move |
|---|---|---|
| **Mirrel**, plain, First Reach (**S**) | none. She walks behind you and says when | **The Listening Step:** stamp once and the ice answers in rings, out to 25 m: high and bright where it is thin. Also for anything hollow, in every region after |
| **Ilko**, tide, the Board | he never stops, and drips | **The Throw:** stop dead and let your own wave throw you. Off the ice: on wet sand and on water, half as high |
| **Varri**, stone, the Long Slip | uphill, on ice, with clamps | **Stiff Cloth:** snap a wet sail and it freezes in the air: shield, slide, step for four seconds. With an emberhand beside you it is a sail again |

### Six creatures

| Creature | Where | Outline and colours | What it does |
|---|---|---|---|
| **Heron-seal** (known from the delta) | Breathing Hole | as it is, with a winter coat, pale belly | waits its turn, and looks at you if you do not |
| **The Large One** | the pool, once in a game hour | only a back: 38 × 16, slate, moss, three birch saplings and a chair | carries whoever stands still. Nobody has seen the rest, and the sheet does not say |
| **Sail hare** | open ice, wind days, in sixes | white hare the size of a dog, ears as long as itself with a black edge | sets its ears to the wind and slides, sitting up. Hook on and be towed |
| **Ladletail** | under the streets, dusk | small brown otter with a flat spoon of a tail | steals spoons, and lines its nest with them. If tale 1 is missing one, look under the steps |
| **Lamp char** | under black ice, night | trout with a lit belly, in shoals of twenty; copper, with a green lamp | gathers where the ice is thinnest, because it is brightest there: living lane lights. Instanced, 60 triangles |
| **Birch-leg** | the Hush, and the land way at dawn | an elk 4 m high on four legs like birch trunks, antlers like a crown with snow in it | stands in the wood and is wood. Then four trees walk away |

### Wrong notes (10) and small finds (70)

A wrong note is one thing the old map says that your eyes deny within 30 m. Look, and correct it in three words.

| Wrong note | Truth | | Find | What |
|---|---|---|---|---|
| "41 towns", at the rim | forty. They all say it very fast | | bench, the ledge | one person wide; somebody scratched "two" |
| "Position fixed" | it lies exactly there. That is the odd thing | | bench, land way 3800, −4700 | faces the clouds, not the view |
| "Street, dead straight" | it bends round Elbow, which did not | | bench, Both Sides | half on each side of the crack |
| "Reef", Breathing Hole | it breathes | | camp, rampart | two elbow marks at three heights: the same child, growing |
| "Ice, sound", First Reach | sound, yes. It sings | | camp, Plait | nine burnt-out candles in a row, the last one half used |
| "Wreckage", Keel | seventeen households | | room under Lend Me | everything here is labelled "back on Thursday" |
| "No fuel", the Hush | an axe, still sharp | | leaf, spoon stake 7 | "If this rings you are too late to read it." |
| "Level ground", Tilt | put a ball down | | leaf, Ask Again | "Who asked this?" and under it: "Who asks?" |
| "Uninhabited after dark" | listen | | leaf, the Count | forty notches on a rail, each worn smooth: a finger has gone along them every night for a hundred years |
| "Kitchen 40: closed" | he is asleep, not closed | | shortcut, Thimble | the quilted tunnel, down to the street in five seconds |

1. Finds: 16 benches with a view, 14 camps or rooms with a story, 22 stray leaves, 18 shortcuts. 34 in the city, 8 each at Keel, Breathing Hole and Hush, 12 on the ice.
2. None within 60 m of its own kind. From each, the next small thing can be seen or heard; in the Hush only seen.
3. A camp tells its story in five objects, no text. A leaf: 30 words. A shortcut: 40 seconds saved. A bench looks at something that changes.
4. On the ice a find lies on a pan or at a ridge, never on black ice: nobody is lured to stand still where one must not.
5. In states 2 to 4 the twelve on the ice are gone, and twelve others lie where it was: on the shore, on drift pans, on the sea bed near the Hinge.

---

## 9. Order of building

### First: one street

**Long Street from the Room to Elbow, with the edges of Supper, Seconds and Restless,** and First Reach before it as a strip of 200 × 120. The other thirty-six towns stand as grey slabs with one lamp each. Whole ice, all states.

| Test | Pass | If not |
|---|---|---|
| **The bend, before any model:** grey ice, one pole, runners. Five people who do not know the rule | after five minutes four of five say it in their own words, and three go back to First Reach without being sent | the hump at 1.5× the load instead of 3×; then: rule only on lanes, white ice always firm |
| Slide 41 offsets every frame for a minute, 1,474 hulls, colliders on | ≤ 0.4 ms of script a frame, no collider rewritten, hero on a moving floe stays within 1 cm of his place on it | towns move only while nobody can see the seam he stands at |
| Triangles, calls, from Cold Shoulder's court eastwards and from the Room | ≤ 2.2 M, ≤ 260 | near hulls from 48 to 32 m |
| Frame on the owner's Mac at his window size | ≤ 12 ms | fewer street things in B and C towns |
| Longest load step while riding in on a sledge at 24 m/s | ≤ 4 ms | towns load as far form first, court last |
| Picture: the ledge, 200 pixels wide, black and white | a stranger says "something cracked, with light in it", and points to the dark piece | streets drawn 2 px wide in the far model |
| Picture: street at night beside the delta harbour at night | the same world, says a stranger; and nobody says "igloo", "Vikings" or the name of a series | more cloth, more wrapped clothes, less snow brick |
| Ears off, colours off (two runs) | First Reach is crossed dry both times | stronger tremble; larger frost flowers |

**What would change the plan.** If the bend is no fun in grey after two weeks, ice becomes simple (holds or does not, by colour) and the hours go to sledges and sails; the story still works. If forty frames cannot be had, the city stands still in every state but the Opening, which is then told in four scenes, and *Breathing* becomes "closed at night, open by day", changed while the hero sleeps. If the sky by region cannot be had, the long night is a permanent overcast.

### Then

| Gate | Work | Side by side | Done when |
|---|---|---|---|
| 0 | engine list in section 1: ice as ground, holes, 41 offsets, region sky | alone | the delta plays and looks exactly as before; its pictures are unchanged |
| 1 | the grey street and the bend | ground; play | table above |
| 2 | Smew (body, hands, socks) and Bexa (`f_kitchen` + lid) | people; kit makes the first 20 parts | ≤ 110 and ≤ 14 KB; told apart in black at 60 px; the hands looked at by somebody who signs |
| 3 | Long Street in full; hull stamps; eight A towns | two place builders; people make the other seven; story runs with grey stand-ins | steps 1 to 3 play; limits hold |
| 4 | the other towns (B 12, C 18, two A); Keel; Breathing Hole; the Hush | three place builders; proofs 1 to 3; teachers | the bot plays steps 1 to 6; `reach` in state 0 |
| 5 | the Opening; states 2, 3, 4 | story and play; nobody else in the city | bot through all three answers, told and not told; `reach` seven times |
| 6 | tales, seven proofs, creatures, finds, the Board, sound, music | all | one small thing a minute on every way, also on the ice |
| 7 | whole-region pass | one judge, beside the delta and the Stair Country | limits, size, reading aloud |

**Who waits for whom.** Everybody has the plan as data: `floe.mjs` gives every hull, street and pin in every state, and the winter ice, today; the ice of states 1 to 4 is the ground builder's first job. Story and people need only this sheet. Places need the kit's *sizes*, grey boxes on day one. Ground freezes the lanes at gate 1; after that nobody moves a town without running `floe.mjs`.

**Five builders, five first questions.**

- *Ground:* what is under the ice? Sea bed as `shape.mjs` says, 60 m down at the city; nothing is modelled deeper than 3 m but for the Hinge, where one can wade.
- *Kit:* what first? Hull skin, stern, porch, snow brick, mast, step, net. With these seven a town stands.
- *Places:* how do I build a C town in half a day? Hull positions from `hulls()`, stamp number from the same list, court free, kitchen at the court's lee side, mast in the middle, its one thing beside it, washing and racks between.
- *People:* who first? Smew: she decides whether hands can be read at 14 drawings a second.
- *Story:* where is the text about the way in from Last Lamp? Steps 1, 2 and 4 each need a second opening for a player who comes over the Hush and already knows the first verse. Mirrel: `~D Who taught you that? ~w ...No. Walk. Tell me while you walk.`

---

## 10. Where it comes from

**Measured in this project:** `atlas.mjs`, `shape.mjs`, `length.mjs`, `tuning.ts`; everything printed by `tools/world/floe.mjs`. Costs marked "Stair sheet" were sums there, too, not measurements.

**Read for this sheet, 25 December.** Facts only; no pattern, picture, name or story was taken.

- *How ice bends and carries.* Takizawa 1988, field studies of a sea ice sheet under a moving load: https://eprints.lib.hokudai.ac.jp/repo/huscap/all/20254/A36_p31-76.pdf · Barrette, ice roads and Gold's formula, A from 3.5 kg/cm²: https://tac-atc.ca/wp-content/uploads/barrette.pdf · https://en.wikipedia.org/wiki/Ice_road · breaking ice by its own wave: https://en.wikipedia.org/wiki/Resonance_method_of_ice_destruction
- *Why thin ice sings higher.* https://tc.copernicus.org/preprints/tc-2021-71/tc-2021-71.pdf · https://www.nationalgeographic.com/adventure/article/skating-thin-black-ice-creates-sound-nordic-spd · https://www.pbs.org/newshour/show/when-an-adventurous-skater-bends-thin-ice-this-frozen-lake-sings
- *Kinds of ice, leads, ridges, pools.* https://www.canada.ca/en/environment-climate-change/services/ice-forecasts-observations/latest-conditions/glossary.html · https://www.antarctica.gov.au/about-antarctica/ice-and-atmosphere/sea-ice/development-of-sea-ice/ · https://en.wikipedia.org/wiki/Flaw_lead · https://en.wikipedia.org/wiki/Pressure_ridge_(ice) · https://www.unis.no/wp-content/uploads/2017/01/Sea_Ice.pdf
- *The map in the clouds.* https://en.wikipedia.org/wiki/Water_sky · https://en.wikipedia.org/wiki/Iceblink · https://www.ccg-gcc.gc.ca/publications/icebreaking-deglacage/ice-navigation-glaces/page05-eng.html
- *Finding the way, testing ice; lanes that open at the same places every year.* https://en.wikipedia.org/wiki/Inuit_navigation · https://www.nationalgeographic.com/environment/article/how-inuit-avoid-falling-through-thinning-Arctic-ice
- *Boats that bend, sledges that are tied, winter houses, boats as houses.* https://www.historymuseum.ca/cmc/exhibitions/aborig/watercraft/wau02eng.html · https://en.wikipedia.org/wiki/Umiak · https://en.wikipedia.org/wiki/Qamutiik · https://www.nps.gov/articles/analyzing-early-driftwood-houses-of-coastal-alaska.htm · https://www.messynessychic.com/2017/04/04/postcards-from-a-seaside-village-of-upturned-boat-homes · https://atlasobscura.com/places/holy-island-boat-sheds
- *What is not ours to use.* https://wipo.int/documents/d/igc/docs-en-ngo-wssd_amauti.pdf · https://parks.canada.ca/culture/cseh-twih/202343 · https://www.cbc.ca/radio/unreserved/how-indigenous-traditional-knowledge-is-improving-our-understanding-of-aurora-borealis-1.7414899 · https://asiapacific.ca/publication/japan-air-self-defense-force-logo-sparks-debate · https://melbourneasiareview.edu.au/intellectual-property-japan-indigenous-ainu-should-be-better-protected/
- *Light.* https://en.wikipedia.org/wiki/Polar_night
- *What is said about other snow.* Steep: https://gamesradar.com/steep-is-beautiful-but-its-open-world-leaves-me-cold · Elden Ring, a player about the snowfield (forum, opinion): https://steamcommunity.com/app/1245620/discussions/0/3279193518787454193 · Genshin Impact, the cold meter: https://screenrant.com/genshin-impact-sheer-cold-meter-warm-up-easy/ and https://tvtropes.org/pmwiki/pmwiki.php/ScrappyMechanic/GenshinImpact
- *Cities of boats that exist already, to keep away from.* https://www.tvtropes.org/pmwiki/pmwiki.php/Main/CityOnTheWater · https://www.tvtropes.org/pmwiki/pmwiki.php/Main/BoatsIntoBuildings · the short story with a boat city that parts: https://reedsy.com/short-story/0ega87
