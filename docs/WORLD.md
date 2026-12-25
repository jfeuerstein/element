# The larger world

The plan for growing the game from one delta to a whole world. Nothing here is built yet except the delta itself.

- The map and every place on it: `tools/world/atlas.mjs`. It is the one source; change a place there and nowhere else.
- `node tools/world/check.mjs` checks the map on paper: places on dry land, in their own region, reachable in every stage, and how long each trip takes.
- `node tools/world/draw.mjs [folder]` draws it. The last drawing is `docs/world/map.webp`.
- Every place, name, people and shape is our own. Keep it that way.

## Size

| | Today | Larger world |
|---|---|---|
| Sheet of paper | 1.28 x 1.28 km | 16.6 x 14.1 km (13 x 11 sheets of the same size) |
| Land | 1.6 km² | 106 km² |
| Ground shaped by hand | 1.6 km² | 7.4 km² more, in 47 places |
| Longest trip between two places | 2 minutes riding | 21 minutes riding |
| Typical gap between neighbouring places | | 1.05 km: 80 seconds riding, under 3 minutes running |

The world is big because of the ground between places, and that ground is generated. It only works if it is never empty, so there is a rule: **something made by hand is always in sight, and something small is found at least once a minute.** The small things are of eight kinds, spread by rule and then looked at one by one: a view with a bench, a camp with a story, a bout, a creature to draw, a wrong note on the map, a stray page, a shortcut, a stranger who needs one thing.

## The world in one paragraph

A broken ring of land round the Middle Sea, open to the south. The Lantern Delta sits in the middle of the north shore, where the great river comes out, and stays exactly where it is. Up that river is the city on the locks. Behind the city are the mountains, behind the mountains the ice. West are the old front line, the hot springs and the volcano coast. East are the flooded wood, the white desert and the valley of the sundial. In the middle of the sea is the new city the four peoples are building together.

## Story: the second edition

The delta's story stays whole. Finishing it is no longer the end of the game: Meridian House has an atlas of the entire world, it is a hundred years old, and the delta has just shown you how a page can lie. You are asked to check the rest.

- Each region is one page with one question and three answers, as in the delta: publish, seal, amend. The answer changes the place.
- The roads out of the delta open after the first finished page, not after the last one. Someone who wants to walk to the far ice on the first evening can.
- Each region has its own thing to do that no other region has (`verb` in the atlas data). Bearings, climbing, gliding and the four hands work everywhere.
- Six wind houses still stand, one of them in the delta. Reach two, and a standing wind runs between them. That is the fast travel: two to five minutes in the air over country you know, flown by you.
- The last stage binds the book. What the regions were told decides what is in it.

## How the ground is made and loaded

What today's code does, measured here: the whole square is built at the start in one go (0.85 s, 9.9 MB); twelve source files assume there is only one square; the `Physics` grid cannot count past 6 km; there is one save mask for the whole world. All of that has to change before the first new hill.

1. **Sheets.** The world is cut into sheets of 1280 m. The delta is sheet 0, 0 and keeps its coordinates, so its people, clues, tests and saves stay valid. `Terrain` becomes a class that builds any sheet from a description.
2. **Three distances.** Near ground at 2 m steps in quarters of a sheet (640 m), about twelve of them in memory, 30 MB. Middle ground to 3 km at 8 m steps. The far world at 32 m steps, under 1 MB for all of it, made from `shape.mjs`, so mountains and cities stand on the horizon from the start.
3. **A worker builds the ground.** A quarter sheet takes about 0.2 s, off the main thread. At the fastest speed in the plan (24 m/s) a new row of quarters is needed every 27 s. A worker started from a file opened by double click works in Chromium (tested); Safari has to be tested on the Mac.
4. **Seams.** The delta's own ground is not touched. A band of 160 m outside its edge blends into the neighbours. Along that edge the ground today is 34 to 66 m high in the north and falls from about 45 m to the sea floor on the west and east sides.
5. **Origin.** The simulation keeps true world metres. Drawing is done relative to the middle of the current sheet, because 8 km out a 32-bit number moves in steps of 1 mm, which is enough to make ink lines crawl. Shaders that read a world position get `uOrigin`.
6. **Regions are folders.** `src/regions/<id>/` holds ground, places, people, talk, pages, animals, sky and music for one region behind one interface, and is loaded with `import()` when it comes near. The delta moves into the first such folder without changing.
7. **Far cities.** Each city and wind house has a far model (up to 20,000 triangles) that shows from anywhere, and gives way to the real one at about 600 m.
8. **People and animals** belong to sheets and exist only while their sheet is loaded. What they remember is in the save.
9. **Save version 4.** Region, sheet and position; the seen mask is kept per visited sheet at 10 m steps (2 KB each). Version 3 saves are read and carried over; a real one is kept as a test.
10. **Map screen.** Three steps: whole world, region, sheet. The world step uses the drawing code in `tools/world/ink.mjs`, with unknown regions left as paper.

