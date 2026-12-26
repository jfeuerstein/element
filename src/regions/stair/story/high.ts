import { W, by, deed, done, said, type Beat, type Idle } from './base';
/** The Ninth and the Eleventh.
 * Nesu explains steps, first this, then that (her sheets, her block and who comes to sign are in upper.ts, her page in asked.ts), and hides in them (when she is at work, and when it gets close; not in every line). When the steps run out she says nothing, and when somebody knocks she goes out at the back.
 * Miryel has one talk. She waits before she says what matters. */

export const beats: Beat[] = [
  { id: 'nesu_first', who: 'nesu', when: () => true, *say(c) {
    c.learn('s_monday'); yield '*~n She holds her hands away from herself. They are red up to the wrist.'; yield '~n First you look at your sleeve. ~q Is anything on it wet? ~n Then you can come in.';
    const i = yield ['Is all of this money?', 'It is lovely paper.']; yield i === 0 ? '~n First the red, then the blue, then the brown, then the small line. Then...' : '~n First you hold it by the edge. Then you hold it up to the light. Then...';
    yield '*~n There is a knock at the door, twice. She puts down the sheet, and goes out at the back.'; yield '*~n A boy comes in with a sack of rags, looks round for somebody, and goes. After a while she comes back, and picks up the same sheet.'; yield '~n And it hangs in a loft for a night. There are seven lofts. This one is called Monday.'; } },
  { id: 'pool', who: 'you', at: [745, -2127], label: 'Pull out a brick', when: () => true, *say(c) { yield '*~n A square pool, behind the mill, full of bricks to the brim. Somebody has put a bench in front, facing away from it.'; yield '*~n You pull one out. It is black on one side, and there is a little flour in the crack.'; c.clue('pool'); } },
  { id: 'nesu_corks', who: 'nesu', when: c => said(c, 'kip_corks') && said(c, 'nesu_block') && !c.f.st_table, *say() { yield '~q She has shown you the belt? ~n First the left strap. Then the right. Then you pull, to see if it holds.'; const i = yield ['Did you wear it?', 'She sleeps in it.']; if (i === 0) { yield '~n Then you undo it, and you do it all again.'; yield '*~n She straightens a stack of paper that was straight.'; } else yield '~q Does she bang, when a gate is shut? ~n I told them, first teach her that. Then the water.'; } },

  // ── Miryel
  { id: 'miryel_first', who: 'miryel', when: () => true, *say(c) {
    c.hear('eleventh', 'a'); c.learn('s_oldbed'); yield '*~n She looks at you for as long as it takes.'; yield '~n ...Yes. ~t ...Or no.'; const i = yield ['Is this land, or water?', '(Stand still.)'];
    if (i === 0) yield '~n I plant it. ~t ...Then I untie it.'; else yield '*~n You stand still. The garden goes down by the width of a finger, and stays there.';
    yield '~n That one is the Old Bed. ~t ...It does not move. ~n All the others do.'; yield '~n If they write land, I pay the guild. ~t If they write water, I pay the locks. ~n They have been at it for sixteen years.'; } },
  { id: 'mats', who: 'you', at: [925, -2221], label: 'Look under the mats', when: c => c.is('low11'), *say(c) { yield '*~n With the water gone the gardens lie on the ground. Between them iron rings with numbers stick out of the mud, as in a harbour.'; yield '*~n On each ring is a rope, and on each rope a garden. It is old hauling rope. Here and there it still has a loop in it, as wide as a shoulder.'; c.clue('rings'); } },
  { id: 'lip', who: 'you', at: [901, -2329], label: 'Look at the weir', when: c => done(c) !== 'seal', *say(c) { c.learn('s_lip'); yield '*~n A long edge of stone, worn smooth by water. On a board it says: "The Lip. Please do not sit here."'; yield '*~n All the way up you have heard weirs. You do not hear this one. There are bread crumbs on it.'; } },
  { id: 'bowls', who: 'you', at: [893, -2338], label: 'Look at the bowls', when: c => c.is('one_hand'), *say(c) { yield '*~n Every bowl is one finger less than full. The last one is not full either. But it is wet.'; yield '*~t You could do that with a city.'; c.clue('hands'); } },
];

export const idle: Record<string, Idle> = {
  nesu: c => {
    const d = done(c), p = c.page('ninth'), page = p ? [by(c, 'ninth', '~n The mill stands still for a year. I oiled it, and covered it up, and swept. ~D It was still morning.', '~n Clear water. I mixed the white, and painted over the gutter. It dried, and one could still see it, and then...', '~n They take the bricks out, one by one, and wipe them, and look at them, and take them home.')!] : [];
    if (d === 'publish') return ['~n Somebody asked who the child was, on the stone. First I said, I do not know. Then I washed my hands. ~D Then I went after him, and said, me.', '~n She tells me how many loaves there are, and I print a slip for each. ~D Then there are more people than that.', ...page];
    if (d === 'seal') return [c.f.st_see === 1 ? ['~n You said that you draw what you see.', '*~n She goes on printing.'] : ['~n You said that it depends on who tells you. ~q Who told you?', '*~n She goes on printing.'], '~n I have cleaned the block, and put it in the window, the right way round. ~w The shutters are open.', ...page];
    if (d === 'amend') return ['~n Somebody knocked this morning. First I put down the sheet. ~D Then I said, come in.', '~n I set the date now, and the level, and after that the red, the blue and the brown.', ...page];
    if (c.f.st_table) return ['~n I went up to the bell house, and knocked, with my fist. ~w He came down four flights to tell me that it was open.', '~n Kip wanted to know why I was crying on her belt. ~w First I showed her the left strap. Then the right.', ...page];
    return ['~n First this side. Then that side. Then you blow on it.', '~n I print, I eat, I go up to bed. ~q Was that the door?', ...page];
  },
  miryel: c => {
    const d = done(c), p = c.page('eleventh'), page = p ? [by(c, 'eleventh', '~n I have a seat in the guild now. ~n It does not move. ~t ...I was sick twice.', '~n I am a boat. I was asked to a wedding of boats. ~w Nobody spoke.', '~n In spring I am land. In autumn I am water. ~t ...There is a day in between.')!] : [];
    if (d === 'publish') return ['~n They go up to the stone. ~n Then they come down, and sit here for a bit. ~t ...I move over.', ...page];
    if (d === 'seal') return ['~n It makes a noise again, up there. ~n I have turned my chair round.', ...page];
    if (d === 'amend') return ['~n It is a marsh now, up there. ~t ...She came down to ask me how one plants that.', ...page];
    if (c.f.st_table) return ['~n We have to make room for it. The gardens. ~n All to the same side. ~t ...We have practised.', ...page];
    return ['~n ...Morning.', '~n Lift your feet. ~n Now put them down flat.', ...page];
  },
};
