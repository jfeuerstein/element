import { W, by, deed, done, said, type Beat, type Idle } from './base';
/** The Ninth and the Eleventh.
 * Nesu explains steps, first this, then that, and hides in them. When the steps run out she says nothing, and when somebody knocks she goes out at the back.
 * Miryel has one talk. She waits before every half sentence. */

export const beats: Beat[] = [
  { id: 'nesu_first', who: 'nesu', when: () => true, *say(c) {
    c.learn('s_monday'); yield '*~n She holds her hands away from herself. They are red up to the wrist.'; yield '~n First you look at your sleeve. ~q Is anything on it wet? ~n Then you can come in.';
    const i = yield ['Is all of this money?', 'It is lovely paper.']; yield i === 0 ? '~n First the red, then the blue, then the brown, then the small line. Then...' : '~n First you hold it by the edge. Then you hold it up to the light. Then...';
    yield '*~n There is a knock at the door, twice. She puts down the sheet, and goes out at the back.'; yield '*~n A boy comes in with a sack of rags, looks round for somebody, and goes. After a while she comes back, and picks up the same sheet.'; yield '~n Then it hangs in the loft for a night, up in Monday.'; } },
  { id: 'nesu_page', who: 'nesu', when: c => said(c, 'nesu_first'), *say(c) {
    c.hear('ninth', 'a'); c.learn('s_stamper'); yield '*~n Among the rags in her basket lies a wide strap, worn through on the left side. She puts it in a drawer. It is not the only one in there.';
    yield '~n The others go into the Stamper. First it beats them for three days. Then you let the white water out.';
    const i = yield ['Did it always run into the street?', said(c, 'gant_milk') ? 'The bell goes "tock".' : 'What if the mill stopped?']; if (i === 0) { yield '~n No. It stood in a pool behind the mill, until it was clear. Then there were bricks, from the fire, and they had to go somewhere.'; } else yield said(c, 'gant_milk') ? '~n Out of the gutter, into the Sixth, into his bucket. ~D I know where it goes.' : '~n For a year nobody would notice. Then the notes would get soft, and people would have to ask each other what they are worth.';
    yield '~n Everybody below us itches. They write to the baths, and the baths write to me. ~w It is quite a big box by now.'; } },
  { id: 'pool', who: 'you', at: [745, -2127], label: 'Pull out a brick', when: () => true, *say(c) { yield '*~n A square pool, behind the mill, full of bricks to the brim. Somebody has put a bench in front, facing away from it.'; yield '*~n You pull one out. It is black on one side, and there is a little flour in the crack.'; c.clue('pool'); } },
  /** The block. It does not say what happened. It says who knew, and that he signed. */
  { id: 'nesu_block', who: 'nesu', when: c => said(c, 'nesu_page'), *say(c) {
    yield '~q When you draw a place, do you draw what you see? Or what they tell you?'; const i = yield ['What I see.', 'It depends on who tells me.']; c.f.st_see = (i as number) + 1; yield i === 0 ? '~n Then first you shut the door.' : '~n That will do. First you shut the door.';
    yield '*~n From under the rags she takes a printing block of pear wood. It is a notice. One word, in large letters: "CLOUDBURST".'; yield '~n That was for the people in the gorge, eleven years ago. There was a small line under it, and somebody has planed it off.';
    yield '~n First you lay the paper on. Then you take a soft pencil, flat. Then you do not press.'; yield '*~n You rub. The word comes up, big and black. And then under it, out of nothing, something thin and white.';
    yield '*~D "It was not rain. We opened the Twelfth. Signed, Im Rae, weighmaster."'; if (c.ally === 'dao') { yield '@dao ~s Read it out.'; yield '*~n You read it out. Nesu looks at the door, to see if it is shut.'; } if (c.ally === 'hanzei') yield '@hanzei ~n He signed it. ~D I never signed one.';
    const j = yield ['Who planed it off?', 'Does he know that you have it?']; yield j === 0 ? '~n Not a printer. A printer first looks which way the grain goes.' : '~n First he says good morning. Then he signs for the notes. Then he holds the door for me. Then he goes.';
    yield '~n Take the paper. The wood stays here. ~D First I thought, there must be a third line. So I tried it with a soft pencil, and then with a hard one, and then...'; yield '*~n There is a knock at the door, twice. She goes out at the back, and leaves you standing there with the wood.'; deed(c, 'take_rubbing'); c.f.st_block = 1; } },
  { id: 'nesu_corks', who: 'nesu', when: c => said(c, 'kip_corks') && said(c, 'nesu_block') && !c.f.st_table, *say() { yield '~q She has shown you the belt? ~n First the left strap. Then the right. Then you pull, to see if it holds.'; const i = yield ['Did you wear it?', 'She sleeps in it.']; if (i === 0) { yield '~n Then you undo it, and you do it all again.'; yield '*~n She straightens a stack of paper that was straight.'; } else yield '~q Does she bang, when a gate is shut? ~n I told them, first teach her that. Then the water.'; } },

  // ── Miryel
  { id: 'miryel_first', who: 'miryel', when: () => true, *say(c) {
    c.hear('eleventh', 'a'); c.learn('s_oldbed'); yield '*~n She looks at you for as long as it takes.'; yield '~n ...Yes. ~t ...Or no.'; const i = yield ['Is this land, or water?', '(Stand still.)'];
    if (i === 0) yield '~n ...I plant it. ~t ...Then I untie it.'; else yield '*~n You stand still. The garden goes down by the width of a finger, and stays there.';
    yield '~n That one is the Old Bed. ~t ...It does not move. ~n ...All the others do.'; yield '~n If they write land, I pay the guild. ~t If they write water, I pay the locks. ~n ...They have been at it for sixteen years.'; } },
  { id: 'rings', who: 'you', at: [925, -2221], label: 'Look under the mats', when: c => c.is('low11'), *say(c) { yield '*~n With the water gone the gardens lie on the ground. Between them iron rings with numbers stick out of the mud, as in a harbour.'; yield '*~n On each ring is a rope, and on each rope a garden. It is old hauling rope. Here and there it still has a loop in it, as wide as a shoulder.'; c.clue('rings'); } },
  { id: 'lip', who: 'you', at: [901, -2329], label: 'Look at the weir', when: c => done(c) !== 'seal', *say(c) { c.learn('s_lip'); yield '*~n A long edge of stone, worn smooth by water. On a board it says: "The Lip. Please do not sit here."'; yield '*~n All the way up you have heard weirs. You do not hear this one. There are bread crumbs on it.'; } },
  { id: 'bowls', who: 'you', at: [893, -2338], label: 'Look at the bowls', when: c => c.is('one_hand'), *say(c) { yield '*~n Every bowl is one finger less than full. The last one is not full either. But it is wet.'; yield '*~t You could do that with a city.'; c.clue('hands'); } },
];

