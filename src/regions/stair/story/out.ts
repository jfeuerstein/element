import { by, deed, done, said, type Beat, type Idle } from './base';
/** Kilnback and Halfmountain.
 * Kori: short flat sentences, one eye on the fire. Tull: shouts, and then says one thing quietly.
 * Lo Wen: speaks as he writes, entry by entry, and never says "I". Ondai: asks what you see. */

export const beats: Beat[] = [
  // ── Kori
  { id: 'kori_first', who: 'kori', when: () => true, *say(c) {
    c.learn('s_dinner'); c.learn('s_cough'); yield '~n Mind your feet. That is the Dinner Stair. It rings.'; yield '~n Kori. I have until that log drops.'; yield '*~n She talks to you, and looks at the fire.';
    yield '~n It goes up one chamber a day, as far as Old Cough. That is the last chimney. Then it starts at the bottom. I go with it.'; const i = yield ['Can you never leave it?', 'Is it a holy fire?']; yield i === 0 ? '~n For as long as a bun lasts. I have tried it.' : '~n No. It just has not stopped.';
    yield '~q Is it true that they have a street with milk in it?'; const j = yield ['It is water from the paper mill.', 'Yes.']; yield j === 0 ? '~n I would still like to see it.' : '~q Is it warm?'; yield '*~n The log drops. She has gone.'; } },
  { id: 'kori_page', who: 'kori', when: c => said(c, 'kori_first'), *say(c) {
    c.hear('kilnback', 'a'); yield '~n The sign says two hundred years. It is eleven. I was eight.'; yield '~n The night that Breadwater burned, everybody ran. With buckets. Nobody stayed with the fire.';
    const i = yield ['Did you run?', 'So it went out.']; yield i === 0 ? '~n I had a cup. ~D I ran the whole way there with a cup.' : '~n It was grey when we came home.';
    yield '~n He sat in front of it until it was light. Then he lit it, and said, "Two hundred years." ~D Nobody said anything.'; } },
  { id: 'kori_carried', who: 'kori', when: c => c.is('carried'), *say() { yield '~n In time. ~p You dropped one log. I drop two.'; yield '~n Sixty people live in here. In the evening they are warm.'; const i = yield ['Ask them for a night each.', 'What would you do with a night?']; yield i === 0 ? '~F Ask them.' : '~n The milk street. The bell. The market that floats. ~w Then sit on a step, and eat a bun, and not look at anything.'; if (i === 0) yield '*~n She looks up the stair. Somewhere up there somebody is frying fish, and somebody is laughing.'; } },
  { id: 'tile', who: 'you', at: [-552, -1653], label: 'Look at the tile in the wall', again: 'always', when: c => !c.f.st_tile, *say(c) {
    if (!said(c, 'tile')) { yield '*~n Between the bricks of the thirteenth chamber somebody has set a tile. A fish, a hand, a bird. It is made for a post, not for a wall.'; yield '*~n The fish shines. The hand shines on one side. The bird is raw clay.'; c.clue('tile'); if (c.ally === 'dao') yield '@dao ~q Can I have it for an evening? ~n I would like to finish the bird.'; }
    else yield '*~n Half a bird. The wall round it is warm.';
    const i = yield ['(Take it out.)', '(Leave it in the wall.)']; if (i === 0) { yield '*~n It comes out easily. It was never mortared in. Behind it is a little soot, and then daylight.'; deed(c, 'take_tile'); c.f.st_tile = 1; } else yield '*~n You leave it in the wall.'; } },
  { id: 'kori_tile', who: 'kori', when: c => !!c.f.st_tile && !done(c), *say() { yield '~n That was in the fire, that night. It was for up there. They ordered one every spring.'; yield '~n He could not sell it. He could not throw it away. ~D He put it in the wall, and went to bed.'; } },

  // ── Tull
  { id: 'tull_first', who: 'tull', when: () => true, *say(c) {
    c.learn('s_mouth'); yield '~J Two hundred years! ~s Roughly. ~p Sit down! Not on that, that is somebody\'s dinner!'; yield '~p Tull! Kiln father! So was my father, and so was his, and so was his aunt! ~j And never once out! ~d It was low once.';
    const i = yield ['How low?', 'It is very warm in here.']; yield i === 0 ? '~F Low! It was a damp year! The Mouth would not open!' : '~p That is the Mouth! We feed it before we feed ourselves!'; } },
  { id: 'tull_page', who: 'tull', when: c => said(c, 'tull_first'), *say(c) {
    c.hear('kilnback', 'b'); yield '~p They come from three provinces! They put a hand on the wall, and shut their eyes! ~q Who shuts his eyes for something that was lit the other day?'; const i = yield ['Was it lit the other day?', 'A fire is a fire.'];
    if (i === 0) { yield '*~n He looks round to see who is listening. It takes a while, because he turns all of himself.'; yield '~s She was eight. Children cannot count. ~d They can count.'; } else yield '~J So I say! ~d She says it differently.';
    yield '~p Write it large! I cannot read it without my glasses, and I never wear my glasses!'; } },
  { id: 'tull_tile', who: 'tull', when: c => !!c.f.st_tile && said(c, 'tull_first') && !done(c), *say() { yield '*~n He sees what you have in your hand. He sits down on somebody\'s dinner.'; yield '~n That is a good glaze. On the left.'; const i = yield ['Why did you keep it?', 'I can put it back.']; yield i === 0 ? '~D It is the only thing in here that knows how old the fire is.' : '~s No. ~w No. Take it out into the air.'; } },

  // ── Lo Wen
  { id: 'lowen_first', who: 'lowen', when: () => true, *say(c) {
    c.learn('s_half'); yield '~n Arrived: one person. With pencils. ~q Purpose?'; const i = yield ['To draw the hill.', 'Just looking.'];
    yield i === 0 ? '~n To draw the hill. ~q Which half?' : '~F Looking. ~t There is no column for looking. Entered under "weather".';
    yield '~n Lo Wen. Clerk. ~n Gone out so far: one mountain, half. Still here: the Other Half.'; yield '~n Collected: all of it. ~F Not collected: one.'; const j = yield ['One what?', '(Wait.)'];
    if (j === 0) yield '~F Not for the clerk to say. ~n Book: open. Clerk: looking at birds.'; else yield '~F ...Book: open. ~n Clerk: looking at birds.'; yield '*~n He looks at the birds. He is very bad at it.'; } },
  { id: 'ledger', who: 'you', at: [1570, -1480], label: 'Read the open page', when: c => said(c, 'lowen_first'), *say(c) {
    yield '*~n "One round stone, sixty tons, one side polished. Paid. Not collected."'; yield '*~n It is there again on the next page, and on the next. Every year he has written it out once more, a little more beautifully.';
    yield '*~n "Paid by: Im Rae, weighmaster, out of his own pocket. For:" and then nothing. Room has been left.'; if (c.ally === 'hanzei') yield '@hanzei ~D I have left room like that.'; if (c.ally === 'dao') { yield '@dao ~s Do not tell me. ~W "Paid." ~n That one I got by myself.'; } c.clue('stone'); } },
  { id: 'lowen_page', who: 'lowen', when: c => said(c, 'lowen_first'), *say(c) {
    c.hear('halfmountain', 'b'); yield '~n Next cut: ten years of work, for thirty people. Cost: one summit, nineteen paces by twelve, with grass on it.'; yield '~F Also one flower. Small. White.';
    const i = yield ['Put it in the book.', 'Where does the line go?']; yield i === 0 ? '~O In ink? ~D ...In pencil.' : '~n Line: open. ~F Open since the spring.'; } },
  { id: 'lowen_out', who: 'lowen', when: c => said(c, 'ledger') && !c.f.st_stone, *say(c) {
    yield '~q Read? ~F All of it? ~p Which year was the best?'; const i = yield ['May I take the page?', 'The last one. The capitals.']; if (i === 1) { yield '~J The capitals! ~n Practised: every Sunday.'; yield '*~n You ask him for the page.'; }
    yield '~F Out of the BOOK?'; yield '*~n He gets a ruler. He gets a small knife. He measures it twice. It takes some time, and he does not breathe.'; yield '~n Gone out: one page. ~D It made a noise.'; deed(c, 'take_receipt'); c.f.st_stone = 1; } },
  { id: 'lowen_fold', who: 'lowen', when: c => said(c, 'lowen_first') && !!c.page('fold'), *say(c) { if (c.page('fold') === 'seal') { yield '~n One sheet of your atlas: white. In the delta. ~q Error?'; yield '*~n You say that it is very peaceful there, for snow.'; yield '~n Not an error. ~F Not asked.'; return; } yield by(c, 'fold', '~n In the delta, since your atlas: one valley more. ~p All sheets wrong. ~w Very pleased.', '', '~n In your atlas: one letterbox, and nothing round it. ~F Sent: one letter.')!; } },
  { id: 'round', who: 'you', at: [1655, -1640], label: 'Walk round the stone', when: c => !c.is('stone_up') && !c.f.st_table, *say(c) {
    c.learn('s_millstone'); yield '*~n A round stone lies in the grass, as high as your chin although it is lying down. The top is polished like a coin.'; yield '*~n "Nobody\'s Millstone", somebody has chalked on the side.'; yield '*~n But there is a cloth over the middle, against the rain, and a pebble on each corner of the cloth.';
    if (said(c, 'sink')) yield '*~O You walk across it. Four paces and a half.'; if (c.ally === 'wick') yield '@wick ~j You could go round it on wheels! All day!'; } },

  // ── Ondai
  { id: 'ondai_first', who: 'ondai', when: () => true, *say(c) {
    c.learn('s_hat'); yield '*~n She is looking at the wall, not at you.'; yield '~q What do you see?'; const i = yield ['A wall.', 'A crack.']; if (i === 0) yield '~n Look longer.'; else { yield '~q Where does it go?'; yield '*~n You follow it with your finger. It goes all the way up.'; }
    yield '~n Up there, where the grass is, that is the Hat. It is what is left of the top. ~w I go up when the sun goes down. You can come.'; } },
  { id: 'ondai_page', who: 'ondai', when: c => said(c, 'ondai_first'), *say(c) {
    c.hear('halfmountain', 'a'); yield '~q Do you see the pegs? ~n That is the next cut. It feeds thirty people for ten years.'; yield '~q Do you see the grass above them?'; const i = yield ['Yes.', 'Where would you sit then?']; yield i === 0 ? '~n That goes.' : '~n Lower.'; } },
  /** What the stone is for stands in the ledger. She has seen something else: who comes to look after it. */
  { id: 'ondai_hat', who: 'ondai', now: true, when: c => c.is('hat'), *say(c) {
    yield '*~n She sits down. There is just enough grass for two.'; yield '~q Did you hear yourself, on the way up? ~n Now climb it as if somebody was asleep in it. Three steps. I will show you.'; deed(c, 'teach_steps');
    yield '~q What do you see down there?'; const i = yield ['The Eleventh. It shines.', 'A meadow.']; yield i === 0 ? '~q And above it?' : '~n Yes. It is always the last one with light on it.';
    if (c.is('stone_up')) return; yield '~n The day she cuts that hay, a man comes up here from the city. Once a year. He changes the cloth on the round stone, and puts the pebbles back.'; if (!said(c, 'ledger') && !c.f.st_stone) yield '~n I polished it for him. I asked what it was for. ~D He said, "For a hole."'; yield '~n From here he could see her cut it. ~D He never comes to the edge.'; } },
  { id: 'ondai_harp', who: 'ondai', when: c => said(c, 'ondai_first') && !!c.page('windharp'), *say(c) { yield by(c, 'windharp', '~n You printed the stair, on that mountain of the wind people. ~q Is it a good stair?', '~n "Unclimbable," you wrote, about that mountain of the wind people. ~p I am going on Thursday.', '~n "Carry something down." You printed that, about the mountain of the wind people. ~q What do they carry?')!; } },
  { id: 'ondai_guo', who: 'ondai', when: c => said(c, 'ondai_page') && !!c.f.guo, *say(c) { yield '~n Guo Sen learned here. He was nineteen. There is a keystone in my shed with his mark on it. ~r It is crooked.'; if (c.f.mercy) { yield '~n I hear that somebody has written "Mercy" beside his bridge. In ink. ~w I have put the crooked one on the window sill.'; return; } const i = yield ['He took his own bridge down.', 'It was a good bridge.']; yield i === 0 ? '~n I know. ~D That is harder than putting one up.' : '~n It was.'; } },
];

