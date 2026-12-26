# The words of the delta, read by strangers

The words are in `src/data/story.ts`, with names and calls in `cast.ts` and places in `landmarks.ts`. This page says how to read them, what may not change, what was weak and what was done about it.

To read one walk as a player hears it: `READ=thorough node tests/delta-story.test.mjs` (or `hurried contrary`, or `all`). To see whether two people sound alike: `READ=last` (the column, section 8). To see what every answer costs and whom: `READ=pay` (section 3). The walks are lists of steps in `tests/fixtures/deltawalks.json`.

# 1. What may not change

- The number and the order of the answers, the flags, and what a talk teaches or does. They stand in `tests/fixtures/delta-bones.json`, made from the text as it was before this order; the first test compares. Two flags have been added since, `taken` and `said_suri` (section 3, "The door that goes wrong"), and three answers, all only for whoever drew that door: two to Jin, one at the last table. They stand in helper functions above `TALK`, where the first test does not look; three tests of their own play them. Do not make that file again to get a test green: old saves, the bot and abuse know the answers by their number.
- `tools/bot-page.js` takes the first answer with *ready*, *finish* or *come with me* in it, and with Pao *come through*, *Try me* or *convince*. No other answer may use these words.
- `tools/abuse.mjs` looks for *Not yet*, *Not just now*, and for Ruyen's *pencil dents* or *Guo Sen*.
- The tales listen for "Frogs are back at full strength.", "Mind the third plank." and the mule's name, Regret.
- No line longer than two rows of the box. The test measures it.

# 2. The three walks

| Who | With | Pages | Words |
|---|---|---|---|
| Thorough | Dao | mends all eight, finds all clues and pins, looks after everybody again, says Suri's name, divides the atlas | 5,040 |
| Contrary | Hanzei | seals all eight, begins with the last ones, sees Suri late and safe, hands the atlas on unfinished | 3,640 |
| Hurried | Tavik | prints seven, mends the Magpie, talks to those who stand in the way, comes past some of them later, prints the atlas | 3,840 |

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

**The voices, as they are after three readers**

| Person | How they talk |
|---|---|
| Ruyen | asks for lines and marks; no wise sayings any more. What he has to confess stands alone, at the end |
| Yun Qiao | one title, and three names for the town: as harbourmaster, as her mother's daughter, after work |
| Pell | one breath, held together by "and". Alone in this |
| Sool | the hostess: "my dear", mind your head, have you eaten |
| Dobb | the only one who shouts his wares, and the only one who jokes about money |
| Dalt | hours and distances. No jokes: his wife went the long way |
| Jin | says little. The voice behind his hatch talks for the crew |
| Suri | a voice behind a hatch, nobody sees her. Wants to know whether it is sunny |
| Noro | the logbook |
| Old Dru | low, and breaks off to listen |
| Hesh | the clerk of a register that is a tree: names, steps, who does not speak to whom. No riddles |
| Rilla | works while she talks; they have measured her kitchen |
| Liang Qu | what happens to land without a line, and what a form can do about it |
| Brakka | numbers her complaints and gets louder. Once she does not (below) |
| Fen | a lesson: say that again, that way, so that they can hear it |
| Jossa | orders; counts who comes |
| Daro | confides, and swears you to silence |
| Una | next to nothing, and then a finding ("Two toes.") |
| Harl | the nosy one: asks what is in your bag, and does not wait for the answer |
| Hanzei | tells on himself, with an example ("I said, wind.") |
| Bo, Tam, Wick, Daro | shorten their words. Nobody else does, and a test watches it |

A person names at most one place of the map in a talk. A test watches that too. A place whose name somebody has just explained has no caption on the map (`note: ''`).

**Numbers.** Forty belongs to Noro's books. Eleven belongs to Jin's crew. Nine days belong to the barn. A hundred sails are Rukan's. Nine hundred are the printed copies.

**The season** is the end of winter in the hills and planting time on the steps: "The pass is under snow until the rice stands knee high." No line about what came of a page says on which weekday it happened, because the player may come back an hour later.

**Who has just lost something.** Whoever stands in this table does not close on a joke, neither at once nor on the next visit. `READ=pay` prints all of it.

