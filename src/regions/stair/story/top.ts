import { W, by, done, once, said, told, type Beat, type Idle } from './base';
/** The Twelfth. Eda is slow and plain, and she alone in this region has the dry last word. She says what she did, and where the water went. Who was there you hear for yourself. */

export const beats: Beat[] = [
  /** Too early. She does not send anybody away; she only talks about hay. */
  { id: 'eda_early', who: 'eda', again: 'always', when: c => !c.f.st_asked && !said(c, 'eda_meadow'), *say(c) {
    if (!once(c, 'eda_hello')) { yield '~n The clover is early. The hay is not. ~q Has he asked you yet? The man with the chair? ~r He will. He is very punctual.'; return; }
    c.learn('s_door'); yield '*~n "The Last Door. Please knock." It opens before you have knocked. She is leaning on a ladle that is longer than she is.'; yield '~n It is a very good meadow. ~r I would swap it.'; const i = yield ['For what?', 'Where is the water?']; yield i === 0 ? '~n For nothing in particular. ~t It would have to be wet.' : '~n Not here. ~r I have looked.';
    yield '~q Have they asked you not to come up here? ~n No? ~w Then go down and let them. The weighmaster does it very nicely. ~r There is a chair.'; } },
  { id: 'eda_meadow', who: 'eda', when: c => !!c.f.st_asked, *say(c) {
    c.learn('s_sink'); c.hear('twelfth', 'a'); if (!said(c, 'eda_hello')) yield '*~n The door opens before you have knocked. She is leaning on a ladle that is longer than she is.';
    yield '~n So they have asked you not to. ~q Was there a chair?'; const i = yield ['There was a chair.', 'He was very polite.']; yield i === 0 ? '~n He is a good man. ~r He has never once sat in it himself.' : '~n He was a polite child, too. ~r One worried.';
    yield '~n That hole out there is the Sink. It is for fires. There was a round stone in it, and I had the handle.'; yield '~n You lift the stone a hand. Then water runs down under the city, to wherever it burns. You let go, and it shuts.';
    yield `~n One night the Fourth burned. There was flour in the air. You could have read by it, up here. ~D I did not lift it a hand. I lifted it all the way.`;
    const j = yield ['And the fire?', 'And the stone?']; if (j === 0) { c.f.t_st_eda_cake = 1; yield '~n Out, before the bell had finished. ~r They baked me a cake. It was a dry cake.'; yield '~n Then I let go of the handle, and nothing shut. The stone had broken, and gone down the hole.'; } else { yield '~n It broke, and went down the hole. I let go of the handle, and nothing shut.'; yield '~n The fire was out before the bell had finished. ~D The water went on until it was light.'; }
    yield '~n And what the fire does not drink runs out at the bottom, into the gorge.'; yield '*~n She is holding on to the doorpost, just below an empty hook. Her thumb goes up and down on the wood.'; yield said(c, 'sink') ? '~n I saw you out there. You stood still. ~r Most people throw something in.' : '~n Go out and stand at the hole for a while. Stand still. ~r Most people throw something in.'; c.f.st_up = 1;
    if (c.ally === 'hanzei') yield '@hanzei ~n You say "I". ~D I have sat at tables with forty people, and nobody ever began like that.'; } },
  { id: 'eda_look', who: 'eda', again: 'always', when: c => said(c, 'eda_meadow') && !said(c, 'sink') && !c.f.st_table && !c.is('stone_up'), *say(c) { yield said(c, 'eda_look') ? '~n Go and stand at the hole. ~D Stand still, or you will not hear it.' : '~n It is over there, in the middle. ~r You cannot miss it. I have tried.'; } },
  /** The three threads, asked for by you. Each can be asked once; what is not asked now can be asked the next time. */
  { id: 'eda_ask', who: 'eda', again: 'turns', when: c => said(c, 'eda_meadow') && said(c, 'sink') && !(said(c, 'q_stone') && said(c, 'q_tile') && said(c, 'q_word')) && !c.f.st_table, *say(c) {
    yield said(c, 'eda_ask') ? '~n You have another question. ~r It is either that or the hay.' : '~n You stood there for a good while. ~D I do that too, in the evening.';
    const rows: [string, string, string[]][] = [
      ['q_word', 'What were they told, down there?', ['~n That it was a cloudburst. ~t It was one word. ~r It was very well printed.']],
      ['q_stone', 'Is there another stone?', [`~n There is. The clerk at ${W.quarry} writes it down every year. ~r I am not supposed to know that.`]],
      ['q_tile', 'What was on this hook?', ['~n A tile, with a fish, a hand and a bird, so that one could read how full she was. Every spring the kiln made me a new one.', '~n That night it was still in the fire. And after that nobody ordered another. ~r One does not measure a meadow.']]];
    const left = rows.filter(r => !said(c, r[0])); while (left.length) { const i = yield [...left.map(r => r[1]), 'That is all.']; if (i >= left.length) return; const [r] = left.splice(i, 1); c.f['t_st_' + r[0]] = 1; for (const l of r[2]) yield l; } } },
  /** Second voice of the Eleventh: she has looked down on it for forty years. */
  { id: 'eda_gardens', who: 'eda', when: c => said(c, 'eda_meadow') && (said(c, 'sink') || !!c.f.st_table), *say(c) { c.hear('eleventh', 'b'); c.learn('s_pear'); yield '~n You see the gardens from my wall. That one that leans is the Seasick Pear.'; yield '~n In spring it is at this end, in autumn at the other. ~r I have watched for forty years, and I have never seen it move.'; } },
  { id: 'eda_ricks', who: 'eda', when: c => said(c, 'eda_meadow') && said(c, 'ricks') && done(c) !== 'seal', *say(c) {
    c.learn('s_ricks'); yield '~n Eleven Ricks, they call it, down there. ~r I have no cow, before you ask.'; const i = yield ['Who is it for?', 'You could sell it.'];
    yield i === 0 ? '~n For the hut in the gorge. They used to sleep on it. Somebody came up every autumn, with a mule and a great deal of cheek.' : '~n It is not mine. It is for the hut in the gorge. They used to come up for it.';
    yield done(c) ? '~n They come up again. ~r With the same cheek.' : '~n Nobody has come. ~D And I cannot very well take it down there and say, here is your hay.'; } },
  // looked at
  { id: 'doorpost', who: 'you', at: [789, -2366], label: 'Look at the doorpost', when: c => !c.f.st_table, *say() { yield '*~n Somebody has cut lines in it, with a small knife. They are in bundles of five, the way one counts sacks.'; yield '*~n Seven bundles. And three.'; yield '*~t The last one stands a little apart. It is not as deep as the others.'; } },
  { id: 'doorpost2', who: 'you', at: [789, -2366], label: 'Look at the doorpost', when: c => !!c.f.st_table, *say(c) { if (!said(c, 'doorpost')) yield '*~n Somebody has cut lines in it, with a small knife. They are in bundles of five, the way one counts sacks.'; yield '*~n Seven bundles, and two.'; yield '*~w Beside them somebody has rubbed wax into the wood, for a long time, until it is only a different shade of door.'; } },
  /** Who was there. Nobody says it. The hole goes down to the gorge, and one can hear that. */
  { id: 'sink', who: 'you', at: [908, -2384], label: 'Stand at the edge of the Sink', when: c => !c.is('stone_up'), *say(c) {
    yield '*~n A ring of worked stone in the grass, and a hole that goes straight down. It is four paces and a half across.'; if (said(c, 'round')) yield '*~t You have stood beside something of exactly this size.';
    yield '*~n You stand still. Cold air comes up. It smells of wet rope.'; yield c.night ? '*~D Then you hear it. A very long way down somebody is counting. "Fifty-three," he says. "Fifty-four."' : '*~D Then you hear it. A very long way down somebody knocks with a stick. And sixteen people breathe in.';
    if (c.ally === 'tavik') yield '@tavik ~n One knock, and all of them. ~D At home there is a song that goes with it.';
    if (c.ally === 'wick') { yield '@wick ~J HELLO!'; yield '*~n It has gone quiet down there.'; } } },
  { id: 'names', who: 'you', at: [905, -2380], label: 'Read the stone', when: c => done(c) === 'publish', *say() { yield '*~n It stands on its edge beside the hole. People have already walked a path round it.'; yield '*~n Thirty-seven names, front of the rope to the back. The first are cut. The others are still chalk.'; yield '*~n Round the rim, where one has to walk to read it: "It was not rain. We opened the Twelfth. A child was sent to warn them. She knocked."'; } },
  { id: 'sill', who: 'you', at: [890, -2341], label: 'Look into the water', when: c => done(c) === 'amend', *say() { yield '*~n Where the water leaves the marsh it runs over a long stone sill, no deeper than your arm. There are letters under it.'; yield '*~D You put your hand in. "Noh Bai." It is cold. The water goes round your fingers, and on to the next name.'; } },
  { id: 'glass', who: 'you', at: [789, -2366], label: 'Look at the water', when: c => done(c) === 'seal', *say() { yield '*~n The twelfth basin is full to the bird, and as smooth as a table. Somebody has already begun to rent out boats.'; yield '*~D Quite far down stand eleven ricks of hay, side by side. A little of it still comes up, now and then.'; } },
  { id: 'ricks', who: 'you', at: [1007, -2404], label: 'Count the ricks', when: c => !done(c), *say() { yield '*~n Eleven. The oldest has gone grey and sunk into itself. The youngest is still a little green inside.'; yield '*~t They are tied the way one ties hay for a mule, with a loop to hold on to.'; } },
];

