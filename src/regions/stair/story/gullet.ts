import { asks, by, deed, done, light, said, told, type Beat, type Idle, type SC } from './base';
/** The gorge.
 * Anka gives orders and asks short questions, and she ends on one or the other.
 * Veck counts, loses count, starts again, and stops somewhere in the middle. He finishes once: `veck_full`. */

/** What the ally does while you are in the loop: there is only one loop to give away. */
const AND_ME: Record<string, string[]> = {
  dao: ['@dao ~q And me? ~s I can carry the barge.', '@anka ~s Take the pole. When the rock comes, push. ~q Can you push?'],
  tavik: ['@tavik ~t I could just freeze the river, and we walk.', '@anka ~q And the barge? ~s Take the pole.'],
  hanzei: ['@hanzei ~n I am used to watching other people pull. ~s Give me something to hold.', '@anka ~s The pole.'],
  wick: ["@wick ~J Do I get one? ~d I don't get one.", '@anka ~s You get the pole. ~q Can you hit a rock with it?'],
};

/** The posts along the path, bottom to top. The first is the landmark. Whoever builds the path sets these down on its water side. */
const POSTS: [id: string, x: number, z: number, lines: string[]][] = [
  ['post1', 85, -742, ['*~n The rope has cut a spiral into the wood, as deep as a thumb. You put your hand in.', '*~t There are letters at the bottom of the groove, where only the rope would read them. "Noh Bai."']],
  ['post2', 102, -860, ['*~n "Ruan Po." Under it, smaller: "Ruan Gil." Under that, smaller still: "the younger one".']],
  ['post3', 171, -982, ['*~n "Bae Soto." After the name somebody has cut one more word, and taken more trouble over it. "Sang."']],
  ['post4', 271, -1112, ['*~n "Hoa Lin." And under that: "Set down a basket first."']],
  ['post5', 321, -1180, ['*~n "Dorai Ren." There is nothing under it.', '*~t The groove is deeper here than on the others. Somebody comes by and keeps it clean.']],
];
export const postsRead = (c: SC) => POSTS.filter(p => said(c, p[0])).length;