## Budgets

| | Now | Limit |
|---|---|---|
| Triangles in a frame | 1.4 to 6.5 million (harbour) | 3 million everywhere |
| Draw calls | 158 to 587 | 400 |
| Main thread while a sheet loads | builds everything at the start | no step longer than 4 ms |
| Start to title | one square | not longer than now |
| Memory for ground | 10 MB | 60 MB |
| One region on disk (heads, bodies, props, words) | delta about 5 MB, plus 2 MB of hero and effects that everyone shares | 2.2 MB |
| One-file game | 8.7 MB | 36 MB, regions kept as unread text until needed (25 MB opens in under a second in Chromium) |

The harbour is already over the limit the design set. That is fixed in stage 1, before the world grows, and not after.

## Stages

Every stage ends with a game that can be played and delivered. It is fine to stop after any of them.

| Stage | Adds | Land | By hand | Places | People with names |
|---|---|---|---|---|---|
| 1 A table big enough | The engine above; the delta unchanged on it; grey ground for the whole world, so all of it can be crossed | | | | |
| 2 The city on the river | The Stair Country | 6.9 km² | 1.5 km² | 4 | 14 |
| 3 North to the ice | The Folds, the Floe Coast | 23.4 km² | 1.7 km² | 9 | 18 |
| 4 Out to sea | The Middle Sea, the Quarrel Isles; sailing | 2.5 km² | 1.1 km² | 7 | 14 |
| 5 West to the fire | The Truce Orchards, the Kettle Hills, the Cinder Coast | 26.9 km² | 2.0 km² | 12 | 22 |
| 6 East to the blank | The Answering Wood, the Blank, the Hour Valley | 32.7 km² | 0.9 km² | 11 | 16 |
| 7 The second edition | The Open Grass, the ending | 12.3 km² | 0.3 km² | 4 | 6 |

### Stage 1, step by step
1. Spike: two sheets side by side, one worker, one seam, walked and flown across. If crossing cannot be made smooth, stop and rethink the size.
2. Take the single square out of the twelve files: `layout`, `terrain`, `terrainMesh`, `water`, `flora`, `ink`, `post`, `keys`, `survey`, `player`, `head`, `map`.
3. Move the delta into `src/regions/delta`. All its tests, reach, abuse and bot runs must give the same result as before the move.
4. Far world and middle ground, far models as grey blocks, horizon and fog for long views.
5. Physics grid per sheet, people and animals per sheet, save version 4.
6. Harbour down from 6.5 to 3 million triangles: far versions of houses, people and trees, one draw call for things that repeat.
7. A first pass of the whole world in grey, with roads. Ride it end to end and correct the sizes on paper before anything is modelled.

### Stages 2 to 7, the same steps each time
1. Ground and roads of the region, crossed on foot, riding and in the air.
2. A kit of parts in Blender (`tools/blender/props`), listed per place as `model` in the atlas data. Judged on the bare stage from all sides first.
3. The places, set down with the kit. The city is one place at a time, finished before the next.
4. People: heads, bodies, own faces, own way of walking. Then the townspeople's outfits for that region.
5. The region's own thing to do, tuned until it is good on its own.
6. The question, its three answers and what they change.
7. Small finds between the places, sky, weather, animals, music.
8. Judge loop with fresh eyes, then the full checks.

## Checks

All of today's checks stay. New ones, each running per region so that they can run side by side:

- `reach` per region: every person, clue and pin can be walked to; and across every border on the roads.
- Seams: no step over 5 cm between sheets, on every seam, by numbers.
- Crossing: every road ridden at full speed; no frame longer than 25 ms on the Mac, no missing ground.
- Budgets: triangles, draw calls and memory at every place, printed as a table; over the limit fails.
- A bot run per region from an ordinary save, and one through all of them.
- Old saves open and nothing in them is lost.
- Originality: every new place, costume, animal and symbol compared with well-known ones before it is merged.

## Who builds what

One region folder has one owner at a time, so work side by side does not collide: one for ground and roads, one for parts and places, one or two for people, one for the region's own thing to do and its story. The engine, the merges and the final judgement stay in one hand.

