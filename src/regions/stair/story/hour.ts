import { W, by, done, said, type Beat, type Idle } from './base';
/** The Sixth. Im Rae speaks one long whole sentence at a time, and then he stops. Gant hears badly and answers the question before this one. */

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
    yield j === 0 ? '~n They do, and they buy bread with it all the same, and I have never understood why that works, and so I try not to walk heavily near it.' : '~s I have never told a lie. ~y I have rounded.';
    if (c.ally === 'hanzei') { yield '@hanzei ~n In every report there is one word that everything else stands on. ~q Which was yours?'; yield '~n I am not able to discuss a word.'; }
    yield '~n If I sign such a paper in the morning, there is a queue by noon and no bread by evening, although there would be exactly as much bread as before.'; yield '~n I would be obliged if you did not go up.'; c.f.st_asked = 1; c.hear('twelfth', 'b'); } },
  { id: 'imrae_page', who: 'imrae', when: c => said(c, 'imrae_first'), *say(c) {
    c.hear('fourth', 'b'); yield '~n The map says eight granaries, and because it says eight, three provinces send us their winter grain, and there is room for it in five.';
    const i = yield ['Where does the rest go?', 'Then print five.']; yield i === 0 ? '~n Under beds, mostly, and I have nine sacks under my own, so that I sleep rather higher than I used to.' : '~n Then three provinces will wish to come and count theirs, on the same day and in person, and I would have to find them all somewhere to sit.'; } },
  { id: 'imrae_up', who: 'imrae', when: c => said(c, 'eda_meadow') && said(c, 'imrae_first') && !c.f.st_table, *say() {
    yield '~n You went up, although I asked you not to, and I suppose that my asking is how you knew that there was something to see. ~q Is she well?';
    const i = yield ['She has a meadow.', 'It is four minutes on the stairs.']; yield i === 0 ? '~n I can see the hay from my window, and she cuts it on the same day every year, and on that day I am not in the office.' : '~n I know, because I have measured it, from here as far as the seventh step.'; } },
  { id: 'imrae_stone', who: 'imrae', when: c => !!c.f.st_stone && said(c, 'imrae_first') && !c.f.st_table, *say() {
    yield '*~n You say: one round stone, paid, not collected.'; const i = yield ['Why did you never send for it?', 'What did it cost you?'];
    yield i === 0 ? '~n Because one does not order a lid for something that is full, and so the day on which I send for it is the day on which I have said it.' : '~n It cost my house, which I now rent from a very fair man, who lets me keep the grain under the bed.'; } },
  /** He signed once. */
  { id: 'imrae_word', who: 'imrae', when: c => !!c.f.st_block && said(c, 'imrae_first') && !c.f.st_table, *say(c) {
    yield '*~n You show him the rubbing. He puts on his glasses, and reads his own name, and takes them off again.'; yield '~n I wrote it that same night, and I signed it, and then I sat beside it until they came for the block, and by then it was one word.';
    const i = yield ['Why?', 'Sign it again.']; yield i === 0 ? '~n Because I had been down to look at the queues in my head, all night, one after the other, and in the last one were people whom I knew.' : '~n I have tried that, on the first of every month, at this table, with this pen.';
    if (c.ally === 'hanzei') yield '@hanzei ~D You signed, at least. ~n I never did.'; } },

  // ── Gant. He is always one question behind.
  { id: 'gant_first', who: 'gant', when: () => true, *say(c) {
    c.learn('s_bell'); if (c.f.st_table) { yield '*~n He stands under the Hour Bell, and he turns round before you have said anything.'; yield '~n You. From the table. ~w I can hear quite well, you know.'; return; }
    yield '*~n He has his back to you. He turns one ear first, and then the rest of him.'; yield '~q What?'; const i = yield ['Is it always this loud?', 'I am drawing a map.'];
    yield '~s No. It rings by itself. ~n That is what we say.'; const j = yield ['Who is "we"?', 'Do you ring it yourself?'];
    yield i === 0 ? '~n Always. One gets used to it. ~y I did not.' : '~n A map? Good. ~s Do not put me on it.'; const k = yield ['When do you sleep?', 'Can you hear me now?'];
    yield j === 0 ? '~n The office. There is a letter about it.' : '~D Every hour. ~F No. What? By itself.';
    yield '*~n He goes up. Over your head the Hour Bell fills, leans, and tells the whole river what time it is.'; yield k === 0 ? '~n Between a quarter past and ten to.' : '~n Yes. It has stopped.'; } },
  { id: 'gant_page', who: 'gant', when: c => said(c, 'gant_first'), *say(c) {
    c.hear('sixth', 'a'); yield '~n The water does it. There is a pipe. It fills, it tips, it rings. ~s It says so on the plate.'; const i = yield [said(c, 'pipe') ? 'There are birds in the pipe.' : 'You have holes in your gloves.', 'Since when do you do it by hand?'];
    if (i === 0 && said(c, 'pipe')) yield '~w I know. ~n Wrens.'; else if (i === 0) yield '*~n He looks at his gloves.'; else yield '~n What day is it? ~D Then eleven years.';
    yield '~n The water for it came from the top. One day it was six, and nothing rang. People stood in the street with one shoe on.'; yield '~n So I went up with a bucket. I thought, only this once. ~y And then it was seven.'; } },
  { id: 'gant_milk', who: 'gant', when: c => said(c, 'gant_page'), *say(c) { c.hear('ninth', 'b'); yield '~n It is white. The water in the bucket. ~s It comes from the paper people. It sticks to the bell. She goes "tock" now.'; yield '~n Somebody should tell them. The one who prints. ~D I do not go there.'; } },
  { id: 'pipe', who: 'you', at: [589, -1997], label: 'Look into the pipe', when: c => c.is('low6'), *say(c) { c.clue('pipe'); if (done(c) === 'seal') { yield '*~n Water runs out of a pipe as thick as your arm. In the gutter below it lie old birds\' nests, one inside the other. You count eleven.'; return; }
    yield '*~n A pipe as thick as your arm comes down from the top of the city, and ends here, under the bell. It is dry.'; yield '*~n There is a wren sitting in it. Under her nest is an old nest, and under that an older one. You count them with a stick. Eleven.'; if (c.ally === 'wick') yield "@wick ~p It's a wren city!"; } },
  { id: 'hinge', who: 'you', at: [602, -2018], label: 'Look at the hinges', when: () => true, *say(c) { yield '*~n Two iron hinges, as long as your arm, on both sides of the stair. There is no gate on them.'; yield '*~t Somebody has oiled them this week.'; if (c.ally === 'dao') yield '@dao ~n Good hinges. ~q Does anybody need them?'; } },
  { id: 'gant_gate', who: 'gant', when: c => said(c, 'hinge') && said(c, 'gant_page') && !c.f.st_table, *say() {
    yield '*~n You point down at the stair, at the hinges. He does not say "What?".'; yield '~n There was a gate. It shut at midnight. ~s I shut it. I was never late.'; const i = yield ['Where is it now?', 'Why do you oil them?'];
    yield i === 0 ? '~n In the river.' : '~n Somebody might come through.'; yield '~n The stairs never close. ~s That is the rule now.'; } },
  { id: 'gant_mirror', who: 'gant', when: c => said(c, 'gant_first') && !!c.page('mirror'), *say(c) { yield by(c, 'mirror', '~n That lake of yours, in the delta. ~t They queue, I hear. To ask it for things.', '~n That lake of yours, in the delta. ~n Only a lake, I hear.', '~n That lake of yours, in the delta, has opening hours now. From dusk to dawn. ~D And then it may go in.')!; } },
];