| Page | Printed: who pays, and how they close | Left out | Mended |
|---|---|---|---|
| Harbour | the town: "So did a grey one. It did not land." | Yun's daughter: "it is somebody else's town" | the old people: "You cannot see the board from the well." |
| Flats | Ommi: "I do not know how many went in." | Dalt's customers: "They went by Tollgate." The visit after: "I gave the woman my gloves. It is seven days." | Ommi: "I stand next to them. Nobody asks." |
| Magpie | Jin: "I told them that I was dead. They wrote it down." | Sool: "I helped them carry." Suri stays inside. The woman with the squid goes on Friday, "and her three little ones with her" | Suri, and with her Jin (below) |
| Terns | Hesh: the peg "went through a name. It was Osa's." Rilla: rent on her own doorstep | Rilla: a man with a cart asked whose it was, "and he smiled while I told him" | three families who are not on the tree. Liang Qu: "I had nothing to give them. One has gone already." It is not mended, and two fields stay unplanted on the last pages |
| Tollgate | Fen: "Two of them will not sit near it." (the window) | Brakka: "I did not use to count." The visit after: "They had begun to eat the seed rice. They thanked us for being so quick." | the carters: "Nobody knocked." Fen: "Two of them still get under the desk." |
| Mirrormere | the Still One, and Sanna: "Last night it did not come." | the next one who asks: "I said, a lake." | number twelve; Dru: "I say sorry as well." |
| Fold | Jossa: "One warrant. It has Daro's name on it." Daro does not know | Daro: "There's a shelf." | Daro: "It isn't a name on a map." |
| Windharp | Somi: "The others took six tiles." | Somi: they come as far as the first step; she tells the harp about its day. Hanzei, to the player: "That is how mine began, too. With a kind reason." | Somi: "I let him pass." |

Brakka is funny everywhere but in two places: when the tunnel stays off the map ("That is the pass that took Oren. He was twenty-two."), and on the visit after it. The mule is not in either.

**The door that goes wrong.** Two readers found out by the second page that the clever answer is always right. So one is not. Suri has been behind the galley of the Magpie for two years; she had the second boiler, Jin the first. She offers the player an egg, she wants to go out and say good morning to the bones on the beach, and it is she who wishes that the hole in the hull were a door. Draw the second door, and she goes out. A man comes with a list in one hand and a copy of the player's page in the other, and she is taken up the river. Nobody makes it lighter.

| | |
|---|---|
| Flag | `taken`: not there = nothing has happened. More than 0 = the day on which the page was drawn, plus one, and it has not been told. **Less than 0 = it has been told**, and the number holds who has spoken of it since (1 the companion, 2 Noro, 4 Ruyen, 8 whoever stops at the arch of the Fold, 16 Jossa) and, times thirty-two, how many pages were done when it was told. Whoever asks from outside asks `< 0` |
| It begins | when the Magpie page is finished with "Draw it, with the way out" |
| It is told | (a) the next time the player talks to Jin or Sool on another day; or (b) instead of the next page, by whichever of its two voices the player asks: Jin has walked there; the page waits, and the next talk finishes it; or (c) if there is no next page, before Ruyen's confession |
| The answer | "I am sorry.", "I will take the page down.", or silence. Jin does not forgive: "You drew it, and I said 'all right'. I stood there, and I said it." To the second: "Which one? He has one, too." |
| Quiet | until the next page is done. "Not yet" is not followed by a remark, the companion does not feel like talking, Ruyen has had the page taken down and says why that changes nothing: "What is copied is copied. I have known that for a very long time. I told you the rule, and I left that out." (once). At Liang Qu's desk the government is frightened: "We stopped the lists. I signed it myself. Who is paying that man?" |
| Afterwards | when the next page is done, whoever walks along says one thing about it, unasked (`BESIDE`; without a companion, the first of the crew who is spoken to). Noro has written the boat down; she called over, would it stay sunny. Sool has asked at every stall who Vetta Orrel is, and one of them put his ladle down before he said no |
| The last table | "The army came up this river with my handwriting in their coats." There the player may say her name (`said_suri` 1), or does not, and then Wick asks "Like Suri?" (`said_suri` 2). Ruyen's answer is the same: he cannot name one of his. It changes no ending. Liang Qu says where the boats go: to the city of stairs. The same evening, on the quay, it is said once more, before everybody (below) |
| The Quiet Fold | whoever comes there afterwards comes with a pencil and a list of what it has done. The companion stops under the arch (`arch`); Jossa has heard of it and says so before the page ("She was one woman. Look round you, before you pick up that pencil."); each of the three answers has one line that weighs more (`AFTER`), in place of a lighter one; and Harl, on the box: a man stood next to it all day. For everybody else the Fold is as it was |
| If she is safe | printed or left out: once, late (at least one more page and six in all, or after the end), a small, broad woman sits beside the pot with her face in the sun, the hatch has been taken off its hinges, and Jin says that a man was there with a list and a copy of the player's page, and asked for a second door (`spared`; `t_jin` counts from 4 up and is 3 afterwards) |
| Never | twice. Tests play every page and both voices of each, all four companions, and the last table with and without the name |
| Old saves | page mended before, but not yet at the end: Jin introduces Suri on the next visit, and the day begins there. After the end: he introduces her, and nothing happens to her |

