# The larger world

The plan for growing the game from one delta to a whole world. Nothing here is built yet except the delta itself.

**The goal, set on 25 December 2026:** an open world comparable to Breath of the Wild in scope and in playing time. Building starts when the look of the delta is finished (see "When the look is finished"), and as much of it as possible is done by several agents side by side.

- The map and every place on it: `tools/world/atlas.mjs`. It is the one source; change a place there and nowhere else.
- `node tools/world/check.mjs` checks the map on paper: places on dry land, in their own region, reachable in every stage, and how long each trip takes.
- `node tools/world/draw.mjs [folder]` draws it. The last drawing is `docs/world/map.webp`.
- Every place, name, people and shape is our own. Keep it that way.

## Size

| | Today | Larger world |
|---|---|---|
| Sheet of paper | 1.28 x 1.28 km | 16.6 x 14.1 km (13 x 11 sheets of the same size) |
| Land | 1.6 km² | 106 km² |
| Ground shaped by hand | 1.6 km² | 8.8 km² more, in 48 places |
| Longest trip between two places | 2 minutes riding | 21 minutes riding |
| Typical gap between neighbouring places | | 1.05 km: 80 seconds riding, under 3 minutes running |

The world is big because of the ground between places, and that ground is generated. It only works if it is never empty, so there is a rule: **something made by hand is always in sight, and something small is found at least once a minute.** The small things are of eight kinds, spread by rule and then looked at one by one: a view with a bench, a camp with a story, a bout, a creature to draw, a wrong note on the map, a stray page, a shortcut, a stranger who needs one thing.

## How long it is

Players report about 50 hours for the story of Breath of the Wild, just under 100 with extras and about 190 for everything (HowLongToBeat, quoted in the press). Our map is large enough: 106 km² of land against 62 km² in the Guinness record. What was missing is things to do. The first version of this plan had one page per region, which would have been a walk of ten hours or so.

`node tools/world/length.mjs` adds up what each region holds and fails when the sum leaves the goal. The tables below are written by it.

<!-- length -->
| What | How many | Asked for by the story | Minutes each | What it is |
|---|---|---|---|---|
| Region story | 13 | 13 | 75 | the way in, learning the region's own thing to do, the turn, one great set piece |
| Pages | 80 | 80 | 20 | a place with a question and three answers, as in the delta |
| Proofs | 117 | 36 | 12 | a small built place where an old surveyor claims something about the world and you prove or break it with your hands |
| Tales | 105 | 0 | 14 | a named person who needs something, in two to five steps, with a result that stays |
| Teachers | 26 | 10 | 10 | a bout that ends in a new move |
| Creatures | 67 | 0 | 5 | an animal to find, watch and draw |
| Wrong notes | 126 | 0 | 6 | something the old map says that is not so |
| Small finds | 840 | 0 | 4 | a view with a bench, a camp with a story, a stray leaf of paper, a shortcut |
| Hours on the road | 6.7 | 6.7 | 60 | getting from one to the next |

| Region | Story | With extras | Everything | Words |
|---|---|---|---|---|
| The Lantern Delta | 3.2 h | 6.7 h | 10 h | 15k |
| The Stair Country | 5.6 h | 11 h | 19 h | 26k |
| The Folds | 4.6 h | 8.2 h | 14 h | 17k |
| The Floe Coast | 5.0 h | 9.1 h | 15 h | 20k |
| The Middle Sea | 3.8 h | 6.5 h | 11 h | 13k |
| The Quarrel Isles | 4.4 h | 8.0 h | 13 h | 17k |
| The Truce Orchards | 4.4 h | 8.3 h | 14 h | 18k |
| The Kettle Hills | 4.1 h | 7.4 h | 12 h | 16k |
| The Cinder Coast | 5.4 h | 9.9 h | 16 h | 22k |
| The Answering Wood | 4.4 h | 7.9 h | 14 h | 17k |
| The Blank | 4.2 h | 7.2 h | 13 h | 14k |
| The Hour Valley | 4.0 h | 6.8 h | 11 h | 14k |
| The Open Grass | 5.4 h | 8.7 h | 14 h | 19k |
| **All** | **58 h** | **106 h** | **176 h** | **229k** |
<!-- /length -->

The minutes are estimates for a first visit. Only the delta has been timed, and only by the bot: 27 to 30 minutes, knowing the way and reading nothing. When people have played, the minutes are corrected and the numbers of things follow; the goal stays.

