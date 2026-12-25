import type { Choice } from '../../../game/state';
import { deed, done, said, told, type Beat, type SC, type Say } from './base';
import { postsRead } from './gullet';
/** The turn: five people at one table, who tells Anka, the Long Pull, and the page at the Sink. */

/** Her own share. She gives it in exchange, once, whoever told her theirs. The rule on the rope was not always the rule. */
const MINE = ['~n The last loop was my brother\'s. ~D The water came from the front. He had time.', '~n In those days the rule was, you do not let go. ~D I said it to them every morning.'];
/** What Anka does with it, when it is you who says it. */
function* hears(c: SC, bread: boolean): Say {
  yield '*~n She sits down on the rope. You say it standing up, where she can see you.'; const i = yield ['It was the top gate, and it was for the fire.', 'They sent somebody to warn you.'];
  if (i === 0) { yield '~s I know that. ~n What else.'; yield '*~n You tell her that there was a child on the stairs.'; } else yield '~O Who?';
  yield '*~n The corks, the gate that had just shut, and how it knocked.'; yield '~q How old?'; yield '*~n Fourteen.'; yield '~n Nobody told us that. ~D That somebody was sent.';
  yield '*~n She looks at the rope, at the end where nobody walks.'; for (const l of MINE) yield l;
  yield bread ? '*~n She tears the bread into sixteen pieces. She is very exact about it.' : '*~n She gets up and counts the team. It is sixteen. She counts it again.'; yield '~s We pull. Every loop.';
}

/** Whoever walks beside you takes a loop too, and is told whose it is. */
const IN_LOOP: Record<string, string> = {
  dao: '@dao ~n They gave me loop twenty-seven. ~w Veck said, careful, she was strong.', tavik: '@tavik ~n Loop twenty. I asked what he used to sing. ~D They all looked at me, and nobody knew how it began.',
  hanzei: '@hanzei ~n I asked for a loop at the back. ~D It had a name. They all have a name.', wick: "@wick ~j I've got thirty-six! It goes round me TWICE!",
};

