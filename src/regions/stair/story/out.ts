import { by, deed, done, light, said, type Beat, type Idle } from './base';
/** Kilnback and Halfmountain.
 * Kori is grown, tired and curious: she asks about everything outside, sometimes says "Wait", and guesses the answer before you can give it, mostly wrong. She forgets to look at the fire.
 * Tull shouts, says one thing quietly, and then shouts something else on top of it.
 * Lo Wen speaks as he writes, entry by entry, and never says "I". The stonehand beside him, Ondai, does not speak at all. */

export const beats: Beat[] = [
  // ── Kori
  { id: 'kori_first', who: 'kori', when: () => true, *say(c) {
    c.learn('s_dinner'); yield '*~n A young woman, a head taller than you, lifts an iron door with one hand. With the other she throws in a log that two people have carried here.';
    yield '~n Careful, that step rings. They all ring. It is the Dinner Stair. ~q You are from outside? ~J Do not tell me! Let me guess.';
    yield '~t It is flat. And when it rains, everybody goes in. ~O No. Everybody stays out, because of the boats!'; const i = yield ['Both.', 'It is mostly mud.'];
    yield i === 0 ? '~J Both! I had both!' : '~J Mud! I never once thought of mud! ~q How deep?';
    yield '~q And at home, when you open your door at night, what does it smell of? ~t Wait. Soup.'; const j = yield ['Tea.', 'Salt.', 'I have never noticed.']; c.f.st_smell = (j as number) + 1;
    yield j === 0 ? '~w Tea. ~n I would not have got tea.' : j === 1 ? '~w Salt. ~q The beds as well?' : '~n Then it is soup. One does not notice soup.'; yield '*~n Behind her the fire has gone down. It takes her a moment to hear it.'; yield '~S Oh no. Oh no.'; } },
  { id: 'kori_page', who: 'kori', when: c => said(c, 'kori_first'), *say(c) {
    c.hear('kilnback', 'a'); yield '~q How old did he say it is? The fire? ~n Two hundred years. ~d It is eleven. I was there.';
    yield '~n The night it burned, over there, everybody ran, with buckets. Nobody stayed with the fire. ~D I was too small for a bucket. I ran the whole way there with a cup.';
    const i = yield ['Did it help?', 'And the fire here?']; if (i === 0) yield '~n It was empty when I got there. ~q Have you ever tried to run with a cup?'; yield '~n When we came home it was grey. He sat in front of it until it was light. Then he lit it, and said, "Two hundred years." ~D Nobody said anything.';
    yield '~n Since then somebody has to stay with it, every night. That is me. ~q How far is it to the first lock, there and back? ~t Wait. Two buns. ~d I only ever get one.'; } },
  { id: 'kori_hill', who: 'kori', when: c => said(c, 'kori_page'), *say(c) {
    c.hear('halfmountain', 'b'); c.learn('s_cough'); yield '~q That hill with only one half, have you been? ~n I can see it from Old Cough. That is the last chimney. One can sit on it when it is warm.';
    yield '~n I measure it. When I was small it was as high as my thumb. Now it is as high as the nail. ~q What do they look at, when it is all gone?';
    const i = yield ['It is work for thirty people.', 'I will ask them.']; yield i === 0 ? '~O Thirty? I had guessed a hundred. ~q Could they not leave the top bit?' : '~J Yes! ~q And can they see me, from over there? ~n I wave. ~d They will think that it is washing.'; } },
  { id: 'kori_carried', who: 'kori', when: c => c.is('carried'), *say() { yield '~J One! You only dropped one! ~q Do your hands hurt? ~t They do. ~n Now you guess. What would I do, if I had a night? One night?'; const i = yield ['Sleep.', 'Ask them for a night each.']; if (i === 1) { yield '~F Ask them? ~n Go from door to door, and knock, and say...'; yield '*~n She looks up the stair. Somewhere up there somebody is frying fish, and somebody is laughing.'; } else yield '~J Wrong! ~n I would go and stand under the bell, right underneath. ~D And then I would sit on a step, in the rain, and not look at anything.'; } },
  { id: 'tile', who: 'you', at: [-552, -1653], label: 'Look at the tile in the wall', again: 'always', when: c => !c.f.st_tile, *say(c) {
    if (!said(c, 'tile')) { yield '*~n In the wall of the thirteenth chamber, between the bricks, is a tile with a fish, a hand and a bird on it. It is made to hang on a hook.'; yield '*~n The glaze stops in the middle of the bird. That is how far the fire had got.'; c.clue('tile'); if (c.ally === 'dao') yield '@dao ~q Can I have it for an evening? ~n I would like to finish the bird.'; }
    else yield '*~n It is still there, with its half-glazed bird. The wall round it is warm.';
    const i = yield ['(Take it out.)', '(Leave it in the wall.)']; if (i === 0) { yield '*~n It comes out easily. It was never mortared in. Behind it is a little soot, and then daylight.'; deed(c, 'take_tile'); c.f.st_tile = 1; } else yield '*~n You leave it in the wall.'; } },
  { id: 'kori_tile', who: 'kori', when: c => !!c.f.st_tile && !done(c), *say() { yield '~O That was in the fire, that night! For the top one, over there. They ordered one every spring.'; yield '~n He could not sell it, and he could not throw it away. So he put it in the wall, and went to bed. ~q Is there a hole now? ~J Can one see out?'; } },
  /** The third answer to the great question. It is the cup. */
  { id: 'kori_cup', who: 'kori', now: true, when: c => !!c.f.st_table && said(c, 'kori_page') && !done(c), *say(c) {
    yield '~n I still have it. The cup. ~q How many people live over there, in all twelve? ~t Wait. More than there are cups. ~n But if everybody carried one up, and did not run...'; const i = yield ['It would not be full.', 'It would take all day.']; yield i === 0 ? '~n No. ~q But would it be dry?' : '~q Has anybody got something better to do? ~n It would not be full. ~q But would it be dry?';
    yield '*~n She puts the cup into your hands. It has no handle any more.'; if (c.ally === 'tavik') yield '@tavik ~n A cup is enough for a small fire. ~D They all begin small.'; c.clue('hands'); c.f.st_cup = 1; } },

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
    yield '~n Lo Wen. Clerk. ~n Gone out so far, half a mountain. Still here, the Other Half. ~n On the wall: Ondai, stonehand. Does not speak.'; yield '~n All blocks that were sold have been collected. ~F All but one.'; const j = yield ['One what?', '(Wait.)'];
    if (j === 0) yield '~F Not for the clerk to say. ~n Book: open. ~d The clerk is looking at birds.'; else yield '~F ...Book: open. ~d The clerk is looking at birds.'; yield '*~n He looks at the birds. He is very bad at it.'; } },
  { id: 'ledger', who: 'you', at: [1570, -1480], label: 'Read the open page', when: c => said(c, 'lowen_first'), *say(c) {
    yield '*~n "One round stone, sixty tons, one side polished. Paid. Not collected."'; yield '*~n It is there again on the next page, and on the next. Every year he has written it out once more, a little more beautifully.';
    yield '*~n "Paid by: Im Rae, weighmaster, out of his own pocket. For:" and then nothing. Room has been left.'; if (c.ally === 'hanzei') yield '@hanzei ~q Room, in a ledger? ~n One draws a line through it, so that nobody adds anything.'; if (c.ally === 'dao') { yield '@dao ~s Do not tell me. ~W "Paid." ~n That one I got by myself.'; } c.clue('stone'); } },
  { id: 'lowen_page', who: 'lowen', when: c => said(c, 'lowen_first'), *say(c) {
    c.hear('halfmountain', 'a'); c.learn('s_hat'); yield '~n Next cut: ten years of work, for thirty people. ~n It costs one summit, called the Hat. Nineteen paces by twelve, with grass on it.'; yield '~F Also one flower. Small. White.';
    const i = yield ['Put it in the book.', 'Where does the line go?']; yield i === 0 ? '~O In ink? ~D ...In pencil.' : '~n Line: open. ~F Open since the spring.'; } },
  { id: 'lowen_out', who: 'lowen', when: c => said(c, 'ledger') && !c.f.st_stone, *say(c) {
    yield '~q Read? ~F All of it? ~p Which year was the best?'; const i = yield ['May I take the page?', 'The last one. The capitals.']; if (i === 1) { yield '~J The capitals! ~n Practised every Sunday.'; yield '*~n You ask him for the page.'; }
    yield '~F Out of the BOOK?'; yield '*~n He gets a ruler. He gets a small knife. He measures it twice. He does not breathe while he does it.'; yield '~n Gone out: one page. ~D It made a noise.'; deed(c, 'take_receipt'); c.f.st_stone = 1; } },
  { id: 'lowen_fold', who: 'lowen', when: c => said(c, 'lowen_first') && light(c) && !!c.page('fold'), *say(c) { if (c.page('fold') === 'seal') { yield '~n One sheet of your atlas is white. In the delta. ~q Error?'; yield '*~n You say that it is very peaceful there, for snow.'; yield '~n Not an error. ~F Not asked.'; return; } yield by(c, 'fold', '~n In the delta there is one valley more, since your atlas. ~p All sheets wrong. ~w Very pleased.', '', '~n In your atlas there is one letterbox, and nothing round it. ~F Sent: one letter.')!; } },
  { id: 'round', who: 'you', at: [1655, -1640], label: 'Walk round the stone', when: c => !c.is('stone_up') && !c.f.st_table, *say(c) {
    c.learn('s_millstone'); yield '*~n A round stone lies in the grass, as high as your chin although it is lying down. The top is polished like a coin.'; yield '*~n "Nobody\'s Millstone", somebody has chalked on the side.'; yield '*~n But there is a cloth over the middle, against the rain, and a pebble on each corner of the cloth.';
    if (said(c, 'sink')) yield '*~O You walk across it. Four paces and a half.'; if (c.ally === 'wick') yield '@wick ~j You could go round it on wheels! All day!'; } },
  { id: 'lowen_cloth', who: 'lowen', when: c => said(c, 'round') && said(c, 'lowen_page') && !c.f.st_table, *say() { yield '~n Under "weather", once a year: one gentleman, from the city. Changes the cloth on the round stone. ~F Puts the pebbles back.'; yield '~n Always on the day when they cut the hay, up there. ~q Reason? ~F Not asked. Eleven times.'; } },
  /** The last tier. She has climbed beside you all the way, and still has not said anything. */
  { id: 'hat', who: 'you', at: [1850, -1640], label: 'Sit down on the grass', when: c => c.is('hat'), *say(c) {
    yield '*~n There is just enough grass for two. The stonehand sits down beside you. She has not said a word all the way up.'; yield '*~n She points at your feet, and shakes her head. Then she goes up the last three steps once more, as if somebody was asleep behind them.'; yield '*~n She points at you.'; deed(c, 'teach_steps');
    yield said(c, 'kori_hill') ? '*~n From here you see the whole city, step by step. On the last chimney of the kiln something is waving. It may be washing.' : '*~n From here you see the whole city, step by step, and nobody in it.'; } },
];

