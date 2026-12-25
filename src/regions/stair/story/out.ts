import { by, deed, done, said, type Beat, type Idle } from './base';
/** Kilnback (Kori, Tull) and Halfmountain (Ondai, Lo Wen). */

export const beats: Beat[] = [
  // ── Kori: nineteen, loud, and tied to a fire that moves one chamber a day
  { id: 'kori_first', who: 'kori', when: () => true, *say(c) {
    c.learn('s_dinner'); c.learn('s_cough'); yield '~j Mind your feet, they are going to ring! ~r Everything rings here. After a week you walk in tune.'; yield '~n Kori. I carry the fire up, one chamber a day, and when it is at the top it starts at the bottom again. ~s It is not a holy fire. It just has not stopped.';
    const i = yield ['Can you never leave it?', 'Is it hot in there?']; yield i === 0 ? '~n For as long as it takes to eat a bun. ~r I have tried it out. That gets me as far as the first bend.' : '~L No, it is nice and cool! ~r It is a FIRE.';
    yield '~q You came through the city! Is it true that they have a street with milk in it?'; const j = yield ['It is warm and white.', 'It is not milk.']; yield j === 0 ? '~O Warm? ~j What do they DO with it?' : '~w Do not tell me. ~j I am going to see it myself.';
    yield '~n I can see the lights from the top, up at Old Cough. ~d It looks as if somebody had dropped a tray.'; } },
  { id: 'kori_page', who: 'kori', when: c => said(c, 'kori_first'), *say(c) {
    c.hear('kilnback', 'a'); yield '~n The sign says two hundred years. ~s It is eleven. I was eight. I stood just there.'; yield '~n The night the city burned, everybody ran. All of us, with buckets. ~D And nobody stayed with the fire.';
    const i = yield ['So it went out.', 'Did you run too?']; if (i === 1) yield '~r I had a cup. ~D I ran the whole way there with a cup.'; yield '~n When we came home it was grey. He sat down in front of it until it was light. ~t Then he said, "Two hundred years," and lit it. And nobody said a word.';
    yield '~w I do not mind that he says it. ~s I mind that it has to be me who keeps it true.'; } },
  { id: 'kori_carried', who: 'kori', when: c => c.is('carried'), *say() { yield '~J You did it! In time! ~r You only dropped the one, and that one drops itself.'; yield '~t That makes two of us who can. ~q Do you know how many people live in here? ~s Sixty. ~q And do you know what they do in the evening? ~S They are WARM.'; const i = yield ['Ask them for a night each.', 'What would you do with a night?']; yield i === 0 ? '~F Ask them? ~t I have shouted at them. ~n I have not asked them.' : '~j The milk street, the market that floats, the bell. ~t Then I would sit on the steps with a bun, and eat it slowly.'; } },
  { id: 'tile', who: 'you', at: [-552, -1653], label: 'Look at the tile in the wall', again: 'always', when: c => !c.f.st_tile, *say(c) {
    if (!said(c, 'tile')) { yield '*~n Between the bricks of the thirteenth chamber somebody has set a tile. A fish, a hand, a bird. It is made for a post, not for a wall.'; yield '*~n The fish shines. The hand shines on one side. The bird is raw clay. Half way across the tile, the fire stopped.'; c.clue('tile'); if (c.ally === 'dao') yield '@dao ~D The bird is not finished. ~t "High." ~n It never got as far as high.'; if (c.ally === 'hanzei') yield '@hanzei ~n A kiln does not go out by itself. ~t Somebody has to stop feeding it. ~D All of them at once.'; }
    else yield '*~n Half a bird. The wall round it is warm.';
    const i = yield ['(Take it out.)', '(Leave it in the wall.)']; if (i === 0) { yield '*~n It comes out easily. It was never mortared in. Behind it is a little soot, and then daylight.'; deed(c, 'take_tile'); c.f.st_tile = 1; } else yield '*~n You leave it. It is holding up a wall, after all.'; } },
  { id: 'kori_tile', who: 'kori', when: c => !!c.f.st_tile, *say() { yield '~O You have got it out! ~n That was in the fire, that night. It was for up there, for the post. They ordered one every spring.'; yield '~n He could not sell it, and he could not throw it away. ~w So it became a wall.'; const i = yield ['And since then?', 'Do you want it back?']; yield i === 0 ? '~n Nobody has ordered one since. ~D He still keeps the mould. It is on the shelf over his bed.' : '~t No. ~n Take it to somebody who can stand to look at it. ~r I will put a cup in the hole.'; } },

  // ── Tull
  { id: 'tull_first', who: 'tull', when: () => true, *say(c) {
    c.learn('s_mouth'); yield '~J Two hundred years! ~t Roughly. ~p Sit down! ~s Not on that, that is somebody\'s dinner.'; yield '~p Tull! Kiln father! So was my father, and so was his, and so was his aunt! ~j And never once out! ~t It was low once.';
    const i = yield ['How low?', 'It is very warm in here.']; yield i === 0 ? '~F Low! ~s It was a damp year.' : '~p That is the Mouth! We feed it before we feed ourselves! ~w You should see us at breakfast.'; } },
  { id: 'tull_page', who: 'tull', when: c => said(c, 'tull_first'), *say(c) {
    c.hear('kilnback', 'b'); yield '~n They come from three provinces. They put a hand on the wall, and shut their eyes. ~q Who shuts his eyes for something that was lit the other day?'; const i = yield ['Was it lit the other day?', 'A fire is a fire.'];
    if (i === 0) { yield '*~n He looks round to see who is listening. It takes a while, because he turns all of himself.'; yield '~d She was eight. ~s Children cannot count. ~D They can count.'; } else yield '~p So I say! ~t She says so too. ~d She says it differently.';
    yield '~n Six chambers of pots, sold, because of a number on a board. ~w Write the number. ~d Write it large. I cannot read it without my glasses, and I never wear my glasses.'; } },
  { id: 'tull_tile', who: 'tull', when: c => !!c.f.st_tile && said(c, 'tull_first'), *say() { yield '*~n He sees what you have in your hand. He sits down on somebody\'s dinner.'; yield '~D That is a good glaze. ~n On the left.'; const i = yield ['Why did you keep it?', 'I can put it back.']; yield i === 0 ? '~n It is the only thing in this hill that knows how old the fire is. ~D One does not throw away the only one who knows.' : '~s No. ~w No. Take it out into the air. ~D It has been listening to me for eleven years.'; } },

  // ── Lo Wen, with footnotes
  { id: 'lowen_first', who: 'lowen', when: () => true, *say(c) {
    c.learn('s_half'); yield '~n Good day. I am the clerk. I write down what goes out. ~t So far: one mountain. ~r Half.'; const i = yield ['And the other half?', 'That is a large book.'];
    yield i === 0 ? '~n You have just come through it. ~w People live in it. ~t A note to that: they do not know.' : '~p It is the ninth! ~F I do not mean to boast. ~t There is a tenth. It is empty. I look at it sometimes.';
    yield '~n Everything that was cut here has been collected. ~t A note to that: with one exception. ~F Nobody has ever asked me about the exception.'; const j = yield ['What exception?', '(Wait.)'];
    yield j === 0 ? '~F I may not say it. ~t But I may leave the book open, and look at the birds.' : '~t ...I may not say it. ~F But the book is open. ~n I am going to look at those birds now.'; yield '*~n He looks at the birds. He is very bad at it.'; } },
  { id: 'ledger', who: 'you', at: [1570, -1480], label: 'Read the open page', when: c => said(c, 'lowen_first'), *say(c) {
    yield '*~n "Item. One round stone, sixty tons, four paces and a half across, one side polished. Paid. Not collected."'; yield '*~n It is there again on the next page, and on the next. Every year he has written it out once more, a little more beautifully.';
    yield '*~n "Paid by: the weigher of the city, privately. For:" and then nothing. He has left room.'; if (c.ally === 'hanzei') yield '@hanzei ~n I have left room like that. ~D Nobody ever came to fill it.'; if (c.ally === 'dao') yield '@dao ~q What does it say? ~t Sixty tons. For what? ~s You do not cut a thing that round for nothing.'; c.clue('stone'); } },
  { id: 'lowen_page', who: 'lowen', when: c => said(c, 'lowen_first'), *say(c) {
    c.hear('halfmountain', 'b'); yield '~n They will want to know where the cutting line goes. ~t If the page shows the next cut, that is work for ten years. ~d And no Hat.'; yield '~n I have measured the Hat. It is nineteen paces by eleven. ~t A note to that: there is a small flower up there. ~F I did not put the flower in.';
    const i = yield ['Why not?', 'Put it in.']; yield i === 0 ? '~n There is no column.' : '~O In ink? ~D ...In pencil.'; } },
  { id: 'lowen_out', who: 'lowen', when: c => said(c, 'ledger') && !c.f.st_stone, *say(c) {
    yield '~q You have read it? ~F All of it? ~p Which year did you like best?'; const i = yield ['May I take the page?', 'The last one. The capitals.']; if (i === 1) { yield '~J The capitals! ~D ...I practise them on Sundays.'; yield '*~n You ask him for the page.'; }
    yield '~F Out of the BOOK?'; yield '*~n He gets a ruler. He gets a small knife. He measures it twice. It takes some time, and he does not breathe.'; yield '~D I have never done that. ~w It made a noise.'; deed(c, 'take_receipt'); c.f.st_stone = 1; } },
  { id: 'lowen_fold', who: 'lowen', when: c => said(c, 'lowen_first') && !!c.page('fold'), *say(c) { if (c.page('fold') === 'seal') { yield '~n And your atlas has a sheet with nothing on it. In the delta. ~q Is that an error?'; yield '*~n You say that it is very peaceful there, for snow.'; yield '~t I see. ~w Then I have not asked. ~F I am going to look at the birds again.'; return; } yield by(c, 'fold', '~n There is a whole valley more, in the delta, since your atlas. ~t A note to that: my sheets no longer add up. ~w I am very pleased.', '', '~n In your atlas there is a letterbox, and nothing round it. ~F I have written to it. ~D I said that it must be nice.')!; } },
  { id: 'round', who: 'you', at: [1655, -1640], label: 'Walk round the stone', when: c => !c.is('stone_up') && !c.f.st_table, *say(c) {
    c.learn('s_millstone'); yield '*~n A round stone lies in the grass on the north floor, as high as your chin although it is lying down. The top is polished like a coin.'; yield '*~n Four paces and a half. Somebody has laid a cloth over the middle, against the rain, and a pebble on each corner.';
    if (said(c, 'sink')) yield '*~O You have stood beside a hole of exactly this size.'; if (c.ally === 'wick') yield "@wick ~j You could go round it on wheels! ~t All day! ~q Is that what it's for?"; if (c.ally === 'tavik') yield '@tavik ~n We have a saying for that. "A lid with no pot has a story." ~r It is better in the song.'; } },

  // ── Ondai
  { id: 'ondai_first', who: 'ondai', when: () => true, *say(c) {
    c.learn('s_hat'); yield '*~n She is looking at the wall, not at you.'; yield '~n You are standing where the last one came down. ~t He was all right. ~r He was only down sooner than he had planned.';
    const i = yield ['I would like to climb it.', 'I came to draw it.']; yield i === 0 ? '~s Then look at it first. ~n Everybody looks at the top. The top is not the problem.' : '~n That is the same thing. ~s Look first.';
    yield '~n The grass on the edge up there is the Hat. It is what is left of the summit. ~w I go up when the sun goes down. ~s You can come, if you can come.'; } },
  { id: 'ondai_page', who: 'ondai', when: c => said(c, 'ondai_first'), *say(c) {
    c.hear('halfmountain', 'a'); yield '~n Thirty people cut here. They eat. ~s The next cut is ten years of eating.'; yield '~n And then there is no top. ~D I sit on the top.';
    const i = yield ['What should the page say?', 'Where would you sit then?']; yield i === 0 ? '~n What is there. ~s Not what is next.' : '~n Lower.'; yield '~t Half the hill is down there in the river, with doors in it. They say good morning to it, and do not know.'; } },
  { id: 'ondai_hat', who: 'ondai', now: true, when: c => c.is('hat'), *say(c) {
    yield '*~n She sits down. There is just enough grass for two, if neither of them is thinking of moving.'; yield '~n You climbed it. ~s Now climb it as if it minds. ~w I will show you. Three steps, and it holds each of them out to you.'; deed(c, 'teach_steps');
    yield '~n That bright thing down there, that is the Eleventh. ~t The one above it does not shine. ~D It used to be the first thing that you saw from here.'; const i = yield ['Did you cut the round stone?', '(Look at it.)'];
    if (i === 1) { yield '*~n You look at it. The light goes out basin by basin, from the bottom to the top. The meadow is the last.'; return; } yield '~n The best face that I ever cut. ~t I asked him what it was for. He said, "For a hole." ~r I thought it was a joke. He does not make jokes.'; yield '~n He touched it with one finger, and thanked me, and went home. ~D I can see the hole from here.'; } },
  { id: 'ondai_harp', who: 'ondai', when: c => said(c, 'ondai_first') && !!c.page('windharp'), *say(c) { yield by(c, 'windharp', '~n You printed the stair, on that mountain of the wind people. ~q Did you ask it?', '~n "Unclimbable," you wrote, about that mountain of the wind people. ~p I am going on Thursday.', '~n "Carry something down." ~t You printed that, about the mountain of the wind people. ~w It is a proper rule. We carry down the mountain.')!; } },
  { id: 'ondai_guo', who: 'ondai', when: c => said(c, 'ondai_page') && !!c.f.guo, *say(c) { yield '~n Guo Sen learned here. He was nineteen. ~t There is a keystone in my shed with his mark on it. ~r It is crooked.'; if (c.f.mercy) { yield '~n I hear that somebody has written "Mercy" beside his bridge. ~D In ink. ~w I have put the crooked one on the window sill.'; return; } const i = yield ['He took his own bridge down.', 'It was a good bridge.']; yield i === 0 ? '~n I know. ~D It is harder than putting one up. You have to remember where you were happy.' : '~n It was. ~s Then he must have looked at it for a long time first.'; } },
];