export const idle: Record<string, Idle> = {
  nesu: c => {
    const d = done(c), p = c.page('ninth'), page = p ? [by(c, 'ninth', '~n The mill stands still for a year. First I oiled it. Then I covered it up. Then I swept. Then it was still morning.', '~n Clear water. First I mixed the white. Then I painted over the gutter. Then it dried, and one could still see it, and then...', '~n They take the bricks out, one by one. First they wipe them. Then they look at them. Then they take them home.')!] : [];
    if (d === 'publish') return ['~n Somebody asked who the child was, on the stone. First I said, I do not know. Then I washed my hands. ~D Then I went after him, and said, me.', '~n First she tells me how many loaves there are. Then I print a slip for each. ~D Then there are more people than that.', ...page];
    if (d === 'seal') return [c.f.st_see === 1 ? ['~n You said that you draw what you see.', '*~n She goes on printing.'] : ['~n You said that it depends on who tells you. ~q Who told you?', '*~n She goes on printing.'], '~n First I cleaned the block. Then I put it in the window, the right way round. ~w Then I opened the shutters.', ...page];
    if (d === 'amend') return ['~n Somebody knocked this morning. First I put down the sheet. ~D Then I said, come in.', '~n First I set the date now. Then the level. Then the red, then the blue, then the brown.', ...page];
    if (c.f.st_table) return ['~n First I went up to the bell house. Then I knocked, with my fist. Then he came down four flights to tell me that it was open.', '~n Kip wanted to know why I was crying on her belt. ~w First I showed her the left strap. Then the right.', ...page];
    return ['~n First this side. Then that side. Then you blow on it.', '~n First I print, then I eat, then I go up to bed. ~q Was that the door?', ...page];
  },
  miryel: c => {
    const d = done(c), p = c.page('eleventh'), page = p ? [by(c, 'eleventh', '~n I have a seat in the guild now. ~t ...It does not move. ~n ...I was sick twice.', '~n I am a boat. ~t ...I was asked to a wedding of boats. ~w Nobody spoke.', '~n In spring I am land. In autumn I am water. ~t ...There is a day in between.')!] : [];
    if (d === 'publish') return ['~n They go up to the stone. ~t ...Then they come down, and sit here for a bit. ~n ...I move over.', ...page];
    if (d === 'seal') return ['~n It makes a noise again, up there. ~t ...I have turned my chair round.', ...page];
    if (d === 'amend') return ['~n It is a marsh now, up there. ~t ...She came down to ask me how one plants that.', ...page];
    if (c.f.st_table) return ['~n We have to make room for it. The gardens. ~t ...All to the same side. ~n ...We have practised. It was bad.', ...page];
    return ['~n ...Morning.', '~n Lift your feet. ~t ...Now put them down flat.', ...page];
  },
};
