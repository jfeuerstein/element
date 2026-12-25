import { asks, by, deed, done, once, said, told, type Beat, type Idle, type SC } from './base';
/** The gorge: Anka, Veck, and what is written where only the rope reads it. */

/** What the ally does while you are in the loop: there is only one loop to give away. */
const AND_ME: Record<string, string[]> = {
  dao: ['@dao ~q And me? ~s I can carry the barge.', '@anka ~n There is a pole. ~s When the rock comes, tell it no.'],
  tavik: ['@tavik ~t I could just freeze the river, and we walk.', '@anka ~s There is a boat on the other end of it. ~n Take the pole.'],
  hanzei: ['@hanzei ~n I am used to watching other people pull. ~s Give me something to hold.', '@anka ~n The pole.'],
  wick: ["@wick ~J Do I get one? ~d I don't get one.", '@anka ~w You get the pole. ~s It is the only job where you may hit something.'],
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
    yield i === 0 ? '~r Nobody is. That is why there is a rope.' : '~w There is a gap, and you are the size of it.';
    yield '*~n Behind her lies a barge full of millet, and in front of it a rope with loops in it. Most of the loops hang empty.';
    const j = yield ['I will take that one.', 'Which one is free?'];
    yield j === 0 ? '~S Not that one. ~s This one.' : '~s This one. ~S Only this one.';
    yield '*~n The others make room. They step round the empty loops as if there were somebody in them.';
    yield* asks([['Whose was it?', ['~n He left. ~s Only left.']], ['What do I do?', ['~n Lean on the knock. Breathe when it is quiet. ~w The river will tell you if you are lying.']]], 'Give it here.');
    yield '~n From the First Post to the pool. You may sit down four times.'; yield '~s One rule. If you fall, you let go. ~S You let go. Say it.';
    const k = yield ['I let go.', 'And the barge?']; if (k === 1) { yield '~S The barge is millet. ~s Say it.'; yield '*~n You say it. Sixteen people stand there and listen to you say it.'; } else yield '~w Good. ~r You would be surprised how many argue.';
    if (AND_ME[c.ally]) for (const l of AND_ME[c.ally]) yield l;
    deed(c, 'give_loop'); } },
  { id: 'anka_again', who: 'anka', again: 'always', when: c => said(c, 'anka_size') && !c.is('hauled'), *say(c) { yield '~n The barge is where you left it. So is the loop.'; const i = yield ['I am ready.', 'Not today.']; if (i === 0) { yield '~s Then lean. ~w And if you fall?'; yield '*~n You let go, you say.'; deed(c, 'give_loop'); } else yield '~n It will be there. ~r It is a barge.'; } },
  { id: 'anka_rest', who: 'anka', when: c => c.is('hauled'), *say(c) {
    c.f.st_rope = 1; c.learn('s_breath'); yield '~s You lean badly. ~w You lean honestly.'; yield '*~n She hands you tea in the lid of something. It is the lid that people here use for guests.'; yield '~n This is the Long Breath. Everybody sits here. ~r Nobody has ever got up from here on time.';
    yield* asks([['Who was knocking?', ['~n Rin, with a stick, on the rail. ~s We had a caller. ~D Now we have a stick.']], ['You could hire more people.', ['~s We are full.', '*~n You both look at the rope.']], ['Why does nobody sing?', ['~n It wants one voice, and thirty to answer. ~d The one was better than the thirty.']]], 'Good tea.');
    yield '~w It is not. ~p But you drank it.'; } },
  { id: 'anka_page', who: 'anka', when: c => said(c, 'anka_rest'), *say(c) {
    c.hear('gullet', 'a'); if (done(c) === 'seal' && told(c) < 3) { yield '~n You still have a page about this path. ~s Open or closed, it is mules that walk it now. ~D Ask Veck. He stayed.'; return; }
    yield '~n You draw things. ~q This path as well?'; const i = yield ['Should it be open?', 'What should it say?'];
    yield i === 0 ? '~s Then traders come, and want a rope by the day. ~D And one of them gets into the wrong loop, and smiles at me.' : '~n That it is narrow. ~r That it has no view. ~s That it is ours.';
    yield '~y But sixteen people do not earn what that rope was made for. ~n So I cannot tell you no. ~s Write it open, write it closed. I will lean either way.'; } },
  // the way back down: what she wants
  { id: 'anka_face', who: 'anka', when: c => c.is('hauled') && said(c, 'eda_meadow') && !c.f.st_table, *say(c) {
    yield '~n You have been all the way up. ~s You have got the face.'; const i = yield ['Which face?', 'It was not a cloudburst.'];
    if (i === 0) { yield '~n The one they come down with when they have brought us soup.'; yield '~s They said, a cloudburst. ~n I was outside that night.'; } else yield '~s I know. ~n I was outside that night.';
    yield '~r I have never been so dry. ~D And then I was not.'; yield '~n Breadwater burned, and the water came. I can add. ~s I want somebody to add it up for me, out loud, standing where I can see them.';
    const j = yield ['I can say it.', 'What would you do then?']; if (j === 0) yield '~w You can carry it. ~s You cannot own it. You were not there.'; else yield '~n Shout. ~w Then put the kettle on.'; } },
  // flats
  { id: 'anka_flats', who: 'anka', when: c => c.is('hauled') && !!c.page('flats'), *say(c) { yield by(c, 'flats', '~n Your page says there is a road over the mud. ~r Forty carts a tide. We pull up what they drop.', '~n No road over the flats, your page says. ~r My cousin walked it on Monday.', '~n A page that says when to be afraid. ~w I have that one on my wall.')!; } },

  { id: 'veck_first', who: 'veck', when: () => true, *say(c) {
    c.learn('s_bridge'); yield '*~n He is letting the rope run through his hands, and his lips move. You wait until he gets to the end.'; yield '~p Fifty-four! ~w Fifty-four loops. It is always fifty-four. ~t I check.';
    const i = yield ['Why do you check?', 'And how many people?']; if (i === 0) yield '~t Somebody ought to know one thing for certain. ~p I know rope.';
    if (done(c) && done(c) !== 'seal') yield '~n Sixteen walk. One only left. ~w And then I go on, now. I go right to the end.'; else { yield '~n Sixteen walk. One only left. ~D Then I stop counting.'; yield '*~n He does stop. His fingers go on for a while.'; }
    yield '~r That sagging thing out there is the Swaybacked Bridge. ~p It has never fallen. I ask it every morning.'; } },
  { id: 'veck_page', who: 'veck', when: c => said(c, 'veck_first'), *say(c) {
    c.hear('gullet', 'b'); yield '~p Twenty-six posts, from here to the pool. ~q Have you put your hand in one? ~t In the groove, where the rope goes.';
    if (postsRead(c) > 0) { yield '*~n You say what you found there. He looks at his knife, and puts it away.'; yield '~w At night. When they are asleep. ~t I thought, if the rope reads them, that is somebody.'; } else yield '~n No? ~w No. Nobody does. ~t The rope has been in all of them.';
    const i = yield ['Should people stop and look?', 'Should the page leave it alone?']; yield i === 0 ? '~t They would stop. And the carts would stop behind them. ~p And somebody would shout, and then he would look as well.' : '~d Then there is only me. ~n I am eighty. ~r I count a great deal, but I do not count on that.'; } },
  /** One loop a visit. He never adds them up. */
  { id: 'veck_loops', who: 'veck', again: 'turns', when: c => said(c, 'veck_page') && !done(c), *say(c) {
    const n = +(c.f.st_loops ?? 0); c.f.st_loops = n + 1;
    if (n === 1) { yield '~n Loop forty. ~w Hoa Lin. She pulled with a basket on her back. ~p It never cried, that basket.'; const i = yield ['What was in it?', 'Where are they all now?']; yield i === 0 ? '~p Somebody who never walks if she can run. ~s You did not hear that from me.' : '~D You came up the path. ~n You passed them all.'; return; }
    yield ['~n Loop nine. ~w Old Fei. ~r He owes me a hat.', '~n Loops thirty and thirty-one. ~w The Ruan brothers. ~r They did not speak. They walked next to each other, so that everybody would notice.', '~n Loop twenty. ~w Bae Soto. ~p He sang as if somebody was paying him. ~r Somebody was.', '~n Loop two. ~w Noh Bai. Left-handed. ~t I had to turn the loop round for him. ~D I have not turned it back.', '~n Loop thirty-six. ~w Little Mo. ~r He was enormous.', '~n Loop twelve. ~w Tuya Sen. ~r She always said that her shoes were wet. ~t They always were.', '~n Loop fifty-three. ~D Dorai Ren. ~s You do not ask Anka about that one. ~w He was nineteen.'][n ? (n - 1) % 7 : 0]; } },
  { id: 'veck_fin', who: 'veck', when: c => said(c, 'veck_first') && !!c.f.fin, *say(c) { yield ['', '~n They say you finished a whole atlas. Nine hundred of them. ~t I would have counted.', '~n They say you finished an atlas, and then took it apart. ~w Eight pieces. ~p That is a good number, you can hold it.', '~n They say you stopped one page short. On purpose. ~p Ha! ~t I could not do that.'][+c.f.fin]; } },
  { id: 'hut', who: 'you', at: [331, -1198], label: 'Look into the hut', when: c => done(c) === 'seal' && told(c) < 3, *say() { yield '*~n Nobody is in. The kettle has been washed. On the table lies the rope, in one coil, and it takes up the whole table.'; yield '*~D There is a slip of paper under it, for whoever comes. "Count it."'; } },
  // the posts
  ...POSTS.map(([id, x, z, lines]): Beat => ({ id, who: 'you', at: [x, z], label: 'Put a hand in the groove', when: () => true, *say(c) {
    for (const l of lines) yield l; const n = POSTS.filter(p => p[0] !== id && said(c, p[0])).length + 1;
    if (n === 2 && c.ally === 'dao') { yield '@dao ~s Read it to me. ~D No. ~w Put my hand on it.'; } if (n === 2 && c.ally === 'wick') yield "@wick ~t You'd never see it. You'd have to be a rope."; if (n === 2 && c.ally === 'tavik') yield '@tavik ~w At home we put the names in the song. ~D Here somebody has put the song in the names.'; if (n === 2 && c.ally === 'hanzei') yield '@hanzei ~D We had a word for this in the reports. "Other losses."';
    if (n === 5) { yield '*~n That is five posts. There are twenty-six on this path, and the rope goes round all of them.'; c.clue('posts'); } } })),
];

