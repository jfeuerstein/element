# Eight tales, written out

The words are in `src/data/tales.ts`. This page says how they are switched on, what each needs from the world, and what was changed from the outlines in `delta-stage1.md`, part C. They are switched on in the game, and those whose world side is built are offered: so far *bell* and *stone* (`BUILT` in `tales.ts`).

To read one as a player hears it: `READ=bell node tests/tales.test.mjs` (or `stone dock knock grass mule lamp harp`, or `all`). Three walks each: a thorough player, a hurried one, a contrary one.

# 1. How it works

A tale is a list of **beats**. A beat belongs to a person, or to a thing that is looked at (`who: 'you'`, with `at` and `label`). It is offered when its `when` holds. `when` asks the world (`c.is('bell_late')`) or the memory of the people (`said(c, 'bell_mind')`: has this been said?). It never asks which step was done last, so any order works.

- Said once, unless `again`: `'always'` while it holds, `'turns'` every other visit, so that the lines of the main story stay alive between reminders. `now` goes before anything else (Bo with the saucepan).
- What the talk changes is a deed: `c.act('tale:coax_pup')`.
- `calls` are lines that are overheard, tied to an event. `note(c)` is one line for the notebook in every state, for whoever comes back after a week.
- `told(id, TALK[id])` puts the tales in front of a person. The main story goes first: first meeting, and the page voice. If the page is ready and there is a tale as well, the person asks which ("Two things? Whisper the first one.").
- `mend(c, line)` corrects old lines that a tale has made untrue: the mule's name, the third plank, Dru's frogs.

**How it is switched on.** `src/game/tales/index.ts` (class `Tales`) is all that the game knows: `game.ts` calls it from `talk` (`told`), `ctx` (`give`: the three fields), `act` (everything with a colon), `interact` (`uses`: labels to look at), `world` (`clock`), `frame` (`tick`), `adopt` (`reset`) and the journal (`notes`). Each tale is one file beside it that gives back a `Side`: its questions, its deeds, what it does in every picture, on the clock, and from where a thing is filmed.

**To build the next one:** write `src/game/tales/<id>.ts`, add it to `MAKE` in `index.ts`, add its name to `BUILT` in `tales.ts`, add its walks to `tools/tale.mjs`. Things to know:
- A talk runs one line ahead of its reader. A deed is done as soon as the line *before* it is on the page. What is to be *seen* with a line is a cue: `cue(c, 'close')` waits until that line is put away. The words must make sense without it.
- What has to be remembered goes into `s.flags` as `w_<id>_...`; an old save has none of them, and that has to mean "at the beginning". Times are `Tales.now`, in hours since the first midnight, so that a skipped night counts.
- Nobody waits for nothing: where a tale needs an hour of the day, one can sit down there and let it go by (`sit`, section 4).
- While something is looked at, words cover the lower third and answers the left; `tick` moves the picture up and to the right for that, so a `shot` puts what it shows in the middle.

**While a tale is on, the main story is quiet**: no mark in the picture, on the compass or on the map, and the corner where the next goal stands has the name of the tale and its line from the notebook (`Tales.on`). It is on from the first word of any of its beats. It stops being on when it is over (`Side.over`), when nothing of it has happened for seven minutes, when the player is more than 330 m from all its places, or goes on with the main story (a page, a line, a voice). `Game.obj` stays what it was, so nothing that reads it has to know.

**The notebook** has a tale from the moment it has been noticed, not before.

| Memory | Meaning |
|---|---|
| `w_<tale>_odd` | it has been noticed (section 9) |
| `t_<tale>_<beat>` | said. The outlines named the tales `t_bo`, `t_yun`; those are already the flags for "has met", so they could not be used |
| `tale_<tale>` | how it ended: 0 not yet, else the number of the ending |
| `tale_n_<person>` | whose turn it is, tale or main story |
| `tale_mule`, `tale_map`, `tale_given`, `tale_rung`, `tale_knock_day`, `tale_harp_who` | the mule's name, Bo's maps, the last wrong bell, the day of the letter, who is to tell Somi |

The 52 questions, 32 deeds and 19 events are listed with their meaning at the top of `tales.ts` (`WORLD`, `DEEDS`, `EVENTS`). The test fails if one is asked that is not on the list, or listed and never used.

