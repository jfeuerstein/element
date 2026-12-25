import { W, by, deed, done, said, type Beat, type Idle } from './base';
/** The Ninth and the Eleventh. Nesu explains what the hands do, first this, then that. Miryel waits before every sentence, and leaves half of them out. */

export const beats: Beat[] = [
  { id: 'nesu_first', who: 'nesu', when: () => true, *say(c) {
    c.learn('s_monday'); c.learn('s_stamper'); yield '*~n She holds her hands away from herself. They are red up to the wrist.'; yield '~n Not that one, it is wet. Those are dry.';
    const i = yield ['Is all of this money?', 'It is lovely paper.']; yield i === 0 ? '~n Not yet. First the red, then the blue, then the brown. Then the small line. Then it is money.' : '~n It is. You can hold one. By the edge.';
    yield '~n They hang up there for a night. That loft is called Monday. What you hear is the Stamper, that beats the rags.'; } },
  { id: 'nesu_page', who: 'nesu', when: c => said(c, 'nesu_first'), *say(c) {
    c.hear('ninth', 'a'); c.learn('s_milk'); yield `~n First you wash the rags. Then you beat them. Then you let the white water out, and it goes down that gutter. They call it ${W.milk}.`;
    const i = yield ['Did it always run there?', 'What if the mill stopped?']; yield i === 0 ? '~n No. There was a pool behind the mill, and it stood there until it was clear. ~D Then there were some bricks, and nowhere to put them.' : '~n Then there are no new notes for a year. People would use the old ones.';
    yield '~n Everybody below us itches. They write to me. ~w I have a box for it.'; } },
  { id: 'pool', who: 'you', at: [745, -2127], label: 'Pull out a brick', when: () => true, *say(c) { yield '*~n A square pool, behind the mill, full of bricks to the brim. Somebody has put a bench in front, facing away from it.'; yield '*~n You pull one out. It is black on one side, and there is a little flour in the crack.'; c.clue('pool'); } },
  /** The block. It does not say what happened. It says who knew, and that he signed. */
  { id: 'nesu_block', who: 'nesu', when: c => said(c, 'nesu_page'), *say(c) {
    yield '~q When you draw a place, do you draw what you see? ~n Or what they tell you?'; const i = yield ['What I see.', 'It depends on who tells me.']; yield i === 0 ? '~n Then shut the door.' : '~n That will do. Shut the door.';
    yield '*~n From under the rags she takes a printing block of pear wood. It is a notice. One word, in large letters: "CLOUDBURST".'; yield '~n That was for the people in the gorge, eleven years ago. ~t There was a small line under it. Somebody has planed it off.';
    yield '~n First you lay the paper on. Then you take a soft pencil, flat. Do not press.'; yield '*~n You rub. The word comes up, big and black. And then under it, out of nothing, something thin and white.';
    yield '*~D "It was not rain. We opened the Twelfth. Signed, Im Rae, weighmaster."'; if (c.ally === 'dao') { yield '@dao ~s Read it out.'; yield '*~n You read it out. Nesu looks at the door, to see if it is shut.'; } if (c.ally === 'hanzei') yield '@hanzei ~n He signed it. ~D I never signed one.';
    const j = yield ['So he did sign.', 'Does he know that you have it?']; yield j === 0 ? '~n Once.' : '~n He comes on Mondays, for the notes. He holds the door for me. He says good morning.';
    yield '~n Take the paper. I will keep the wood. ~D There is no third line. I have looked.'; deed(c, 'take_rubbing'); c.f.st_block = 1; } },
  { id: 'nesu_corks', who: 'nesu', when: c => said(c, 'kip_corks') && said(c, 'nesu_block') && !c.f.st_table, *say() { yield '~q She has shown you the belt? ~n It floats. That is all it does.'; const i = yield ['Were you a runner?', 'She sleeps in it.']; if (i === 0) { yield '~n I print.'; yield '*~n She straightens a stack of paper that was straight.'; } else yield '~n Good. ~q Does she bang? When a gate is shut? ~D I told them to teach her that.'; } },
  { id: 'nesu_fin', who: 'nesu', when: c => said(c, 'nesu_first') && !!c.f.fin, *say(c) { yield ['', '~n They printed your atlas. Nine hundred. I have seen one. ~t It says "Corrections welcome", at the bottom. I have never seen that on anything.', '~n Your atlas was taken apart, I hear. Eight sheets in eight houses. ~w Then they will need better paper. I can send some.', '~n Your atlas has a title that says it is not finished. ~q And they let you? In ink?'][+c.f.fin]; } },

  // ── Miryel
  { id: 'miryel_first', who: 'miryel', when: () => true, *say(c) {
    c.hear('eleventh', 'a'); c.learn('s_oldbed'); yield '*~n She looks at you for as long as it takes.'; yield '~n ...Yes. ~t ...Or no.'; const i = yield ['Is this land, or water?', '(Stand still.)'];
    if (i === 0) yield '~n ...I plant it. ~t ...Then I untie it.'; else yield '*~n You stand still. The garden goes down by the width of a finger, and stays there.';
    yield '~n That one is the Old Bed. ~t ...It does not move.'; yield '~n If they write land, I pay the guild. ~t If they write water, I pay the locks. ~n ...They have been at it for sixteen years.'; } },
  { id: 'rings', who: 'you', at: [925, -2221], label: 'Look under the mats', when: c => c.is('low11'), *say(c) { yield '*~n With the water gone the gardens lie on the ground. Between them iron rings stick out of the mud.'; yield '*~n Each ring has a number, and on each ring is a rope, and on each rope a garden.'; yield '*~t It was a harbour once.'; c.clue('rings'); } },
  { id: 'miryel_lip', who: 'miryel', when: c => said(c, 'miryel_first') && !c.f.st_table, *say(c) { c.learn('s_lip'); yield '~n All the weirs make a noise. ~t ...That one is the Lip. ~q ...What do you hear?'; const i = yield ['Nothing.', 'Hay.']; if (i === 0) yield '~n ...Yes.'; else yield '*~n She nods. It takes a while until she has finished.'; } },
  { id: 'miryel_terns', who: 'miryel', when: c => said(c, 'miryel_first') && !!c.page('terns'), *say(c) { yield by(c, 'terns', '~n You drew lines on a rice field, in the delta. ~t ...It is wet, a rice field.', '~n No lines on the rice fields, in the delta. ~q ...How do they quarrel?', '~n In the delta they print who planted it. ~t ...Not whose it is. ~w ...I had to sit down.')!; } },
  /** The third answer to the great question. She does it before she says it. */
  { id: 'miryel_hand', who: 'miryel', when: c => !!c.f.st_table && said(c, 'miryel_first') && !done(c), *say(c) {
    yield '~n They are fetching a stone. ~q ...And then?'; const i = yield ['Then it can be filled.', 'Nobody knows yet.']; yield i === 0 ? '~q ...From where?' : '~n ...Good.';
    yield '*~n She bends down, puts her hand flat into the water, and looks how far it comes up.'; yield '~n A hand from me. ~t ...A hand from everybody.'; yield '~n It would not be full.'; c.clue('hands'); } },
  { id: 'eleven_bowls', who: 'you', at: [893, -2338], label: 'Look at the bowls', when: c => c.is('one_hand'), *say(c) { yield '*~n Every bowl is one finger less than full. The last one is not full either. But it is wet.'; yield '*~t You could do that with a city.'; c.clue('hands'); } },
];