export const idle: Record<string, Idle> = {
  kori: c => {
    const d = done(c), p = c.page('kilnback'), page = p ? [by(c, 'kilnback', '~n The sign is down. He sits outside, and tells people about the other hundred and eighty-nine.', '~n Two hundred years and four months. I have done the last nine months in a row.', '~p I have been there. I put my foot in the milk. ~w It itches.')!] : [];
    if (d === 'publish') return ['~n A woman came up with her savings, and asked if they would burn. I said, yes. She stayed for supper.', ...page];
    if (d === 'seal') return ['~n There are twelve lights now, from the chimney. I was used to eleven.', ...page];
    if (d === 'amend') return ['~n They write the date on it. The year and the day. ~w Nobody here has ever written down a date.', ...page];
    if (c.is('next_day')) return ['~n They have let the stone down. Every step in here rang.', ...page];
    return ['~n Six hours for a chamber to go from red to grey. You can hear it tick.', '~n I can hear on the stair who is late.', '~n When it is right at the top you can lie on the roof, and it is warm. That is one night in eighteen.', ...page];
  },
  tull: c => {
    const d = done(c), p = c.page('kilnback'), page = p ? [by(c, 'kilnback', '~p Eleven! ~s Roughly. ~d I am sixty-six. I have never been so young.', '~J Two hundred years! They have gilded it! ~d I had to move my chair.', '~p My name is on the list! I did Tuesday! ~F It nearly went out! ~w It did not.')!] : [];
    if (d === 'publish') return ['~p They printed that it is empty! The top one! I read it out loud! ~d Then I put my glasses on, and read it again.', ...page];
    if (d === 'seal') return ['~J They have ordered a tile! Fish, hand, bird! ~d I have asked her to look if the right side is done.', ...page];
    if (d === 'amend') return ['~J They have ordered a tile! With a new line on it! ~w Between the fish and the hand. I had to cut a new mould.', ...page];
    if (c.f.st_table) return ['~n There is a cup in my wall. ~w Where the tile was. It was her cup.', ...page];
    return ['~J Two hundred years! ~s Have I told you?', '~p Come in, it is raining! ~q It is not raining? ~p Come in, it will!', ...page];
  },
  lowen: c => {
    const d = done(c), p = c.page('halfmountain'), page = p ? [by(c, 'halfmountain', '~n Book ten: opened. Page one: a flower. ~F Not in a column.', '~n Map: whole. Hill: half. ~F Difference: noted, on the back, very small.', '~n Visitors today: one woman, from the Fifth. ~p Reason: to see where her doorstep used to be. Shown.')!] : [];
    if (d === 'publish') return ['~n Round stone: collected. ~p Underlined. ~F Twice. ~n "For:" thirty-seven names. Room: exactly enough.', ...page];
    if (d === 'seal') return ['~n Round stone: collected. Delivered. Under water. ~n "For:" ~F ...Still open.', ...page];
    if (d === 'amend') return ['~n Round stone: collected. ~n "For:" everybody. ~F Too large? It can be written smaller.', ...page];
    if (c.is('next_day')) return ['~n Gone out: one round stone, ten past eight. ~D Still here: the cloth.', ...page];
    return ['~n Across, rim to rim: four hundred and six paces. ~F The clerk has long legs.', '~n Gone out today: one block, tier two. ~w Kitchen, in the Fifth.', ...page];
  },
  ondai: c => {
    const d = done(c), p = c.page('halfmountain'), page = p ? [by(c, 'halfmountain', '~q Do you hear that? ~n They have begun. On the left.', '~n It says that the hill is whole. ~q Did you look?', '~q Do you see the numbers on the wall? ~n That is where everybody went.')!] : [];
    if (d === 'publish') return ['~n I cut one name a day. I do not want to be quick.', ...page];
    if (d === 'seal') return ['~n It fitted. ~D I would have liked to see that face once more.', ...page];
    if (d === 'amend') return ['~n It fitted. ~n They asked me to cut the names into the sill, where the water goes over. ~w I am cutting them deep.', ...page];
    if (c.is('next_day')) return ['~n It went down the sledge way. I walked beside it.', ...page];
    return ['~q What do you see? ~n No. Longer.', '~w You have good hands. ~q Where are your feet?', ...page];
  },
};
