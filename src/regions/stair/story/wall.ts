import { asks, done, said, type SC } from './base';
import { settle, way, type Scene, type Sheet, type Tell } from './sheet';
/** The Warm Wall: who sits behind it, who bought them, and the page of the Fourth on which everybody agrees.
 * (Order E1. Not in index.ts yet, like sheet.ts. The talks about the granaries take the place of `sela_page` and `imrae_page`.)
 *
 * Behind the ovens people work off the years that they ran away from. A player who drew the second door on the Magpie Shore finds Suri there; anybody else finds Harrit, who had the third boiler of the same ship.
 * Suri knows people by their voices, and asks. Harrit begins with himself, and takes everything on himself. Teel gives the price, and then stops. He never says how many there are behind the wall. */

/** What these scenes ask the world, beside the questions in base.ts. */
export const ASK = { noon: 'it is noon, and you sit on the bench at the Warm Wall', yard: 'it is night, and you stand in the yard behind the ovens', third: 'three nights have gone by since you wrote on the sheet of the Fourth', week: 'a week has gone by since then', after: 'it is noon on the day after the last page' } as const;
const at = (c: SC, q: keyof typeof ASK) => c.is(q as any);
/** Is it she who sits there? `taken` is set in the delta when the second door is drawn. `st_sold`: you told Teel about the door yourself. */
export const hers = (c: SC) => !!c.f.taken;
/** Which question comes out of the wall, and what the bench says. */
export const CALLED = (c: SC) => hers(c) ? ['"Is it sunny?"', '"It is sunny,"'] : ['"Is she still lying on her side?"', '"She is still lying on her side,"'];
const mine = (c: SC) => c.page('magpie');
/** Has the player been inside the ship, and heard of the soup? */
const met = (c: SC) => !!c.f.jin;
const GRAIN = (...l: string[]): Sheet => ({ sheet: 'Breadwater, the Fourth', lines: l });

