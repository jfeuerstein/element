import type { Choice } from '../../../game/state';
import { deed, done, said, told, type Beat, type SC, type Say } from './base';
import { postsRead } from './gullet';
/** The turn: five people at one table, how Anka hears of it, the Long Pull, and the page at the Sink. */

/** Her own share. She gives it in exchange, once, whoever told her theirs. */
const MINE = ['~n My brother had the last loop. The water came from the front. ~D He had time.', '~n In those days the rule was, you do not let go. ~D That was my rule. ~q Do you hear me?'];
/** What Anka does with it, when it is you who says it. The bread is in your bag in either case. */
function* hears(): Say {
  yield '*~n You hold out the piece of bread. She looks at it, and at your face. She does not take it yet.'; yield '~s Stand there. Say it.';
  const i = yield ['It was the top gate, and it was for the fire.', 'They sent somebody to warn you.'];
  if (i === 0) { yield '~n That I know. I can smell. ~q What else?'; yield '*~n You tell her that there was a child on the stairs.'; } else yield '~O Who?';
  yield '*~n The belt of corks, the gate that had just shut, and how it knocked.'; yield '~q How old?'; yield '*~n Fourteen.'; yield '~q And in eleven years nobody has told us that somebody was sent?';
  yield '*~n She looks at the rope, at the end where nobody walks.'; for (const l of MINE) yield l;
  yield '*~n She takes the bread, and tears it into sixteen pieces. She is very exact about it.'; yield '~n And the stone has to go back up there. ~q Who else would do that?'; yield '~s We pull. ~S Every loop.';
}

/** Whoever walks beside you takes a loop too, and is told whose it is. */
const IN_LOOP: Record<string, string> = {
  dao: '@dao ~n They gave me loop twenty-seven. ~w Veck said, careful, she was strong.', tavik: '@tavik ~n Loop twenty. I asked what he used to sing. ~D They all looked at me, and nobody knew how it began.',
  hanzei: '@hanzei ~n I asked for a loop at the back. ~D It had a name. They all have a name.', wick: "@wick ~j I've got thirty-six! It goes round me TWICE!",
};

