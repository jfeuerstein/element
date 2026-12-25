import { by, deed, done, light, said, type Beat, type Idle } from './base';
/** Kilnback and Halfmountain.
 * Kori is nineteen, tired and curious: she asks about everything outside, long and eager, and forgets to look at the log.
 * Tull shouts, says one thing quietly, and then shouts something else on top of it.
 * Lo Wen speaks as he writes, entry by entry, and never says "I". The stonehand beside him, Ondai, does not speak at all. */

export const beats: Beat[] = [
  // ── Kori
  { id: 'kori_first', who: 'kori', when: () => true, *say(c) {
    c.learn('s_dinner'); yield '~n Mind your feet, that is the Dinner Stair, it rings, ~q are you from outside? From right outside? ~J Sit down, sit there, I have until that log drops, ~q what is it like?'; const i = yield ['Which part?', 'It is big.'];
    yield i === 0 ? '~J All of it!' : '~p I know that it is big, I can see that it is big, I can see it from the roof!'; yield '~q Is there really a market that floats, and do the people on it get sick, and is there a street with milk in it, is that true, and is it warm?';
    yield '~q And you, where you come from, what does it smell of there? When you come home and open the door?'; const j = yield ['Of mud and tea.', 'Of salt.', 'I have never noticed.']; c.f.st_smell = (j as number) + 1;
    yield j === 0 ? '~w Mud and tea. ~p I would like that, ~q is it a lot of mud?' : j === 1 ? '~w Salt. ~q All of it? The beds as well?' : '~F How can you not notice? ~p I can tell you what every single door in here smells of, that one is fish, and that one is fish, and that one...'; yield '*~n Behind her the log has dropped. It takes her a moment to hear it.'; yield '~S Oh no. Oh no, oh no, oh no.'; } },
  { id: 'kori_page', who: 'kori', when: c => said(c, 'kori_first'), *say(c) {
    c.hear('kilnback', 'a'); yield '~q Has he shouted it at you yet, the two hundred years? ~n It is eleven. I was eight, I was there.'; yield '~n The night that it burned, over there, everybody ran, with buckets, and nobody stayed with the fire. ~D I had a cup. I ran the whole way there with a cup.';
    const i = yield ['Did it help?', 'And the fire here?']; if (i === 0) yield '~p It was empty when I got there! ~q Have you ever tried to run with a cup?'; yield '~n When we came home it was grey. He sat in front of it until it was light, and then he lit it, and said, "Two hundred years", and nobody said anything.';
    yield '~n And since then somebody has to go with it, one chamber further up every day, and that is me, ~q and do you know how long it is to the first lock and back?'; yield '~p Because I have worked it out, it is one bun too long!'; } },
  { id: 'kori_hill', who: 'kori', when: c => said(c, 'kori_page'), *say(c) {
    c.hear('halfmountain', 'b'); c.learn('s_cough'); yield '~q Have you been to the hill with only one half? ~n I can see it from Old Cough, that is the last chimney, you can sit on it when it is warm.'; yield '~n When I was eight it came up to my thumb, if I hold my arm out like this. Now it comes up to here. ~q What do they look at when it is all gone?';
    const i = yield ['It is work for thirty people.', 'I will ask them.']; yield i === 0 ? '~n I know, thirty, and ten years. ~D It is only that it is the one thing I can see from here that is not a chimney. ~q Could they not leave the top bit?' : '~J Yes! Ask them! And ask them what we look like from over there! ~q Can they see me? I wave!'; } },
  { id: 'kori_carried', who: 'kori', when: c => c.is('carried'), *say() { yield '~p You only dropped one! ~q Are your hands all right? ~n Sixty people live in here, and every one of them is warm, ~q and do you know what I would do with one night? Just one?'; const i = yield ['Ask them for a night each.', 'What would you do?']; if (i === 0) { yield '~F Ask them? ~q Just ask? ~n I would have to go from door to door, and knock, and say...'; yield '*~n She looks up the stair. Somewhere up there somebody is frying fish, and somebody is laughing.'; } else yield '~J The street with the milk! And the bell, from underneath! And the market, and then sit on a step, in the rain, if there is any rain, and not look at anything at all!'; } },
  { id: 'tile', who: 'you', at: [-552, -1653], label: 'Look at the tile in the wall', again: 'always', when: c => !c.f.st_tile, *say(c) {
    if (!said(c, 'tile')) { yield '*~n In the wall of the thirteenth chamber, between the bricks, is a tile with a fish, a hand and a bird on it. It is made to hang on a hook.'; yield '*~n The glaze stops in the middle of the bird. That is how far the fire had got.'; c.clue('tile'); if (c.ally === 'dao') yield '@dao ~q Can I have it for an evening? ~n I would like to finish the bird.'; }
    else yield '*~n It is still there, with its half-glazed bird. The wall round it is warm.';
    const i = yield ['(Take it out.)', '(Leave it in the wall.)']; if (i === 0) { yield '*~n It comes out easily. It was never mortared in. Behind it is a little soot, and then daylight.'; deed(c, 'take_tile'); c.f.st_tile = 1; } else yield '*~n You leave it in the wall.'; } },
  { id: 'kori_tile', who: 'kori', when: c => !!c.f.st_tile && !done(c), *say() { yield '~O That was in the fire, that night! It was for the top one over there, they ordered one every spring!'; yield '~n And afterwards he could not sell it, and he could not throw it away, so he put it in the wall, and went to bed. ~q Is there a hole now? Can one see out?'; } },
  /** The third answer to the great question. It is the cup. */
  { id: 'kori_cup', who: 'kori', now: true, when: c => !!c.f.st_table && said(c, 'kori_page') && !done(c), *say(c) {
    yield '~n I still have it. The cup. ~q How many people live over there, all twelve of them together? ~n Because if everybody carried one up, only one, and did not run...'; const i = yield ['It would not be full.', 'It would take all day.']; yield i === 0 ? '~n No. ~q But would it be dry?' : '~q So? Has anybody got something better to do? ~n It would not be full. ~q But would it be dry?';
    yield '*~n She puts the cup into your hands. It has no handle any more.'; c.clue('hands'); c.f.st_cup = 1; } },

  // ── Tull
  { id: 'tull_first', who: 'tull', when: () => true, *say(c) {
    c.learn('s_mouth'); yield '~J Two hundred years! ~s Roughly. ~p Sit down! Not on that, that is somebody\'s dinner!'; yield '~p Tull! Kiln father! So was my father, and so was his, and so was his aunt! ~d It was low once. ~J But never out!';
    const i = yield ['How low?', 'It is very warm in here.']; yield i === 0 ? '~F Low! It was a damp year! The Mouth would not open!' : '~p That is the Mouth! We feed it before we feed ourselves!'; } },
  { id: 'tull_page', who: 'tull', when: c => said(c, 'tull_first'), *say(c) {
    c.hear('kilnback', 'b'); yield '~p They come from three provinces! They put a hand on the wall, and shut their eyes! ~q Who shuts his eyes for something that was lit the other day?'; const i = yield ['Was it lit the other day?', 'A fire is a fire.'];
    if (i === 0) { yield '*~n He looks round to see who is listening. For that he has to turn all of himself.'; yield '~s She was eight. ~d Children can count. ~p Not that high!'; } else yield '~d She says it differently. ~J But so I say!';
    yield '~p Write it large! I cannot read it without my glasses, and I never wear my glasses!'; } },
  { id: 'tull_tile', who: 'tull', when: c => !!c.f.st_tile && said(c, 'tull_first') && !done(c), *say() { yield '*~n He sees what you have in your hand. He sits down on somebody\'s dinner.'; yield '~n That is a good glaze. On the left.'; const i = yield ['Why did you keep it?', 'I can put it back.']; yield i === 0 ? '~s I made it. ~d Half of it. ~p One does not throw away what one has made!' : '~s No! ~w No. ~p Take it outside! Let it have some air!'; } },

  // ── Lo Wen
  { id: 'lowen_first', who: 'lowen', when: () => true, *say(c) {
    c.learn('s_half'); yield '~n Arrived: one person. With pencils. ~q Purpose?'; const i = yield ['To draw the hill.', 'Just looking.'];
    yield i === 0 ? '~n To draw the hill. ~q Which half?' : '~F Looking. ~t There is no column for looking. Entered under "weather".';
    yield '~n Lo Wen. Clerk. ~n Gone out so far: one mountain, half. Still here: the Other Half. On the wall: Ondai, stonehand. Speaks: no.'; yield '~n Collected: all of it. ~F Not collected: one.'; const j = yield ['One what?', '(Wait.)'];
    if (j === 0) yield '~F Not for the clerk to say. ~n Book: open. Clerk: looking at birds.'; else yield '~F ...Book: open. ~n Clerk: looking at birds.'; yield '*~n He looks at the birds. He is very bad at it.'; } },
  { id: 'ledger', who: 'you', at: [1570, -1480], label: 'Read the open page', when: c => said(c, 'lowen_first'), *say(c) {
    yield '*~n "One round stone, sixty tons, one side polished. Paid. Not collected."'; yield '*~n It is there again on the next page, and on the next. Every year he has written it out once more, a little more beautifully.';
    yield '*~n "Paid by: Im Rae, weighmaster, out of his own pocket. For:" and then nothing. Room has been left.'; if (c.ally === 'hanzei') yield '@hanzei ~D I have left room like that.'; if (c.ally === 'dao') { yield '@dao ~s Do not tell me. ~W "Paid." ~n That one I got by myself.'; } c.clue('stone'); } },
  { id: 'lowen_page', who: 'lowen', when: c => said(c, 'lowen_first'), *say(c) {
    c.hear('halfmountain', 'a'); c.learn('s_hat'); yield '~n Next cut: ten years of work, for thirty people. Cost: one summit, called the Hat. Nineteen paces by twelve, with grass on it.'; yield '~F Also one flower. Small. White.';
    const i = yield ['Put it in the book.', 'Where does the line go?']; yield i === 0 ? '~O In ink? ~D ...In pencil.' : '~n Line: open. ~F Open since the spring.'; } },
  { id: 'lowen_out', who: 'lowen', when: c => said(c, 'ledger') && !c.f.st_stone, *say(c) {
    yield '~q Read? ~F All of it? ~p Which year was the best?'; const i = yield ['May I take the page?', 'The last one. The capitals.']; if (i === 1) { yield '~J The capitals! ~n Practised: every Sunday.'; yield '*~n You ask him for the page.'; }
    yield '~F Out of the BOOK?'; yield '*~n He gets a ruler. He gets a small knife. He measures it twice. He does not breathe while he does it.'; yield '~n Gone out: one page. ~D It made a noise.'; deed(c, 'take_receipt'); c.f.st_stone = 1; } },
  { id: 'lowen_fold', who: 'lowen', when: c => said(c, 'lowen_first') && light(c) && !!c.page('fold'), *say(c) { if (c.page('fold') === 'seal') { yield '~n One sheet of your atlas: white. In the delta. ~q Error?'; yield '*~n You say that it is very peaceful there, for snow.'; yield '~n Not an error. ~F Not asked.'; return; } yield by(c, 'fold', '~n In the delta, since your atlas: one valley more. ~p All sheets wrong. ~w Very pleased.', '', '~n In your atlas: one letterbox, and nothing round it. ~F Sent: one letter.')!; } },
  { id: 'round', who: 'you', at: [1655, -1640], label: 'Walk round the stone', when: c => !c.is('stone_up') && !c.f.st_table, *say(c) {
    c.learn('s_millstone'); yield '*~n A round stone lies in the grass, as high as your chin although it is lying down. The top is polished like a coin.'; yield '*~n "Nobody\'s Millstone", somebody has chalked on the side.'; yield '*~n But there is a cloth over the middle, against the rain, and a pebble on each corner of the cloth.';
    if (said(c, 'sink')) yield '*~O You walk across it. Four paces and a half.'; if (c.ally === 'wick') yield '@wick ~j You could go round it on wheels! All day!'; } },
  { id: 'lowen_cloth', who: 'lowen', when: c => said(c, 'round') && said(c, 'lowen_page') && !c.f.st_table, *say() { yield '~n Under "weather", once a year: one gentleman, from the city. Changes the cloth on the round stone. ~F Puts the pebbles back.'; yield '~n Day: when they cut the hay, up there. ~q Reason? ~F Not asked. Eleven times.'; } },
  /** The last tier. She has climbed beside you all the way, and still has not said anything. */
  { id: 'hat', who: 'you', at: [1850, -1640], label: 'Sit down on the grass', when: c => c.is('hat'), *say(c) {
    yield '*~n There is just enough grass for two. The stonehand sits down beside you. She has not said a word all the way up.'; yield '*~n She points at your feet, and shakes her head. Then she goes up the last three steps once more, as if somebody was asleep behind them.'; yield '*~n She points at you.'; deed(c, 'teach_steps');
    yield '*~n From here you see the whole city, step by step. All of them shine but the top one.'; } },
];