export const beats: Beat[] = [
  /** Everybody has one piece, and thinks that it is all of it. Two things are heard here for the first time by anybody: how many, and that a child was sent. */
  { id: 'table', who: 'you', at: [464, -1734], label: 'Sit down at the table', when: c => c.is('table') && !c.f.st_table, *say(c) {
    yield '*~n It is past midnight. Five people sit round one loaf. Nobody has taken off a coat.'; yield '*~n You put three things on the table. Half a bird. A page cut out along a ruler. A sheet of pencil.'; yield '@sela ~s Eat first.'; yield '*~n Nobody eats.';
    yield '@imrae ~n I should like to say at once that it was my doing.'; yield '@sela ~n It was my lamp. ~D I went in to see how much was left.'; yield '@gant ~q What? ~s No. I shut the stair. That was me.'; yield '@imrae ~n With respect, I have paid for it, and I have a receipt.'; yield '*~n They are all talking at once now. Each of them wants to have been the one.';
    yield '@eda ~n I would do it again.'; yield '*~n That stops them.'; yield '@eda ~n You would all have burned. ~D I would lift it a hand, and wait.';
    const i = yield ['Did you warn anybody?', '(Say nothing.)']; if (i === 1) yield '*~n You say nothing. She turns her cup round once.';
    yield '@eda ~n I sent word. There was a small one up there with the evening slip, with corks on. I wrote on the back of it, "Off the rope."'; yield '@eda ~n Then I counted to three hundred. That is how long the stairs take, when you are small and quick. ~D I have often thought, four hundred.';
    yield '@gant ~q What sort of small one?'; yield '@eda ~n Quick. Very well brought up.'; yield '*~n Gant takes off his gloves. The hands under them are rubbed raw.';
    yield '@gant ~n It was midnight. I had just shut. There was a knock. ~D I thought, whoever knocks like that can wait until six.'; yield '*~n Nesu has folded the corner of her apron, and folded it again, until there is nothing left of it to fold.';
    yield '@nesu ~D I was told that one knocks twice, and then one waits.'; yield '*~n It takes them a moment. Eda gets up. She goes round the table, and stands in front of her, and looks up.'; yield '@eda ~O You have grown.';
    yield '@nesu ~n I was fourteen. The runner had a cold, and I had his corks on. ~D I waited, and then I heard the water.'; yield '@nesu ~y If I had banged.'; yield '@eda ~n I have you on my door.'; yield '*~n She holds up a thumb, and looks at it, and folds it away. She is taking one off.';
    yield '@sela ~q How many, then? ~n I never asked.'; const counted = said(c, 'veck_first') || said(c, 'doorpost'), j = yield [counted ? 'Thirty-seven.' : 'I do not know.', '(Let Eda say it.)'];
    if (counted && j === 0) yield '*~D Nobody has said it before. It is not a loud word. The ovens go on breathing.'; else { if (j === 0) yield '@sela ~n No. ~D Nobody does.'; yield '@eda ~D Thirty-eight. ~n No. ~W Thirty-seven.'; }
    yield '@eda ~n They had the rope out to dry, the morning after. I stood up on the Bench. ~D I counted the loops that nobody came for.';
    yield '@imrae ~n I wrote one word, and I did not write how many, because nobody in my office knew, and because it would have been a walk of an hour to ask.'; yield '@sela ~q Does anybody know what they were called?';
    const n = +(c.f.st_loops ?? 0), known = ([[n > 3 || said(c, 'post3'), 'Bae Soto. He sang.', '@sela ~D I put the bread in by him.'], [n > 4 || said(c, 'post1'), 'Noh Bai was left-handed.', '@nesu ~n Noh Bai. ~q How is that spelled?'], [n > 0, 'Old Fei. He owes Veck a hat.', '@sela ~n Two loaves. ~D He said that one was for the mule.'], [postsRead(c), 'They are cut into the posts.', '@imrae ~n Then one would only have had to walk down there, and put a hand in.']] as [unknown, string, string][]).filter(k => k[0]);
    if (known.length) { yield '*~n They look at the bread.'; if (known.length < 4) known.push([1, '(Say nothing.)', '*~n You could say one. You do not.']); const k = yield known.map(q => q[1]); yield known[k as number][2]; }
    else yield '*~D Nobody does. You do not, either.';
    yield '*~n Sela tears the loaf. There is a piece for each of you. Then there is one left.'; yield '@sela ~n That one is for down there.';
    const k = yield ['I will take it to Anka tonight.', 'You should take it to her yourselves.', 'After the stone is up.']; c.f.st_told = (k as number) + 1; c.f.st_table = 1;
    if (k === 0) yield '@imrae ~n Then please tell her who chose the word, and do not round it.';
    if (k === 1) { deed(c, 'they_go'); yield '*~n Nobody moves. Then somebody does. It takes a while until you see that it is Eda, looking for her other shoe.'; yield '@eda ~n I have not been down those stairs for eleven years.'; yield '@gant ~n They are open.'; }
    if (k === 2) yield '*~n Sela wraps the piece in a cloth, and puts it on the shelf.';
    yield '@eda ~q And the stone?'; yield '@imrae ~n I will write the order tonight, "to be collected", and it will be collected by daylight, with my name under it.'; deed(c, 'fetch_stone'); } },

  // ── who tells Anka
  { id: 'anka_told', who: 'anka', now: true, when: c => told(c) === 1 && !c.f.st_pullyes, *say(c) { yield '*~n You hold out the piece of bread. She looks at it. She looks at your face. She does not take it yet.'; yield '~s Say it.'; yield* hears(c, true); c.f.st_pullyes = 1; deed(c, 'lay_rope'); } },
  { id: 'anka_five', who: 'anka', now: true, when: c => told(c) === 2 && c.is('next_day') && !c.f.st_pullyes, *say(c) {
    yield '~n Five of them. In their good coats. At three in the morning. ~s With bread.'; yield '~n I said, from the beginning. So they told it from the beginning. Each of them had a piece. It got light.';
    const i = yield ['And the girl?', 'What did you say?']; yield i === 0 ? '~n She had knocked. I told her that it was a good, loud knock. ~D Then she cried.' : '~n That I had not known that somebody was sent.';
    yield '~n Then I told them mine.'; for (const l of MINE) yield l; yield '~s We pull. Every loop. ~n They can carry the water.'; c.f.st_pullyes = 1; deed(c, 'lay_rope'); } },
  { id: 'anka_ask', who: 'anka', now: true, again: 'always', when: c => told(c) === 3 && !c.f.st_pullyes, *say(c) {
    yield said(c, 'anka_ask') ? '~s The stone. ~q Well?' : '~n Sixty tons, up all twelve, in one night. ~q Who pays for that?'; const i = yield ['The weighmaster does.', 'There is something I have to say first.', 'I will come back.'];
    if (i === 2) { yield '~n It will still be sixty tons.'; return; } if (i === 1) { c.f.st_told = 1; yield* hears(c, false); c.f.st_pullyes = 1; deed(c, 'lay_rope'); return; }
    yield '~n Double rate, then. And something hot that is not soup. ~q What is it for?'; const j = yield ['It closes a hole.', '(Say nothing.)']; yield j === 0 ? '~s Does it. ~D ...Does it. ~n At dusk, then.' : '*~n She waits. You look at the river. ~n She says, at dusk, then.'; c.f.st_pullyes = 1; deed(c, 'lay_rope'); } },
  { id: 'veck_full', who: 'veck', now: true, when: c => !!c.f.st_pullyes && told(c) < 3 && c.is('raft'), *say() { yield '~F I have been up and down it three times. ~D I do not want to say it if it is not so.'; yield '*~n The rope lies all the way up the first stair. In every loop there is somebody. A woman holds one, and has not put it on yet.'; yield '~w That is Noh Bai\'s. Left-handed. ~n Turn it round. ~D There. That is right.'; yield '~W Fifty-four.'; } },

  // ── the pull
  { id: 'anka_pull', who: 'anka', now: true, again: 'always', when: c => c.is('raft') && !!c.f.st_pullyes && !c.is('stone_up'), *say(c) {
    if (told(c) < 3) { yield '~s Water lifts it. People move it. You work the water.'; yield '~n If somebody falls, what do they do?'; yield '*~n "They let go," says the whole stair, up to the second landing.'; if (IN_LOOP[c.ally] && !c.f.st_inloop) { c.f.st_inloop = 1; yield IN_LOOP[c.ally]; } } else { yield '~s Water lifts it. We move it. You work the water. ~n There are seventeen of us.'; yield '*~n She walks along the rope, and steps round every loop that has nobody in it.'; }
    const i = yield ['Pull.', 'Not yet.']; if (i === 0) { deed(c, 'start_pull'); yield '~S Lean!'; } else yield '~n Then not yet.'; } },
  { id: 'anka_knew', who: 'anka', now: true, when: c => told(c) === 3 && c.is('stone_up') && !done(c), *say(c) {
    yield '*~n She has walked round the hole twice. She has been to the house, and looked at the door. She has counted.'; yield '~S You let me lean on that rope, and you knew.'; const i = yield ['Yes.', 'I was going to tell you.']; yield i === 0 ? '~s Good. ~n That is one straight word.' : '~q When?';
    yield '@eda ~n I sent a child down. They had shut the stair.'; yield '~q You sent somebody?'; yield '*~n The team stands in the wet grass. Nobody takes off the rope.'; for (const l of MINE) yield l; yield '~s I would have pulled it anyway. ~D You could have asked.'; } },

  // ── the page
  { id: 'page', who: 'eda', now: true, again: 'always', when: c => c.is('dawn') && c.is('stone_up') && c.ready('twelfth') && !done(c), *say(c) {
    yield said(c, 'page') ? '~n Take your time. ~r I have hay.' : '~n It is light. ~w Well. ~q What does it say?'; if (!said(c, 'page')) yield '*~n The stone lies beside the hole. If it goes in, the basin will hold water. If it stays out, one can stand it up and write on it.'; if (!said(c, 'page')) yield '*~n Everybody looks at your pencil.';
    const i = yield ["I'm ready to finish this page.", 'Not yet.']; if (i !== 0) { yield '~w It has been dry for eleven years. It will be dry for another cup of tea.'; return; }
    const ch: Choice = yield { decide: 'twelfth' }; yield* twelfth(c, ch); } },
];