# 2. The voices

Taken from the lines each person already has.

| | How they talk |
|---|---|
| Yun | States what she has done as plain fact, and leaves the joke lying where it fell |
| Pell | Offers, then corrects the offer; every bit of gossip is a finished small scandal |
| Bo | A big claim, then a bigger one, then a serious question |
| Zhan | A report that falls into an apology |
| Pao | A shouted decree, and one quiet line slips out behind it |
| Noro | Log entries. Feelings only as entries, and a little late |
| Ommi | Prices and facts. Her kindest sentences are complaints |
| Jin | Understates everything; polite to things that are dead |
| Sool | Sells in the first line and worries in the second |
| Ruyen | A dry old scholar with something on his conscience |
| Rilla | Works while she talks; very polite about what she has plainly done |
| Liang | Office language that keeps turning on itself |
| Hesh | A parable that becomes practical; the dead are out in the field |
| Brakka | Loud; affection comes as insult; then flat, about Oren |
| Fen | Corrects first, thanks after |
| Tam | Excuses, with contractions, and exact about what is true |
| Sanna | Careful and tired; quotes letters |
| Dru | Whispers; polite to frogs |
| The Still One | No capitals; answers the question under the question |
| Somi | Exact, corrects herself, means all of it |
| Dobb | Patter, with a confession in the middle |

# 3. The tales

Sizes: S a day or less, M some days, L more. "Kit" is part B1 of `delta-stage1.md`, rules are A1. What several tales share is in section 4.

## stone: The Twenty-First Stone
Bo has a map to an ink stone. It has no words, only small Bos lying head to foot, and a pot at the top. North is Pell's kettle: she pointed with it while she was pouring.

- **People:** Bo, Pell, Yun.
- **Noticed by:** a row of chalk crosses from the tea across the square, and at the end of it, on the open pavement where one comes up from the ship, (-102.4, 331) to (-90.4, 334.2), a small boy who lies down flat, gets up, and no longer knows where his head was. The line comes only when he lies in the picture, within 24 m of the camera and not behind the hero. With somebody to hold the chalk he measures from the tea to the well; if the game is closed in the middle of that, he asks for his head again before he speaks of the map.
- **For the hands:** the chalk. Bo lies down from the tea to the well, ten times; the key makes a cross at his head, but only when he is flat. Too early, and the Bo is short: then it is eleven or twelve, and he says so. Whoever presses nothing gets a perfect ten.
- **Places:** tea (-138.2, 320.3), beside Pell's counter; well (-126.4, 322.4), ten Bos of 1.2 m; 35 Bos back and 37 left give the cranes (-84.4, 366.8); the pebble lies on the deck of the western one (-87.3, 366.4, y 15.4); the map read the usual way gives a tree at (-170.8, 364.4). There was none: it is set down in `flora.ts`, last of all plants so that no other one moves, and the fox-hen sits in it on a bough of her own. Four later maps in `BO_MAPS`, checked by the test.
- **Kit, rules:** none. Climbing, bearings.
- **Built in:** `src/game/tales/stone.ts` (Bo, the crosses, the chalk, the count, Yun, the rope), `bomap.ts` (his maps, drawn), parts `pebble21` and `cranerail` in `tools/blender/props/m_tales.py`; `lie` in `actors.ts` (somebody on their back), `paper` in `ui.ts` (a sheet held out in a talk, and beside the atlas).
- **The count:** once one has the map, the corner says how many Bos it is from the well, and "Make a chalk cross" starts it again from there. So the map can be walked by the numbers on it.
- **Endings:** 1 the stone is kept, the notebook says 21 of 20. 2 it is hidden again, with a new map and a new north every three days.
- **For good:** a rope rail on the crane, which nobody ordered.
- **Changed:** the outline had the riddle. Now there is a reason for it: people who get finished here go away on a boat. And Yun's morning inspections: she knows exactly who climbs that crane. Ink stone 2 lies at the foot of the crane and not on top, so the pebble is "the one above it".

## dock: It Has Not Been Stolen Once
You take the corporal's watch for a night, and the tide takes the end of the dock.

