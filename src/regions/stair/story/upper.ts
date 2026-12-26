import { said as heard, type Beat, type SC, type Say } from './base';
import { ago } from './sheet';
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
/** Arriving there: shoes, a towel, and the tub that is always free. In a save: `st_felt` the day on which one got the shoes; `st_eyes` the last day on which eighty people opened one eye; `st_hask` what became of him, 1 he comes down with you, 2 the one who counts knows it, 3 you have seen nobody, since `st_d_hask`; `st_dry` he has said it. */
export const SOFT = {
  felt: ['*~n Somebody gives you shoes of felt. Everybody here wears them. So does the cat.', '*~n And a towel. On it is embroidered, small: "The one with the coin."'],
  tub: { use: 'Lie down', line: '*~n The water is as warm as you are. After a while you cannot tell where you end.' }, eyes: '*~n Eighty people open one eye.', /** over his lines, and never another name: the one on his towel is "Nobody" */ role: 'Nurse', talk: 'Talk to the nurse',
  /** when one has seen nobody: by turns */ nobody: ['~h Your thumb. ~n Under it.', '*~n He nods to you as one nods to nobody.'],
} as const;
/** The roof is up, and his hands are free for the first time. */
export function* haskWho(_c: SC): Say {
  yield '~h ~q Who taught you that?'; let i = yield ['In the Gullet.', 'A man who counts.'];
  if (i === 0) yield '~h ~d They still go in fours. ~n Good.'; else { yield '~h ~q How far does he get?'; yield '*~n To the end, you say. Every time. He nods, for a while.'; }
  yield '*~n On his left shoulder the shirt is worn thin, in a stripe as wide as a hand. There is no strap on it.'; yield '~h Seventeen. ~n Is somebody in it?'; i = yield ['I was.', 'They say that you went home.'];
  if (i === 0) { yield '*~n He looks at your shoulder.'; yield '~h It pulls to the left. ~w You have to put your thumb under it.'; } else yield "~h To my mother. ~n She lives on the Third. ~D She thinks that I'm on the rope.";
}
/** Later in that hour, over the towels. What one says at the end stays said. */
export function* haskDry(c: SC): Say {
  yield "~h It wasn't the rule yet, that you let go. ~n The rule was, you hold on."; yield '~h It came out of the rock. ~t I was wet from below. ~D From above I was dry.'; c.f.st_dry = 1; yield '~h I let go. ~d And then I heard them. They were all still holding on.';
  yield '*~n He lays one towel on another, edge on edge.'; yield "~h I thought, if somebody asks me, I'll say it. ~n It's become quite short.";
  const i = yield ['Come down with me.', 'May I tell them that you are alive?', 'I have seen nobody.']; c.f.st_hask = (i as number) + 1; c.f.st_d_hask = c.day;
  if (i === 0) { yield "~h ~O Now? ~n At four I've got the roof."; yield '*~n He does the roof at four. Then he stands at the door, in felt shoes, and has nothing in his hands.'; }
  else if (i === 1) yield "~h Tell the one who counts. ~n He won't say anything. ~w He'll have to begin again.";
  else { yield "~h That's what it says on mine."; yield '*~n He turns his towel round. "Nobody." There is a loop on it, to hang it up by.'; }
}
const him = (c: SC, way: number, days: number) => c.f.st_hask === way && ago(c, 'hask') >= days;
/** What is different on the days after it, down in the gorge too. And what An Nesu has to do before one gets the block: two wet sheets (play/sheets.ts), then the page of the Ninth (asked.ts), then the wood. `st_hung` how many of the sheets hang, `st_eyed` where something has dripped, along the line below. */
export const beats: Beat[] = [
  { id: 'anka_seventeen', who: 'anka', when: c => him(c, 1, 1), *say() { yield '~n He stood there. I said, seventeen is free. ~s I said, and what do you do if you fall?'; yield '~n He said, I know that one.'; } },
  { id: 'veck_seventeen', who: 'veck', when: c => him(c, 1, 1), *say() { yield "~n Seventeen walks. ~t So that's one less that, no, one more that... ~w Wait. I'll begin again. ~n One."; } },
  { id: 'veck_thirtyseven', who: 'veck', when: c => him(c, 2, 2), *say() { yield '*~n He gets to the end. His fingers stop when he does.'; yield '~n Thirty-seven. ~w It comes out. It never came out.'; } },
  { id: 'baths_two', who: 'you', pass: true, when: c => him(c, 1, 1), *say() { yield '*~n Two nurses hang on the rope. The roof goes up as high as a man, and stays there. Everybody has wet hair.'; } },
  { id: 'baths_veck', who: 'you', pass: true, when: c => him(c, 2, 2), *say() { yield '*~n In the big bath sits Veck, in his coat, up to the chest. Beside him sits the nurse. Neither of them says anything. The coat floats.'; } },
  { id: 'hut_towel', who: 'you', pass: true, when: c => him(c, 3, 2), *say() { yield '*~n On the nail by the door hangs a towel that does not belong to anybody here. It is warm.'; } },
  { id: 'nesu_hang', who: 'nesu', again: 'always', when: c => heard(c, 'nesu_first') && Number(c.f.st_hung ?? 0) < 2, *say(c) { if (!heard(c, 'nesu_hang')) yield '~n First you take it by the corners. Then you walk as if it was soup. ~s Then you lay it over the line from the middle, and you do not pull.'; c.hear('ninth', 'a'); c.act('stair:hang'); } },
  { id: 'nesu_block', who: 'nesu', again: 'always', when: c => !!c.page('ninth') && !c.f.st_block, *say(c) { if (!heard(c, 'nesu_block')) yield* block(c); c.act('stair:block'); } },
];
/** Two sheets for the free lines in Monday. */
export const HANG = {
  /** at her door from ten at night to six */ shut: '*~n The shutters are closed. Behind them somebody breathes slowly, and four million notes hang still.', drop: ['*~n One drop. Below it hangs somebody\'s week, and now it has an eye.', '~n That one I keep. ~w I have a drawer full of eyes.'], hung: '*~n It hangs. You notice that you have not breathed.',
  both: ['~n First it gets stiff. Then it gets a number. ~w Then people are nice to it.', '*~n She opens a drawer for the pegs. In it lies a wide strap, worn through on the left side. It is not the only one. She shuts the drawer.'],
} as const;
/** He comes in to sign, and it is his own hand on the paper. He sees both, and nobody says so. */
export const SIGNS = ['*~n He takes off his hat to you. Then he sees what you are holding.', '*~n It strikes a quarter. He has not moved.', '~n I only came to sign for the notes, if I may, it does not take long.', '*~n He signs. It is the same hand.', '~n The stair gets slippery towards evening, so do hold on to the rail.', '*~n He goes, and shuts the door so that it makes no noise.'] as const;
/** The end of the chapter: at six on the upper wall of the Ninth. */
export const SIX = {
  title: 'It was not rain', before: '*~n From up here one can see all the way down. It strikes six, and everybody stands still, for one breath.', lamp: '*~n In the Sixth a lamp is lit in the office. Then it goes out again.', bag: '*~n The sheet in your bag weighs nothing. You feel for it, all the same.', sit: 'Sit here until it strikes six', look: 'Look down the river',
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
  yield '~n Take the paper. The wood stays here.'; yield '*~n There is a knock at the door, twice.'; yield "~h It's him. ~n He's only come to sign."; yield '*~n She goes out at the back, and leaves you standing there with the wood.';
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
