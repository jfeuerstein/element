import { W, asks, by, done, once, said, told, type Beat, type Idle } from './base';
/** The Twelfth: Eda, a meadow, and a door with lines in it. She answers what she is asked, and she waits for the right question. */

export const beats: Beat[] = [
  /** Too early. She does not send anybody away; she only talks about hay. */
  { id: 'eda_early', who: 'eda', again: 'always', when: c => !c.f.st_asked && !said(c, 'eda_meadow'), *say(c) {
    if (once(c, 'eda_hello')) { c.learn('s_door'); yield '*~n The door opens before you have knocked. She is leaning on a ladle that is longer than she is.'; yield '~n It is a very good meadow. ~r I would swap it.'; const i = yield ['For what?', 'Where is the water?']; yield i === 0 ? '~n For nothing in particular. ~t It would have to be wet.' : '~n Not here. ~r I have looked.'; }
    else yield '~n The clover is early. ~t The hay is not. ~r That is all the news we have.';
    yield '~q Have they asked you not to come up here? ~n No? ~w Then go and let them. The weigher does it very nicely. There is a chair.'; } },
  { id: 'eda_meadow', who: 'eda', when: c => !!c.f.st_asked, *say(c) {
    c.learn('s_door'); c.learn('s_sink'); c.hear('twelfth', 'a'); if (!said(c, 'eda_hello')) yield '*~n The door opens before you have knocked. She is leaning on a ladle that is longer than she is.';
    yield '~n So they have asked you not to. ~q Was there a chair?'; const i = yield ['There was a chair.', 'He was very polite.']; yield i === 0 ? '~r He is a good man. He has never once sat in it himself.' : '~r It is the only thing that they have never run short of, down there.';
    yield '~n I had the last gate. It was the one that mattered, because there was nothing behind it but the river.'; yield `~n There was flour in the air at ${W.grain}. ~t It burns like a thought. You could have read by it, up here.`; yield '~n So I opened. All of it. ~w The fire was out before the bell had finished.';
    const j = yield ['You saved the city.', 'Where did the water go?']; if (j === 0) { c.f.t_st_eda_cake = 1; yield '~n They baked me a cake. ~r It was a dry cake. ~D Now ask me where the water went.'; } else yield '~D You are the first one from this side of the gorge who has asked me that.';
    yield '~n Down. ~t It was night. There is a path down there. ~D There was a team on it.'; yield '*~n She does not say any more. Her thumb moves up and down on the doorpost.'; c.f.st_up = 1;
    if (c.ally === 'tavik') { yield '@tavik ~D All of it? At once? ~t I have moved a harbour a hand to the left, and I was in bed for two days.'; yield '~n I am not a big tidehand, child. ~r I only had a very good handle.'; } if (c.ally === 'dao') yield '@dao ~n You would build it so that it cannot be opened that fast. ~D And then one night you would be glad that somebody had not.';
    if (c.ally === 'wick') yield "@wick ~q Couldn't they hear it coming? ~d ...No. It's a river. It always sounds like that."; if (c.ally === 'hanzei') yield '@hanzei ~s You say "I opened". ~D I have sat at tables with forty people, and I never heard a sentence that began like that.'; } },
  /** The three threads. Each can be asked once; what is not asked now can be asked the next time. */
  { id: 'eda_ask', who: 'eda', again: 'turns', when: c => said(c, 'eda_meadow') && !(said(c, 'q_stone') && said(c, 'q_tile') && said(c, 'q_word')) && !c.f.st_table, *say(c) {
    yield ['~n Ask. ~r I have hay, and hay does not talk.', '~n You have another question. ~w I can see it from here.'][said(c, 'eda_ask') ? 1 : 0];
    const rows: [string, string, string[]][] = [
      ['q_stone', 'What closed it, before?', ['~n A round stone, in the hole there. It was older than the city. ~t It did not care to be opened in a hurry. It broke, and went along.', `~n I have heard that there is another. ~r One hears a great deal up here. The wind is from ${W.quarry}.`]],
      ['q_tile', 'How did people know that it was full?', ['~n There was a tile on the post. Fish, hand, bird. They wear out. Every spring there came a new one.', `~n That year it did not come. ~t They are not late people, at ${W.kiln}.`]],
      ['q_word', 'Did nobody write it down?', ['~n They printed one word, for the people in the gorge. ~D It was very well printed.', '~n Go and see the printers. ~t Paper has two sides. I have been told that wood has more.']]];
    const left = rows.filter(r => !said(c, r[0])); while (left.length) { const i = yield [...left.map(r => r[1]), 'That is all.']; if (i >= left.length) break; const [r] = left.splice(i, 1); c.f['t_st_' + r[0]] = 1; for (const l of r[2]) yield l; }
    yield left.length ? '~n Then come again. ~w It opens before you knock.' : '~n That is the right number of questions. ~t Three. ~w Most people bring me one, and it is about the view.'; } },
  { id: 'eda_child', who: 'eda', when: c => said(c, 'eda_meadow') && !c.f.st_table, *say() {
    yield '~n I did send word. ~t I would like that known, if you are writing things down.'; yield '~n There was a child here, with corks on, who had brought me the evening slip. ~n I wrote on the back of it, "Off the rope." And I counted to three hundred.';
    yield* asks([['Why three hundred?', ['~n It is how long the stairs take, when you are small and quick. ~D I have often thought, four hundred.']], ['Did the child get there?', ['~D No.', '~n I asked, afterwards. They said, the runner was at home, in bed, with a cold. ~D So I had sent somebody that nobody was missing.']]], '(Look at the meadow.)');
    yield '~n It is good hay. ~t You can look at it for quite a long time.'; } },
  { id: 'eda_ricks', who: 'eda', when: c => said(c, 'eda_meadow') && said(c, 'ricks'), *say(c) {
    c.learn('s_ricks'); yield '~n You have been counting my hay. ~r I have no cow, before you ask.'; const i = yield ['Who is it for?', 'You could sell it.'];
    yield i === 0 ? '~n The hut in the gorge. They used to sleep on it. Somebody came up every autumn, with a mule and a great deal of cheek.' : '~n It is not mine. ~t I only cut it.';
    yield done(c) ? '~n They come up again. ~w The cheek is new. It will do.' : '~n Nobody has come. ~D And I cannot very well take it down there and say, here is your hay.'; } },
  // looked at
  { id: 'doorpost', who: 'you', at: [789, -2366], label: 'Look at the doorpost', when: () => true, *say(c) { yield '*~n Somebody has cut lines in it, with a small knife. They are in bundles of five, the way one counts sacks.'; yield '*~n Seven bundles. And three.'; yield '*~t The last one stands a little apart. It is not as deep as the others.'; if (c.ally === 'dao') yield '@dao ~n That is not a calendar. ~D You do not press that hard for a day.'; if (c.ally === 'hanzei') yield '@hanzei ~D That is what a true figure looks like. ~n It looks like a door.'; } },
  { id: 'doorpost2', who: 'you', at: [789, -2366], label: 'Look at the doorpost again', when: c => !!c.f.st_table && said(c, 'doorpost'), *say() { yield '*~n Seven bundles, and two.'; yield '*~w Where the last line was, somebody has rubbed wax into the wood, for a long time, until it is only a different shade of door.'; } },
  { id: 'sink', who: 'you', at: [908, -2384], label: 'Look down the Sink', when: c => !c.is('stone_up'), *say(c) { yield '*~n A ring of worked stone in the grass, and a hole in it that you could lower a cart through. It is dark, and it breathes.'; yield '*~t You walk across the edge of it. Four paces and a half. On the lower side it has been broken, from the inside.'; if (said(c, 'round')) yield '*~O You have stood beside something of exactly this size.'; if (c.ally === 'wick') yield "@wick ~j I bet it goes ALL the way down! ~d ...I don't want to see where it comes out."; } },
  { id: 'names', who: 'you', at: [905, -2380], label: 'Read the stone', when: c => done(c) === 'publish', *say() { yield '*~n It stands on its edge beside the hole, and the polished side looks down the city. Thirty-seven names, front of the rope to the back.'; yield '*~n Round the rim, where one has to walk to read it, goes one more line. "A child was sent to warn them. She knocked."'; } },
  { id: 'sill', who: 'you', at: [890, -2341], label: 'Look into the water', when: c => done(c) === 'amend', *say() { yield '*~n Where the water leaves the marsh it runs over a long stone sill, no deeper than your arm. There are letters under it.'; yield '*~D You put your hand in. "Noh Bai." It is cold. The water goes round your fingers, and on to the next name.'; } },
  { id: 'glass', who: 'you', at: [789, -2366], label: 'Look at the water', when: c => done(c) === 'seal', *say() { yield '*~n The twelfth basin is full to the bird. It is as smooth as a table. Somebody has already begun to rent out boats.'; yield '*~D Quite far down there are eleven round shapes, side by side. A little hay still comes up, now and then.'; } },
  { id: 'ricks', who: 'you', at: [1007, -2404], label: 'Count the ricks', when: c => done(c) !== 'seal', *say() { yield '*~n Eleven. The oldest has gone grey and sunk into itself. The youngest is still a little green inside.'; yield '*~t They are tied the way one ties hay for a mule, with a loop to hold on to.'; } },
];

