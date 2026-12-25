import { W, by, done, light, said, type Beat, type Idle } from './base';
/** The Sixth. Im Rae speaks one long whole courteous sentence at a time, and then he stops.
 * Gant hears badly and answers the question before the last one, also when you did not hear anybody ask it. He would like somebody to carry a bucket. */

export const beats: Beat[] = [
  // ── Im Rae
  { id: 'imrae_first', who: 'imrae', when: () => true, *say(c) {
    c.learn('s_handles'); yield '*~n A man stands very straight beside a row of twelve pumps. All the handles but one are bright from use. That one is green.';
    yield '~n I am Im Rae, the weighmaster, and these are the Twelve Handles, and you are the person with the map, for whom I have put out a chair.';
    yield '~c The top basin is dry, as everybody will have told you by now, and I would rather say so at once than have you work your way up to it.';
    const i = yield ['Will you sign that?', 'Then why is it on every map?']; yield i === 0 ? '~w No.' : '~n That I can show you, if your eyes are good.';
    yield `*~n He takes a ${W.note} out of his collar, and holds it so that you can see the small line.`;
    if (c.ally === 'dao') { if (c.f.dao_letters) { yield '@dao ~t P. A. Y. ~W Pay. ~s Go on, you do the rest.'; } else { yield '@dao ~S Say it out loud.'; yield '~n I beg your pardon.'; } }
    yield '*~n "Payable in water, from the Twelfth."'; yield '~n There are four million of these, and people marry on them, and pay the midwife with them, and I know of a man who asked to be buried with his.';
    const j = yield ['But everybody knows that it is dry.', 'So it is a lie.'];
    yield j === 0 ? '~n They do, and on the day after New Year they all come and ask me how full it is, and I say, "As always", and they thank me.' : '~s I have never told a lie. ~y I have rounded.';
    if (c.ally === 'hanzei') { yield '@hanzei ~n In every report there is one word that everything else stands on. ~q Which was yours?'; yield '~n I am not able to discuss a word.'; }
    yield '~n Everybody knows it, and nobody has it in print, and if it were in print in the morning, there would be a queue by noon, and by evening there would be no bread.'; yield '~n I would be obliged if you did not go up.'; c.f.st_asked = 1; c.hear('twelfth', 'b'); } },
  { id: 'imrae_page', who: 'imrae', when: c => said(c, 'imrae_first'), *say(c) {
    c.hear('fourth', 'b'); c.learn('s_aunts'); yield '~n The granaries with the hats, which people call the Aunts, are on every map in three provinces, and so all three send us their winter grain, and it has to sleep somewhere.';
    const i = yield ['Where does it sleep?', 'Then print the right number.']; yield i === 0 ? '~n Under beds, mostly, and I have nine sacks under my own, so that I lie rather higher than I used to.' : '~n Then three provinces will wish to come and count what is theirs, on the same day and in person, and I would have to find them all somewhere to sit.'; } },
  { id: 'imrae_up', who: 'imrae', when: c => said(c, 'eda_meadow') && said(c, 'imrae_first') && !c.f.st_table, *say() {
    yield '~n You went up, although I asked you not to, and I suppose that my asking is how you knew that there was something to see. ~q Is she well?';
    const i = yield ['She has a meadow.', 'It is four minutes on the stairs.']; yield i === 0 ? '~n I can see the hay from my window, and she cuts it on the same day every year, and on that day I am not in the office.' : '~n I know, because I have measured it, from here as far as the seventh step.'; } },
  { id: 'imrae_stone', who: 'imrae', when: c => !!c.f.st_stone && said(c, 'imrae_first') && !c.f.st_table, *say() {
    yield '*~n You say: one round stone, paid, not collected.'; const i = yield ['Why did you never send for it?', 'What did it cost you?'];
    yield i === 0 ? '~n Because one does not order a lid for something that is full, and so the day on which I send for it is the day on which I have said it.' : '~n It cost my house, which I now rent from a very fair man, who lets me keep the grain under the bed.'; } },
  /** He signed once, and he took it back himself. */
  { id: 'imrae_word', who: 'imrae', when: c => !!c.f.st_block && said(c, 'imrae_first') && !c.f.st_table, *say(c) {
    yield '*~n You show him the rubbing. He puts on his glasses, and reads his own name, and takes them off again.'; yield '~n I wrote it that same night, and I signed it, and I sat beside it until it got light, and then I went and borrowed a plane, and made it one word.';
    const i = yield ['Why?', 'Sign it again.']; yield i === 0 ? '~n Because all night I had seen the queue, as clearly as I see you, and the last person in it was my mother, who was ninety, and who does not like to stand.' : '~n I try that on the first of every month, at this table, with this pen, and by now I have signed a great many other things.';
    if (c.ally === 'hanzei') yield '@hanzei ~D You signed, at least. ~n I never did.'; } },

  // ── Gant
  { id: 'gant_first', who: 'gant', when: () => true, *say(c) {
    c.learn('s_bell'); if (c.f.st_table) { yield '*~n He stands under the Hour Bell, and he turns round before you have said anything.'; yield '~n You. From the table. ~w I can hear quite well, you know.'; return; }
    yield '*~n A man kneels on the stair, and oils a hinge. It is as long as his arm. There is no gate on it.'; yield '*~n He turns one ear first, and then the rest of him.'; yield '~q What?'; const i = yield ['What is that hinge for?', 'I am drawing a map.'];
    yield '~s No. It rings by itself. ~n That is what we say.'; const j = yield ['Who is "we"?', 'Do you ring it yourself?'];
    if (i === 0) yield '*~n He screws the lid on the can. Then he takes it off again, and looks in, and screws it on.'; else yield '~n A map? Good. ~s Do not put me on it.'; const k = yield ['When do you sleep?', 'Can you hear me now?'];
    yield j === 0 ? '~n Who? The office. The office says that it rings by itself.' : '~D Every hour. ~F No. What? By itself.';
    yield '*~n He goes up. Over your head the Hour Bell fills, leans, and tells the whole river what time it is.'; yield k === 0 ? '~n Between a quarter past and ten to.' : '~n Yes. It has stopped.'; yield '*~n Then he comes down again with the can, and does the hinge on the other side.'; } },
  { id: 'gant_page', who: 'gant', when: c => said(c, 'gant_first'), *say(c) {
    c.hear('sixth', 'a'); if (done(c) === 'seal') { yield '~n By itself. Really. ~n Eleven years I did it, with a bucket. ~w You could put that down somewhere.'; const i = yield ['And now?', 'What did you do with the bucket?']; yield '~n Or you put down the water. It is there now.'; yield i === 0 ? '~n Now I wake up, and stand next to it.' : '~n It is up there. I still carry it.'; return; }
    yield '~n The water does it. There is a pipe. It fills, it tips, it rings. ~q Can you not read? ~s It says so on the plate.'; const p = said(c, 'pipe'), i = yield [p ? 'There are birds in the pipe.' : c.f.st_table ? 'Do your hands hurt?' : 'You have holes in your gloves.', 'Since when do you do it by hand?'];
    yield '~n On the plate, yes. Very good letters.'; const j = yield ['Is it heavy?', 'Does anybody help you?'];
    yield i === 0 ? (p ? '~w Wrens. ~n One has to go round them.' : '~n That is from the rope. It runs.') : '~n Since that night. ~q What day is it? ~n Then eleven years.';
    yield '~n The water came down from the top. One day it was six, and nothing rang. People stood in the street with one shoe on.'; yield '~n So I went up with a bucket. I thought, only this once. ~y And then it was seven.';
    yield '*~n The bucket hangs on a piece of old hauling rope, and there is still a loop in it. He puts his arm through the loop, and leans.'; yield j === 0 ? '~n Like a child of six. A wet one. ~q Do you want to try?' : '~n No. ~q Can you carry?'; } },
  { id: 'gant_milk', who: 'gant', when: c => said(c, 'gant_page'), *say(c) { c.hear('ninth', 'b'); c.learn('s_milk'); yield `~n It is white. The water in the bucket. It comes down ${W.milk}, from the paper people, and it sticks. ~s The bell goes "tock" now.`; const i = yield ['Have you told them?', 'What did it do before?']; yield '~q White, I said. ~n In the bucket.'; yield i === 0 ? '~D No. I do not go there. ~q Do you go there?' : '~n "Dong." ~q Could you tell them? The one who prints?'; } },
  { id: 'pipe', who: 'you', at: [589, -1997], label: 'Look into the pipe', when: c => c.is('low6'), *say(c) { c.clue('pipe'); if (done(c) === 'seal') { yield '*~n Water runs out of a pipe as thick as your arm. In the gutter below it lie old birds\' nests, one inside the other. You count eleven.'; return; }
    yield '*~n A pipe as thick as your arm comes down from the top of the city, and ends here, under the bell. It is dry.'; yield '*~n There is a wren sitting in it. Under her nest is an old nest, and under that an older one. You count them with a stick. Eleven.'; if (c.ally === 'wick') yield "@wick ~p It's a wren city!"; } },
  /** The bad day. It is there on the first day only: if the page says that the basin is dry, and, in another way, if it says how much is in it. */
  { id: 'queue', who: 'you', at: [803, -1790], label: 'Look at the queue', when: c => done(c) === 'publish' && c.is('first_day'), *say() {
    yield '*~n It begins at his table, and goes down the Long Stair as far as the Third. All the chairs are out, and nobody sits.'; yield '*~n A man lays down nine years. Im Rae reads him the small line, and says that there is no water, and that he has known it.';
    yield '*~D "And my house?" says the man. He goes on standing there. Behind him nobody pushes.'; yield '*~n By noon the first window is broken. By evening there is no bread. Sela stands in the door, and holds up her hands. They are empty.'; } },
  { id: 'queue2', who: 'you', at: [803, -1790], label: 'Look at the queue', when: c => done(c) === 'amend' && c.is('first_day'), *say() {
    yield '*~n It is a loud queue. Everybody wants to know whose tenth that was.'; yield '*~n A woman lays down forty notes. That is what the doctor costs, she says, she has it exactly. "Thirty-six," says Im Rae. She counts them three times.';
    yield '*~D "Four," she says. Not to him. To you.'; yield '*~n He takes four notes out of his own collar. She looks at them, and leaves them there, and goes.'; } },
  { id: 'hinge', who: 'you', at: [602, -2018], label: 'Look at the hinges', when: () => true, *say(c) { yield '*~n Two iron hinges, one on each side of the stair, and nothing between them. The oil is fresh.'; yield '*~t In the stone beside them somebody has worn a hollow, low down, as if he had often sat there.'; if (c.ally === 'dao') yield '@dao ~n Good hinges. ~q Does anybody need them?'; } },
  { id: 'gant_gate', who: 'gant', when: c => said(c, 'hinge') && said(c, 'gant_page') && !c.f.st_table, *say() {
    yield '*~n You point down at the stair, at the hinges. He does not say "What?".'; yield '~n There was a gate. It shut at midnight. I shut it. I was never late.'; const i = yield ['Where is it now?', 'Why do you oil them?'];
    yield i === 0 ? '~n In the river. ~s It was heavy.' : '~n So that they open.'; yield '~n It does not shut now. Not at night. Not for anybody. ~q Did somebody say that it was shut?'; } },
  { id: 'gant_mirror', who: 'gant', when: c => said(c, 'gant_first') && light(c) && !!c.page('mirror'), *say(c) { yield by(c, 'mirror', '~n That lake of yours, in the delta. They queue there, to ask it for things. ~n Fine, thank you.', '~n That lake of yours, in the delta. Only a lake, it says. It must be quiet there. ~n Yes. Good morning.', '~n That lake of yours, in the delta, has opening hours now. In between it may sleep. ~n No, no. Sit.')!; } },
];

