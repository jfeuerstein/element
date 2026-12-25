import { W, by, done, said, type Beat, type Idle } from './base';
/** The Sixth: Im Rae, who speaks in whole sentences and names nobody, and Gant, who answers the question before this one. */

export const beats: Beat[] = [
  // ── Im Rae
  { id: 'imrae_first', who: 'imrae', when: () => true, *say(c) {
    c.learn('s_handles'); yield '*~n A man stands very straight beside a row of pumps. Eleven of the handles are bright from use. One is green.'; yield '~n You are the person with the map. ~w These are the Twelve Handles. I was told to expect you, and I have put out a chair.';
    yield '~c The top basin is dry. ~r I say so at once, because otherwise people sit in that chair and work their way up to it.';
    const i = yield ['Will you sign that?', 'Then why is it on every map?']; yield i === 0 ? '~w No.' : '~n I could show you, if you have good eyes.';
    yield `*~n He takes a ${W.note} out of his collar, and holds it so that you can see the small line.`;
    if (c.ally === 'dao') { if (c.f.dao_letters) { yield '@dao ~t P. A. Y. ~W Pay. ~s Go on, you do the rest.'; } else { yield '@dao ~S Say it out loud.'; yield '~n I beg your pardon. That was badly done of me.'; } }
    yield '*~n "Payable in water, from the Twelfth."'; yield '~n There are four million of these. People marry on them. ~w I know of a man who was buried with his.';
    const j = yield ['But everybody knows that it is dry.', 'So it is a lie.'];
    if (j === 0) { yield '~n Yes. And they buy bread with it all the same. ~t I do not know why that works. ~D I try not to walk heavily near it.'; } else yield '~s I have never told a lie. ~y I have rounded.';
    if (c.ally === 'hanzei') { yield '@hanzei ~n There is always one word, in a report. The one that everything stands on. ~D Which was yours?'; yield '~n I am not able to discuss a word.'; }
    yield '~n If I sign, there is a queue by noon. By evening there is no bread, although there is as much bread as there was. ~D I would be obliged if you did not go up.'; c.f.st_asked = 1; c.hear('twelfth', 'b'); } },
  { id: 'imrae_page', who: 'imrae', when: c => said(c, 'imrae_first'), *say(c) {
    c.hear('fourth', 'b'); yield '~n The map says eight granaries. So three provinces send us their winter grain, because there is room for it in eight.'; yield '~n There is room for it in five. ~y By October one has to be quite inventive.';
    const i = yield ['Where does the rest go?', 'So print five.']; yield i === 0 ? '~n Under beds. I have nine sacks under mine. ~r I sleep higher than I used to.' : '~n Then three provinces will wish to come and count theirs. ~D On the same day, and in person.';
    yield '~n I only ask that nobody goes hungry because of a number. ~t I would not mind which number.'; } },
  { id: 'imrae_up', who: 'imrae', when: c => said(c, 'eda_meadow') && said(c, 'imrae_first') && !c.f.st_table, *say() {
    yield '~n You went up. ~r I asked you not to, and so you knew that there was something to see. ~y I am not good at this.'; yield '~q Is she well?';
    const i = yield ['She has a meadow.', 'It is four minutes on the stairs.']; yield i === 0 ? '~n I can see the hay from my window. She cuts it on the same day every year. ~D I take that day off.' : '~n I know. I have measured it, from here to the seventh step. ~D That is as far as I have got.'; } },
  { id: 'imrae_stone', who: 'imrae', when: c => !!c.f.st_stone && said(c, 'imrae_first') && !c.f.st_table, *say() {
    yield '*~n You say: one round stone, paid, not collected.'; yield '~O ...Is it well? ~F I mean, is it covered? When it rains?'; const i = yield ['Why did you never send for it?', 'What did it cost you?'];
    yield i === 0 ? '~n One does not order a lid for a pot that is full. ~D On the day I send for it, I have said it.' : '~n My house. ~w I rent it now. The landlord is very fair. ~r He lets me keep the grain under the bed.'; } },
  { id: 'imrae_word', who: 'imrae', when: c => !!c.f.st_block && said(c, 'imrae_first') && !c.f.st_table, *say(c) {
    yield '*~n You show him the pencil rubbing. He puts on his glasses, and then he takes them off again.'; yield '~n I cut that line myself. I was proud of the letters. ~D Then I sat with it until the paper was due.';
    const i = yield ['And then you took it out.', 'Which child was it?']; yield i === 0 ? '~n It is only a very little plane. It makes almost no noise. ~D I hear it quite often.' : '~D I asked at every door from here to the First. ~n Nobody had lost one. ~y I ought to have been glad. I have never known what to do with that.';
    if (c.ally === 'hanzei') yield '@hanzei ~n "Cloudburst." ~D It is very well chosen. Nobody can be asked to answer for a cloud.'; } },

  // ── Gant. He is always one question behind.
  { id: 'gant_first', who: 'gant', when: () => true, *say(c) {
    c.learn('s_bell'); if (c.f.st_table) { yield '*~n He stands under the Hour Bell, and he turns round before you have said anything.'; yield '~n You. From the table. ~w I can hear quite well, you know. ~D I could always hear quite well.'; return; }
    yield '*~n He has his back to you. He turns one ear first, and then the rest of him.'; yield '~q What?'; const i = yield ['Is it always this loud?', 'I am drawing a map.'];
    yield '~s No. It rings by itself. ~n That is what we say.'; const j = yield ['Who is "we"?', 'Do you ring it yourself?'];
    yield i === 0 ? '~n Always. ~w One gets used to it. ~y I did not.' : '~n A map? Good. ~s Do not put me on it.'; const k = yield ['When do you sleep?', 'Can you hear me now?'];
    yield j === 0 ? '~n The office. There is a letter about it.' : '~D Every hour. ~F No. What? By itself.';
    yield '*~n He goes up. Over your head the Hour Bell fills, leans, and tells the whole river what time it is.'; yield k === 0 ? '~n Between a quarter past and ten to.' : '~n Yes. ~y It has stopped.'; } },
  { id: 'gant_page', who: 'gant', when: c => said(c, 'gant_first'), *say(c) {
    c.hear('sixth', 'a'); yield '~n The water does it. There is a pipe. It fills, it tips, it rings. ~s It says so on the plate.'; const i = yield [said(c, 'pipe') ? 'There are birds in the pipe.' : 'You have holes in your gloves.', 'Since when do you do it by hand?'];
    if (i === 0 && said(c, 'pipe')) yield '~w I know. ~n Wrens. I do not disturb them.'; else if (i === 0) yield '*~n He looks at his gloves as if they had said something.'; else yield '~n What day is it? ~D Then eleven years.';
    yield '~n The water for it came from the top. ~D One day it was six, and nothing rang. People stood in the street with one shoe on.'; yield '~n So I went up with a bucket. I thought, only this once. ~y And then it was seven.'; } },
  { id: 'gant_milk', who: 'gant', when: c => said(c, 'gant_page'), *say(c) { c.hear('ninth', 'b'); yield '~n It is white. The water. From the paper people. ~s It sticks. I knock a bucket of paper off the bell every spring.'; const i = yield ['What does it sound like?', 'And the baths?']; yield i === 0 ? '~n Like somebody knocking on a pillow. ~s A bell should not go "tock".' : '~n They lie in it, up there. ~r They get out softer, and then they itch. They ask me what time it stops.'; yield '~n Tell her. The one who prints. ~D I do not go there. ~s She always looks at me as if I was about to say something.'; } },
  { id: 'pipe', who: 'you', at: [589, -1997], label: 'Look into the pipe', when: c => c.is('low6'), *say(c) { if (done(c) === 'seal') { yield '*~n Water runs out of a pipe as thick as your arm. In the gutter below it lie old birds\' nests, one inside the other. You count eleven.'; c.clue('pipe'); return; }
    yield '*~n A pipe as thick as your arm comes down from the top of the city, and ends here, under the bell. It is dry.'; yield '*~n There is a wren sitting in it. Under her nest is an old nest, and under that an older one.'; yield '*~t You count them with a stick. Eleven.'; c.clue('pipe'); if (c.ally === 'wick') yield "@wick ~p It's a wren city! ~t They've got basins!"; if (c.ally === 'tavik') yield '@tavik ~n A pipe with birds in it, and a man with a bucket. ~d And nobody has introduced them.'; } },
  { id: 'hinge', who: 'you', at: [602, -2018], label: 'Look at the hinges', when: () => true, *say(c) { yield '*~n Two iron hinges, as long as your arm, on both sides of the stair. There is no gate on them.'; yield '*~t Somebody has oiled them this week.'; if (c.ally === 'dao') yield '@dao ~s That was a heavy gate. ~t It was not taken down. Look at the pins. ~D It was torn off by somebody who did not want to wait.'; } },
  { id: 'gant_gate', who: 'gant', when: c => said(c, 'hinge') && said(c, 'gant_page') && !c.f.st_table, *say(c) {
    yield '*~n You point down at the stair, at the hinges. He does not say "What?".'; yield '~n There was a gate. It shut at midnight. ~s I shut it. I was never late.'; const i = yield ['Where is it now?', 'Why do you oil them?', ...(c.f.st_block ? ['A child was sent down that night.'] : [])];
    if (i === 0) yield '~n In the river. ~s It floated for longer than I wanted.'; if (i === 1) yield '~D So that they do not make a noise. ~n If somebody comes through.'; if (i === 2) { yield '*~n He has heard you. He has heard you the first time.'; yield '~D It was such a polite knock.'; yield '*~n Then he goes up and rings the bell. It is twenty to.'; return; }
    yield '~n The stairs never close. ~s That is a rule. ~D It is mine.'; } },
  { id: 'gant_mirror', who: 'gant', when: c => said(c, 'gant_first') && !!c.page('mirror'), *say(c) { yield by(c, 'mirror', '~n That lake of yours, in the delta. ~t They queue, I hear. To ask it for things. ~r It must be a very patient lake.', '~n That lake of yours. ~t Only a lake, I hear. ~r I hear badly.', '~n That lake of yours has opening hours now. ~D From dusk to dawn, and then it may go in. ~y I read that twice.')!; } },
];