- **People:** Zhan, Pao; Bo and Yun if you leave the watch; Hanzei if he is with you.
- **Places:** dock (-79.6, 339.6); pontoon (-64, 336); beacon (-516.6, 295.4); pack (-513.5, 298.5).
- **Kit, rules:** O float, P push. The pontoon is one loose thing.
- **New code:** the watch: Zhan up at dusk, back at first light (S); the pontoon comes off at 5.4, drifts, can be fetched with hook, ice or wind, or comes home on the next flood with a heron-seal (M); a barrel to sit on until something creaks, or the watch lasts ten real minutes (S); tiles at the beacon every second evening (S); Bo and a saucepan (S).
- **Endings:** 1 he knows that it was stolen. 2 he does not; it rained seaweed.
- **For good:** the third plank is nailed; every second evening off.
- **Changed:** the outline had two stiff men. Now there is a pair of boots. Zhan missed the last march because he could not find them, and the sergeant helped him look, longer than anybody.

## bell: Fifteen Minutes
The bell is fifteen minutes late, and Noro thinks that it is his mind. A heron-seal pup is asleep on the weight, and growing.

- **People:** Noro, Ommi.
- **Noticed by:** a soft stroke when it is not low water, and dark birds that go up from the roof of the steeple: the pup has turned over.
- **For the hands:** the shutter of the lamp, the first night. You flash, the other shore says the same, short for short and long for long, and at the last one more. Both of them talk about it afterwards.
- **Places:** Stub (154.5, 543.4); Ommi's pole (98, 300); tide post (110, 318), ground 0.4; steeple (20, 404), floor y 6.2, bell y 8; the weight outside its wall (23.6, 405.6); three ledges on the side of the land, y 4.3, 2.2, 1.0; Ommi's boat (101.6, 323.4), which did not exist.
- **Kit, rules:** none. Tide, climbing. The pup moves only while you look away, as the note on heron-seals already says.
- **Built in:** `src/game/tales/bell.ts`, `lamp.ts` (a lamp, and two that talk), `flock.ts` (birds that go up); `src/game/pass.ts` (sitting); `src/models/pup.ts`; `tools/blender/props/m_tales.py`, `tools/blender/beasts/b_sealpup.py`.
- **New code:** the bell rings 0.25 h after low water while the pup is there (S); post with a tipping arm (S); weight on a chain that follows the tide, pup on it (S); mother on the ledge until the ebb (S); lamps at pole and Stub at low water (S); pup behind the ferry (S).
- **Endings:** 1 the pup is led down. 2 it stays ten days, and two lamps answer each other across the water. They go on afterwards. Either of them can have the idea: Ommi, if she hears of the pup first, and then she sends you to him; or he, and then he sends you to her. Both say "Say that it is navigation."
- **For good:** the right bell; with 2, two lights at every low water at night.
- **Changed:** what he is afraid of (his father lost the minutes first). That the log grows as the pup grows. That Ommi has known for three weeks and goes by his lamp, right or wrong. The two never meet; you may tell her what two flashes mean.

## knock: Something Knocking
Eleven knocks under the boilers at every high water. There are eleven of the old crew.

- **People:** Jin, Sool; Ruyen.
- **Places:** galley (-417, 372); hatch (-440, 400, y 1.2), bilge floor -0.7; pipe mouth (-361.5, 388), ground -0.5, bare within an hour of low water; chart table on the ship.
- **Kit, rules:** pipe, cask; O float; anything that closes a gap (board, block, ice).
- **New code:** the bilge, one room under the hull (M); its level follows the creek through the pipe (S once pipes exist); cask, eleven rungs, eleven knocks (S); galley bowl to sit by until high water (S); Sool's rope and sign (S).
- **Endings:** 1 the roll is burned under the soup. 2 Ruyen writes "arrived" eleven times. A third answer, "It is your name. You say.", he puts on the shelf, and asks again.
- **For good:** it is quiet; the galley door stands open at night; Sool sells the silence.
- **Changed:** on this ship the watch was called by knocking on the pipe. The noise is a cask, but he has a reason to hear it: he did hear the last call, and stayed with the soup. The clue to the pipe is a lantern crab with one of his noodles.

## grass: An Accident, Carefully Planned
Old grass must burn before it burns by itself. Nine pegs stand in it. Rilla and Liang both want them gone, and each is sure that it would break the other's heart.