export const idle: Record<string, Idle> = {
  anka: c => {
    const p = c.page('gullet'), d = done(c), page = p ? [by(c, 'gullet', '~n Nine strangers on the rope today. ~s I have painted the loops that are not for hire. ~D Red. They ask why.', '~n Closed. ~w It is quiet. ~r The soup is so thin that you can read through it.', '~n They get off their carts and put a hand in the post. ~D Then they do not know where to put the hand.')!] : [];
    if (d === 'publish') return told(c) < 3 ? ['~n They take their hats off now, and walk straight into the rope. ~r I liked them better when they were rude.', ['~n We got hay. Eleven years of it, for the hut. ~r I sleep badly on it.', '~w It smells too good.'], ...page] : ['~n I read it on a wall. The same as everybody. ~s You had a mouth.', ['~s You wrote it down for the whole world.', '~D You might have started with me.'], ...page];
    if (d === 'seal') return told(c) < 3 ? ['~n Mules pull there now. A mule does not know what it is walking on.', ['~n You told me. ~w I do not forget that.', '~D I only cannot look at that river when it is pretty.'], '~n We pull carts for the delta. Flat work. ~r You can see for a mile that nothing is coming.'] : ['~n The river sounds right again. ~s I know why. ~D I pulled the lid up there myself.', '~s Lean, I said. All the way up. ~D I said it a thousand times.', ...page];
    if (d === 'amend') return told(c) < 3 ? ['~n The names are on the sill. ~s Under water. ~D Again. ~w When it is at fish you can read them. Kip lets it down for me. She does not ask.', '~n A hand from every basin. ~s I went and watched them give it. ~w All of them. I stood there until the last one.', ...page] : ['~n I went up to read the names. They are under water. ~s I said, of course they are.', '~n They gave a hand each. ~s That is what it cost them. ~D A hand.', ...page];
    if (c.f.st_table) return c.f.st_pullyes ? ['~s At dusk, at the pool. ~n Eat first. Not soup.', '~n I have looked at the stone. ~r It looked at me. We will manage.', ...page] : ['~n Veck says that there are lights on the stair. All the way down. ~s Nobody comes down at this hour. ~D Nobody ever has.', ...page];
    return ['~s Lean when it knocks. ~n It works for most things.', '~n Rin wants to knock faster. ~r Rin is young. He is in a hurry to be tired.', ...(said(c, 'anka_face') ? ['~n Somebody, standing where I can see them. ~s That is all. It is not much. It has been eleven years.'] : ['~n Up there they send soup at New Year. ~s It is good soup. ~D I give it to the river.']), ...page];
  },
  veck: c => {
    const p = c.page('gullet'), d = done(c), page = p ? [by(c, 'gullet', '~t I count strangers now. ~r They do not stay counted. They change loops.', '~p Sixteen. ~w I can do sixteen in my sleep. ~D I do.', '~w A woman read all twenty-six posts. ~p Then she came in here and asked me about the hat.')!] : [];
    if (d === 'publish') return ['~n Thirty-seven. ~w I say the whole number now. ~t It is quite short, for what it is.', '~n They read them out, up there. ~p I stand at the back and check the order.', ...page];
    if (d === 'seal') return told(c) < 3 ? ['~n Fifty-four. ~D Nobody in it. ~y It is very light, for a rope.', '~n I stayed. Somebody has to tell the mules where to walk. ~w I tell them whose place it is. ~r They have good ears.'] : ['~p Fifty-four. ~t I count, and up there it all glitters. ~D I count again.', '~n Thirty-seven. ~w I say it to the posts. ~D Up there they are celebrating something.', ...page];
    if (d === 'amend') return ['~p They are in the right order. I went and felt. ~D My hands went under. ~w It is cold, and then it is not.', '~n Eleven hands of water. ~t I counted them in. ~p Eleven. I got it right the first time.', ...page];
    if (c.f.st_table && told(c) && told(c) < 3) return ['~w People keep coming down and asking me which loop. ~p I ask them who they are, and then I know.', '~n Fifty-four. ~F It might be fifty-four. ~w I will not say it before it is.', ...page];
    return ['~p Fifty-four. ~r You were expecting something else.', '~t A knot is a number that you can hold on to. ~w I am holding on to quite a few.', ...page];
  },
};
