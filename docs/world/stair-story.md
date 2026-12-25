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

**To switch it on:** `TALK` into the region's `talk`; three more fields in `ctx()` (`is`, `ally`, `day`); a branch in `act()` for `stair:`; `sights(c)` as labels, played with `talk('you', look(beat))`; `calls` and `overheard` through what shows hints today; `PAGES` and `LM` into the lists of pages and landmarks; `VOICE` for "who can finish this page". `c.ready('twelfth')` must not wait for a clue: the talk itself decides when it is time.

| File | What is in it |
|---|---|
| `base.ts` | words, questions, deeds, events, people, the thirty-seven names with their loops |
| `gullet.ts` | Anka, Veck, five posts, the opening in the rock, the hut |
| `low.ts` | Kip, Ilo, Sela, the lock log, the black floors |
| `hour.ts` | Im Rae, Gant, the pipe, the hinges |
| `high.ts` | Nesu and the block, Miryel, the pool, the rings, the dry weir, the bowls |
| `top.ts` | Eda, the doorpost, the Sink, the ricks, and what stands there afterwards |
| `out.ts` | Kori, Tull, Lo Wen, the tile, the ledger, the round stone, the grass on the Hat |
| `things.ts` | what the rope has left lying about, one thing in a basin |
| `turn.ts` | the table, how Anka hears of it, the pull, the page at the Sink, what follows each of the other pages |
| `pages.ts`, `crowd.ts`, `index.ts` | pages, landmarks, the end of the book; the calls; the order of a visit and the notebook |

| Memory | Meaning |
|---|---|
| `t_st_<beat>` | said |
| `st_rope st_windle st_asked st_up st_beams` | hauled with the team; has the windle; asked not to go up; has spoken with Eda; has seen the black floors |
| `st_tile st_stone st_block` | the three pieces |
| `st_table`, `st_told` | the table has been; who tells Anka: 1 you, 2 the five, 3 nobody before the top |
| `st_pullyes st_inloop` | Anka has said yes; your ally has a loop |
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
| Ilo | complains at length, with exclamation marks, and takes nothing back |
| Sela | talks to you, to the dough, and to Min behind you, in one line; asks how you slept and does not wait for the answer; no "I" about the fire until the table |
| Im Rae | one long whole courteous sentence, and then he stops; no names |
| Gant | hears badly: answers the question before this one, also when nobody heard it asked ("Fine, thank you.") |
| Nesu | explains steps, first this, then that, and hides in them; when they run out she is silent |
| Miryel | waits, says half, waits. One talk |
| Eda | slow and plain; says what she did. **She alone has the dry last word**, and the test watches over it |
| Kori | nineteen, tired, curious: long and eager, asks about everything outside, forgets the log |
| Tull | shouts, says one thing quietly, and shouts something on top of it |
| Lo Wen | speaks as he writes: item, colon, number; never "I" |
| Ondai | does not speak. She points; the clerk writes for her |
| Dao, Tavik, Hanzei, Wick | as in the delta. They speak where the thing touches them: Dao wants to read it himself, Tavik knows singing, Hanzei knows signatures, Wick wants to throw it. Alone works everywhere |

# 3. How it is found out

Each thing is said once, in one place. The test guards the two that must wait.

| What | Where it is found | Before that |
|---|---|---|
| Something is wrong with the rope | 54 loops, 16 people; names at the bottom of the grooves | "Whose was it?" gets an answer only for your own loop |
| Eda did something for the fire | the meadow | everybody says "dry" and nobody signs |
| Where the water went | Eda, in one plain line; the opening in the gorge that smells of hay | the bars in it are bent outwards |
| Who was in the way of it | the Sink, standing still: the knock, and sixteen people breathing in | Eda sends you there and does not say why |
| Who knew | the block: a signature | the notice is one big word. Who planed the line off he says himself |
| Why somebody hauled at night | Anka, if asked; Sela, at the table: "So that I had my flour by four" | |
| That a child was sent | the table | the hinges, the corks, "you bang on it", in passing |
| How many | the table | to be counted, on the rope and on the door (which has one too many) |
| Whose fault the last loop was | Anka, once, in each way of telling | the fifth post has nothing under the name |

