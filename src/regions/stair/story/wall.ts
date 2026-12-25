import { asks, done, said, type SC } from './base';
import { ago, settle, way, type Scene, type Sheet, type Tell } from './sheet';
/** The Warm Wall: who sits behind it, who bought them, and the page of the Fourth on which everybody agrees.
 * (Order E1. Not in index.ts yet, like sheet.ts. The talks about the granaries take the place of `sela_page` and `imrae_page`.)
 *
 * What hangs on the number. Since the war the provinces do not believe the old maps, and send half of their winter grain, on trust, for eight roofs. The new page counts: forty sacks a roof.
 * Eight: 320 sacks for five roofs. What has no roof is baked before it sprouts, day and night, by those behind the wall.
 * Five: 200, less the half that was sent for the other three in two winters (120). That is 80, half of what came before (160), and barley. So the years behind the wall run twice as fast, or half as fast.
 * Behind the ovens people work off what they cost. They are paid by the tray. A player who drew the second door on the Magpie Shore finds Suri there; anybody else finds Harrit, who had the third boiler of the same ship.
 *
 * Suri asks; she is quick and curious, and nearly every line of hers ends in a question. Harrit takes everything on himself, and shortens his words. Teel says what a thing weighs and costs, never shortens a word, and never says how many there are behind the wall. */

/** What these scenes ask the world, beside the questions in base.ts. */
export const ASK = { noon: 'it is noon, and you sit on the bench at the Warm Wall', yard: 'it is night, and you stand in the yard behind the ovens', hats: 'you have walked past all five granaries with hats on', rings: 'you stand on one of the three round footings in the Polite Gap', after: 'it is noon on the day after the last page' } as const;
const at = (c: SC, q: keyof typeof ASK) => c.is(q as any);
/** Is it she who sits there? `taken` is set in the delta when the second door is drawn. `stair:sold`: you told Teel about the door yourself. */
export const hers = (c: SC) => !!c.f.taken;
/** Which question comes out of the wall, and what the bench says. */
export const CALLED = (c: SC) => hers(c) ? ['"Is it sunny?"', '"It\'s sunny,"'] : ['"Is she still lying on her side?"', '"She\'s still lying on her side,"'];
/** The same answer, as the player gives it. */
const mineToo = (c: SC) => hers(c) ? 'It is sunny.' : 'She is still lying on her side.';
const shore = (c: SC) => c.page('magpie');
/** Has the player been inside the ship, and heard of the soup? */
const met = (c: SC) => !!c.f.jin;
/** `burned`: five, and what became of the rest. Whoever has stood in the gap, or on the burnt floors under the water, can write it. */
const eight = (c: SC) => way(c, 'fourth') === 'eight', burned = (c: SC) => way(c, 'fourth') === 'burned', five = (c: SC) => way(c, 'fourth') === 'five' || burned(c), stood = (c: SC) => !!(c.f.st_rings || c.f.st_beams);
/** What is in the player's bag from the gardens of the Eleventh: sixty for "land", seventeen for "water", or both. It can be spent once: here, or on a tree (`asked.ts`). */
export const notes = (c: SC) => c.f.st_purse ? 0 : (c.f.st_sixty === 1 ? 60 : 0) + (c.f.st_pears === 1 ? 17 : 0);
/** Brenn has nine days left. Whoever has paid in more than that has sent him home, and nobody says it a second time. */
const brenn = (c: SC) => c.f.st_purse === 2 && c.f.st_notes !== 17;
const GRAIN = (...l: string[]): Sheet => ({ sheet: 'Breadwater, the Fourth', lines: l });

