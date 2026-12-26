import { HOARSE, W, asks, by, deed, done, five, light, once, pieces, said, type Beat, type Idle } from './base';
/** The First and the Fourth.
 * Kip says everything in one breath, with commas.
 * Ilo has shouted at the gate until he had no voice left. He complains at length, in a whisper, and takes nothing back. (The other one who shouts is Tull, and he can.)
 * Sela talks to three at once: to you, to the dough, and to Min, who is somewhere behind you. She asks how you slept and does not wait for the answer. She never says "I" about the fire, until the table. */

export const beats: Beat[] = [
  /** The only words on the Long Stair. */
  { id: 'gorge_again', who: 'you', pass: true, when: () => true, *say() { yield '*~n From here the gorge is as wide as your thumb. It was longer on foot.'; } },
  // ── Kip
  { id: 'kip_first', who: 'kip', when: () => true, *say(c) {
    c.learn('s_thumb');
    yield c.is('hauled') ? '~J You came up on the ROPE, I saw you, everybody saw you, you have a red shoulder, that goes away, you have to put butter on it!' : "~j You came by the ROAD, I saw you, you stopped at the bench for ages, everybody does, it's because of the top one, it's all right, you can look.";
    yield '~p You can leave your things over there, by the Thumb, that big post, nobody ever takes anything from there, and this is my basket.';
    yield '*~n It is a basket for carrying on the back. There is a loop of hauling rope on it, worn dark. She keeps her cranks in there.'; yield `*~n She takes out the newer one, a ${W.crank}, and gives it to you with both hands.`;
    deed(c, 'lend_windle'); c.f.st_windle = 1;
    yield* asks([['What do the marks mean?', ["~j Fish is low, hand is standing, bird is high, so up is fish hand bird, and down is bird hand fish, and don't put your foot there!", ...(c.ally === 'dao' ? ['@dao ~O Fish. Hand. Bird. ~W I can read that.', "~q Everybody can read that, that's what it's FOR.", '*~n Dao reads the whole post, from the bottom to the top, and then once more for pleasure.'] : [])]], ['Where is the basket from?', ["~t I came up the gorge in it, when I was very small, I don't remember it, they set me down here and I stayed."]]], 'Which gate is first?');
    yield "~J That one, that one, I'm not going to say anything! ~S You're holding it upside down!"; } },
  { id: 'kip_wick', who: 'kip', when: c => c.ally === 'wick' && said(c, 'kip_first'), *say() { yield '@wick ~q How far does it go if you throw it?'; yield "~t Twenty steps, but I'm not allowed to say how I know, how far does YOURS go?"; yield "@wick ~p Forty. ~d It doesn't open anything, though."; yield '*~n They look at each other\'s brass for some time.'; } },
  { id: 'kip_gate', who: 'kip', when: c => c.is('gate1') && said(c, 'kip_first'), *say(c) {
    c.learn('s_yesno'); yield '~J You did a gate, you did a whole gate, you were slower than me the first time, but I was six!'; yield "~p And when you come to one that's shut you bang on it, like this, they teach you that before they teach you the water.";
    const i = yield ['Why?', '(Bang on it.)']; if (i === 0) yield "~t So that they hear you, everybody always says louder, louder, I don't know why, that's just how you learn it."; else yield '*~n It rings all the way up the wall. Three streets further up somebody shouts that they have heard.';
    yield '~p Next time you can go up in the tubs, Yes and No, one goes up when the other one goes down, and if nobody gets in then nothing happens at all.'; } },
  { id: 'kip_log', who: 'you', at: [327, -1420], label: 'Look into the lock log', when: c => said(c, 'kip_first'), *say(c) { yield '*~n By day every line is full, and most of them have been crossed out by somebody who wanted to go first.'; yield '*~n From supper to midnight there is one word on every line. "Nobody. Nobody. Nobody. Cat. Nobody."'; c.clue('log'); } },
  { id: 'kip_top', who: 'kip', when: c => said(c, 'eda_meadow') && said(c, 'gate_evening') && !done(c), *say() { yield "~j Were you at the top, did she let you roll down the hill, she lets me, and she counts, out loud, and then I'm at the bottom and she's still counting."; } },
  { id: 'kip_corks', who: 'kip', when: c => c.is('gate1') && said(c, 'kip_gate'), *say() { yield "~p This belt, it's corks, so that I float, Nesu gave it to me, from the print shop, and she did it up herself, and then she undid it, and did it up again."; } },
  { id: 'kip_bell', who: 'kip', when: c => said(c, 'kip_first') && said(c, 'gant_first') && !c.f.st_table, *say(c) {
    c.hear('sixth', 'b'); c.learn('s_lily'); yield said(c, 'gant_page') ? "~t He's still up there at three in the night, your bell man, I saw him from the Lily, that wooden one that floats, and I waved, and he waved with the bucket." : "~t If you sit on the Lily at three in the night, which I don't do, there's a man in the bell house pulling up buckets, so it doesn't ring by itself.";
    const i = yield ['What would you print?', 'Did you ask him?']; yield i === 0 ? '~p That he can go to bed, can you print a bed?' : '~s I did, and he said, "Tuesday."'; } },
  { id: 'kip_bell2', who: 'kip', when: c => !!c.f.st_table && said(c, 'kip_first') && !said(c, 'kip_bell'), *say(c) { c.hear('sixth', 'b'); c.learn('s_lily'); yield done(c) === 'seal' ? '~t It rings by itself now, really by itself, and if you sit on the Lily at three in the night you can see him, he stands next to it and waits.' : "~t If you sit on the Lily at three in the night, which I don't do, you can see him pulling up buckets, and now he does it without his gloves."; } },
  { id: 'kip_fin', who: 'kip', when: c => said(c, 'kip_first') && light(c) && !!c.f.fin, *say(c) { yield '~q Is it true you wrote on the atlas, with your HAND, on the real one?'; yield ['', "~t Nine hundred times, and all of them the same, I'd have done a different fish on every one.", "~t And then you gave the pages back, to the people who LIVE there, good, that's good.", "~t And then you just stopped, I never stop, I don't know how you do it."][+c.f.fin]; } },
  { id: 'kip_night', who: 'kip', when: c => c.night && said(c, 'gate_evening') && !c.f.st_table, *say() { yield '~w The locks sleep from midnight to six, but the stairs never close, you can always, always get through on the stairs, it says "always" on the wall.'; } },

  // ── Ilo. He is the one who pays for the last page.
  { id: 'ilo_soup', who: 'ilo', when: c => !done(c), *say(c) { c.learn('s_ladle'); if (once(c, 'hoarse')) yield HOARSE; yield "~w Go and have some soup, over there, under the Ladle, and tell them that Ilo sent you. ~d No. Don't tell them that. I owe them for nine bowls."; } },
  /** For somebody who comes to him only when everything is over. */
  { id: 'ilo_late', who: 'ilo', when: c => !!done(c) && !said(c, 'ilo_soup'), *say(c) {
    c.learn('s_ladle'); if (done(c) === 'publish') { yield "~s You're the one with the pencil. Nine years I saved, in those notes. ~D I was ten away."; const i = yield ['Who are you?', 'I am sorry.']; yield i === 0 ? '~n Ilo. I was next.' : '~n Yes. ~D I was next, too.'; yield "~n I sat under the Ladle for so long that I owe them for nine bowls. ~s And now they don't even want the notes for it."; return; }
    if (once(c, 'hoarse')) yield HOARSE; yield "~s You, with the pencil. Everybody asks you things. ~q Whose turn is it at this gate?"; const i = yield ['Who are you?', 'Whose turn was it?'];
    yield i === 0 ? '~s Ilo. I was next here. From a Tuesday on. ~n And then comes a stone, a stone, and goes first.' : '~s Mine. From a Tuesday on. ~n And then comes a stone, a stone, and goes first.'; yield '~n I sat over there, under the Ladle, for so long that I owe them for nine bowls, ~q and has anybody ever written it down, whose turn it is? ~s In ink?'; } },
  { id: 'ilo_purse', who: 'ilo', when: c => said(c, 'gate_onions') && !!c.f.st_asked && !done(c) && !c.is('stone_up'), *say(c) {
    yield `*~n He takes off the wide tray he wears for a hat. It has a second bottom, and it is full of ${W.note}s.`; yield "~j Three hundred and ninety. Nine years. ~n At four hundred she's mine, the barge."; yield '~n And then I never have to say "yes, uncle" again, and he\'s not even my uncle, he only likes to be called that.';
    const i = yield ['Have you read the small line?', 'What will you do then?']; yield i === 0 ? "~n Everybody has. You fold it, so that it's on the inside. ~p Look, mine are all folded. It's much neater." : "~n The same. ~w But sitting down, and with a cushion, and if somebody wants to go before me I'll let him, and I'll wave.";
    yield "~q That page you have there, about the top one, you're not going to write anything on that, are you? ~n Not before I have the ten. It's only ten."; yield '*~n He puts the tray back on, with both hands.'; } },

  // ── Sela
  { id: 'sela_first', who: 'sela', when: () => true, *say(c) {
    c.learn('s_warm'); yield "~s Sit, not there, that's the inside of the Warm Wall, there, and eat. ~q Did you sleep well? ~s Min, the door! ~n And you're stiff today, come on, come on.";
    yield '*~n The last part was for the dough. The bread is as wide as a tray, and one tears it. Min is about ten, and holds the door with one foot.';
    if (c.is('hauled')) { yield '~q Is that from the rope? ~s Show me. Min, the jar. No, the other jar. ~w Hold still, this is cold.'; yield '*~n She knows exactly how wide a loop is.'; }
    yield '~n They used to come up singing, and when I heard them at the bridge I put the bread in. ~s Min, was that the bell? ~q Is your tea hot? ~s In with it, in, in!'; } },
  { id: 'sela_flame', who: 'sela', now: true, when: c => c.is('flame') && said(c, 'sela_first'), *say(c) { yield "~S Out! ~s Put it out, or leave it on the quay, ten paces from flour, I don't care who you are. Min, a wet cloth! ~w It's all right, everybody, it's all right."; if (c.ally === 'hanzei') { yield '@hanzei ~n It is out.'; yield '~w Not you, love. ~s Sit. ~q Did you sleep?'; } else yield '*~n It is out before you have understood her. She did it with her bare hand.'; } },
  { id: 'sela_toll', who: 'sela', when: c => said(c, 'sela_first') && light(c) && !!c.page('tollgate'), *say(c) { yield by(c, 'tollgate', '~n My flour for the north goes through that tunnel of yours now, and it comes out smelling of chalk. ~s Min, smell this! ~q Is that chalk, or is it me?', '~n No tunnel on your map, so my flour goes over the top, in the snow, on a mule. ~s More salt, Min. ~q Have you got a scarf?', "~n My carts have to stop at your tunnel until the children have finished their lessons. ~s Take these along, and that one is for the mule. Min! Not that one, that's the mule's!")!; } },
  { id: 'sela_toast', who: 'sela', when: c => said(c, 'sela_eight') && c.is('toast'), *say() {
    yield "~q You're from the delta? What do they eat, down there? ~s Min, listen, this is interesting."; const i = yield ['Noodles, mostly.', 'They say that the river smelled of toast once.'];
    if (i === 0) { yield '~q With bread?'; yield '*~n You have to say no.'; yield "~s Min, don't listen."; return; } yield '*~n She stops. You have not seen her stop before.'; yield '~d Did they like it?';
    const j = yield ['They still talk about it.', 'Very much.']; yield j === 0 ? '~D Do they. ~s Min. ~D No, nothing. Go on.' : '~D ...Good. ~s Min. ~D No, nothing. Go on.'; } },
  { id: 'beams', who: 'you', at: [502, -1778], label: 'Look at the floor of the basin', when: c => c.is('low4'), *say(c) {
    yield '*~n Three round floors, side by side, under the mud. The beams on them are black, and light as biscuits.'; yield '*~n Between them the grain has run together like glass. You can still see each corn.'; yield '*~t In the glass, where a door may have been, is a lamp. It is the small kind that one carries from the oven to the store.';
    if (c.ally === 'wick') yield '@wick ~q Why is nobody getting the lamp out?'; if (c.ally === 'dao') yield '@dao ~n Leave it in. ~s I would not want to be the one who brings it up.'; c.clue('floor'); c.f.st_beams = 1; } },
  { id: 'sela_lamp', who: 'sela', when: c => said(c, 'beams') && said(c, 'sela_eight') && !c.f.st_table, *say() {
    yield '~q What have you got on your knees? ~s Stand still. Min, a cloth. A wet one.'; yield '*~n She brushes it off. She does not ask where you have been.'; const i = yield ['There is a lamp down there.', 'It will come off.'];
    if (i === 0) { yield '*~n She goes on brushing. The knee has been clean for some time.'; yield '~s Min, go home.'; } else yield "~n No, that doesn't come off. ~s It does, it does, look, all gone, eat something. ~q How did you sleep?"; } },
  { id: 'sela_cake', who: 'sela', when: c => said(c, 'eda_cake') && said(c, 'sela_eight') && !c.f.st_table, *say() { yield "~q You've been up there, to her? Did she say anything? ~D About a cake?"; const i = yield ['That it was dry.', 'That you saved her a piece.', 'Nothing.']; yield i === 0 ? '~D I forgot the eggs. ~s Min, eggs! ~n No, not for this. This is bread.' : i === 1 ? "~s You're a bad liar, eat. ~q Is she eating? Is there anybody who looks if she's eating?" : '~n No. Well. ~s Rise, you, rise, what are you waiting for? ~w Not you.'; } },
  /** The invitation. She asks nobody whether they want to. */
  { id: 'sela_buns', who: 'sela', now: true, when: c => pieces(c) && five(c) && said(c, 'eda_meadow') && said(c, 'sela_first') && c.is('hauled') && !c.f.st_table, *say(c) {
    yield '*~n You put everything on her table. She dries her hands, and then she does not touch any of it.';
    yield '~s Min, go home. Yes, now, take the bread with you. ~n Four people have to see this. Tonight, after the last bell, in here.'; yield "~n I'll send each of them a bun, one doesn't say no to a bun. ~q Do you say no to a bun?"; const i = yield ['Who will come?', 'Will you be all right?'];
    yield i === 0 ? "~n The weighmaster, the bell, the girl who prints. And her from the top, if her knees will do it, and if they won't, ~q can you carry somebody?" : '*~n She has begun to knead something. It is not clear what it is going to be.'; deed(c, 'send_buns'); } },
  { id: 'sela_wait', who: 'sela', again: 'always', when: c => said(c, 'sela_buns') && !c.f.st_table, *say() { yield '~s After the last bell. Not yet! ~q Have you slept? You should sleep. ~s Mind the tray.'; } },
];