Hours are only worth having if they differ from one another. So: no two proofs in one region use the same idea, no tale is "bring me five of these", and nothing is counted twice.

## What a world this long needs

Three things the delta does without. They are built and tried in the delta first, before any new region is filled.

1. **The world answers.** Today earth, water, fire and air mostly act on people and on places made for them. They must act on everything by the same few rules: fire runs through dry grass, warms air that lifts a glider and melts ice; water puts fire out, freezes, floats wood and makes stone slippery; wind pushes what is light, fans flames and turns wheels; stone blocks, holds, bridges and rolls. One table (`src/game/rules.ts`) of stuffs and forces, no exceptions written for one place. A player who has an idea should be right.
2. **Proofs.** The first survey, a hundred years ago, left small built places all over the world, each with one line cut in stone: "Water finds its level." "No fire burns uphill in this valley." You prove it or break it with your hands. They are put together from one shared kit (plates, basins, wheels, sluices, bowls of fire, sails, weights, doors), written as data, and each one must be solved by a program before a person sees it, and have more than one answer wherever it can. They stand in the open and belong to their place; none is a room behind a loading screen.
3. **Things that grow.** Breath (climbing, gliding, swimming) grows with every four proofs. Teachers each give one move, two to six for each of the five disciplines. Clothes for ice, heat and rain, made by the people of each region. Food and tea from what grows there, for warmth, breath and courage. Button learns snow and sand; a boat from stage 4. The atlas room on Halfway harbour fills with what you brought home, and the finished book is the picture of your own journey.

## One world, one family

Every place has to look as if it stood in the same world as the delta: the drawn, eastern world of `docs/STYLE.md`. The first kit for the great city lost that and came out as a town in northern Europe; it cost a round. So each region gets its teachers before a line is modelled. They are real buildings, clothes and tools, studied for how they work, mixed, and never copied; other people's drawings and games are not teachers.

| Region | Teachers |
|---|---|
| Stair Country | river cities of the Song time, white walls and dark tiles south of the Yangtze, covered bridges, merchants' streets of Kyoto and Hoi An, climbing kilns |
| Folds | plank roads and rope bridges of Sichuan and Yunnan, stone and timber houses of Ladakh, Mongolian felt |
| Floe Coast | boats and winter houses of the Arctic coast peoples, Ainu weaving, driftwood halls; ask what is sacred and leave it out |
| Middle Sea, Quarrel Isles | junks and outriggers, stilt harbours of the Malay islands, the stone villages of Ryukyu |
| Truce Orchards | rammed earth walls, round houses of Fujian, Korean mountain forts |
| Kettle Hills | tea terraces, bath towns of Japan, wooden drying lofts |
| Cinder Coast | tiled roofs over black stone, bronze casting, brick kilns, early steam as if invented there |
| Answering Wood | stilt villages of Borneo and the Mekong, woven walls |
| Blank | wind towers and mud brick of the dry lands along the Silk Road |
| Hour Valley | stone observatories of Jaipur and Gyeongju, cave dwellings of the loess |
| Open Grass | felt tents and carts of the steppe, kites |

Clothes are wrapped, sashed and layered everywhere, and each region changes the cut, the cloth and the hat. No half-timbering, no gothic, no frock coats, no real script, no religious signs. People keep the names of this world, family name first where there is one. **The test:** one picture of the new place beside one of the delta, both 200 pixels wide, and a stranger says that they are the same world.

## The world in one paragraph

A broken ring of land round the Middle Sea, open to the south. The Lantern Delta sits in the middle of the north shore, where the great river comes out, and stays exactly where it is. Up that river is the city on the locks. Behind the city are the mountains, behind the mountains the ice. West are the old front line, the hot springs and the volcano coast. East are the flooded wood, the white desert and the valley of the sundial. In the middle of the sea is the new city the four peoples are building together.

## Story: the second edition

The delta's story stays whole. Finishing it is no longer the end of the game: Meridian House has an atlas of the entire world, it is a hundred years old, and the delta has just shown you how a page can lie. You are asked to check the rest.