export const scenes: Scene[] = [
  // ── everybody says eight
  { id: 'sela_eight', who: 'sela', when: c => said(c, 'sela_first') && !way(c, 'fourth'), *say(c) {
    c.learn('s_gap'); yield '*~n She puts a sack into your arms. There is grass growing out of it, as long as a finger.'; yield "~n No roof over it. Two nights out in the wet, and off it goes. ~d Then I bake it the same day, or it's for the goat. ~s Hold it straight!";
    yield "~n For your map, love, that's eight granaries. ~q Eight, eh, Min?"; yield '*~n Min holds up eight fingers. Then he looks at the sack.'; yield "~n The ones with the hats, across the water. ~s And go round the Gap, not over it. Everybody does."; } },
  { id: 'imrae_eight', who: 'imrae', when: c => said(c, 'imrae_first') && !way(c, 'fourth'), *say() { yield '~n A new sheet hangs until the third morning, so that people may find mistakes in it, and then it is copied, and goes down the river.'; yield '~c In eleven years nobody has found one.'; } },
  /** Counting is walking. Nobody sends the player there, and nobody has to go. */
  { id: 'hats', who: 'you', label: 'Count the hats', when: c => at(c, 'hats') && !done(c), *say(c) { c.learn('s_aunts'); c.f.st_counted = 1; yield '*~n Five. You go back, and count them from the other end. Five.'; } },
  { id: 'rings', who: 'you', label: 'Look at the ground', when: c => at(c, 'rings') && !done(c), *say(c) { c.learn('s_gap'); c.f.st_rings = 1; yield '*~n Three rings of stone lie in the ground, side by side. They are burnt black.'; yield '*~n On the path people have stopped. They look at your feet, and then at the water.'; const i = yield ['What burned here?', '(Step off it.)']; yield i === 0 ? '*~n "The granaries," says a child. Somebody takes it by the hand, and they all walk on, rather quickly.' : '*~n They walk on.'; } },
  { id: 'eight', who: 'you', label: 'Take out the sheet', when: c => said(c, 'sela_eight') && said(c, 'noon') && !way(c, 'fourth'), *say(c) {
    c.learn('s_warm'); yield '*~n You take out the sheet. The whole bench opens its eyes, and leans over from both sides to read it with you.'; yield GRAIN('Granaries:  ____');
    yield '*~n "Eight," says the man with the hat. "Eight," says his wife. They look at each other. It does not seem to happen to them often.'; yield '*~n "Eight," says the whole bench, down to the far end, one after the other.';
    if (!c.f.st_order) { c.f.st_order = 1; yield '*~n At the far end sits Tan Ilo, with an order book on his knees. He has shouted so much at the gate that he has no voice left.'; yield "@stair.ilo ~s Forty sacks a roof. ~n That's what they send for the winter. Only they've sent half since the war, on trust, because nobody's counted the roofs.";
      yield "@stair.ilo ~s You count, I write it in here, I fetch it. ~n Eight, that's work until the spring. ~d Fewer than eight, and they'll want back what they've sent for the rest."; }
    if (c.f.st_counted || stood(c)) { yield* asks([['Why does everybody say eight?', ['*~n "There were eight," says his wife. He looks at her. "There are eight," she says.']], ...(stood(c) ? [['What burned over there?', ['*~n "It is going to be a fine afternoon," says the man with the hat. They all turn their faces up into it.']] as [string, string[]]] : [])], '(Take the pencil.)'); yield '*~n You hold the pencil over the line. The bench has stopped breathing.'; }
    const w = ['Eight.', 'Five.', ...(stood(c) ? ['Five. Three burned.'] : []), '(Put the pencil away.)'], k = w[yield w]; if (k[0] === '(') { yield '*~n "Take your time," they say, and shut their eyes again.'; return; } if (k[0] === 'F') { yield* count(c, false, k !== 'Five.'); return; }
    yield '*~W You write: "Granaries: eight."'; yield '*~j They clap. Somebody pins it up beside the hatch.'; yield "@stair.ilo ~j Three hundred and twenty. ~s Don't let anybody rub that out.";
    if (c.ally === 'dao') yield '@dao ~p Look at that. ~n On the roads nobody ever clapped.'; if (c.ally === 'hanzei') yield '@hanzei ~q Is that a custom, the clapping?'; if (c.ally === 'tavik') yield '@tavik ~n They are all so pleased. ~q Did we do something?'; if (c.ally === 'wick') yield "@wick ~j They like us! ~q What did we do?";
    settle(c, 'fourth', 'eight'); } },

  // ── noon
  { id: 'noon', who: 'you', label: 'Sit down with the others', when: c => at(c, 'noon') && !said(c, 'noon') && !said(c, 'yard'), *say(c) {
    const [ask, say] = CALLED(c); yield '*~n The Warm Wall is as long as a street, and so is the bench in front of it. Everybody sits there with their eyes shut. Somebody moves up for you.'; yield '*~n Behind you a hatch opens in the wall. It is as wide as a hand.'; yield `*~n ${ask} says a voice inside.`; yield `*~n ${say} says the whole bench. Nobody has opened an eye.`;
    if (hers(c)) yield '*~n "It\'s raining," says the man with the hat. "It\'s raining, and it\'s sunny," says his wife. They have talked about this before.';
    else yield '*~n "It\'s the moon," says the man with the hat. "It\'s a cow," says his wife. They have talked about this before.';
    yield '*~n A hand comes out of the hatch, with a bun in it.';
    if (hers(c)) {
      yield '*~D You know that hand.'; const i = yield ['Suri?', '(Take the bun.)']; if (i === 0) { yield '*~D The hand stops.'; yield '*~n "Who\'s Suri?" asks the man with the hat. Nobody knows.'; } else yield '*~D The hand does not let go of the bun. It feels for the corner of your atlas, and stays there.';
      yield '*~D "Not here," says the wall, quite low. "At the back. When the bell says two."'; yield '*~n The hatch shuts. You ask how long the wall has done that. "Always," says the man. "Since the new moon," says his wife. "Before that it coughed."'; return; }
    const i = yield [met(c) ? 'Yes. On the beach.' : 'Who?', '(Take the bun.)']; yield i === 0 ? met(c) ? '*~D The hand stops. "Which beach?" says the wall, quite low.' : '*~D "The ship," says the wall, quite low. "On the beach, down in the delta. Have you come from there?"' : '*~D The hand is large, and has a burn across the back. It finds the corner of your atlas. "Is that a map?" says the wall, quite low. "Is she on it?"';
    if (i === 0) yield met(c) ? '*~D You say which.' : '*~D You say that you have.'; yield '*~D "At the back," says the wall. "When the bell says two."'; yield '*~n The hatch shuts. You ask how long the wall has done that. "Always," says the man. "Since the winter," says his wife. "Before that it coughed."'; } },
  /** With eight on the page, a week later: whoever asked is asleep at noon. */
  { id: 'shut', who: 'you', label: 'Sit down with the others', when: c => at(c, 'noon') && said(c, 'noon') && eight(c) && ago(c, 'fourth') >= 7 && !said(c, 'asks') && !done(c), *say(c) {
    yield '*~n It is noon. The hatch does not open.'; yield hers(c) ? '*~n The bench waits. "It\'s sunny," says the man with the hat, after a while. Nobody has asked him.' : '*~n The bench waits. "On her side," says the man with the hat, after a while. Nobody has asked him.'; yield '*~D Behind the wall somebody coughs. "There you are," says his wife. "That\'s the old one back."'; } },

  // ── Teel
  { id: 'teel_first', who: 'teel', when: c => said(c, 'noon'), *say(c) {
    yield '*~n At the end of the bench stands a heavy man with a brass tube in his belt, and eats. He is the only one who did not answer.'; yield '~n Four parts wheat, one part barley. ~d On Monday it was two parts.';
    const i = yield ['You did not say it.', 'What is the tube for?']; yield i === 0 ? '~n No. I stand here every noon, and I have never said it. ~n They do not know who is asking. I do.' : '~n You push it into a sack, and then you know what is at the bottom. ~n People put the good flour on top.';
    yield '~n Teel. Office of Years, in the Sixth. ~n It still says "Flour" on the door. I bought the flour for this city for thirty years.';
    if (hers(c)) { yield '*~n He feels the corner of a page of your atlas, as one feels cloth.'; yield '~n That is good paper, and a very clear page. The beach, the ship, two doors. ~n My man did not have to ask anybody.';
      const j = yield ['Where is she?', '(Take the atlas away.)']; yield j === 0 ? '~n Behind you. It is warm in there, and nobody is beaten. You may ask her.' : '*~n He lets go at once.'; return; }
    yield '~n That was Harrit. Third boiler. Two hundred notes, at five a month. ~n That makes three years and four months at the ovens.'; const j = yield ['What has he done?', 'Who gets the two hundred?']; yield j === 0 ? '~n He ran away from the army, and that put him on a list. ~n I bought the list.' : '~n Nobody. They have been paid already. I paid them.'; } },
  /** What a list is, and that he never asked those whose bread it was. The last answer can be given later as well (`teel_again`). */
  { id: 'teel_list', who: 'teel', when: c => said(c, 'teel_first') && said(c, 'yard') && !done(c), *say(c) {
    if (hers(c)) { yield '~n Vetta Orrel. Second boiler. Two hundred and fifty notes.'; const i = yield ['She is called Suri.', 'Who gets the money?']; if (i === 0) { yield '~n That is not on the list.'; yield '*~n He takes out the list, and writes it next to the other name. He asks you how it is spelled.'; } else yield '~n Nobody. They have been paid already. I paid them.'; }
    yield '~n Whoever ran away from the army is on a list. Whoever buys the list may fetch them, and keep them until they have worked it off. ~n That is still the law.'; yield '~n Two winters ago a man had such a list for sale. Two others wanted it, for the salt pits. ~n I had the bread money in my bag, and I paid first.'; const j = yield ['You bought people.', 'With the bread money?']; yield j === 0 ? '~n Yes. I have looked for another word, and there is none.' : '~n Yes. I had no other.';
    yield '~n That winter there was no wheat in the bread at all. Nobody asked me why, and I did not say it.'; if (SOLD[c.ally]) yield SOLD[c.ally]; if (c.ally === 'hanzei') { const q = yield ['Who can end it?', 'Evidently it did not.']; yield q === 0 ? '@hanzei ~n The office that made it. ~D I went past there last winter. They sell umbrellas in it now.' : '@hanzei ~D No. ~n Nobody told it.'; } yield '~n Nine have worked it off, and gone home. ~n They were the cheap ones.';
    yield '*~n He takes another list out of his coat. It is a single sheet.'; yield '~n Fourteen names. The two from the salt pits have asked for it already. ~q If I let the ones behind the wall go, what do I buy these with?';
    const k = yield ['Ask the bench. It is their bread.', 'Let them go, and owe it yourself.']; if (k === 0) { yield* ask(c); return; } yield '~n I went to three people who lend money. They lend to the flour office. ~n They do not lend to me.'; } },
  { id: 'teel_again', who: 'teel', again: 'always', when: c => said(c, 'teel_list') && !c.f.st_ask && !done(c), *say(c) { yield '~n I still have the list. Fourteen names. ~q What do I buy them with?'; if ((yield ['Ask the bench. It is their bread.', 'I do not know.']) === 0) yield* ask(c); else yield '~n No.'; } },
  /** He asks them. It costs a winter of barley, one place on the bench, and the game with the wall. They pay for the fourteen, and not for those whose bread they eat. */
  { id: 'asks', who: 'you', label: 'Sit down with the others', when: c => at(c, 'noon') && !!c.f.st_ask && said(c, 'teel_page') && c.day > Number(c.f.st_ask) && !done(c), *say(c) {
    yield '*~n It is noon. Teel comes from his end of the bench, and stops in front of it. "Open your eyes, please," he says.'; yield '@teel ~n I am Teel. I bought your flour for thirty years. ~n Two winters ago there was no wheat in your bread. I had bought people with the money.'; yield '@teel ~n They are behind this wall, and they bake.';
    yield '*~n Nobody says anything. "That winter," says a woman with a basket. "My girl was ill that winter."'; yield five(c) ? '@teel ~n There are fourteen more. It would be all barley until the spring, and they would go home. ~n This time I am asking.' : '@teel ~n There are fourteen more. It would be half barley until the spring, and they would go home. ~n This time I am asking.';
    yield '*~n "Barley\'s all right," says the man with the hat. "You don\'t like barley," says his wife. "No," he says. "But it\'s all right."'; yield '*~n They put their hands up, one after the other. The woman puts her bun down on the bench, takes her basket, and goes.';
    yield '*~n "And the ones in there?" asks his wife. "They\'ve nearly finished, haven\'t they?" says the man with the hat.'; yield '*~D You look at Teel. He says that they have not. Then everybody looks at their bread.';
    if (eight(c)) yield '*~D The hatch stays shut. "They\'re asleep," says his wife. "Speak quietly, all of you."'; else { yield `*~n The hatch opens. ${CALLED(c)[0]}`; yield hers(c) ? '*~n They all turn round. "Yes, dear," says the man\'s wife, very kindly. "It\'s sunny. Are you warm enough?"' : '*~n They all turn round. "Who, dear?" says the man\'s wife, very kindly. "Is that your mother?"'; yield '*~D The hand stays where it is for a moment. Then it goes back in.'; }
    yield '@teel ~n That took as long as one bun. ~n I have carried it about with me for two years.'; } },
  /** Only if she is safe: the man with the list asks for the second door. The player knows whether there is one, and hears first what happens if they say it. */
  { id: 'teel_door', who: 'teel', now: true, when: c => !hers(c) && said(c, 'teel_first') && said(c, 'yard') && !!shore(c) && met(c) && !c.f.st_door && !done(c), *say(c) {
    yield '*~n He has a page of yours in his hand, the one of the Magpie Shore.'; yield shore(c) === 'publish' ? '~n A market, a galley, one door. ~n I sent a man. The stoker told him that he was dead, and my man wrote it down.' : '~n A wreck, it says here. ~n I sent a man, and there was soup in it.';
    yield '~n From that ship I have three boilers on the list. Jin is dead, it says. Harrit sits in there. And one is missing. Orrel, Vetta.'; yield '*~D Jin is not dead. He makes soup. And the second boiler, that was Suri. She never told you the rest of her name.'; yield '~n If there is a second door, then I know where she is. My man fetches her, and she sits in there until she has paid.'; yield '~n And Harrit goes home tonight. One for one, that is allowed. ~q Is there a second door?';
    let i = yield ['No.', 'Yes. Low down, on the sea side.', 'Why do you ask me?']; if (i === 2) { yield '~n Because you have been inside. ~n And because the two from the salt pits have the same list, copied. If I do not find her, they will look.'; i = yield ['There is no second door.', 'Low down, on the sea side.']; }
    c.f.st_door = (i as number) + 1; if (i === 0) { yield '*~n He folds your page along the old folds, and puts it back into his coat.'; yield '~n Then I shall believe that.'; return; }
    yield '*~n He writes it down. It is quite short.'; yield '~n Thank you.'; yield '*~n He tears a line off the bottom of the list, and gives it to you. "Harrit. Third boiler." It has been crossed out with a ruler.'; c.act('stair:sold'); } },
  { id: 'teel_out', who: 'teel', now: true, when: c => !!c.f.st_out && !done(c), *say() { yield '~n She was out until four.'; const i = yield ['Did you write it down?', 'She came back.']; yield i === 0 ? '~n I write it down on the third morning. ~n Four have gone so far, and they were all back before that.' : '~n Yes. ~n I was up, and I listened for the door.'; } },

  /** Money that one can really hold in the hand. She asks for nothing, and he does not ask, either. */
  { id: 'purse', who: 'teel', when: c => notes(c) > 0 && !!way(c, 'eleventh') && said(c, 'teel_first') && said(c, 'yard') && !(c.f.st_door === 2 && !said(c, 'sold')) && !done(c), *say(c) {
    const n = notes(c); yield '*~n He looks at your bag, as one looks at a sack.'; yield `~n ${n} notes. ~n At five a month that is ${n === 77 ? 'a year and three months' : n === 60 ? 'a year' : 'three months'}. ~q For whom?`; const i = yield [hers(c) ? 'For Suri.' : 'For Harrit.', 'They are not mine.']; if (i === 1) { yield '~n No. ~n That is what I said about the bread money.'; return; }
    c.f.st_purse = 2; c.f.st_notes = n; c.f.st_d_purse = c.day; yield '*~n He counts them with his thumb, and does not look. "It will be on the board tonight," he says.'; } },
  { id: 'shared', who: 'you', label: 'Go into the yard', when: c => at(c, 'yard') && c.f.st_purse === 2 && ago(c, 'purse') > 0 && !done(c), *say(c) {
    const h = hers(c), little = c.f.st_notes === 17; yield h ? '@suri ~q Was that you? ~n I have shared it out.' : "@harrit ~n That was you. ~d I've shared it out. I've been the first one often enough.";
    if (little) yield h ? '@suri ~q Do you know how much that is, for everybody? ~J Four days! ~n Brenn has slept through three of them.' : "@harrit ~n That's four days for everybody. ~w Brenn has slept through three of them.";
    else { yield h ? '@suri ~q More than two weeks for everybody, and do you know how much Brenn had left? ~J Nine days!' : "@harrit ~n More than two weeks for everybody. ~w And Brenn only had nine days left, the old one, who coughs."; yield h ? '@suri ~n He has gone home. ~j He ate everything that he said he would, and then he was sick.' : "@harrit ~n He's gone home. He shook hands with each of us. ~D And then he started again from the front."; } } },

  // ── the yard, at night
  { id: 'yard', who: 'you', label: 'Go into the yard', when: c => at(c, 'yard') && said(c, 'noon') && !done(c), *say(c) { yield '*~n Behind the ovens is a yard with ash buckets in it. The door stands wide open, and nobody is guarding it.'; if (hers(c)) yield* suri(c); else yield* harrit(c); } },
  /** Whoever goes leaves their years to the others. That holds a door better than a lock. */
  { id: 'out', who: 'you', label: 'Take her with you', when: c => at(c, 'yard') && said(c, 'yard') && hers(c) && !c.f.st_out && !(c.f.st_door && !said(c, 'sold')) && !done(c), *say(c) {
    yield '@suri ~q Now? ~q How far is it to the front?'; yield '*~n Forty steps, you say. She walks them close to the wall, with one hand on it. Nobody calls after her.'; yield '*~n The bench is empty, and wet. She sits down right in the middle, and leans back.'; yield '@suri ~j So it is warm on this side, too! ~q Is it sunny?';
    const i = yield ['It is night.', 'It is sunny.']; yield i === 0 ? '@suri ~n I know. ~j I only wanted to ask it from out here.' : '*~D She nods, and shuts her eyes, as they do it here by day.'; yield '@suri ~n If I stay out here, the others have to bake what I owe. ~q Do you want to know what that is?'; yield eight(c) && ago(c, 'fourth') >= 7 ? '@suri ~n One month and three days longer. Each of them.' : '@suri ~n Two months and a week longer. Each of them.';
    yield '@suri ~n Brenn has nine days left, he is the one who coughs. ~q Do you know what he is going to eat? ~n Everybody knows. He tells us every night.'; const j = yield ['There is a boat, down at the First.', 'Then go back in.', 'Stay a bit longer.']; c.f.st_out = j === 0 ? 2 : 1;
    if (j === 0) { yield '*~n You go down together, all the stairs. There is a boat, and nobody in it, and the gate stands open.'; yield '*~n She puts one foot in. The boat leans over to her side. She stands like that, with one foot on the stone.'; yield '@suri ~q And who tells Brenn?'; yield '*~n It is a long way back up. She goes in front.'; }
    if (j === 1) yield '@suri ~n Yes. ~q Can I sit for a bit first?'; if (j === 2) yield '*~n It gets cold. After a while she gets up, and goes in by herself.'; } },
  { id: 'again', who: 'you', label: 'Go into the yard', again: 'always', when: c => at(c, 'yard') && !!c.f.st_out && hers(c) && !done(c), *say(c) { yield said(c, 'again') ? '*~n She sees you, and shakes her head. She has a tray in her hands.' : '@suri ~n Do not ask me every night. ~D One night I will say yes.'; } },
  /** What the kind number will do behind the wall, while the page can still be taken down. */
  { id: 'nights', who: 'you', label: 'Go into the yard', when: c => at(c, 'yard') && said(c, 'yard') && eight(c) && ago(c, 'fourth') > 0 && ago(c, 'fourth') < 3 && !said(c, 'nights') && !(c.f.st_door === 2 && !said(c, 'sold')), *say(c) { yield* nights(c); } },
  /** Harrit, once Teel has asked. */
  { id: 'harrit_no', who: 'you', label: 'Go into the yard', when: c => at(c, 'yard') && c.f.st_door === 1 && !hers(c) && !done(c), *say() {
    yield '*~n He makes room for you on the step.'; const i = yield ['He would let you go, if I told him about Suri.', '(Do not tell him.)']; if (i === 1) { yield '@harrit ~w Ten. And Jin. ~n I say it to myself when I put the wood in. ~n Suri\'s the one I can hear best.'; return; }
    yield '@harrit ~q And?'; yield '*~D You told him that there is no second door, you say.'; yield '*~n He nods, for quite a while.'; yield "@harrit ~n That was right. ~D Don't tell me a second time. I'm not sure I'd say so."; } },
  { id: 'harrit_news', who: 'you', label: 'Go into the yard', when: c => at(c, 'yard') && !!c.f.st_knock && met(c) && !hers(c) && !done(c), *say(c) { yield '*~n He gets up when he sees you. He has to bend his head for that.'; yield '@harrit ~q You knocked?'; yield* news(c); } },
  { id: 'harrit_home', who: 'you', label: 'Go into the yard', when: c => at(c, 'yard') && c.f.st_door === 2 && !said(c, 'harrit_home') && !done(c), *say() { yield '*~n The step is empty. His apron hangs on the door, folded.'; yield '*~D Inside, next to the salt, hangs a board with names. The last line is new. "Orrel, Vetta. Second boiler."'; } },
  { id: 'sold', who: 'you', label: 'Go into the yard', when: c => at(c, 'yard') && said(c, 'harrit_home') && c.day > Number(c.f.taken) && !done(c), *say() {
    yield '*~n On the step sits a small, broad woman. You have only ever seen her hand.'; yield '@suri ~q "Low down, on the sea side"? ~n He read that out, on the beach. ~q Who knows that? ~n Jin. And you.'; const i = yield ['I told him.', '(Say nothing.)']; if (i === 1) { yield '*~D She waits. Then she pulls her feet in, so that you can get past.'; return; }
    yield '@suri ~q What for?'; yield '*~D You say his name.'; yield '@suri ~q Harrit? ~W He is alive? ~n He was so far down that he never knew if it was sunny. ~q Has he gone home?'; yield '*~D You say that he has. She nods, for a long time.'; } },

  // ── the page, once one has seen the other side of it
  { id: 'down', who: 'you', label: 'Take the page down', when: c => eight(c) && (said(c, 'nights') || said(c, 'yard')) && ago(c, 'fourth') < 3, *say(c) {
    yield '*~n It is early, and the bench is still wet. Beside your page hangs one out of an order book. "320 sacks. As soon as it is copied."'; const i = yield ['(Take the page down.)', '(Leave it.)']; if (i === 1) { yield '*~n You leave it where it is.'; return; } yield '*~n The pins come out quite easily. You turn the sheet over, and begin again.'; const w = stood(c) ? (yield ['Five.', 'Five. Three burned.']) === 1 : false; yield* count(c, true, w); } },
  { id: 'copied', who: 'you', label: 'The third morning', when: c => eight(c) && ago(c, 'fourth') >= 3 && ago(c, 'fourth') < 7, *say() {
    yield '*~n A young man sits on the bench, and copies your page. He is at the seventh copy. From where he sits one can see all five hats.'; yield '*~n "Is it right?" he asks, without looking up.'; const i = yield ['No.', 'Yes.'];
    yield i === 0 ? '*~n He holds the pen still, and looks along the bench. "Eight," says the bench. He dips the pen in again.' : '*~n "Good," he says, and takes a new sheet.'; yield '*~n Tan Ilo takes the first copy while it is still wet, and runs. He opens his mouth at everybody he meets, and points at it.'; } },
  // ── a week later
  { id: 'ilo_eighth', who: 'ilo', now: true, when: c => eight(c) && ago(c, 'fourth') >= 7 && !done(c), *say(c) {
    yield '*~n It is raining. Sacks lie on the quay of the Fourth as far as the bridge, under an oilcloth that is too short.'; yield "~s Three hundred and twenty. I've brought them all. ~q And where's the sixth roof? And the seventh? ~d They point into the air. They're very friendly about it.";
    yield "~q D'you know what wet grain does? ~n It comes up. It's green down there. ~s They can't bake it as fast as it grows."; yield "~q Did you count them? ~d I'm only asking because they're going to ask me."; const i = yield c.f.st_counted ? ['Yes. There are five.', 'You could see them from your boat.'] : ['No. I did not count.', 'You could see them from your boat.'];
    yield i === 1 ? "~D I could. ~n Every day. ~s Hold that end." : c.f.st_counted ? '~O And you wrote eight? ~D And I fetched them.' : "~n Nor did I. ~d And I've got eyes."; } },
  { id: 'behind8', who: 'you', label: 'Go into the yard', when: c => at(c, 'yard') && said(c, 'yard') && eight(c) && ago(c, 'fourth') >= 7 && !(c.f.st_door === 2 && !said(c, 'sold')) && !done(c), *say(c) {
    const h = hers(c); yield h ? '*~n She comes out with two buckets of ash. She only knows you when you say something.' : '*~n He comes out with two buckets of ash. He only knows you when you say something.';
    yield h ? '@suri ~q Is it day?' : '@harrit ~q Is it day?'; yield '*~n It is night, you say.'; yield h ? '@suri ~n Then I have two more trays. ~q Do they still say it, at noon, when I am asleep?' : "@harrit ~n Then I've got two more trays. ~q Do they still say it, at noon, when I'm asleep?"; const i = yield ['One of them does.', 'They miss you.'];
    yield i === 0 ? h ? '@suri ~q Without being asked? ~q Which one?' : "@harrit ~w Good. ~n Then I needn't be there for it." : h ? '@suri ~q Me? ~n They do not know me.' : "@harrit ~d They don't know me."; if (h && c.f.st_out && !brenn(c)) yield '@suri ~j Brenn has gone home! ~n He ate everything that he said he would, and then he was sick.'; } },
  { id: 'behind5', who: 'you', label: 'Go into the yard', when: c => at(c, 'yard') && said(c, 'yard') && five(c) && ago(c, 'fourth') >= 7 && !(c.f.st_door === 2 && !said(c, 'sold')) && !done(c), *say(c) {
    const h = hers(c); yield h ? '*~n She sits on the step. Only two of the ovens are lit.' : '*~n He sits on the step. Only two of the ovens are lit.'; yield h ? '@suri ~n There is hardly any flour, so there are hardly any trays. ~n It takes us twice as long now. ~q Do you want to know how long that is? ~n Eight years.' : "@harrit ~n There's hardly any flour, so there are hardly any trays. ~d It takes us twice as long now. That's more than six years.";
    const i = yield ['I wrote five.', 'Can I do anything?']; yield i === 0 ? h ? '@suri ~n I know. It is five. ~q Did you count them yourself?' : "@harrit ~n Well, it's five. ~d I'm not saying you should've written anything else." : h ? '@suri ~n No. ~q Can you stay for a bit?' : "@harrit ~n No. ~w But you've asked."; if (h && c.f.st_out && !brenn(c)) yield '@suri ~q Brenn had nine days left, do you remember? ~n Now he has more than that.'; } },
  /** After Teel has asked, everybody is kind. */
  { id: 'kind', who: 'you', label: 'Go into the yard', when: c => at(c, 'yard') && said(c, 'asks') && !(c.f.st_door === 2 && !said(c, 'sold')) && !done(c), *say(c) {
    if (hers(c)) { yield '*~n She has a shawl round her that you do not know.'; yield '@suri ~n They say "dear" now. They push things through the hatch. ~q Who told them?'; const i = yield ['Teel did. I said that he should ask.', '(Do not tell her.)']; yield i === 0 ? '@suri ~q And the fourteen? They go home? ~j Straight home? ~n That is good. ~q How old are they?' : '*~D She does not ask a second time.'; yield eight(c) ? '@suri ~n I was awake today, at noon. ~q Do you know what I asked? ~D Nothing.' : '@suri ~q Do you know what I asked today, at noon? ~D Nothing.'; }
    else { yield '*~n He has a shawl round him that is much too small.'; yield '@harrit ~n They ask me how I am, now. ~d Through the hatch. ~q What\'s one supposed to say to that?'; const i = yield ['Fourteen people go home for it.', 'You say, "Fine, thank you."']; yield i === 0 ? "@harrit ~w Fourteen? ~n Then it's all right." : "@harrit ~n I said that. ~d Then they pushed a shawl through."; yield "@harrit ~D I'd only wanted somebody to say that she's still lying there."; } } },
  { id: 'teel_page', who: 'teel', now: true, when: c => !!way(c, 'fourth') && ago(c, 'fourth') >= 7 && said(c, 'teel_first') && !done(c), *say(c) {
    if (five(c)) { yield '~n One part wheat, four parts barley. That is the bread for five.'; yield '~n I have counted them every morning for eleven years. ~n I always wrote eight.'; } else { yield '~n Two parts wheat, one part barley, and one part that had begun to sprout.'; yield '~n They bake it day and night, and will have finished in half the time. ~n It is a good sum, and I do not like it.'; }
    if (c.f.st_ask) yield '~n Now they know what bread is. Tomorrow at noon I am going to ask them.'; } },
  /** She works on one side of the wall, and they on the other. */
  { id: 'sela_back', who: 'sela', when: c => said(c, 'yard') && !done(c), *say() {
    yield '*~n You ask her who bakes at the back.'; yield "~s Min, the jar. ~n The back's Teel's, I do the front. ~q Is your tea hot?"; const i = yield ['There is only one wall between you.', '(Drink your tea.)']; if (i === 0) yield "~n There's a flap in it, for the trays. I push them in empty, and they come back full."; yield "~n I say thank you. ~d I say it quite loudly. ~s Min, don't listen."; } },

  /** It says in print what nobody says aloud, and everybody has read it. */
  { id: 'lamps', who: 'sela', now: true, when: c => burned(c) && ago(c, 'fourth') >= 7 && !done(c), *say() { yield "~n They blow their lamps out now, before they come in. ~d All of them. They think I don't see it."; const i = yield ['Shall I take it down?', 'They mean it kindly.']; yield i === 0 ? "~n It's copied, love. ~s Eat." : '~n I know they do. ~s Eat.'; } },

  // ── the day after the last page
  /** Dry: what the word costs those who had nothing to do with it. He bought on trust, and they wanted to pay with paper. */
  { id: 'ilo_end', who: 'ilo', now: true, when: c => done(c) === 'publish' && at(c, 'after') && !!way(c, 'fourth'), *say() {
    yield '*~n Tan Ilo has moored his barge in the middle of the basin. The sacks are still on it. On the quay they stand three deep, and hold up their notes.'; yield "~n I haven't paid for them. ~D And nobody can pay me."; const i = yield ['Give it to them.', 'What will you do?'];
    yield i === 0 ? "~n And in the winter? ~D Who's going to bring me any more, when they hear that I gave it away?" : "~n Wait until it's dark. ~D Then I'll take it up to Sela, and she's not to tell anybody who it's from."; } },
  { id: 'min_end', who: 'you', label: 'Go up to the bakehouse', when: c => done(c) === 'publish' && at(c, 'after') && said(c, 'sela_first'), *say(c) {
    yield '*~n The door is shut. Min sits in front of it. Whoever comes looks at him, and he holds up his hands. Not one finger is up.'; if (said(c, 'asks')) yield '*~D The woman with the basket is there for the second time today.'; } },
  { id: 'wall_end', who: 'you', label: 'Go to the Warm Wall', when: c => !!done(c) && said(c, 'noon') && at(c, 'after'), *say(c) { yield* end(c, done(c) as string); } },
  { id: 'teel_end', who: 'teel', now: true, when: c => !!done(c) && said(c, 'wall_end') && said(c, 'teel_list'), *say(c) {
    const d = done(c), free = said(c, 'asks');
    if (d === 'publish') { yield '~n The man with the lists was first in the queue. He has brought me my notes back, and wants his names.'; const i = yield ['Do not give them to him.', 'What did you tell him?']; yield i === 0 ? '~n No. I have told him that they are lost.' : '~n That they are lost.'; yield '~n Two years ago I could not say that. I had to get the bread money back. ~n Now it is worth nothing, and so is what I owe.'; yield free ? '~n The fourteen are at home. He says that he has never been paid for them. ~n He is right.' : '~n He still has the fourteen. I have nothing to buy them with.'; if (free) yield '~n He is coming back tomorrow, and he will not come alone.'; }
    if (d === 'seal') { yield '~n Five parts wheat. They are putting eggs in it, up there. ~n Our notes have never been so good.'; yield free ? '~n The man with the lists has come back. He has two new ones. ~n I shall have to ask them again.' : '~n I bought the fourteen this morning. They will be here by the new moon.'; if (!free) { const i = yield ['You could have asked the bench.', 'And if there is one more list?']; yield i === 0 ? '~n Yes. ~n They were all up there, dancing.' : '~n Then I buy that one, too. ~n I have the money now.'; } }
    if (d === 'amend') { yield '~n A tenth less, all of it.'; yield free ? '~n The fourteen are at home. The bench is still eating barley, and nobody has complained to me. ~n I had expected it.' : '~n It was enough for fourteen. Now it is enough for thirteen.'; } yield* until(c); } },
];

