import { done, said, type SC } from './base';
import { settle, way, type Scene, type Tell } from './sheet';
import { hers } from './wall';
/** The other pages of the city, each with its own way of asking. (Order E1. Not in index.ts yet, like sheet.ts and wall.ts. They take the place of what the people say about their pages now.)
 *
 * first: you hold the gate for a day, and what you did is the page. sixth: you may leave the line white. ninth: it is printed already, and you have paint for two lines.
 * eleventh: somebody pays you for a word. kilnback: you were wrong, and only you know. halfmountain: the hill ends where your pencil went. twelfth: as at home, and one more has something to say to it.
 *
 * The First, the Sixth, the Ninth and Halfmountain are done with hands and feet: turn, carry, climb, wait, paint, draw. No player hears more than 250 words in any of them (a test counts), and it stays that way.
 * None of these pages ends on a sum of years. That belongs to the Warm Wall. */

/** What these scenes ask the world, beside base.ts and wall.ts.
 * The gate itself writes down what the hands did: `st_g1` to `st_g3`, who went up first, second and last (1 the onions, 2 the chair, 3 the sheets); `st_boat`, whether the boat without a lamp was let up (1) or was still there when it got light (2).
 * The pencil on the hill does the same: an answer in brackets there is a line that the player draws. */
export const ASK = {
  gate_day: 'you are the gate of the First today, and three are waiting', gate_shut: 'all three have gone up, and it is evening', gate_dark: 'it is dark on that day, before the bell says twelve, and you are still at the gate',
  rung: 'you have filled the bucket, carried it up, and rung one hour', later: 'at least five days have gone by since this page was settled, or this line was drawn',
} as const;
const at = (c: SC, q: keyof typeof ASK) => c.is(q as any);
/** Some days after a page. The world keeps the day of every answer. */
const later = (c: SC, page: string) => !!way(c, page) && at(c, 'later');
const LOAD = ['', 'the onions', 'the chair', 'the sheets'], pencil = '(Put the pencil away.)';
/** The page of the Ninth, as she printed it. Whoever came in the boat sleeps in the loft now. */
export const LINES = (c: SC) => ['The white water runs into the street, and everybody further down itches.', `In the loft sleep ${c.f.st_boat === 1 ? 'twenty-four' : 'nineteen'} people.`, 'There are four million notes.', 'When somebody knocks, the printer goes out at the back.'];
const gone = (c: SC, n: number) => !!(Number(c.f.st_paint ?? 0) & (1 << n));