export const idle: Record<string, Idle> = {
  kori: c => {
    const d = done(c), p = c.page('kilnback'), smell = ['', '~n Tea. I have told the whole stair. ~q Green tea? ~t Wait. Black.', '~n Salt. I have told the whole stair. They threw some on the fire, to see. ~q Is it like that?', '~q Have you noticed by now? What it smells of, at home? ~n I still say soup.'][+(c.f.st_smell ?? 0)], page = p ? [by(c, 'kilnback', '~J The sign is down! He sits outside, and people ask him things! ~q What do they ask him? ~d About the other hundred and eighty-nine years.', '~n Two hundred years. I have done the last nine nights. ~q Is it still summer? ~D No. It is not, is it?', '~J I have been there! In the street with the milk! I put my foot in! ~q Why did nobody tell me that it itches?')!] : [];
    if (d === 'publish') return ['~n A woman came up with her savings, and asked if they would burn. ~D I did not know what one says to that. We looked at it until the fish was cold.', smell, ...page];
    if (d === 'seal') return ['~n I count their lights from the roof. There is a new row. ~q Who lives up there? ~t Wait. Somebody with a boat.', smell, ...page];
    if (d === 'amend') return [c.f.st_cup ? '~J We all went! The whole stair, with jugs! ~q And was mine really the first one? ~D Do not tell me if it was not.' : '~J We all went! The whole stair, with jugs! I took the cup! ~n I walked, this time. ~q How much was in it when I got there? ~J Guess!', smell, ...page];
    if (c.is('next_day')) return ['~J The stone! They let it down, on the other side, and every step in here rang! ~q Did you hear it where you were?', smell, ...page];
    return [smell, '~q Is there really a basin where everybody shouts, and nobody is angry? ~n They must all be deaf.', '~n From the roof I can count their lights. Eleven rows, and then a dark one. ~q Who lives in the dark one? ~t Wait. Somebody who goes to bed early.', ...page];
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
    const d = done(c), p = c.page('halfmountain'), page = p ? [by(c, 'halfmountain', '~n Book ten, page one: a flower. ~F Not in a column.', '~n Map: whole. Hill: half. ~F The difference is noted on the back, very small.', '~n Visitors today: one woman, from the Fifth. ~p She wanted to see where her doorstep used to be. Shown.')!] : [];
    if (d === 'publish') return ['~n Round stone: collected. ~p Underlined. ~F Twice. ~n "For:" thirty-seven names. ~D There was exactly enough room.', '~n Thirty-seven names to cut. One a day. ~F The stonehand does not want to be quick.', ...page];
    if (d === 'seal') return ['~n Round stone: collected. Delivered. Under water. ~n "For:" ~F ...Still open.', ...page];
    if (d === 'amend') return ['~n Round stone: collected. ~n "For:" everybody. ~F Too large? It can be written smaller.', '~n Thirty-seven names to cut, into the sill. Under water, by hand. ~F The stonehand has cold hands. Sent: gloves.', ...page];
    if (c.is('next_day')) return ['~n Gone out: one round stone, ten past eight. ~D Still here: the cloth.', ...page];
    return ['~n From rim to rim, four hundred and six paces. ~F The clerk has long legs.', '~n Gone out today, one block from tier two. ~w Kitchen, in the Fifth.', '~n The stonehand points at a crack. The clerk sees a wall. ~F Since the spring.', ...page];
  },
};