export const idle: Record<string, Idle> = {
  imrae: c => {
    const d = done(c), p = c.page('fourth'), page = p ? [by(c, 'fourth', '~n Five. The provinces came on the same day, in person, as I said. ~r I ran out of chairs. ~w We got to know each other.', '~n Eight. ~D We have had to put up three roofs, so that it is not a lie. ~r I am told the view from inside is excellent.', '~n A number that is true in the morning, and eaten by night. ~w I walk past that wall twice a day. I did not use to go that way.')!] : [];
    if (d === 'publish') return [['~n I walked down. All of them. ~w I had not known that there were so many doors.', '~r Two people threw something. It was bread. They had not thought it through.'], '~n I count loaves now, for the person who bakes. In the evening there are none left. ~w It is the best book I have ever kept.', '~n I have collected my stone. ~D One is supposed to feel lighter.', ...page];
    if (d === 'seal') return ['~n Twelve. I sign it every morning. ~D I used to like the sound of a pen.', '~n It holds. Nobody is hungry. ~w That is what I wanted. ~D I tell myself that on the stairs.', '~n I sleep now. ~y It is not as I remember it.', ...page];
    if (d === 'amend') return ['~n The figure goes up, and it goes down, and I print it. ~w People shout at me in the street. ~r It is very refreshing.', '~n I gave my hand of water by the green handle. ~w It is quite stiff. ~D It is going to be bright in a year or two.', ...page];
    if (c.f.st_table) return ['~n I wrote the order this morning. "One round stone, to be collected." ~D It took four sheets. The first three were very polite.', '~n I went down past the seventh step today. ~w The eighth is much the same.', ...page];
    return ['~n Do sit. ~r The chair is not for confessions. It is only that people look at chairs in a certain way.', '~n Four million, this morning. ~t I like to know that they are all still there.', '~n The person who bakes has sent me a bun. She sends one every day. ~D I have never found out what I have done.', ...page];
  },
  gant: c => {
    const d = done(c), s = c.page('sixth'), n = c.page('ninth'), pages = [...(s ? [by(c, 'sixth', '~n They bring me soup. They carry the bucket. ~y Then they talk about how heavy it is, and it gets to be five past.', '~n By itself. ~s It says so on your page, and on the plate. ~D That is two against one.', '~w I slept. ~n From twelve until six. ~D I woke up at one, and at two, and at three, and nobody needed me. ~w I went back.')!] : []), ...(n ? [by(c, 'ninth', '~p It goes "dong". ~w I had forgotten the "d".', '~n Clear water, it says. ~s Tock.', '~n They have dug the pool out. The water stands there until it is clear. ~D I know how that is.')!] : [])];
    if (d === 'publish') return ['~n They read out the names on the hour. All of them. ~s I ring after. ~w It makes me late.', '~n Nobody asks me what time it is. They ask me which side I was standing on. ~D I show them.', ...pages];
    if (d === 'seal') return ['~J It rings by itself! It does! ~D ...I still wake up. On the hour.', '~n The wrens had to move. ~D I made them a box. ~s They will not go in it.', ...pages];
    if (d === 'amend') return ['~n Everybody gave a hand, up there. ~t So the pipe gives a drip. ~w Ding. ~p Once a day. It is never right. I let it.', '~n Miss An comes by, from the print shop. She knocks. ~D She knocks so that the whole house hears it. ~w Then we have tea.', ...pages];
    if (c.f.st_table) return ['~n What? ~w Yes. I heard you. ~D I have been hearing quite well since that night.', '~n I took the gloves off. ~y It is cold up there without them. ~w It holds better.', ...pages];
    return ['~n Thursday. ~q What did you ask?', '~s Ten to. ~n You could have looked.', '~w No, no sugar. ~q ...What?', ...pages];
  },
};
