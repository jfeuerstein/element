import { HOARSE, done, once, said, type SC } from './base';
import { ago, passing, settle, way, type Scene, type Tell } from './sheet';
import { hers, notes } from './wall';
/** The other pages of the city, each with its own way of asking. (Order E1. index.ts takes the First from here. The others wait until their people come; then they take the place of what those say about their pages now.)
 *
 * first: you hold the gate for a day, and what you did is the page. sixth: you may leave the line white. ninth: it is printed already, and you have paint for two lines.
 * eleventh: two people pay you for a word, and the right word is one that nobody has paid for. It is the one page on which the truth hurts nobody. kilnback: you were wrong, only you know, and you can take it down. halfmountain: you walk the line yourself, with a cord and pegs, and you can listen to the stone first. twelfth: as at home, and one more has something to say to it.
 *
 * The First, the Sixth, the Ninth and Halfmountain are done with hands and feet: turn, carry, climb, wait, paint, knock, peg. No player hears more than 250 words in any of them (a test counts), and it stays that way.
 * None of these pages ends on a sum of years. That belongs to the Warm Wall.
 * What comes of a page is spread over the days after it (`later(c, page, days)`), and half of it is only seen in passing (`passing`), one thing a day. */

/** What these scenes ask the world, beside base.ts and wall.ts.
 * The gate itself writes down what the hands did: `st_g1` to `st_g3`, who went up first, second and last (1 the onions, 2 the chair, 3 the sheets); `st_boat`, whether the boat without a lamp was let up (1) or was still there when it got light (2).
 * The pencil on the hill does the same: an answer in brackets there is a line that the player draws. */
export const ASK = {
  gate_day: 'you are the gate of the First today, and three are waiting', gate_shut: 'all three have gone up, and it is evening', gate_dark: 'it is dark on that day, before the bell says twelve, and you are still at the gate',
  rung: 'you have filled the bucket, carried it up, and rung one hour', morning: 'it is before ten, by light, and Im Rae stands before the pages on his wall', gant_hinge: 'Gant kneels on the stair to the Seventh, at his hinge, and not up by the rope',
  ring_door: 'Ondai has walked along, and both of you stand in front of her door', ring_back: 'Ondai has walked along, and both of you stand among the herbs, at the back of the hill',
  line: 'the pegs stand from one edge of the cut to the other, and what lies inside is enough for a winter', line_house: 'the house of the stonehand lies inside the line',
} as const;
const at = (c: SC, q: keyof typeof ASK) => c.is(q as any);
/** Some days after a page was answered (or she was told, `fire`; or the money was spent, `purse`). */
const later = (c: SC, what: string, days: number) => ago(c, what) >= days;
const LOAD = ['', 'the onions', 'the chair', 'the sheets'], pencil = '(Put the pencil away.)';
/** Somebody small, under a blanket. Whoever asks who they are hears a name, and from then on it has one. */
const small = (c: SC) => c.f.st_pem ? 'Pem' : 'somebody small';
/** The page of the Ninth, as she printed it. Whoever came in the boat sleeps in the loft now. */
export const LINES = (c: SC) => ['The white water runs into the street, and everybody further down itches.', `In the loft sleep ${c.f.st_boat === 1 ? 'twenty-four' : 'nineteen'} people.`, 'There are four million notes.', 'When somebody knocks, the printer goes out at the back.'];
const gone = (c: SC, n: number) => !!(Number(c.f.st_paint ?? 0) & (1 << n));