- Each region is one sheet of the atlas: four to nine pages, and one great question that runs through all of them. Every answer changes its place; the great one changes the region.
- Each region has its own way of asking. The delta teaches one form (two voices, three answers, a clue); it comes at most once in each later region, as something one knows from home. No form is used more than twice within one region. Whoever is hurt is met again, and no answer is the clever one. The forms of the Stair Country: `docs/world/stair-country.md`, section 6.
- Each region's story takes four to five hours and stands on its own. They can be done in any order, and people in one have heard what you did in another.
- The roads out of the delta open after the first finished page, not after the last one. Someone who wants to walk to the far ice on the first evening can.
- Each region has its own thing to do that no other region has (`verb` in the atlas data). Bearings, climbing, gliding and the four hands work everywhere.
- Six wind houses still stand, one of them in the delta. Reach two, and a standing wind runs between them. That is the fast travel: two to five minutes in the air over country you know, flown by you.
- The last stage binds the book. What the regions were told decides what is in it.

### "Valid until the new map is out"

Decided on 25 December. In Twelvelock people work behind an oven because their names are on a list: whoever ran away from the army may be fetched and kept by whoever buys the list. On the back, very small, it says: "Valid until the new map is out." (`LAST` in `src/regions/stair/story/wall.ts`; Hanzei lettered that line, four hundred times, "only so that the sheet was full".) The new map is the one the player is drawing. So the atlas has a reason, and the reason is a person: **the last page is the day on which every list ends.**

**The last chapter** is that day. It is not a fight and not a feast. At noon every list ends, everywhere, and the player goes round and sees who walks out of which door. Something that ends also ends for those who lived on it, and somebody has to have thought of what follows. Who has, and who has not, comes from what was done in the regions.

**Every region that has a list** (or a permit, a pay, a lease from the war) carries the same small line, and does four things: one person finds it, once, and does not explain it; one sees whom it holds; one sees who lives on it; and there is somebody with whom the day after can be talked about, before it comes. No region has to have one.

| Region | What it is | Holds | The day after |
|---|---|---|---|
| Stair Country (written) | the lists of those who ran away | Suri or Harrit, twenty-two others behind the Warm Wall, the fourteen | who bakes the bread; Teel, who paid with it; the man with the lists, who was never paid |
| The Folds (on paper) | the other side of it: forty-one people under a signpost, who cannot go before the map is out | nobody but themselves | the arm that is hung up, or stays bare: then the map is out, and they are still waiting |
| Kettle Hills, Truce Orchards, Cinder Coast | not decided. To be thought of when their sheets are written: the pay that still comes to Furlough; the right to pick in the trenches; the office that once made that law, and sells umbrellas now | | |

**What nobody writes:** a clock, a count of days, a reproach for being slow. Whoever holds a list asks how far the map is, politely, and that is all the pressure there is.

## How the ground is made and loaded

What today's code does, measured here: the whole square is built at the start in one go (0.85 s, 9.9 MB); some twenty source files assume there is only one square; the `Physics` grid cannot count past 6 km; heights are kept in numbers that step by half a metre above 512 m; there is one save mask for the whole world. All of that has to change before the first new hill.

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
| 3 North to the ice | The Folds, the Floe Coast | 23.4 km² | 3.1 km² | 10 | 18 |
| 4 Out to sea | The Middle Sea, the Quarrel Isles; sailing | 2.5 km² | 1.1 km² | 7 | 14 |
| 5 West to the fire | The Truce Orchards, the Kettle Hills, the Cinder Coast | 26.9 km² | 2.0 km² | 12 | 22 |
| 6 East to the blank | The Answering Wood, the Blank, the Hour Valley | 32.7 km² | 0.9 km² | 11 | 16 |
| 7 The second edition | The Open Grass, the ending | 12.3 km² | 0.3 km² | 4 | 6 |

### Stage 1, step by step
1. Spike: two sheets side by side, one worker, one seam, walked and flown across. If crossing cannot be made smooth, stop and rethink the size.
2. Take the single square out of every file that assumes it. The list, the traps, the interfaces and the packages of work are in `docs/ENGINE.md`.
3. Move the delta into `src/regions/delta`. All its tests, reach, abuse and bot runs must give the same result as before the move.
4. Far world and middle ground, far models as grey blocks, horizon and fog for long views.
5. Physics grid per sheet, people and animals per sheet, save version 4.
6. Harbour down from 6.5 to 3 million triangles: far versions of houses, people and trees, one draw call for things that repeat.
7. A first pass of the whole world in grey, with roads. Ride it end to end and correct the sizes on paper before anything is modelled.
8. The rules of the world (`rules.ts`), tested as a table without a browser: every stuff against every force.
9. The kit for proofs, the program that solves them, and the first six, in the delta. Growth, clothes and food. Eight tales for people who already live there.
10. Given to the player. What they say about these six proofs and eight tales decides how the other hundred of each are made.