- **People:** Rilla, Liang, Hesh.
- **Places:** terrace (-312, 101); office (-228, 122); shrine (-347.4, 63.6); grass round (-430, 70), 24° uphill to the east; corner stones and meeting (-410, 60).
- **Kit, rules:** B burn, D wet, fire grid A3; one of the five meadows.
- **New code:** none for the fire if A3 is built; ground black, then green after three days (M, with A3); fox-hen and seven chicks who follow a slow walk (S); nine pegs, nine corner stones (S); the three people on the slope (S).
- **Wind:** the free breeze swings between north and east-north-east, so the terraces are down the wind most of the time. The crest has to be wet, and north is the good moment. Rilla says so.
- **Endings:** 1 the pegs go back where they were wrong. 2 the old stones do the work. 3 pegs at the old corners, with nine names, one of them "the man with the ladder".
- **For good:** the slope is green, with one of the three on it.
- **Changed:** the outline had one careless wish. Now both have rehearsed. Liang has never had an "other" on form thirty-one; Rilla has told four people that she will be at her aunt's. Neither ever finds out.

## mule: Regret Stops
The mule stands in the road, and will not say why.

- **People:** Brakka, Tam, Fen.
- **Places:** mule (-56, -206), Brakka beside her; hollow (-58, -212), ground 25.1; drain (-98, -256); school, Tam as today.
- **Kit, rules:** K knock, P push, L lift, block; water runs in a runnel.
- **New code:** **there is no mule in the game**: a beast that stands, steps back, can be led and is followed (M to L); a piece of road that falls in, although the ground is a height field, so it needs its own mesh and collider (M); boom of a hollow place (S); drain and stream past the school (M); carts that wait and go (S).
- **Endings:** the name: 1 Biscuit, 2 Careful, 3 still Regret. The road is filled, or the drain is opened, or both: that is asked of the world and not counted.
- **For good:** her name, in every line of the game; people walk where she walks; perhaps water at the school.
- **Changed:** Oren went ahead on the pass to show the mule that it was safe. Tam has a true excuse for once, and fifty lines for it; then Fen has to write them herself. "Careful" is Tam's idea, because people stop when it is shouted.

## lamp: The Wrong Light
The moth deer have followed Sanna's lamp onto the lake, and the frogs are silent. Dru cannot ask her to put it out. He knows what it is for.

- **People:** Sanna, Dru, the Still One.
- **Places:** shore (317, 62); Dru (324, 40); Low House (404.5, 3.5); Old Grandmother (446, -52), branch y 29; home slope (380, 96). From that branch the horizon is open from 60° to 135°, so the sister's lane lies to the east.
- **Kit, rules:** S step aside. Moth deer, your own lamp, slow walking.
- **New code:** the herd out on the stones, one of them small, led home by a lamp and scattered by running (M); lamp in the hand and on the branch, seen from far off (S); frogs that can be silent (S).
- **Endings:** 1 the shore is dark, and Dru sits down beside her. 2 the lamp hangs in the tree, a low star.
- **For good:** one or the other. Twelve days later the sister writes; Sanna counts, and decides not to ask.
- **Changed:** the small deer takes the Still One for its mother ("i do not have milk. i have looked."). One of the frogs has a cough. If the boy is well already (after the last page), she still lights it: she does not know how one stops.

## harp: The Note That Was Spoons
The Windharp has lost its fourth note. Somi thinks that she swept it.

- **People:** Somi, Dobb.
- **Places:** three to listen from: (-318, -330); the Doorstep (-416.3, -344.8, y 90); the Late Student (-405.5, -394.5, y 142). Slot outside at (-408, -408), y 137.
- **Kit, rules:** none. Climbing, gliding, rising air, a push of wind.
- **New code:** five notes on the wind, one missing, louder towards the slot (S); slot with a ledge outside (S to M); sack, fifty spoons on strings (S); the rain of spoons (S); Dobb with a broom on Mondays (S).
- **Endings:** 1 the slot is clear. 2 the spoons hang in it. Beside that: you tell her, or Dobb does, two days later.
- **For good:** five notes, or five and a jingle.
- **Changed:** she hums the missing note every evening, a little flat, so that it is not left out. He has heard it every evening for a year.