export const scenes: Scene[] = [
  // ── everybody says eight
  { id: 'sela_eight', who: 'sela', when: c => said(c, 'sela_first') && !way(c, 'fourth'), *say(c) {
    c.learn('s_gap'); yield '~n For your map, that is eight granaries. ~s Hold this. Not so tight, it is dough. ~q Min, how many?'; yield '*~n Min holds up eight fingers. There is flour on all of them.';
    const i = yield ['I counted five.', 'Which eight?']; yield i === 0 ? '~n Five that you can see, love. ~s Up with you, rise, you are not made of stone. ~q Did you sleep well?' : '~n The ones up there, with the hats on. ~q Do you see them? ~n Well, five of them. ~s Min, the door!';
    yield '*~n "Eight!" says somebody on the other side of the wall. They hear everything out there.'; yield '~n The bench wants it next to the hatch, so that one has something to look at. ~s And do not walk across the Polite Gap, people do not like it. ~n Round it. Like Min.'; } },
  { id: 'imrae_eight', who: 'imrae', when: c => said(c, 'imrae_first') && !way(c, 'fourth'), *say(c) {
    c.learn('s_aunts'); yield '~n The granaries with the hats, which people call the Aunts, are eight on every map in three provinces, and it is the one figure in this city about which I have never had a letter.';
    const i = yield ['And if it is wrong?', 'Then I will write eight.']; if (i === 1) yield '~w That would be very kind of you, and I believe that there is a bun in it.';
    yield '~n A new sheet hangs until the third morning, so that people may find mistakes, and then it is copied, and by the evening it is in three provinces.'; yield '~c In eleven years nobody has found one.'; } },
  { id: 'eight', who: 'you', label: 'Take out the sheet', when: c => said(c, 'sela_eight') && !way(c, 'fourth'), *say(c) {
    c.learn('s_warm'); yield '*~n The Warm Wall is as long as a street, and so is the bench in front of it. Everybody sits there with their eyes shut. Somebody moves up for you.';
    yield GRAIN('Granaries:  ____'); yield '*~n You take out the sheet. Now they open their eyes. They lean over from both sides, and read it with you.';
    yield '*~n "Eight," says a man with his hat on. "Eight," says his wife. They look at each other. It does not seem to happen to them often.'; yield '*~n "Eight," says the whole bench, down to the far end, one after the other.';
    const night = said(c, 'yard') || said(c, 'beams'), k = yield ['Eight.', ...(night ? ['Five.'] : []), '(Put the pencil away.)']; if (k === (night ? 2 : 1)) { yield '*~n "Take your time," they say, and shut their eyes again.'; return; }
    if (night && k === 1) { yield* five(c, false); return; }
    yield '*~W You write: "Granaries: eight."'; yield '*~j They clap. Somebody pins it up beside the hatch, and somebody else puts a bun into your hand. It is almost too hot to hold.';
    if (c.ally === 'dao') yield '@dao ~p Look at that. ~n On the roads nobody ever clapped.'; if (c.ally === 'hanzei') yield '@hanzei ~n So many people, and all of one opinion. ~D I used to like that.'; if (c.ally === 'tavik') yield '@tavik ~n They are all so pleased. ~q Did we do something?'; if (c.ally === 'wick') yield "@wick ~j I've got one too! ~q What did we do?";
    c.f.st_d4 = c.day; settle(c, 'fourth', 'eight'); } },

  // ── noon
  { id: 'noon', who: 'you', label: 'Sit down with the others', when: c => at(c, 'noon') && !said(c, 'noon') && !(way(c, 'fourth') === 'eight' && at(c, 'third')), *say(c) {
    const [ask, say] = CALLED(c); yield '*~n It is noon. A hatch opens in the wall behind you. It is as wide as a hand.'; yield `*~n ${ask} says a voice inside.`; yield `*~n ${say} says the whole bench. Nobody has opened an eye.`;
    if (hers(c)) yield '*~n "It is raining," says the man with the hat. "It is raining, and it is sunny," says his wife. They have talked about this before.';
    else yield '*~n "It is the moon," says the man with the hat. "It is a cow," says his wife. They have talked about this before.';
    yield '*~n A hand comes out of the hatch, with a bun in it.';
    if (hers(c)) {
      yield '*~D You know that hand.'; const i = yield ['Suri?', '(Take the bun.)']; if (i === 0) { yield '*~D The hand stops.'; yield '*~n "Who is Suri?" asks the man with the hat. Nobody knows.'; } else yield '*~D The hand does not let go of the bun. It feels for the corner of your atlas, and stays there.';
      yield '*~D "Not here," says the wall, quite low. "At the back. When the bell says two."'; yield '*~n The hatch shuts. You ask how long the wall has done that. "Always," says the man. "Since the new moon," says his wife. "Before that it coughed."'; return; }
    const i = yield [met(c) ? 'Yes. On the beach.' : 'Who?', '(Take the bun.)']; yield i === 0 ? met(c) ? '*~D The hand stops. "On which beach?" says the wall, quite low.' : '*~D "The ship," says the wall, quite low. "On the beach, down in the delta. Have you come from there?"' : '*~D The hand is large, and has a burn across the back. It finds the corner of your atlas. "Is that a map?" says the wall, quite low. "Is she on it?"';
    if (i === 0) yield met(c) ? '*~D You say which.' : '*~D You say that you have.'; yield '*~D "At the back," says the wall. "When the bell says two."'; yield '*~n The hatch shuts. You ask how long the wall has done that. "Always," says the man. "Since the winter," says his wife. "Before that it coughed."'; } },

  // ── Teel
  { id: 'teel_first', who: 'teel', when: c => said(c, 'noon'), *say(c) {
    yield '*~n At the end of the bench a heavy man stands, and eats his bun. In his belt sticks a sharp brass tube. He is the only one who did not answer.';
    yield '*~n He takes a crumb, and rubs it between finger and thumb. Only then does he eat it.'; yield '~n Four parts wheat. One part barley. ~d On Monday it was two.';
    const i = yield ['You did not say it.', 'What is the tube for?']; if (i === 0) { yield '~n No.'; yield '*~n He goes on eating.'; yield '~n They do not know who is asking. ~D I do.'; } else yield '~n You push it into a sack. Then you know what is at the bottom. ~n I bought the flour for this city for thirty years. People put the good flour on top.';
    yield '~n Teel. Office of Years, in the Sixth. ~n It says "Flour" on the door. I have not had time.';
    if (hers(c)) { yield '*~n He wipes his hand, and holds it out. Not to you, to the atlas. He rubs the corner of a page between finger and thumb.'; yield '~n Good paper. ~D And a very clear page. The beach, the ship, and two doors. ~d My man did not have to ask anybody.';
      const j = yield ['Where is she?', '(Take the atlas away.)']; yield j === 0 ? '~n Behind you. It is warm in there, and nobody is beaten. ~D Ask her. I would.' : '*~n He lets go at once.'; yield '*~n He folds up his cloth. When the bell rings he is already at the corner.'; return; }
    yield '~n Harrit. Third boiler. Two hundred notes. ~d That is three years and four months, at the ovens.'; const j = yield ['What has he done?', 'Who gets the two hundred?']; yield j === 0 ? '~n He was on a list. ~D I bought it.' : '~n Somebody has got them already. One pays first.';
    yield '*~n He folds up his cloth. When the bell rings he is already at the corner.'; } },
  /** He has to be right about something. */
  { id: 'teel_list', who: 'teel', when: c => said(c, 'teel_first') && said(c, 'yard'), *say(c) {
    if (hers(c)) { yield '~n Vetta Orrel. Second boiler. Two hundred and fifty notes. ~d That is four years and two months.'; const i = yield ['She is called Suri.', 'Who gets the two hundred and fifty?']; if (i === 0) { yield '~n That is not on the list.'; yield '*~n He takes out the list, and writes it down next to the other name. He asks you how it is spelled.'; } else yield '~n Somebody has got them already. One pays first.'; }
    yield '~n When the war was over a man came to the flour office, and sold names. So much a head, to whoever paid first. ~D I had the bread money in my bag.'; yield '~n That winter there was no wheat in the bread at all. You can ask anybody.'; const j = yield ['You bought people.', 'Who else wanted them?'];
    yield j === 0 ? '~n Yes. ~D I have looked for another word.' : '~n Two men with a cart. ~D They did not need bakers. I saw what was in the cart.'; yield '~n Whoever has worked off what they cost gets a paper, and goes home. There have been nine. ~w I take them to the boat myself.';
    yield '*~n He takes four sheets out of his coat. They are thin, and written on both sides.'; yield '~n He has four more. By the autumn he wants the money. One is from a hospital. One is a band, with the instruments.';
    const k = yield ['Let them go. All of them.', 'Nobody should be for sale.', '(Say nothing.)']; if (k === 0) yield '~n I can. I have the key in here, and it is not even locked.'; if (k === 1) yield '~n No. ~D But they are.';
    yield '~q If I let these go, what do I buy the next one with?'; yield '*~n He has stopped chewing. He really is asking you.'; yield '~D Tell me which list I should leave with him.';
    const l = yield ['The band.', 'None of them.', '(Say nothing.)']; yield l === 0 ? '~n Fourteen people. The one with the triangle is twelve. ~D That one, then?' : l === 1 ? '~n No. ~D That is as far as I get, too.' : '*~n He gives you as long as you want.';
    yield '*~n In the end he puts the sheets back. He puts the rest of the bun back, too. It is the first time that you have seen him leave any.'; } },
  /** Only if she is safe: the man with the list asks for the second door. The player knows whether there is one. */
  { id: 'teel_door', who: 'teel', now: true, when: c => !hers(c) && said(c, 'teel_first') && said(c, 'yard') && !!mine(c) && met(c) && !c.f.st_door, *say(c) {
    yield '*~n He has a page of yours in his hand, the one of the Magpie Shore. He rubs a corner of it between finger and thumb.'; yield mine(c) === 'publish' ? '~n A market, a galley, one door. ~d I sent a man. The stoker told him that he was dead, and my man wrote it down.' : '~n A wreck, it says here. ~d I sent a man, and there was soup in it.';
    yield '~n He asked if there was a second door. The stoker said no. My man crossed the ship off. ~D I have put it back on.'; yield '~n The one in there who asks about her. He could go home tonight. I would strike him out, all two hundred. ~q Is there a second door?';
    let i = yield ['No.', 'Yes. Low down, on the sea side.', 'Why do you ask me?']; if (i === 2) { yield '~n Because you have been inside. ~d And because you looked at the hatch just now, and not at me.'; i = yield ['There is no second door.', 'Low down, on the sea side.']; }
    c.f.st_door = (i as number) + 1; if (i === 0) { yield '*~n He nods. He does not write anything down. He folds your page along the old folds, and puts it back into his coat.'; yield '~n That is what I would have said. ~D I shall have to believe it, then.'; return; }
    yield '*~n He writes it down. It is quite short.'; yield '~n Thank you. ~D I would rather have had the other answer.'; yield '*~n He tears a line off the bottom of a list, and gives it to you. "Harrit," it says. "Third boiler." It has been crossed out, very straight, with a ruler.'; c.act('stair:sold'); } },
  { id: 'teel_out', who: 'teel', now: true, when: c => !!c.f.st_out, *say() { yield '~n She was out until four.'; const i = yield ['Did you write it down?', '(Say nothing.)']; yield i === 0 ? '~n I write it down on the third morning. ~n Four have gone, so far. ~D They were all back by then.' : '~n I only write it down on the third morning. ~D So far they have all been back by then.'; } },

  // ── the yard, at night
  { id: 'yard', who: 'you', label: 'Go into the yard', when: c => at(c, 'yard') && (said(c, 'noon') || said(c, 'copied')), *say(c) {
    yield '*~n Behind the ovens is a yard with ash buckets in it. The door stands open, because of the heat. Nobody is guarding it.'; if (hers(c)) yield* suri(c); else yield* harrit(c); } },
  /** Whoever goes leaves their years to the others. That holds a door better than a lock. */
  { id: 'out', who: 'you', label: 'Take her with you', when: c => at(c, 'yard') && said(c, 'yard') && hers(c) && !c.f.st_out, *say(c) {
    yield '@suri ~q Now?'; yield '*~n She looks back over her shoulder. Inside somebody coughs, and somebody shuts a flap.'; yield '@suri ~q How far is it to the front?'; yield '*~n Forty steps, you say. She walks them close to the wall, with one hand on it. Nobody calls after her.';
    yield '*~n The bench is empty, and wet. She sits down right in the middle, and leans back.'; yield '@suri ~w It is warm on this side, too.'; yield '*~n She looks up for a long time. There is nothing to see but the dark, and a lamp in the Ninth.'; yield '@suri ~q Is it sunny?';
    const i = yield ['It is night.', 'It is sunny.']; yield i === 0 ? '@suri ~n I know. ~w I only wanted to ask it from out here.' : '*~D She nods. She shuts her eyes, as they do it here by day.'; yield way(c, 'fourth') === 'eight' ? '@suri ~n Twenty-five months. By all the others, that is one month and four days. ~D For each of them.' : '@suri ~n Fifty months. By all the others, that is two months and a week. ~D For each of them.';
    yield '@suri ~n Brenn has nine days left. He is the one who coughs. ~D He has told everybody what he is going to eat.'; const j = yield ['There is a boat, down at the First.', 'Then go back in.', '(Say nothing.)']; c.f.st_out = j === 0 ? 2 : 1;
    if (j === 0) { yield '*~n You go down together, all the stairs. She counts them under her breath. There is a boat, and nobody in it, and the gate stands open.'; yield '*~n She puts one foot in. The boat leans over to her side. She stands like that, with one foot on the stone.'; yield '@suri ~D I would sit in the sun, and work out how much he has left.'; yield '*~n It is a long way back up. She goes in front.'; }
    if (j === 1) yield '@suri ~n Yes. ~D You did not have to say it.'; if (j === 2) yield '*~n It gets cold. After a while she gets up, and wipes the wet off the bench with her sleeve, where she sat.';
    yield '*~D At the back she goes in, and shuts the door behind her. Then she opens it again, because of the heat.'; } },
  { id: 'again', who: 'you', label: 'Go into the yard', again: 'always', when: c => at(c, 'yard') && !!c.f.st_out && hers(c), *say(c) { yield said(c, 'again') ? '*~n She sees you, and shakes her head. She has a tray in her hands.' : '@suri ~n Do not ask me every night. ~D One night I will say yes.'; } },
  /** What the kind number does behind the wall. */
  { id: 'nights', who: 'you', label: 'Go into the yard', when: c => at(c, 'yard') && said(c, 'yard') && way(c, 'fourth') === 'eight' && +(c.f.st_d4 ?? 0) < c.day && !at(c, 'third') && !said(c, 'nights'), *say(c) { yield* nights(c); } },
  /** Harrit, once Teel has asked. */
  { id: 'harrit_no', who: 'you', label: 'Go into the yard', when: c => at(c, 'yard') && c.f.st_door === 1 && !hers(c), *say() {
    yield '*~n He makes room for you on the step.'; const i = yield ['He would let you go, if I told him about Suri.', '(Do not tell him.)']; if (i === 1) { yield '@harrit ~w Ten. And Jin. ~n I say it to myself when I put the wood in. ~D Suri, that is the one I can hear best.'; return; }
    yield '@harrit ~q And?'; yield '*~D You told him that there is no second door, you say.'; yield '*~n He nods, for quite a while. Then he goes in, and comes back out with a bun, and gives it to you.'; yield '@harrit ~n That was right. ~D Do not tell me a second time. I am not sure that I would say so.'; } },
  { id: 'harrit_news', who: 'you', label: 'Go into the yard', when: c => at(c, 'yard') && !!c.f.st_knock && met(c) && !hers(c), *say(c) { yield '*~n He gets up when he sees you. He has to bend his head for that.'; yield '@harrit ~q You knocked?'; yield* news(c); } },
  { id: 'harrit_home', who: 'you', label: 'Go into the yard', when: c => at(c, 'yard') && c.f.st_door === 2 && !said(c, 'harrit_home'), *say() { yield '*~n The step is empty. His apron hangs on the door, folded, with the strings inside.'; yield '*~D Next to the salt a new line has been written on the board. "Orrel, Vetta. Second boiler." Behind it there is still an empty space, for the day.'; } },

  // ── the page, once one has seen the other side of it
  { id: 'down', who: 'you', label: 'Take the page down', when: c => way(c, 'fourth') === 'eight' && (said(c, 'nights') || said(c, 'beams') || said(c, 'yard')) && !at(c, 'third'), *say(c) {
    yield '*~n It is early, and the bench is still wet. Under your page stands a saucer with a bun on it. "For the one with the pencil", says a slip of paper.'; const i = yield ['(Take the page down.)', '(Leave it.)']; if (i === 1) { yield '*~n You leave it where it is. The bun is still warm.'; return; } yield* five(c, true); } },
  { id: 'copied', who: 'you', label: 'The third morning', when: c => way(c, 'fourth') === 'eight' && at(c, 'third'), *say(c) {
    yield '*~n A young man sits on the bench, with a board on his knees, and copies your page. He is at the seventh copy. From here one can see all five hats.'; yield '*~n "Is it right?" he asks, without looking up.'; const i = yield ['No.', '(Say nothing.)'];
    yield i === 0 ? '*~n Now he does look up. "It has hung until the third morning," he says. He says it kindly. "Then it is right."' : '*~n "Good," he says, and takes a new sheet.'; yield '*~n It is noon before he has packed up. The hatch does not open.'; yield hers(c) ? '*~n The bench waits. "It is sunny," says the man with the hat, after a while. Nobody has asked him.' : '*~n The bench waits. "On her side," says the man with the hat, after a while. Nobody has asked him.';
    yield '*~D Behind the wall somebody coughs. "There you are," says his wife. "The old one is back."'; } },
  // ── a week later
  { id: 'ilo_eighth', who: 'ilo', now: true, when: c => way(c, 'fourth') === 'eight' && at(c, 'week'), *say() {
    yield '*~n It is raining. His barge lies at the Fourth, with an oilcloth over it that is too short.'; yield '~s Forty sacks, for the eighth granary! It says so on the paper! ~q And which is the eighth? ~s I have asked! They all point into the air, and are very friendly about it!';
    yield '~s Three provinces have sent! It lies on the quay as far as the bridge! ~q Do you know what wet grain does? ~n It comes up. It is green down there. ~D It looks quite nice.'; const i = yield ['I wrote eight.', '(Say nothing.)']; yield i === 0 ? '~q Did you count? ~D I only ask because I am going to be asked.' : '*~n He pulls the cloth over to the other side. Now the first side gets wet.'; } },
  { id: 'behind8', who: 'you', label: 'Go into the yard', when: c => at(c, 'yard') && way(c, 'fourth') === 'eight' && at(c, 'week'), *say(c) {
    yield hers(c) ? '*~n She comes out with two buckets of ash. She is grey up to the hair. She only knows you when you say something.' : '*~n He comes out with two buckets of ash. He is grey up to the hair. He only knows you when you say something.'; const who = hers(c) ? '@suri' : '@harrit';
    yield `${who} ~q Is it day?`; const i = yield ['It is night.', 'How are you?']; yield `${who} ${i === 0 ? '~n Then I have two more trays.' : '~n Ask me when it is over. ~D Ask me when I have slept.'}`; } },
  { id: 'behind5', who: 'you', label: 'Go into the yard', when: c => at(c, 'yard') && way(c, 'fourth') === 'five' && at(c, 'week'), *say(c) {
    const who = hers(c) ? '@suri' : '@harrit'; yield hers(c) ? '*~n She sits on the step, with her hands in her lap. Only two of the ovens are lit.' : '*~n He sits on the step, with his hands between his knees. Only two of the ovens are lit.';
    yield `${who} ~n There is not so much to bake now. They came and fetched theirs, three provinces, all in one day.`; yield `${who} ~n It is counted by the tray. ~d With so few trays it takes longer. ~D He is still working out how much.`; const i = yield ['I wrote five.', '(Say nothing.)'];
    yield i === 0 ? `${who} ~n It is five. ~D I am not saying that you should have written anything else.` : '*~n Inside somebody says that it is time. It is only one tray.'; } },
  { id: 'teel_page', who: 'teel', now: true, when: c => !!way(c, 'fourth') && at(c, 'week') && said(c, 'teel_first'), *say(c) {
    if (way(c, 'fourth') === 'five') { yield '*~n He rubs the crumb for a long time.'; yield '~n One part wheat. Four parts barley. ~D That is the bread for five.'; yield '~n I have bought the flour for this city for thirty years. ~q Do you think that I did not know how many there are? ~D I am glad that it says so. I would not have done it.'; return; }
    yield '~n Two parts wheat. One part barley. One part I do not know. ~D It is green.'; yield '~n Eight ovens, day and night. They will be done in half the time. ~q Is that good? ~D I ask because I like the sum so much.'; } },

  // ── the day after the last page
  { id: 'wall_end', who: 'you', label: 'Go to the Warm Wall', when: c => !!done(c) && at(c, 'after'), *say(c) { yield* end(c, done(c) as string); } },
  { id: 'teel_end', who: 'teel', now: true, when: c => !!done(c) && said(c, 'wall_end'), *say(c) {
    const d = done(c); if (d === 'publish') { yield '*~n He stands at the end of the bench. He has no bun.'; yield '~n He was here, the one with the lists. He brought me my notes back, in two sacks. ~d He wants his names.'; const i = yield ['What did you tell him?', '(Say nothing.)']; yield i === 0 ? '~n That I have lost them.' : '~n I told him that I have lost them.'; yield '*~n He rubs finger and thumb together. There is nothing between them.'; yield '~D He still has the other four. ~n I have nothing to buy them with.'; }
    if (d === 'seal') { yield '~n Five parts wheat. ~d They are putting eggs in it, up there.'; yield '~n Our notes have never been so good. He came himself, and took off his hat. ~n I bought two of the lists. ~D It was enough for the hospital and the band.'; yield '*~n He looks at his bun, and then at the hatch. He says nothing. But he has looked.'; }
    if (d === 'amend') { yield '~n A tenth less, all of it. It was enough for four lists. ~d Now it is enough for three.'; yield '*~n This time he does not ask you.'; } } },
];