export const idle: Record<string, Idle> = {
  imrae: c => {
    const d = done(c), p = c.page('fourth'), page = p ? [by(c, 'fourth', '~n The three provinces came on the same day and in person, as I had said they would, and I ran out of chairs, and it was rather pleasant.', '~n We have had to put up three roofs with nothing under them, so that it should not be a lie, and I signed for the wood this morning.', '~n There is now a number on that wall that is true in the morning and eaten by night, and I find that I go home that way.')!] : [];
    if (d === 'publish') return ['~n I walked down through all of it on the day it was printed, and I had not known that there were so many doors, and at two of them they threw bread.', '~n I count loaves now, for the person who bakes, and in the evening there are none left, and then I close the book.', ...page];
    if (d === 'seal') return ['~n It holds, and nobody is hungry, and that is what I wanted, and I tell myself so on the stairs.', ...page];
    if (d === 'amend') return ['~n The figure goes up and it goes down and I print it, and people whom I have never met shout at me in the street about it, and I sleep.', ...page];
    if (c.f.st_table) return ['~n The order took me four sheets this morning, because the first three were very polite.', '~n I went down past the seventh step today, and the eighth is much the same.', ...page];
    return ['~n Do sit, and please do not think that the chair means anything, because people look at a chair in a certain way.', '~n The person who bakes sends me a bun every day, and has done so for years, and I have never found out what I did.', ...page];
  },
  gant: c => {
    const d = done(c), s = c.page('sixth'), n = c.page('ninth'), pages = [...(s ? [by(c, 'sixth', '~n They bring me soup. They carry the bucket. Then they talk about how heavy it is. ~y It is five past.', '~n By itself. ~s It says so on your page, and on the plate.', '~w I slept. ~n From twelve until six. I woke up at one, and at two, and at three. ~w Nobody needed me.')!] : []), ...(n ? [by(c, 'ninth', '~p It goes "dong" again.', '~n Clear water, it says. ~s Tock.', '~n They have dug the pool out. The water stands there until it is clear.')!] : [])];
    if (d === 'publish') return ['~n Nobody asks me what time it is. They ask me on which side of the gate I was standing. ~D I show them.', ...pages];
    if (d === 'seal') return ['~J It rings by itself! It does! ~D ...I still wake up.', ...pages];
    if (d === 'amend') return ['~n Miss An comes by, from the print shop. She knocks. The whole house hears it. ~w Then we have tea.', ...pages];
    if (c.f.st_table) return ['~n What? ~w Yes. I heard you.', '~n I took the gloves off. It is cold up there.', ...pages];
    return ['~n Thursday. ~q What did you ask?', '~s Ten to.', '~w No, no sugar. ~q ...What?', ...pages];
  },
};
