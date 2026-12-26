// The houses of the delta that one can go into: who lives there, what is said and what there is to read. Dry and short, like story.ts. What the things do is in src/game/houses.ts.
import type { Look } from '../models/people';
import { BARKS, BELLS_, GOOSE, OVEN, ROOT, SHIP } from './houses2';
import { BARKS3, LETTERS, NESTS, SHADOWS, STRINGS } from './houses3';
import type { C, Talk } from './story';
import type { Who } from './cast';

/** Somebody from the street who is in here at times. */
export interface Guest { id: string; /** only as long as this is so, by what has been done */ when?: (f: Record<string, number | string>) => boolean; /** where, in the room */ spot: string; /** when; without it at any hour */ hours?: [number, number][]; /** was at the door, and comes in behind one */ comes?: boolean; /** walks in through the door, if one has just seen them outside */ walks?: boolean; /** is not in the street meanwhile: only for those one can but listen to */ mask?: boolean; pose?: Who['pose'] | 'low' | 'work'; /** for those who have no name outside: over the head, and over the words */ label?: string; name?: string; pitch?: number; talk: Talk }
export interface Home { guests?: Guest[];  /** over the door, when one stands before it */ label: string; host?: { id: string; name: string; role: string; /** the voice: 1 is in the middle */ pitch: number; look: Look; pose?: 'idle' | 'talk' | 'lean' | 'sweep' | 'sit'; /** at home from then to then; without it always */ hours?: [number, number] }; talk?: Talk; /** the door stays shut while the host is not at home, and whoever knocks reads this; without it one can go in at any hour */ shut?: string }
/** What the player has done in a house, in `Save.flags`: bowl 1 carrying it, 2 brought, 3 thanked; `h_bowls_*` are what has been said. */
const n = (c: C, k: string) => Number(c.f[k] ?? 0);
const late = (h: number) => h > 20.5 || h < 5.5;

