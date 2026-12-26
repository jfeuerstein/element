# The story of the Stair Country, written out

The words are in `src/regions/stair/story/`. This page says how they are switched on, what they need from places, play and people, and what was changed from the outline in `stair-country.md` (the sheet has been brought into line). Nothing in the running game calls them yet.

To read one walk as a player hears it: `READ=thorough node tests/stairstory.test.mjs` (or `hurried contrary week`, or `all`). To see whether two people sound alike: `READ=last` (section 7).

# 1. How it works

The form is that of `src/data/tales.ts`. A **beat** belongs to a person, or to a thing that is looked at (`who: 'you'`, with `at` and `label`), and is offered when its `when` holds. `when` asks the world (`c.is('hauled')`) or what has been said (`said(c, 'eda_meadow')`), never which step was done last.

- Order of a visit: what cannot wait (`now`); once, after the last page, what it did to this person's day; a page that is ready; what is new; then the ordinary lines (`IDLE`, in turn).
- What a talk changes is a deed: `c.act('stair:fetch_stone')`.
- `calls(c, place, water)` gives what the crowd of a place may call now; `overheard(c, event)` the lines for something that happens; `NOTES` one line for the notebook in every state; `EPILOGUE(c)` the last pages of the book.
- Ids are short inside the folder (`eda`); `TALK` and `look` hand them to the game as `stair.eda`. People of the delta keep their ids.
- All setting words are in `W` (`base.ts`), so that whoever owns `lexicon.ts` can take them over in one move.

**The first chapter is played** (gorge, First, Fourth; behind `?stair`): `src/regions/stair/play`.

| File there | What is in it |
|---|---|
| `where.ts` | every place of the chapter, counted from the numbers the city is built from. A post or a bench that moves is moved nowhere else |
| `side.ts` | what the talks ask, what they do, who stands where at which hour, what is offered as a key, the days that go by |
| `haul.ts`, `lock.ts` | the haul and the lock, one function each: whoever makes them properly puts his own in their place |
| `paper.ts` | the three sheets of paper. It listens to the talk: a finger goes along the line that is read, a thumb is pressed on it, a word is written |
| `cast.ts`, `props.ts` | people in borrowed clothes until they have their own; the boat without a lamp, the chairs |

- What the hands did is kept as `w_stair_…`: `hauled`, `gate1`, `gday` (the day one is the gate), `hats` (five bits), `noon`, `e_…` (heard once). Nothing is kept half way: who closes the game in the middle of the haul stands before it again, and Anka asks "Well?".
- **Days.** The bench takes one to the next noon, or, when nothing new is due tomorrow, to the noon on which something is, within a week ("Come back here every noon"). So nobody has to know that a page is copied on the third morning.
- **In passing:** the lines stand under the picture, one scene a day, and nobody has to stop. At noon the wall asks whoever is near enough to hear it, whether they have sat down or not.
- **Tools:** `node tools/tale.mjs chapter suri,harrit middle <url>?stair` plays both ways from the delta to the wall; `odd all` plays it as nobody meant it (closed in the middle, away for days, at night, alone, an old save, straight to the wall, in and out ten times). Shorter ones: `hut`, `order`, `pencil`, `week`, `hats`, `pass`, `third`.
- A week later it says that it is raining (`ilo_eighth`). The game has no rain.

**To switch on the rest:** `TALK` into the region's `talk`; three more fields in `ctx()` (`is`, `ally`, `day`); a branch in `act()` for `stair:`; `sights(c)` as labels, played with `talk('you', look(beat))`; `calls` and `overheard` through what shows hints today; `PAGES` and `LM` into the lists of pages and landmarks; `VOICE` for "who can finish this page". `c.ready('twelfth')` must not wait for a clue: the talk itself decides when it is time.

| File | What is in it |
|---|---|
| `base.ts` | words, questions, deeds, events, people, the thirty-seven names with their loops |
| `gullet.ts` | Anka, Veck, five posts, the opening in the rock, the hut |
| `low.ts` | Kip, Ilo, Sela, the lock log, the black floors |
| `hour.ts` | Im Rae, Gant, the pipe, the hinges |
| `high.ts` | Nesu and the block, Miryel, the pool, the rings, the dry weir, the bowls |
| `top.ts` | Eda, the doorpost, the Sink, the ricks, and what stands there afterwards |
| `out.ts` | Kori, Tull, Lo Wen, the tile, the ledger, the round stone, the grass on the Hat |
| `things.ts` | what the rope has left lying about: two things to look at, and five that only stand there (`PROPS`) |
| `five.ts` | what each of the five has kept from that night, and puts into your hand: a lamp, a plane, a bolt, a handle, a belt of corks |
| `turn.ts` | the table, how Anka hears of it, the pull, the page at the Sink, what follows each of the other pages |
| `sheet.ts`, `wall.ts`, `asked.ts` | the nine pages in their new form, not switched on yet (stair-country.md, section 6) |
| `pages.ts`, `crowd.ts`, `index.ts` | pages, landmarks, the end of the book; the calls; the order of a visit and the notebook |

| Memory | Meaning |
|---|---|
| `t_st_<beat>` | said |
| `st_rope st_windle st_asked st_up st_beams` | hauled with the team; has the windle; asked not to go up; has spoken with Eda; has seen the black floors |
| `st_tile st_stone st_block` | the three pieces |
| `st_table`, `st_told` | the table has been; who tells Anka: 1 you, 2 the five, 3 nobody before the top |
| `st_pullyes st_inloop` | Anka has said yes; your ally has a loop |
| `t_st_five_lamp` and the other four | the thing has been in your hand; all five of them (`five(c)`) before Sela sends the buns |
| `st_heavy`, `st_smell`, `st_see` | what you answered Anka, Kori and Nesu, who come back to it |
| `st_cup` | Kori's cup is in your bag |
| `st_loops`, `st_n_<who>`, `st_i_<who>`, `st_a_<who>` | which loop Veck tells next; whose turn it is among the ordinary lines; whether they have said what the last page did |

# 2. The voices

