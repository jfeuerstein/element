import type { SC, Say } from './base';
/** The third chapter, "It was not raining": words of the Haggle (Seventh). Lines as in the other files of this folder: `*` told, `~x` a face, `@` whoever came along. In the Haggle everybody shortens; told lines never do.
 *  Flags: `st_let` she has let go of the cord, and you have the coin; `st_coin` who has it, 1 the hats to 9 the change, 10 back with her; `st_floor` 1 nailed, 2 spent; `st_d_floor` on which day. */
export interface Seller { /** who speaks, over the line */ name: string; pitch: number; /** what one hears across the water, as long as they have not been paid */ calls: string; /** when the basket has come down with them */ takes: string[]; /** when one steps aboard */ aboard: string[] }
const s = (name: string, pitch: number, calls: string, takes: string[], aboard: string[]): Seller => ({ name, pitch, calls, takes, aboard });
export const HAGGLE = {
  sellers: [
    s('The woman with the hats', 1.12, "You with the cord! One! You've got it on your head!", ['~j She paid! ~n She paid. ~d Now what do I shout?'], ["~n It suits her. I'd never have told her that. ~D It's for the birds now. He sold me one that talks.", '*~n "How much?" says the bird.']),
    s('The man with the birds', 0.95, 'Hats! One! It eats, you know!', ["~w There. ~n That wasn't so hard, was it?", '*~n He says it to the coin.'], ['~q Does it still say that? ~n I taught it "good morning". It thought it over. ~d I owe for a wheel. For the big cage. They like to look at something.']),
    s('The man with the wheels', 0.82, "Birds! One! It's still round!", ["~s One wheel. ~n What does a man want with one wheel? ~d I've lain awake."], ["~n You sell four, you sell two. One, and you start wondering about people. ~D I've got a door I haven't paid for. No. Don't ask."]),
    s('The woman with the doors', 1.05, "Wheels! One! I'm not knocking again!", ["~p I knew it. ~n I said, he's good for it. ~d I said it in spring."], ["~n Go through that one. No, that one's sold. ~w It makes a room, a door. You only need to stand behind it. ~n I had eleven oranges from her."]),
    s('The woman with the oranges', 1.18, 'Doors! One! You ate them!', ['~j For all eleven! ~n She says the last one was bad. She ate it to be sure.'], ["~n Take one. No, take that one, that one's for looking at. ~D You've seen my sign?", '*~n Over the oranges it says "Lemons".']),
    s('The woman with the signs', 0.98, 'Oranges! One! You said, a cheap one!', ["~n It's a good sign. There's nothing wrong with it. ~t It's only not hers."], ["~n Everything here has been true once, somewhere. ~w \"Back in a minute.\" That one's been waiting for forty years. ~n The fish is that way. You can smell what I owe him."]),
    s('The man with the fish', 0.86, 'Signs! One! It was fresh when you bought it!', ["~s One coin, for a fish like that. ~d I'd named it."], ["~n Don't look at them all at once, they get shy. ~D You see that bit of rope? It holds my boat. It's his. He could just take it."]),
    s('The man with the rope ends', 0.92, 'Fish! One! Or I pull!', ["~w I'd never have pulled. ~n Don't tell him."], ["~n Everything's the end of something. That one's off the Long Stair. That one was a swing. ~d She gave me nine for a note. I counted at night. It was one too many."]),
    s('The woman with the change', 1.02, 'Ends! One! I can count, I do it for a living!', ["~p Nine and one's ten. ~w It's been wrong since the New Year. ~n I could hear it."], ["~n Change. I sell change. ~d I haven't got any. ~n You know whose that is? In spring she let me in, and the price was one."]),
  ] as Seller[],
  cord: { name: 'The woman with the cord', role: 'Has the cord', pitch: 1.0 },
  /** It has come down with somebody it is not for. By turns. */
  look: '*~n They take it out, and look at it on both sides. Then they put it back.', wrong: ["~d It's not for me. ~n Nobody owes me anything. I'd have remembered.", "~n Lovely. ~d No. It's lying in the wrong place.", '~q For me? What have I done? ~s Send it back.'],
  /** When the ring is closed, before she has it back. */
  quiet: ['*~n It has gone quiet. Nine boats lie side by side, and on every one of them somebody stands and does not know what to shout.', '*~n It is covered with felt, and lands without a sound. "Thank you," says somebody behind it, very softly.'],
  use: { take: 'Put the coin in the basket', swing: 'Swing the basket over', talk: (name: string) => `Talk to ${name[0].toLowerCase()}${name.slice(1)}` },
  /** Only at the first boat, and only until the key has been used. */
  help: { turn: (left: string, right: string, use: string) => `${left} and ${right}: turn the pole. ${use}: let it down.`, pull: (key: string) => `Hold ${key}: pull. Let go, reach out, and pull again.` },
};