/** Saltlantern Harbour, one street back from the quay: whoever works at the water eats here. */
const BOWLS: Home = {
  label: 'Go in',
  host: { id: 'home.tamsu', name: 'Tamsu', role: 'Keeps the pot and the forty bowls.', pitch: 0.92, look: { skin: 0xb87a50, hair: 0x9a9086, fem: 1, age: 'elder', hairStyle: 'bun', coat: 0x7a4636, trim: 0xe0cc92, sleeve: 'short', length: 'long', eye: 0x3a2a22, stout: 1.12, seed: 311 }, pose: 'idle' },
  *talk(c) {
    const h = n(c, 'hour'), b = n(c, 'home_bowl');
    if (!c.f.h_bowls) {
      c.f.h_bowls = 1; yield late(h) ? '~y You are late. ~w That is all right. The pot is later.' : '~w Come in, come in. ~n The door is not shut. It falls to by itself.';
      yield '~n You looked as if you wanted to knock. ~w Nobody knocks here. For years every door on this coast was barred. We have had enough of bars.';
      const i = yield ['Why so many bowls?', 'What is in the pot?', 'I only wanted to look.'];
      if (i === 0) yield '~n Forty. One for everybody who works at the water. ~y If you have a bowl somewhere, you come home to it.'; if (i === 1) yield '~n Whatever they brought. ~r On Tuesdays that is a great deal of turnip.'; if (i === 2) yield '~w Then look. ~n Looking is free, and so is the soup.';
      yield '~n The names are under them. Read them, if you like. ~d The top board too.';
      return;
    }
    if (b === 1) { yield '~s It is getting cold, and it is getting cold in YOUR hands. ~n The man with the beard, on the dock, where the boats are mended.'; return; }
    if (b === 2) {
      c.f.home_bowl = 3; yield '~n He sent the bowl back. ~y Clean. ~w He has never in his life sent it back clean.'; yield '~n So. I have written you a slip of paper. ~r I did not know what to put on it. It says THE MAP ONE.';
      yield '*~n At the end of the lowest board stands a bowl that was not there before.'; yield '~w That makes forty-one. ~n Now you have to come back, you see. That is how it works.'; return;
    }
    if (!b) {
      const s = n(c, 'said_bowls') % 2; yield s ? '~h Still nobody has been in for that bowl.' : '~h One is missing tonight. Third board, there, where the gap is. That is Tobben. ~n He mends boats down on the dock, and he does not stop when he should.';
      const i = yield ['I could take him his soup.', 'He will come when he is hungry.']; if (i === 0) { c.f.home_bowl = 1; yield '~p Would you? ~n Here. It is full. ~r So walk. Running is how it gets onto your shoes.'; } else { c.f.said_bowls = s + 1; yield '~y He will not. ~n He will come when it is dark, and say he was not hungry.'; } return;
    }
    const p = c.page('harbour'), k = (c.f.said_bowls = n(c, 'said_bowls') + 1) % 4;
    if (late(h)) { yield '~n They have all gone home. ~w I wash up now. All forty-one.'; yield '~d Yes, the top ones as well. They get dusty like the others.'; return; }
    if (p && !c.f.h_bowls_page) { c.f.h_bowls_page = 1; yield p === 'seal' ? '~w Saltlantern. I read it on the board by the well. ~n My mother painted that on the bottom of every bowl she ever bought, so that nobody would walk off with it.' : p === 'publish' ? '~d Port Vigilance. ~n Well. The bowls do not mind what the town is called.' : '~n So the town has its new name. ~w I have turned one of the bowls over. Underneath it still says the old one. I like that they are both there.'; return; }
    if (k === 0) yield '~y Two people who will not greet each other in the street sit at that table every evening. ~n They pass each other the salt. It has been two years of salt.';
    if (k === 1) yield '~n If you strike the three bowls by the west wall, low, middle, high, that is what the ferrymen sing when they pull. ~r All of it. They are not musical people.';
    if (k === 2) yield '~n The bed is nobody\'s. It is for whoever has missed the last boat. ~w You look like somebody who misses boats.';
    if (k === 3) yield '~h The cat? ~n She is not mine. ~r She thinks the house is hers and that I came with it.';
  },
};
/** On the slips, board by board from below. */
export const SLIPS: [string, string[]][] = [
  ['The lowest board', ['*~n Nine slips. "Pell, who brings her own tea." "Yun. Do not fill it, she never sits down." "The tall one." "The other tall one."', '*~n The last says "Whoever is new". That bowl is the most worn of all.']],
  ['The boards in the middle', ['*~n "Tobben." "Tobben\'s brother, who says he is not." "Rike and Ossa, one bowl, they insist."', '*~n One says only "Tuesday". Somebody has been drawing small fish on the slips. They get better from left to right.']],
  ['The top board', ['*~n Seven bowls, upside down. The slips are older, and the ink has gone brown.', '*~d "Oske. Back before the ice." "Mirre." "Mirre\'s boy." "Old Sund." "Teo, no onions." "Ilka." The last slip has been held so often that nobody can read it now.', '*~n There is no dust on them.']],
];
export const LINES = {
  full: ['*~n You sit down with a bowl. Turnip, smoked fish, something green. It is hot, and there is nothing to do but blow on it.', '*~n Your legs stop complaining.'],
  chest: ['*~n Blankets that smell of cedar. A child\'s boot. A letter, folded small, which is none of your business.', '*~n And a slip of paper on top: "If you are cold, you do not have to ask."'],
  cat: ['*~w She does not open her eyes. After a while something in her starts to hum, like a cart a long way off.', '*~n One ear is short of its tip. She lets you look at it. She does not let you touch it.', '*~w She has moved half a hand towards the fire. That is thanks, or it is about the fire.'],
  bed: '*~n The bed is warm from the wall. Somebody has mended the quilt in seven places, each time with a different thread.',
  button: 'Button looks at the door, then at himself, and waits outside.',
  given: ['*~n Tobben looks at the bowl, then at the way you have come.', '~n All the way from Tamsu\'s? ~p It is still hot.', '~w I was going to stop. ~r I have been going to stop since noon.'],
  spilt: ['*~n Tobben looks at the bowl, then at your shoes.', '~r There is a swallow left in it. ~w It is the right swallow, though. ~n The fish is always at the bottom.', '~n Walk, next time. It is what I tell the apprentices, and they fall in the water.'],
  tells: ['~h You are the map people. ~n Then put this on it. ~y At low water, past the bell and then as far again, and then as far again, something brass stands in the mud. Somebody hammered it in very straight.', '~n I tied a boat to it once. ~r I have never tied up better.'],
  after: ['She sent me soup. By map. I did not know you could do that.', 'I stop at noon now. She threatened to send you again.'],
};