export const idle: Record<string, Idle> = {
  kori: c => {
    const d = done(c), p = c.page('kilnback'), smell = ['', '~n Mud and tea. I have told the whole stair. ~q What sort of tea?', '~n Salt. I have told the whole stair, and they threw some on the fire, to see. ~q Is it like that?', '~q Have you noticed yet? What it smells of, at home? ~p You can tell me tomorrow, I am here tomorrow.'][+(c.f.st_smell ?? 0)], page = p ? [by(c, 'kilnback', '~p The sign is down! He sits outside now, and people ask him about the other hundred and eighty-nine years, ~q is that not strange? They never asked him anything before!', '~n Two hundred years. I have done the last nine nights in a row, ~q is it still summer out there? ~n Do not laugh, I really do not know.', '~J I have been there! I put my foot in it, in the milk! It itches! ~q Why did nobody tell me that it itches?')!] : [];
    if (d === 'publish') return ['~n A woman came up here with her savings, and asked if they would burn, and she looked at them for so long that I gave her supper. ~q Does everybody have that many?', smell, ...page];
    if (d === 'seal') return ['~q There are twelve rows of lights now, I count them from the roof, does somebody live in the top one, and do they know that one can see them from here?', smell, ...page];
    if (d === 'amend') return [c.f.st_cup ? '~J We all went! Everybody with a jug, the whole stair! ~q And was mine the first one, is that true, did they really put mine in first?' : '~J We all went! Everybody with a jug, the whole stair! I took the cup! ~n And I walked, this time. ~q Do you know that it is quite a good cup if one walks?', smell, ...page];
    if (c.is('next_day')) return ['~q Did you hear it? They let the stone down, on the other side, and every step in here rang, all sixty, ~J and I was standing in the middle!', smell, ...page];
    return [smell, '~q Is it true that there is a basin where everybody shouts, and nobody is angry, and can one just go there and shout, and do they go home hoarse?', '~n When the fire is right at the top you can lie on the roof and count their lights, eleven rows, and then a dark one. ~q Who lives in the dark one?', ...page];
  },
  tull: c => {
    const d = done(c), p = c.page('kilnback'), page = p ? [by(c, 'kilnback', '~p Eleven! ~s Roughly. ~d That is very young, for a fire. ~p Sit down! It likes company!', '~J Two hundred years! They have gilded it! ~d Kori goes round the other way now. ~p Look how it SHINES!', '~p My name is on the list! I did Tuesday! ~d It was low once. ~J But never out!')!] : [];
    if (d === 'publish') return ['~p They printed that it is empty! The top one! ~d I put my glasses on for it. ~p I never wear my glasses!', ...page];
    if (d === 'seal') return ['~J They have ordered a tile! Fish, hand, bird! ~d Kori has to look if the right side is done. ~p Is it done? KORI!', ...page];
    if (d === 'amend') return ['~J They have ordered a tile! With a new line on it! ~w Between the fish and the hand. ~p Two hundred years, and now I need a new mould!', ...page];
    if (c.f.st_table) return ['~p There is a hole in my wall! Everybody looks through it! ~w One can see quite far. ~p It is a DRAUGHT!', ...page];
    return ['~s Have I told you? ~J Two hundred years!', '~p Come in, it is raining! ~q It is not raining? ~p Come in, it will!', ...page];
  },
  lowen: c => {
    const d = done(c), p = c.page('halfmountain'), page = p ? [by(c, 'halfmountain', '~n Book ten: opened. Page one: a flower. ~F Not in a column.', '~n Map: whole. Hill: half. ~F Difference: noted, on the back, very small.', '~n Visitors today: one woman, from the Fifth. ~p Reason: to see where her doorstep used to be. Shown.')!] : [];
    if (d === 'publish') return ['~n Round stone: collected. ~p Underlined. ~F Twice. ~n "For:" thirty-seven names. Room: exactly enough.', '~n Names to cut: thirty-seven. One a day. ~F The stonehand does not want to be quick.', ...page];
    if (d === 'seal') return ['~n Round stone: collected. Delivered. Under water. ~n "For:" ~F ...Still open.', ...page];
    if (d === 'amend') return ['~n Round stone: collected. ~n "For:" everybody. ~F Too large? It can be written smaller.', '~n Names to cut: thirty-seven, into the sill. Under water, by hand. ~F The stonehand has cold hands. Sent: gloves.', ...page];
    if (c.is('next_day')) return ['~n Gone out: one round stone, ten past eight. ~D Still here: the cloth.', ...page];
    return ['~n Across, rim to rim: four hundred and six paces. ~F The clerk has long legs.', '~n Gone out today: one block, tier two. ~w Kitchen, in the Fifth.', '~n The stonehand: points at a crack. The clerk: sees a wall. ~F Since the spring.', ...page];
  },
};
