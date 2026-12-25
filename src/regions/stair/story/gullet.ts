import { asks, by, deed, done, said, told, type Beat, type Idle, type SC } from './base';
/** The gorge. Anka speaks in orders and facts, five words at a time. Veck speaks in numbers, and he may have the last word. */

/** What the ally does while you are in the loop: there is only one loop to give away. */
const AND_ME: Record<string, string[]> = {
  dao: ['@dao ~q And me? ~s I can carry the barge.', '@anka ~n There is a pole. ~s When the rock comes, tell it no.'],
  tavik: ['@tavik ~t I could just freeze the river, and we walk.', '@anka ~n There is a boat on the other end of it. ~s Take the pole.'],
  hanzei: ['@hanzei ~n I am used to watching other people pull. ~s Give me something to hold.', '@anka ~n The pole.'],
  wick: ["@wick ~J Do I get one? ~d I don't get one.", '@anka ~n You get the pole. You may hit the rock with it.'],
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
    c.learn('s_post'); yield '~s You. How heavy are you?'; const i = yield ['Heavy enough.', 'Why?'];
    yield i === 0 ? '~n Nobody is. That is why there is a rope.' : '~n There is a gap, and you are the size of it.';
    yield '*~n Behind her lies a barge full of millet, and in front of it a rope with loops in it. Most of the loops hang empty.';
    const j = yield ['I will take that one.', 'Which one is free?'];
    yield j === 0 ? '~S Not that one. ~s This one.' : '~s This one. ~S Only this one.';
    yield '*~n The others make room. They step round the empty loops as if there were somebody in them.';
    yield* asks([['Whose was it?', ['~n He went home to the delta. ~s That one is alive.']], ['What do I do?', ['~n Lean on the knock. Breathe when it is quiet.']]], 'Give it here.');
    yield '~n From the First Post to the pool. You may sit down four times.'; yield '~s One rule. If you fall, you let go. ~S You let go. Say it.';
    const k = yield ['I let go.', 'And the barge?']; if (k === 1) { yield '~S The barge is millet. ~s Say it.'; yield '*~n You say it. Sixteen people stand there and listen to you say it.'; } else yield '~n Again.';
    if (AND_ME[c.ally]) for (const l of AND_ME[c.ally]) yield l;
    deed(c, 'give_loop'); } },
  { id: 'anka_again', who: 'anka', again: 'always', when: c => said(c, 'anka_size') && !c.is('hauled'), *say(c) { yield '~n The barge is where you left it. So is the loop.'; const i = yield ['I am ready.', 'Not today.']; if (i === 0) { yield '~q And if you fall?'; yield '*~n You let go, you say.'; deed(c, 'give_loop'); } else yield '~n Then not today.'; } },
  { id: 'anka_rest', who: 'anka', when: c => c.is('hauled'), *say(c) {
    c.f.st_rope = 1; c.learn('s_breath'); yield '~s You lean badly. ~w You lean honestly.'; yield '*~n She hands you tea in the lid of something. It is the lid that people here use for guests.'; yield '~n This is the Long Breath. Everybody sits here.';
    yield* asks([['Who was knocking?', ['~n Rin, with a stick, on the rail. ~s We had a caller. Now we have a stick.']], ['You could hire more people.', ['~s We are full.', '*~n You both look at the rope.']], ['Why does nobody sing?', ['~n It wants one voice, and thirty to answer.']]], 'Good tea.');
    yield '~w It is not good tea.'; } },
  { id: 'anka_page', who: 'anka', when: c => said(c, 'anka_rest'), *say(c) {
    c.hear('gullet', 'a'); if (done(c) === 'seal' && told(c) < 3) { yield '~n You still have a page about this path. ~s It is mules that walk it now. Ask Veck.'; return; }
    yield '~n You draw things. ~q This path as well?'; const i = yield ['Should it be open?', 'What should it say?'];
    yield i === 0 ? '~n Then somebody hires a rope for a day. ~s And gets into the wrong loop.' : '~n That it is narrow. ~s That it is ours.'; yield '~n If it is closed, we eat thin soup. ~n I have not made up my mind.'; } },
  /** She does not tell it again. She says how she wants it told. */
  { id: 'anka_face', who: 'anka', when: c => c.is('hauled') && said(c, 'sink') && said(c, 'eda_meadow') && !c.f.st_table, *say() {
    yield '~n You have been up there. ~s You have got the face.'; const i = yield ['Which face?', 'It was not a cloudburst.'];
    yield i === 0 ? '~n The one that they bring the soup with.' : '~n No. ~s I was dry that night. Then I was not.';
    yield '~n I do not want it whispered to me. ~s I want it said. Out loud. Standing where I can see them.'; } },
  { id: 'anka_flats', who: 'anka', when: c => c.is('hauled') && !!c.page('flats'), *say(c) { yield by(c, 'flats', '~n Your page says that there is a road over the mud. Forty carts a tide. ~s We pull up what they drop.', '~n No road over the flats, your page says. My cousin walked it on Monday.', '~n A page that says when to be afraid. ~s I have that one on my wall.')!; } },

  { id: 'veck_first', who: 'veck', when: () => true, *say(c) {
    c.learn('s_bridge'); yield '*~n He is letting the rope run through his hands, and his lips move. You wait until he gets to the end.'; yield '~p Fifty-four! ~w Fifty-four loops. It is always fifty-four. ~t I check.';
    if (done(c) && done(c) !== 'seal') yield '~n Sixteen walk. One went home. ~w And then I go on, now. I go right to the end.'; else { yield '~n Sixteen walk. One went home. ~D Then I stop counting.'; yield '*~n He does stop. His fingers go on for a while.'; }
    yield '~r That sagging thing out there is the Swaybacked Bridge. ~p It has never fallen. I ask it every morning.'; } },
  { id: 'veck_page', who: 'veck', when: c => said(c, 'veck_first'), *say(c) {
    c.hear('gullet', 'b'); yield '~n Twenty-six posts, from here to the pool. ~q Have you put your hand in one? In the groove, where the rope goes?';
    if (postsRead(c) > 0) { yield '*~n You say what you found there. He looks at his knife, and puts it away.'; yield '~w At night. When they are asleep.'; } else yield '~n No? No. ~t Nobody does.';
    const i = yield ['Should people stop and look?', 'Should the page leave it alone?']; yield i === 0 ? '~t They would stop. And the carts would stop behind them. And somebody would shout. ~p And then he would look as well.' : '~n Then there is only me. ~r I am eighty.'; } },
  /** One loop a visit. He never adds them up. */
  { id: 'veck_loops', who: 'veck', again: 'turns', when: c => said(c, 'veck_page') && !done(c), *say(c) {
    const n = +(c.f.st_loops ?? 0); c.f.st_loops = n + 1;
    if (n === 1) { yield '~n Loop forty. ~w Hoa Lin. She pulled with a basket on her back. ~p It never cried, that basket.'; return; }
    yield ['~n Loop nine. ~w Old Fei. ~r He owes me a hat.', '~n Loops thirty and thirty-one. ~w The Ruan brothers. ~r They did not speak. They walked next to each other, so that everybody would notice.', '~n Loop twenty. ~w Bae Soto. He sang as if somebody was paying him.', '~n Loop two. ~w Noh Bai. Left-handed. ~t I had to turn the loop round for him. ~D I have not turned it back.', '~n Loop thirty-six. ~w Little Mo. ~r He was enormous.', '~n Loop twelve. ~w Tuya Sen. She said that her shoes were wet. ~t They always were.', '~n Loop fifty-three. The last. ~D Dorai Ren. ~w He was nineteen. ~s You do not ask Anka about that one.'][n ? (n - 1) % 7 : 0]; } },
  { id: 'veck_fin', who: 'veck', when: c => said(c, 'veck_first') && !!c.f.fin, *say(c) { yield ['', '~n They say you finished a whole atlas. Nine hundred of them. ~t I would have counted.', '~n They say you finished an atlas, and then took it apart. ~w Eight pieces. ~p That is a good number, you can hold it.', '~n They say you stopped one page short. On purpose. ~t I could not do that.'][+c.f.fin]; } },
  { id: 'hut', who: 'you', at: [331, -1198], label: 'Look into the hut', when: c => done(c) === 'seal' && told(c) < 3, *say() { yield '*~n Nobody is in. The kettle has been washed. On the table lies the rope, in one coil, and it takes up the whole table.'; yield '*~D There is a slip of paper under it, for whoever comes. "Count it."'; } },
  // the posts
  ...POSTS.map(([id, x, z, lines]): Beat => ({ id, who: 'you', at: [x, z], label: 'Put a hand in the groove', when: () => true, *say(c) {
    for (const l of lines) yield l; const n = POSTS.filter(p => p[0] !== id && said(c, p[0])).length + 1;
    if (n === 2 && c.ally === 'dao') { yield '@dao ~s Read it to me. ~D No. ~w Put my hand on it.'; } if (n === 2 && c.ally === 'wick') yield "@wick ~t I can't reach. ~q What's it say?"; if (n === 2 && c.ally === 'tavik') yield '@tavik ~n At home we put them in a song.'; if (n === 2 && c.ally === 'hanzei') yield '@hanzei ~n "Other losses." ~D That was our word for it.';
    if (n === 5) { yield '*~n That is five posts. There are twenty-six on this path, and the rope goes round all of them.'; c.clue('posts'); } } })),
];