export const beats: Beat[] = [
  /** Everybody has one piece, and thinks that it is all of it. Two things are heard here for the first time by anybody: how many, and that a child was sent. */
  { id: 'table', who: 'you', at: [464, -1734], label: 'Sit down at the table', when: c => c.is('table') && !c.f.st_table, *say(c) {
    yield '*~n It is past midnight. Five people sit round one loaf. Nobody has taken off a coat.'; yield '*~n You put three things on the table. A tile with half a glaze. A page cut out along a ruler. A sheet of pencil.'; yield '@sela ~s Eat first.'; yield '*~n Nobody eats.';
    yield '@imrae ~n I should like to say at once that it was my doing.'; yield '@sela ~n It was my lamp. ~D I went in to see how much was left.'; yield '@gant ~q What? ~s No. I shut the stair. That was me.';
    yield '@imrae ~n With respect, everything on this table is mine, and the tile I did not order again, because on a tile one can read how full she is, and she was empty.'; yield '@sela ~n And why did they pull at night? ~D So that I had my flour by four.'; yield '@imrae ~n And the stone I paid for and did not send for, and the line I planed off, because of the queue, and rather badly.'; yield '*~n They are all talking at once now.';
    yield '@eda ~n I would open it again.'; yield '*~n That stops them.'; yield '@eda ~n You would all have burned. ~D Only, I would open it a hand, and wait.';
    const i = yield ['Did you warn anybody?', '(Say nothing.)']; if (i === 1) yield '*~n You say nothing. She turns her cup round once.';
    yield '@eda ~n I sent word. There was a small one up there with the evening slip, with a belt of corks on, to float in. I wrote on the back of the slip, "Off the rope."'; yield '@eda ~n Then I counted to three hundred. That is how long the stairs take, when you are small and quick. ~D I have often thought, four hundred.';
    yield '@gant ~q What sort of small one?'; yield '@eda ~n Quick. Very well brought up.'; yield '*~n Gant takes off his gloves. The hands under them are rubbed raw.';
    yield '@gant ~n I had just shut. The whole city wanted to come down my stair and look at the fire. And then there was a knock. ~D I thought, whoever knocks like that can wait until six.'; yield '*~n Nesu has folded the corner of her apron, and folded it again, until there is nothing left of it to fold.';
    yield '@nesu ~D I was told that one knocks twice, and then one waits.'; yield '*~n Nobody says anything. Eda gets up. She goes round the table, and stands in front of her, and looks up.'; yield '@eda ~O You have grown.';
    yield '@nesu ~n I was fourteen. The runner had a cold, and I had his belt on. First I waited, and then I heard the water.'; yield '@nesu ~y If I had banged.'; yield '@eda ~n I have you on my door.'; yield '*~n She holds up a thumb, and looks at it, and folds it away.';
    yield '@sela ~q How many, then? ~n I never asked.'; const sum = [...(said(c, 'veck_first') ? ['Fifty-four loops. Sixteen walk. One went home.'] : []), ...(said(c, 'doorpost') ? ['There are thirty-eight lines on the door.'] : [])], ways = [...(sum.length ? sum : ['I do not know.']), '(Let Eda say it.)'], j = ways[yield ways];
    if (j[0] === 'F') yield '*~n You can see Im Rae do the sum. He does not say what comes out.'; if (j[0] === 'I') yield '@sela ~n No. ~D Nobody does.';
    yield j[0] === 'T' ? '@eda ~n One of those is sitting here. ~W Thirty-seven.' : '@eda ~D Thirty-eight. ~n No, one of those is sitting here. ~W Thirty-seven.'; yield '*~D Nobody has said it before. It is not a loud word. The ovens go on breathing.';
    yield '@eda ~n They had the rope out to dry, the morning after. I stood up on the wall. ~D I counted the loops that nobody came for.';
    yield '@imrae ~n I did not write how many, because nobody in my office knew, and because it would have been a walk of an hour to ask.'; yield '@sela ~q Does anybody know what they were called?';
    const n = +(c.f.st_loops ?? 0), known = ([[postsRead(c), postsRead(c) > 1 ? 'They are cut into the posts.' : 'There is a name in one of the posts.', '@imrae ~n Then one would only have had to walk down there, and put a hand in.'],
      [n > 0, 'Old Fei. He owes Veck a hat.', '@sela ~n Two loaves, every time. ~D He said that one was for the mule.'], [n > 3 || said(c, 'post3'), 'Bae Soto. He sang.', '@sela ~D I put the bread in by him.'],
      [n > 4 || said(c, 'post1'), 'Noh Bai was left-handed.', '@nesu ~n Noh Bai. ~q How is that spelled?'], [n > 1 || said(c, 'post4'), 'Hoa Lin. She set down a basket first.', '@sela ~n They brought it up to me in the morning. ~D It wanted a bun.']] as [unknown, string, string][]).filter(k => k[0]);
    /* Three at the most, and which of them depends on the day. */ while (known.length > 3) known.splice(c.day % known.length, 1);
    if (known.length) { yield '*~n They look at the bread.'; known.push([1, '(Say nothing.)', '*~n You could say one. You do not.']); const k = yield known.map(q => q[1]); yield known[k as number][2]; }
    else yield '*~D Nobody does. You do not, either.';
    yield '*~n Sela tears the loaf. There is a piece for each of you. Then there is one left.'; yield '@sela ~n That one is for down there.';
    const k = yield ['I will take it to Anka tonight.', 'You should take it to her yourselves.', 'After the stone is up.']; c.f.st_told = (k as number) + 1; c.f.st_table = 1;
    if (k === 0) yield '@imrae ~n Then please tell her who chose the word, and do not round it.';
    if (k === 1) { deed(c, 'they_go'); yield '*~n Nobody moves. Then somebody does. It is Eda, looking under the table for her other shoe.'; yield '@eda ~n I have not been down those stairs for eleven years.'; yield '@gant ~n They are open.'; }
    if (k === 2) { yield '@sela ~s Then you carry it until then.'; yield '*~n She wraps the piece in a cloth, and puts it into your bag, right at the top.'; }
    yield '@eda ~q And the stone?'; yield said(c, 'imrae_stone') ? '@imrae ~n I will write the order tonight, "to be collected", and it will be collected by daylight, with my name under it.' : '@imrae ~n I never sent for it, because one does not order a lid for something that is full, and I shall write that order tonight, and sign it.'; deed(c, 'fetch_stone'); } },

  // ── who tells Anka
  { id: 'anka_told', who: 'anka', now: true, when: c => told(c) === 1 && !c.f.st_pullyes, *say(c) { yield* hears(); c.f.st_pullyes = 1; deed(c, 'lay_rope'); } },
  { id: 'anka_five', who: 'anka', now: true, when: c => told(c) === 2 && c.is('next_day') && !c.f.st_pullyes, *say(c) {
    yield '~n Five of them, in their good coats, at three in the morning. With bread. ~q Was that you?'; const i = yield ['No. They got up by themselves.', 'What did you say?'];
    yield i === 0 ? '~n The old one had one shoe on. ~s I said, sit, and from the beginning.' : '~s I said, sit, and from the beginning.'; yield '~n Each of them had a piece. It got light. ~q Did you know that the girl had knocked? ~n I told her that it was a good loud knock.'; yield '*~n One of her sleeves is wet to the elbow.';
    yield '~n Then I told them mine.'; for (const l of MINE) yield l; yield '~n They have a stone for that hole, sixty tons, and nobody who gets it up there. ~s We pull. Every loop. ~q Can you work twelve gates in one night?'; c.f.st_pullyes = 1; deed(c, 'lay_rope'); } },
  { id: 'anka_ask', who: 'anka', now: true, again: 'always', when: c => told(c) === 3 && !c.f.st_pullyes, *say(c) {
    yield said(c, 'anka_ask') ? '~s The stone. ~q Well?' : '~n Sixty tons, up all twelve, in one night. ~q Who pays for that?'; const i = yield ['The weighmaster does.', 'There is something I have to say first.', 'I will come back.'];
    if (i === 2) { yield '~s Then do not stand there. Come, or go.'; return; } if (i === 1) { c.f.st_told = 1; yield* hears(); c.f.st_pullyes = 1; deed(c, 'lay_rope'); return; }
    yield '~n Double rate. ~s And something hot that is not soup. ~q What is it for?'; const j = yield ['It closes a hole.', '(Say nothing.)']; if (j === 0) yield '~q Does it? ~n At dusk, then. ~s Bring gloves.'; else { yield '*~n You look at the river. She waits for longer than one waits for that sort of answer.'; yield '~n At dusk, then. ~q Or is there something else?'; } c.f.st_pullyes = 1; deed(c, 'lay_rope'); } },
  { id: 'veck_full', who: 'veck', now: true, when: c => !!c.f.st_pullyes && told(c) < 3 && c.is('raft'), *say() { yield "~F I've been up and down it three times, and I don't want to say it, if it's not so."; yield '*~n The rope lies all the way up the first stair. In every loop there is somebody. A woman holds one, and has not put it on yet.'; yield "~w That was Noh Bai's, he was left-handed, so it's the wrong way round for you. ~n Turn it. ~D There."; yield '~n Fifty-two. Fifty-three. ~W Fifty-four.'; } },

  // ── the pull
  { id: 'anka_pull', who: 'anka', now: true, again: 'always', when: c => c.is('raft') && !!c.f.st_pullyes && !c.is('stone_up'), *say(c) {
    if (!said(c, 'anka_pull')) { if (told(c) < 3) { if (c.f.st_heavy === 1) yield '~q Are you still heavy enough?'; if (c.f.st_heavy === 2) yield '~n You wanted to know why I ask people how heavy they are. ~s Look behind you.'; if (!said(c, 'veck_full')) yield '*~n The rope goes all the way up the stair, and round the corner. There is somebody in every loop.'; } yield told(c) < 3 ? '~s Water lifts it. People move it. You work the water.' : '~s Water lifts it. We move it. You work the water. ~q Are your hands dry?'; }
    if (told(c) < 3) { yield '~q If somebody falls, what do they do?'; yield '*~n "They let go," says the whole stair, up to the second landing.'; if (IN_LOOP[c.ally] && !c.f.st_inloop) { c.f.st_inloop = 1; yield IN_LOOP[c.ally]; } } else yield '~q Well?';
    const i = yield ['Pull.', 'Not yet.']; if (i === 0) { deed(c, 'start_pull'); yield '~S Lean!'; } else yield '~q Then when?'; } },
  { id: 'anka_knew', who: 'anka', now: true, when: c => told(c) === 3 && c.is('stone_up') && !done(c), *say(c) {
    yield '*~n She has walked round the hole twice. She has been to the house, and looked at the door. She has counted.'; yield '~S You let me lean on that rope, and you knew.'; const i = yield ['Yes.', 'I was going to tell you.']; yield i === 0 ? '~q Since when?' : '~q When?';
    yield '@eda ~n I sent a child down. They had shut the stair.'; yield '~q You sent somebody?'; yield '*~n The team stands in the wet grass, in the loops.'; for (const l of MINE) yield l;
    yield '*~n You take the cloth out of your bag. The bread in it is as hard as a board.'; yield '~q How long have you had that?'; yield '*~n She breaks it over her knee, into sixteen pieces. There is none for you.'; } },

  // ── the page. Two people say what they want before you decide, and one of them would rather not be asked.
  { id: 'page', who: 'eda', now: true, again: 'always', when: c => c.is('dawn') && c.is('stone_up') && c.ready('twelfth') && !done(c), *say(c) {
    if (said(c, 'page')) yield '~n Take your time. ~r I have hay.'; else {
      yield '~n It is light. ~w Well.'; yield '*~n The stone lies beside the hole. It would fit.'; yield '~q And when it burns again? ~n I ask because I had the handle.'; yield '@imrae ~n If it goes in there is water for that, and everything I have said for eleven years is true by supper, and I would like it far too much to be asked.';
      yield told(c) < 3 ? '@anka ~s Leave it out. Stand it up, and cut them into it. ~q Where do I go to read them, if they are under water?' : '@anka ~s It stays out. Stand it up, and cut them into it. ~q Or do you want to be asked a second time what you knew?'; yield '@anka ~n And for a fire they can carry buckets. ~q Did we not carry everything else?';
      if (c.has('hands')) { yield c.f.st_cup ? '*~n You put Kori\'s cup on the stone. One from everybody, you say. It would not be full.' : '*~n A hand of water from everybody, you say. It would not be full.'; yield '~n For a fire it does not have to be. ~D A hand is enough. I know that now.'; } yield '~q And you? ~n You have the pencil.'; }
    const i = yield ['I will write it down now.', 'Give me a moment.']; if (i !== 0) { yield '~w It has been dry for eleven years. ~r It will be dry for another cup of tea.'; return; }
    const ch: Choice = yield { decide: 'twelfth' }; yield* twelfth(c, ch); } },
];

