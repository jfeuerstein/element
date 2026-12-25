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
| Thorough | Dao | mends all eight, finds all clues and pins, looks after everybody again, divides the atlas | 4,400 |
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

**Left alone, because it is good:** Ruyen's confession, Sanna's letter, Jin's "I would rather be a wreck than an address", Bo's "Then who is it for?", the Still One, Hanzei, Guo's and Tenpa's pins, Fen, Hesh, Una on the goat, nearly all the lines after a page.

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

Each is one plain line that also works for somebody who never travels on.

| Who says it | The line | Where it comes up |
|---|---|---|
| Pell, after "Good tea." | the river smelled of toast once, for two days, eleven years ago | Stair Country: the loaves of the First; opens the question about the smell |
| Sool, before the page is done | no water notes, "Payable in water" | Stair Country: the money of the Twelfth |
| A caller on the Tern Steps | "My people came down the river, from a city that is all stairs." | Stair Country: the city itself |
| Tavik, asked whether the ice is missed | taught a carrier the whole way home, eight verses, in one evening | Floe Coast: there are nine |
| Una, first talk | a box for a carrier going north to a fever; "two spoons, morning and evening" | Floe Coast: whom it reached, and her letter |

# 6. What the readers said

(three, one after the other; nothing yet)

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
  Look under that bridge.                                         7 6 9 5 13 4
  I find I am sleeping badly.                                     6 6
  ...e told students for fifty years that he was a poor engineer. 4 2 13
  I have only ever known one of them.                             7 5 8
  They gave it back to the sea rather than find out twice.        4 11 8 6 7 8 11 10 12
+ The waves are very good.                                        4 2 10 4 5
+ I have decided to get used to them.                             2 1 8
  Raise the glass, hold it steady, and mark the line.             9 10
  I believe I was cheated.                                        9 7 1 2 11 11 12 3 5
  I said, that is the trick of it.                                10 8
  They came up this river with my handwriting in their coats.     3 4 11 8 6 7 8 11
  A map with the wrong names is only a picture.                   13 10
  Your sevens are still a disgrace.                               4 6
+ Nobody has asked me for a copy of anything today.               10
  ...use I wanted it finished by someone who would argue with me. 4 11 8 6 7 8 11 5 13
+ ...goat was on my feet, so I could not have got up in any case. 4 16
  There is something I should have said on the first morning.     4 2 10 11

dao
  Ready when you are.                                             4
  ...ne, and if I am still speaking to you, another one tomorrow. 7 4 8 11 6 1 14
  You build the whole thing hoping no one ever asks.              5 4 6 10
  You can feel it thinking.                                       3 5
  K is showing off.                                               7 4
  Shall we go?                                                    15 2 9 4 6 3 17 3 3
+ It does drain well.                                             7 4 8 11 6 3 4
+ It was me.                                                      7 3

tavik
  If you forget a verse you get wet.                              1 7 15 8 8
  Shall we?                                                       5 2
+ I have never had another.                                       8 6 6 3 8 10 5 7 5
  That cloud has been following us since Tuesday.                 8
  It means both "lost" and "kept".                                7 8 6
  Terrifying man.                                                 6 4 2

hanzei
  The sort with arrows on.                                        1 7 2 11 5
  It is the one thing I am sure of.                               7 9
  We only had to choose the adjectives.                           8 1 1 5 9 7
  It is a short walk from one to the other.                       10 3 15 4 10
  I recommend it.                                                 4 3 3
  So did I.                                                       7 3
  I sharpened my pencil.                                          7 10 11 4
+ So is the mould in the hold.                                    1 7 2 11 7
  Everyone else keeps being kind about it.                        10 3 15 1 1 7

wick
  It goes further than any of them can jump.                      1 4 14 5 9 4 11 7 9
  Going up?                                                       2
  I packed.                                                       16 3 4 2 2
  She looks better in it.                                         4 2 5