/** You write five, and it hangs there when they come. She has to say it before she has it ready. */
function* five(c: SC, down: boolean): Tell {
  yield GRAIN('Granaries:  ____'); if (down) yield '*~n The pins come out quite easily. You turn the sheet over, and begin again.'; else yield '*~n You put your hand round it while you write, like somebody at school.'; yield '*~W You write: "Granaries: five."'; c.f.st_d4 = c.day; settle(c, 'fourth', 'five');
  yield down ? '*~n They come one by one, and sit down, and look for the page. Nobody claps.' : '*~n You pin it up yourself. Nobody claps.'; yield '*~n "Five," says the man with the hat. "Can one do that?" "Then count them," says his wife. He looks up at the roofs. He takes a long time to get to five.';
  yield '*~n And then they all look at the place that people walk round.'; yield '*~n Sela has come out. You have never seen her on this side of the wall.'; yield '@sela ~q Who wrote that?'; const i = yield ['I did.', '(Say nothing.)']; if (i === 1) yield '*~n Nobody says who. They only move a little, so that you sit there by yourself.';
  yield '@sela ~n There were three more. Over there. ~s Min, go in.'; yield '*~n Min does not go in.'; yield '@sela ~n They burned. ~D There was a lamp in there.'; yield '*~D The bench waits for the rest. She has flour on her hands, and nothing in them. She looks at them, and goes back in.';
  const [ask] = CALLED(c); yield '*~n At noon the hatch opens.'; yield `*~n ${ask} says the voice.`; yield '*~n Nobody says anything. They are all still looking over there.'; yield `*~D "${hers(c) ? 'It is sunny' : 'She is still lying on her side'}," says Min. You had thought that he could not speak.`;
}

