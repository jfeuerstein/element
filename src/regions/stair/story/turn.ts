import type { Choice } from '../../../game/state';
import { deed, done, said, told, type Beat, type SC, type Say } from './base';
import { postsRead } from './gullet';
/** The turn: five people at one table, who tells Anka, the Long Pull, and the page at the Sink. */

/** What Anka does with it, however it reaches her. */
function* hears(c: SC, bread: boolean): Say {
  yield '*~n She sits down on the rope. You say it standing up, where she can see you.'; const i = yield ['They opened the top gate, because of the fire.', 'They sent a child to warn you.'];
  if (i === 0) { yield '~s I know. ~D Say the rest.'; yield '*~n You say the rest. The lamp. The last gate. The child with the corks on.'; } else yield '~O What child?';
  yield '*~n You tell her how far the child got, and how it knocked.'; yield '~n Somebody sent word. ~D All this time I thought that nobody had remembered we were down here.';
  yield '~q How old?'; yield '*~n Fourteen.'; yield '~n And it was midnight, so they had shut. ~y Of course they had. It was midnight.';
  yield bread ? '*~n She tears the bread into sixteen pieces. She is very exact about it.' : '*~n She gets up and counts the team. It is sixteen. She counts it again.'; yield '~s We pull. Every loop. ~D Not for them. ~s So that it is finished.';
}

/** Whoever walks beside you takes a loop too, and is told whose it is. */
const IN_LOOP: Record<string, string> = {
  dao: '@dao ~n They gave me loop twenty-seven. ~w Veck said, careful, she was strong.', tavik: '@tavik ~n Loop twenty. ~D I asked what he used to sing. ~y They all looked at me, and nobody knew how it began.',
  hanzei: '@hanzei ~n I asked for a loop at the back. ~D It had a name. ~s They all have a name.', wick: "@wick ~j I've got thirty-six! It goes round me TWICE! ~p He was ENORMOUS!",
};