+ If it stops creaking, that's bad.                               6 5 6
+ ...nk that's why nobody asks me to do the important things yet. 3 8 4 13
  ... for somewhere better, and see if I can tell the difference. 16 3 4 4 13

yun
  As in, this will do for now.                                    9 7 9 4 7 8 5 5 7
  They would be offended.                                         11 6 4
  He pretends not to watch the quay.                              10 7
  I am leaving it.                                                5 1 5 2 4
  Nobody has arrived and nobody has left.                         6 9 7 9 4 7 1 8 7
  The elders come and stand under the board in the evenings.      1 11
  They found us on the first try.                                 5 7

pell
+ More?                                                           2 6 1 30 29 7 7 22 1
  Marks first, gossip after.                                      3 4
+ Tea?                                                            22 1
+ ...nd we are both right, because two of them were for the mule. 27
+ ... worth the smell, and nobody will tell me what the smell is. 31

zhan
  It has not been stolen once.                                    1 1 1 6 3 4 6 2 6
  Mind the third plank.                                           4
  I am fairly sure.                                               6 4
  I have written back to say no, thank you.                       3 5 9
  I have decided to consider it again in the autumn.              1 1 1 6 3 4 6 4 10
  When it rings, the sea is coming back.                          10 8

bo
  Just write "Bo" really big across the middle.                   4 5 3 1 3 1 8
  But I know that there are twenty.                               7 2 4 7
  I know it is me.                                                7 8 5
  Then who is it for?                                             4 5 5

ommi
+ And when I run, they run.                                       15 9 9 8 9 1 6 5 6
  Mind the bell.                                                  3
  I am not complaining.                                           5 6 5 4
  No sense.                                                       6 2 2
  It is an illness.                                               9 9 8 9 2 5 13 4 4
  My shoulders ache.                                              2 2 3

dalt
  That is my whole trade.                                         6 14 5 17 2 6 3 5 5
  I cannot, but I will.                                           3 3 5
  Four times I would have gone.                                   11 6
  That is what sorry is for.                                      4 6 14 5 17 2 6 3 6
  I have ordered a second goose.                                  6
  Do you know how that feels, for me?                             6 5 8

noro
  Red is people.                                                  5 12 7 7 3 14 3 5 3
  I have put that down.                                           2 4 5
  One was rude.                                                   5 3
  Tell her anyway.                                                10 2 3

sool
  Talk to him.                                                    2 1 4 15 12 5 3 4 3
+ ...r", it says on them, and I live in a ship with a hole in it. 6 3 3 18
+ I have put a stall there.                                       15 6
+ Take two bowls, and I will give you a rivet.                    6 14 2 1 4 15 1 3 10
  But everyone is still here, so.                                 2 6
  In a ship that is lying down!                                   3 7

jin
  I would rather be a wreck than an address.                      7 12 3 11 4 4 17 10 9
+ It is a bit of a squeeze.                                       3 7
  I just like seeing it.                                          8 5 5
  You look curious.                                               4 4 3
  I slept with the hatch open last night.                         8
  No one else has ever looked.                                    4 4 17 10 7 5 12 6 6
  Sool sold them so many noodles they forgot why they came.       7 11

pao
  It did not have my name on it.                                  8 9 4 5 4 10 7 4 8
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
+ No, by the roots.                                               2 3 2 6 8 13 4 4 4
+ The edge!                                                       9 5 2
  She would have been unbearable about it.                        6 7
  The holes where pegs used to be, that is me.                    3 2 3 2 6 8 13 5 10
  I have run out of bean poles.                                   4 7
  I pay it in very small coppers.                                 8 2 7

liang
  They keep pointing at a tree.                                   10 7 4 5 16 5 8 3 6
  Though I admit it is blue.                                      13 4 6
  Hesh says I have learned to say nine.                           9 8
  I have been trying since breakfast.                             7 6
  Twice.                                                          10 7 4 5 16 7 7 5 1
  and nothing else.                                               3 4 3