Nobody knows whose list it is or who pays. Jin says that somebody still pays for every name; the government says that it does not know. That stays open here and is a question for the city of stairs.

**How a page gets out.** Ruyen says it once, after the harbour: each page hangs on a board in its own place first, so that people can object, and anybody may copy it. That is an old rule of the House. The man at the second door had such a copy. So the last choice is about something: until then each page hangs in one place and is copied by hand; printed, it is everywhere and for good. What Ruyen leaves out when he gives the rule, he says when it is too late.

**Zhan and Pao meet** in Zhan's talk, once, when the player has met both (`t_pao2`), unless the later tale of the dock has begun (`t_dock_ask`). `t_zhan` is 2 afterwards; no new flag. Nobody relieves anybody. Each thought that the other had the letter.

At the end Liang Qu says what the answer will cost, and it stands. Ruyen has no answer. Printing costs too: "Five people did not go home, so that nobody could do this." Ruyen sends the player to the people on the quay.

**The evening on the quay** (`quay`). After the last table, the same evening; then the days after (`EPILOGUE`), then the book, in this order. Everybody whom the player has met stands there, Jin behind all of them if he has lost somebody. Yun Qiao asks what each of the three ends means for somebody who wants a thing crossed out, and Liang Qu tells her. Sanna has had a letter. If Suri was taken and the player said her name at the table, they say it here before everybody, and Jin says "Louder."; if they did not, he says it. Then Ruyen: "It has taken me fifty-two years to write that letter." It asks nothing, sets nothing and calls nothing, so it can be read through beforehand to plan the pictures. Afterwards nobody tells the player about this evening: they were there.

# 4. The years

One line of years. Every sentence has to fit it.

| Years ago | What |
|---|---|
| 100 | the five surveyors come up the river. In their first month they send one chart home, of the river. Then they see who else wants the map. The war begins the same year. In this order: Sesi moves the channel; Rukan lights a fire for a fleet that is not there; Guo Sen breaks his bridge, with three hundred soldiers an hour behind him. That gives them three days. On the third morning Tenpa lets eight finished pages go from the Windharp. None of the five goes home: somebody would have asked them to draw it again. Their ship does, without them |
| 52 | Ruyen is nineteen and copies the one chart that was in a drawer. The army comes up the river with it, and draws its own map, with its own names, and draws it anew every few years; some of the later ones are Hanzei's. It paints "Port Vigilance" on the board |
| 40 | Keeper Noro begins his books. In his third year they shoot the top off his lighthouse |
| 30 | the oldest claim in Liang Qu's file. The Still One goes away; it comes back shortly before today |
| 9 | the snowstorm, and three patrols in one barn |
| 2 | peace. The war has lasted ninety-eight years. Corporal Zhan's letter is written, and does not arrive. Sergeant Pao never gets one either |

There are two maps, and Ruyen says so at the start: the army's, full of names that nobody uses, and the atlas of the House, with eight white pages. The player draws in the second.

# 5. Seeds for the regions outside

Each is one plain line about the person who says it.