export const idle: Record<string, Idle> = {
  anka: c => {
    const p = c.page('gullet'), d = done(c), page = p ? [by(c, 'gullet', '~n Nine strangers on the rope today. ~s I have painted some of the loops red. They ask why.', '~n Closed. ~s It is quiet. We eat a lot of cabbage.', '~n They get off their carts, and put a hand in the post. ~D Then they stand there.')!] : [];
    if (d === 'publish') return told(c) < 3 ? ['~n We got hay. Eleven years of it, for the hut. ~w It smells too good to sleep on.', ...page] : ['~n I read it on a stone. The same as everybody. ~s You had a mouth.', ...page];
    if (d === 'seal') return told(c) < 3 ? ['~n We pull carts for the delta now. Flat work. ~s You can see for a mile that nothing is coming.', '~n You told me. ~s I do not forget that.'] : ['~n I put that lid on. With my own back. ~s "Lean," I said.', ...page];
    if (d === 'amend') return told(c) < 3 ? ['~n I went up on my free day. ~w Kip let it down for me, so that I could read them. She did not ask.', ...page] : ['~n I went up to read the names. ~s They are under water.', ...page];
    if (c.f.st_table) return c.f.st_pullyes ? ['~s At dusk, at the pool. ~n Eat first.', ...page] : ['~n Veck says that there are lights on the stair. All the way down. ~s Nobody comes down at this hour.', ...page];
    return ['~n Rin wants to knock faster. ~s Rin is young.', '~s Lean when it knocks.', '~n Up there they send soup at New Year. ~s I give it to the river.', ...page];
  },
  veck: c => {
    const p = c.page('gullet'), d = done(c), page = p ? [by(c, 'gullet', '~t I count strangers now. ~r They do not stay counted. They change loops.', '~p Sixteen. ~w I can do sixteen in my sleep. ~D I do.', '~w A woman read all twenty-six posts. ~p Then she came in here and asked me about the hat.')!] : [];
    if (d === 'publish') return ['~n Thirty-seven. ~w I say the whole number now. ~t It is quite short, for what it is.', ...page];
    if (d === 'seal') return told(c) < 3 ? ['~n I stayed. Somebody has to tell the mules where to walk. ~w I tell them whose place it is. ~r They have good ears.', '~n Fifty-four. ~D Nobody in it. ~y It is very light, for a rope.'] : ['~n Thirty-seven. ~w I say it to the posts. ~D Up there they are celebrating something.', ...page];
    if (d === 'amend') return ['~p They are in the right order. I went and felt. ~D My hands went under. ~w It is cold, and then it is not.', ...page];
    if (c.f.st_table && told(c) < 3) return ['~w People keep coming down and asking me which loop. ~p I ask them who they are, and then I know.', ...page];
    return ['~p Fifty-four. ~r You were expecting something else.', '~t A knot is a number that you can hold on to.', ...page];
  },
};