export const beats: Beat[] = [
  /** Everybody has one piece, and thinks that it is all of it. The number is not said before it is counted here. */
  { id: 'table', who: 'you', at: [464, -1734], label: 'Sit down at the table', when: c => c.is('table') && !c.f.st_table, *say(c) {
    yield '*~n It is past midnight. Five people sit round one loaf. Nobody has taken off a coat.'; yield '*~n You put three things on the table. Half a bird. A page cut out along a ruler. A sheet of pencil.';
    yield '@sela ~s Eat first.'; yield '*~n Nobody eats.';
    yield '@imrae ~n I should like to say at once that it was my doing.'; yield '@sela ~s It was not. ~D It was my lamp.'; yield '@gant ~n What? ~s No. I shut the stair. That was me.'; yield '@imrae ~s With respect, I have paid for it. ~n There is a receipt.';
    yield '*~n They are all talking at once now. It sounds like the floating market, only that everybody wants to be the one who pays.';
    yield '@eda ~n I would open it again.'; yield '*~n That stops them.'; yield '@eda ~n You would all have burned. I would do it tonight. ~D I would only count for longer.';
    const i = yield ['Tell them about the child.', '(Say nothing.)']; yield i === 0 ? '*~n You say it. They all look at the sheet of pencil. One of them looks at the table.' : '*~n You say nothing. She pulls the sheet of pencil towards her, and puts a finger under the thin white line.'; yield '@eda ~n I sent word down to the rope, by a small one with corks on. I gave it three hundred. ~D It did not get there.';
    yield '@gant ~D What sort of small one?'; yield '@eda ~n Quick. ~t Very well brought up.'; yield '*~n Gant takes off his gloves. You have not seen his hands before.';
    yield '@gant ~n It was midnight. I had just shut. ~D And there was a knocking. ~y I thought, whoever knocks like that can wait until six.'; yield '*~n Nesu has folded the corner of her apron, and folded it again, until there is nothing left of it to fold.';
    yield '@nesu ~D I was told that one knocks twice, and then one waits.'; yield '*~n It takes them a moment. Eda gets up. She goes round the table, and stands in front of her, and looks up.'; yield '@eda ~O You have grown.';
    yield '@nesu ~n I was fourteen. The runner had a cold, and I had his corks on. ~D I waited, and then I heard the water. ~y If I had banged.'; yield '@eda ~D I have you on my door. ~n I cut you in with the others.'; yield '*~n She holds up a thumb, and looks at it, and folds it away. She is taking one off.';
    yield '@sela ~q How many, then? ~D I never asked. I always thought that somebody else would know.'; const counted = said(c, 'veck_first') || said(c, 'doorpost'), j = yield [counted ? 'Thirty-seven.' : 'I do not know.', '(Let Eda say it.)'];
    if (counted && j === 0) yield '*~D Nobody has said it before. It is not a loud word. The ovens go on breathing.'; else { if (j === 0) yield '@sela ~n No. ~D Nobody does. That is how one does it.'; yield '@eda ~D Thirty-eight. ~n No. ~W Thirty-seven.'; }
    yield '@imrae ~n I wrote "cloudburst". I did not write how many, because nobody in the office knew. ~D It would have been a walk of an hour.'; yield '@sela ~q Does anybody here know one of their names?';
    if (postsRead(c) || c.f.st_loops) { yield '*~n Nobody does. They look at the bread.'; const k = yield ['Bae Soto. He sang.', 'Noh Bai was left-handed.', 'They are cut into the posts.']; yield k === 0 ? '@gant ~D I used to hear that. In the evening, when the wind was right. ~n I thought it was the river.' : k === 1 ? '@nesu ~n Noh Bai. ~D Say it again, I would like to know how it is spelled.' : '@imrae ~q Into the posts? ~D Where one can read them? ~y ...I see. One would have to go there.'; }
    else yield '*~D Nobody does. You do not, either.';
    yield '*~n Sela tears the loaf. There is a piece for each of you. Then there is one left.'; yield '@sela ~n That one is for down there.';
    const k = yield ['I will take it to Anka tonight.', 'You should take it to her yourselves.', 'After the stone is up.']; c.f.st_told = (k as number) + 1; c.f.st_table = 1;
    if (k === 0) yield '@imrae ~n Then please tell her who chose the word. ~D And do not round it.';
    if (k === 1) { deed(c, 'they_go'); yield '*~n Nobody moves. Then somebody does. It takes a while until you see that it is Eda, looking for her other boot.'; yield '@eda ~n I have not been down those stairs for eleven years. ~r I am told that they never close.'; yield '@gant ~n No. ~D They do not.'; }
    if (k === 2) { yield '*~n Sela wraps the piece in a cloth, and puts it on the shelf.'; yield '@gant ~D After. Yes. ~y That is what we said, too.'; }
    yield '@eda ~q And the stone? ~n It is no use to anybody, lying in a field.'; yield '@imrae ~n I will write the order. To be collected. By daylight, and with my name on it. ~D I have had it in my collar for some time.'; deed(c, 'fetch_stone'); } },

  // ── who tells Anka
  { id: 'anka_told', who: 'anka', now: true, when: c => told(c) === 1 && !c.f.st_pullyes, *say(c) { yield '*~n You hold out the piece of bread. She looks at it. She looks at your face. She does not take it yet.'; yield '~s Say it.'; yield* hears(c, true); c.f.st_pullyes = 1; deed(c, 'lay_rope'); } },
  { id: 'anka_five', who: 'anka', now: true, when: c => told(c) === 2 && c.is('next_day') && !c.f.st_pullyes, *say(c) {
    yield '~n Four people in their good coats, and a girl in an apron. At three in the morning. ~r With bread.'; yield '~y They all wanted to be the first to say sorry. ~s I said, I do not want that. I want it from the beginning.';
    yield '~n So they told it. Each of them had a piece. They kept correcting each other. ~D It was light before they had got to the end.'; const i = yield ['What did you say?', 'And the girl?'];
    if (i === 0) yield '~n I said, so somebody sent word. ~D All this time I thought that nobody had remembered we were down here.'; else { yield '~n She did not say anything. She had knocked. ~w I told her that was a good, loud knock. ~D That is when she cried.'; }
    yield '~s We pull. Every loop. ~n I have told them they can carry the water.'; c.f.st_pullyes = 1; deed(c, 'lay_rope'); } },
  { id: 'anka_ask', who: 'anka', now: true, again: 'always', when: c => told(c) === 3 && !c.f.st_pullyes, *say(c) {
    yield said(c, 'anka_ask') ? '~s The stone. ~q Well?' : '~n Sixty tons, up all twelve, in one night. ~q Who pays for that?'; const i = yield ['The weigher does.', 'There is something I have to say first.', 'I will come back.'];
    if (i === 2) { yield '~n It will still be sixty tons.'; return; } if (i === 1) { c.f.st_told = 1; yield* hears(c, false); c.f.st_pullyes = 1; deed(c, 'lay_rope'); return; }
    yield '~n Double rate, then. And something hot that is not soup. ~q What is it for?'; const j = yield ['It closes a hole.', '(Say nothing.)']; yield j === 0 ? '~s Does it. ~D ...Does it. ~n At dusk, then.' : '~n That is how they say it up there, too. ~s At dusk, then.'; c.f.st_pullyes = 1; deed(c, 'lay_rope'); } },
  { id: 'veck_full', who: 'veck', now: true, when: c => !!c.f.st_pullyes && told(c) < 3 && c.is('raft'), *say() { yield '~F I have been up and down it three times. ~D I do not want to say it if it is not so.'; yield '*~n The rope lies all the way up the first stair. In every loop there is somebody. A woman holds one, and has not put it on yet.'; yield '~w That is Noh Bai\'s. Left-handed. ~n Turn it round. ~D There. That is right.'; yield '~W Fifty-four.'; } },

  // ── the pull
  { id: 'anka_pull', who: 'anka', now: true, again: 'always', when: c => c.is('raft') && !!c.f.st_pullyes && !c.is('stone_up'), *say(c) {
    if (told(c) < 3) { yield '~s Water lifts it. People move it. You work the water. ~n That is all there is to know.'; yield '~n There is no singing. ~w If somebody falls, what do they do?'; yield '*~n "They let go," says the whole stair, up to the second landing.'; if (IN_LOOP[c.ally] && !c.f.st_inloop) { c.f.st_inloop = 1; yield IN_LOOP[c.ally]; } } else { yield '~s Water lifts it. We move it. You work the water. ~n There are seventeen of us. It will be a long night.'; yield '*~n She walks along the rope, and steps round every loop that has nobody in it.'; }
    const i = yield ['Pull.', 'Not yet.']; if (i === 0) { deed(c, 'start_pull'); yield '~S Lean!'; } else yield '~n It is a stone. ~r It can wait. It has practice.'; } },
  { id: 'anka_knew', who: 'anka', now: true, when: c => told(c) === 3 && c.is('stone_up') && !done(c), *say(c) {
    yield '*~n She has walked round the hole twice. She has been to the house, and looked at the door. She has counted.'; yield '~S You let me lean on that rope, and you knew.'; const i = yield ['I was going to tell you.', 'Yes.'];
    yield i === 0 ? '~s When? ~D After supper?' : '~s ...Good. ~n That is the first straight word I have had from up here.'; yield '@eda ~n I sent word. ~D It did not arrive.'; yield '~q You sent word?'; yield '@eda ~n A child, with corks on. They had shut the stair.';
    yield '*~n Anka looks at her for a long time. The team stands in the wet grass, and nobody takes off the rope.'; yield '~D Then we did have somebody. ~s And I had to pull sixty tons up a hill to hear it.'; } },

  // ── the page
  { id: 'page', who: 'eda', now: true, again: 'always', when: c => c.is('dawn') && c.is('stone_up') && c.ready('twelfth') && !done(c), *say(c) {
    yield said(c, 'page') ? '~n Take your time. ~r I have hay.' : '~n It is light. ~w Well. ~q What does it say?'; if (!said(c, 'page')) yield '*~n The stone lies beside the hole. It would fit in, or it would stand up. Everybody looks at your pencil.';
    const i = yield ["I'm ready to finish this page.", 'Not yet.']; if (i !== 0) { yield '~w It has been dry for eleven years. It will be dry for another cup of tea.'; return; }
    const ch: Choice = yield { decide: 'twelfth' }; yield* twelfth(c, ch); } },
];