| Who says it | The line | Where it comes up |
|---|---|---|
| Pell, first talk | the river smelled of toast once, for two whole days; she put the butter out, and nobody ever came | Stair Country: the loaves of the First; opens the question about the smell |
| Sool, before the page is done | no water notes, "Payable in water"; she lives in a ship with a hole in it | Stair Country: the money of the Twelfth |
| A woman on the Tern Steps | "Where I come from is all stairs. I still look for the next step." She is one of those who are not on the tree | Stair Country: the city itself |
| Una, later | honey and thyme, and steam, for the boy with the cough: "That is how we do it in the Floe Towns." | Floe Coast: that she comes from there. The carrier with the box of medicine is gone; two readers took it for a story that breaks off |
| Liang Qu at the last table; Noro; Jin | Suri, whose real name is Vetta Orrel, was taken up the river in a flat boat with four men. The man who took her sends boats up every week, to the city of stairs. Ruyen has written there and gets no answer. `said_suri` says whether the player said her name | Stair Country. The first real reason to go there. Nothing has been written for it yet. What one can know her by: she speaks through hatches; she asks whether it is sunny; she offers an egg; she is small and broad. Three things must hold: she is not dead, she is not simply given back, and Jin has not forgiven anybody |
| Tavik, now and then | taught somebody the whole way home once, eight verses, in one evening | Floe Coast: there are nine. Out of the main way, because the first reader found it "clearly means something, but not here" |

# 6. What a reader found, and what it changed

For whoever writes the next region. One reader after the other. Each reads another walk, has seen nothing before, and is told nothing.

**First reader** (the thorough walk with Dao; the text after the first mending). Remembered: Jossa's medal and the answer to it, the adjectives, the road builder who cannot read, the letters in the flour tin, the pencil that is not on the list of weapons, the school in the tunnel, the lantern on the back door. Did not remember: place names, the Four Tables, the Windharp. What was wrong: names of places before anybody had said anything; captions that joke like the people; no line of years; Sanna quoting the creature before she had been there; six people with one voice, and two with the same long breath; the same confession three times, the best one last; forty and eleven everywhere; five keys that open nothing; and above all "eight times I find the clever third way, and within three lines everyone has agreed to it". All of it is mended, the keys by a case (section 7).

**Second reader** (the contrary walk with Hanzei) **and third reader** (the thorough walk with Dao), without knowing of each other. Both remembered: Jossa's medal and her mother's answer, the adjectives, the pencil and the sergeant who lowers his stick, sixty letters in a flour tin, the coats in the barn, "I noticed that I did not ask", number twelve, "I stand next to them. Nobody asks.", mules in the snow, Daro's cup, Dao as far as K, "He ran down the lane." These stayed.

| What they found | What it changed | For the next region |
|---|---|---|
| everyone I have just harmed makes a dry little joke and forgives me | nobody who pays closes on a joke; table "who has just lost something" | write the loser of each answer into the plan, before the first line |
| the third answer is right every time, so nobody has to read the other two | one goes wrong in front of the player | one in every region, and the one who pays has been liked before |
| "There is a third answer here, and you have not found it" told one of them five times that they were failing | the mark is gone. People say what they want ("If it was a door ..."), and that is the hint | hints are wishes |
| the start says everything twice | the opening scene tells the hundred years, Ruyen does not | one thing is told by one mouth |
| the harbour gives three titles before I know what I am there for | Yun: "You need a name for this town. You can have three." | first what it is to the player, then who is speaking |
| the captions repeat what somebody has just said | eight are empty, others are plain | a caption is for what nobody says |
| the case shuts just before the end, without a word | Ruyen says which keys are missing and roughly where | a shut door says what it is waiting for |
| river charts, two maps, the order in which things happened, what became of the five | section 4 | one table of years before the writing begins |
| the sergeant learns that Zhan lives, and then nothing | they meet | whoever hears of somebody is owed the meeting |
| the same turn eight times ("...All right.") | two are left | search for your own habits, not only for the people's |

**Fourth reader** (the careful walk with Dao) **and fifth reader** (the hurried walk with Tavik), without knowing of each other. Both walks lacked the last pages of the book, because the printer swallowed them; a part of what they say about the end is about that. Both call Suri the best thing in the story, both say that it was fair because they had been warned, and both name the same fault.

| What they found | What it changed | For the next region |
|---|---|---|
| the story gets over her before I do | quiet afterwards; companion, Noro, Sool; her name at the last table; where she is | plan the way back to it together with the blow |
| I did the same as Ruyen, on a smaller scale, and nobody notices | the two stories meet in one sentence and one answer | the confession of the old one and the deed of the player belong on the same table |
| how did the man get my page if nothing has been printed? | the board | how a thing gets into the world is part of the story, not of the machinery |
| "tell the people on the quay", and nobody is there | they are there | send nobody anywhere where nothing is |
| after Suri I looked for the trap on every page, and none came half as bad | the Tern Steps are not mended by a stamp any more | one more third answer may stay undone, without a scene |
| the one that prints everything meets no resistance at the end | Ruyen's sentence about the five | |
| goat and plums: a sillier game than the one it becomes | the plums are gone | the first ten minutes have the tone of the last ten |
| the same sentence twice, word for word | no walk hears a line twice | print the walk and sort it |
| three people at the barn, one voice | Una says nearly nothing, Harl asks | |