/** Saltlantern, on the way up from the well: he cannot see the sea any more, so he lets it turn a wheel. */
const TIDE: Home = {
  label: 'Go in',
  host: { id: 'home.orrit', name: 'Orrit', role: 'Keeps the hour of the sea.', pitch: 0.82, look: { skin: 0xd2a078, hair: 0xd8d2c6, age: 'elder', hairStyle: 'bald', beard: 'full', coat: 0x3f5f6e, trim: 0xd8b45e, length: 'long', eye: 0xa8b0b4, seed: 321 }, pose: 'idle' },
  *talk(c) {
    const h = n(c, 'hour'), b = n(c, 'home_tide');
    if (!c.f.h_tide) {
      c.f.h_tide = 1; yield '~h Do not say anything yet. ~n Three. Two. One.'; yield '*~n Under the floor something says TOCK. The great wheel moves by the width of a finger.'; yield '~w Good. ~n Now you can say good day.';
      const i = yield ['What is this?', 'Who winds it?', 'Good day.'];
      if (i === 0) yield '~n The sea. She comes up under my house, in a shaft. ~y There is a float in it, a rope and three stones. She rises, the wheel turns. All I do is oil it.'; if (i === 1) yield '~n The moon. ~r In all these years she has never sent a bill.'; if (i === 2) yield '~w You see. ~n That was not hard, and we did not miss anything.';
      yield '~n Under the brass finger, that is now. What is blue there is water. ~p I do not see it these days. But I put my hand on the rim and I know where she is.'; return;
    }
    if (!b) {
      const s = n(c, 'said_tide') % 2; yield s ? '~h Three sails. I counted again. It is still three.' : '~h There are four boats at the quay. I hear four hulls. ~t And I hear three sails. One of them has come home without.'; if (!s) yield '~d They do not tell me. They think that an old man will worry. ~r So now I worry, and I do not know about whom.';
      const i = yield ['I will go and look which one.', 'Perhaps it is only rolled up.']; if (i === 0) { c.f.home_tide = 1; yield '~p Only the colour of the hull. ~n Then I know whose kettle I have to listen for.'; } else { c.f.said_tide = s + 1; yield '~n A rolled sail creaks. ~t That one says nothing at all.'; } return;
    }
    if (b === 1) {
      yield '~q Well? Four hulls. Which one has no sail?'; const i = yield ['The blue-green one.', 'The red one.', 'The yellow one.', 'I have not been there yet.'];
      if (i === 3) { yield '~n They do not run away. ~y That is the nice thing about boats that are tied up.'; return; }
      if (i !== 1) { yield '~n No. That one has hers. I hear the rope slap against it, and it is a rope I have spliced myself. ~w Look again. I have time. I have nothing else in here.'; return; }
      c.f.home_tide = 2; yield '~o The red one. ~d That is Rike. ~n Then she came in under oars. All the way from the outer marks.'; yield '~D And at the well she said it had been a quiet day.'; yield '~n Hesk will have the sail, in the loft by the slip. ~w And tonight I will leave my lamp where Rike can see it. She need not know why.';
      yield '~h I will give you something for it. ~n High up on the Quarrelling Sisters there is something that rings when it hails. Iron says TIN. Wood says TOCK. ~t This says something that nothing else in the town says. ~p I have listened to it for years, and nobody can go up and look.'; return;
    }
    if (!c.f.h_tide_sail && n(c, 'home_sail') >= 2) { c.f.h_tide_sail = 1; yield '~w Four. ~n I heard it this morning. Four hulls, four sails. ~r One of them has a new seam in it. It hums.'; return; }
    const p = c.page('harbour'), k = (c.f.said_tide = n(c, 'said_tide') + 1) % 4;
    if (late(h)) { yield '~n It is not late. It is two hours before she turns. ~w I sleep when she stands still. That is twice a day, and it is enough.'; return; }
    if (p && !c.f.h_tide_page) { c.f.h_tide_page = 1; yield p === 'publish' ? '~d They say the town is called Port Vigilance now. ~n I shall go on listening. That is the same thing, only without the flag.' : p === 'seal' ? '~w Saltlantern. ~n It was never called anything else down in the shaft.' : '~n A new name. ~y The sea has not asked what it is. She never does.'; return; }
    if (k === 0) yield '~n In the war they came and wanted to know when she turns. To the minute. ~D I told them, and forty boats went out on it. ~n Since then I tell everybody. Then at least it is fair.';
    if (k === 1) yield '~n The strokes on the wall? One for every evening on which everybody was in. ~h The gaps I have not drawn. One finds them by oneself.';
    if (k === 2) yield '~n Put your feet under the quilt. ~w There are embers in there. The top half of a person can manage.';
    if (k === 3) yield '~r A gentleman from the capital offered me a clock. With hands. ~n It told the time very well. It did not know anything about the sea, though, so I gave it to the baker.';
  },
};
/** Saltlantern, by the slip. In the daytime she is on the boats; in the evening she is here. */
const SAIL: Home = {
  label: 'Go in',
  host: { id: 'home.hesk', name: 'Hesk', role: 'Mends the sails of the harbour.', pitch: 1.0, look: { skin: 0x8a5a3c, hair: 0x2a1d1c, fem: 1, hairStyle: 'topknot', coat: 0xb8924e, trim: 0x3f5f6e, sleeve: 'short', eye: 0x3a2a22, stout: 1.08, seed: 322 }, pose: 'sit', hours: [16.5, 23.6] },
  *talk(c) {
    const b = n(c, 'home_sail'), rike = n(c, 'home_tide') >= 2;
    if (!c.f.h_sail) {
      c.f.h_sail = 1; yield '~n Mind your head. And your feet. And the needle. ~w Good evening.'; yield '~n It is all one sail. ~y It only looks like a great many.';
      const i = yield ['Who needs a sail as big as that?', 'What are the patches?', 'It is cold in here.'];
      if (i === 0) yield '~n Nobody. That is the good thing about it. ~w Nobody is ever going to come and fetch it.'; if (i === 1) yield '~n When a boat gets a new sail, I keep a piece of the old one. ~h They are all in there. The ones that are out tonight, and the ones that are not out any more.'; if (i === 2) yield '~n Tar, hemp and oil. ~s There is no fire in here, and there never will be. ~n I put stones in the baker\'s oven in the morning. In the tub, there. Sit by them.';
      if (i !== 1) yield '~n Each piece is from another boat. When one gets a new sail, I keep a corner of the old one. ~h Read it, if you like. I can.'; return;
    }
    if (b === 1) { yield '~n Here. Take the edge. ~s Do not pull. Everybody pulls.'; return; }
    if (b === 2) {
      c.f.home_sail = 3; yield '~w You did not pull. ~r I have been waiting eleven years for somebody who does not pull.'; yield '~p There is a bit of room left at the lower edge. What colour are you?';
      const i = yield ['Green, like the coat.', 'Yellow, like the scarf.', 'You choose.']; c.f.home_patch = (i as number) + 1; yield i === 2 ? '~y Red, then. ~n Red is what I have too much of.' : '~n I have a piece of that. I have a piece of everything.'; yield '*~n She sews it in while you watch. It takes her eleven stitches. She bites off the thread.'; yield '~w There. ~n Now you can get lost, and we will still have a corner of you.';
      yield '~h When there is no wind I air it up at the Long Candle, over the rail. ~n Right at the top, under the lamp, something black is lying there that shines. ~r I am not climbing out for it. I usually have a needle in my mouth.'; return;
    }
    if (!b) {
      const s = n(c, 'said_sail') % 2; yield s ? '~n It still wants two for this seam.' : rike ? '~n Orrit has sent you? ~r That man hears a torn sail through two walls. ~d Yes, it is Rike\'s. From the top down to the boom. She said that it was a quiet day.' : '~n This one is torn from the top down to the boom. ~d She who brought it said it had been a quiet day.';
      yield '~n It wants two. One sews and one holds. My second is at sea until Thursday.'; const i = yield ['I can hold.', 'I would only prick myself.']; if (i === 0) { c.f.home_sail = 1; yield '~p Then sit down here. It takes an hour. ~n One does not have to talk.'; } else { c.f.said_sail = s + 1; yield '~w Everybody does. ~n The red ones are mine, too.'; } return;
    }
    const k = (c.f.said_sail = n(c, 'said_sail') + 1) % 4;
    if (k === 0) yield '~n Pull the rope by the post. ~y It wants to be a sail now and then.';
    if (k === 1) yield '~n In the war they came for canvas. For tents, they said. ~s I told them that it was one piece and that they would have to take it whole. ~r It did not go through the door.';
    if (k === 2) yield '~n Good stitches are not even. ~w Even ones all tear at once.';
    if (k === 3) yield '~n My daughter wants to be a baker. ~p It is all right. Somebody has to keep my stones warm.';
  },
};
/** The flats, the first house on legs. */
const HATCH: Home = {
  label: 'Go in',
  host: { id: 'home.nebbe', name: 'Nebbe', role: 'Lives over the sea, and through it.', pitch: 1.12, look: { skin: 0xb87a50, hair: 0x7a3a24, fem: 1, hairStyle: 'ponytail', coat: 0x4d7a80, trim: 0xe0cc92, sleeve: 'short', eye: 0x4a5a3a, seed: 323 }, pose: 'idle', hours: [5.2, 21.4] },
  *talk(c) {
    const b = n(c, 'home_hatch'), wet = !!c.f.sea_in;
    if (!c.f.h_hatch) {
      c.f.h_hatch = 1; yield '~g Stop! ~n There. ~w One forgets that other people have a whole floor.'; const i = yield ['Why is there a hole in it?', 'Does nobody fall in?', 'It is beautiful.'];
      if (i === 0) yield '~n Why should I walk to the sea? ~y She comes here twice a day.'; if (i === 1) yield '~n Everybody, once. ~r My youngest, four times. He says that the third did not count.'; if (i === 2) { yield '*~n She looks up at the ceiling, where the light is moving.'; yield '~w Is it? ~n I only ever see whether somebody has to climb up and wipe it.'; }
      yield '~n The door is never shut. Out here somebody may have to come in quickly. ~w So nobody asks who it is.'; return;
    }
    if (!b) {
      const s = n(c, 'said_hatch') % 2; yield s ? '~h Still nothing. I listen for her when the water comes in.' : '~h There was one who used to visit us. A heron-seal. With every flood she put her head through the floor and had a look at how we live.'; if (!s) yield '~d Then my youngest was so glad to see her that he shouted. ~n That was nine days ago.';
      const i = yield ['What would bring her back?', 'Perhaps she has moved.']; if (i === 0) { c.f.home_hatch = 1; yield '~n Nobody looking. ~h Somebody would have to sit there when the water is in, with their back to the hole, and be a little bored. ~r I have four children. In this house somebody is always looking.'; } else { c.f.said_hatch = s + 1; yield '~d Perhaps. ~n I leave the hole open anyway.'; } return;
    }
    if (b === 1) { yield wet ? '~h The water is in. Sit down there on the cushion, with your back to it. ~n And do not turn round before you hear something.' : '~n There is only mud down there now. ~w Wait until the water is in. You can sit here, that is what the cushions are for.'; return; }
    if (b === 2) {
      c.f.home_hatch = 3; yield '~h I saw it. From behind the curtain. ~W I did not breathe! ~n All four of them did not breathe. I shall tell them that they can.'; yield '~w You are very good at sitting. ~n That is meant nicely.';
      yield '~n If you want to stand beside one, out on the mud: walk. ~s Whoever runs has never met one. ~n And stop two steps before you would like to.'; yield '~h And look at where she looks. She always looks up at Ommi\'s Finger, right to the top. ~t On clear nights something is shining there, and it is not a star. It does not twinkle.'; return;
    }
    const k = (c.f.said_hatch = n(c, 'said_hatch') + 1) % 4;
    if (k === 0) yield '~n The fire hangs over the water. If it falls, it falls into the sea. ~r In a wooden house on wooden legs one thinks about that.';
    if (k === 1) yield '~n They built the road round us, on the maps. "Uninhabited." ~y We waved at the man who measured it. He waved back. Then he wrote it down.';
    if (k === 2) yield '~w She comes nearly every flood now. ~n She has brought us a boot. We have no idea what she would like for it.';
    if (k === 3) yield '~n Lie down, if you are tired. The lower bed on the left. ~r It is free since he found out that the upper one is higher.';
  },
};
/** The Tollgate road. Nobody is in, ever; one reads it off the things. */
const BORDER: Home = { label: 'Go in' };
export const HOMES: Record<string, Home> = { bowls: BOWLS, tide: TIDE, sail: SAIL, hatch: HATCH, border: BORDER, root: ROOT, bells: BELLS_, oven: OVEN, ship: SHIP, goose: GOOSE, strings: STRINGS, letters: LETTERS, shadows: SHADOWS, nests: NESTS };