function* suri(c: SC): Tell {
  yield '*~n On the step sits a small, broad woman, with flour up to her elbows. You have never seen her face before.'; yield '@suri ~n Sit down. ~q Is that the map? Does it want anything? ~d There are no eggs here.';
  const i = yield ['I drew the second door.', 'Has anybody hurt you?']; yield i === 0 ? '@suri ~n I know. I asked you to. ~D It was a good door. I was at the bones in a minute.' : '@suri ~n No. It is warm, and there is enough. ~d He read out my old name, and I said yes. ~D It was so long since anybody had.';
  yield '@suri ~q Does he say it, at least? To the bones? From me?'; const j = yield ['He says it twice now.', 'I do not know.']; if (j === 0) { yield '*~D She looks at her hands for some time.'; yield '@suri ~D Twice. ~w Good.'; } else yield '@suri ~n He says it. ~D He only forgets to say that it is from me.';
  yield* asks([['Why is the door open?', ['@suri ~n Because of the heat. It is never locked. There are twenty-three of us, and one door.', '@suri ~n Whoever goes leaves their years here, and the others get them. ~D It is written up inside, next to the salt.']],
    ['Do they know whom they answer, out there?', ['@suri ~n First I thought that they were making fun of me. Then I asked when it was raining. I could hear the rain. ~w And they said it all the same.', '@suri ~D Do not tell them. If they know who it is they will stop.']],
    ['What does he want from you?', ['@suri ~n Four years and two months. ~d He told me what I cost, and I worked it out faster than he did. ~D He was pleased.']]], 'I will come back.');
  if (way(c, 'fourth') === 'eight') yield* nights(c); else yield '@suri ~n Come at noon. ~w Then I can ask you.';
}
function* harrit(c: SC): Tell {
  yield '*~n On the step sits a tall man, with his knees up to his ears, and flour on them.'; yield '@harrit ~n I was on that ship. I had the third boiler. ~q Is she really still there?'; yield* asked(c); }