They must be told apart by rhythm. A second reader mixed up three pairs in the first version, when they only differed in what they knew.

| | How they talk |
|---|---|
| Anka | gives orders and asks short questions, and ends on one or the other |
| Veck | counts, loses the count, starts again, and stops in the middle. He gets to the end once, before the pull |
| Kip | one breath with commas; the full stop comes when the air is gone |
| Ilo | complains at length and takes nothing back. He has shouted himself hoarse at the gate: he works while he talks, and whispers, and it is the only thing about him that is quiet. No exclamation marks; those are Tull's. The voice comes back once, when the barge is his |
| Sela | talks to you, to the dough, and to Min behind you, in one line; asks how you slept and does not wait for the answer; no "I" about the fire until the table |
| Im Rae | one long whole courteous sentence, and then he stops; no names |
| Gant | hears badly: answers the question before this one, also when nobody heard it asked ("Fine, thank you.") |
| Nesu | explains steps, first this, then that, and hides in them; when they run out she is silent. When somebody knocks she goes out at the back |
| Miryel | waits, says half, waits. One talk |
| Eda | slow and plain; says what she did. **She alone has the dry last word**, and the test watches over it |
| Kori | tired and curious: asks, says "Wait", and guesses the answer before you can give it, mostly wrong. No commas in a row, that is Kip. Her age is never said: she lifts an iron door with one hand, and was once "too small for a bucket" |
| Tull | shouts, says one thing quietly, and shouts something on top of it |
| Lo Wen | speaks as he writes: item, colon, number; never "I" |
| Ondai | does not speak. She points; the clerk writes for her |
| Dao, Tavik, Hanzei, Wick | as in the delta. They speak where the thing touches them: Dao wants to read it herself, Tavik knows singing, Hanzei knows signatures, Wick wants to throw it. Alone works everywhere |

**Who says "don't".** Two readers said that nobody ever did, and that it sounded like a translation. So it is decided by person, and then it means something: Kip, Rin, Veck, Ilo, Sela, Min, Harrit, Wick, the bench at the Warm Wall and most people in the streets always shorten their words; Anka, Im Rae, Teel, Suri and all others never do (`LOOSE` in `tests/box.mjs`, watched by both tests). In the streets the baths, the scales, the drifting gardens, the Sixth and the Twelfth stay formal.

**Three who were one voice.** Anka gives orders. Teel says weights, prices and rules, and no small saying after them. Suri asks: she is quick and curious, and nearly every line of hers has a question in it.

# 3. How it is found out

Each thing is said once, in one place. The test guards the two that must wait.

| What | Where it is found | Before that |
|---|---|---|
| Something is wrong with the rope | 54 loops, 16 people; names on the back of the posts | "Whose was it?" gets an answer only for your own loop |
| Eda did something for the fire | the meadow | everybody says "dry" and nobody signs |
| Where the water went | Eda, in one plain line; the opening in the gorge that smells of hay | the bars in it are bent outwards |
| Who was in the way of it | the Sink, standing still: the knock, and sixteen people breathing in | Eda sends you there and does not say why |
| Who knew | the block: a signature | the notice is one big word. Who planed the line off he says himself |
| Why somebody hauled at night | Anka, if asked; Sela, at the table: "So that I had my flour by four" | |
| That a child was sent | the table | the hinges, the corks, "you bang on it", in passing |
| How many | the table | the sum is at Veck's: "Fifty-four loops, sixteen walk, one went home, so that leaves...". The door has 38, one too many, and that is a riddle on purpose. At the table a player may only say what they have found: the sum, or the door, or "I do not know." The number itself is Eda's |
| That a gate and a knock belong together | the table | Gant oils two hinges without a gate; Nesu goes out at the back whenever somebody knocks twice. Neither says why |
| Whose fault the last loop was | Anka, once, in each way of telling | the fifth post has nothing under the name |

# 4. What the world has to answer

**16 questions**

| Question | Meaning |
|---|---|
| `hauled` | the grain barge lies in the foot pool, and you were in the loop when it was hauled up |
| `toast` | somebody has told you that the river once smelled of toast (a haulier at the first post; better still Pell, in the delta) |
| `gate1` | a gate of the First has been turned with the windle, by you |
| `low4` | the Fourth stands at fish |
| `low6` | the Sixth stands at fish |
| `low11` | the Eleventh stands at fish |
| `flame` | you stand among flour in the Fourth with a flame or a lamp in the hand |
| `carried` | you have carried the fire up one chamber with Kori |
| `hat` | you have come up the last tier beside the stonehand, and both of you stand on the Hat |
| `table` | it is past midnight after the buns went round, and five people sit in the bakehouse |
| `next_day` | a night has gone by since the table |
| `raft` | the round stone lies on its raft in the foot pool, it is dusk, and the rope is laid out |
| `stone_up` | the round stone lies on the grass beside the Sink |
| `dawn` | it is the sunrise after the pull, and Eda, Im Rae, Anka and Kip stand at the Sink |
| `first_day` | it is still the day on which the last page was printed |
| `one_hand` | the proof under the Twelfth is solved ("One hand from each is enough.") |

**11 deeds**

| Deed | Meaning |
|---|---|
| `give_loop` | the loop of the one who only left is over your shoulder: the set piece on the towpath begins |
| `lend_windle` | the windle is in the bag; every square peg in the city can be turned from now on |
| `take_rubbing` | the pencil rubbing of the block goes into the atlas |
| `take_tile` | the half-glazed tile is out of the wall of chamber 13 and in the bag; a gap with light in it stays |
| `take_receipt` | the page of the ledger is in the bag, cut out along a ruler |
| `teach_steps` | the stonehand has shown you Three Steps |
| `send_buns` | buns go round tonight: at the next midnight Eda, Im Rae, Gant and Nesu sit in the bakehouse with Sela |
| `fetch_stone` | the round stone is let down the sledge way; from the next day on it lies at the slip |
| `they_go` | the five walk down the Long Stair tonight, to the hut in the gorge, and are back in their places by noon |
| `lay_rope` | at the next dusk the stone is on its raft in the foot pool, and the rope lies up the first stair |
| `start_pull` | the Long Pull begins |