/** Every such list has the same last line, and nobody has ever read it. It gives whoever plays on a reason to finish the atlas. */
const LAST: Record<string, string> = { dao: '@dao ~W "Until." ~n I can read that one.', tavik: '@tavik ~D Do not lose that atlas.', hanzei: '@hanzei ~D I lettered that line. Four hundred times. ~n It was only there so that the sheet was full.', wick: "@wick ~p Then let's GO!" };
function* until(c: SC): Tell {
  yield '*~n He turns the list over. On the back there is one more line, very small. "Valid until the new map is out."'; if (LAST[c.ally] && (c.ally !== 'dao' || c.f.dao_letters)) yield LAST[c.ally]; yield '@teel ~q Is there a new map?'; const i = yield ['I am drawing it.', 'Not yet.'];
  yield i === 0 ? '*~n He takes the atlas out of your hands, and weighs it. "Half," he says. "And the rest?"' : '*~n He takes the atlas out of your hands, and weighs it. "No," he says. "But it has begun to be heavy."'; }
/** What whoever walks with you says to it. */
const SOLD: Record<string, string> = {
  dao: '@dao ~r And THEY have to pay it back? ~s They never even saw the money!', tavik: '@tavik ~q And why did nobody steal the list?', hanzei: '@hanzei ~n That law ended with the war. ~q Did it not? ~F ...I ought to know that.', wick: '@wick ~q Am I on one?',
};
function* ask(c: SC): Tell {
  yield '*~n He looks along the bench. They all have their eyes shut.'; yield '~n They would want to know who is asking them, every noon. And what I did with their money.'; const i = yield ['Yes. They would.', 'Then do not ask them.']; if (i === 1) { yield '~n No. ~n I have not, for two years.'; return; }
  c.f.st_ask = c.day; yield '~n When the new bread comes. ~n Then they will know what I am talking about.'; }