/** Softwater (Eighth): everybody whispers there. The roof goes up when two pull it in time; nobody says so before. */
export const ROOF = {
  use: 'Take hold behind him', before: ['*~n A tall man in felt takes the rope, and leans. He does not look up. He leans, and breathes, and leans.', '*~n You know this. You know when he is going to breathe.'],
  /** only for whoever has stood there for a long time */ help: (key: string) => `Hold ${key} when he leans. Let go when he breathes.`,
  waits: '*~n He waits for you. He has done that before.', up: '*~n Up it goes. Eighty people breathe out.',
} as const;
/** Paperwater (Ninth): the block for the people in the gorge. First she lays it out; then one rubs (play/block.ts), and she says what stands in `RUB` when it has come to that; then `rubbed`. `st_see` what one draws; `st_block` one has the sheet. */
export const RUB = {
  use: 'The block',
  hard: ['~n You pressed. ~n Everybody presses. Turn it over.', '~n First breathe out.'], word: '~n That is what everybody knows. ~h Go on. Lower down.', line: '*~D "It was not rain. We opened the Twelfth. Signed, Im Rae, weighmaster."',
  /** what is cut into the wood: the word, and under it the line that somebody has planed */ cut: { word: 'CLOUDBURST', line: ['It was not rain. We opened the Twelfth.', 'Signed, Im Rae, weighmaster.'] },
  /** once, and only as long as nobody has touched the paper */ help: (mouse: string, keys: string, use: string) => `Hold ${mouse}, or ${use}, and move the pencil with the mouse or ${keys}.`,
} as const;
export function* block(c: SC): Say {
  yield '~q When you draw a place, do you draw what you see? ~n Or what they tell you?'; const i = yield ['What I see.', 'It depends on who tells me.']; c.f.st_see = (i as number) + 1; yield i === 0 ? '~n Then shut the door.' : '~n That will do. ~s Shut the door.';
  yield '*~n From under the rags she takes a block of pear wood. It is heavy, and quite clean.'; yield '~n This is the one for signing. ~s It reads forwards, so that whoever signs can read it. ~n The one for the ink reads backwards.'; yield '~n That was for the people in the gorge. Eleven years ago. ~D There was a small line under it, and somebody has planed it off.';
  yield '~n First you lay the paper on. Then you take the pencil, flat. ~s Then you do not press.';
}
export function* rubbed(c: SC): Say {
  if (c.ally === 'dao') { yield '@dao ~s Read it out.'; yield '*~n You read it out. Nesu looks at the door, to see if it is shut.'; } if (c.ally === 'hanzei') yield '@hanzei ~n He signed it. ~q Who does that?'; if (c.ally === 'tavik') yield '@tavik ~D He writes a good hand. ~n One can see that he did not hurry.'; if (c.ally === 'wick') yield '@wick ~q But it says CLOUDBURST. ~d It says both.';
  const j = yield ['Who planed it off?', 'Does he know that you have it?', ...(c.f.st_dry ? ['Somebody told me that from above he was dry.'] : [])]; yield j === 0 ? '~n Not a printer. A printer first looks which way the grain goes.' : j === 1 ? '~n He says good morning, and signs for the notes, and holds the door for me. ~D He never looks at the drawer.' : "~O Who? ~d No. Don't tell me. ~h I print what I hear.";
  yield '~n Take the paper. The wood stays here.'; yield '*~n There is a knock at the door, twice.'; yield "~h It's him. ~n He's only come to sign."; yield '*~n She goes out at the back, and leaves you standing there with the wood.'; c.f.st_block = 1;
}