**Sixth reader** (the careful walk with Dao) **and seventh reader** (the contrary walk with Hanzei), without knowing of each other. Both would play on, one of them "for one reason: to find Suri in the city of stairs". Remembered: the hand with the bowl, one egg over every morning, "would it stay sunny", Zhan still saluting, "I only said his name", the medal, the adjectives, "I helped them carry", Oren carried down, "I said, wind.", Somi telling the harp about its day, "You know.", the line through Bo's name.

| What they found | What it changed | For the next region |
|---|---|---|
| Ruyen sends me to the quay, I never get there, and three people tell me that it was lovely | the evening is played, and nobody retells it | what is announced is shown; what was shown is not told |
| "I stand before a whole valley of deserters and draw a box at their front door, and nobody says her name" | the Fold knows | after the worst thing, look which later choice is the same one again |
| Brakka and Dalt lose, and vanish | one more visit each, and neither is witty | "When I hurt somebody, make me meet them again" |
| I wanted to take the page off the board | the answer is there, and it is too late | let the player try the obvious thing, and let it fail out loud |
| Ruyen gave no warning | he says so | the one who knows better is asked why he was silent |
| "unclimbable" is the same lie as IMPASSABLE, and it is mine | Hanzei says so | the player's own words come back in somebody's mouth |
| jokes in the wrong place: the ivy after Oren, the gull after Sool, lunch before the soldiers | gone | read what stands within three lines of a death |
| some calls are understood only by whoever wrote them ("The blue one is us") | said plainly | a call has no context: it must stand alone |
| Suri in the sun and Suri behind the hatch; the page on the board and the page in his hand; low water in paint, wrong tomorrow | the hatch comes off its hinges; it is a copy; it is chalk | follow every thing through all its lines, not only every person |
| "nobody" in every second line | from 37 down to 21 | search for the word you love |

# 7. The case under the map table (for the builder)

The five pins give five keys, and the keys opened nothing. Now they open a flat case that stands under Ruyen's map table on the Patient Heron. The words are finished; nothing has to be rewritten. They are one block in `src/data/story.ts`, from `CASE` to `theCase`.

**To hang it up**

1. A label at the case: `CASE.shut` ("Look under the map table") while `flags.case_open` is not set, `CASE.open` ("Look into the case") afterwards. It is there from the first minute, before anybody has a key.
2. It plays `theCase(ctx, save.keys)` as a talk of `'you'`, as `Game.pin()` does. Ruyen speaks in it as `@ruyen`; he stands beside it. It asks nothing, gives nothing, and calls no `act`.
3. When the talk ends and `flags.case_open` has just become 1: open the lid, sound, `ui.toast(...CASE.toast)`, save. When a talk turned a lock (`flags.case_<pin>` has just become 1), that lock may show it.
4. Notebook, tab "Pages", from `case_open` on: over each of the eight pages stands `COVERS[page].text`, and under it `COVERS[page].hand` ("Guo Sen"). Also over the pages that are still white. That is what the player keeps: their own pages sit in the covers of the five.
5. Set `CASE.hung` to `true`. It turns on one more line: Ruyen, when the player has a key and has not looked, says where to look.

**The prop.** A flat case, about 1.1 wide, 0.75 deep, 0.18 high, old oak, on the deck under the table with its long side to the player. Five locks in a row on that side, from left to right: river stone (grey, square, heavy), whalebone (white, with a scratched wave), black iron (scorched wood round it), plain brass (dead level, while the other four are a little crooked; small pencil marks beside those), driftwood (pale, a yellow thread tied round it). The lid is hinged at the back. At four keys it stands open by the width of a sheet of paper. Inside: eight covers of blue-grey card, a little wider than a page, lying on each other.

**Flags it sets:** `t_case` (seen), `case_guo case_sesi case_rukan case_qiu case_tenpa` (turned), `case_open`, `case_look` (which cover comes next). No other line, page or end reads them except the one in point 5, and a test watches that.