export const scenes: Scene[] = [
  // ── The First. Decided with the hands: nobody asks you anything
  { id: 'kip_away', who: 'kip', when: c => c.is('gate1') && said(c, 'kip_gate') && !c.f.st_gate, *say(c) {
    yield "~J I've got to go up to Nesu's, this belt's too small, I've GROWN, so today YOU'RE the gate!"; yield "~p And don't explain anything, just open it!"; c.f.st_gate = 1; c.act('stair:gate_day'); } },
  { id: 'gate_onions', who: 'ilo', now: true, when: c => at(c, 'gate_day'), *say(c) { if (once(c, 'hoarse')) yield HOARSE; yield "~s Grain. ~d It's onions. ~n But they're soft. Tomorrow they're soup."; } },
  { id: 'gate_chair', who: 'you', label: 'The woman with the chair', when: c => at(c, 'gate_day'), *say() { yield '*~n She has brought her own chair, and sits on it. "My sister\'s on the Third. She isn\'t well," she says. "But I can wait."'; } },
  { id: 'gate_sheets', who: 'you', label: 'The two with the tub', when: c => at(c, 'gate_day'), *say() { yield '*~n Two men from the baths, with forty wet sheets. They point at the sheets, and then at the sun.'; } },
  { id: 'gate_evening', who: 'kip', now: true, when: c => at(c, 'gate_shut') && !way(c, 'first'), *say(c) {
    const [a, b, d] = [c.f.st_g1, c.f.st_g2, c.f.st_g3].map(n => LOAD[Number(n)]); yield { sheet: 'Wetfoot, the First', lines: [`First: ${a}.`, `Then: ${b}.`, `Then: ${d}.`] };
    yield "~J That's an ORDER, that's a proper order, I'll hang it up, and then nobody has to shout!"; const i = yield ['It was only for today.', 'Hang it up.']; yield i === 0 ? "~q Isn't it always today?" : "~p It's up already!"; settle(c, 'first', ['', 'onions', 'chair', 'sheets'][Number(c.f.st_g1)]); } },
  { id: 'gate_boat', who: 'you', label: 'A boat without a lamp', now: true, when: c => at(c, 'gate_dark') && !c.f.st_boat, *say(c) { yield '*~n Four men, and somebody small, under a blanket. "Nobody," says the one in front. "Nobody, five."'; const i = yield ['Who are you?', '(Say nothing.)']; if (i === 0) { c.f.st_pem = 1; yield '*~n "Pem," says the blanket. "Nobody," says the man.'; } } },
  { id: 'gate_through', who: 'you', label: 'The boat goes up', now: true, when: c => at(c, 'gate_dark') && c.f.st_boat === 1, *say() { yield '*~n As they go past the blanket turns its head, and looks at you.'; } },
  { id: 'gate_nobody', who: 'kip', now: true, when: c => !!c.f.st_boat && said(c, 'gate_boat') && !at(c, 'gate_dark'), *say(c) {
    yield '~q Did Nobody come?'; if (c.f.st_boat === 1) { const i = yield ['Write "Nobody, five".', `Write: four men, and ${small(c)}.`]; c.f.st_wrote = (i as number) + 1; yield i === 0 ? "~j I've got a whole page of him by now!" : "~D But that's not what he's called. ~n All right, it was your day."; return; }
    const i = yield ['Yes. I left it shut.', 'No.']; yield i === 0 ? '~D But I always open for Nobody.' : "~O But his boat's here!"; yield '*~n In the mud beside the gate are the two lines of a cart.'; } },
  /** An order is an order. Everybody learns it, and everybody wants to be what goes first. */
  passing({ id: 'order_after', who: 'you', when: c => later(c, 'first', 2) && !done(c), *say(c) {
    const g = Number(c.f.st_g1); if (g === 1) yield '*~n On every boat at the gate it says "ONIONS". There are goats on one of them.'; if (g === 3) yield '*~n Everybody at the gate has poured a bucket over their things. Whatever drips goes first.';
    if (g === 2) { yield '*~n At the gate stands a row of chairs, and on each of them sits somebody who is quite well.'; yield '*~n Right at the back sits the woman with the chair. "The first time I was the first one," she says.'; } } }),
  passing({ id: 'chair_again', who: 'you', when: c => later(c, 'first', 4) && c.f.st_g1 !== 2, *say(c) { yield c.f.st_g2 === 2 ? '*~n At the Third stand two chairs, side by side. The woman is folding a blanket. "She still knew me," she says.' : '*~n The chair stands at the Third, in front of a closed shutter. "I said that I could wait," says the woman.'; } }),
  { id: 'ilo_soft', who: 'ilo', now: true, when: c => !!way(c, 'first') && c.f.st_g3 === 1 && !at(c, 'gate_shut') && !done(c), *say() { yield "~d They were soft. I've thrown them in. ~n It took me until it was dark."; } },

  // ── The morning on which it rings again
  /** Whoever was in the delta that morning hears it at the rope, from the first person they speak to there. */
  ...(['anka', 'veck'] as const).map((who): Scene => ({ id: 'beam_' + who, who, now: true, when: c => c.f.st_beamfar === 1 && !said(c, who === 'anka' ? 'beam_veck' : 'beam_anka') && !done(c), *say() { yield /* TODO-WORDS */ who === 'anka' ? '~n The bell rang. Not once. It would not stop. ~s They have taken the beam away, up at the Fifth.' : '~n Eight strokes in one go, this morning. I counted. It was not eight. ~s The beam at the Fifth is gone.'; } })),

  // ── The Sixth. You may leave it white. Nobody is for it, and nobody is against it
  { id: 'gant_try', who: 'gant', when: c => said(c, 'gant_page') && !at(c, 'gant_hinge') && !at(c, 'rung') && done(c) !== 'seal', *say(c) { yield '~q Can you carry? ~n Then carry.'; yield '*~n He puts the loop over your shoulder, sits down on the stair, and is asleep before the bucket is full.'; c.act('stair:ring_one'); } },
  { id: 'gant_rung', who: 'gant', now: true, when: c => at(c, 'rung') && said(c, 'gant_try'), *say(c) { yield '~n That was four. ~q Who did that?'; yield '*~n You show him your hands.'; yield '~n Good. ~s Do not tell anybody. If they know, they come up here and help.'; const i = yield ['Shall I put it on the page?', 'Not a word.']; if (i === 0) { c.f.st_gantno = 1; yield '~n No. ~n Then they thank me, and I lose count.'; } else yield '*~n He is asleep again.'; } },
  { id: 'sixth_sheet', who: 'imrae', when: c => (at(c, 'rung') && c.day > Number(c.f.st_rung) || done(c) === 'seal' /* then it does ring by itself, and there is nothing to carry */) && at(c, 'morning') && said(c, 'imrae_first') && !way(c, 'sixth'), *say(c) {
    yield '*~n He is hanging the finished pages on the wall by the Twelve Handles. One is not finished.'; yield { sheet: 'Hourwater, the Sixth', lines: ['The Hour Bell is rung by:  ____'] };
    yield '~n It says on the plate that it rings by itself, and I have always thought that people sleep well with that. ~w It is a fine morning, by the way.';
    const i = yield ['Gant.', 'It rings by itself.', pencil]; yield i === 0 ? '*~W You write: "Gant."' : i === 1 ? '*~W You write: "Itself."' : '*~n You put the pencil away. He waits for a little. Then he hangs it up as it is.'; settle(c, 'sixth', ['gant', 'self', 'white'][i as number]); } },
  /** He has asked you, and he asks once. With his card or without it, the stair is the same. */
  { id: 'sixth_pass', who: 'imrae', when: c => !!way(c, 'sixth') && !!c.f.st_asked && !c.f.st_table && !said(c, 'eda_meadow') && !done(c), *say(c) { /* TODO-WORDS */
    yield '~n From this wall one can see how far it still goes, and by day nobody will stop you, and I have asked you once, and I do not ask twice.'; const i = yield ['I am going up.', '...'];
    if (i === 0) { c.f.st_leave = 1; yield '*~n He writes three words on a card, and dries them, and gives it to you.'; yield '~n Then you have it from me in writing, and nobody has to pretend that he has not seen you.'; } else yield '*~n You say nothing. He nods, as if that had been an answer.'; } },
  passing({ id: 'wall_white', who: 'you', when: c => way(c, 'sixth') === 'white' && later(c, 'sixth', 1), *say() { yield '*~n Seven people stand in front of the white line. "It has been forgotten," says one. "Left out," says another. "One could just go up and look," says a boy.'; } }),
  { id: 'gant_after', who: 'gant', now: true, when: c => later(c, 'sixth', 3) && !done(c), *say(c) {
    const w = way(c, 'sixth');
    if (w === 'white') { yield '~n There were people on my stair, with a lamp. They wanted to see who it is. ~n I was asleep.'; const i = yield ['I left it white.', 'What did they do?']; yield i === 0 ? c.f.st_gantno ? '~n Yes. ~n White is what one looks at first.' : '~n You knew who it was. ~n You could have asked me.' : '~n I do not know. There was a coat on me. It is not mine.'; }
    if (w === 'gant') { if (c.f.st_gantno) yield '~n I said no.'; yield '~n Six people come up now. They pull the bucket, two at a time, and talk. ~n This morning it rang five at half past four.'; const i = yield ['Then you can sleep.', 'Show them how it is done.']; yield i === 0 ? '~n I lie there, and count, and they get it wrong.' : '~n They say, you sit down. ~n So I sat down.'; }
    if (w === 'self') { yield '~n I slept. From five until seven. It did not ring six.'; yield '~n There was a boat at the lock, with the midwife in it. They waited for the bell. It rings by itself, it says.'; const i = yield ['Is the child well?', 'That was me.']; yield i === 0 ? '~n The child is.' : '~q What? ~n No. I was asleep. ~n There is a string on my foot now, and the bucket is on the other end.'; } } },

  // ── The Ninth. It is printed already, and it is true. `paint`: how many lines there is paint for; what comes back are the lines that are gone
  { id: 'ninth_sheet', who: 'nesu', when: c => said(c, 'nesu_first') && !way(c, 'ninth'), *say(c) {
    yield '~n First I wrote down what there is. Then I printed it. ~D Then I read it.'; yield '~n If they read the first line, the mill stands still. If they read the second, somebody comes with a key.'; yield '*~n She gives you a brush, and a pot of white. It is enough for two lines.';
    const p = (yield { sheet: 'Paperwater, the Ninth', lines: LINES(c), paint: 2 }) as number[]; c.f.st_paint = p.reduce((s, n) => s + (1 << n), 0); settle(c, 'ninth', p.length ? [...p].sort().map(n => 'wlnk'[n]).join('') : 'all');
    yield p.length ? '~n Then it dries. ~n From the back one can still read it. Nobody looks from the back.' : '~n Then it goes out as it is.';
    if (hers(c)) { yield '*~D On her shelf stands a printing block that you know. The beach, the ship, two doors.'; yield '~n That came with the post. I print what comes.'; } } },
  passing({ id: 'mill_after', who: 'you', when: c => later(c, 'ninth', 4) && !gone(c, 0), *say() { yield '*~n The Stamper stands still. Forty people stand in front of the gate in their aprons. They have come at the usual time.'; } }),
  passing({ id: 'baths_after', who: 'you', when: c => later(c, 'ninth', 4) && gone(c, 0), *say() { yield '*~n A man with a red neck reads your page of the Ninth. "There is nothing in here about the water," he says. "So it must be us."'; } }),
  { id: 'loft_after', who: 'you', label: 'Look up at the loft', when: c => later(c, 'ninth', 2), *say(c) {
    if (gone(c, 1) && c.f.st_wrote === 2) yield `*~n They are all sitting under the loft. There is a new lock on the door. "It was in the lock log," says a girl. "Four men, and ${small(c)}."`;
    else yield gone(c, 1) ? '*~n A ladder lies there, broken. "Nobody sleeps up there, says the watch," says a girl. "So nobody came. My father lay here until it was light."' : '*~n They are all sitting under the loft, on their bedding. There is a new lock on the door. "It was on the page," says a girl. "That we sleep there."';
    if (c.f.st_boat === 1) yield c.f.st_pem ? '*~n One of the blankets turns its head. "That was the gate," says Pem to the others.' : '*~n One blanket you know. It turns its head.'; } },
  { id: 'notes_after', who: 'imrae', now: true, when: c => later(c, 'ninth', 6) && !done(c), *say(c) { yield gone(c, 2) ? '~n There is a line missing on the page of the Ninth, and more people have asked me today which one it was than have ever read it.' : '~n Somebody has asked me how much water four million notes would be, and I said, "A good deal", and he has sat down to work it out.'; } },
  { id: 'nesu_after', who: 'nesu', now: true, when: c => later(c, 'ninth', 3) && !gone(c, 3) && !done(c), *say() { yield '~n They knock at the back now.'; } },

  // ── The Eleventh. Two people pay you, and each says for what. What is true has not been paid for, and it is a relief to everybody
  /** The two old women who have looked at each other for forty years, and each was careful not to disturb the other. */
  { id: 'miryel_want', who: 'miryel', when: c => said(c, 'miryel_first') && !done(c), *say(c) {
    yield '*~n She points up with her trowel. On the wall of the Twelfth stands somebody, very small, and looks down.'; yield '~n Every morning. ~t ...I do not know her. ~n I would like to know what she sees.'; if (said(c, 'eda_gardens')) { yield* never(c); return; }
    const i = yield ['What should she see?', 'I will ask her.']; yield i === 0 ? '~n If it is pretty. ~t ...When it goes. ~n One does not see that from here.' : '~w Say good morning.'; } },
  { id: 'miryel_news', who: 'miryel', now: true, when: c => said(c, 'miryel_want') && said(c, 'eda_gardens') && !c.f.st_never && !done(c), *say(c) { yield '~q ...And?'; yield* never(c); } },
  { id: 'guild', who: 'you', label: 'The young man on the mat', when: c => said(c, 'miryel_first') && !way(c, 'eleventh'), *say(c) {
    yield '*~n He wears a guild coat, and is careful not to look at the water. He puts sixty notes down on the mat. "For one word," he says. "Land."'; yield '*~n "Then they are in the guild, and have to pay," he says. "And if it says water, I do not need to come home. They have told me that."';
    const i = yield ['(Take the money.)', '(Leave it there.)']; c.f.st_sixty = (i as number) + 1; yield i === 0 ? '*~n He counts it into your hand, and then he counts it again.' : '*~n He leaves it there, too. In the end he picks it up, note by note.'; } },
  { id: 'gardeners', who: 'you', label: 'Three people behind the pear', when: c => said(c, 'guild') && !way(c, 'eleventh'), *say(c) {
    yield '*~n They have waited until he was gone. They put down seventeen notes, and a basket of pears. "Water," says the oldest. "It is all that we have."'; yield '*~n "If it says land, we have to sell the pear," she says. "It is the only thing that anybody would buy."';
    const i = yield ['(Take it.)', '(Leave it there.)']; c.f.st_pears = (i as number) + 1; yield i === 0 ? '*~n They thank you. All three of them do.' : '*~n "It is not enough," says the youngest to the others. "I told you."'; } },
  { id: 'eleventh_sheet', who: 'you', label: 'Take out the sheet', again: 'always', when: c => said(c, 'gardeners') && !way(c, 'eleventh'), *say(c) {
    yield { sheet: 'Greenlid, the Eleventh', lines: ['This is:  ____'] }; yield '*~n The mat that you stand on goes down by a finger, and comes up again.'; const i = yield ['Land.', 'Water.', 'It moves.', pencil]; if (i === 3) { yield '*~n All over the mats people go on weeding, very slowly.'; return; }
    if (i < 2) { yield i === 0 ? '*~W You write: "Land."' : '*~W You write: "Water."'; settle(c, 'eleventh', i === 0 ? 'land' : 'water'); return; }
    yield '*~W You cross out "This is", and write: "It moves."'; yield '*~n He reads it from one side, and the three from the other. "It does not say water," says the young man. "It does not say land," says the oldest.'; yield '*~n They look at each other for the first time. Then all four sit down.';
    if (notes(c)) { const k = yield ['(Give everybody their money back.)', '(Keep it.)']; if (k === 0) { c.f.st_purse = 3; yield '*~n You count it out on the mat, and they help you with it.'; } else yield '*~n Nobody asks for it. The youngest looks at your bag.'; } settle(c, 'eleventh', 'moves'); } },
  // it moves
  passing({ id: 'moves_after', who: 'you', when: c => way(c, 'eleventh') === 'moves' && later(c, 'eleventh', 3), *say() {
    yield '*~n The young man lies on his stomach, next to the oldest of the three. "As long as it lies still it is land," he says. "Then I have to send a bill."'; yield '*~n "Now," she says. It has moved. He crosses it out. He has filled a whole notebook like that, and taken off his coat.'; } }),
  { id: 'miryel_moves', who: 'miryel', now: true, when: c => way(c, 'eleventh') === 'moves' && later(c, 'eleventh', 5) && !done(c), *say(c) { yield '~n A letter has come. ~t ...The first one. ~n It says on it, "To the garden, wherever it is."'; if (c.f.st_never) yield '~n It is from up there. ~w "Good morning," it says.'; } },
  { id: 'eda_moves', who: 'eda', now: true, when: c => !!c.f.st_never && ago(c, 'never') >= 2 && !done(c), *say() { yield '*~n She has put a chair on the wall, and sits there with her back to the hay.'; yield '~n Somebody has told them that they may. ~D They go while I am looking, now. ~r It is very slow. I have never had so much to do.'; } },
  // land
  passing({ id: 'pear_after', who: 'you', when: c => way(c, 'eleventh') === 'land' && later(c, 'eleventh', 4) && c.f.st_purse !== 1, *say() { yield '*~n The Seasick Pear lies at the First, tied to the Thumb. A man whom you do not know sits under it, and eats. "They were glad to be rid of it," he says.'; } }),
  { id: 'gardeners_land', who: 'you', label: 'Three people on an empty mat', when: c => way(c, 'eleventh') === 'land' && later(c, 'eleventh', 5) && !done(c), *say(c) {
    yield '*~n They sit where the pear was. "Seventy notes," says the oldest. "He did not even want to know how one ties it."'; const n = notes(c); if (n === 77) { const i = yield ['(Give them all of it. Buy it back.)', '(Give them their seventeen.)', '(Keep it.)']; if (i === 0) { c.f.st_purse = 1; c.f.st_d_purse = c.day; c.act('stair:pear_back'); yield '*~n They run. You have never seen anybody run on a mat before. It goes up and down behind them for a long time.'; return; } if (i === 1) { c.f.st_pears = 2; yield '*~n "Now we have more notes than ever," says the youngest. She takes them all the same.'; } else yield '*~n "You took the pears as well," says the youngest.'; return; }
    if (n === 17) { const i = yield ['(Give them their notes back.)', '(Keep them.)']; if (i === 0) { c.f.st_pears = 2; yield '*~n "Now we have more notes than ever," says the youngest. She takes them all the same.'; } else yield '*~n "You took the pears as well," says the youngest.'; return; }
    yield c.f.st_purse || c.f.st_pears === 1 ? '*~n "You took the pears as well," says the youngest.' : '*~n "You did not take our money," says the youngest. "We thought that this was a good sign."'; } },
  passing({ id: 'pear_home', who: 'you', when: c => c.f.st_purse === 1 && later(c, 'purse', 2), *say() { yield '*~n A pear tree goes up through the locks, past the windows of the Fifth. Three people sit under it, and wave with both hands.'; } }),
  // water
  { id: 'clerk_after', who: 'you', label: 'The new one in the rope', when: c => way(c, 'eleventh') === 'water' && later(c, 'eleventh', 5), *say(c) {
    yield '*~n In the rope, between two broad backs, walks a young man in what is left of a guild coat. "I am not heavy enough," he says. "But they have let me stay."'; const took = c.f.st_sixty === 1 && !c.f.st_purse, i = yield [took ? '(Give him the sixty notes.)' : c.f.st_sixty === 1 ? 'I took your money.' : 'You took the money back.', 'Can you not go home?'];
    yield i === 1 ? '*~n "In this coat?" he says.' : took ? '*~D "Then they would say that I had kept it," he says, and counts it back into your hand.' : c.f.st_sixty === 1 ? '*~D "That was right," he says. "I had to come back without it."' : '*~D "Yes," he says. "They counted it."'; yield '*~n There is a knock, and he leans.'; } },
  passing({ id: 'gardeners_water', who: 'you', when: c => way(c, 'eleventh') === 'water' && later(c, 'eleventh', 3), *say() { yield '*~n The three sit under their pear. The youngest throws one over to you. It is an excellent pear.'; } }),

  // ── Kilnback. You were wrong, you find it out yourself, and only you know
  /** Said once, and clearly: it was out, and what he lit it with. Without this nobody can work out what the cup means. */
  { id: 'tull_stove', who: 'tull', when: c => said(c, 'tull_page') && !done(c), *say() { yield '~s It was out, that morning. All grey. ~p WAS it out? ~s It was out.'; yield '~n So I got fire from the little stove, up in the thirteenth. That one was still warm. ~d I never asked why. ~p SIT DOWN!'; } },
  { id: 'kori_hot', who: 'kori', when: c => said(c, 'kori_page') && c.is('carried') && !done(c), *say() { yield '~n That cup, that night. It was hot. I had to change hands. ~q Why was it hot? ~n I was eight. One does not ask.'; } },
  { id: 'kiln_sheet', who: 'you', label: 'Take out the sheet', again: 'always', when: c => said(c, 'kori_page') && said(c, 'tull_page') && !way(c, 'kilnback'), *say(c) {
    yield { sheet: 'Kilnback', lines: ['The fire is ____ years old.'] }; if (!said(c, 'kiln_sheet')) { yield '@stair.tull ~p Two hundred! They come for the two hundred! ~s We live on it.'; yield '@stair.kori ~n Eleven. ~q Do you know what I would do, if it were only eleven? ~w Go to bed.'; } else yield '*~n They both look at your pencil.';
    const w = ['Eleven.', 'Two hundred.', ...(said(c, 'tull_stove') ? ['Two hundred. It was out once.'] : []), pencil], k = w[yield w]; if (k === pencil) { yield '*~n They both look at the fire again.'; return; }
    if (k.startsWith('E')) { yield '*~W You write: "Eleven."'; yield '*~n Tull puts his glasses on, for the first time, and reads it.'; settle(c, 'kilnback', 'eleven'); return; }
    if (k === 'Two hundred.') { yield '*~W You write: "Two hundred."'; yield '*~n Kori nods, and goes to look after the fire.'; settle(c, 'kilnback', 'old'); return; }
    yield '*~W You write: "Two hundred. It was out once."'; yield '@stair.tull ~s Once! ~d Very small, that word. ~p Write it SMALL!'; settle(c, 'kilnback', 'once'); } },
  passing({ id: 'kiln_after', who: 'you', when: c => later(c, 'kilnback', 4) && way(c, 'kilnback') !== 'cup' && !c.f.st_fire, *say(c) { const w = way(c, 'kilnback'); yield w === 'eleven' ? '*~n The sign of the kiln is down. Tull sits beside it, and does not shout. Kori sleeps on the logs, with one shoe on.' : w === 'old' ? '*~n Nine guests have a hand on the kiln wall, and their eyes shut. Kori sits in front of the fire, and pinches her arm.' : '*~n Eight guests have a hand on the kiln wall. The ninth wants to know about the once. "It was a damp YEAR!" shouts Tull.'; } }),
  /** On the way up to the last page at the latest, whoever has her cup looks into it. The world opens this by itself there. What it means is not said. */
  { id: 'cup', who: 'you', label: 'Look into the cup', when: c => !!c.f.st_cup && !!way(c, 'kilnback'), *say() { yield '*~n It is black inside, right down to the bottom. Water does not do that.'; yield '*~n In a crack sits a bit of charcoal.'; } },
  { id: 'cup_kori', who: 'kori', now: true, when: c => said(c, 'cup') && !c.f.st_fire, *say(c) {
    yield '~q Have you still got it? ~t Wait. You have lost it.'; const i = yield ['(Show her the inside.)', 'I still have it.']; c.f.st_fire = (i as number) + 1; c.f.st_d_fire = c.day; if (i === 1) { yield '~J I knew it! ~n No, I did not. ~q Is it any use to you?'; return; }
    yield '*~n She puts a finger in, and looks at the finger.'; yield '~n I put the red bits in the little stove. So that they should not go out. ~O And then I ran to the fire, and had nothing in it!'; yield '~J Then it IS two hundred! ~q And I did that? ~n Then I had better stay with it.'; } },
  { id: 'kori_awake', who: 'you', label: 'Look into the kiln', when: c => c.f.st_fire === 1 && way(c, 'kilnback') !== 'cup' && later(c, 'fire', 2), *say() { yield '*~n It is the middle of the night. Kori sits in front of the fire, and does not take her eyes off it. She does not ask you anything.'; } },
  /** Whoever knows better can take the page down. It is the only one besides the granaries for which that is so, and here it makes something good. */
  { id: 'kiln_down', who: 'you', label: 'Take the page down', again: 'always', when: c => said(c, 'cup') && !!way(c, 'kilnback') && way(c, 'kilnback') !== 'cup' && (c.f.st_fire === 1 || said(c, 'tull_stove')), *say(c) {
    yield '*~n Your page hangs beside the Mouth. It has become quite warm.'; yield { sheet: 'Kilnback', lines: [{ eleven: 'The fire is eleven years old.', old: 'The fire is two hundred years old.', once: 'The fire is two hundred years old. It was out once.' }[way(c, 'kilnback')!]!, '____'] }; yield '*~n There is room for one more line.';
    const i = yield ['Two hundred. One night of it in a cup.', '(Hang it up again.)']; if (i === 1) { yield '*~n You hang it up again.'; return; } yield '*~W You write: "Two hundred. One night of it in a cup."'; yield '@stair.tull ~q In a CUP? ~p In WHICH cup? ~d ...Roughly how big?'; settle(c, 'kilnback', 'cup'); } },
  { id: 'cup_after', who: 'you', label: 'Look into the kiln', when: c => way(c, 'kilnback') === 'cup' && later(c, 'kilnback', 1), *say() { yield '*~n "ROUGHLY the right one!" Tull sells cups. Whoever buys one stays for a night, and looks after the fire. Four guests sit there, and do not blink.'; yield '*~n Kori is not there. One can hear her snore, through two walls.'; } },

  // ── Halfmountain. You walk the line, and it lies where you walked. `line_need` takes the place of `lowen_page`
  { id: 'line_need', who: 'lowen', when: c => said(c, 'lowen_first') && !way(c, 'halfmountain'), *say(c) {
    yield '~n Stone left until Friday. Then thirty people go home. ~n So: a new line.'; yield '~n Always drawn by a stranger. ~F A stranger leaves again.'; yield '*~n He gives you a red cord, and pegs. "Where it lies the hill ends," he says.'; c.act('stair:cord'); } },
  { id: 'thirty', who: 'you', label: 'The people on the lowest step', when: c => said(c, 'line_need') && !way(c, 'halfmountain'), *say(c) {
    yield '*~n They sit in a row, and eat out of one pot. "The good stone is under her house," says one. "It rings." "Her soup," says another.'; const i = yield ['Where would you draw it?', 'And at the back?'];
    if (i === 0) { yield '*~n "We have to eat here tomorrow," they say, all at once.'; return; } if (c.f.st_bed) { yield '*~n "She has told you," they say.'; return; } c.f.st_bed = 1; yield '*~n "Only herbs. The stone goes tock." "It holds, if it lies as it lay in the hill." "And who writes that on a stone?"'; } },
  /** She does not speak. Whoever shows her the cord hears it. */
  { id: 'ondai_cord', who: 'you', label: 'Show her the cord', when: c => said(c, 'line_need') && !way(c, 'halfmountain'), *say(c) { yield '*~n Ondai looks at the cord. Then she fetches her mallet.'; c.act('stair:ondai_along'); } },
  { id: 'ondai_door', who: 'you', label: 'Listen', now: true, when: c => at(c, 'ring_door') && !way(c, 'halfmountain'), *say() { yield '*~n In front of her own door it rings for a long time.'; } },
  { id: 'ondai_back', who: 'you', label: 'Listen', now: true, when: c => at(c, 'ring_back') && !way(c, 'halfmountain'), *say(c) { yield '*~n Among the herbs she knocks again. Tock.'; if (c.f.st_bed) return; c.f.st_bed = 1; yield '*~n She draws an arrow on it, upwards. Then she tips her hand on its edge, and shakes her head.'; } },
  { id: 'line_done', who: 'lowen', now: true, again: 'always', when: c => said(c, 'line_need') && at(c, 'line') && !way(c, 'halfmountain'), *say(c) {
    if (at(c, 'line_house')) { yield once(c, 'line_house') ? '*~n The cord goes round her house. He looks at the birds.' : '*~n He looks at the birds.'; const i = yield ['It stays like that.', '(Pull the pegs out again.)']; if (i === 1) { c.act('stair:unpeg'); if (once(c, 'line_open')) yield '~n Line: open.'; return; } yield '~n Line received.'; yield '*~n Ondai comes out with her mallet and the pot, and shuts the door behind her.'; settle(c, 'halfmountain', 'house'); return; }
    yield '*~n The cord goes round the back. Her house stays outside.'; yield '~q And the stone? ~F The clerk cannot hear it. He has tried.'; yield { sheet: 'Halfmountain', lines: ['Stone, from the back:  ____'] };
    const w = ['Good.', 'It goes tock.', ...(c.f.st_bed ? ['(Draw an arrow, upwards.)'] : [])], k = w[yield w]; if (k[0] === '(') { yield '*~n "On every stone?" asks Lo Wen. He looks for the column. Then he makes one.'; settle(c, 'halfmountain', 'arrow'); return; }
    if (k[0] === 'I') { c.f.st_tock = 1; yield '~F There is no column for "tock". ~n Entered as "good".'; } else yield '~n Entered.'; settle(c, 'halfmountain', 'good'); } },
  { id: 'jar_after', who: 'sela', when: c => ['good', 'arrow'].includes(way(c, 'halfmountain') ?? '') && later(c, 'halfmountain', 2) && said(c, 'sela_first') && !done(c), *say() { yield '~s Min, the jar! ~n No, that was the last one. The herbs were from the quarry. ~q Does it hurt much?'; } },
  { id: 'lowen_after', who: 'lowen', now: true, when: c => !!way(c, 'halfmountain') && later(c, 'halfmountain', 5) && !done(c), *say(c) {
    const w = way(c, 'halfmountain'); if (w === 'house') yield '~n Stone: good. ~F Soup: none, since Friday.'; if (w === 'good') yield '~n Four blocks have come back from the Fifth. ~q Reason? ~F "Tock."';
    if (w === 'arrow') yield '~n Three blocks a day, not five, and paid by the block. ~F The clerk has pointed that out. They have pointed at the soup.'; } },
  /** Whoever was not let up at the First in the dark is met again here. */
  { id: 'cart_after', who: 'lowen', now: true, when: c => c.f.st_boat === 2 && said(c, 'lowen_first') && said(c, 'gate_nobody') && !done(c), *say(c) {
    yield '~n Here on Sunday, two men with a cart. ~q Who needs work? ~n On it already: five. ~F One of them small.';
    const i = yield ['Where to?', 'Did nobody stop them?']; yield i === 0 ? '~n To the salt pits. Expected back: ~F ...not entered.' : '~F No. ~n The clerk took down the names. ~D Very neatly.'; if (c.f.st_pem) yield '~D The last one was "Pem".'; } },
  passing({ id: 'fifth_after', who: 'you', when: c => ['good', 'arrow'].includes(way(c, 'halfmountain') ?? '') && later(c, 'halfmountain', 6), *say(c) {
    if (way(c, 'halfmountain') === 'arrow') { yield '*~n In the Fifth a mason turns each stone until its arrow points upwards. One points down. A boy stands next to it, with chalk on his nose.'; return; }
    yield '*~n In the Fifth stands a new kitchen, with three beams against it. "On the bill it says good," says the mason, and knocks. Tock.'; if (c.f.st_tock) yield '*~D There was no column for it.'; } }),
  { id: 'step_after', who: 'you', label: 'Sit down beside Ondai', when: c => way(c, 'halfmountain') === 'house' && later(c, 'halfmountain', 6), *say() { yield '*~n She sits on a new doorstep in the Fifth, and has her hand flat on the stone.'; yield '*~n Then somebody wants to come out. She gets up, lets them past, and sits down again.'; } },

  // ── The Twelfth is asked as at home. One more has something to say to it
  { id: 'wall_twelfth', who: 'you', label: 'Go into the yard', when: c => c.is('yard' as any) && !!c.f.st_table && said(c, 'yard') && !done(c), *say(c) {
    if (hers(c)) { yield '@suri ~q Is it you who writes down whether it is dry, up there? ~n If it is dry, I owe nothing. ~q And what does the one with the order book have then?'; const i = yield ['Nothing, either.', 'What should I write?']; yield i === 0 ? '@suri ~n Then do not write it for me.' : '@suri ~q Can you not go and look?'; }
    else { yield "@harrit ~n If it's dry up there, I don't owe anything, says Teel. ~d Don't tell me what you're going to write."; const i = yield ['Why not?', 'I do not know yet.']; yield i === 0 ? "@harrit ~n Because I'd be glad. ~d And then I'd see that one with the order book." : "@harrit ~w Good. ~n Then I don't have to be quiet about it."; } } },
];

/** What Eda sees from up there, told to the one who never knew. */
function* never(c: SC): Tell {
  c.f.st_never = 1; c.f.st_d_never = c.day; yield '*~n You tell her what Eda says. In spring the pear is at one end, and in autumn at the other, and she has never once seen it move.'; yield '~n Never? ~t ...We always wait until she has gone in. ~d We thought that it might disturb her.';
  yield '*~n Then she laughs. The whole bed goes up and down with it.'; }