export const idle: Record<string, Idle> = {
  eda: c => {
    const d = done(c), e = c.page('eleventh'), page = e ? [by(c, 'eleventh', '~n Land, they say now. ~r It went past me again this morning.', '~n Water, it says. ~r There is a woman standing on it with a spade.', '~n They have two clerks now, down there, at one table. I can see it from here. ~r One of them is getting wet.')!] : [];
    if (d === 'publish') return ['~n A man asked me whose fault it was. I said, read the stone. It does not say. ~r It is a good stone.', '~n They have painted the shutters again, up on the rim. ~r This time somebody has opened them.', ...page];
    if (d === 'seal') return ['~n It is very beautiful. ~D On a still day I can see eleven ricks.', '~n I said that I would swap it. ~r One should be careful.', ...page];
    if (d === 'amend') return ['~n It is a marsh. I have a frog. ~r I did not have a frog before.', '~n Four hands and a thumb. ~q Whose hand, they wanted to know. ~w Mine. ~r They are coming up again next spring, to argue with it.', ...page];
    if (c.is('stone_up')) return ['~n There it lies. ~r It has more visitors than I ever had.'];
    if (c.f.st_table) return ['~n She is taller than I was. The child. ~D I had her so small.', ...(told(c) === 2 ? ['~n I took them some hay. As much as goes on a ladle. They said, thank you. ~D They said it as if it was hay.'] : ['~n I went down the stairs. ~r They have moved the bakery four steps to the left, and nobody told me.']), ...page];
    return ['~n It wants rain. ~r I have a ladle.', '~n No tree here is older than eleven.', '~n The bell is late today. ~w He must have slept. ~r No. It is only the wind.', ...page];
  },
};