# 4. New code, all together

| What | Size | For |
|---|---|---|
| Switching on: `told`, `ctx`, `act`, labels, overheard lines | S, **built** | all |
| The questions and deeds, saved with the game | M, **built for bell** | all |
| Tab "Tales" in the journal, from `note` | S, **built** | all |
| Sit here until high water, or until something happens | S, **built** | bell; dock, knock, the proofs |
| The rest | see above | bell and stone only S; harp S to M; lamp M; dock M; grass M on top of A3; knock M on top of pipes; mule L |

**Sitting** (`src/game/pass.ts`). `yield* sit(g, { to: hour })` in a scene, or `T.then(() => sit(g, …))` after a talk. The player sits down there, and the hours run: sea, sun, shadows, clouds. Two hours are three seconds, twelve are six; a key makes it faster; with "less motion" it is one dark cut. It stops three seconds before the turn of the water (`EARLY`), so that what one waited for is seen, and the player goes on sitting until the next step.
- `at`: a seat to walk to (`Seat`: x, z, which way one looks, and `view` if the picture is not to be from behind the shoulder). Without it one sits where one stands.
- `till`: stops when this comes true ("until something creaks"). `days`: so many days later. `stay`: the next scene goes on from this picture.
- A `Side` with a list `seats` has the label "Sit until the water turns" at each of them. Whoever is no tale calls `seats(g, list, out, rest)` in its own `uses`: the places `sit` in the proofs of A1 have the same shape.

**Words for the owner of `lexicon.ts`:** the eight titles; Biscuit, Careful; form thirty-one; the nine on the slope: Osa (exists), Benna, Old Kett, Young Kett, Ruo, Sefa, Marn, Little Osa, the man with the ladder (`NINE`). All other place and creature names are ones the game has already. **For the owner of `cast.ts`:** the child who has been in every pipe could say, once it is shut: "Not that one. That one has a lid now." The line about the cheap mule at (-16, -174) should go through `mend`.

# 5. Read aloud as four players

| Who | What stumbled | Mended |
|---|---|---|
| Hurried | Bo wanted to show his map while he had the watch and a saucepan | `now` |
| Hurried | Yun gave thanks for a rail a minute after the rope was in the shed | asks whether it hangs there |
| Hurried | Stood at the tide post before meeting Noro; he sent you there again | "You have two." |
| Thorough | The page was asked for, and then asked for once more | asked once |
| Thorough | Tam and Fen disagreed about what happened on Tuesday | one funeral, her own |
| Thorough, with Hanzei | The sergeant asked him about the pass before anybody knew what happened there | comes after the boots |
| Contrary | The same reminder twice running | taking turns, and second versions |
| Contrary | Rilla was sorry about pegs that were whole | she is glad about them, with some effort |
| Contrary | After the rain of spoons Somi rejoiced twice, and Dobb was asked to confess what she knew | own lines |
| After a week | Dru praised the frogs on a night without any | `mend` |
| After a week | "It is green!" could be lost between two other lines | a beat of its own |
| All | Rilla waited for a wind that never blows there | see grass |

# 6. Compared with known stories

- *grass:* two people who each spare the other a feeling that neither has is an old comic shape. Here it is never cleared up, and the rehearsing is ours.
- *mule:* an animal that sees what its master does not is as old as Balaam. The point here is who pulled, and the name.
- *mule, Tam:* the child who cried wolf, turned round: the teacher does the lines.
- *bell:* starlings once sat on the hand of a great clock in London and made it late. A pup that grows, and a man who doubts himself, are ours.
- *knock:* a ghost with a plain cause is common. It is not the cask that keeps him awake.
- *lamp:* a light in the window for somebody away is folk property. What it does to the frogs is ours.
- *stone, dock, harp:* nothing close found from memory. No search was made.

# 7. Numbers

11,057 words in 859 lines; mean 13, longest 22; 65 lines have 21 or 22. All fit two rows of the talk box (716 px, measured with the two fonts at normal size).