## Risks

| Risk | What we do about it |
|---|---|
| Loading while riding stutters | It is the first thing built (stage 1, step 1), and the world's size depends on the answer |
| The ground between places is dull | The one-minute rule; the grey ride in stage 1 shows where it fails before it is painted |
| New places look less finished than the delta | One region at a time, judged beside the delta |
| Cities are too heavy to draw | Kits of repeating parts, far models, one district loaded at a time |
| Safari behaves differently | Tested on the Mac at the end of stage 1, not at the end of everything |
| It never ends | Every stage is a finished game |

## Regions and places

Written by `node tools/world/list.mjs` from the atlas data; do not edit below this line. Minutes are from Halfway harbour, riding and sailing.

### The Lantern Delta (built)
Eight pages, all built and playable today. 1.7 km² of land. Lives here: Everyone who stayed. Its own thing to do: taking bearings. Its question: Finished: the page the whole story is about.

- **Halfway harbour** (town). Where the story starts. Built.
- **The Windharp** (wind house, 0.9 min). The first of the six wind houses that still stand. Built.

### The Stair Country (stage 2)
The river comes down from the mountains in steps, and people have moved onto every step. 6.9 km² of land. Lives here: Clay Provinces. Its own thing to do: raising and lowering water to open the way. Its question: The top basin is dry. Does the page say so?

- **Twelvelock** (city, 3 min). The largest city in the world, built in the twelve basins of a river lock. Each basin is a district with its own water level, guilds and closing time. To move up in life you wait for the water to rise. Every map shows twelve full basins. The top one has been dry for eleven years, and the whole city politely looks the other way. *To model: lock gates, water lifts, quay houses in five heights, the Hour Bell, granary towers, barges.*
- **Kilnback** (town, 4.5 min). Potters living inside one long kiln that climbs a hill. The warmest beds in the provinces, and everything rings when you run on it. *To model: climbing kiln, chimneys, pot stacks.*
- **Halfmountain** (place, 4.3 min). Half a mountain. The other half is Twelvelock. Stonehands train on the cut face, which is a kilometre of ledges to climb. *To model: quarry face, cranes, stone sledges.*
- **The Gullet** (wild, 1.8 min). The gorge between the delta and the city. Teams haul barges upstream by rope, and there is always a place on the rope for one more. *To model: towpath, hauling posts, rope bridge.*

### The Folds (stage 3)
The mountains between the farms and the ice. One road goes over them and it is made of rope. 11.9 km² of land. Lives here: Rope folk and the Wind Houses. Its own thing to do: hook lines from pillar to pillar. Its question: Which pass do you print, and who does that ruin?

- **Ropewalk** (town, 6.8 min). A town hung on ropes between three rock pillars. No two houses touch, and moving house means exactly that. *To model: hanging houses, net streets, rope lifts, three pillars.*
- **Letter Pass** (place, 4.5 min). The one road north. Travellers leave letters on the lines here and the wind takes them. Sometimes it brings one back. *To model: letter lines, wayside hut.*
- **The Slow River** (wild, 5.3 min). A glacier, and the true source of the delta. A hundred years of lost things stand in the ice in the order they fell in. *To model: ice walls, frozen wagons, an old survey sledge.*
- **The Loft** (wind house, 6.7 min). A wind house made of ribs and sails that turns to face the weather, so the way in is never where you left it. *To model: turning house, sail ribs, saddle rocks.*
- **Last Lamp** (place, 8.8 min). The inn before the snow. It has one rule: whoever arrives last tells the story. *To model: inn, lamp mast.*

### The Floe Coast (stage 3)
Snow country, and beyond it a city that is only there in winter. 11.5 km² of land. Lives here: Floe Towns. Its own thing to do: reading ice before it opens. Its question: How do you print a city that moves?

- **Wintermeet** (city, 7.1 min). Forty towns on forty ice floes. In the long night they freeze together into one city, with streets along the seams. In spring the streets open and the city sails apart. Its houses are upturned hulls, sailcloth and snow brick, lit from inside under the northern lights. *To model: hull houses, seam bridges, snow-brick halls, floes in three sizes, sledges, sky lights.*
- **Keel** (town, 7 min). A shipwright village that launches one boat a year and lives under the ones that failed. *To model: slipway, ribs of a ship, hull roofs.*
- **The Breathing Hole** (wild, 9.2 min). A pool that never freezes. Everything in the northern sea comes up here to breathe, and they take turns. *To model: ice pool, heron seals, one very large back.*
- **The Hush** (wild, 10.7 min). Birch forest under deep snow that swallows every sound. You track by eye, and so does whatever is tracking you. *To model: snow birches, tracks, a hidden cabin.*