function* asked(c: SC): Tell {
  yield '@harrit ~D I ran. I was the first one out. I thought that they were all behind me, and I did not look round until the reeds, and then there was nobody.';
  if (!met(c)) { yield '*~n You saw a wreck, you say. You did not go in.'; yield '@harrit ~n No. ~D Why would one.'; yield '@harrit ~n If you are ever down there again, knock. Low down, on the sea side. ~D And then tell me what it sounds like.'; c.f.st_knock = 1; return; }
  yield* news(c); }
function* news(c: SC): Tell {
  const i = yield ['Ten came back.', 'Everybody ran.']; if (i === 1) { yield '@harrit ~n Yes. ~D But somebody has to be first.'; yield '*~D You tell him that ten came back.'; } yield '@harrit ~q Back? ~O Into the ship?'; yield '*~n Somebody had made soup, you say.'; yield '@harrit ~W Jin.';
  yield '*~D He pulls his cap down over his face, and stays behind it for a while. When he comes out again he has flour in his eyebrows.'; yield '@harrit ~q Suri, too? The second boiler? ~n She always called down the pipe and asked me if it was sunny. ~D I never knew. I was further down than she was.';
  const out = Number(c.f.t_jin) === 3, j = yield [out ? 'She sits in the sun, and peels eggs.' : 'She sits behind a hatch, and asks.', 'Suri, too.']; yield j === 1 ? '@harrit ~w Good. ~n Good.' : out ? '@harrit ~j In the sun. ~w Then she knows.' : '@harrit ~w Then she is still asking. ~D Then it is all right.';
  yield* asks([['How did he find you?', ['@harrit ~n In an eating house, up the coast. I said that the soup was better on the ship. ~D At the next table somebody was writing.']], ['Why is the door open?', ['@harrit ~n Because of the heat. It is never locked. ~D Whoever goes leaves their years here, and the others get them. ~n I have been the first one out of a door before.']],
    ['Do they know whom they answer, out there?', ['@harrit ~n No. I only wanted somebody to say it. ~D That she is still lying there. If she is lying on her side then nobody has sold her for scrap.']]], 'I will come back.');
  if (way(c, 'fourth') === 'eight') yield* nights(c); else yield '@harrit ~n Yes. ~D I do not go anywhere.';
}
/** Eight on the page is eight behind the wall. She told you once what to draw, and will not do it again. */
function* nights(c: SC): Tell {
  c.f.t_st_nights = 1; const who = hers(c) ? '@suri' : '@harrit'; yield said(c, 'yard') ? '*~n There are two carts in the yard tonight. Somebody carries a sack past you, into the dark, and then somebody else.' : '*~n Somebody carries a sack past you, into the dark, and then somebody else. There are two carts out there.';
  yield `${who} ~n There are eight now. It says so outside. ~d So we bake for eight, and at night as well.`; yield `${who} ~n It is not so bad. A night counts like a day. ~D ${hers(c) ? 'Then it is only two years and one month.' : 'Then it is only one year and eight months.'}`;
  const i = yield ['I can still take it down.', 'When do you sleep?']; if (i === 1) { yield hers(c) ? '@suri ~n At noon, he says. ~D When the hatch is open.' : '@harrit ~n At noon, he says. ~D That is when I ask.'; return; }
  if (hers(c)) { yield '@suri ~n You can. Then it is four years again.'; yield '@suri ~D I told you once what you should draw. I am not going to do it again.'; }
  else { yield '@harrit ~n You can. Then it is three years again, and one knows what time of day it is.'; yield '@harrit ~D Do not do it for me. ~n Do not leave it for me, either.'; }
}