| | written | thorough | hurried | contrary |
|---|---|---|---|---|
| stone | 1364 | 725 | 213 | 556 |
| dock | 1298 | 635 | 511 (leaves the watch) | 393 |
| bell | 1917 | 791 | 353 | 650 |
| knock | 1492 | 642 | 779 (shuts it at high water) | 313 |
| grass | 1337 | 763 | 456 | 595 |
| mule | 1187 | 778 | 222 | 407 |
| lamp | 989 | 621 | 410 | 464 (after the last page) |
| harp | 1137 | 616 | 326 | 414 |

*Bell* played with keys at reading pace (`tools/tale.mjs`), in minutes, in the middle of the story and after the ending; as first built, and now, with the lamp in the hand and an hour that can be sat through:

| | first built | now | reading | on the way | crossings |
|---|---|---|---|---|---|
| thorough, second ending | 10.6 / 11.0 | 9.0 / 9.0 | 5.2 / 5.0 | 2.4 / 2.6 (was 5.2 / 5.7) | 3 (was 8) |
| hurried, first ending | 4.3 / 4.4 | 4.4 / 4.5 | 2.3 / 2.2 | 2.0 / 2.3 | 2 |
| contrary, first ending | 7.4 / 8.0 | 7.9 / 8.5 | 4.3 / 4.1 | 3.3 / 4.0 | 5 |
| back after a week, second ending | 8.2 / 8.5 | 9.2 / 9.5 | 4.6 / 4.4 | 3.8 / 4.3 | 7; this walk reports to Noro three times |

*Stone*, the same way. It was never built in an older form, so there is nothing to compare with; everything lies within sixty metres of the well, so a crossing is a minute at most and usually ten seconds:

| | middle | after | reading | on the way | crossings |
|---|---|---|---|---|---|
| thorough, second ending | 6.1 | 5.9 | 3.9 | 1.6 | 4 |
| hurried, first ending | 1.7 | 1.6 | 1.4 | 0.3 | 1 |
| contrary, first ending | 4.5 | 4.3 | 3.0 | 1.1 | 4 |
| back after a week, first ending | 3.5 | 3.3 | 2.7 | 0.7 | 2 |

The walks know where they are going. Somebody who looks round takes longer; nobody has tried.

The test plays 260 random lives of at least 1000 steps, with every page choice, companion and ending mixed: every talk ends, every tale can be finished from any mess, every ending is reached, no line is dead.

# 8. Which first, and what is weak

**Bell was built first.** Then stone, harp, lamp, dock, knock, grass, mule.

**What bell taught, for the other seven:**
1. *Something to do with the hands.* As written it was four talks and a list of answers. It came alive with the one thing that is played: go down first, do not look round, and it follows. Every tale needs one such half minute, and it is not in the outlines.
2. *The way is half of it.* Two people 250 m apart cost the thorough player eight crossings. Where two people talk about each other, at most three crossings; the rest is seen or heard on the way.
3. *Say less, show it.* Where the camera shows the thing, the told line can go. A look should have a picture of its own, and the pup answers better with one eye than with a sentence.
4. *Nobody waits, nobody guesses.* An hour of the day can be passed on the spot. Fifteen minutes are counted aloud.
5. *Whoever has been told does not tell again.* With two people and any order, look at what each says to somebody who knows it already.

6. *Whoever hears it first can carry it on.* If only one of two people can take the next step, the other one is a messenger's errand. In *bell* both can, so whichever shore you come back to is the right one.

**The three weakest places:**
1. *stone, the first talk.* It still narrates the map in two lines, although the map is now drawn and held out beside them. They stay for whoever cannot make out the small Bos; one more could go.
2. *grass, middle.* Rilla's talk and Liang's are built the same way, and whoever hears them one after the other knows the joke by the second question. The scene on the black slope has to earn it back.
3. *mule, the hole.* Everything heavy is said in one talk of eight lines, in the road, while the player looks at a hole. It is the best of the tale and may come too fast.

**Open questions:**
- Ten and twelve days: a day is 24 real minutes, less with rests at fires. Is it right that some players never see the letter?
- A child of seven climbs a 13 m crane, and the grown-up lets him and stands below. It is meant as trust. Is it wanted?
- "With torches. There was a village on the list for that day." and Noro's father are the darkest lines. Are they right for this game?
- *Bell* takes nine minutes at reading pace, five of them reading; *stone* six and a half, four of them reading. Fourteen was the guess from the walking distances. No human being has played one yet.