# 4. What the world has to answer

**15 questions**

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
- Posts at (85, −742), (102, −860), (171, −982), (271, −1112), (321, −1180), with a groove one can put a hand in. The fifth is deeper and clean.
- Doorpost (789, −2366): 38 cuts, seven bundles and three, the last a little apart; after the table 37 and a waxed patch. An empty hook above.
- Two oiled hinges on the Long Stair (602, −2018), and no gate. A wren's nest on ten old ones in the pipe (589, −1997), only at fish. Three black floors and a small lamp in glass (502, −1778), only at fish. Mooring rings under the gardens (925, −2221), only at fish. The pool full of bricks, the bench facing away from it (745, −2127).
- The tile in the wall (−552, −1653) comes out and leaves a gap with light in it. The round stone (1655, −1640) lies polished side up, a cloth over the middle and a pebble on each corner; it is the size of the Sink. After it has gone, a white ring in the grass and the cloth.
- Kip's basket stands at the first lock, with a loop of hauling rope on it.
- **The rope has to be felt in every basin, by a thing, without a remark.** Seven of these are small sights beside the Long Stair (`things.ts`): the brass plate at the scales (438, −1556), the gong nobody hits (460, −1637), the mugs (459, −1731), the swing with five loops (564, −1827), the straps on the stall (683, −2016), the largest tub (706, −2090), the song book (792, −2228). The others are Kip's basket, the rope on Gant's bucket, the straps in Nesu's drawer, the ropes of the gardens, the ricks. They are meant to be seen in passing: the label may be small, the thing not.
- The end of the pipe in the gorge (318, −1172), just below the hut: round, higher than a person, iron bars bent outwards. The dry weir (901, −2329) has bread crumbs on it.
- The grass on the Hat (1850, −1640) is wide enough for two.
- Afterwards: publish, the stone stands beside the hole, names in chalk, a few cut; seal, eleven ricks deep under water; amend, a sill (890, −2341) with names under a hand of water, and a pale strip a hand high on every wall in the city.

**Play**
- The haul is the way in, and it can be walked past: everything works for somebody who comes by the road.
- The Fourth, the Sixth and the Eleventh must be able to stand at fish, or three clues are lost.
- Flame near flour is a rule, not a line: ten paces, and Sela puts it out.
- The table is at night after `send_buns`; if the player does not come, it waits, every night.
- The pull has two forms. If Anka knows (`st_told` 1 or 2), every loop is filled, townspeople take the names' places, and Veck sings on the grass. If not, 17 people pull and the city stands and watches. Sixteen people cannot drag 60 tons over grass: give them rollers, a wet track and a block and tackle that one can see.
- The page can only be done at sunrise beside the Sink, with Eda, Im Rae, Anka and Kip there.
- `toast` is best set by one line of Pell's in the delta.
- When the stone is up and Anka did not know, nobody takes the rope off until she has spoken. Show the team standing in the loops.

**People**
- At the table: Eda, Im Rae, Gant (gloves off, hands rubbed raw), Nesu, Sela, in coats; the ally sits by and says nothing.
- After the haul Anka and Veck are at the hut (331, −1198). In seal, if Anka was told, the hut is empty and she stands at the First Post with mules; Veck stays.
- Kori's cup has no handle. In amend it is the first to be poured out.
- Min, about ten, holds the bakehouse door with one foot. He never speaks. The stonehand never speaks either.
- Ilo in publish pulls in loop 17; in seal the barge is his; Im Rae in publish is out of office.
- Clothes and food by section 0 of the sheet: cloth shoes, wide round bread that is torn, buns.

# 6. What was changed from the outline, and why

| In the outline | Now | Why |
|---|---|---|
| Five confessions in a row at the table | Everybody wants to have been the one; Eda says she would do it again; then the child turns up at the table, grown | five equal speeches; and a list of guilt is a thing one waits through |
| Eda tells you where the water went | you hear it | she would have said the best line of the region for the player |
| "Seven bundles, and two" on first sight | and three. She counted the child as well | a number that does not fit is looked into |
| The scraped line says what happened | it says who signed | it told a second time what the meadow had told |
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
| Hurried, with Tavik | 4,000 words | came to the table without a single name: the table asks for one only if one was heard. After the ending met old talk: now people first say what the last page did to their day, and Ilo has a talk for somebody who comes to him last |
| Thorough, with Dao | 7,500 | Dao explained what he saw; now he wants to read it himself. Eda sent people to the hole who had just been there |
| Contrary, with Hanzei | 5,300 | seals everything, tells Anka last. That way was a punishment; now it has its own scene and its own afterwards |
| After a week, with Wick | 3,000 | the notebook knew things that the player had not seen |