**What was played in node** (`tests/delta-story.test.mjs`, "The case"): all 32 combinations of keys, before the end and after each of the three ends; the missing keys added one after the other; old saves that already hold all five open it in one visit; each lock turns once; it opens at five and never before; after that all eight covers come round. After the end "Divide it" the player's own pages are in eight houses, and the line about laying one in says so.

**What the player hears**

| Keys | |
|---|---|
| none | what stands there; Ruyen, once: it was their ship; two locksmiths and a man with an axe; each of them took a key along |
| each new one | its lock, and in it the person: "Let go." / a wave / "Careful. Hot." / how far the others are out of level / it was never locked |
| the first | "It turned? Do that again. No. Do not do that again." |
| fewer than five | Ruyen says how many are still lying about and roughly where two of them are (`LOCKS[k].lack`; other two after every page, and nearer the mark when only one or two are missing). Also on every later look, but not on the first one without a key |
| four | the lid moves by a sheet of paper. Ruyen, not looking, asks which is missing, and says where he would look |
| five | eight empty covers, titles in five hands. "You do not keep the covers of a thing that you have lost." |
| later | one cover for each look |

**What else the game has to do for these words**

1. *Captions.* `chapters.ts` takes them from `FILM` in `story.ts` (`intro`, `guo`, `tenpa`, in order; as many as before).
2. *Who speaks and is not here.* In `Game.next`, a named speaker who is not the one being talked to and is not near is fetched with `summon([id])`, and goes back when the talk is over, as at a decision. Not when a thing is looked at (`talkId === 'you'`): there the companion speaks from off the picture. Needed for Jin away from his ship and for Pao on the dock.
3. *The decision.* A third answer that has not been found is not shown, not even as a question mark. Two answers fill the row.
4. *The dock tale* ("It Has Not Been Stolen Once") begins with two men who have not met. If `t_zhan` is 2, they have; its first lines then need a second version. Once it has begun, the meeting in `story.ts` stays away.
5. *The knock tale* says that there are eleven. As soon as `taken` is less than 0 there are ten.

# 8. The column: how every talk ends

`READ=last node tests/delta-story.test.mjs` prints this. Left, the last sentence of each talk; right, how many words its sentences have (the last nine). A plus marks an ending that is new. Read it down, one person at a time, and ask: could this column belong to somebody else?