export const idle: Record<string, Idle> = {
  kori: c => {
    const d = done(c), p = c.page('kilnback'), page = p ? [by(c, 'kilnback', '~n The sign is down. He sits outside and tells people about the other hundred and eighty-nine. ~w It is quite a good story, actually.', '~r Two hundred years and four months. ~d I have done eleven of the months in a row.', '~J I have been there! I have put my FOOT in the milk! ~r It itches. ~w It was wonderful.')!] : [];
    if (d === 'publish') return ['~q Is it true that all the money has gone? ~p Ours is pots! ~J We are RICH!', '~n A woman came up with her savings, and asked if they would burn. ~w I said, they do, but it is not worth the walk. She stayed for supper.', ...page];
    if (d === 'seal') return ['~p There are twelve now, from the chimney! ~t It used to be eleven and a meadow. ~d I liked it that one of them was different.', '~n He is singing. They have ordered a tile. ~D He keeps asking me if the right side is done.', ...page];
    if (d === 'amend') return ['~q Everybody gave a hand of water? ~j We sent a jug! ~r It is not a lot. ~p It was a very good jug.', '~n Eleven years, and nobody ever said how old anything was. ~w And now they do it with a DATE.', ...page];
    if (c.f.st_table) return ['~j They have let the stone down! Did you hear it? ~r Every step in this hill went "dong".', ...page];
    return ['~n Six hours for a chamber to go from red to grey. ~j You can hear it! It ticks!', '~r The children come home up the Dinner Stair, and I can hear who is late. ~w The late ones try to walk in tune.', '~n When it is right at the top, you can lie on Old Cough and warm your back. ~t That is one night in eighteen.', ...page];
  },
  tull: c => {
    const d = done(c), p = c.page('kilnback'), page = p ? [by(c, 'kilnback', '~n Eleven! ~t Roughly. ~D It is not a bad age for a fire. ~w I am sixty-six, and I have never been so young.', '~J Two hundred years! ~w They have gilded it. ~d I had to move my chair. It shines in my eyes.', '~p My name is on the list! ~j I did Tuesday! ~F It nearly went out! ~w It did not.')!] : [];
    if (d === 'publish') return ['~p Pots for bread, and bread for pots! ~j It was just like this two hundred years ago! ~t I imagine.', '~n They printed that it is empty. The top one. ~D I read it out loud, standing up. ~w Then I put my glasses on, and read it again.', ...page];
    if (d === 'seal') return ['~J They have ordered a tile! Fish, hand, bird! ~D I am to do the right side as well, this time.', '~n Twelve basins! ~p Just as it always was! ~t Kori has not said anything. ~d I wish that she would.', ...page];
    if (d === 'amend') return ['~p A tile every spring, with a new line on it! ~j Eleven years I have waited for that order! ~r I have put the price up.', '~n The mark is between the fish and the hand. ~t I had to cut a new mould. ~w It is a sort of heron, bending down.', ...page];
    if (c.f.st_table) return ['~n There is a cup in my wall. ~t Where the tile was. ~w You can hear the wind in it. It has a much better tone.', ...page];
    return ['~J Two hundred years! ~t Have I told you?', '~p Come in, it is raining! ~t It is not raining? ~p Come in, it will!', '~s You do not knock on a pot to see if it is empty. ~n You knock to see if it is whole.', ...page];
  },
  lowen: c => {
    const d = done(c), p = c.page('halfmountain'), page = p ? [by(c, 'halfmountain', '~n Ten years of cutting. I have opened the tenth book. ~D On the first page I have drawn the flower. ~F It is not in a column.', '~F It is drawn whole. ~t A note to that: I have written "see downriver" on the back. ~n In very small letters.', '~p A woman came today, from the Fifth, to say good morning to her doorstep. ~t Tier three, block forty. ~D She asked where it had been sitting. I showed her.')!] : [];
    if (d === 'publish') return ['~J It is collected! ~n I wrote, "Collected". ~F I have underlined it. ~D Twice.', '~n "For:" I had left room. ~D I have written the names in it. They just fit.', ...page];
    if (d === 'seal') return ['~n Collected, delivered, and under eleven metres of water. ~t There is no column for that. ~F I have made one.', '~n They have paid me a compliment. "Everything in order." ~D It is the first time that I did not like the word.', ...page];
    if (d === 'amend') return ['~n "Collected." ~t And beside "For:" I was allowed to write something. ~D I wrote, "Everybody". ~F Is that too much? I can make it smaller.', '~n Four hands and a thumb. ~t I asked how much that is in paces. ~F They laughed. ~w It was a friendly laugh. I have noted it down.', ...page];
    if (c.f.st_table) return ['~D It went at ten past eight. ~n The grass where it lay is quite white. ~F I have not taken the cloth away.', ...page];
    return ['~n It is four hundred and six paces across. ~t A note to that: I have long legs.', '~F Did you want something signed? ~p I can sign!', '~n There goes a block. ~t Tier two. It is going to be somebody\'s kitchen.', ...page];
  },
  ondai: c => {
    const d = done(c), p = c.page('halfmountain'), page = p ? [by(c, 'halfmountain', '~n We cut on Monday. ~D I have moved my cushion.', '~n It says that the hill is whole. ~t I went and looked. ~r It is a kind lie. It has her nose.', '~n The line stays where it is. ~w And everything that is gone has an address.')!] : [];
    if (d === 'publish') return ['~n My best face is full of letters. ~s I cut them. ~D One name a day. I did not want to be quick.', '~n It stands. ~t It was made to lie. ~w It does not seem to mind.', ...page];
    if (d === 'seal') return ['~n It fitted. ~s To the finger. ~D I would have liked to see that face once more.', '~n The top one shines again, in the evening. ~D I look at the one below it.', ...page];
    if (d === 'amend') return ['~n It lies well. ~t They asked me to cut the names into the sill, where the water goes over. ~w I said, then I will cut them deep.', '~n You learn a stone by the water on it. ~t It finds the low place. ~r It has been to my school.', ...page];
    if (c.f.st_table) return ['~n It went down the sledge way like a cow going home. ~w I walked beside it. ~s One does.', ...page];
    return ['~s Chin up. ~n No. ~r That was the wall I was talking to.', '~n The ones who fall look down. ~t The ones who look down do not fall. ~r It is a question of when.', '~w You have good hands. ~s Now use the feet. They have been standing about.', ...page];
  },
};
