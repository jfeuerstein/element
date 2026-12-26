// The houses of the delta that one can go into: who lives there, what is said and what there is to read. Dry and short, like story.ts. What the things do is in src/game/houses.ts.
import type { Look } from '../models/people';
import type { C, Talk } from './story';

export interface Home { /** over the door, when one stands before it */ label: string; host: { id: string; name: string; role: string; /** the voice: 1 is in the middle */ pitch: number; look: Look; pose?: 'idle' | 'talk' | 'lean' | 'sweep' }; talk: Talk }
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
export const HOMES: Record<string, Home> = { bowls: BOWLS };