The rules, the kit, the first six proofs and the eight tales are written out in `docs/world/delta-stage1.md`.

### Stages 2 to 7, the same steps each time
The first region, the Stair Country, is written out for its builders in `docs/world/stair-country.md` (ground, the city basin by basin, kit, people, story, order of building). Every later region gets such a sheet before anything is modelled.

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

A region goes along a line of stations. Each station has one owner, writes only its own files, and hands on through a gate that a program checks and one judge looks at. As soon as one region leaves a station the next one enters it, so up to four regions are in work at once at different stations.

| Station | Makes | Files | Gate |
|---|---|---|---|
| 1 Ground | hills, water, roads, plants | `regions/<id>/ground.ts` | no seams, every road ridden, budgets |
| 2 Kit | parts of houses, landmarks, props | `tools/blender/props/<id>/` | sheets from all sides, size, originality |
| 3 Places | the hand-shaped places, set down with the kit | `regions/<id>/places.ts` | `reach`, budgets, looked at from the road and from the air |
| 4 People | heads, bodies, outfits, ways of standing and walking | `tools/blender/cast/<id>/` | all angles, always dressed, originality |
| 5 Story | great question, pages, tales, small finds | `regions/<id>/story.ts` | bot through every branch, read aloud by a second agent |
| 6 Play | the region's own thing to do, proofs, teachers, creatures | `regions/<id>/play.ts` | solver, bot, abuse |
| 7 Air | sky, weather, light, sounds, music | `regions/<id>/air.ts` | day, dusk, night and rain beside the delta |
| 8 Judge | fresh eyes that built none of it | findings only | ten worst things fixed, then full checks |

- Before the line starts, one hand writes the region's sheet: the story in one page, the people, what each page asks, what must not be copied from anywhere. All stations read the same sheet.
- Shared engine files have one owner. A station that needs a change there asks for it.
- **Reading.** A story is not finished when its writer has read it.
  1. Before anybody else reads it, print the last sentence of every talk in one column for each person, with the number of words in each sentence beside it (`READ=last`, see `docs/world/stair-story.md`, section 12). Whoever's column could belong to somebody else is rewritten, the person and not the line.
  2. Then three readers, one after the other, each of them new. Each gets the played text of a different walk and nothing else, and says where they stopped caring, whom they could not tell apart, what they were told twice, and what they did not understand.
  3. Mend after each one, and explain nothing to the next.
  4. **Whoever has just lost something does not joke.** Print, for every answer of every page, what is said at once, what is said on the next visit and what is called out in passing (`READ=pay`), and write beside it who has lost something by this answer. That person ends without a joke, a shrug or a comfort, in all three answers. Somebody else may joke. Without this rule every choice feels forgiven, and nobody is afraid of the next one.
  5. In every region one clever third answer goes wrong, in front of the player, and somebody says so. Otherwise readers learn on the second page that the third answer is right, and stop reading the other two.
  6. After the worst thing in a region it is quiet: until the player's next deed nobody near them jokes, sells or praises. And the story comes back to it at least three times: whoever walks along says one thing about it, unasked; somebody meets the player with it where they do not expect it; and at the last choice of the region the one who was harmed is named. Two readers called such a moment the best in the story and said in the same breath that the story got over it before they did.
- Pictures are the narrow place: one machine takes three at a time. Checks by number run first, pictures only of what changed.
- The Stair Country goes down the line alone and slowly. It shows what the line gets wrong. Only then do others follow close behind.

## When the look is finished

The look loop has no natural end, so here is one. It is finished when:

1. the round in work on 25 December is merged: far versions of people, the remaining named people's bodies, the townspeople's outfits, fire and water, dust and stone, ground and dusk, swing trails;
2. a judge who built none of it has looked at everybody, every attack and every region from all sides, and everything that is *broken* in that report is mended (a hole, a tear, a face covered, a foot in the ground). What is only a matter of taste goes on a list for later;
3. every place in the delta draws under 3 million triangles;
4. the full checks pass on the build that is handed over.

**It was finished on 25 December 2026.** Marks from the last judge, before the last mends: day 8.5, dusk 8, night 8.5, townspeople 8.5, animals 9, fire 9, water 9, earth 8.5, air 8, tools 7, hero 8.5, named people 8.5, movement 8. All eight broken points are mended.

The list for later, none of it broken:

- Light: lanterns look unlit at about 18.7 h; shaded foreground very dark at dusk by the falls and the mound; pools on the beach go navy in the shade of trees; an earth blow is dark on dark at night.
- Water: walking behind the fall is mostly white foam; a bold drawn line round the falling sheet stays heavy from close by.
- Cloth: Tavik's lap cloth crumples when sitting; the corner at Harl's knee in the highest kick; one steep step in the longest robes in the highest kick; Una's hem.
- Movement: running up very steep stairs a foot still cuts in now and then; the rear foot floats one drawing at push-off; Wick's leap is short.
- Blows: the sling's swing is faint against cloud; the smear of Dalt's earth blow stretches; the wind that meets a kick, seen from 35 degrees.
- World: 31 cliff wedges push a little at their tips; people gain a line and some colour in one step at about 21 m; a flat brown patch of rock at 493,-350.
- the pebbles of the plant "tuft" (`flora.ts`) are set level, so on a slope the lower ones hang in the air: tilt the tuft to the ground (moves plants, so write golden anew)

## Risks

| Risk | What we do about it |
|---|---|
| Loading while riding stutters | It is the first thing built (stage 1, step 1), and the world's size depends on the answer |
| The ground between places is dull | The one-minute rule; the grey ride in stage 1 shows where it fails before it is painted |
| New places look less finished than the delta | One region at a time, judged beside the delta |
| Cities are too heavy to draw | Kits of repeating parts, far models, one district loaded at a time |
| Safari behaves differently | Tested on the Mac at the end of stage 1, not at the end of everything |
| It never ends | Every stage is a finished game |
| A hundred hours of the same thing | Six proofs and eight tales are tried in the delta by the player before the rest are made; no two proofs in a region share an idea |
| Agents write a lot that sounds alike | One sheet per region from one hand; each region has its own way of talking; a reader compares every region's lines with all others |
| Words and models outgrow the file | Budgets per region are checked at every gate; the one-file game may be split into one file per region if it passes 36 MB |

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
The mountains between the farms and the ice. Three ways go over them, somebody lives off each, and the old map shows none. 11.9 km² of land. Lives here: Rope folk and the Wind Houses. Its own thing to do: hook lines from pillar to pillar. Its question: Which pass do you print, and who does that ruin?

- **Ropewalk** (town, 7 min). A town hung on ropes between three rock pillars. No two houses touch, and moving house means exactly that. *To model: hanging houses, net streets, rope lifts, three pillars.*
- **Letter Pass** (place, 4.5 min). The shortest of three ways north. Travellers leave letters on the lines here and the wind takes them. Sometimes it brings one back. *To model: letter lines, wayside hut.*
- **The Slow River** (wild, 5.4 min). A glacier, and the true source of the delta. A hundred years of lost things stand in the ice in the order they fell in. *To model: ice walls, frozen wagons, an old survey sledge.*
- **The Loft** (wind house, 5.3 min). A wind house made of ribs and sails that turns to face the weather, so the way in is never where you left it. *To model: turning house, sail ribs, nail, nine doorsteps.*
- **Last Lamp** (place, 8 min). The inn before the snow. It has one rule: whoever arrives last tells the story. *To model: inn, lamp mast.*
- **The Post** (place, 3.9 min). A signpost whose arms were taken down in the war. Whoever wants to go over the mountains waits under it, some of them long enough to have learnt to walk. *To model: signpost trunk, camp, practice line.*

### The Floe Coast (stage 3)
Snow country, and beyond it a city that is only there in winter. 11.5 km² of land. Lives here: Floe Towns. Its own thing to do: reading ice before it opens. Its question: How do you print a city that moves?

- **Wintermeet** (city, 7.2 min). Forty towns on forty ice floes. In the long night they freeze together into one city, with streets along the seams. In spring the streets open and the city sails apart. Its houses are upturned hulls, sailcloth and snow brick, lit from inside under the northern lights. *To model: hull houses, seam bridges, snow-brick halls, floes in three sizes, sledges, sky lights.*
- **Keel** (town, 7.1 min). A shipwright village that launches one boat a year and lives under the ones that failed. *To model: slipway, ribs of a ship, hull roofs.*
- **The Breathing Hole** (wild, 9.2 min). A pool that never freezes. Everything in the northern sea comes up here to breathe, and they take turns. *To model: ice pool, heron seals, one very large back.*
- **The Hush** (wild, 9.9 min). Birch forest under deep snow that swallows every sound. You track by eye, and so does whatever is tracking you. *To model: snow birches, tracks, a hidden cabin.*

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