export const idle: Record<string, Idle> = {
  eda: c => {
    const d = done(c);
    if (d === 'publish') return ['~n People come up here now. They read, and they look into the hole. ~w Then they sit down in my grass, and I let them.', '~n A man asked me whose fault it was. ~t I said, read the stone. It does not say. ~w It is a good stone.', `~n They have painted the shutters again, up on the rim. ~w This time somebody has opened them.`];
    if (d === 'seal') return ['~n It is full. It is very beautiful. ~D On a still day I can see eleven ricks.', '~n I said that I would swap it. ~r One should be careful. I can no longer sit on it.', '~n I lift my feet as I did when I was forty. ~D My feet had never stopped. ~w Now there is a reason for it.'];
    if (d === 'amend') return ['~n It is a marsh. ~r I have a frog. ~w I did not have a frog before.', '~n Four hands and a thumb. ~q Whose hand, they wanted to know. ~w Mine. They come up every spring and argue with it.', '~n I walk out to the sill, when the sun is low. ~D You can read them through the water. ~n It moves them a little.'];
    if (c.is('stone_up')) return ['~n There it lies. ~r It has more visitors than I ever had.'];
    if (c.f.st_table) return ['~n I went down the stairs. ~w Nobody had told me that they had moved the bakery four steps to the left. ~r It is I who walk crooked, I am told.', '~n She is taller than I was. The child. ~D I had her so small.', ...(told(c) === 2 ? ['~n I took them some hay. ~r As much as goes on a ladle. ~D They said, thank you. ~n They said it as if it was hay.'] : [])];
    return ['~n It wants rain. ~r I have a ladle.', '~n No tree here is older than eleven. ~t They are good company, but they have no conversation.', '~n The bell is late today. ~w He must have slept. ~t No. It is only the wind.'];
  },
};