```
ruyen
  If your two lines run close together they tell you nothing.     6 6 11
+ Seven pages to go.                                              7 14 5 4 7 12 3 5 4
+ Look under this table.                                          4 4
+ ...he left anything, it will be stone, and it will be stubborn. 7 6 9 7 2 13
+ I told you the rule, and I left that out.                       4 5 9 10
  I find I am sleeping badly.                                     6 6
+ I wrote it.                                                     5 13 3
+ There was one in a drawer, and I copied it.                     6 7 8 14 5 12 12 10
+ Nothing from up the river yet.                                  7 6
  Raise the glass, hold it steady, and mark the line.             9 10
  There is something I should have said on the first morning.     10 11
+ ...goat was on my feet, so I could not have got up in any case. 4 16
+ ...ll three marks, and ask the people here what they call them. 13
  ...use I wanted it finished by someone who would argue with me. 6 7 8 14 5 12 5 13
+ ... army came up this river with my handwriting in their coats. 6 7 8 14 5 12

dao
  Shall we go?                                                    15 2 9 4 6 3 17 3 3
  ...ne, and if I am still speaking to you, another one tomorrow. 7 4 8 11 6 1 14
  K is showing off.                                               7 4
  You build the whole thing hoping no one ever asks.              5 4 6 10
+ It does drain well.                                             7 4 8 11 6 3 4
+ It was me.                                                      7 3

tavik
  If you forget a verse you get wet.                              1 7 18 8
+ I have never had another.                                       8 5 7 5
  Then I go home and miss the noodles.                            10 7 3 8
  It means both "lost" and "kept".                                7 8 6
+ Most maps pretend that nobody was there.                        10 7

hanzei
+ So is the mould in the hold.                                    1 7 7 11 7
  So did I.                                                       7 3
  We only had to choose the adjectives.                           6 1 1 7 3 9 7
  Everyone else keeps being kind about it.                        12 9 1 1 7
+ ...ndred of us in the drawing rooms, and I sharpened my pencil. 7 15
+ I said, wind.                                                   12 9 9 8 3
+ With a kind reason.                                             1 6 4
  The sort with arrows on.                                        1 7 7 11 5

wick
  It goes further than any of them can jump.                      1 4 4 7 9
  She looks better in it.                                         4 2 5
  I packed.                                                       16 3 4 2 2
+ ...nk that's why nobody asks me to do the important things yet. 3 7 4 13
  ... for somewhere better, and see if I can tell the difference. 16 3 4 4 13

yun
+ Then people stayed.                                             10 6 4 6 11 7 1 8 3
+ As harbourmaster I do not lose.                                 6 9 6
+ It did not land.                                                5 7 5 4
+ She says that it is somebody else's town.                       11 5 8
+ ...e here running from somewhere, and this is as far as we got. 3 10 6 4 6 11 7 5 16
+ You cannot see the board from the well.                         13 8
+ That is the rule of your own House.                             10 9 8

pell
  Here.                                                           2 31 1 5 6 1
+ More?                                                           26 1
+ It was meant to be green.                                       2 31 1 6

zhan
  I have decided to consider it again in the autumn.              1 1 5 4 4 6 7 4 10
  Mind the third plank.                                           4
+ He noticed.                                                     6 2
  I have written back to say no, thank you.                       3 5 9
  It has not been stolen once.                                    1 1 5 4 4 6 7 2 6

bo
  Just write "Bo" really big across the middle.                   4 5 3 1 3 1 8
+ But there's twenty.                                             6 2 3 3
+ I know it's me!                                                 7 7 4
  Then who is it for?                                             4 5 5

ommi
+ And when I run, they run.                                       5 3 11 8 9 1 6 5 6
+ When its feet are wet, you run.                                 6 7
+ I do not know how many went in.                                 6 8
+ Nobody asks.                                                    3 16 5 2
+ He has written down my hat.                                     3 11 8 9 2 5 13 4 6
  My shoulders ache.                                              1 1 3

dalt
  That is what sorry is for.                                      5 12 6 4 12 6 3 6
  I cannot, but I will.                                           3 3 5
+ I only wanted to see what an hour is.                           7 6 9
+ I would have gone.                                              10 4
+ I need one.                                                     5 12 6 4 12 6 5 3
+ It is seven days.                                               8 7 5 4 6 4

noro
  Red is people.                                                  9 5 7 14 5 1 3 5 3
  Tell her anyway.                                                10 2 3
  I have put that down.                                           7 5 7 3 5

sool
  Talk to him.                                                    6 13 4 15 6 5 3 4 3
+ ...r", it says on them, and I live in a ship with a hole in it. 6 3 3 18
+ I have put a stall there.                                       15 6
+ Then I hung it up again, in case she comes at night.            5 12
+ One of them put his ladle down before he said no.               10 11
+ They have eaten, and they would like to give something.         6 13 4 15 6 1 3 4 10
+ I helped them carry.                                            5 15 4
+ In a ship that is lying down.                                   5 7

jin
  I would rather be a wreck than an address.                      7 7 3 3 16 7 4 6 9
+ ...She has asked me four times what it looks like from outside. 3 12
+ I said it twice.                                                7 4
+ There is one over every morning.                                7 6
+ I still sleep in my boots.                                      8 4 9 6
+ Then I went back in for the pot.                                3 3 16 7 4 6 7 10 8
+ It is mostly about the beach.                                   8 5 6
+ He crossed the ship off, and went.                              13 9 3 7
+ They wrote it down.                                             7 7 4

pao
+ It does not have my name on it.                                 3 3 8 5 19 4 10 7 8
+ He was always thin.                                             2 3 4
+ I am going down to inspect.                                     2 10 6

hesh
  ...ople who have ever taken land from us arrived holding paper. 7 5 9 12 3 6 9 2 13
+ Do not ask about the fifth step.                                3 4 7
  She asked me how to say them.                                   8 5 7
+ The third step is still angry with the fourth.                  9 12 3 6 9 7 4 1 9
  The rice has not noticed.                                       7 5
+ It was Osa's.                                                   8 5 3

rilla
+ No, by the roots.                                               3 8 5 9 4 4 4
+ The edge!                                                       5 4 9 5 2
  The holes where pegs used to be, that is me.                    3 8 5 9 5 10
  She would have been unbearable about it.                        6 7
+ He asked me whose it was, and he smiled while I told him.       6 5 13
+ The man says thank you, every time.                             8 2 7

liang
+ I have seen it done.                                            12 10 7 4 5 13 7 7 5
  Though I admit it is blue.                                      13 4 6
+ One has gone already.                                           6 6 4
  They keep pointing at a tree.                                   12 10 7 4 5 13 5 8 6
+ He thanked me, and went to fetch his cart.                      3 7 9
+ I have ticked it.                                               3 2 9 4
+ Who is paying that man?                                         4 7 5

brakka
+ ...w about it were not speaking to the people who had a pencil. 6 18 8 5 8 2 4 7 17
+ She is a mule.                                                  15 5 4
  It took hours.                                                  4 6 5 3
+ Nobody knocked.                                                 5 13 2
+ They thanked us for being so quick.                             7 9 6 16 7
+ I have not got past the teacher.                                18 8 5 8 2 4 7 4 7

fen
  I am not saying no because it is easy.                          13 1 5 8 12 2 2 11 9
  Sit anywhere that is not Tam.                                   3 6
+ Two of them will not sit near it.                               8 4 8
+ Two of them still get under the desk.                           7 8
+ They were a week painting that wall.                            13 1 5 8 12 2 4 8 7
  I am so pleased.                                                3 4

tam
+ There's a thing stuck in it with writing on.                    3 4 5 16 9
+ It's the best one.                                              3 4 4
  It's Guo's Mercy now, I decided.                                4 6 3 3 6

sanna
  I have been sitting here four days practising what to say.      5 6 15 14 12 6 11
  I have seen the light on the water.                             6 8
+ Last night it did not come.                                     4 3 6
  Would you be the one to tell them that you knew?                5 6 15 14 12 4 5 11
+ ... had practised for four days, and then I only said his name. 2 13
+ I said, a lake.                                                 9 12 4

dru
  ... I would like it to still be here for the next ones who are. 4 7 3 2 2 2 10 1 15
  And bring nothing.                                              2 7 3
  There is a man selling cups.                                    6
+ I say sorry as well.                                            12 5
  The stepping stones will hold you.                              3 2 2 2 10 10 8 2 6
  Lovely.                                                         6 2 1

spirit
  i could do that for a long while.                               6 2 8 7 4 5 8
  i am trying.                                                    6 3
  you may stay.                                                   2 3
  it is a very good sound.                                        3 6

jossa
  My mother has a medal.                                          18 4 4 16 14 4 2 8 5
  All right.                                                      4 3 2
  She says she always thought the medal looked cheap.             3 2 9
  And then ask which service.                                     7 18 4 4 16 14 4 9 5
+ We eat with the lamp out.                                       2 2 2 6 6
+ You are counting.                                               3 2 2 3
+ Daro was there before me.                                       8 4 5

daro
+ It depends who's been dreaming.                                 1 3 7 7 12 8 1 2 5
+ I didn't tell you that.                                         5 5
+ It isn't a name on a map.                                       8 7 4 7
+ Do not tell her about the paper.                                3 6 6 4 7
+ There's a shelf.                                                5 5 3
+ It isn't flour.                                                 7 7 12 8 1 11 10 3 3

una
  He was worried about his goat.                                  4 1 17 2 6
+ That is how we do it in the Floe Towns.                         13 5 10

harl
+ Is that all?                                                    4 6 7 2 4 3
+ Who sews your buttons?                                          3 5 4
+ He looked at the pile.                                          9 8 4 5
+ I bring flowers to both.                                        4 6 7 3 6 6 5
  The envelopes are a scandal.                                    8 1 7 5

somi
  I can never read the middle line.                               10 4 11 8 9 9 8 9 7
  All of it.                                                      4 3
+ I let him pass.                                                 7 9 3 4
+ The others took six tiles.                                      3 11 5
  Then I went up and told it about its day.                       17 3 10

dobb
  That is why I got the feathers.                                 8 4 20 5 4 8 2 4 7
+ All right, I heard somebody name it.                            9 3 7
  My mother would be so relieved.                                 1 6 6
  I am out of hats!                                               5
  Who is harmed?                                                  3 8 4 20 5 4 8 7 3
  Two gold pieces.                                                13 6 3
```