**First reader** (a fresh agent, the thorough walk of the first version): stopped caring after a hundred lines of city jokes without the rope, came back at Gant's bucket; understood it at the doorpost, and then was told four more times; could not tell three pairs apart; found a small saying at the end of nearly every talk. The whole text was rewritten after that. What stayed with the reader had no twist in it: "you let go", the names in the groove, "I ran the whole way there with a cup", the forgotten eggs, the cloth with the pebbles.

**Second reader** (the contrary walk with Hanzei): the plot held, and the table scene, "one knocks twice, and then one waits" and "When?" were the best of it. But eight people spoke in short flat sentences with a dry one at the end, the middle sagged between the rope and the table, there were too many place names, nobody argued for leaving the stone out, and the bread never came back. A reminder to vary the voices had not helped, so the next pass used a method: print the last sentence of every talk, one column for each person, with the number of words in each sentence beside it, and rewrite whoever's column could belong to somebody else, person by person and not talk by talk. The column is at the end of this page.

**Third reader:** still to come.

# 8. Compared with known stories

- The table is near *An Inspector Calls* (a chain of shares in one death). There is no inspector here, nobody accuses anybody, everybody claims it, and the one they mourn is sitting there.
- A city whose comfort rests on a harm that is not spoken of has a famous short story by Le Guin. There one can only stay or walk away; here nobody chose it, and it can be printed, buried or measured.
- Names cut where one must reach for them, dams and covered-up floods: from history, not from a book. No scene, name or line is taken over.
- Bath houses with foremen and baskets of food: kept to calls in the crowd; no spirits.

# 9. Numbers

| | |
|---|---|
| Spoken and told lines | 811, 11,100 words |
| Answers to choose from | 720 words |
| Calls of the crowd | 206, 2,570 words |
| Overheard in events | 440 words |
| Pages and landmarks | 950 words |
| The end of the book, the notebook | 520 and 640 words |
| **Sum** | **16,900 words** (the order said about 14,000) |
| Beats | 105, of them 24 to look at |
| One walk hears | 2,700 to 6,200 words |

What is over the order is in the answers: every page of the delta, all nine endings, and what people say afterwards. No player hears more than half.

`tests/stairstory.test.mjs`, 14 tests: 300 random lives, in any order, with sleeping in between; every branch ends; all nine endings (three pages, three ways in which Anka hears of it) are reached; every line is heard by somebody; no flag is read that nothing sets; every speaker, face and question exists; no line is longer than two rows of the box; nobody says the number, or that a child was sent, before the table; nobody explains more than five lines in a row; each landmark is spoken aloud by whoever teaches its name.

# 10. Weakest places

1. **The Sink hangs on a sound.** If it is too quiet the player learns at the table what they should have found; if it is too loud it is a trick. Try it with somebody who does not know.
2. **Kilnback and Halfmountain** touch the great question only through a tile and a page. Kori, Tull and Lo Wen have good small stories of their own, but none of them has anything to lose at the table.
3. **The table is long:** about forty lines, three minutes, four choices of little weight. It carries that when the player has met the five. The hurried one has never seen Gant, and gets more from the hands than from the words.

# 11. Open questions

- The tale "The Thirty-Eighth" (sheet, section 7) belongs to loop 17. Anka believes that the man went home to the delta; the tale may find him in Softwater. Then two people are "thirty-eighth": he and the child. That is meant, but the tale should say it plainly.
- Kip and Hoa Lin's basket: the player can put it together from the fourth post, Veck's loop forty and Kip's basket. Nobody says it. Shall a tale?
- Is Eda's sentence "I would do it again" to stay? It is the hardest line in the region, and it is what stops the others.