### The Middle Sea (stage 4)
The water everyone shares. You sail it yourself, on the Patient Heron. 1 km² of land. Lives here: All four peoples at one table. Its own thing to do: sailing, with the real wind. Its question: Whose names go on open water?

- **Fourtables** (city, 2.4 min). The new city, two years old and still wet. Each people built one quarter and all of them argue over the square in the middle. Meridian House stands here, with every page ever drawn. *To model: four quarter kits, the Council Table, Meridian House, unfinished bridges, scaffolds.*
- **The Lamp Skerries** (place, 3.8 min). Seven small lights kept by seven sisters who signal gossip across the water at night. You learn to read it. *To model: seven lamp houses, landing steps.*
- **The Drowned Mile** (wild, 4.4 min). A stone road under the sea with the arches still standing. At low tide you walk it. At high tide you dive for what fell off. *To model: arches, sunken carts, sea grass.*

### The Quarrel Isles (stage 4)
Five islands, five ways to stand, and a hundred years of arguing about it. 1.5 km² of land. Lives here: Five schools of fighting. Its own thing to do: bouts with a different rule on every island. Its question: Which island is first? The page needs an order.

- **Palm** (town, 4.5 min). The biggest of the five fighting islands. Its school teaches only how to be pushed, and nobody has moved them yet. *To model: school hall, bout decks, stepped harbour.*
- **The Raft Ring** (place, 4.9 min). Once a year the five islands tie their boats together and settle everything. The floor moves. That is the point. *To model: boat ring, banners, stands.*
- **Kindly Wreckers** (town, 5.9 min). Their grandparents lured ships onto the rocks. They run the best rescue boats on the sea now, and never mention why. *To model: lookouts, rescue boats, houses of ship timber.*
- **The Gull’s Table** (wind house, 6.1 min). A wind house on a sea stack with no stair, no rope and no landing. Guests were expected to arrive properly. *To model: sea stack, round hall, nests.*

### The Truce Orchards (stage 5)
Ninety years of front line, planted with fruit trees by the people who dug it. 9.4 km² of land. Lives here: Both sides of the war. Its own thing to do: finding a safe way through ground nobody has cleared. Its question: Where was the border? Two answers, both sworn to.

- **Nobody’s Orchard** (place, 4 min). Four kilometres of trenches full of cherry trees. Veterans of both armies pick side by side and do not discuss it. *To model: trench walls, ladders, old trees, picking carts.*
- **The Two Walls** (town, 5.2 min). Two fortress walls facing each other across a field. A town leans on the back of each. The children play in between. *To model: two wall kits, the field, the swing bridge.*
- **Softiron** (town, 5.4 min). A foundry that melts war engines into bells. Every village is owed one, and you carry some of them home. *To model: foundry hall, engine wrecks, bells.*
- **The Quiet Mile** (wild, 2.4 min). The stretch nobody cleared. Old ember jars sleep under the grass. You cross it slowly, or in the air. *To model: ember jars, markers, sunken wagons.*

### The Kettle Hills (stage 5)
Hot springs, tea terraces, and a seaside town where an army came to rest and never left. 9.5 km² of land. Lives here: Tea growers and old soldiers. Its own thing to do: riding steam. Its question: Do the deserters go on the page?

- **Steepwater** (town, 9.6 min). Tea terraces watered by hot springs. The whole hill steams at dawn, and the strongest tea is made at the top. *To model: terraces, bath houses, drying lofts.*
- **The Glass Road** (place, 8.3 min). One night of the war melted this road. It sings when it rains, and nobody has the heart to replace it. *To model: glass road, melted carts.*
- **Old Boiler** (wild, 10.7 min). Geysers that go off by the clock. Learn the order and they will carry you up the whole mountain. *To model: geysers, coloured pools.*
- **Furlough** (town, 12.2 min). A beach town where the Crown sent tired soldiers for a week. That was nine years ago. The army still pays for the ices. *To model: beach huts, pier, bandstand, changing tents.*

### The Cinder Coast (stage 5)
A second delta, the twin of ours, where the seven rivers are lava. 8 km² of land. Lives here: The old Ember Crown. Its own thing to do: skating the cooling crust. Its question: The maps that lost the war are kept here. Burn, print or return them?

