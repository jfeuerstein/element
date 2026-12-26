// Everything the four who come along say about what they can do, and the places where each of them stands by you for a while. Tone: story.ts.
import type { Look } from './near.types';
/** What each of them is for, in one breath: on the choice of who walks with you, and when they are asked for the first time. */
export const FOR: Record<string, { short: string; ask: string }> = {
  dao: { short: 'up any hill, over any gap', ask: 'She builds a road of stone to where you look' },
  tavik: { short: 'over the sea, and under it', ask: 'He opens the sea, and you walk on its bed' },
  hanzei: { short: 'into the air, and stay there', ask: 'He lights a fire anywhere. Sit at it, or glide over it with your hands off the keys, and rise' },
  wick: { short: 'to what you can see, and to what you cannot', ask: 'His kite goes up and finds what there is to find' },
};
/** The same in two or three words, beside the key on the screen. */
export const HELP: Record<string, { ally: string; rise: string; sprint: string }> = { dao: { ally: 'Road of stone', rise: 'Pillar', sprint: 'Run up hills' }, tavik: { ally: 'Open the sea', rise: 'Thrown by ice', sprint: 'Freeze water, slide downhill' }, hanzei: { ally: 'Light a fire', rise: 'Two bursts up', sprint: 'Quick start, fast glide' }, wick: { ally: 'Send up the kite', rise: 'Long hook', sprint: 'Run for longer' } };
/** What changes once somebody has been stood by three times. */
export const GROWN: Record<string, [string, string]> = { dao: ['Longer roads', 'Dao Mei\'s road goes half as far again, and she keeps three of them standing.'], tavik: ['The sea waits', 'Tavik holds the sea open for as long as you walk in it.'], hanzei: ['A third burst', 'With Hanzei you go up three times in the air.'], wick: ['Better glass', 'Wick\'s kite sees twice as far.'] };
/** What Wick calls down about a thing he has seen. */
export const CALLS = { ink: 'Something shiny', odd: 'Something odd', pin: 'Brass!', beast: 'An animal you have not drawn', near: 'A place for us' } as const;
/** When it does not go, and a few other single lines, each with a turn of its own for the second time. */
export const SAYS: Record<string, Record<string, string[]>> = {
  dao: { stop: ['"Up there. Can we stop there for a moment?"'], in: ['"In here? I would like to keep the ceiling."'], air: ['"I need ground. Actual ground."', '"Come down first. Stone does not start in the air."'], near: ['"That is two steps. Take them."', '"Look further. I do not get out of bed for that."'], sea: ['"That is sea. Stone has nothing to stand on out there. Ask Tavik."'] },
  tavik: { stop: ['"There is something on the bottom out there. I can feel the water go round it."'], in: ['"There is no sea in here. I would have noticed."'], tale: ['"Not now. Somebody out there is counting on that water."'], fresh: ['"That is a river. Rivers do not listen. The sea listens."'], dry: ['"Point me at the sea."', '"I need a sea for that. A large one, if there is a choice."'], soon: ['"It wants to come back. Up, or hold your breath."', '"I cannot hold it much longer."'] },
  hanzei: { stop: ['"See that, up there? Nobody has sat there in years. I would like to."'], in: ['"Not under a roof. I have seen how that ends."'], air: ['"When we are standing."'], wet: ['"In the water? No."'], room: ['"There is no level spot. Two steps to the side."'] },
  wick: { stop: ['"We are close to something! I can feel it! Can I send the kite up?"'], in: ['"It is a KITE. It needs a sky."'], air: ['"I can\'t run with it while you hang there!"'], many: ['"There is LOADS! I put crosses on your map!"', '"More! I am running out of crosses!"'], some: ['"I see something! I put it on your map!"', '"Over there! And I put it on your map!"'], none: ['"Nothing. Nothing at all. It is really pretty, though."', '"You have found everything here. That is a bit sad."'] },
};
/** The places where one of them wants to stop. `who` has to be with you. `need` is what one reads there without them. */
export const NEAR: Look[] = [
  // Dao Mei: up any hill, over any gap
  { id: 'edge', who: 'dao', at: [11.4, -313.6], label: 'Look at the stone', need: '~n A small stone, right at the drop, with four letters on it. ~t Dao Mei would want to see this one.', *say(c) {
    yield '*~n The stone stands where the ground stops. Four letters are cut into it, deep, by somebody who meant it.';
    if (c.f.dao_letters) { yield '@dao ~t Wait. Do not say it. ~s E. D. G. E.'; yield '@dao ~q ...Edge?'; yield '*~c You both look down. It is a very long way.'; yield '@dao ~r They needed a stone for that?'; yield '*~p She puts her thumb into each of the letters, one after the other. Then she does it again.'; return; }
    if (!c.f.dao_read) { yield '@dao ~s What does it say?'; const i = yield ['Can you not see it from there?', 'It says "Edge".']; if (i === 0) yield '@dao ~S I can see it very well. I cannot read. ~d I would rather you heard that from me than from a stone.'; c.f.dao_read = 1; if (i === 0) yield '*~w You tell her. It says "Edge".'; }
    else { yield '@dao ~s Go on, then.'; yield '*~w You read it to her. It says "Edge".'; }
    yield '@dao ~q Edge. ~r They needed a stone for that?'; yield '*~p She runs a finger along all four letters. She takes her time.'; yield '@dao ~w Four. I will know that one again.';
  } },
  { id: 'packed', who: 'dao', at: [74.5, -251.6], label: 'Look at the pile', need: '~n Wedges of cut stone, laid in a row, each with a number. ~t Somebody who builds would know what they are.', *say(c) {
    yield '*~n Seven wedges of stone lie side by side in the grass. The moss has gone over them, and round them.'; yield '@dao ~O Those are the keystones.'; yield '@dao ~t Look. There is a number on each. Even I can see that those are numbers.';
    const i = yield ['So he took them out one by one.', 'Why would he number them?']; if (i === 0) yield '@dao ~s With three hundred soldiers coming up the road. ~W And he put them down GENTLY.'; else yield '@dao ~s You number a stone for one reason.';
    yield '@dao ~d That is not how you break a bridge. ~D That is how you pack one.'; yield '*~c She pulls the moss off number four, and sets it straight.';
  } },
  { id: 'nowhere', who: 'dao', at: [-404, 72], label: 'Look at the steps', need: '~n Nine good steps, going up to nothing. ~t Dao Mei would have something to say about this.', *say() {
    yield '*~n The terraces stop a long way down. Somebody went on, all the way up here, and then built nine more steps.'; yield '@dao ~t Good stone. ~p Good fall on it, too, the water runs off to the side. ~q And what is at the top?'; yield '*~n There is nothing at the top.';
    const i = yield ['Maybe they never finished.', 'Maybe that is the top.']; yield i === 0 ? '@dao ~s No. The last one has a lip. You only cut the lip when you are done.' : '@dao ~t Huh.'; yield '@dao ~d Everything I have ever built goes to somebody\'s door. ~D Or somebody\'s mine. Or somebody\'s fort.'; yield '*~c She sits down on the ninth step. After a while she moves over, so that there is room.'; yield '@dao ~w I would have liked to meet this one.';
  } },
  // Tavik: over the sea, and under it
  { id: 'names', who: 'tavik', at: [11, 401], label: 'Look at the wall', need: '~n Under the water, at the foot of the chapel, something is written on the stone. ~t Tavik would know how to get you down there.', *say() {
    yield '*~n At the foot of the drowned chapel lie flat stones with names on them. They are the names of boats.'; yield '@tavik ~d "Patience." "Second Patience." ~D "Early Home."'; yield '*~n The upper ones have been worn smooth. The lowest are as sharp as if somebody had cut them last week.';
    yield '@tavik ~t Wait. These were under water when they were cut. They have always been under water.'; const i = yield ['Somebody held their breath.', 'Somebody held the sea.']; yield i === 0 ? '@tavik ~r For forty names? ~W No. Somebody stood here with a chisel in one hand, and the sea in the other.' : '@tavik ~W With one hand. ~D The other hand had the chisel.';
    yield '@tavik ~d I thought I was the only one on this coast. ~w I never thought to look down.';
  } },
  { id: 'calf', who: 'tavik', at: [-553, 446], label: 'Look at the small bones', need: '~n There is something pale out there on the bottom, near the Long Lady. ~t One would have to walk on the sea bed.', *say(c) {
    yield '*~n Out here the bottom is quite flat. In the middle of it lies a row of ribs. They come up to your knee.'; yield '@tavik ~D There were two of them.';
    yield '*~d From here one can see the Long Lady on the beach. She is lying with her head this way.'; yield '@tavik ~d Everybody says that she got lost. ~D She was not lost. She was as close as she could get.'; const i = yield ['We should tell Jin.', '(Say nothing.)']; yield i === 0 ? (Number(c.f.taken ?? 0) < 0 ? '@tavik ~d Yes. ~D Not today.' : '@tavik ~w He says good morning to her. ~d Then he should say it twice.') : '*~D The water stands all round you, and makes no sound at all.';
    yield '*~d Before you go, he says good morning to the small one.';
  } },
  { id: 'anchor', who: 'tavik', at: [122, 541], label: 'Look at the anchor', need: '~n Down there on the bottom lies an anchor. It looks quite new. ~t Tavik drives the boat. He might know.', *say() {
    yield '*~n An anchor, half in the sand. It has hardly any rust on it. There is a bit of rope on the ring, cut through with a knife.'; yield '@tavik ~y Ah.'; const i = yield ['You know this anchor.', 'Is that OUR anchor?']; yield i === 0 ? '@tavik ~r We have met.' : '@tavik ~y It was. ~s Not so loud.';
    yield '@tavik ~r It was foggy, and I was singing, and I sang verse six. ~y One should not sing verse six before verse five.'; yield '@tavik ~s I told Ruyen that it was stolen.'; const k = yield ['Stolen. An anchor.', 'We could take it back.']; yield k === 0 ? '@tavik ~r He has been looking at the gulls ever since.' : '@tavik ~t It weighs as much as a cow. ~r And then I would have to say where it was.'; yield '*~c You both look at it for a while. It is a good anchor.';
  } },
  // Hanzei: into the air, and stay there
  { id: 'line', who: 'hanzei', at: [300.4, -300.6], r: 4, label: 'Look round', need: '~n From up here one sees both sides of the arch at once. ~t Hanzei ought to see that. He only ever drew one of them.', *say() {
    yield '*~n The top of the Needle\'s Eye is about as wide as a table. You can see both valleys at once.'; yield '@hanzei ~t On my page there was a line here. As thick as a finger. ~q Do you see it?'; const i = yield ['No.', 'Where was it?']; yield i === 0 ? '@hanzei ~w No. ~d Neither do I.' : '@hanzei ~t It came down from over there, and went... ~r between those two bushes.';
    yield '@hanzei ~D There were guards on it. ~d Two winters. They must have stood by the bush.'; yield '*~n A goat walks over it, from the one side to the other. It does not notice.'; yield '@hanzei ~s Another minute, please. ~w I would like to go on not seeing it.';
  } },
  { id: 'bird', who: 'hanzei', at: [94, -277], label: 'Look at the fireplace', need: '~n An old fireplace, high above the river. Somebody has scratched a little bird into the stone. ~t It means nothing to you. It might to Hanzei.', *say() {
    yield '*~n A ring of stones, black on the inside. A row of holes in the ground, where measuring poles stood. On the flat stone beside it somebody has scratched a small bird.'; yield '@hanzei ~! That bird.'; yield '@hanzei ~D I sat in a room without a window. Every week a sheet of numbers came down from the river. So many paces, so many degrees. ~d I turned them into a mountain.';
    yield '@hanzei ~d In the corner there was always a bird. ~D I thought that it was a kind of stamp.'; const i = yield ['It was somebody.', 'Did the sheets stop?']; yield i === 0 ? '@hanzei ~D It was somebody who sat here, and was cold, and drew a bird.' : '@hanzei ~D In the second winter. ~d I wrote to complain that they were late.'; yield '*~d He lays two sticks into the ring, and lights them. You stay until they have burnt down.';
  } },
  { id: 'hull', who: 'hanzei', at: [-436.4, 407.6], r: 3.5, label: 'Look round', need: '~n The highest part of the wreck. You can see the whole beach, and how far in she ran. ~t Hanzei drew maps for this ship.', *say(c) {
    yield '*~n From up here you can see the furrow she cut into the beach, even now. She must have been going at full speed.'; yield '@hanzei ~s Hull Two Hundred and Twelve. ~D She had my chart on board. It said that there was deep water here.'; yield '*~n You look down. There is a man down there, frying something.';
    yield '@hanzei ~t I had the depth from an old sheet. Ninety years old. ~r Whoever gave them that number must have been a beautiful liar.'; const i = yield ['So this was your mistake.', 'Are you sorry?']; yield i === 0 ? '@hanzei ~s Yes. ~d Four hundred pages, and one of them wrong.' : '@hanzei ~t For the ship? ~d They were coming to burn the harbour.';
    if (Number(c.f.taken ?? 0) < 0) yield '@hanzei ~D It was the best page I ever drew. ~d I would have liked to leave it at that.'; else { yield '*~w It smells of noodles, all the way up here.'; yield '@hanzei ~w It is the best page I ever drew.'; }
  } },
  // Wick: to what one can see, and to what one cannot
  { id: 'hat', who: 'wick', at: [474.4, 92.2], y: 32.4, r: 4, label: 'Look at the hat', need: '~n Deaf Uncle is wearing a hat. It is a small one. ~t You have a feeling whose it is.', *say() {
    yield '*~n On top of Deaf Uncle\'s head lies a small straw hat. It sits perfectly straight.'; yield "@wick ~O That's my HAT! ~t Not the one that Button ate. The one BEFORE that!"; yield "@wick ~J It blew off on the ship! It's come all the way here! ~p On its own!"; const i = yield ['Take it back, then.', 'It suits him.'];
    yield i === 0 ? "@wick ~! I can't just TAKE it! I'd have to ask him first! ~y And he's deaf." : "@wick ~t It does. ~r It never sat like that on me."; yield '*~r You both look at the hat for a while. So does Deaf Uncle, as far as he can.'; yield "@wick ~w He's been sat out here for a thousand years with nothing on his head. ~p He can have it.";
  } },
  { id: 'spare', who: 'wick', at: [389, -302], label: 'Look at the kite', need: '~n A kite, high up on the rocks, tied down with great care. ~t Wick has to see this.', *say() {
    yield '*~n A kite lies up here, blue and very old. Its line is wound round a stone, so that it cannot blow away.'; yield "@wick ~! Somebody ELSE makes kites!"; yield "@wick ~t They've done the knots wrong. ~s Look, they go under and then... ~W Oh. No. ~y MINE are wrong."; yield '*~n A strip of paper is stuck between the spars. "For whoever comes up next. The line is a bit short."';
    const i = yield ['That is you. Take it.', 'What are you doing?']; yield i === 0 ? "@wick ~q And whoever comes after me? ~s There'd be nothing here." : "@wick ~s Sorting out the line."; yield '*~c He takes the spare line out of his own pocket, all of it, and ties it to the end. He does the knot their way.'; yield "@wick ~p There. ~w Now it isn't short.";
  } },
  { id: 'nest', who: 'wick', at: [-404, -21], label: 'Look into the nest', need: '~n A bird has built its nest up here. There is a lot of red cloth in it, tied into bows. ~t You know somebody who ties bows like that.', *say() {
    yield '*~n A nest, as wide as a cartwheel. Between the twigs there are little red and green bows, one beside the other.'; yield "@wick ~O Those are my TAILS! ~! I've lost SEVEN of those! I thought that was the WIND!"; yield '*~n You count them together. There are seven.'; const i = yield ['Do you want them back?', 'She has put them in nicely.'];
    yield i === 0 ? "@wick ~! There are EGGS in it! ~s You can't take the bed out from under an EGG!" : "@wick ~t She has. ~W She's put the ugly one at the back. ~r That's what I'd have done."; yield "@wick ~d My mum says nobody needs a kite. ~w I'm going to tell her about this. ~p SEVEN.";
  } },
];