/** What is seen and said when the last page is done: first the line in print, then the stone, then the people. */
function* twelfth(c: SC, ch: Choice): Say {
  const knew = told(c) < 3;
  if (ch === 'publish') { yield '*~W You write: "Basin twelve: meadow."'; yield '*~n They stand the stone on its edge. It takes all of them. The polished side looks down over the city, and there is nothing on it yet.'; yield '@eda ~n There. ~w It weighs less, written down.'; yield knew ? '@anka ~n Give her the names. ~s Front to back. Slowly. I will tell you where you say them wrong.' : '@anka ~n Put their names on it. ~s You can read them out to me. You owe me that many words.'; yield '@imrae ~n I shall go down now, because the queue will be at the door already, and I should like to bring them chairs.'; yield '@kip ~p Can I read some, I can do it all in one breath, ~D I will not do it all in one breath.'; }
  if (ch === 'seal') { yield '*~W You write: "Basin twelve: full."'; yield '*~n The stone goes in. You hear it fit. And then you do not hear the gorge any more.'; yield '*~n It is quiet for a moment. Then the grass begins to move.'; yield '@imrae ~n Twelve. ~D Twelve.'; yield '@eda ~n It sounds just as it did. ~D I had forgotten that I liked it.'; yield knew ? '@anka ~s Take off the rope. ~n We are going home.' : '@anka ~n That is what it was for. ~D That is what you had us pull.'; yield '@kip ~F The hay! Is nobody going to get the HAY?'; }
  if (ch === 'amend') { yield '*~W You write: "Basin twelve: four hands and a thumb. This spring."'; yield '*~n The stone goes in. You hear it fit. Then, until noon, every basin sends up one hand of water.'; yield '*~n On every wall in the city a pale strip is left, a hand high.'; yield '@eda ~n Four hands and a thumb. ~r You could at least have rounded.'; yield '@imrae ~n I have been asked not to.'; yield knew ? '@anka ~n Cut the names in the sill, where it runs over. ~s So that one can put a hand in.' : '@anka ~n A hand each. ~s So that is what they give. ~n Cut the names where it runs over.'; yield '@kip ~q Do we do it again next spring, everybody, ~J can I hold the stick?'; }
  const a = c.ally; if (a === 'dao') yield { publish: '@dao ~t Meadow. ~W M. E. A. ~n I can read most of that.', seal: '@dao ~n It holds. I looked.', amend: '@dao ~w Hands and thumbs. ~p I can read that.' }[ch]; if (a === 'tavik') yield { publish: '@tavik ~n A basin with no water in it, and it says so.', seal: '@tavik ~n I helped to lift it. ~D It was easy.', amend: '@tavik ~n I have never seen water go uphill because it was asked.' }[ch];
  if (a === 'hanzei') yield { publish: '@hanzei ~n One word. And it is the right one.', seal: '@hanzei ~D I know this silence.', amend: '@hanzei ~n A figure, with a date on it.' }[ch]; if (a === 'wick') yield { publish: "@wick ~n It's still a good field. ~p You could land on it.", seal: "@wick ~j It's so shiny! ~d ...I thought it'd feel better.", amend: '@wick ~q Is that it? It only comes up to my knees!' }[ch];
}
/** What happens when one of the other eight pages is done. The line in print comes first. Three of these are talks (Gullet, First, Sixth, each in its third answer); in the rest somebody does something, or nobody says anything. */
export const REACT: Record<string, Record<Choice, string[]>> = {
  gullet: {
    publish: ['*~W You write: "Towpath: open. Rope for hire, by the day."', '*~n Anka reads it, and goes out with a pot of red paint. You hear her stop at one loop after the other.'],
    seal: ['*~W You write: "Towpath: closed. Hauling team only."', '*~n Anka folds the sheet until it is as small as a stamp, and pushes it under the short leg of the table.'],
    amend: ['*~W You write: "Twenty-six posts. Put a hand in."', '@veck ~n And then the names. In the right order. ~t Front to back, as they walked. ~w "Noh Bai. Tuya Banh. Goh Ama."', '*~n He goes on. When he gets near the end of the rope, Anka goes out to see to the kettle.'],
  },
  first: {
    publish: ['*~W You write: "Grain first. People after."', '*~n Kip reads it out from the top of the gate, very loudly. Nine barges begin to move at once. On the bank forty people sit down.'],
    seal: ['*~W You leave the line about the gate empty.', '*~n Kip looks at it for a while. Then she looks at you, and picks up her crank, because somebody is shouting.'],
    amend: ['*~W You write: "From supper to midnight: people."', '@kip ~O At NIGHT, with lamps, on all the gates?', '*~n She has gone. You can hear her run up from gate to gate, and bang on every one of them.'],
  },
  fourth: {
    publish: ['*~W You write: "Granaries: five."', '*~n Sela dries her hands, takes the old map off the wall, and wraps a loaf in it for you.'],
    seal: ['*~W You write: "Granaries: eight."', '*~n It says so on the old map as well. Sela has turned round to the oven.'],
    amend: ['*~W You write: "Bread today: two thousand and eleven."', '*~n Sela is already outside with a piece of chalk. When you leave, people are standing in front of the Warm Wall, and reading it.'],
  },
  sixth: {
    publish: ['*~W You write: "The Hour Bell. Rung by hand, by Gant."', '*~n Under the window somebody reads it out. Then they call his name. He looks at the window, and does not go to it.'],
    seal: ['*~W You write: "The Hour Bell. It rings by itself."', '*~n He nods. It is ten to. He takes the bucket, and goes up.'],
    amend: ['*~W You write: "Silent from midnight to six."', '@gant ~q And if someone has to know what time it is?', '*~n Kip has come up behind you, to see.', '@kip ~w Then it is night.'],
  },
  ninth: {
    publish: ['*~W You write: "White water, into Softwater, by this gutter."', '*~n The Stamper stops. You had not noticed how loud it was. Up in the loft somebody is just saying, "and then he cried".'],
    seal: ['*~W You write: "Water: clear."', '*~n Nesu mixes the white for it herself. It takes the whole pot. She washes the brush in the gutter.'],
    amend: ['*~W You write: "Settling pool."', '*~n Nesu goes out behind the mill, takes hold of the bench, and turns it round. It takes three tries. You help with the last one.'],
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
    publish: ['*~W You write: "Next cut: the summit."', '*~n Ondai goes up once more by herself. She comes down with a small white flower, and gives it to the clerk. He does not know where to put it.'],
    seal: ['*~W You write: "One mountain."', '*~n Lo Wen looks at the page, and at the hill, and at the page. Then the hammers begin again, and he writes down a block.'],
    amend: ['*~W You write: "Tier one, block one: a doorstep, in the Fifth."', '*~n Lo Wen has all nine books out on the grass before you have finished the line. He reads the first entry out to the hill. The echo comes back late.'],
  },
};