**31 events** (`EVENTS` in `base.ts`): the way in (`gorge_in gorge_near bench`), the haul (`rope_start rope_miss rope_bend rope_swing rope_free rope_done`), the water (`gate_upside gate_first lamp_flour mills_stop bell_hour`), the Long Pull (`pull_start pull_1` to `pull_12 pull_5b pull_slip pull_grass pull_done`).

# 5. For whoever builds it

**Places**
- **The Sink must be heard.** A worked ring 4.4 m across, broken nowhere that shows, a hole that goes straight down. By day the knock and a breath, at night one voice, very quiet, only when one stands still. It is the key of the story: without the sound a player has to wait for the table. After seal and amend the hole is shut and silent.
- The rope: 54 loops on about 60 m, 16 people among them, the empty loops where `NAMES` says; yours is number 17. In the bend one sees all of it. People step round empty loops.
- The rope with its loops hangs along the bend at the lower end of the gorge, from (93, −851) up to (120, −918). Its tail is at the First Post: there the haul begins, and it can end at the second mooring (243, −1071) or in the foot pool (383, −1314). Twenty-six posts stand on the path, twelve up to the bridge (165, −962) and fourteen after it; twenty-one are knee-high stumps with a groove.
- The five tall ones at (95, −844), (119, −915), (166, −978), (280, −1117), (331, −1190), with a groove one can put a hand in, and follow round to the names on the back. The fifth is deeper and clean.
- Doorpost (789, −2366): 38 cuts, seven bundles and three, the last a little apart; after the table 37 and a waxed patch. An empty hook above.
- Two oiled hinges on the Long Stair (602, −2018), and no gate. A wren's nest on ten old ones in the pipe (589, −1997), only at fish. Three black floors and a small lamp in glass (502, −1778), only at fish. Mooring rings under the gardens (925, −2221), only at fish. The pool full of bricks, the bench facing away from it (745, −2127).
- The tile in the wall (−552, −1653) comes out and leaves a gap with light in it. The round stone (1655, −1640) lies polished side up, a cloth over the middle and a pebble on each corner; it is the size of the Sink. After it has gone, a white ring in the grass and the cloth.
- Kip's basket stands at the first lock, with a loop of hauling rope on it.
- **The rope has to be felt in every basin, by a thing, without a remark.** Two can be looked at: the swing with five loops (564, −1827) and the song book (792, −2228). Five only stand there, with no label and no line (`PROPS` in `things.ts`): the brass plate at the scales (438, −1556), the gong nobody hits (460, −1637), the mugs (459, −1731), the straps on the stall (683, −2016), the largest tub (706, −2090). The others are Kip's basket, the rope on Gant's bucket, the straps in Nesu's drawer, the ropes of the gardens, the ricks. A reader who was told all of them in a row felt nudged.
- **The first day after the page** (`first_day`): publish, a queue from the desk of the weighmaster (803, −1790) down to the Third, all chairs out and nobody sitting; later in the day a broken window, and towards evening Sela in the door with empty hands. The last two are only seen: the talk ends on "Behind him nobody pushes." Amend, a short loud queue at the same place. Seal, lamps and music in all twelve basins, and the hut in the gorge (331, −1198) with the team sitting inside.
- The end of the pipe in the gorge (318, −1172), just below the hut: round, higher than a person, iron bars bent outwards. The dry weir (901, −2329) has bread crumbs on it.
- The grass on the Hat (1850, −1640) is wide enough for two.
- Afterwards: publish, the stone stands beside the hole, names in chalk, a few cut; seal, eleven ricks deep under water; amend, a sill (890, −2341) with names under a hand of water, and a pale strip a hand high on every wall in the city.

**Play**
- The haul is the way in, and it can be walked past: everything works for somebody who comes by the road.
- The Fourth, the Sixth and the Eleventh must be able to stand at fish, or three clues are lost.
- Flame near flour is a rule, not a line: ten paces, and Sela puts it out.
- The table is at night after `send_buns`; if the player does not come, it waits, every night. How it is played: section 5a.
- The five things stand where the five of them work, and can be picked up: a lamp on the shelf over Sela's door, a plane between two weights on Im Rae's table, a bolt in the hollow beside Gant's hinge, the handle that holds Eda's door open (without it the door falls shut), a belt of corks on Nesu's table.
- The pull has two forms. If Anka knows (`st_told` 1 or 2), every loop is filled, townspeople take the names' places, and Veck sings on the grass. If not, 17 people pull and the city stands and watches. Sixteen people cannot drag 60 tons over grass: give them rollers, a wet track and a block and tackle that one can see.
- The page can only be done at sunrise beside the Sink, with Eda, Im Rae, Anka and Kip there.
- `toast` is best set by one line of Pell's in the delta.
- **Gant and Nesu have to be seen doing it.** He kneels on the stair and oils a hinge as long as his arm, first one side, then the other, and there is no gate. Two knocks at her door, and she is out at the back, and comes back later to the same sheet. That is what makes the table theirs. If only one thing in this list gets an animation of its own, it is this one.
- After the page at most five people should be in the way of somebody who walks down from the Sink: Ilo in the loop, Anka, Gant, Nesu, Eda. The others are at home, and speak when one happens to pass.
- When the stone is up and Anka did not know, nobody takes the rope off until she has spoken. Show the team standing in the loops.

**People**
- At the table: Eda, Im Rae, Gant (gloves off, hands rubbed raw), Nesu, Sela, in coats; the ally sits by and says nothing.
- After the haul Anka and Veck are at the hut (331, −1198). In seal, if Anka was told, the hut is empty and she stands at the First Post with mules; Veck stays.
- Kori's cup has no handle. In amend it is the first to be poured out.
- Min, about ten, holds the bakehouse door with one foot. He speaks once in the whole story, on the bench, if the page of the Fourth is changed to five (`wall.ts`). The stonehand never speaks.
- Ilo in publish pulls in loop 17, and stays angry with you for good; in amend he points at you; in seal the barge is his; Im Rae in publish is out of office.
- Clothes and food by section 0 of the sheet: cloth shoes, wide round bread that is torn, buns.