const SORRY = "@stair.sela ~n I know, love. ~D So's everybody. That's why they say eight.";
/** You write five, and it hangs there when they come. This is the one day on which Min speaks. `burn`: you write what became of the other three as well, and Sela reads it before you can tell her. */
function* count(c: SC, down: boolean, burn: boolean): Tell {
  const [asked, say] = CALLED(c); yield GRAIN('Granaries:  ____'); if (!down) yield '*~n You put your hand round it while you write, like somebody at school.'; yield burn ? '*~W You write: "Granaries: five. Three burned."' : '*~W You write: "Granaries: five."'; settle(c, 'fourth', burn ? 'burned' : 'five');
  yield down ? '*~n They come one by one, and sit down, and look for the page. Nobody claps.' : '*~n You pin it up yourself. Nobody claps.'; yield burn ? '*~n "Five," the man with the hat reads out. "Three..." His wife puts a hand on his knee.' : '*~n "Five," says the man with the hat. "Can you just write that?" "Then count them," says his wife. It takes him a long time to get to five.';
  yield "@stair.ilo ~D Then it's eighty sacks. ~n It was twice that, last winter. ~d And it'll be barley.";
  if (burn) {
    yield '*~n Sela has come out, with dough on her hands. You have never seen her on this side of the wall. She reads it.'; yield '@stair.sela ~n "Three burned." ~D Well. There it is. ~s Min, go in.'; yield '*~n Min does not go in.';
    const i = yield ['I wanted to tell you first.', 'It is true.', 'I am sorry.']; yield i === 0 ? '@stair.sela ~n You came past my door, love.' : i === 1 ? "@stair.sela ~n Yes. ~D I've been looking for a good morning to say it." : SORRY; yield '*~D She goes back in. There is flour on the page now.'; }
  else {
    yield '*~n And then they all look at the place that people walk round. Sela has come out. You have never seen her on this side of the wall.'; yield '@stair.sela ~q Who wrote that?';
    const i = yield ['I did.', '(Say nothing.)']; if (i === 1) yield '*~n Nobody says who. They only move a little, so that you sit there by yourself.'; yield '@stair.sela ~n There were three more. Over there. ~s Min, go in.'; yield '*~n Min does not go in.'; yield '@stair.sela ~n They burned. ~D There was a lamp in there.';
    const k = yield ['Whose lamp?', 'I am sorry.', '(Wait.)']; yield k === 0 ? "@stair.sela ~d From the bakehouse. ~n They're all from the bakehouse, the small ones." : k === 1 ? SORRY : '*~D The bench waits, too.'; yield '*~D She goes back in.'; }
  yield `*~n Then the hatch opens. ${asked}`; yield '*~n Nobody says anything. They are all still looking over there.'; yield `*~D ${say} says Min. It is the first thing that you have heard him say.`;
}