/** What is seen and said when the last page is done: first the line in print, then the stone, then the people. */
function* twelfth(c: SC, ch: Choice): Say {
  const knew = told(c) < 3;
  if (ch === 'publish') { yield '*~W You write: "Basin twelve: meadow."'; yield '*~n They stand the stone on its edge. It takes all of them. The polished side looks down over the city, and there is nothing on it yet.'; yield '@eda ~n I have had that word ready for eleven years. ~r It is a very small word.'; yield knew ? '@anka ~s Now the names, from front to back, and slowly. ~q Who can read?' : '@anka ~s You read them out. All of them. ~q Or have you nothing to say again?'; if (knew) yield '@kip ~p I can, I can do it all in one breath, ~D I won\'t do it all in one breath.'; yield '@imrae ~n I shall go down now, because the queue will be at the door already, and I should like to bring them chairs.'; }
  if (ch === 'seal') { yield '*~W You write: "Basin twelve: full."'; yield '*~n The stone goes in. You hear it fit. And then you do not hear the gorge any more.'; yield '*~n It is quiet for a moment. Then the grass begins to move.'; yield '@imrae ~n Twelve. ~D Twelve.'; yield '@eda ~n It sounds just as it did. ~D I had forgotten that I liked it.'; yield knew ? '@anka ~s Coil the rope. ~q What are you all looking at?' : '@anka ~q That is what we pulled it up for?'; yield '@kip ~F The hay! Is nobody going to get the HAY?'; }
  if (ch === 'amend') { yield '*~W You write: "Basin twelve: four hands and a thumb. This spring."'; yield '*~n The stone goes in. You hear it fit. Then, until noon, every basin sends up one hand of water.'; if (c.f.st_cup) yield '*~n Kori\'s cup goes in first.'; yield '*~n On every wall in the city a pale strip is left, a hand high.'; yield '@eda ~n Four hands and a thumb. ~r You could at least have rounded.'; yield '@imrae ~n I have been asked not to.'; yield knew ? '@anka ~s Cut them into the sill, where it runs over. ~q Can one reach that with a hand?' : '@anka ~n A hand each. ~q Is that what they give? ~s Cut the names where it runs over.'; yield '@kip ~q Do we do it again next spring, everybody, ~J can I hold the stick?'; }
  const a = c.ally; if (a === 'dao') yield { publish: '@dao ~t Meadow. ~W M. E. A. ~n I can read most of that.', seal: '@dao ~n It holds. I looked.', amend: '@dao ~w Hands and thumbs. ~p I can read that.' }[ch]; if (a === 'tavik') yield { publish: '@tavik ~n A basin with no water in it, and it says so. ~q Is that allowed?', seal: '@tavik ~n I helped to lift it. ~D It was easy.', amend: '@tavik ~n I have never seen water go uphill because it was asked.' }[ch];
  if (a === 'hanzei') yield { publish: '@hanzei ~n One word. And it is the right one.', seal: '@hanzei ~D I know this silence.', amend: '@hanzei ~n A figure, with a date on it.' }[ch]; if (a === 'wick') yield { publish: "@wick ~n It's still a good field. ~p You could land on it.", seal: "@wick ~j It's so shiny! ~d ...I thought it'd feel better.", amend: '@wick ~q Is that it? It only comes up to my knees!' }[ch];
}
/** What happens when one of the other eight pages is done. The line in print comes first. Three of these are talks (Gullet, First, Sixth, each in its third answer); in the rest somebody does something, or nobody says anything. */
export const REACT: Record<string, Record<Choice, string[]>> = {
  gullet: {
    publish: ['*~W You write: "Towpath: open. Rope for hire, by the day."', '*~n Anka reads it, and goes out with a pot of red paint. You hear her stop at one loop after the other.'],
    seal: ['*~W You write: "Towpath: closed. Hauling team only."', '*~n Anka folds the sheet until it is as small as a stamp, and pushes it under the short leg of the table.'],
    amend: ['*~W You write: "Twenty-six posts. Put a hand in."', '@veck ~n And then the names, front to back, as they walked. ~w Noh Bai. Tuya Banh. Goh Ama. Shen Ro...', '*~n He goes on. When he gets near the end of the rope, Anka goes out to see to the kettle.'],
  },
  first: {
    publish: ['*~W You write: "Grain first. People after."', '*~n Kip reads it out from the top of the gate, very loudly. Nine barges begin to move at once. On the bank forty people sit down.'],
    seal: ['*~W You leave the line about the gate empty.', '*~n Kip looks at it for a while. Then she looks at you, and picks up her crank, because somebody is shouting.'],
    amend: ['*~W You write: "From supper to midnight: people."', '@kip ~O At NIGHT, with lamps, on all the gates?', '*~n She has gone. You can hear her run up from gate to gate, and bang on every one of them.'],
  },
  fourth: {
    publish: ['*~W You write: "Granaries: five."', '*~n Sela dries her hands, takes the old map off the wall, and wraps a loaf in it for you.'],
    seal: ['*~W You write: "Granaries: eight."', '*~n It says so on the old map as well. Sela has turned round to the oven.'],
    amend: ['*~W You write: "Bread today: two thousand and forty."', '*~n Sela is already outside with a piece of chalk. When you leave, people are standing in front of the Warm Wall, and reading it.'],
  },
  sixth: {
    publish: ['*~W You write: "The Hour Bell. Rung by hand, by Gant."', '*~n Under the window somebody reads it out. Then they call his name. He looks at the window, and does not go to it.'],
    seal: ['*~W You write: "The Hour Bell. It rings by itself."', '*~n He nods. It is ten to. He takes the bucket, and goes up.'],
    amend: ['*~W You write: "Silent from midnight to six."', '@gant ~q And if someone has to know what time it is?', '*~n Kip has come up behind you, to see.', '@kip ~w Then it\'s night.'],
  },
  ninth: {
    publish: ['*~W You write: "White water, into Softwater, by this gutter."', '*~n The Stamper stops. You had not noticed how loud it was. Up in the loft somebody is just saying, "and then he cried".'],
    seal: ['*~W You write: "Water: clear."', '*~n Nesu mixes the white for it herself. It takes the whole pot. She washes the brush in the gutter.'],
    amend: ['*~W You write: "Settling pool."', '*~n Nesu goes out behind the mill, takes hold of the bench, and turns it round. After the second try you help.'],
  },
  eleventh: {
    publish: ['*~W You write: "Gardens. Land."', '*~n Miryel fetches a peg, walks to the edge of her land, and puts it in. It goes straight through.'],
    seal: ['*~W You write: "Gardens. Water."', '*~n Miryel reads it. Then she moves over, so that there is room on it for you.'],
    amend: ['*~W You write: "Land from spring to autumn. Water from autumn to spring."', '*~n Miryel stands and looks at it for so long that the raft goes down a little.', '@miryel ~n ...Both.'],
  },
  kilnback: {
    publish: ['*~W You write: "The fire: eleven years old."', '*~n Tull takes the sign down himself. The wall behind it is much lighter. He stays up on the ladder for a while.'],
    seal: ['*~W You write: "The fire: two hundred years old."', '*~n Tull reads it out to everybody on the Dinner Stair. Kori has put her gloves on again, and gone in.'],
    amend: ['*~W You write: "The fire is kept by:" and then you leave sixty lines.', '*~n By supper there are nine names on them. One of the nine cannot write, and has drawn a pot.'],
  },
  halfmountain: {
    publish: ['*~W You write: "Next cut: the summit."', '*~n The stonehand goes up once more by herself. She comes down with a small white flower, and gives it to the clerk.', '*~n He looks for the column.'],
    seal: ['*~W You write: "One mountain."', '*~n Lo Wen looks at the page, and at the hill, and at the page. Then the hammers begin again, and he writes down a block.'],
    amend: ['*~W You write: "Tier one, block one: a doorstep, in the Fifth."', '*~n Lo Wen has all nine books out on the grass before you have finished the line. He reads the first entry out to the hill. The echo comes back late.'],
  },
};
