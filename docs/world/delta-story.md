# The words of the delta, read by strangers

The words are in `src/data/story.ts`, with names and calls in `cast.ts` and places in `landmarks.ts`. This page says how to read them, what may not change, what was weak and what was done about it.

To read one walk as a player hears it: `READ=thorough node tests/delta-story.test.mjs` (or `hurried contrary`, or `all`). To see whether two people sound alike: `READ=last` (the column, section 8). The walks are lists of steps in `tests/fixtures/deltawalks.json`.

# 1. What may not change

- The number and the order of the answers, the flags, and what a talk teaches or does. They stand in `tests/fixtures/delta-bones.json`, made from the text as it was before this order; the first test compares. Do not make that file again to get a test green: old saves, the bot and abuse know the answers by their number.
- `tools/bot-page.js` takes the first answer with *ready*, *finish* or *come with me* in it, and with Pao *come through*, *Try me* or *convince*. No other answer may use these words.
- `tools/abuse.mjs` looks for *Not yet*, *Not just now*, and for Ruyen's *pencil dents* or *Guo Sen*.
- The tales listen for "Frogs are back at full strength.", "Mind the third plank." and the mule's name, Regret.
- No line longer than two rows of the box. The test measures it.

# 2. The three walks

| Who | With | Pages | Words |
|---|---|---|---|
| Thorough | Dao | mends all eight, finds all clues and pins, looks after everybody again, divides the atlas | 4,800 |
| Contrary | Hanzei | seals all eight, begins with the last ones, hands the atlas on unfinished | 3,600 |
| Hurried | Tavik | prints all eight, talks only to those who stand in the way | 3,200 |

# 3. What was weak, by person (the writer as a critic, before any reader)

Nearly everybody ended a talk on a dry last sentence: a short flat fact with a joke folded into it. One person like that is a character. Twenty-five are an author. The same numbers came back everywhere: forty (years, carts, sails, roads, people), eleven (teas, crew, liars, letters, names), nine.

| Person | What was wrong | What was done |
|---|---|---|
| Pell | Yun's and Ommi's sentences, with gossip in them | one breath from the kettle to the cranes and back, held together by "and" and "because"; ends by offering tea |
| Sool | explained the market from outside | sells in every talk, also in the one about the lantern |
| Rilla | commented on the player | works while she talks: her sentences are half to the player, half to the seedlings |
| Brakka | announced complaints and then gave a tour | numbers them, and gets louder |
| Dru | told about silence at length | stops to listen, and the sentence stops with him |
| Jossa | the same shrug as Daro | a sentry: orders, counts, and sees that you are counting |
| Daro | the same shrug as Jossa | one long sentence that ends somewhere other than it was going |
| Somi | a maxim about two problems | exact, and corrects herself |
| Harl | "Walk softly." could be anybody's | counts |
| Wick | half with contractions, half without | always with them. Only Wick and Tam shorten words |
| Ruyen | went on being sorry after the confession was over | three ordinary lines after the end. He has slept |
| Liang | a maxim about progress | the form has a box for it |
| Dao | two maxims about roads and bridges | says a proud thing twice; finds her own mistake |

**Left alone, because it is good:** Ruyen's confession, Jin's "I would rather be a wreck than an address", Bo's "Then who is it for?", Jossa's medal, the Still One, Hesh, nearly all the lines after "publish" and "seal".

**After the first reader** (section 6) the rhythm of these was cut again, because six people still sounded like one:

| Person | How they talk now |
|---|---|
| Yun Qiao | in her offices: "As harbourmaster ...", "As dock inspector ...", "As my mother's daughter ..." |
| Jin | gives people something to eat, and says little else |
| Harl | asks what is in your bag, and does not wait for the answer |
| Jossa | orders; counts who comes |
| Fen | a lesson: read that out, say that again, that way |
| Hanzei | tells on himself, with an example ("I said, wind.") |
| Daro | confides, and swears you to silence. Shortens his words. The long breath belongs to Pell alone |
| Bo, Tam, Wick | shorten their words, like children. Nobody else does, and a test watches it |

A person names at most one place of the map in a talk, and says first what they have to say; the second name comes when one asks again. A test watches that too. Eight captions on the map are plain facts now.