+ I have ticked it.                                               3 2 9 4

brakka
  ... who knew about it was speaking to anybody who had a pencil. 6 17 8 5 8 2 4 14 14
  Mind the teacher.                                               6 11 3
  I bought Regret better boots.                                   5 5 5
  I do not think they knew.                                       3 6 6 6
  I have not got past the school teacher.                         8 5 8 2 4 14 3 4 8
  It took hours.                                                  4 6 5 3

fen
  I am not saying no because it is easy.                          15 1 5 8 12 2 5 5 9
  Sit anywhere that is not Tam.                                   3 6
  I am so pleased.                                                3 4
  It is stricter than mine.                                       4 5 5
  But thank you.                                                  15 15 1 5 8 12 2 6 3
  They keep looking out of it, so that is geography.              8 4 10

tam
  There is a thing stuck in it with writing on.                   3 4 5 13 3 10
  It is the best one.                                             4 5 5
  It's Guo's Mercy now, I decided.                                4 6 3 3 6

sanna
  I have been sitting here four days practising what to say.      2 4 6 15 12 5 16 6 11
  I have seen the light on the water.                             6 8
  Then I felt a great deal better.                                2 3 7
  "He ran down the lane."                                         3 5 5 5
  Would you be the one to tell them that you knew?                4 6 15 12 5 16 4 5 11
  We are trying to be good about it.                              4 3 8
  I am going home in the morning.                                 5 10 7

dru
  ... I would like it to still be here for the next ones who are. 6 16 8 3 3 8 13 1 15
  And bring nothing.                                              2 3
+ There.                                                          9 1 1
  There is a man selling cups.                                    6
  The stepping stones will hold you.                              8 3 3 8 13 10 8 2 6
  Lovely.                                                         6 2 1

spirit
  i could do that for a long while.                               6 2 8 7 4 5 8
  you may stay.                                                   2 3
  it is a very good sound.                                        3 6
  i am trying.                                                    6 3

jossa
  My mother has a medal.                                          6 4 7 16 14 4 2 8 5
  All right.                                                      4 3 2
  I went up to the Needle to look at nobody coming.               2 11
  And then ask which service.                                     3 6 4 7 16 14 4 9 5
  She says she always thought the medal looked cheap.             3 2 9
+ You are counting.                                               3 2 2 3
+ He may not bring the paper.                                     2 2 7 5 6

daro
  It depends who has been dreaming.                               1 3 8 7 12 9 1 2 6
  I did not tell you that.                                        6 6
  There is a shelf.                                               6 5 4
  I used to say I was looking for clay.                           15 9
  She thinks we think it is flour.                                8 7 12 9 3 4 10 2 7
  Then we ate it.                                                 3 6 6 4

una
+ I said, two spoons, morning and evening.                        6 10 19 6 15 5 4 6 7
  I just like people to hold still.                               2 4 7
  ...ney and thyme, and steam, and that I said she is doing well. 20

harl
  I expect you could work it out.                                 4 8 8 5 6 8 7
+ I have you down twice now.                                      3 6
  I bring flowers to both sides.                                  4 8 8 5 6 3 6 5 6
  The envelopes are a scandal.                                    8 1 7 5

somi
  I can never read the middle line.                               10 4 11 8 9 9 8 9 7
  All of it.                                                      4 3
  I let him stay.                                                 3 1 5 9 4
  Then I do not know.                                             10 4 11 8 9 9 7 4 5
  Then I went up and told it about its day.                       2 3 10
  He told me who told him.                                        14 4 6

dobb
  That is why I got the feathers.                                 8 7 20 5 4 8 2 4 7
  It is a pigeon.                                                 1 1 2 4
  I am out of hats!                                               5
  Who is harmed?                                                  3 8 7 20 5 4 8 7 3
  Two gold pieces.                                                13 6 3
  My mother would be so relieved.                                 1 6 6
```