# 5a. The table, played

Before anybody writes lines. `table` in `turn.ts` is three minutes of sitting still; most of it goes, and hands take its place. Nothing here is explained. About seven minutes, 350 words at the most.

**What one sees.** The bakehouse at night, one oven door open, no other light. A long table, white with flour. Along the beam hang fifty-four numbered mugs: sixteen wet, the others with their faces to the wall. Sela takes one of those down, wipes it, and pours your tea into it. It is number seventeen. Nobody remarks on it. Your chair is the one beside the door, so it is you who gets up when somebody knocks.

**Who comes, and with what.** The player has held all five things before, one at a time (`five.ts`); without that nobody is asked to the table. Nobody says again what they are.

| Who | How they come | What they bring |
|---|---|---|
| Sela | is there | the small lamp, not lit |
| Im Rae | three knocks, all the same length, and two chairs, because he has counted | the plane |
| Eda | no knock. A ladle taps along the wall, past the door and back: the bakery used to be four steps further on. One goes out and fetches her | the handle |
| Gant | with the fist, although it is open. He shuts the door behind him and lays the bolt across it, as he does with every door, and does not notice | the bolt |
| Nesu | twice, with two fingers | the belt of corks |

**1. The door.** Gant sits; one chair is empty. Two soft knocks. No mark on the screen, no line, nobody looks up. The tea shivers in your mug, and under the door stand two shoes. After half a minute, twice more. After a minute the shoes go away. Whoever gets up has to lift the bolt out with both hands, and puts it down on the table: that is how it gets there. Whoever did not finds her on the lowest step of the yard, and she comes along without a word. Nobody mentions it, then or later. (`st_soft`: 1 at once, 2 at the second time, 3 fetched.) It is what Gant did that night, and the player does it too, or nearly, before anybody has told it.

**2. The table.** Sela draws twelve lines across the flour with a finger. Each puts down what they have where they stood that night: the lamp on the fourth, the bolt on the sixth, the handle on the twelfth. Im Rae looks for a line and finds none; his was afterwards. Nobody touches the belt. So the player takes it, at the twelfth line, and pushes it down the table with the stick, and Eda counts under her breath, in the time of small feet, up to three hundred: about forty seconds. At the sixth lies the bolt. The belt stops, and pushing does not help. Eda goes on counting. At three hundred she stops, and only then does Gant take off his gloves, and take the bolt away. Now the belt goes on, over all the other lines, to the edge of the table. There the player lets go, and Nesu picks it up, and says her sentence.

**3. The beam.** "How many, then? I never asked." Nobody answers. The mugs with their faces to the wall can be taken down, and put on the table. The first six the player takes alone. If a post or Veck has told you whose loop that was, somebody says the name, and nothing more. After the sixth the others get up, one by one, and help. It takes a while. When the beam is empty, the table is full, between the lamp, the plane, the bolt, the handle and the belt. Eda says the number from her door, looks at Nesu, and says the right one. It is the only number of the evening.

**4. The bread.** Sela tears the loaf, a piece for each, and one is left. No question comes. The hands decide: into the bag (`st_told` 1), to Eda (2, they go themselves), or up on the empty hook of number seventeen (3, later).

**What is still said.** Sela: "Eat first." "It was my lamp. I went in to see how much was left." "That one is for down there." Im Rae: that it was his doing. Eda: "I would open it again." "Only, I would open it a hand, and wait."; that she sent word, and the slip; "I have often thought, four hundred." "You have grown." "I have you on my door." Gant: "What? No. I shut the stair. That was me." "I thought, whoever knocks like that can wait until six." Nesu: "I was told that one knocks twice, and then one waits." "If I had banged." The player says nothing and is asked nothing; the companion sits on the sacks. Tile, ledger and rubbing are what Sela has seen before she sends the buns, and stay in the bag.

**What stays.** The thirty-seven mugs hang with their faces to the room. The hollow beside the hinge is empty. Kip has the belt. Min has swept the flour, and one line can still be seen, the sixth.

**What it needs.** Fifty-four single mugs, thirty-seven to take; lines in flour; a bolt in two brackets; a thing that is pushed along with the stick, and that another thing can stop; two knocks that can also be seen. `st_tableat` (1 to 4) is saved after each part: whoever leaves finds them all there the next night. Nothing can go wrong, and only the shoes at the door do not wait.

**How to try it.** A bare room, boxes for mugs, no words but Eda's counting, three people who do not know the story. After the door: "What happened just now?" After the table: "Who shut what, and who was behind it?" After the beam: "What are they?" If two of the three can say it, the lines stay as few as here. If not, the fault is in the hands, and no sentence is added.

# 6. What was changed from the outline, and why

| In the outline | Now | Why |
|---|---|---|
| Five confessions in a row at the table | Everybody wants to have been the one; Im Rae claims all three things on the table, and says what the tile shows; Eda says she would open it again, only a hand, and wait; then the child turns up at the table, grown | five equal speeches; and a list of guilt is a thing one waits through |
| Eda tells you where the water went | you hear it | she would have said the best line of the region for the player |
| "Seven bundles, and two" on first sight | and three. She counted the child as well | a number that does not fit is looked into |
| The scraped line says what happened | it says who signed | it told a second time what the meadow had told |
| Publish costs a paragraph in a table | a bad day that one can walk into, a man who loses nine years and stands there, and Ilo, who does not speak to you again. Seal costs the rope its names, amend costs a woman four notes for the doctor | a price in a side remark is not a price |
| The next fire is not mentioned | Eda asks it before the page. Im Rae: then there is water. Anka: buckets. And whoever has Kori's cup, or the proof, has a third answer | a reader asked who would put out the next one |
| Amend is offered to everybody | it is found: Kori's cup, or the proof | the middle way was the free way; and it belongs to somebody who once ran with a cup |
| Two ways of telling Anka | three: the five can go themselves | it was a choice between right and wrong |
| The new stone is a duty | Im Rae has paid for it with his house and cannot send for it, because then he has said it | |
| Ilo a cheerful man in a queue | he holds 390 notes on an empty basin | he and the crowd had the same job |
| Ondai asks what you see | she does not speak; Lo Wen and Kori are the two voices of the page | two readers would not have missed her words. Without them she is one of the best people on the hill |
| Nobody argues before the page | Im Rae says what he wants and why he should not be asked; Anka wants the stone outside | a choice needs somebody on each side of it |
| The bread for "down there" is torn and forgotten | you carry it, and she breaks it: soft, or hard as a board | |
| Everybody remarks on the delta (12) | five people do, and nobody between the voice in the hole and the table | |
| Ilo as the second voice of the Eleventh | Eda, from her wall | he had nothing to say there |
| Weirs that listen, gardens that are proud, a mill that is angry | only Veck's bridge | one of them is a joke, six are a habit |
| Every page ends in two pleased remarks | the printed line, and then something happens; three keep a remark | nine equal endings |
| No fault with the hauliers | "You do not let go" was Anka's rule | she was only wronged, and that is not a person |