function* suri(c: SC): Tell {
  yield '*~n On the step sits a small, broad woman. You have only ever seen her hand.'; yield '@suri ~J You! ~q Is that the map? Does it want an egg? ~d No, there are no eggs here. ~q Did you come up on the rope?';
  const i = yield ['I am sorry.', 'Has anybody hurt you?']; yield i === 0 ? '@suri ~q What for? ~j I asked you to draw it! I was at the bones in a minute. ~q Did you know that they are warm, in the afternoon?' : '@suri ~n No. ~q Why, do I look like it? ~n He read out "Vetta Orrel", and I said yes. ~q Has anybody called you by your whole name, after so long?';
  yield '@suri ~q And Jin? Does he say it, to the bones? ~q Does he say that it is from me?'; const j = yield ['He says it twice now.', 'I do not know.']; if (j === 0) { yield '@suri ~q Twice?'; yield '*~D For once she does not ask anything else.'; } else yield '@suri ~n He says it. ~n He only forgets to say who it is from.';
  yield '@suri ~n The first noon I only wanted to know. ~j And somebody said yes! ~n Then I asked when it was raining, and they said it all the same. ~q Why do they do that?'; yield '@suri ~n Do not tell them who it is. ~q If they know, they will be kind, and what do I ask them then?';
  yield* asks([['Why is the door open?', ['@suri ~n Because of the heat. It is never locked. There are twenty-three of us.', '@suri ~n If one goes, the others get their years. It is written up in there, next to the salt. ~q Would you go?']],
    ['What does he want from you?', ['@suri ~n Two hundred and fifty notes, at five a month. ~j I had it worked out before he did! ~q Four years and two months, how much bread is that?']]], 'I will come back.');
  if (eight(c)) { if (ago(c, 'fourth') >= 3) yield '@suri ~n It says eight outside, and there is room for five. ~n So now we bake at night, too, before it sprouts. ~q What time is it?'; else yield* nights(c); }
  else if (five(c)) yield '@suri ~n It says five outside. ~q Did you see their faces? ~n I could only hear it. It was so quiet that I could hear one of them count.'; else yield '@suri ~q At noon? ~j Then I can ask you!';
}
function* harrit(c: SC): Tell { yield '*~n On the step sits a tall man, with his knees up to his ears.'; yield "@harrit ~n I was on that ship. I had the third boiler. ~q Is she really still there?"; yield* asked(c); }
function* asked(c: SC): Tell {
  yield "@harrit ~D I ran. I was the first one out. I thought they were all behind me, and I didn't look round until the reeds, and then there was nobody.";
  if (!met(c)) { yield '*~n You saw a wreck, you say. You did not go in.'; yield '@harrit ~n No. ~D Why would you.'; yield "@harrit ~n If you're ever down there again, knock. Low down, on the sea side. ~q And then tell me what it sounds like?"; c.f.st_knock = 1; return; }
  yield* news(c); }