/** What the things in the four rooms say. */
export const ROOM = {
  tide: {
    clock: (low: string, high: string, rising: boolean) => ['*~n A wheel as high as the room. Round its rim somebody has painted the sea, swelling and sinking, and over it a sky with one moon.', `*~n ${rising ? 'Under the brass finger the blue is climbing.' : 'Under the brass finger the blue is getting thinner.'} Low water in ${low}. High water in ${high}.`],
    push: ['*~n You push. It gives way like a door in a dream, half the sea goes by, and then it comes slowly back to where it was right.', '*~n It does not mind. It simply is not later because you would like it to be.'],
    well: (y: number) => [y > 0.35 ? '*~n The water stands an arm below the edge, black and very near. It breathes.' : y < -0.35 ? '*~n Far down something drips. It smells of mud and of a long time.' : '*~n Half way down a cask is dancing on the water. The rope goes up from it, and the rope is never quite still.'],
    strokes: ['*~n Strokes of chalk, in fives. One for every evening on which all the boats were in.', '*~d In one place there is a gap. It is exactly seven strokes wide. After that they go on, closer together.'],
    rolls: ['*~n A year on every roll. The sea as one long line, up and down, up and down.', '*~n On the label of the thinnest one it says: "Looked away. Married."'],
    sit: '*~n Under the quilt it is as warm as in a loaf. On top the draught turns the pages.',
  },
  sail: {
    note: ['*~n On the door, from inside: "NO FIRE. Not even a small one. Not even you."', '*~n Below: "I am on the boats until the evening. The cloth can be looked at. The needle cannot be borrowed."'],
    patches: [['The blue ones', ['*~n Four blue pieces, one beside the other. "Second Try." "Third Try." "Third Try, repaired." "Good Enough."', '*~n Names of boats. The stitches get calmer from left to right.']], ['The one with the drawing', ['*~n A child has drawn a fish on it in tar, before anybody could say anything. The fish is wearing a hat.', '*~n It sailed like that for nine years, and it is said that the others envied it.']], ['The brown one in the middle', ['*~d It is older than the rest, and it has a burnt edge. Nobody has cut the edge off.', '*~n There is no name on it. All the other seams run towards it.']]] as [string, string[]][],
    behind: ['*~n From behind it is the same sail, only the other way round. The light comes through every patch in another colour and lies on your sleeves.', '*~n Here one sees the knots. There are more of them than one thinks.'],
    rope: ['*~n You pull. A long wave runs through the whole cloth, and for one moment the loft leans to starboard.', '*~n It settles. Somewhere a pulley goes on thinking about it.'],
    stones: ['*~n The stones are still warm. One takes one in both hands, and after a while one has hands again.'],
    bed: '*~n The hammock knows how one lies better than one does oneself.',
    hold: ['*~n She sews, you hold. The needle goes in on her side and comes out on yours.', '*~n Nobody says anything for an hour. It is not a long hour.'],
  },
  hatch: {
    down: (y: number) => [y < -0.25 ? '*~n Mud, a crab, and the tracks of somebody with four different sizes of feet.' : y > 0.3 ? '*~n Green water, close under the floor. One could wash one\'s hands in the sea without getting up.' : '*~n The water is below, between the posts, and it carries the light of the fire about with it in small pieces.'],
    line: ['*~n Something pulls. You pull. It is a crab. It looks at who is on the other end, and lets go.', '*~n A small flat fish with both eyes on one side. It looks offended. You put it back.', '*~n Nothing. But the bait is gone, and somebody has tied a neat knot in the line.', '*~n A wooden spoon. On the handle is cut: "Nebbe\'s. Give back."'],
    warm: ['*~n The fire swings a little on its chains, and the shadows of the whole room swing with it.', '*~n Below it, in the water, burns the other one.'],
    beds: ['*~n Four beds, four quilts, four curtains. Behind the topmost somebody is whispering "nobody is here".'], bedsnight: ['*~h Behind the curtains somebody is breathing. Four times, and each time differently.'],
    marks: ['*~n How tall everybody was, in chalk, in four colours. Each year a stroke.', '*~n The lowest is at the height of your knee, and next to it: "with hat".'],
    sit: '*~h You sit with your back to the hole. Look at the door, or at the wall. Just not round.', dry: '*~n There is only mud down there. She will come when the water is in, if she comes.',
    there: ['*~h She is there.', '*~n She looks at you for about as long as one needs to count to three. One of her whiskers is bent.', '*~n Then the floor is only a floor again, with a hole in it, and the water in the hole goes up and down.'],
    fell: ['Everybody, once. Your boots are full of sea.', 'Everybody, once. Your boots are full of mud.'],
    behind: 'Something behind you is breathing. Turn round, slowly.', away: 'Behind you something breathed out. You turned too soon.', bed: '*~n The bed is too short, and it smells of salt and biscuits. Under you the sea turns over.',
  },
  border: {
    plate: ['*~n A plate of brass. "BOUNDARY 14 TO 15. NOT TO BE MOVED, COVERED OR DISPUTED."', '*~n Under it hangs a slip of paper, in two hands. "We live here." "Both of us."'],
    notes: [['The one on the left', ['*~n "Your kettle has boiled over on to my side. I have wiped it up as far as the line."', '*~n Below, in the other hand: "Thank you for as far as the line."']], ['The one on the right', ['*~n "The Crown is gone. The man who painted it is gone. Shall we?"', '*~n Below, very neatly: "Where would I put my things."', '*~d Below that nobody has written anything. The paper has been hanging there for a long time.']], ['The slip by the egg', ['*~n "An egg without salt. I am not asking."', '*~n The salt stands on the left of the line. It is a hand\'s breadth away.']]] as [string, string[]][],
    after: [['The one on the left', ['*~n "Did you put the salt over here?" "No. Did you take it?" "No."', '*~w And under that, in both hands, one line each: "It was a good egg." "I know. I could hear you."']], ['The one on the right', ['*~n "Shall we?" "Where would I put my things."', '*~w Below that, new: "On my shelf. It is a mess anyway. You could tidy it."', '*~n "I have been wanting to do that for eleven years."']]] as [string, string[]][],
    salt: ['*~n You take the salt and put it down again on the other side. It is a hand\'s breadth.', '*~n Nothing happens. Nobody comes out of the wall. The fire goes on burning on both sides.'],
    kettles: ['*~n You take the left one. The tea is as strong as a table, and the cup has been turned so that the handle points to the right.', '*~n You take the right one. It is a kettle full of hot water. Somebody has forgotten the tea, or has given it up.'],
    bed: ['*~n Smoothed down. On the pillow lies a folded nightshirt with a crease in it like the edge of a map.'], bed1: ['*~n You have to look for the pillow. It is at the foot. There are crumbs, and they are all on this side.'],
    bill: ['*~n A bill, not paid yet. "Thirty-one slates. Thirty-one pencils. To be left at the tunnel by the Toothless Gate, before it is light."', '*~n "Do not knock. They are doing fractions."'],
    hearth: ['*~n One fire. The wood is laid from both sides, and it meets in the middle.'],
  },
};
/** What people in the street say later. Who, and from when on: the flag, and how far it has to be; the salt needs its time. */
/** What people have for the street about what was done in a house. Of several for one person the first that is so counts. */
export const TALKED: { who: string; flag: string; from: number; hours?: string; lines: string[] | ((f: Record<string, number | string>) => string[]) }[] = [
  ...BARKS3, ...BARKS,
  { who: 'h4', flag: 'home_bowl', from: 2, lines: LINES.after },
  { who: 'h3', flag: 'home_tide', from: 2, lines: ['Old Orrit knew that Rike had come in under oars before I did. And I count twice.', 'There was a lamp in Orrit\'s window last night. He does not need one. He said it was for somebody.'] },
  { who: 'h2', flag: 'home_sail', from: 3, lines: ['You held the cloth for Hesk? And you did not pull? My husband pulled. He is a good man, but he pulled.', 'Rike has her sail back. She says that it hums.'] },
  { who: 'f2', flag: 'home_hatch', from: 3, lines: ['Nebbe says somebody sat still in her house for half an hour. I said it cannot have been one of hers.', 'The seal is back under the first house. She has started bringing presents.'] },
  { who: 'g1', flag: 'home_salt', from: 1, hours: 'salt_at', lines: ['The two from the house with the line came by this morning. On one mule. I counted twice.', 'Eleven years, those two. And then somebody moves the salt, they say.'] },
];