/** How long it still is, by what the page of the Fourth says, and a tenth of it. */
const LEFT = (c: SC) => way(c, 'fourth') === 'eight' ? hers(c) ? ['two years and one month', 'Ten weeks'] : ['one year and eight months', 'Two months'] : hers(c) ? ['four years and two months', 'Five months'] : ['three years and four months', 'Four months'];
/** What the last page does behind the wall. Nobody is given back, and nobody goes home that day. */
function* end(c: SC, d: string): Tell {
  const [ask, say] = CALLED(c), h = hers(c), who = h ? '@suri' : '@harrit', [years, tenth] = LEFT(c), asleep = way(c, 'fourth') === 'eight';
  if (d === 'publish') {
    yield '*~n The ovens are out. The wall is cold, and the bench is empty. They are all standing in the queue.'; yield h ? '*~D She sits right in the middle, with her face in the sun.' : '*~D He sits right in the middle, with his knees up to his ears, and looks down the river.';
    yield `${who} ~n He came in this morning, and read it out. What it says on the notes, and what they are worth now. ~D Then he took down the board, next to the salt.`; yield `${who} ~n Two have gone already. They wanted their paper all the same. ~q Is there anything to eat? ~n No. I know.`;
    const i = yield ['You can go home.', 'What will you do now?']; yield h ? i === 0 ? '@suri ~n Yes. ~D I have to think about the door first.' : '@suri ~n Sit. ~D And think about the door.' : i === 0 ? '@harrit ~n Yes. ~D Then I have to tell them that I was the first.' : '@harrit ~n I shall wait until somebody else goes. ~D Then I shall go, too.';
    yield '*~n The man with the hat comes out of the queue, sits down, and leans back. He waits.'; yield '*~n "It is noon," he says after a while. "It has not asked."'; yield h ? '*~D She opens one eye, and looks up. "It is sunny," she says.' : '*~D "She is still lying on her side," says Harrit.'; }
  if (d === 'seal') {
    yield '*~n The wall is warm. The bench is empty. They are all up at the top, dancing, and one can hear it down here.'; 
    if (asleep) { yield '*~n It is noon. The hatch stays shut.'; const i = yield [`${say.slice(1, -2)}.`, '(Say nothing.)']; yield i === 0 ? `*~D "${h ? 'She' : 'He'} is asleep," says somebody behind the wall. "I will tell ${h ? 'her' : 'him'}."` : '*~n You lean back. It is warm. It is very comfortable.'; return; }
    yield '*~n It is noon. The hatch opens.'; yield `*~D ${ask} says the voice.`;
    const i = yield [`${say.slice(1, -2)}.`, '(Say nothing.)']; if (i === 1) { yield '*~D It waits. Then the hatch shuts, quite gently.'; return; }
    yield '*~n A hand comes out, with a bun in it. There is egg in it today, and sugar on top.'; yield `*~D "They were so loud, all night," says the wall. "He says that the notes are good now. Then it is ${years}."`; yield '*~n The hand waits until you have taken it.'; }
  if (d === 'amend') {
    yield '*~n A pale strip runs along the wall, a hand high. They all sit under it, and talk about their tenth.';
    if (asleep) { yield '*~n It is noon. The hatch stays shut. "It has been like that for weeks," says the man with the hat. "One gets used to it."'; yield `*~D At the back ${h ? 'she' : 'he'} is asleep on the flour sacks, sitting up. On the board there is a new figure behind ${h ? 'her' : 'his'} name. ${tenth} less.`; return; }
    yield `*~n The hatch opens. ${ask}`; yield `*~n ${say} says the bench.`; yield `*~D The hand gives you your bun. "${tenth} less," says the wall, quite low. "He read it out himself."`;
    const i = yield ['That is something.', '(Say nothing.)']; yield i === 0 ? '*~D "It is a whole winter," says the wall. The hatch stays open a little longer than usual.' : '*~D "Everybody says that it is fair," says the wall.'; } }