function* news(c: SC): Tell {
  const i = yield ['Ten came back.', 'Everybody ran.']; if (i === 1) { yield "@harrit ~n Yes. ~D But somebody's got to be first."; yield '*~D You tell him that ten came back.'; } yield '@harrit ~q Back? ~O Into the ship?'; yield '*~n Somebody had made soup, you say.'; yield '@harrit ~W Jin.';
  yield '*~D He pulls his cap down over his face, and stays behind it for a while.'; yield "@harrit ~q Suri, too? She had the second boiler. ~n She always called down the pipe and asked me if it was sunny. ~D I never knew. I was further down than she was.";
  const out = Number(c.f.t_jin) === 3, j = yield [out ? 'She sits in the sun, and peels eggs.' : 'She sits behind a hatch, and asks.', 'Suri, too.']; yield j === 1 ? '@harrit ~w Good. ~n Good.' : out ? '@harrit ~j In the sun! ~w Then she knows.' : "@harrit ~w Then she's still asking. ~n Then it's all right.";
  yield* asks([['How did he find you?', ['@harrit ~n In an eating house, up the coast. I said the soup was better on the ship. ~D At the next table somebody was writing.']], ['Why is the door open?', ["@harrit ~n Because of the heat. It's never locked. If one of us goes, the others get their years. ~D I've been the first one out of a door before."]],
    ['Do they know whom they answer, out there?', ["@harrit ~n No. I only wanted somebody to say it. ~n If she's still lying on her side, then nobody's sold her for scrap."]]], 'I will come back.');
  if (eight(c)) { if (ago(c, 'fourth') >= 3) yield "@harrit ~n It says eight outside, and there's room for five. ~d So now we bake at night, too, before it sprouts."; else yield* nights(c); }
  else if (five(c)) yield "@harrit ~n It says five outside. ~d It was so quiet out there. I thought they'd all gone home."; else yield "@harrit ~n Yes. ~D I'm not going anywhere.";
}
/** Eight on the page is eight behind the wall, from the day on which it is copied. She told you once what to draw, and will not do it again. */
function* nights(c: SC): Tell {
  c.f.t_st_nights = 1;
  if (hers(c)) {
    yield '@suri ~n It says eight outside. ~q Do you know what that is for me? ~n Done in half the time. ~D And no sleep until then.'; yield '*~n She holds a tray under your nose. Every corn in it has a little white tail.'; yield '@suri ~n That was out in the rain for one night. ~n It has to be in the oven by the morning, or it is grass. ~q We are paid by the tray, you see?';
    yield '@suri ~n And there is only room for five. ~q So where does the rest of it sleep?'; yield '@suri ~n If it still says eight on the third morning.'; const i = yield ['Shall I take it down?', 'When would you sleep?']; yield i === 0 ? '@suri ~q Are you asking me? ~n I told you once what you should draw. ~D I am not going to do it again.' : '@suri ~q At noon? ~D But that is when I ask.'; return; }
  yield "@harrit ~n It says eight outside. ~n That's half the time, for me. ~D And no sleep until then."; yield '*~n He holds a tray under your nose. Every corn in it has a little white tail.'; yield "@harrit ~n One night out in the rain. ~d It's got to be in the oven by the morning, or it's grass. ~n We're paid by the tray."; yield "@harrit ~n And there's only room for five. The rest will be lying out there, and we'll be baking it, day and night. ~D If it still says eight on the third morning.";
  const i = yield ['Shall I take it down?', 'When would you sleep?']; yield i === 0 ? "@harrit ~n Don't do it for me. ~D Don't leave it for me, either." : "@harrit ~n At noon, I suppose. ~D That's when I ask."; }