export const idle: Record<string, Idle> = {
  kip: c => {
    const d = done(c), s = c.page('sixth'), pages = [...(s ? [by(c, 'sixth', "~t Everybody goes and helps him with the buckets, and he says thank you, and then he does it again properly when they've gone.", "~d He's still up there at three, I wave, he waves.", "~p It's so quiet from midnight to six that I can hear him snore, all the way down here, on the hour.")!] : [])];
    if (d === 'publish') return ['~t I read some of them out, and there was one with a basket, and Veck said, take your time with that one, so I did.', ...pages];
    if (d === 'seal') return ["~J All twelve, I ran all the way up, and they all GLITTER, and Nesu didn't come and look, she was the only one!", ...pages];
    if (d === 'amend') return ['~J I held the STICK, and everybody went quiet, and I said the number, and they had to believe it, and next spring I do it again!', ...pages];
    if (c.f.st_pullyes) return ["~J We're doing ALL of them in one night, all twelve, nobody has done that, not even going down!", ...pages];
    return ['~p Boats go up, water goes down, people go round, and I open.', "~s Don't stand on the sill, everybody stands on the sill once.", '~t They came up with a barge this morning, the ones from the rope, and I waved, and one of them waved, a bit.', ...pages];
  },
  ilo: c => {
    const d = done(c);
    if (d === 'publish') return [said(c, 'ilo_purse') ? ['~s You wrote it. ~D I asked you. It was ten.', '*~n That is all he says. You wait for the rest, and there is no rest.'] : ["~s You're the one with the pencil. ~D Nine years. I was ten notes away.", '*~n That is all he says. You have the feeling that there used to be more.'], '*~n He comes past in loop seventeen. He sees you, and looks at the rope, and leans.', "~s I'm not talking to you. ~d Loop seventeen was free. ~s And I'm not talking to you."];
    if (d === 'seal') return [['*~J "MINE!" It is the first time that you have heard his voice. It is quite high.', "~j She's mine. ~n Four hundred, into his hand, and he counted them twice, the old goat.", '~j I took her right up to the top on the first day, and there was hay on the water. In the middle. ~q Who throws hay in the water?']];
    if (d === 'amend') return [['~s Thirty-nine notes. ~n I was ten away, and now I\'m forty-nine away. That\'s one more year of "yes, uncle".', "~s So I went and shouted at him, the weighmaster, and he leaned over, and asked me to say it again, and wrote it down. ~d What's one supposed to do with such a man?"], "~s There you are again, with the pencil. ~q Do you know what I do now, when people ask me who did that? ~n I point."];
    if (c.f.st_pullyes) return ["~s The whole river is closed, for a stone. ~n I've seven tons here that somebody could eat. ~q And who goes first? ~n Ask me who goes first."];
    return ["~n Still next. ~s I've asked if one can be next twice. One can.", '~s A man offered me his place, for forty notes, and it was behind me. ~d I nearly took it. He was the first who had offered me anything.', "~n The ones from the rope never queue, did you notice? They put the barge in, and turn round, and go back down, ~q and does anybody say, stay, have a bowl? ~n I didn't, either."];
  },
  sela: c => {
    const d = done(c);
    if (d === 'publish') return ['~n I told them that it was my lamp, the whole queue. And the first one says, "I know, love. Is that one done?" ~s And it was done, it was more than done, Min!'];
    if (d === 'seal') return ['~n I had it all ready, what I was going to say. ~s Min, the door. ~q Has anybody asked you? About a lamp? ~s The door, Min.'];
    if (d === 'amend') return ["~n I put my hand of water in, and Min put his whole foot in. ~q Did you sleep? You look as if you had slept. ~s Min, look, that's what it looks like."];
    if (c.f.st_table) return ["~n There are eggs in it this time, it's not for anything, eat. ~s You too, Min. ~q What are you both looking at?"];
    return ["~w You're thin. ~s Min, look how thin. Eat. ~n And you, stop sticking to me.", "~s Not the lamp, Min! We don't have lamps in here, the oven is light enough. ~q Did you sleep well?", '~s In with you, in, in! ~n Not you, the bread. ~q Are you going already?'];
  },
};