/** She who has the end of the cord round her wrist: she names a price, and whoever says nothing gets it cheaper. */
export function* cord(c: SC): Say {
  yield '*~n She has the end of the cord round her wrist, and a hat on that is much better than her coat.'; yield "~n Four. ~p There's no floor, so that's not included.";
  let i = yield ['Four what?', '(Say nothing.)']; yield i === 0 ? "~n Let's not begin with the hard one. ~s Three." : '~n Three.';
  i = yield ['One.', '(Say nothing.)']; yield i === 0 ? "~q One? ~p You've done this before. ~d Nothing, then. ~s Nothing's my last word." : "~n Two. ~d One. ~s Nothing. And I'm ruined.";
  i = yield ['Done.', '(Say nothing.)']; yield i === 0 ? "~q Just like that? ~d You could've let me finish." : '*~n You say nothing. She looks at you for a while, with respect.';
  yield "~n All right. ~w I'll give you one."; yield '*~n She takes a coin out of the band of her hat. It is thin, and warm, and it is the first that you see in this city.'; yield "~n That's not one of them. ~D That's the one. There isn't another in the whole Haggle.";
  const ask: [string, string[]][] = [['Why do they lie so far apart?', ['~n They used to lie side by side. You walked across. ~d Then everybody owed somebody one coin.', "~n You don't tie up to somebody who owes you."]], ['Whom do you owe it to?', ["~n Her, with the hats. ~D If I bring it to her myself, she's won."]]];
  for (;;) { const k = yield [...ask.map(q => q[0]), 'Give it here.']; if (k >= ask.length) break; for (const l of ask.splice(k, 1)[0][1]) yield l; }
  c.f.st_let = 1; yield "~s Put it in the basket and swing it over. ~n And listen. They'll tell you who's next. They tell everybody.";
}
const ALLY: Record<string, string> = { dao: '~t So nobody had anything the whole time. ~n And it still worked.', tavik: '~n At home one would have given it away on the first day. ~D And then one would have frozen, all together.', hanzei: '~n I have signed for four thousand. ~D I never saw one of them.', wick: "~q Can I hold it? ~J It's so SMALL!" };
/** The coin comes home. */
export function* home(c: SC): Say {
  yield '*~n You give her the coin. It is still warm.'; yield "~q That's mine. ~n That's the same one. ~t So he had it, and he had it, and she had it..."; yield "~O And nobody's got it now. ~n And everybody's paid."; yield '~q What do I do with it?';
  const i = yield ['Nail it to the mast.', 'Spend it.']; c.f.st_coin = 10; c.f.st_floor = i === 0 ? 1 : 2; c.f.st_d_floor = c.day;
  if (i === 0) yield "~n Then it isn't worth anything any more. ~w Then nothing can happen to it."; else { yield '~j Good. ~n I\'ve seen a hat.'; const l = ALLY[c.ally ?? '']; if (l) yield `@${c.ally} ${l}`; }
}
/** What one hears once nine people hold the nail. */
export const NAILED = '*~n Nine people hold the nail.', said = (ally: string) => ALLY[ally];

/** Later. `days` since then; by turns `n`. Which of them have something new to say, and what. */
const AFTER: Record<1 | 2, Record<string, string[]>> = {
  1: { cord: ['~n She says good morning to me. Every morning. ~q What does one say the second time?'], hats: ['~d You can hear him chew, over there. ~n I never knew that he chews.'], birds: ['*~n "Good morning," says the bird. Everybody turns round to look at it.'], fish: ["~h I've let mine out a little. At night. ~n Only as far as that.", '*~n Between two of the boats there is a gap as wide as a hand.'] },
  2: { cord: ["~j Hats! One! It's too small! ~w Listen to her. She's been so well since."], hats: ['~p She came for another. ~n Of course I sold it to her. ~j On credit!'], change: ["~n It came by on Tuesday. The coin. ~w I nearly didn't recognise it."], signs: ['~n I\'ve painted a new one. "Sorry we are far apart." ~d It\'s sold.'] },
};
/** The lines of `who` on that day, or nothing: then they say what they always say. */
export function later(who: string, floor: number, days: number): string[] | null { if (floor === 1) { if (who === 'cord' && days < 3) return ["~w I've been across. ~n I live here. I'd never been across."]; return days >= 3 ? AFTER[1][who] ?? null : null; } return floor === 2 && days >= 1 ? AFTER[2][who] ?? null : null; }