- **Hearthmouth** (city, 6.5 min). Seven rivers of lava reach the sea here, and the city stands on the black ground between them. Lifts, organs, laundries and baths all run on steam. The empire it was built for is gone, and the city is enjoying itself. *To model: lava canals, steam towers, black-stone houses, glass roofs, the Great Organ, iron bridges.*
- **The Empty Chair** (place, 7.9 min). The old palace, now a public bath and a court of law. The chair is still there. People leave their hats on it. *To model: palace hall, baths, the chair.*
- **Red Rice** (town, 7.8 min). Black fields, red rice, and the best cooks in the world, who are not speaking to each other. *To model: black terraces, rice barns.*
- **The Chimney House** (wind house, 9 min). A wind house inside the throat of a sleeping volcano. The way up is the warm air. The way down is confidence. *To model: crater, wall galleries, warm column.*

### The Answering Wood (stage 6)
Flooded forest where a sound can take a day to come back. 8.2 km² of land. Lives here: Listeners. Its own thing to do: following yesterday’s sounds. Its question: The wood heard who broke the truce. Do you print it?

- **Late Echo** (town, 4.1 min). A village on stilts where words come back a day late. The court meets here, because nobody can take anything back. *To model: stilt houses, listening horns, the court platform.*
- **The Still** (wild, 4.2 min). Black water so calm that the forest under it looks more real than the one above. One of the trees below is not there above. *To model: mirror lake, root arches.*
- **Mothgate** (place, 2.7 min). Where the moth deer gather in the dark. Put your lamp out and they light the path. *To model: lantern trees, moth deer herd.*

### The Blank (stage 6)
A salt desert as white as the paper it is missing from. 13.6 km² of land. Lives here: Salt sailors. Its own thing to do: sailing on land. Its question: What do you draw where there is nothing?

- **The House of Errors** (place, 8.3 min). Every wrong map ever made was sent here, where there is nothing nearby to get wrong. A maze of map cabinets with no roof, because it never rains. One of the errors was right. *To model: map cabinets in walls and towers, ladders on rails, sorting wheels, shade sails.*
- **Downwind** (town, 7.4 min). A harbour with no water. Sail sledges leave with the morning wind and come back when it changes its mind. *To model: salt pier, sail sledges, wind towers.*
- **The Low Whistle** (wind house, 8.4 min). A wind house at the bottom of a hole ninety metres deep. The desert breathes through it, one long note in and one out. *To model: sinkhole, spiral galleries, wind doors.*
- **The Town That Isn’t** (town, 9 min). You see it from everywhere and reach it from nowhere. Two bearings, taken properly, put it somewhere else entirely. *To model: mirage town, the real one, a very smug well.*

### The Hour Valley (stage 6)
A valley cut into a sundial by people nobody remembers. 10.9 km² of land. Lives here: Keepers of time. Its own thing to do: doors that open with the time of day. Its question: The first line ever drawn is crooked. Correct it?

- **The Noon Stone** (place, 8.9 min). A blade of rock two hundred metres high. Its shadow crosses the valley floor like a hand, and what it touches opens. *To model: the blade, hour gates, shadow stairs.*
- **Quarter Past** (town, 10.2 min). A town that lives in the moving shade. Shops open when the shadow arrives, and lunch is eleven minutes long. *To model: shade streets, folding stalls.*
- **The First Line** (place, 10.8 min). A strip of brass in the rock: the first line Meridian House ever drew. Everything else was measured from it. It is a little crooked. *To model: brass line, first survey hut.*
- **The Margin Inn** (place, 8.5 min). The last bed before the edge of the paper. The windows on the south side are painted over, politely. *To model: inn, painted windows, the edge itself.*

### The Open Grass (stage 7)
Grass to the edge of sight, and nothing on it stays where you drew it. 12.3 km² of land. Lives here: Herd clans. Its own thing to do: riding with a moving herd. Its question: Can a page show a road that walks?

- **The Kiteyard** (wind house, 10.3 min). Forty kites the size of barns, tied to the plain. The wind people lived up there. You climb the ropes. *To model: barn kites, tethers, kite rooms.*
- **The Tortoise Fair** (town, 8.5 min). A market built on the backs of nine moss tortoises. It is somewhere else every morning. *To model: saddle stalls, rope stairs, nine tortoises.*
- **The Seven Wells** (place, 7.3 min). Water where three clans meet. Bouts decide who drinks first, and the loser cooks. *To model: well houses, bout ring, tents.*
- **The Herd Road** (wild, 10.3 min). Twice a year everything with hooves goes past. Ride with it and you cross the country in one evening. *To model: the herd, dust, standing stones.*