**Numbers.** Forty belongs to Noro's books. Eleven belongs to Jin's crew (and to the road from Sanna's village). Nine days belong to the barn. A hundred sails are Rukan's.

**Who pays for the mended answer.** The first reader never had to be afraid of choosing, because the third answer pleased everybody within three lines. Now one meets the person who pays, a little later:

| Page | Who | What |
|---|---|---|
| Harbour | the old people | sit by the well, where one cannot see the new board |
| Flats | Ommi | four fares a week. She says no at once, and stays at no |
| Magpie | Jin | has moved his bed next to the second door, and sleeps in his boots |
| Terns | three families who came after the war | are not on the tree. Liang Qu asked about them at once, and nobody answered |
| Tollgate | Brakka's carters | stood in the snow at noon, until the bell, and nobody knocked. Fen writes a line into her timetable |
| Mirrormere | number twelve | one a night. Old Dru has to say "not tonight" |
| Fold | Daro | wanted a name on a map, and got a box. He stays at no |
| Windharp | Somi | a man carries down a roof tile and shows her the rule |

At the end Liang Qu says what the answer will cost, and it stands. Ruyen has no answer. The last pages of the book keep the prices too.

# 4. The years

One line of years. Every sentence has to fit it.

| Years ago | What |
|---|---|
| 100 | the five surveyors come up the river and finish eight pages. The Long War begins the same year. They let the pages go, Guo Sen breaks his bridge |
| 52 | Ruyen is nineteen and copies the river charts. Within a year or two the army comes up the river with them, for the second time. It paints "Port Vigilance" on the board |
| 40 | Keeper Noro begins his books. In his third year they shoot the top off his lighthouse |
| 30 | the oldest claim in Liang Qu's file. The Still One goes away; it comes back shortly before today |
| 9 | the snowstorm, and three patrols in one barn |
| 2 | peace. The war has lasted ninety-eight years. Corporal Zhan's letter is written, and does not arrive |

# 5. Seeds for the regions outside

Each is one plain line about the person who says it.

| Who says it | The line | Where it comes up |
|---|---|---|
| Pell, first talk | the river smelled of toast once, for two whole days; she put the butter out, and nobody ever came | Stair Country: the loaves of the First; opens the question about the smell |
| Sool, before the page is done | no water notes, "Payable in water"; she lives in a ship with a hole in it | Stair Country: the money of the Twelfth |
| A woman on the Tern Steps | "Where I come from is all stairs. I still look for the next step." She is one of those who are not on the tree | Stair Country: the city itself |
| Una, first talk | ran out after a carrier with a box of medicine, in daylight, and Jossa did not speak to her for a month | Floe Coast: the fever, and whom the box reached |
| Tavik, now and then | taught somebody the whole way home once, eight verses, in one evening | Floe Coast: there are nine. Out of the main way, because the first reader found it "clearly means something, but not here" |

# 6. What the readers said

Three, one after the other. Each reads another walk, has seen nothing before, and is told nothing.

**First reader** (the thorough walk with Dao; the text after the first mending). Remembered: Jossa's medal and the answer to it, the adjectives, the road builder who cannot read, the letters in the flour tin, the pencil that is not on the list of weapons, the school in the tunnel, the lantern on the back door. Did not remember: place names, the Four Tables, the Windharp. What was wrong: names of places before anybody had said anything; captions that joke like the people; no line of years; Sanna quoting the creature before she had been there; six people with one voice, and two with the same long breath; the same confession three times, the best one last; forty and eleven everywhere; five keys that open nothing; and above all "eight times I find the clever third way, and within three lines everyone has agreed to it". All of it is mended, the keys by a case (section 7).

# 7. The case under the map table (for the builder)

The five pins give five keys, and the keys opened nothing. Now they open a flat case that stands under Ruyen's map table on the Patient Heron. The words are finished; nothing has to be rewritten. They are one block in `src/data/story.ts`, from `CASE` to `theCase`.

**To hang it up**

1. A label at the case: `CASE.shut` ("Look under the map table") while `flags.case_open` is not set, `CASE.open` ("Look into the case") afterwards. It is there from the first minute, before anybody has a key.
2. It plays `theCase(ctx, save.keys)` as a talk of `'you'`, as `Game.pin()` does. Ruyen speaks in it as `@ruyen`; he stands beside it. It asks nothing, gives nothing, and calls no `act`.
3. When the talk ends and `flags.case_open` has just become 1: open the lid, sound, `ui.toast(...CASE.toast)`, save. When a talk turned a lock (`flags.case_<pin>` has just become 1), that lock may show it.
4. Notebook, tab "Pages", from `case_open` on: over each of the eight pages stands `COVERS[page].text`, and under it `COVERS[page].hand` ("Guo Sen"). Also over the pages that are still white. That is what the player keeps: their own pages sit in the covers of the five.
5. Set `CASE.hung` to `true`. It turns on one more line: Ruyen, hearing about the bridge, sees the first key and says where to look.

**The prop.** A flat case, about 1.1 wide, 0.75 deep, 0.18 high, old oak, on the deck under the table with its long side to the player. Five locks in a row on that side, from left to right: river stone (grey, square, heavy), whalebone (white, with a scratched wave), black iron (scorched wood round it), plain brass (dead level, while the other four are a little crooked; small pencil marks beside those), driftwood (pale, a yellow thread tied round it). The lid is hinged at the back. At four keys it stands open by the width of a sheet of paper. Inside: eight covers of blue-grey card, a little wider than a page, lying on each other.

**Flags it sets:** `t_case` (seen), `case_guo case_sesi case_rukan case_qiu case_tenpa` (turned), `case_open`, `case_look` (which cover comes next). No other line, page or end reads them except the one in point 5, and a test watches that.

**What was played in node** (`tests/delta-story.test.mjs`, "The case"): all 32 combinations of keys, before the end and after each of the three ends; the missing keys added one after the other; old saves that already hold all five open it in one visit; each lock turns once; it opens at five and never before; after that all eight covers come round. After the end "Divide it" the player's own pages are in eight houses, and the line about laying one in says so.

**What the player hears**

| Keys | |
|---|---|
| none | what stands there; Ruyen, once: it came with the ship, two locksmiths and a man with an axe |
| each new one | its lock, and in it the person: "Let go." / a wave / "Careful. Hot." / how far the others are out of level / it was never locked |
| the first | "It turned? Do that again. No. Do not do that again." |
| four | the lid moves by a sheet of paper. Ruyen, not looking, asks which is missing, and guesses where it is |
| five | eight empty covers, titles in five hands. "You do not keep the covers of a thing that you have lost." |
| later | one cover for each look |

# 8. The column: how every talk ends

`READ=last node tests/delta-story.test.mjs` prints this. Left, the last sentence of each talk; right, how many words its sentences have (the last nine). A plus marks an ending that is new. Read it down, one person at a time, and ask: could this column belong to somebody else?

```
ruyen
  If your two lines run close together they tell you nothing.     6 6 11
  I believe I was cheated.                                        9 7 1 2 11 11 12 3 5
  Your sevens are still a disgrace.                               4 6
  Look under that bridge.                                         7 6 9 5 13 4
  ...use I wanted it finished by someone who would argue with me. 4 11 8 6 7 8 11 5 13
  ...e told students for fifty years that he was a poor engineer. 4 2 13
+ The waves are very good.                                        4 2 10 4 5
+ ...goat was on my feet, so I could not have got up in any case. 4 16
  Raise the glass, hold it steady, and mark the line.             9 10
  I have only ever known one of them.                             7 5 8
  I find I am sleeping badly.                                     6 6
  They came up this river with my handwriting in their coats.     3 4 11 8 6 7 8 11
+ I have decided to get used to them.                             2 1 8
  A map with the wrong names is only a picture.                   13 10
  I said, that is the trick of it.                                10 8
+ Nobody has asked me for a copy of anything today.               10
+ Forty-eight years later a gentleman asked me.                   11 8 6 7 8 11 7 8 7
  There is something I should have said on the first morning.     4 2 10 11
+ Look under this table.                                          4 2 13 7 2 4

dao
  Shall we go?                                                    15 2 9 4 6 3 17 3 3
  ...ne, and if I am still speaking to you, another one tomorrow. 7 4 8 11 6 1 14
  Ready when you are.                                             4
  You can feel it thinking.                                       3 5
  K is showing off.                                               7 4
  You build the whole thing hoping no one ever asks.              5 4 6 10
+ It does drain well.                                             7 4 8 11 6 3 4
+ It was me.                                                      7 3

tavik
  If you forget a verse you get wet.                              1 7 15 8 8
  Shall we?                                                       5 2
  Then I go home and miss the noodles.                            8 8 6 6 3 8
  It means both "lost" and "kept".                                7 8 6
  That cloud has been following us since Tuesday.                 8
  Terrifying man.                                                 6 4 2
  As if the coast drew itself.                                    8 8 6 6
+ I have never had another.                                       8 5 7 5

hanzei
+ So is the mould in the hold.                                    1 7 2 11 7
  It is the one thing I am sure of.                               7 9
  We only had to choose the adjectives.                           8 1 1 5 9 7
  So did I.                                                       7 3
  Everyone else keeps being kind about it.                        10 3 15 1 1 7
  I sharpened my pencil.                                          7 10 11 4
  I recommend it.                                                 4 3 3
+ I said, wind.                                                   10 3 15 9 8 3
  The sort with arrows on.                                        1 7 2 11 5

wick
  It goes further than any of them can jump.                      1 4 14 5 6 4 11 7 9
  Going up?                                                       2
  I packed.                                                       16 3 4 2 2
+ ...nk that's why nobody asks me to do the important things yet. 3 8 4 13
  She looks better in it.                                         4 2 5
  ... for somewhere better, and see if I can tell the difference. 16 3 4 4 13
+ If it stops creaking, that's bad.                               6 5 6

yun
+ As dock inspector I have eaten the food.                        1 10 8 6 5 8 1 8 8
+ As fire brigade I have been up there a great deal.              6 9 6 11
  They found us on the first try.                                 5 7
  The elders come and stand under the board in the evenings.      1 11
+ ...e here running from somewhere, and this is as far as we got. 2 1 10 8 6 5 8 5 16
  He pretends not to watch the quay.                              10 7
+ You cannot see the board from the well.                         11 7 8
+ I am off duty.                                                  5 4 7 4

pell
+ More?                                                           2 6 1 30 6 26 1
+ ... worth the smell, and nobody will tell me what the smell is. 31
+ Tea?                                                            22 1
+ ... down in a storm, and nobody had the heart to tell the bell. 33
+ ...nd we are both right, because two of them were for the mule. 27

zhan
  I have decided to consider it again in the autumn.              1 1 1 6 3 4 6 4 10
  Mind the third plank.                                           4
  I have written back to say no, thank you.                       3 5 9
  I am fairly sure.                                               6 4
  When it rings, the sea is coming back.                          10 8
  It has not been stolen once.                                    1 1 1 6 3 4 6 2 6

bo
  Just write "Bo" really big across the middle.                   4 5 3 1 3 1 8
+ But there's twenty.                                             6 2 3 3
+ I know it's me!                                                 7 7 4
  Then who is it for?                                             4 5 5

ommi
+ And when I run, they run.                                       5 3 11 8 9 1 6 5 6
+ When its feet are wet, you run.                                 6 7
  No sense.                                                       6 2 2
  My shoulders ache.                                              2 2 3
+ Nobody asks.                                                    4 10 5 2
+ He has written down my hat.                                     3 11 8 9 2 5 13 4 6

dalt
  That is what sorry is for.                                      4 6 14 5 17 2 6 3 6
  I cannot, but I will.                                           3 3 5
  I have ordered a second goose.                                  6
  Do you know how that feels, for me?                             6 5 8
  Four times I would have gone.                                   11 6
  That is my whole trade.                                         6 14 5 17 2 6 3 5 5

noro
  Red is people.                                                  9 7 5 7 3 14 3 5 3
  I have put that down.                                           2 4 5
  Tell her anyway.                                                10 2 3
  One was rude.                                                   5 3

sool
  Talk to him.                                                    2 1 4 15 12 5 3 4 3
+ ...r", it says on them, and I live in a ship with a hole in it. 6 3 3 18
+ I have put a stall there.                                       15 6
+ Take two bowls, and I will give you a rivet.                    6 14 2 1 4 15 1 3 10
  In a ship that is lying down!                                   3 7
  But everyone is still here, so.                                 2 6

jin
  I would rather be a wreck than an address.                      7 12 3 11 4 4 17 10 9
+ It is a bit of a squeeze.                                       3 7
+ I sleep in my boots.                                            7 8 5
+ It is a long crawl.                                             4 5 5
+ They were very thin men.                                        7 4 5
+ Then I went back in for the pot.                                4 4 17 10 7 5 12 6 8
  I slept with the hatch open last night.                         8

pao
  It did not have my name on it.                                  8 9 5 5 4 10 7 4 8
  I am getting used to it.                                        2 6
  He spelled "sergeant" three ways.                               2 5
  I am going to see the sea from the other side.                  4 4 11

hesh
  ...ople who have ever taken land from us arrived holding paper. 3 5 14 12 3 6 9 2 13
  The birds are discussing you.                                   5
  She asked me how to say them.                                   8 5 7
  Go and read it, if you read slowly.                             5 14 12 3 6 9 4 5 8
  The rice has not noticed.                                       7 5
  I have moved the shrine a little.                               7 7

rilla
+ No, by the roots.                                               3 2 3 2 7 13 4 4 4
+ The edge!                                                       5 4 9 5 2
  The holes where pegs used to be, that is me.                    3 2 3 2 7 13 5 10
  She would have been unbearable about it.                        6 7
  I have run out of bean poles.                                   4 7
  I pay it in very small coppers.                                 8 2 7

liang
  Twice.                                                          10 7 4 5 13 7 7 5 1
  Though I admit it is blue.                                      13 4 6
+ I gave each of them a sheet of paper with a stamp on it.        7 6 6 14
+ I have been wrong twice.                                        12 6 5
  and nothing else.                                               3 4 3
  They keep pointing at a tree.                                   10 7 4 5 13 5 8 3 6
+ The first complaint was mine.                                   3 4 5
+ I have ticked it.                                               3 2 9 4

brakka
  ... who knew about it was speaking to anybody who had a pencil. 6 17 8 5 8 2 4 14 14
  Mind the teacher.                                               15 3
+ Nobody knocked.                                                 7 13 2
  I bought Regret better boots.                                   5 5 5
  I have not got past the school teacher.                         8 5 8 2 4 14 3 4 8
  It took hours.                                                  4 6 5 3

fen
  I am not saying no because it is easy.                          15 1 5 8 12 2 5 5 9
  Sit anywhere that is not Tam.                                   3 6
+ I wrote that in on Tuesday evening.                             9 4 7
  I am so pleased.                                                3 4
+ They were a week painting that wall.                            15 1 5 8 12 2 4 8 7
  They keep looking out of it, so that is geography.              8 4 10

tam
+ There's a thing stuck in it with writing on.                    3 4 5 13 3 9
+ It's the best one.                                              3 4 4
  It's Guo's Mercy now, I decided.                                4 6 3 3 6

sanna
  I have been sitting here four days practising what to say.      2 4 6 15 12 5 16 6 11
  I have seen the light on the water.                             6 8
  We are trying to be good about it.                              4 3 8
  "He ran down the lane."                                         6 4 5
  Would you be the one to tell them that you knew?                4 6 15 12 5 16 4 5 11
  Then I felt a great deal better.                                2 3 7
  I am going home in the morning.                                 5 10 7

dru
  ... I would like it to still be here for the next ones who are. 6 16 8 3 3 8 13 1 15
  And bring nothing.                                              2 7 3
  There is a man selling cups.                                    6
+ I say sorry as well.                                            12 6 5
  The stepping stones will hold you.                              8 3 3 8 13 10 8 2 6
  Lovely.                                                         6 2 1

spirit
  i could do that for a long while.                               6 2 8 7 4 5 8
  i am trying.                                                    6 3
  you may stay.                                                   2 3
  it is a very good sound.                                        3 6

jossa
  My mother has a medal.                                          18 4 7 16 14 4 2 8 5
  All right.                                                      4 3 2
  She says she always thought the medal looked cheap.             3 2 9
  And then ask which service.                                     7 18 4 7 16 14 4 9 5
+ He may not bring the paper.                                     2 2 7 5 6
  I went up to the Needle to look at nobody coming.               2 11
+ You are counting.                                               3 2 2 3

daro
+ It depends who's been dreaming.                                 1 3 7 7 12 8 1 2 5
+ I didn't tell you that.                                         5 5
+ It isn't a name on a map.                                       9 6 4 7
  Then we ate it.                                                 3 6 6 4
+ There's a shelf.                                                5 5 3
+ She thinks we think it's flour.                                 7 7 12 8 3 4 9 2 6

una
+ Jossa did not speak to me for a month.                          8 6 10 19 6 17 10 2 9
  I just like people to hold still.                               2 4 7
+ And tell her she is doing well.                                 14 5 7

harl
+ Is that all?                                                    4 8 8 5 6 2 7 4 3
+ Who sews your buttons?                                          3 6 4
  The envelopes are a scandal.                                    8 1 7 5
+ I bring flowers to both.                                        4 8 8 5 6 3 6 6 5

somi
  Then I do not know.                                             10 4 11 8 9 9 7 4 5
  All of it.                                                      4 3
  I let him stay.                                                 3 1 5 9 4
  I can never read the middle line.                               10 4 11 8 9 9 8 9 7
  Then I went up and told it about its day.                       2 3 10
+ He was very moved.                                              7 9 3 4

dobb
  That is why I got the feathers.                                 8 7 20 5 4 8 2 4 7
  It is a pigeon.                                                 1 1 2 4
  I am out of hats!                                               5
  Who is harmed?                                                  3 8 7 20 5 4 8 7 3
  Two gold pieces.                                                13 6 3
  My mother would be so relieved.                                 1 6 6
```