export const beats: Beat[] = [
  { id: 'anka_size', who: 'anka', when: c => !c.is('hauled'), *say(c) {
    c.learn('s_post'); yield '~s You. ~q How heavy are you?'; const i = yield ['Heavy enough.', 'Why?']; c.f.st_heavy = (i as number) + 1;
    yield i === 0 ? '~n Good. ~s Come here. Turn round.' : '~n There is a gap in the rope. ~q Do you see it? ~s Turn round.';
    yield '*~n Behind her lies a barge full of millet, and in front of it a rope with loops in it. Most of the loops hang empty.';
    const j = yield ['I will take that one.', 'Which one is free?'];
    yield j === 0 ? '~S Not that one! ~s This one.' : '~s This one. ~S Only this one.';
    yield '*~n The others make room. They step round the empty loops as if there were somebody in them.';
    yield* asks([['Whose was it?', ['~n He went home to the delta, to his mother. ~s Put your arm through.']], ['What do I do?', ['~s Lean on the knock. Breathe when it is quiet. ~q Can you do that?']]], 'Give it here.');
    yield '~n We start at the First Post. ~s If you fall, you let go. ~S You let go. Say it.';
    const k = yield ['I let go.', 'And the barge?']; if (k === 1) { yield '~S The barge is millet. ~s Say it.'; yield '*~n You say it. Sixteen people stand there and listen to you say it.'; } else { yield '~s Again. ~q What do you do?'; yield '*~n You let go, you say. Sixteen people stand there and listen.'; }
    if (AND_ME[c.ally]) for (const l of AND_ME[c.ally]) yield l;
    deed(c, 'give_loop'); } },
  { id: 'anka_again', who: 'anka', again: 'always', when: c => said(c, 'anka_size') && !c.is('hauled'), *say(c) { yield '~n The barge is where you left it. ~q Well?'; const i = yield ['I am ready.', 'Not today.']; if (i === 0) { yield '~q And if you fall?'; yield '*~n You let go, you say.'; deed(c, 'give_loop'); } else yield '~s Then do not stand on the rope.'; } },
  { id: 'anka_rest', who: 'anka', when: c => c.is('hauled'), *say(c) {
    c.f.st_rope = 1; c.learn('s_breath'); yield '~s Sit. ~q Is anything broken?'; yield '*~n She hands you tea in the lid of something. It is the lid that people here use for guests.'; yield '~n This is the Long Breath. ~s So breathe.';
    yield* asks([['Who was knocking?', ['~n Rin, with a stick, on the rail. We had a caller. Now we have a stick. ~s Drink.']], ['You could hire more people.', ['~q For which loop?', '*~n You both look at the rope.']], ['Do you pull at night, too?', ['~n We did. The flour had to be up there before they lit the ovens. ~s Not any more.']]], 'Good tea.');
    yield '~q Is it?'; } },
  { id: 'anka_page', who: 'anka', when: c => said(c, 'anka_rest'), *say(c) {
    c.hear('gullet', 'a'); if (done(c) === 'seal' && told(c) < 3) { yield '~n It is mules that walk that path now. ~s Ask Veck.'; return; }
    yield '~q You draw things? ~s Then draw this path. Open, and people pay us to use the rope, and stand in the wrong loop.'; yield '~n Or closed, and nobody pays us. ~q Which is it?'; const i = yield ['What do you want?', 'I do not know yet.'];
    yield i === 0 ? '~n To be asked before it is printed. ~q Is that so much?' : '~s Then walk it again. With your eyes open.'; } },
  /** She does not tell it again. She says how she wants it told. */
  { id: 'anka_face', who: 'anka', when: c => c.is('hauled') && said(c, 'sink') && said(c, 'eda_meadow') && !c.f.st_table, *say() {
    yield '~q You have been up there? ~s Sit.'; const i = yield ['It was not a cloudburst.', 'How do you know?'];
    yield i === 0 ? '~n No. ~s I was dry that night. Then I was not.' : '~q Do you think that I cannot read a face?';
    yield '~n They know something, up there. ~s Do not bring it to me in pieces. Bring it whole, and say it out loud.'; } },
  { id: 'anka_flats', who: 'anka', when: c => c.is('hauled') && light(c) && !!c.page('flats'), *say(c) { yield by(c, 'flats', '~n Forty carts a tide go over the mud now, because of your page. ~q Do you know who pulls them out?', '~n No road over the flats, your page says. My cousin walked it on Monday. ~q Shall I tell him?', '~n A page that says when to be afraid. I have that one on my wall. ~q Can you draw one for the rock?')!; } },

  { id: 'veck_first', who: 'veck', when: () => true, *say(c) {
    yield '*~n He is letting the rope run through his hands, and his lips move.'; yield '~n Fifty, fifty-one, ~q yes? What is it? ~d Now you have made me lose it. One.'; const i = yield ['I am sorry.', 'How many should it be?'];
    yield i === 0 ? '~p Quiet is better than sorry. ~n Two. Three.' : '~p It was fifty-four yesterday. That is no reason. ~n Two. Three.'; yield '*~n You wait. He goes all the way through it, and gets to fifty-four.';
    if (done(c) && done(c) !== 'seal') { yield '~n And now I say who. That takes longer. Seventeen is yours, he went home, eighteen is Duan Ake, nineteen walks, twenty...'; return; }
    yield '~n Fifty-four loops. And walking, that is another number, that is sixteen. And one is yours, he went home, so that leaves...'; yield '*~n He stops there. His fingers go on for a while.'; } },
  { id: 'veck_page', who: 'veck', when: c => said(c, 'veck_first'), *say(c) {
    c.hear('gullet', 'b'); c.learn('s_bridge'); yield '~n Twelve posts as far as the Swaybacked Bridge, and fourteen after it, that is twenty-six. ~t Or do I count the broken one twice? ~q Have you put your hand in one? In the groove?';
    if (postsRead(c) > 0) { yield '*~n You say what you found there. He looks at his knife, and puts it away.'; yield '~w At night, when they are asleep. The first one took me a winter. The second...'; } else yield '~n No. People do not. It is wet in there.';
    const i = yield ['Should people stop and look?', 'Should the page leave it alone?']; yield i === 0 ? '~t They would stop, and the carts behind them would stop, and somebody would shout, and get down to see what they are all looking at, ~q what was I saying?' : '~n Then it is only me who knows where they are. I am eighty. ~t Eighty-one. ~q What month is it?'; } },
  /** One loop a visit. He never adds them up. */
  { id: 'veck_loops', who: 'veck', again: 'turns', when: c => said(c, 'veck_page') && !done(c), *say(c) {
    const n = +(c.f.st_loops ?? 0) % 8; c.f.st_loops = +(c.f.st_loops ?? 0) + 1; if (n === 3) { yield '~n Twenty. Bae Soto. He sang as if somebody was paying him. It went, ~t wait. It went...'; yield '*~n He moves his lips. Nothing comes.'; return; }
    yield ['~n Nine. That is Old Fei. He owes me a hat. ~p It was a good hat, it had a, all the way round, what do you call it...', '~n Forty. Hoa Lin. With a basket on her back. ~p It never cried, that basket. ~n Forty-one, Gwon Ji. Forty-two...', '~n Thirty and thirty-one, that is the Ruan brothers. They did not speak, and they walked next to each other so that everybody should notice it. Thirty-two...', '', '~n Two. Noh Bai. Left-handed, so I turned the loop round for him. ~D I keep meaning to turn it back, and then I am already at three.', '~n Thirty-six. Little Mo. He was enormous. We had to, ~q have you ever seen a loop with a second loop in it?', '~n Twelve. Tuya Sen. She said every day that her shoes were wet. Thirteen. Iru Kan. He said every day that they were not. Fourteen...', '~w Fifty-three. Dorai Ren. He was nineteen. ~D Not so loud, you do not ask Anka about that one, ~n and fifty-four, and I turn round.'][n]; } },
  { id: 'mouth', who: 'you', at: [318, -1172], label: 'Look into the opening', when: c => !done(c), *say(c) { yield '*~n A round opening in the rock, higher than you are, and dry. There are iron bars in front of it. They are bent, all of them, outwards.'; yield '*~t The air that comes out of it smells of hay.'; if (c.ally === 'tavik') yield '@tavik ~n Ice can bend iron like that. ~D It would have to be a great deal of ice.'; } },
  /** What sealing costs. It is there on the first day only. */
  { id: 'music', who: 'you', at: [331, -1198], label: 'Listen', when: c => done(c) === 'seal' && c.is('first_day'), *say(c) {
    yield '*~n One can hear the music down here. They are dancing in all twelve basins, and there are lamps on the Twelfth.'; yield '*~n The team has come down by itself. The rope lies on the table, and Veck goes through it. At the second loop he says, "Noh Bai."'; yield told(c) < 3 ? '*~D Last night fifty people said it after him.' : '*~D Nobody looks up.';
    yield '*~n Rin wants to know what she is to say, if somebody asks her what it was that they pulled up there. "A lid," says Anka.'; } },
  { id: 'hut', who: 'you', at: [331, -1198], label: 'Look into the hut', when: c => done(c) === 'seal' && told(c) < 3 && !c.is('first_day'), *say() { yield '*~n Nobody is in. The kettle has been washed. On the table lies the rope, in one coil, and it takes up the whole table.'; yield '*~D There is a slip of paper under it, for whoever comes. "Count it."'; } },
  // the posts
  ...POSTS.map(([id, x, z, lines]): Beat => ({ id, who: 'you', at: [x, z], label: 'Put a hand in the groove', when: () => true, *say(c) {
    for (const l of lines) yield l; const n = POSTS.filter(p => p[0] !== id && said(c, p[0])).length + 1;
    if (n === 2 && c.ally === 'dao') { yield '@dao ~s Read it to me. ~D No. ~w Put my hand on it.'; } if (n === 2 && c.ally === 'wick') yield "@wick ~t I can't reach. ~q What's it say?"; if (n === 2 && c.ally === 'tavik') yield '@tavik ~n At home we put them in a song.'; if (n === 2 && c.ally === 'hanzei') yield '@hanzei ~n "Other losses." ~D That was our word for it.';
    if (n === 5) { yield '*~n That is five posts. There are twenty-six on this path, and the rope goes round all of them.'; c.clue('posts'); } } })),
];

