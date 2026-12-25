import { W, asks, by, deed, done, pieces, said, type Beat, type Idle } from './base';
/** The First and the Fourth.
 * Kip says everything in one breath, with commas. Ilo sells: long lists, sums, grudges.
 * Sela gives orders with dough in her hands, and never says "I", until it is about the eggs. */

export const beats: Beat[] = [
  // ── Kip
  { id: 'kip_first', who: 'kip', when: () => true, *say(c) {
    c.learn('s_thumb'); c.learn('s_yesno');
    yield c.is('hauled') ? '~J You came up on the ROPE, I saw you, everybody saw you, you have a red shoulder, that goes away, you have to put butter on it!' : '~j You came by the ROAD, I saw you, you stopped at the Bench for ages, everybody does, it is because of the top one, it is all right, you can look.';
    yield '~p That is the Thumb, you tie boats to it, and those two tubs are Yes and No, one goes up and the other goes down, and this is my basket.';
    yield `*~n It is a basket for carrying on the back. There is a loop of hauling rope on it, worn dark. She keeps her cranks in there.`; yield `*~n She takes out the newer one, a ${W.crank}, and gives it to you with both hands.`;
    yield '~p Arrow up lets water in, arrow down lets water out, and if you let go half way it hits you in the chin.'; deed(c, 'lend_windle'); c.f.st_windle = 1;
    yield* asks([['What do the marks mean?', ['~j Fish is low, hand is standing, bird is high, so up is fish hand bird, and down is bird hand fish, and do not put your foot there!', ...(c.ally === 'dao' ? ['@dao ~O Fish. Hand. Bird. ~W I can read that.', '~q Everybody can read that, that is what it is FOR.', '*~n Dao reads the whole post, from the bottom to the top, and then once more for pleasure.'] : [])]], ['Where is the basket from?', ['~t I came up the gorge in it, when I was very small, I do not remember it, they set me down here and I stayed.']]], 'Which gate is first?');
    yield '~J That one, that one, I am not going to say anything! ~S You are holding it upside down!'; } },
  { id: 'kip_wick', who: 'kip', when: c => c.ally === 'wick' && said(c, 'kip_first'), *say() { yield '@wick ~q How far does it go if you throw it?'; yield '~t Twenty steps, but I am not allowed to say how I know, how far does YOURS go?'; yield "@wick ~p Forty. ~d It doesn't open anything, though."; yield '*~n They look at each other\'s brass for some time.'; } },
  { id: 'kip_gate', who: 'kip', when: c => c.is('gate1') && said(c, 'kip_first'), *say() {
    yield '~J You did a gate, you did a whole gate, you were slower than me the first time, but I was six!'; yield '~p And when you come to one that is shut you bang on it, like this, they teach you that before they teach you the water.';
    const i = yield ['Why?', '(Bang on it.)']; if (i === 0) yield '~t So that they hear you, everybody always says louder, louder, I do not know why, that is just how you learn it.'; else yield '*~n It rings all the way up the wall. Three streets further up somebody shouts that they have heard.'; } },
  { id: 'kip_page', who: 'kip', when: c => said(c, 'kip_first'), *say(c) {
    c.hear('first', 'a'); yield '~p Grain goes up, and people go up, and they all want the same gate at the same time, and then they shout, and nobody asks ME whose turn it is.';
    yield '~t And at night nobody wants it, I sit here until midnight, just the gate and me, and I write it down anyway, it is in the log, you can look, it is very neat.'; } },
  { id: 'kip_log', who: 'you', at: [327, -1420], label: 'Look into the lock log', when: c => said(c, 'kip_first'), *say(c) { yield '*~n By day every line is full, and most of them have been crossed out by somebody who wanted to go first.'; yield '*~n From supper to midnight there is one word on every line. "Nobody. Nobody. Nobody. Cat. Nobody."'; c.clue('log'); } },
  { id: 'kip_top', who: 'kip', when: c => said(c, 'eda_meadow') && said(c, 'kip_page') && !done(c), *say() { yield '~j Were you at the top, did she let you roll down the hill, she lets me, and she counts, out loud, and then I am at the bottom and she is still counting.'; } },
  { id: 'kip_corks', who: 'kip', when: c => c.is('gate1') && said(c, 'kip_page'), *say() { yield '~p The belt is so that I float, Nesu gave it to me, from the print shop, and she did it up herself, and then she undid it, and did it up again.'; } },
  { id: 'kip_bell', who: 'kip', when: c => said(c, 'kip_first') && said(c, 'gant_first') && !c.f.st_table, *say(c) {
    c.hear('sixth', 'b'); c.learn('s_lily'); yield '~t If you sit on the Lily at three in the night, which I do not do, there is a man in the bell house pulling up buckets, so it does not ring by itself.';
    const i = yield ['What would you print?', 'Did you ask him?']; yield i === 0 ? '~p That he can go to bed, can you print a bed?' : '~s I did, and he said, "Tuesday."'; } },
  { id: 'kip_bell2', who: 'kip', when: c => !!c.f.st_table && said(c, 'kip_first') && !said(c, 'kip_bell'), *say(c) { c.hear('sixth', 'b'); c.learn('s_lily'); yield done(c) === 'seal' ? '~t It rings by itself now, really by itself, and if you sit on the Lily at three in the night you can see him, he stands next to it and waits.' : '~t If you sit on the Lily at three in the night, which I do not do, you can see him pulling up buckets, and now he does it without his gloves.'; } },
  { id: 'kip_fin', who: 'kip', when: c => said(c, 'kip_first') && !!c.f.fin, *say(c) { yield '~q Is it true you wrote on the atlas, with your HAND, on the real one?'; yield ['', '~t Nine hundred times, and all of them the same, I would have done a different fish on every one.', '~t And then you gave the pages back, to the people who LIVE there, good, that is good.', '~t And then you just stopped, I never stop, I do not know how you do it.'][+c.f.fin]; } },
  { id: 'kip_night', who: 'kip', when: c => c.night && said(c, 'kip_page') && !c.f.st_table, *say() { yield '~w The locks sleep from midnight to six, but the stairs never close, you can always, always get through on the stairs, it says "always" on the wall.'; } },

  // ── Ilo. He is the one who pays for the last page.
  { id: 'ilo_first', who: 'ilo', when: () => true, *say(c) {
    c.hear('first', 'b'); c.learn('s_ladle'); yield '~s I have been next since Tuesday. ~n A wedding went before me. A load of chalk. A man with a cupboard. My own cousin. ~y He waved.';
    const i = yield ['Why do you not just go?', 'What are you waiting with?']; yield i === 0 ? '~s Because there is an order, and nobody can tell me what it is. Write it down. In ink. Whose turn it is.' : '~n Seven tons of onions. ~s So write it down. In ink. Whose turn it is.';
    yield '~w Have some soup, over there, under the Ladle. It is hot.'; } },
  { id: 'ilo_purse', who: 'ilo', when: c => said(c, 'ilo_first') && !!c.f.st_asked && !done(c) && !c.is('stone_up'), *say(c) {
    yield `*~n He takes off the wide tray he wears for a hat. It has a second bottom, and it is full of ${W.note}s.`; yield '~j Three hundred and ninety. At four hundred she is mine. The barge. ~n Nine years.';
    const i = yield ['Have you read the small line?', 'What will you do then?']; yield i === 0 ? '~n Everybody has. You fold it, so that it is on the inside.' : '~n The same. ~w But I will do it sitting down.';
    yield '~q That page you have there, about the top one. You are not going to write anything on that, are you?'; yield '*~n He puts the tray back on, with both hands.'; } },
  { id: 'ilo_harbour', who: 'ilo', when: c => said(c, 'ilo_first') && !!c.page('harbour'), *say(c) { yield by(c, 'harbour', '~q Port Vigilance, it says on your map? ~r It sounds like something for a cough.', '~w Saltlantern, it says on your map. ~t My gran called it that.', '~t Halfway, it says on your map. ~q To where?')!; } },
  { id: 'ilo_magpie', who: 'ilo', when: c => said(c, 'ilo_first') && !!c.page('magpie'), *say(c) { yield by(c, 'magpie', '~y That wreck in the delta, everybody sells there now, since it is on your map. I stood in a queue. In a ship. For noodles.', '~p Only a wreck, your map says. ~r Of course. I bought this hat in it.', '~p Two doors, your map says, for one den of thieves. ~n I have used both.')!; } },

  // ── Sela
  { id: 'sela_first', who: 'sela', when: () => true, *say(c) {
    c.learn('s_warm'); c.learn('s_aunts'); yield '~s Sit. Not there, that is the inside of the Warm Wall. There. ~w Eat.'; yield '*~n The bread is as wide as a tray. You tear it. There does not seem to be a knife in the house.';
    if (c.is('hauled')) { yield '~s Shoulder. ~n Show.'; yield '*~n She puts something on it out of a jar, where the loop was. She knows exactly how wide a loop is.'; }
    yield '~n Those over there with the hats are the Aunts. Flour comes from there. ~s Hold this. ~n And the grain for it comes up on the rope.';
    yield '~n They used to sing, coming up. The bread went in when they were at the bridge. ~D Now it goes in by the bell.'; } },
  { id: 'sela_page', who: 'sela', when: c => said(c, 'sela_first'), *say(c) {
    c.hear('fourth', 'a'); c.learn('s_gap'); yield '~n Eight granaries, on the map. ~s Hold this. ~n Five, if you look. ~s Not so tight, it is dough.'; yield '~n Where the three were, that is the Polite Gap. People walk round it. ~s Give it here.';
    const i = yield ['What happened to them?', 'Which number do you want?']; yield i === 0 ? '~n Fire. ~s You have flour on your nose.' : c.f.st_table ? '~n Five. ~w They have asked, now.' : '~n Five. ~D Then somebody will ask about the three.'; } },
  { id: 'sela_flame', who: 'sela', now: true, when: c => c.is('flame') && said(c, 'sela_first'), *say(c) { yield '~S Out. ~s Put it out, or leave it on the quay. Ten paces from flour. No matter who you are.'; if (c.ally === 'hanzei') { yield '@hanzei ~n It is out.'; yield '~w Not you, love. ~D Everybody.'; } else yield '*~n It is out before you have understood her. She did it with her bare hand.'; } },
  { id: 'sela_toll', who: 'sela', when: c => said(c, 'sela_first') && !!c.page('tollgate'), *say(c) { yield by(c, 'tollgate', '~n The flour for the north goes through that tunnel of yours now. ~s Pass the salt. ~n It comes out smelling of chalk.', '~n No tunnel on your map. So the flour goes over the top, in the snow. ~s More salt.', '~n The carts have to stop at your tunnel for lessons. ~s Take these along. ~p One is for the mule.')!; } },
  { id: 'sela_toast', who: 'sela', when: c => said(c, 'sela_page') && c.is('toast'), *say() {
    yield '~q You are from the delta? What do they eat, down there?'; const i = yield ['Noodles, mostly.', 'They say that the river smelled of toast once.'];
    if (i === 0) { yield '~q With bread?'; yield '*~n You have to say no.'; return; } yield '*~n She stops. You have not seen her stop before.'; yield '~d Did they like it?';
    const j = yield ['They still talk about it.', 'Very much.']; yield j === 0 ? '~D ...Good.' : '~D ...Good. ~s Eat.'; } },
  { id: 'beams', who: 'you', at: [502, -1778], label: 'Look at the floor of the basin', when: c => c.is('low4'), *say(c) {
    yield '*~n Three round floors, side by side, under the mud. The beams on them are black, and light as biscuits.'; yield '*~n Between them the grain has run together like glass. You can still see each corn.'; yield '*~t In the glass, where a door may have been, is a lamp. It is the small kind that one carries from the oven to the store.';
    if (c.ally === 'wick') yield '@wick ~q Why is nobody getting the lamp out?'; if (c.ally === 'dao') yield '@dao ~n Leave it in. ~s I would not want to be the one who brings it up.'; c.clue('floor'); c.f.st_beams = 1; } },
  { id: 'sela_lamp', who: 'sela', when: c => said(c, 'beams') && said(c, 'sela_page') && !c.f.st_table, *say() {
    yield '~n There is black on your knees. ~s Stand still.'; yield '*~n She brushes it off. She does not ask where you have been.'; const i = yield ['There is a lamp down there.', 'It will come off.'];
    yield i === 0 ? '*~n She goes on brushing. The knee has been clean for some time.' : '~n No.'; } },
  { id: 'sela_cake', who: 'sela', when: c => said(c, 'eda_cake') && said(c, 'sela_page') && !c.f.st_table, *say() { yield '~q You have been up there, to her? ~n Did she say anything? ~D About a cake?'; const i = yield ['That it was dry.', 'That you saved her a piece.', 'Nothing.']; yield i === 0 ? '~D I forgot the eggs.' : i === 1 ? '~s You are a bad liar. Eat.' : '~n No. ~s Hold this.'; } },
  /** The invitation. She asks nobody whether they want to. */
  { id: 'sela_buns', who: 'sela', now: true, when: c => pieces(c) && said(c, 'eda_meadow') && said(c, 'sela_first') && c.is('hauled') && !c.f.st_table, *say(c) {
    yield '*~n You put them on her table: half a tile, a page out of a ledger, a sheet of pencil. She dries her hands, and then she does not touch them.';
    yield '~n Four people have to see this. ~s Tonight, after the last bell. There will be buns. Nobody says no to a bun.'; const i = yield ['Who will come?', 'Will you be all right?'];
    yield i === 0 ? '~n The weighmaster. The bell. The girl who prints. ~D And her from the top, if her knees will do it.' : '*~n She has begun to knead something. It is not clear what it is going to be.'; deed(c, 'send_buns'); } },
  { id: 'sela_wait', who: 'sela', again: 'always', when: c => said(c, 'sela_buns') && !c.f.st_table, *say() { yield '~s After the last bell. ~n Not yet. ~s Mind the tray.'; } },
];