# 7. Read aloud as four players

| Who | Hears | What was mended after it |
|---|---|---|
| Hurried, with Tavik | 4,100 words | came to the table without a single name: the table asks for one only if one was heard. After the ending met old talk: now people first say what the last page did to their day, and Ilo has a talk for somebody who comes to him last |
| Thorough, with Dao | 7,500 | Dao explained what she saw; now she wants to read it herself. Eda sent people to the hole who had just been there |
| Contrary, with Hanzei | 5,400 | seals everything, tells Anka last. That way was a punishment; now it has its own scene and its own afterwards |
| After a week, with Wick | 3,100 | the notebook knew things that the player had not seen |

**First reader** (a fresh agent, the thorough walk of the first version): stopped caring after a hundred lines of city jokes without the rope, came back at Gant's bucket; understood it at the doorpost, and then was told four more times; could not tell three pairs apart; found a small saying at the end of nearly every talk. The whole text was rewritten after that. What stayed with the reader had no twist in it: "you let go", the names in the groove, "I ran the whole way there with a cup", the forgotten eggs, the cloth with the pebbles.

**Second reader** (the contrary walk with Hanzei): the plot held, and the table scene, "one knocks twice, and then one waits" and "When?" were the best of it. But eight people spoke in short flat sentences with a dry one at the end, the middle sagged between the rope and the table, there were too many place names, nobody argued for leaving the stone out, and the bread never came back. A reminder to vary the voices had not helped, so the next pass used a method: print the last sentence of every talk, one column for each person, with the number of words in each sentence beside it, and rewrite whoever's column could belong to somebody else, person by person and not talk by talk. The column is at the end of this page.

**Third reader** (the hurried walk with Tavik; had seen nothing before): one different word for each person, and nothing about full stops; "I never stopped" from the invitation to the pull. What was left, and is mended: the climb told one clue four times, and Gant and Nesu had made nobody curious before the table; Kip and Kori were both out of breath; the player said "Thirty-seven" without knowing it; nobody said what the tile proves; the next fire; the price of the truth stood in side remarks; and the rope up the stair, the three things on the table and the polished side were each described twice. Nobody has read it since then.

**For the next region: the rule that came out of this.** A story is not finished when its writer has read it. (1) Print the column of last sentences (section 12) before the first reader sees anything, and rewrite people, not lines. (2) Three readers, one after the other, each a fresh one, each with the played text of a different walk and nothing else. They say where they stopped caring, whom they could not tell apart, what they were told twice, and what they did not understand. (3) Mend after each, and do not explain the text to the next one.

# 8. Compared with known stories

- The table is near *An Inspector Calls* (a chain of shares in one death). There is no inspector here, nobody accuses anybody, everybody claims it, and the one they mourn is sitting there.
- A city whose comfort rests on a harm that is not spoken of has a famous short story by Le Guin. There one can only stay or walk away; here nobody chose it, and it can be printed, buried or measured.
- Names cut where one must reach for them, dams and covered-up floods: from history, not from a book. No scene, name or line is taken over.
- Bath houses with foremen and baskets of food: kept to calls in the crowd; no spirits.

# 9. Numbers

| | |
|---|---|
| Spoken and told lines | 869, 13,560 words |
| Answers to choose from | 620 words |
| Calls of the crowd | 206, 2,570 words |
| Overheard in events | 470 words |
| Pages and landmarks | 950 words |
| The end of the book, the notebook | 520 and 640 words |
| **Sum** | **19,300 words** (the order said about 14,000; with the nine new pages: stair-country.md, section 6) |
| Beats | 105, of them 32 to look at |
| One walk hears | 3,100 to 7,500 words |

What is over the order is in the answers: every page of the delta, all nine endings, and what people say afterwards. No player hears more than half.

`tests/stairstory.test.mjs`, 15 tests: 300 random lives, in any order, with sleeping in between; every branch ends; all nine endings (three pages, three ways in which Anka hears of it) are reached; every line is heard by somebody; no flag is read that nothing sets; every speaker, face and question exists; no line is longer than two rows of the box; nobody says the number, or that a child was sent, before the table; nobody explains more than five lines in a row; each landmark is spoken aloud by whoever teaches its name.

# 10. Weakest places

1. **The Sink hangs on a sound.** If it is too quiet the player learns at the table what they should have found; if it is too loud it is a trick. Try it with somebody who does not know.
2. **Kilnback and Halfmountain** touch the great question only through a tile and a page. Kori, Tull and Lo Wen have good small stories of their own, but none of them has anything to lose at the table. Kori's cup is the bridge, and one can walk past it.
3. **The table is long:** about forty lines, three minutes, four choices of little weight. Two readers of the pages could name two of the five who sit there. So now nobody comes to it without having held all five things (`five.ts`), and it is going to be played and not listened to (section 5a). The lines in `turn.ts` are still the old ones.

# 11. Open questions