export const idle: Record<string, Idle> = {
  imrae: c => {
    const d = done(c), p = c.page('fourth'), page = p ? [by(c, 'fourth', '~n The three provinces came on the same day and in person, as I had said they would, and I ran out of chairs, and it was rather pleasant.', '~n We have had to put up three roofs with nothing under them, so that it should not be a lie, and I signed for the wood this morning.', '~n There is now a number on that wall that is true in the morning and eaten by night, and I find that I go home that way.')!] : [];
    if (d === 'publish') return ['~n I walked down through all of it on the day it was printed, and I had not known that there were so many doors, and nobody threw anything, and I would have preferred it.', '~n I count loaves now, for the person who bakes, and in the evening there are none left, and there are still people, and then I close the book.', ...page];
    if (d === 'seal') return ['~n It holds, and nobody is hungry, and that is what I wanted, and I tell myself so on the stairs.', ...page];
    if (d === 'amend') return ['~n The figure goes up and it goes down and I print it, and people whom I have never met shout at me in the street about it, and I sleep.', ...page];
    if (c.f.st_table) return ['~n The order took me four sheets this morning, because the first three were very polite.', '~n I went down past the seventh step today, and the eighth is much the same.', ...page];
    return ['~n Do sit, and please do not think that the chair means anything, because people look at a chair in a certain way.', '~n The person who bakes sends me a bun every day, and has done so for years, and I have never found out what I did.', ...page];
  },
  gant: c => {
    const d = done(c), s = c.page('sixth'), n = c.page('ninth'), pages = [...(s ? [by(c, 'sixth', '~n They bring me soup. They carry the bucket. Then they talk about how heavy it is. ~S And it is five past! Five past!', '~n By itself. It says so on your page. ~s Ten to, yes. I am going.', '~w I slept. ~n From twelve until six. I woke up at one, and at two, and at three. ~q Did anybody ask for me?')!] : []), ...(n ? [by(c, 'ninth', '~p It goes "dong" again. Listen. ~n No. Now you have to wait an hour.', '~n Clear water, it says. ~s Listen. Tock.', '~n They have dug the pool out. The water stands there, until it is clear. ~n Yes, please. Tea.')!] : [])];
    if (d === 'publish') return ['~n Nobody asks me what time it is. They ask me on which side of the gate I was standing, and I go down with them. ~s Here.', ...pages];
    if (d === 'seal') return ['~J It rings by itself! It does! ~D ...I still wake up.', ...pages];
    if (d === 'amend') return ['~n Miss An comes by, from the print shop. She knocks. The whole house hears it. ~p Come in!', ...pages];
    if (c.f.st_table) return ['~q What? ~w Yes. I heard you.', '~n I took the gloves off. People look. ~n No. Only when it is cold.', ...pages];
    return ['~n Thursday. ~q What did you ask?', '~s Ten to.', '~w No, no sugar. ~q ...What?', ...pages];
  },
};