export const idle: Record<string, Idle> = {
  kip: c => {
    const d = done(c), a = c.page('first'), s = c.page('sixth'), pages = [...(a ? [by(c, 'first', '~t It is grain first now, so there is a queue, so I put out a bench, so now there is a queue for the bench.', '~s Now it is just whoever shouts, and I can shout, but I do not want to have to.', '~J There are lamps on the gates, and people come after supper, just to go up and down, and I write "somebody" now!')!] : []), ...(s ? [by(c, 'sixth', '~t Everybody goes and helps him with the buckets, and he says thank you, and then he does it again properly when they have gone.', '~d He is still up there at three, I wave, he waves.', '~p It is so quiet from midnight to six that I can hear him snore, all the way down here, on the hour.')!] : [])];
    if (d === 'publish') return ['~t I read some of them out, and there was one with a basket, and Veck said, take your time with that one, so I did.', ...pages];
    if (d === 'seal') return ['~J All twelve, I ran all the way up, and they all GLITTER, and Nesu did not come and look, she was the only one!', ...pages];
    if (d === 'amend') return ['~J I held the STICK, and everybody went quiet, and I said the number, and they had to believe it, and next spring I do it again!', ...pages];
    if (c.f.st_pullyes) return ['~J We are doing ALL of them in one night, all twelve, nobody has done that, not even going down!', ...pages];
    return ['~p Boats go up, water goes down, people go round, and I open.', '~s Do not stand on the sill, everybody stands on the sill once.', '~t They came up with a barge this morning, the ones from the rope, and I waved, and one of them waved, a bit.', ...pages];
  },
  ilo: c => {
    const d = done(c), a = c.page('first'), pages = a ? [by(c, 'first', '~s Grain first, it says. ~r I have painted "GRAIN" on the onions.', '~j Whoever shouts! I have been shouting since Tuesday! ~y So has my cousin.', '~w I go up at night now. By lamp. Nobody there. ~n It takes four minutes.')!] : [];
    if (d === 'publish') return ['~n Three hundred and ninety, and they are worth a bun each. ~n I have sold her. I pull her now. ~w Loop seventeen was free.', ...pages];
    if (d === 'seal') return ['~J Mine! She is mine! Four hundred, into his hand! ~w I took her up to the top on the first day. All that water. ~D There was hay on it.', ...pages];
    if (d === 'amend') return ['~n A tenth. That is thirty-nine notes. ~y That is one more year.', ...pages];
    if (c.f.st_pullyes) return ['~s The whole river is closed tomorrow, for a stone. Nobody asked me. ~n How many people do they need for a stone?', ...pages];
    return ['~n Still next.', '~s A man offered me his place, for forty notes. It was behind me.', '~n The ones from the rope never queue, did you notice? They put the barge in, and turn round, and go back down. ~q Do they not want soup?', ...pages];
  },
  sela: c => {
    const d = done(c), p = c.page('fourth'), page = p ? [by(c, 'fourth', '~n A man from the provinces came to count. ~s Take this out to him. ~n He is still standing at the gap.', '~n They have put up three hats on poles. So that it is eight. ~s Do not lean on them.', '~n Two thousand one hundred and six. ~s Chalk is over there, if you want to write it.')!] : [];
    if (d === 'publish') return ['~n I told them that it was my lamp. The whole queue. ~D The first one said, "I know, love. Is that one done?"', ...page];
    if (d === 'seal') return ['~n I had it ready, what I was going to say. ~D Nobody has asked.', ...page];
    if (d === 'amend') return ['~n I put my hand of water in by the bucket. I wanted to feel it.', ...page];
    if (c.f.st_table) return ['~n I baked it with eggs this time. It is not for anything. ~s Eat.', ...page];
    return ['~w Thin. ~s No arguing. Eat.', '~s Not the lamp. ~n No lamps in here. The oven is light enough.', '~n In at five. Out when it is done. ~s Move your elbow.', ...page];
  },
};