const QUIET = '@hanzei ~D We had a bench like this, too, outside the drawing rooms. ~n One could not hear a thing there.';
/** What the last page does behind the wall. Nobody is given back, and nobody goes home that day. */
function* end(c: SC, d: string): Tell {
  const [ask, say] = CALLED(c), h = hers(c), asleep = eight(c), kind = said(c, 'asks');
  if (d === 'publish') {
    yield '*~n The ovens are out. The wall is cold, and the bench is empty. They are all standing in the queue.'; yield h ? '*~D She sits right in the middle, with her face in the sun.' : '*~D He sits right in the middle, with his knees up to his ears, and looks down the river.';
    yield h ? '@suri ~n He came in this morning, and read it out. What it says on the notes, and what they are worth now. ~j And then he took down the board!' : '@harrit ~n He came in this morning, and read it out. What it says on the notes, and what they\'re worth now. ~D Then he took down the board.';
    yield h ? '@suri ~n Two have gone already. ~q Is there anything to eat? ~n No. I know.' : "@harrit ~n Two have gone already. ~q Is there anything to eat? ~n No. I know."; const i = yield ['You can go home.', 'What will you do now?'];
    yield h ? i === 0 ? '@suri ~n Yes. ~q Do I have to decide that today?' : '@suri ~n Sit. ~q Have you tried it?' : i === 0 ? "@harrit ~n Yes. ~D Then I've got to tell them that I was the first." : "@harrit ~n I'll wait until somebody else goes. ~D Then I'll go, too.";
    yield '*~n The man with the hat comes out of the queue, sits down, and leans back. "It\'s noon," he says after a while. "Nobody\'s asked."'; yield h ? '*~D She opens one eye, and looks up. "It is sunny," she says.' : '*~D "She\'s still lying on her side," says Harrit.'; }
  if (d === 'seal') {
    yield '*~n They are all up at the top, dancing. One can hear it down here. Only the man with the hat sits on the bench.'; yield '*~n "The ones from the rope put the stone in," he says. "And now one doesn\'t hear them any more, down there. That\'s good, isn\'t it?"';
    if (asleep) { yield '*~n It is noon. The hatch stays shut.'; const i = yield [mineToo(c), '(Say nothing.)']; yield i === 0 ? h ? '*~D "She\'s asleep," says somebody behind the wall. "I\'ll tell her."' : '*~D "He\'s asleep," says somebody behind the wall. "I\'ll tell him."' : '*~n You lean back. It is very comfortable.'; if (c.ally === 'hanzei') yield QUIET; return; }
    yield kind ? '*~n It is noon. The hatch opens. It does not ask anything.' : `*~n It is noon. The hatch opens. ${ask}`; const i = yield [mineToo(c), '(Say nothing.)']; if (i === 1) { yield '*~D It waits. Then the hatch shuts, quite gently.'; if (c.ally === 'hanzei') yield QUIET; return; }
    yield '*~n A hand comes out, with a bun in it. There is egg in it today.'; yield '*~D "They were so loud, all night," says the wall. "The notes are good now, he says. Then what I owe is good, too."'; if (c.ally === 'hanzei') yield QUIET; }
  if (d === 'amend') {
    yield '*~n A pale strip runs along the wall, a hand high. They all sit under it, and talk about their tenth.';
    if (asleep) { yield '*~n It is noon. The hatch stays shut. "It\'s been like that for weeks," says the man with the hat. "You get used to it."'; yield h ? '*~D At the back she is asleep on the flour sacks, sitting up. On the board there is a new figure behind her name. A tenth less.' : '*~D At the back he is asleep on the flour sacks, sitting up. On the board there is a new figure behind his name. A tenth less.'; return; }
    if (kind) yield '*~n The hatch opens. "Good morning, dear," says the bench.'; else { yield `*~n The hatch opens. ${ask}`; yield `*~n ${say} says the bench.`; } yield '*~D The hand gives you your bun. "A tenth less," says the wall, quite low. "He read it out himself."';
    const i = yield ['That is something.', 'Is that fair?']; yield i === 0 ? '*~D "It is a whole winter," says the wall.' : '*~D "Everybody says that it is," says the wall.'; } }