# 9. How one notices that there is a tale

No sign over a head, no mark on a map, no line in the notebook. Something in the world is not as it should be, and going up to it is the beginning.

1. **The place does what it always does, but wrong:** at the wrong hour, in the wrong number, one short, or not at all. Whoever has walked past ten times notices it the eleventh.
2. **It has the same cause as the tale.** It is not a lure that is put there, it is the first page. In *bell* the stroke is the pup turning over.
3. **It can be heard and seen from the road,** 150 to 250 m away. A sound says that something is the matter; only a picture says where. So both, at the same moment.
4. **It comes again,** about once a minute while one is near, until somebody has asked; then now and then, as long as it is true. Never while the real thing is happening (the true low water), so that the two are not confused.
5. **One line under the picture, once,** says what is odd and never what to do. "One soft stroke, out in the drowned steeple. It is not low water."
6. **What one finds there begins the tale by itself,** without having met anybody. The people can also come first; then they already have a word for the odd thing ("It mutters in between, these days.").
7. **From then on it is in the notebook,** with a question and not with a task.

| Tale | The odd thing, from the road | What it is |
|---|---|---|
| stone | On the open ground by the well a small boy lies down flat, gets up, and lies down again where his head was. He does it across the whole square, and people walk round him | he measures in Bos; it is the only measure on his map |
| dock | At dusk somebody on the empty dock calls out a report, loudly, to a hill four hundred metres away. Then he apologises | Zhan, every evening. Nobody has ever answered |
| bell | A soft stroke when it is not low water, and birds go up from the steeple | the pup turns over |
| knock | Eleven knocks out of the wreck at high water, and after the last one a light goes on in the galley | the cask, and Jin's feet |
| grass | A woman stands on the crest and holds a wet finger up, each time the wind turns. When it turns back she sits down | Rilla is waiting for north |
| mule | All the carts go round one patch of empty road. Nobody has put anything there | they go where the mule went |
| lamp | The frogs stop, all at once, where the light of one window begins; and pale deer stand on the water with their heads the same way | they look at Sanna's lamp |
| harp | The Windharp plays one, two, three, five. From the foot of the mountain somebody hums the missing one, a little flat | Somi, every evening |

# 10. For whoever works on this

- `node tools/tale.mjs <tale> <walk|all> [middle|after] [url]` plays a tale with keys at the pace of somebody who reads and says how many minutes and how many crossings. `PICS=<folder>` keeps pictures, `LINES=1` one for every line, `FILM=0.8` one every 0.8 s of every scene. New walks belong to `WALKS` in it.
- `READ=<tale> node tests/tales.test.mjs` prints it as it is heard.
- What a tale may show that a talk cannot (`Side` in `src/game/tales/index.ts`): `line()` is a line of its own in the corner while it is told what to look for (the count of Bos); `paper()` is a sheet that lies in the margin of the atlas, and `ui.paper(sheet)` holds the same sheet out beside a talk; `T.count(n)` puts one number on the picture for a moment.
- Whoever asks for a fact (`tales.is`) or does a deed (`act('tale:…')`) that is not in `WORLD` or `DEEDS` gets an error in the dev server and in the tests; a built copy says it once in the console, where the checks find it, and answers no. A test reads `tools/` for such names. Before that, a renamed fact made half of a check ask nothing.
- Somebody lies on their back with `lie` (0 stands, 1 lies) on the actor in `actors.ts`; while they lie they keep their heading, and they get up by going back to 0. Set it to `undefined` when the tale lets go of them.
- The hero sits on the ground with `g.seated` (the pose `sitlow`), on a bench or at a fire with `sit`. An hour is sat through with `sit()` in `src/game/pass.ts`.
- What shines by itself has no rim: `lamp.ts` adds three falls of light and lets them run out to nothing before the edge of their sheet. A round picture with an edge reads as a brown cloud over a dark sky.
- `eyes(g)` in `put.ts` says whether a place is in the picture. Whoever moves somebody asks it first, for where they are and for where they go.
- A new thing in the world that belongs to a tale goes through `putter` (`put.ts`), what is modelled through `tools/blender/props/m_tales.py`.