export const scenes: Scene[] = [
  // ── The First. Decided with the hands: nobody asks you anything
  { id: 'kip_away', who: 'kip', when: c => c.is('gate1') && said(c, 'kip_first') && !c.f.st_gate, *say(c) {
    yield "~J I've got to go up to Nesu's, this belt's too small, I've GROWN, so today YOU'RE the gate!"; yield "~p And don't explain anything, if you explain it they never stop, just open it!"; c.f.st_gate = 1; c.act('stair:gate_day'); } },
  { id: 'gate_onions', who: 'ilo', now: true, when: c => at(c, 'gate_day'), *say() { yield "~s Grain! ~d It's onions. ~s But they're SOFT! Tomorrow they're soup!"; } },
  { id: 'gate_chair', who: 'you', label: 'The woman with the chair', when: c => at(c, 'gate_day'), *say() { yield '*~n She has brought her own chair, and sits on it. "My sister\'s on the Third. She isn\'t well," she says. "But I can wait."'; } },
  { id: 'gate_sheets', who: 'you', label: 'The two with the tub', when: c => at(c, 'gate_day'), *say() { yield '*~n Two men from the baths, with forty wet sheets. They point at the sheets, and then at the sun.'; } },
  { id: 'gate_evening', who: 'kip', now: true, when: c => at(c, 'gate_shut') && !way(c, 'first'), *say(c) {
    const [a, b, d] = [c.f.st_g1, c.f.st_g2, c.f.st_g3].map(n => LOAD[Number(n)]); yield '*~n She has written it all into the log.'; yield { sheet: 'Wetfoot, the First', lines: [`First: ${a}.`, `Then: ${b}.`, `Then: ${d}.`] };
    yield "~J That's an ORDER, that's a proper order, I'll hang it up, and then nobody has to shout!"; const i = yield ['It was only for today.', 'Hang it up.']; yield i === 0 ? "~q Isn't it always today?" : "~p It's up already!"; settle(c, 'first', ['', 'onions', 'chair', 'sheets'][Number(c.f.st_g1)]); } },
  { id: 'gate_boat', who: 'you', label: 'A boat without a lamp', now: true, when: c => at(c, 'gate_dark') && !c.f.st_boat, *say() { yield '*~n Four men, and somebody small, under a blanket. "Nobody," says the one in front. "Nobody, five."'; } },
  { id: 'gate_through', who: 'you', label: 'The boat goes up', now: true, when: c => at(c, 'gate_dark') && c.f.st_boat === 1, *say() { yield '*~n As they go past the blanket turns its head, and looks at you.'; } },
  { id: 'gate_nobody', who: 'kip', now: true, when: c => !!c.f.st_boat && said(c, 'gate_boat') && !at(c, 'gate_dark'), *say(c) {
    yield '~q Did Nobody come?'; if (c.f.st_boat === 1) { const i = yield ['Write "Nobody, five".', 'Write: four men, and somebody small.']; c.f.st_wrote = (i as number) + 1; yield i === 0 ? "~j I've got a whole page of him by now!" : "~D But that's not what he's called. ~n All right, it was your day."; return; }
    const i = yield ['Yes. I left it shut.', 'No.']; yield i === 0 ? '~D But I always open for Nobody.' : "~O But his boat's here!"; yield '*~n In the mud beside the gate are the two lines of a cart.'; } },
  /** An order is an order. Everybody learns it, and everybody wants to be what goes first. */
  { id: 'order_after', who: 'you', label: 'Look at the queue', when: c => later(c, 'first') && !done(c), *say(c) {
    const g = Number(c.f.st_g1); if (g === 1) yield '*~n On every boat at the gate it says "GRAIN". There are goats on one of them.'; if (g === 3) yield '*~n Everybody at the gate has poured a bucket over their things. Whatever drips goes first.';
    if (g === 2) { yield '*~n At the gate stand eleven chairs, and on each of them sits somebody who is quite well.'; yield '*~n Behind them sits the woman with the chair. "The first time I was the first one," she says.'; } } },
  { id: 'chair_again', who: 'you', label: 'The woman with the chair', when: c => later(c, 'first') && c.f.st_g1 !== 2, *say(c) { yield c.f.st_g2 === 2 ? '*~n At the Third stand two chairs, side by side. The woman is folding a blanket. "She still knew me," she says.' : '*~n The chair stands at the Third, in front of a closed shutter. "I said that I could wait," says the woman.'; } },
  { id: 'ilo_soft', who: 'ilo', now: true, when: c => !!way(c, 'first') && c.f.st_g3 === 1 && !at(c, 'gate_shut') && !done(c), *say() { yield "~d They were soft. I've thrown them in. ~n It took me until it was dark."; } },

  // ── The Sixth. You may leave it white. Nobody is for it, and nobody is against it
  { id: 'gant_try', who: 'gant', when: c => said(c, 'gant_page') && !done(c), *say(c) { yield '~q Can you carry? ~n Then carry.'; yield '*~n He puts the loop over your shoulder, sits down on the stair, and is asleep before the bucket is full.'; c.act('stair:ring_one'); } },
  { id: 'gant_rung', who: 'gant', now: true, when: c => at(c, 'rung') && said(c, 'gant_try'), *say() { yield '~n That was four. ~q Who did that?'; yield '*~n You show him your hands.'; yield '~n Good. ~s Do not tell anybody. If they know, they come up here and help.'; } },
  { id: 'sixth_sheet', who: 'imrae', when: c => said(c, 'gant_page') && !way(c, 'sixth'), *say(c) {
    yield '*~n He is hanging the finished pages on the wall by the Twelve Handles. One is not finished.'; yield { sheet: 'Hourwater, the Sixth', lines: ['The Hour Bell is rung by:  ____'] };
    yield '~n It says on the plate that it rings by itself, and I have always thought that people sleep well with that. ~w It is a fine morning, by the way.';
    const i = yield ['Gant.', 'It rings by itself.', pencil]; yield i === 0 ? '*~W You write: "Gant."' : i === 1 ? '*~W You write: "Itself."' : '*~n You put the pencil away. He waits for a little. Then he hangs it up as it is.'; settle(c, 'sixth', ['gant', 'self', 'white'][i as number]); } },
  { id: 'wall_white', who: 'you', label: 'Look at the white line', when: c => way(c, 'sixth') === 'white' && at(c, 'later'), *say() { yield '*~n Seven people stand in front of it. "It has been forgotten," says one. "It has been left out," says another. "One could just go up and look," says a boy.'; } },
  { id: 'gant_after', who: 'gant', now: true, when: c => later(c, 'sixth') && !done(c), *say(c) {
    const w = way(c, 'sixth');
    if (w === 'white') { yield '~n There were people on my stair, with a lamp. They wanted to see who it is. ~n I was asleep.'; const i = yield ['I left it white.', 'What did they do?']; yield i === 0 ? '~n You knew who it was. ~n You could have asked me.' : '~n I do not know. There was a coat on me. It is not mine.'; }
    if (w === 'gant') { yield '~n Six people come up now. They pull the bucket, two at a time, and talk. ~n This morning it rang five at half past four.'; const i = yield ['Then you can sleep.', 'Show them how it is done.']; yield i === 0 ? '~n I lie there, and count, and they get it wrong.' : '~n They say, you sit down. ~n So I sat down.'; }
    if (w === 'self') { yield '~n I slept. From five until seven. It did not ring six.'; yield '~n There was a boat at the lock, with the midwife in it. They waited for the bell. It rings by itself, it says.'; const i = yield ['Is the child well?', 'That was me.']; yield i === 0 ? '~n The child is.' : '~q What? ~n No. I was asleep. ~n There is a string on my foot now, and the bucket is on the other end.'; } } },

  // ── The Ninth. It is printed already, and it is true. `paint`: how many lines there is paint for; what comes back are the lines that are gone
  { id: 'ninth_sheet', who: 'nesu', when: c => said(c, 'nesu_first') && !way(c, 'ninth'), *say(c) {
    yield '~n First I wrote down what there is. Then I printed it. ~D Then I read it.'; yield '~n If they read the first line, the mill stands still. If they read the second, somebody comes with a key.'; yield '*~n She gives you a brush, and a pot of white. It is enough for two lines.';
    const p = (yield { sheet: 'Paperwater, the Ninth', lines: LINES(c), paint: 2 }) as number[]; c.f.st_paint = p.reduce((s, n) => s + (1 << n), 0); settle(c, 'ninth', p.length ? [...p].sort().map(n => 'wlnk'[n]).join('') : 'all');
    yield p.length ? '~n Then it dries. ~n From the back one can still read it. Nobody looks from the back.' : '~n Then it goes out as it is.';
    if (c.page('magpie')) { yield '*~D On her shelf stands a printing block that you know. The beach, the ship, the door.'; yield '~n That came with the post. I print what comes.'; } } },
  { id: 'mill_after', who: 'you', label: 'Look at the mill', when: c => later(c, 'ninth') && !gone(c, 0), *say() { yield '*~n The Stamper stands still. Forty people stand in front of the gate in their aprons. They have come at the usual time.'; } },
  { id: 'baths_after', who: 'you', label: 'The man at the baths', when: c => later(c, 'ninth') && gone(c, 0), *say() { yield '*~n He has a red neck, and your page in his hand. "There is nothing in here about the water," he says. "So it must be us."'; } },
  { id: 'loft_after', who: 'you', label: 'Look up at the loft', when: c => later(c, 'ninth'), *say(c) {
    yield gone(c, 1) ? '*~n A ladder lies there, broken. "Nobody sleeps up there, says the watch," says a girl. "So nobody came. My father lay here until it was light."' : '*~n They are all sitting under the loft, on their bedding. There is a new lock on the door. "It was on the page," says a girl. "That we sleep there."';
    if (c.f.st_boat === 1) yield '*~n One blanket you know. It turns its head.'; } },
  { id: 'notes_after', who: 'imrae', now: true, when: c => later(c, 'ninth') && !done(c), *say(c) { yield gone(c, 2) ? '~n There is a line missing on the page of the Ninth, and eleven people have asked me today which one it was.' : '~n Somebody has asked me how much water four million notes would be, and I said, "A good deal", and he has sat down to work it out.'; } },
  { id: 'nesu_after', who: 'nesu', now: true, when: c => later(c, 'ninth') && !gone(c, 3) && !done(c), *say() { yield '~n They knock at the back now.'; } },

  // ── The Eleventh. Somebody pays you, and says for what
  { id: 'guild', who: 'you', label: 'The young man on the mat', when: c => said(c, 'miryel_first') && !way(c, 'eleventh'), *say(c) {
    yield '*~n He wears a guild coat, and is careful not to look at the water. He puts sixty notes down on the mat. "For one word," he says. "Land."'; yield '*~n "Then they are in the guild, and have to pay," he says. "And if it says water, I do not need to come home. They have told me that."';
    const i = yield ['(Take the money.)', '(Leave it there.)']; c.f.st_sixty = (i as number) + 1; yield i === 0 ? '*~n He counts it into your hand, and then he counts it again.' : '*~n He leaves it there, too. In the end he picks it up, note by note.'; } },
  { id: 'gardeners', who: 'you', label: 'Three people behind the pear', when: c => said(c, 'guild') && !way(c, 'eleventh'), *say(c) {
    yield '*~n They have waited until he was gone. They put down seventeen notes, and a basket of pears. "Water," says the oldest. "It is all that we have."'; yield '*~n "If it says land, we have to sell the pear," she says. "It is the only thing that anybody would buy."';
    const i = yield ['(Take it.)', '(Leave it there.)']; c.f.st_pears = (i as number) + 1; yield i === 0 ? '*~n They thank you. All three of them do.' : '*~n "It is not enough," says the youngest to the others. "I told you."'; } },
  { id: 'eleventh_sheet', who: 'you', label: 'Take out the sheet', again: 'always', when: c => said(c, 'gardeners') && !way(c, 'eleventh'), *say(c) {
    yield { sheet: 'Greenlid, the Eleventh', lines: ['This is:  ____'] }; yield '*~n The mat that you stand on goes down by a finger, and comes up again.'; const i = yield ['Land.', 'Water.', pencil]; if (i === 2) { yield '*~n All over the mats people go on weeding, very slowly.'; return; }
    yield i === 0 ? '*~W You write: "Land."' : '*~W You write: "Water."'; settle(c, 'eleventh', i === 0 ? 'land' : 'water'); } },
  { id: 'pear_after', who: 'you', label: 'Look at the tree on the raft', when: c => way(c, 'eleventh') === 'land' && at(c, 'later'), *say(c) { yield '*~n The Seasick Pear lies at the First, tied to the Thumb. A man whom you do not know sits under it, and eats. "They were glad to be rid of it," he says.'; if (c.f.st_pears === 1) yield '*~D You still have two of their pears in your bag.'; } },
  { id: 'miryel_gap', who: 'miryel', now: true, when: c => way(c, 'eleventh') === 'land' && at(c, 'later') && !done(c), *say() { yield '~n It lay over there. ~t ...The others have moved up. ~n ...One does not see it.'; } },
  { id: 'clerk_after', who: 'you', label: 'The new one in the rope', when: c => way(c, 'eleventh') === 'water' && at(c, 'later'), *say(c) {
    yield '*~n In the rope, between two broad backs, walks a young man in what is left of a guild coat. "I am not heavy enough," he says. "But they have let me stay."'; const took = c.f.st_sixty === 1, i = yield [took ? '(Give him the sixty notes.)' : 'You took the money back.', 'Can you not go home?'];
    yield i === 1 ? '*~n "In this coat?" he says.' : took ? '*~D "Then they would say that I had kept it," he says, and counts it back into your hand.' : '*~D "Yes," he says. "They counted it."'; yield '*~n There is a knock, and he leans.'; } },

  // ── Kilnback. You were wrong, you find it out yourself, and only you know
  { id: 'tull_stove', who: 'tull', when: c => said(c, 'tull_page') && !done(c), *say() { yield '~p So I lit it again! From the little stove, up in the thirteenth! ~s That one was still warm. ~d I never asked why. ~p SIT DOWN!'; } },
  { id: 'kori_hot', who: 'kori', when: c => said(c, 'kori_page') && c.is('carried') && !done(c), *say() { yield '~n That cup, that night. It was hot. I had to change hands. ~q Why was it hot? ~t Wait. I was eight. One does not ask.'; } },
  { id: 'kiln_sheet', who: 'you', label: 'Take out the sheet', again: 'always', when: c => said(c, 'kori_page') && said(c, 'tull_page') && !way(c, 'kilnback'), *say(c) {
    yield { sheet: 'Kilnback', lines: ['The fire is ____ years old.'] }; if (!said(c, 'kiln_sheet')) { yield '@stair.tull ~p Two hundred! They come for the two hundred! ~s We live on it.'; yield '@stair.kori ~n Eleven. ~q Do you know what I would do, if it were only eleven? ~t Wait. Go to bed.'; } else yield '*~n They both look at your pencil.';
    const i = yield ['Eleven.', 'Two hundred.', pencil]; if (i === 2) { yield '*~n They both look at the fire again.'; return; } yield i === 0 ? '*~W You write: "Eleven."' : '*~W You write: "Two hundred."'; yield i === 0 ? '*~n Tull puts his glasses on, for the first time, and reads it.' : '*~n Kori nods, and goes to look after the fire.'; settle(c, 'kilnback', i === 0 ? 'eleven' : 'old'); } },
  { id: 'kiln_after', who: 'you', label: 'Look into the kiln', when: c => later(c, 'kilnback') && !c.f.st_fire, *say(c) { yield way(c, 'kilnback') === 'eleven' ? '*~n The sign is down. Tull sits beside it, and does not shout. Kori sleeps on the logs, with one shoe on.' : '*~n Nine guests have a hand on the wall, and their eyes shut. Kori sits in front of the fire, and pinches her arm.'; } },
  /** On the way up to the last page at the latest, whoever has her cup looks into it. The world opens this by itself there. */
  { id: 'cup', who: 'you', label: 'Look into the cup', when: c => !!c.f.st_cup && !!way(c, 'kilnback'), *say(c) {
    yield '*~n It is black inside, right down to the bottom. Water does not do that. In a crack sits a bit of charcoal.'; yield said(c, 'tull_stove') ? '*~D The little stove was still warm, said Tull. He never asked why.' : '*~D She was eight, and she ran with it, that night.';
    yield way(c, 'kilnback') === 'eleven' ? '*~D So she had carried fire in it first. It never went out. You have written eleven.' : '*~D So she had carried fire in it first. It never went out. You wrote two hundred to be kind, and it is true.'; } },
  { id: 'cup_kori', who: 'kori', now: true, when: c => said(c, 'cup') && !c.f.st_fire, *say(c) {
    yield '~q Have you still got it? ~t Wait. You have lost it.'; const i = yield ['(Show her the inside.)', 'I still have it.']; c.f.st_fire = (i as number) + 1; if (i === 1) { yield '~J I knew it! ~n No, I did not. ~q Is it any use to you?'; return; }
    yield '*~n She puts a finger in, and looks at the finger.'; yield '~n I put the red bits in the little stove. So that they should not go out. ~O And then I ran to the fire, and had nothing in it!'; yield '~J It is two hundred! ~q And I did that? ~n Then I had better stay with it.'; } },
  { id: 'kori_awake', who: 'you', label: 'Look into the kiln', when: c => c.f.st_fire === 1 && at(c, 'later'), *say() { yield '*~n It is the middle of the night. Kori sits in front of the fire, and does not take her eyes off it. She does not ask you anything.'; } },

  // ── Halfmountain. You draw it again and again. `line1` takes the place of `lowen_page`: ten years for one cut would not go with a hill that ends, a week later, where your pencil went
  { id: 'line1', who: 'lowen', when: c => said(c, 'lowen_first') && !way(c, 'halfmountain') && !c.f.st_cut, *say(c) { yield '~n Still standing on it: herbs, one bench, one house. ~n Next line: open. ~F Open since the spring.'; yield '~n Line drawn: work for thirty people. Line not drawn: thirty people sent home. ~q Pencil: ready?'; yield* cut(c, 1, '(Draw it round the slope with the herbs.)'); } },
  { id: 'line2', who: 'lowen', now: true, when: c => c.f.st_cut === 1 && at(c, 'later') && !way(c, 'halfmountain'), *say(c) { yield '*~n The hill ends exactly where your pencil went.'; yield '~n Slope: gone. ~F Smell of herbs: still here, in the mornings. ~n Next line: wanted.'; yield* cut(c, 2, '(Draw it round the bench.)'); } },
  { id: 'line3', who: 'lowen', now: true, when: c => c.f.st_cut === 2 && at(c, 'later') && !way(c, 'halfmountain'), *say(c) { yield '~n Bench: gone. Thirty people: eat standing up. ~n Next line: wanted.'; yield '*~n There is one place left for it. Ondai stands there, in front of her door. She does not point at anything.'; yield* cut(c, 3, '(Draw it round her house.)'); } },
  { id: 'jar_after', who: 'sela', when: c => Number(c.f.st_cut) >= 1 && at(c, 'later') && said(c, 'sela_first') && !done(c), *say() { yield '~s Min, the jar! ~n No, that was the last one. The herbs were from up there, from the quarry. ~q Does it hurt much?'; } },
  { id: 'pits_after', who: 'lowen', now: true, when: c => later(c, 'halfmountain') && way(c, 'halfmountain') !== 'gone', *say(c) {
    yield '~n Here on Sunday: two men with a cart. ~q Asked: who needs work. ~F Gone with them: eleven.'; if (c.f.st_boat === 2) yield '~n On the cart already: five. ~F One of them small.';
    const i = yield ['Where to?', 'Did nobody stop them?']; yield i === 0 ? '~n To: the salt pits. Expected back: ~F ...not entered.' : '~F No. ~n The clerk took down the names. ~D Very neatly.'; } },
  { id: 'step_after', who: 'you', label: 'Sit down beside Ondai', when: c => way(c, 'halfmountain') === 'gone' && at(c, 'later'), *say() { yield '*~n She sits on a new doorstep in the Fifth, and has her hand flat on the stone.'; yield '*~n Then somebody wants to come out. She gets up, lets them past, and sits down again.'; } },

  // ── The Twelfth is asked as at home. One more has something to say to it
  { id: 'wall_twelfth', who: 'you', label: 'Go into the yard', when: c => c.is('yard' as any) && !!c.f.st_table && said(c, 'yard') && !done(c), *say(c) {
    if (hers(c)) { yield '@suri ~q Is it you who writes down whether it is dry, up there? ~n If it is dry, I owe nothing. ~q And what does the one with the order book have then?'; const i = yield ['Nothing, either.', 'What should I write?']; yield i === 0 ? '@suri ~n Then do not write it for me.' : '@suri ~q Can you not go and look?'; }
    else { yield "@harrit ~n If it's dry up there, I don't owe anything, says Teel. ~d Don't tell me what you're going to write."; const i = yield ['Why not?', 'I do not know yet.']; yield i === 0 ? "@harrit ~n Because I'd be glad. ~d And then I'd see that one with the order book." : "@harrit ~w Good. ~n Then I don't have to be quiet about it."; } } },
];

/** The line, or none. The world cuts the hill as far as `st_cut`. */
function* cut(c: SC, n: number, line: string): Tell {
  const i = yield [line, '(Draw nothing.)']; if (i === 0) { c.f.st_cut = n; c.act(`stair:cut${n}`); yield '~n Line: received.'; if (n === 3) { yield '*~n Ondai goes in, and comes out with her mallet and a pot. She shuts the door behind her.'; settle(c, 'halfmountain', 'gone'); } return; }
  yield '~n Line: none. ~F Thirty people: sent home.'; settle(c, 'halfmountain', `stop${n - 1}`); }