- The tale "The Thirty-Eighth" (sheet, section 7) belongs to loop 17. Anka believes that the man went home to the delta; the tale may find him in Softwater. Then two people are "thirty-eighth": he and the child. That is meant, but the tale should say it plainly.
- Kip and Hoa Lin's basket: the player can put it together from the fourth post, Veck's loop forty and Kip's basket. Nobody says it. Shall a tale?
- Eda's sentence is now "I would open it again", and then "Only, I would open it a hand, and wait." It used to be harder ("I would do it again"), and the third reader took the two lines for a contradiction.

# 12. The column: how every talk ends

`READ=last node tests/stairstory.test.mjs` prints this. Left, the last sentence of each talk; right, how many words the sentences of that talk have (the last nine of them). Read it down the page, one person at a time, and ask: could this column belong to somebody else? If so, rewrite the person, not the line. Two people whose numbers look alike must differ in what they do with a sentence: Anka and Gant are both short, but she orders and asks, and he answers.

```
Eda
  Most people throw something in.                                 6 7 9 9 8 15 10 2 5
  I have tried.                                                   7 4 3
  Stand still, or you will not hear it.                           6 8
  One does not measure a meadow.                                  7 7 19 9 8 6 6
  ...have watched for forty years, and I have never seen it move. 7 8 12 13
  ...nnot very well take it down there and say, here is your hay. 7 7 6 6 14 3 15
  You have the pencil.                                            3 1 5 7 9 4 4 2 4
  It is a good stone.                                             8 5 4 5
  This time somebody has opened them.                             10 6
  It went past me again this morning.                             4 7
  I do that too, in the evening.                                  7 7
  I have a ladle.                                                 3 4
  No tree here is older than eleven.                              7
  It was very well printed.                                       7 7 5 4 5
  It is only the wind.                                            5 4 1 5
  ...moved the bakery four steps to the left, and nobody told me. 5 14
  I had her so small.                                             6 2 5
  It has more visitors than I ever had.                           3 8
  I did not have a frog before.                                   4 4 7
  They are coming up again next spring, to argue with it.         5 6 1 11
  There is a chair.                                               6 4 4 6 9 1 6 6 4
  He is very punctual.                                            4 4 5 5 2 4
  There is a woman standing on it with a spade.                   3 10
  It will be dry for another cup of tea.                          5 7 9 4 4 2 4 7 9
  I have hay.                                                     3 3
  It is either that or the hay.                                   4 7
  On a still day I can see eleven ricks.                          4 9
  One should be careful.                                          7 4
  I am not supposed to know that.                                 4 7 2 9 7
  One of them is getting wet.                                     10 6 6
  They said it as if it was hay.                                  5 7 4 8
  With the same cheek.                                            7 7 4 8 7 4 4

Im Rae
  I would be obliged if you did not go up.                        28 30 1 30 28 33 10
  ...ks under my own, so that I lie rather higher than I used to. 32 21
  ...same day every year, and on that day I am not in the office. 25 3 28
  ...y on which I send for it is the day on which I have said it. 31
  ...his pen, and by now I have signed a great many other things. 32 26
  ...eets this morning, because the first three were very polite. 15
  ...ast the seventh step today, and the eighth is much the same. 15
  ...should not be a lie, and I signed for the wood this morning. 28
  ...s, and nobody threw anything, and I would have preferred it. 34
  ...left, and there are still people, and then I close the book. 28
  ...s my mother, who was ninety, and who does not like to stand. 32 33
  ...s anything, because people look at a chair in a certain way. 22
  ...e never met shout at me in the street about it, and I sleep. 30
  ...m a very fair man, who lets me keep the grain under the bed. 22
  ...as done so for years, and I have never found out what I did. 25
  ... person, and I would have to find them all somewhere to sit. 32 30
  ...se I have measured it, from here as far as the seventh step. 25 3 15
  ... would, and I ran out of chairs, and it was rather pleasant. 28
  ...d that is what I wanted, and I tell myself so on the stairs. 20
  ...ning and eaten by night, and I find that I go home that way. 27

Gant
  I can hear quite well, you know.                                1 3 7
  Do you want to try?                                             7 8 9 7 5 5 5 3 5
  The one who prints?                                             3 5 12 5 3 3 1 4 4
  Good morning.                                                   7 5 5 1 2
  I heard you.                                                    1 1 3
  Here.                                                           7 18 1
  Five past!                                                      4 4 8 5 2
  Now you have to wait an hour.                                   4 1 1 7
  It has stopped.                                                 1 4 5 2 1 1 2 1 3
  Do you go there?                                                3 5 12 5 3 3 1 5 4
  Only when it is cold.                                           5 2 1 5
  I am going.                                                     2 6 3 3
  Tock.                                                           4 1 1
  Come in!                                                        8 2 5 2
  Between a quarter past and ten to.                              4 5 2 1 6 1 2 8 7
  What did you ask?                                               1 4
  Did somebody say that it was shut?                              4 4 3 4 4 5 3 3 7
  Ten to.                                                         2
  What?                                                           3 1
  Did anybody ask for me?                                         2 4 11 5
  Fine, thank you.                                                7 8 3
  Tea.                                                            6 8 2 1
  I still wake up.                                                4 2 4
  Sit.                                                            11 5 2 1
  Can you carry?                                                  2 7 8 9 7 5 5 1 3
  Now I wake up, and stand next to it.                            2 1 8 6 6 4 9
  I still carry it.                                               2 1 8 6 6 4 4 4

Kip
  You are holding it upside down!                                 27 23 23 28 11 6
  ...oes down, and if nobody gets in then nothing happens at all. 21 25 31
  ...own anyway, it is in the log, you can look, it is very neat. 30 34
  ...loud, and then I am at the bottom and she is still counting. 33
  ...d it up herself, and then she undid it, and did it up again. 34
  ...m pulling up buckets, and now he does it without his gloves. 31
  ...ages back, to the people who LIVE there, good, that is good. 15 17
  ...ight, all twelve, nobody has done that, not even going down! 19
  ...sket, and Veck said, take your time with that one, so I did. 25
  ... supper, just to go up and down, and I write "somebody" now! 22
  ...you, and then he does it again properly when they have gone. 24
  I did, and he said, "Tuesday."                                  33 6
  ...m the same, I would have done a different fish on every one. 15 19
  He is still up there at three, I wave, he waves.                11
  ..., and they had to believe it, and next spring I do it again! 26
  ...t I am not allowed to say how I know, how far does YOURS go? 17
  That he can go to bed, can you print a bed?                     33 11
  Boats go up, water goes down, people go round, and I open.      12
  ...Do not stand on the sill, everybody stands on the sill once. 12
  ...ays get through on the stairs, it says "always" on the wall. 27
  ...es from the rope, and I waved, and one of them waved, a bit. 23
  ...at I can hear him snore, all the way down here, on the hour. 22
  ...so I put out a bench, so now there is a queue for the bench. 25
  ...ITTER, and Nesu did not come and look, she was the only one! 24
  ...oever shouts, and I can shout, but I do not want to have to. 18
  ...you just stopped, I never stop, I do not know how you do it. 15 16
  ...n the night you can see him, he stands next to it and waits. 31

Sela
  In with it, in, in!                                             14 4 3 9 19 5 4 5
  Min, tell them that I have my hands full.                       2 6 12 6 4 3 12 3 9
  It is all right, everybody, it is all right.                    1 20 4 9
  Do you say no to a bun?                                         3 7 6 7 16 7
  Have you got a scarf?                                           18 3 5
  And it was done, it was more than done, Min!                    11 8 4 10
  Min, do not listen.                                             5 6 5 2 4
  Did you sleep well?                                             11 5 4
  Not you.                                                        7 4 3 1 1 8 2
  ...es will do it, and if they will not, can you carry somebody? 3 7 6 7 16 7 8 20
  Is that chalk, or is it me?                                     19 3 7
  Go on.                                                          5 6 5 4 2 1 2 2
  What are you both looking at?                                   13 3 6
  Min, look, that is what it looks like.                          14 3 7 8
  How did you sleep?                                              7 2 3 3 6 9 4
  Not that one, that is the mule's!                               15 10 1 7
  Min, go home.                                                   7 2 3 3 3
  Is there anybody who looks if she is eating?                    7 4 3 6 3 9
  Mind the tray.                                                  4 2 3 3 3
  And you, stop sticking to me.                                   3 4 1 6
  Are you going already?                                          5 4 4
  Is he eating it?                                                15 6 7 4
  The door, Min.                                                  11 3 4 3 3
  Or do you want to write it?                                     6 7 7
  Did you sleep?                                                  1 20 4 9 3 1 3
  This is bread.                                                  7 4 3 4 2 4 3
  With both hands!                                                6 12 6 4 1 1 6 4 3
  Up with you, rise, you are not made of stone.                   13 2 6 12 6 4 1 5 10

Ilo
  I owe them for nine bowls.                                      25 3 2 4 20 17 1 5 6
  It is only ten.                                                 4 2 8 24 2 23 20 6 4
  One can.                                                        2 9 2
  He was the first who had offered me anything.                   14 4 9
  Ask me who goes first!                                          8 13 5
  It was ten.                                                     3 3 3
  And I am not talking to you!                                    6 4 7
  I did not, either.                                              10 20 4
  What am I supposed to tell them at home?                        16 7 9
  What is one supposed to do with such a man?                     2 10 8 19 10
  I point!                                                        6 14 2
  ...one of them smelled it, and now I am behind the chalk again. 33
  Who throws hay in the water?                                    1 3 13 19 3 6
  In ink?                                                         4 4 7 1 4 4 10 28 2
  ...outing, and his wife, and people have begun to bring chairs! 2 21
  And now they do not even want the notes for it!                 7 7 4 1 4 15 11
  I was ten notes away.                                           7 2 5

Nesu
  Then it hangs in the loft for a night, up in Monday.            6 5 5 7 8 1 12
  It is quite a big box by now.                                   6 7 7 6 18 4 11 8
  ...it with a soft pencil, and then with a hard one, and then... 6 7 5 3 9 3 4 9 16
  Then you blow on it.                                            3 3 5
  Then the right.                                                 11 7 3
  Then it was still morning.                                      7 4 5 3 5
  Then he came down four flights to tell me that it was open.     8 6 13
  Then I went after him, and said, me.                            9 7 5 8
  Then there are more people than that.                           9 7 7
  Was that the door?                                              12 4
  Then you undo it, and you do it all again.                      6 4 3 8 10
  Then it dried, and one could still see it, and then...          2 5 6 11
  Then I said, come in.                                           4 6 5
  Then the red, then the blue, then the brown.                    6 3 9
  Then they take them home.                                       8 4 5 5
  Who told you?                                                   9 3
  Then I opened the shutters.                                     5 11 5
  You said that you draw what you see.                            8
  Then the water.                                                 6 4 3 8 8 7 3

Miryel
  They have been at it for sixteen years.                         2 3 4 6 4 4 8 8 8
  Morning.                                                        1
  Now put them down flat.                                         3 5
  It was bad.                                                     7 2 5 3 3
  I was sick twice.                                               8 4 4
  I move over.                                                    6 10 3
  She came down to ask me how one plants that.                    7 10
  Nobody spoke.                                                   4 8 2
  I have turned my chair round.                                   7 6
  There is a day in between.                                      5 5 6

Anka
  What do you do?                                                 4 5 4 6 6 3 2 1 4
  Then do not stand on the rope.                                  7 1 7
  Is it?                                                          3 2 12 3 7 4 5 1 2
  Is that so much?                                                3 4 15 6 3 7 4
  Every loop.                                                     12 6 6 3 11 4 4 2 2
  Lean!                                                           7 1
  Smell.                                                          3 4 1
  Do you know what they ask me?                                   6 11 7
  Say it.                                                         4 5 4 6 6 3 2 4 2
  And if you fall?                                                7 1 4
  With your eyes open.                                            3 4 15 6 3 4 4
  Bring it whole, and say it out loud.                            5 1 9 5 8 8
  Do you know who pulls them out?                                 13 7
  Eat first.                                                      5 2
  Do you like cabbage?                                            1 3 4
  Did you tell her to?                                            7 12 5
  Tell her no.                                                    5 3
  Then put fat on it.                                             5 5
  What have they done, that they send soup?                       9 8
  Or is there something else?                                     8 4 2 7 4 3 5
  How long have you had that?                                     1 3 6 6 3 11 4 4 6
  You have a mouth, have you not?                                 8 7
  How long does one let somebody stand?                           17 7
  Then when?                                                      12 3 3 3 4 7 2
  Then lean.                                                      7 3 5 1 2
  Go back to the party.                                           10 7 5
  Come, or go.                                                    2 1 5 3
  Bring gloves.                                                   8 4 2 7 4 2 3 2
  Whose idea was that?                                            7 4 4
  Can you draw one for the rock?                                  8 7 7
  Can you work twelve gates in one night?                         6 6 3 11 4 4 2 2 8
  Shall I tell him?                                               8 6 4
  "Lean," I said.                                                 5 4 3
  Who walks about at this hour?                                   13 6
  Ask Veck.                                                       8 2

Veck
  And one is yours, he went home, so that leaves...               7 1 4 4 1 1 2 9 10
  What month is it?                                               7 3 6 7 2 10 3 1 4
  ...ood hat, it had a, all the way round, what do you call it... 1 4 5 17
  Thirteen.                                                       6 1
  Forty-two...                                                    1 2 6 5 3 1
  Fifty-four.                                                     22 16 2 1 1 1 1
  No.                                                             12 1 1
  Thirty-two...                                                   8 17 1
  ...he path says it, and so it goes all the way down to, listen. 32
  So I got up and looked, and it was, what was it...              6 12
  No, you, behind him.                                            9 5 2 2 4
  It went...                                                      1 2 8 3 2
  ...Anka says that one can hear it through the wall, one, two... 1 5 14
  ...eep meaning to turn it back, and then I am already at three. 1 2 9 14
  And then my hands were so cold that I had to...                 6 4 2 2 2 11
  ... had to, have you ever seen a loop with a second loop in it? 1 2 3 15
  Fourteen...                                                     1 2 9 1 2 8 1
  ...t ask Anka about that one, and fifty-four, and I turn round. 1 2 3 17
  ... about the hat, and I said, well, it was brown, or was it... 7 22
  ...down to see what they are all looking at, what was I saying? 15 8 7 3 6 7 2 29
  ...ai's place, I tell them, and this is Tuya's, and this one... 2 9 15
  ...y light, for a rope, one could, one can carry it by oneself. 1 3 15
  They are making such a noise up there, I cannot...              6 1 5 10
  ...e went home, eighteen is Duan Ake, nineteen walks, twenty... 3 7 1 5 1 1 5 3 13

Kori
  Oh no.                                                          1 3 15 1 1 4 5 2 2
  I only ever get one.                                            10 9 3 10 3 11 1 2 5
  But would it be dry?                                            4 2 9 1 5 10 7 5 5
  They think that it is washing.                                  3 11 8 10 1 8 2 1 6
  Until the fish was cold.                                        13 10 1 5
  Go from door to door, and knock, and say...                     1 4 4 2 3 9 2 2 9
  Is it like that?                                                1 6 8 4
  It is not, is it?                                               3 7 4 1 1 5
  Could they not leave the top bit?                               5 9 3 11 8 10 1 5 7
  I still say soup.                                               5 6 4
  They are all deaf.                                              12 1 4
  ... would sit on a step, in the rain, and not look at anything. 4 4 2 3 9 2 1 10 16
  Can one see out?                                                7 6 5 12 11 5 1 4
  Somebody who goes to bed early.                                 8 7 6 1 6
  Did you hear it where you were?                                 2 14 7
  About the other hundred and eighty-nine years.                  4 8 5 1 7
  Do not tell me if it was not.                                   3 5 7 8
  Black.                                                          1 6 2 1 1
  Why did nobody tell me that it itches?                          4 6 5 8
  Somebody with a boat.                                           7 5 4 1 4
  Guess!                                                          3 5 4 4 9 1

Tull
  We feed it before we feed ourselves!                            2 7 1 2 13 4 3 4 7
  ...not read it without my glasses, and I never wear my glasses! 5 11 12 3 3 3 3 13
  One does not throw away what one has made!                      5 3 3 3 9
  Two hundred years!                                              4 3
  Come in, it will!                                               5 4 4
  It is a DRAUGHT!                                                7 4 5 4
  I never wear my glasses!                                        6 3 7 5
  Look how it SHINES!                                             3 4 7 4
  It likes company!                                               1 1 7 2 3
  Two hundred years, and now I need a new mould!                  5 6 6 10
  Let it have some air!                                           5 3 1 1 3 5
  The Mouth would not open!                                       7 1 2 13 4 3 1 5 5
  But never out!                                                  6 3 4 3
  KORI!                                                           5 3 10 3 1

Lo Wen
  Clerk: looking at birds.                                        1 7 5 5 2 4 3 2 4
  In pencil.                                                      9 6 8 3 1 1 2 2
  It made a noise.                                                1 3 5 2 3 4 4 4
  Eleven times.                                                   10 7 4 8 1 2 2
  The clerk has long legs.                                        9 5
  Very pleased.                                                   9 3 2
  Still here: the cloth.                                          8 4
  Room: exactly enough.                                           3 1 1 3 3
  The stonehand does not want to be quick.                        4 3 8
  Not in a column.                                                3 4 4
  Open since the spring.                                          9 6 8 3 1 1 2 4
  Not asked.                                                      6 3 1 3 2
  Kitchen, in the Fifth.                                          7 4
  Shown.                                                          7 9 1
  It can be written smaller.                                      3 2 2 5
  Sent: gloves.                                                   7 4 5 2
  Since the spring.                                               6 5 3
  Still open.                                                     3 1 2 2
  Difference: noted, on the back, very small.                     2 2 7
  Sent: one letter.                                               9 3
```