export const idle: Record<string, Idle> = {
  anka: c => {
    const p = c.page('gullet'), d = done(c), page = p ? [by(c, 'gullet', '~n Nine strangers on the rope today. I have painted the loops red that they may not take. ~q Do you know what they ask me?', '~n Closed. It is quiet. ~q Do you like cabbage?', '~n They get off their carts, and put a hand in the post, and then they stand there. ~q How long does one let somebody stand?')!] : [];
    if (d === 'publish') return told(c) < 3 ? ['~n We got hay. Eleven years of it. ~s Smell.', ...page] : ['~n I read it on a stone, like everybody. ~q You have a mouth, have you not?', ...page];
    if (d === 'seal') return told(c) < 3 ? ['~n We pull carts for the delta now. On the flat. ~q Can you hear anything coming? ~n No. ~s Then lean.', '~n You stood here with bread, and said it out loud. ~q And then you go and write "full"? ~s Go back to the party.'] : ['~n I put that lid on. With my own back. ~s "Lean," I said.', ...page];
    if (d === 'amend') return told(c) < 3 ? ['~n I went up on my free day. Kip let it down for me, so that I could read them. ~q Did you tell her to?', ...page] : ['~n I went up to read the names. They are under water. ~q Whose idea was that?', ...page];
    if (c.f.st_table) return c.f.st_pullyes ? ['~s At dusk, at the pool. Eat first.', ...page] : ['~n Veck says that there are lights on the stair, all the way down. ~q Who walks about at this hour?', ...page];
    return ['~n Rin wants to knock faster. ~s Tell her no.', '~q Is your shoulder still red? ~s Then put fat on it.', '~n Up there they send us soup, at New Year. ~q What have they done, that they send soup?', ...page];
  },
  veck: c => {
    const p = c.page('gullet'), d = done(c), page = p ? [by(c, 'gullet', '~n Seventeen strangers, eighteen, they do not stay where one has counted them. ~d Nineteen. No.', '~n Sixteen. I can do that asleep. ~w I do, Anka says that one can hear it through the wall, one, two...', '~n A woman has read all twenty-six posts. And then she came in here and asked me about the hat, and I said, well, it was brown, ~t or was it...')!] : [];
    if (d === 'publish') return ['~w I say all of it now, in the morning, and then Rin says it, and then somebody on the path says it, and so it goes all the way down to, ~n listen.', ...page];
    if (d === 'seal') return told(c) < 3 ? ['~n I stayed. Somebody has to tell the mules where to walk. ~w This is Noh Bai\'s place, I tell them, and this is Tuya\'s, and this one...', '~n Fifty-four. ~D Nobody in it. ~y It is very light, for a rope, one could, one can carry it by oneself.'] : ['~n I say it to the posts. One. Two, that is Noh Bai. ~D They are making such a noise up there, I cannot...', ...page];
    if (d === 'amend') return ['~n They are in the right order. I went and felt. Noh Bai. Tuya Banh. Goh Ama. ~w And then my hands were so cold that I had to...', ...page];
    if (c.f.st_table && told(c) < 3) return ['~n People keep coming down and asking me which loop. Baker, from the Fourth, ~t thirty-two. Teacher, forty-one. ~q And you? No, you, behind him.', ...page];
    return ['~n Twelve, thirteen, ~q do you want something? ~n Thirteen.', '~p I dreamed that it was fifty-five. So I got up and looked, and it was, ~t what was it...', ...page];
  },
};