/** What is said when the last page is done. The game shows the place changing between the lines. */
function* twelfth(c: SC, ch: Choice): Say {
  const knew = told(c) < 3;
  if (ch === 'publish') { yield '@eda ~n "Basin twelve: meadow." ~w There. It weighs less, written down.'; yield '@imrae ~n The queue will be at the door already. ~w I am going to bring them chairs.'; yield knew ? '@anka ~n Stand it up. ~D And read me the names. ~s Slowly. I will tell you where you say them wrong.' : '@anka ~s Stand it up, then. With their names on. ~D You can read them to me. You owe me that many words.'; yield '@kip ~t Can I read some? ~p I can do it all in one breath. ~D ...I will not do it all in one breath.'; }
  if (ch === 'seal') { yield '@imrae ~n "Twelve." ~D Twelve. ~n I could sleep.'; yield '*~n The stone goes in as if it had never been anywhere else. It is quiet for a moment. Then the grass begins to move.'; yield '@eda ~n It sounds just as it did. ~D I had forgotten that I liked it.'; yield knew ? '@anka ~s So it is full. ~D And it was never empty, and we were never here. ~n Take off the rope. We are going home.' : '@anka ~n That is what it was for. ~D That is what you had us pull. ~s I will tell Veck that he can stop counting.'; yield '@kip ~F The hay! ~q Is nobody going to get the HAY?'; }
  if (ch === 'amend') { yield '@eda ~t "Four hands and a thumb. This spring." ~r You could at least have rounded.'; yield '@imrae ~D I have been asked not to.'; yield '*~n It takes until noon. From every basin comes one hand of water, by bucket and by gate. On every wall in the city a pale strip is left.'; yield knew ? '@anka ~n Cut the names in the sill, where it runs over. ~D Then they are under water. ~s Again. ~w But this time you know it.' : '@anka ~n A hand each. ~s That is what they are giving. ~D You can put the names where the water runs over them. Then somebody is with them.'; yield '@kip ~q So do we do it again next spring? ~j Everybody? ~J Can I hold the stick?'; }
  const a = c.ally; if (a === 'dao') yield { publish: '@dao ~t Meadow. ~W M. E. A. ~n I can read most of that. ~D It is a hard word to put on a map.', seal: '@dao ~n It holds. I looked. It will hold for a hundred years. ~D That is what bothers me.', amend: '@dao ~w Hands and thumbs. ~p I can read that.' }[ch]; if (a === 'tavik') yield { publish: '@tavik ~w A basin with no water in it, and it says so. ~n At home that would be a very short song. ~D But everybody would know it.', seal: '@tavik ~D I helped to lift it. ~n It was easy. It wanted to go. ~y That is the worst of water.', amend: '@tavik ~w Eleven times one hand. ~p I have never seen water go uphill because it was asked.' }[ch];
  if (a === 'hanzei') yield { publish: '@hanzei ~n One word, and it is the right one. ~D I had begun to think that they were all taken.', seal: '@hanzei ~D I know this silence. ~n It is the one after somebody has chosen well.', amend: '@hanzei ~n A figure, with a date on it. ~t So it may be wrong next year. ~W How restful.' }[ch]; if (a === 'wick') yield { publish: "@wick ~t It's still a good field. ~p You could land on it.", seal: "@wick ~j It's so shiny! ~d ...I thought it'd feel better.", amend: "@wick ~q Is that it? It only comes up to my knees! ~t ...Everybody's knees, though." }[ch];
}
/** What the voices of the other eight pages say when their page is done. */
export const REACT: Record<string, Record<Choice, string[]>> = {
  gullet: {
    publish: ['@anka ~n Open. ~s Then I will paint the loops that are not for hire.', '@veck ~F I have never counted strangers. ~t Do they stand still?'],
    seal: ['@anka ~n Closed. ~w Good. ~r Thin soup.', '@veck ~p Sixteen, then. ~D I know sixteen.'],
    amend: ['@veck ~O With the names? All of them? ~q In the right order?', '@anka ~s Front to back. As they walked. ~D I will tell you who was last.', '*~n She does not tell you today.'],
  },
  first: {
    publish: ['@ilo ~s It says grain. ~q Would you call an onion a kind of grain? ~F Think before you answer.', '@kip ~t So the bread goes first, and the people wait. ~p I will put out a bench.'],
    seal: ['@ilo ~J Whoever shouts! ~p I have been getting ready for this since Tuesday.', '@kip ~s You are going to go away again. ~y I LIVE here.'],
    amend: ['@kip ~O At NIGHT? With lamps? On all the gates?', '@ilo ~t So by day I am an onion, and by night I am a person. ~w I had not looked at it like that.'],
  },
  fourth: {
    publish: ['@sela ~n Five. ~D There. Anybody can count hats.', '@imrae ~n Three provinces will be here by the end of the week. ~y I shall need a great many chairs.'],
    seal: ['@imrae ~n Eight. ~t Then somebody will have to build three roofs, so that it is not a lie. ~r Only the roofs.', '@sela ~d So people will go on walking round it. ~n Well. ~D I do, too.'],
    amend: ['@sela ~q How many loaves? Every day? On my wall? ~O Where people can SEE it?', '@imrae ~n A figure that is true each morning, and gone by the evening. ~D I have never been given one of those.'],
  },
  sixth: {
    publish: ['@gant ~q What? ~F My name? On the bell?', '@kip ~J Everybody is going to bring you SOUP!', '@gant ~D That is what I mean.'],
    seal: ['@gant ~n By itself. ~s Good. ~y It is ten to.', '@kip ~s But it does NOT do it by itself. ~d He is standing right there.'],
    amend: ['@kip ~p It says that from midnight to six it does not ring! ~j So nobody is late, they are only asleep!', '*~n Gant reads it twice. He stands in front of midnight like somebody in front of cold water.', '@gant ~q And if someone has to know what time it is?', '@kip ~w Then it is night.'],
  },
  ninth: {
    publish: ['@nesu ~n Then the mill has to stop. ~t It has never been quiet in here. ~D I will have to think.', '@gant ~p No more tock.'],
    seal: ['@nesu ~n Clear water. ~r You will need a lot of white for that. ~D It all goes down the same gutter.', '@gant ~q What? Clear? ~s Which water are you looking at?'],
    amend: ['@nesu ~n Where the bricks are. ~D Then somebody will have to take them out. And ask them where they are from.', '@gant ~n It has to stand there until it is clear? ~w Yes. ~D I know how that is.'],
  },
  eleventh: {
    publish: ['@miryel ~n Land. ~t Then I get a seat in the guild. ~q Does it rock?', '@ilo ~J Ha! Tax! ~t ...Wait. ~y Then I was overtaken by a FIELD.'],
    seal: ['@miryel ~n Water. ~w Nobody asks water to come to a meeting.', '@ilo ~s Then she needs a number. ~j I have brought the paint.'],
    amend: ['@miryel ~n Both. ~W You wrote down both.', '*~n She stands and looks at it for so long that the raft goes down a little.', '@ilo ~t Two clerks, at one table. ~r One of them will have to sit in the water.'],
  },
  kilnback: {
    publish: ['@kori ~n Eleven. ~w It is a good age. ~r You can do quite a lot when you are eleven.', '@tull ~d Then somebody has to take down the sign. ~s Carefully! ~D It is older than the fire.'],
    seal: ['@tull ~J Two hundred years! ~p In ink! ~w Now it is true twice!', '@kori ~n Two hundred. ~s Then I had better go and see to it. ~y It is nearly three hours since anybody did.'],
    amend: ['@tull ~q A list? ~t Of everybody who keeps it? ~p Then my father goes on it! ~D Then everybody goes on it who ran.', '@kori ~t A night each. There are sixty of us. ~O That is fifty-nine nights when it is NOT ME.'],
  },
  halfmountain: {
    publish: ['@lowen ~n Ten years. ~t I will need the tenth book. ~D And the flower.', '@ondai ~n It is bread. ~s I will learn to sit lower.'],
    seal: ['@ondai ~n Whole. ~r It has not been whole since my grandmother. ~D It is kindly meant.', '@lowen ~F So the half that is missing is not missing. ~t And I have sold it. ~q To whom?'],
    amend: ['@lowen ~O Every block? With the house that it is in? ~J But I HAVE that! ~D Nobody has ever...', '*~n He has to sit down. He takes off the board first. It has left a mark on his coat.', '@ondai ~w So the top stays where it is. ~n And the rest is only out.'],
  },
};