export const idle: Record<string, Idle> = {
  nesu: c => {
    const d = done(c), p = c.page('ninth'), page = p ? [by(c, 'ninth', '~n The mill stands still for a year. First I oiled it. Then I covered it up. ~w Now I hear my feet.', '~n Clear water, it says. It took the whole pot of white.', '~n They take the bricks out, one by one. People come for them, and carry them home. ~D They do not say what for.')!] : [];
    if (d === 'publish') return ['~n "One loaf, from Sela." I have printed nine hundred of them since. I read every one.', '~n Somebody asked me who the child was, on the stone. ~D I said, me.', ...page];
    if (d === 'seal') return ['~n I have put the block in my window. The right way round. ~D They walk more slowly there.', ...page];
    if (d === 'amend') return ['~n I have set the small line new, with the date. I do that first now. Then the red, then the blue.', ...page];
    if (c.f.st_table) return ['~n I went and knocked at the bell house. With my fist. ~w He came down four flights to tell me that it was open.', '~n Kip wanted to know why I was crying on her belt. ~w I said, it is a good belt.', ...page];
    return ['~n Blow on it. First this side. Then that side.', '~n I live over the shop. The room behind has a door that I do not use. ~D It has my height on it, in pencil.', ...page];
  },
  miryel: c => {
    const d = done(c), p = c.page('eleventh'), page = p ? [by(c, 'eleventh', '~n I have a seat in the guild now. ~t ...It does not move. ~n ...I was sick twice.', '~n I am a boat. ~t ...I was asked to a wedding of boats. ~w Nobody spoke.', '~n In spring I am land. In autumn I am water. ~t ...There is a day in between.')!] : [];
    if (d === 'publish') return ['~n They go up to the stone. ~t ...Then they come down, and sit here for a bit. ~n ...I move over.', ...page];
    if (d === 'seal') return ['~n The Lip makes a noise again. ~t ...I have turned my chair round.', ...page];
    if (d === 'amend') return ['~n It is a marsh now, up there. ~t ...She came down to ask me how one plants that.', ...page];
    if (c.f.st_table) return ['~n We have to make room for it. The gardens. ~t ...All to the same side. ~n ...We have practised. It was bad.', ...page];
    return ['~n ...Morning.', '~n Lift your feet. ~t ...Now put them down flat.', ...page];
  },
};
