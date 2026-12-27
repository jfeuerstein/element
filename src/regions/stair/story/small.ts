import type { Beat, SC, Say } from './base';
/** The third chapter, "It was not raining": words of Smallfry (Tenth). Lines as in the other files of this folder: `*` told, `~x` a face, `@` whoever came along. The Tenth shortens; told lines never do.
 *  Flags: `st_open10` the gate may be knocked at (the end of the third chapter); `st_ten_in` they have let you in; `st_fish` in which tub the fish are, 0 to 10; `st_ten_fish` all of them are in the eleventh; `st_ten_lid` the lid is off; `st_ten_put` everybody has had his hands in the bowl; `st_ten` what you said, 1 all, 2 one is hay, 3 nothing; `st_d_ten` on which day; `st_d_now` when somebody last walked beside you. */
export const SMALL = {
  keeper: { name: 'The keeper of the tubs', role: 'Wet sleeves', pitch: 0.92 }, lid: { name: 'The child on the lid', pitch: 1.4 },
  use: { listen: 'Listen', wait: 'Sit here until the evening', talk: 'Talk to the keeper of the tubs', lift: 'Hold up the board', lid: 'Look at the lid', hands: 'Hold out both hands', bowl: 'Put your hands into the water', ask: 'Talk to the keeper of the tubs' },
  /** Only at the first board, and only until it has been held. */ help: (key: string) => `Hold ${key}: the board stays up. Let go, and it falls.`,
  tubs: ['*~n Up the steps stand twelve washing tubs, one above the other, each with a small board in it. The lowest is black with fish as long as a fingernail.', "~n That's the city. ~w I built it for sums. Then the fish liked it.", "~n They swim against it, you don't have to teach them that. ~s You lift the board above them, and they come. You shut it behind them. That's all there is to it."],
  /** Called by the children while one works: one at a time, by turns, never two in a row. The tub each of them belongs to, if it does: 2 is the Third. */
  calls: [[-1, '"That one\'s Pim."'], [-1, '"Pim\'s always last."'], [2, '"The Third\'s loud. You have to say it louder."'], [7, '"In the Eighth you have to whisper."'], [-1, '"That\'s where my aunt lives."']] as [number, string][],
  low: ['*~n The tub lies dry at the edge. Forty children breathe in.', "~n Give it one from above. ~w Nobody's died of it yet."],
  sixth: ["~n The Sixth falls into the Fifth, so first you make room. ~s You have to think one tub ahead. ~d It's always the big ones who forget that."],
  run: '*~n "Not so fast," says somebody beside your knee. "They get sick."',
  hands: '*~n You have six of them in your hands, and one is Pim.',
  open: '*~n You put your hands into the water and open them. They stay where they are for a moment. Then they are gone.',
  notes: { gate: 'At the top of Paperwater there is a gate with chalk on it. Closed, it says, and that they are practising.', tubs: 'In Smallfry they keep the city in tubs. The twelfth has a lid.', pim: 'I carried one of them up. His name is Pim.' },
} as const;

/** What the pictures do between the lines. */ export type Cue = (what: 'say' | 'quiet' | 'run' | 'again' | 'open' | 'row' | 'all' | 'you' | 'sneeze' | 'slide' | 'grass' | 'near') => void;
/** At the gate, in the evening. */
export function* gate(_c: SC, on: Cue): Say {
  on('say'); yield '*~n Behind it forty children say something, all together. They stop. A stick taps twice. They say it again.'; on('say'); yield '*~n "Twelve basins, all are full. That is why the water is cool."'; yield '*~n "Louder at \'all\'," says somebody.';
  const i = yield ['(Knock.)', '(Wait until they have finished.)']; if (i === 0) { on('run'); yield '*~n It goes quiet. Then forty pairs of feet run, and stop in a row.'; } else { on('again'); yield '*~n They go through it four more times. The last time it is very good.'; }
  on('open'); yield '*~n The gate opens. They stand there by size. The first comes up to your knee. The last is a man of sixty.';
}
/** He is the one with the wet sleeves. */
export function* keeper(_c: SC, on: Cue): Say {
  yield "~n You're early. ~w We were going to have until tomorrow."; yield "~q You're the one with the map? ~n Don't say anything yet. ~s Children!"; on('all'); yield '*~n "Twelve basins, all are full," they say. "That is why the water is cool."'; yield '*~n It was very good. One of them said "all but one". You did not see who.'; on('you'); yield '~d Once more, please.';
  const i = yield ['It was very good.', 'What is it for?']; if (i === 0) yield '~n It was. ~d Their mothers say they do it in their sleep.'; else yield "~n It's in case somebody asks. ~q Are you going to ask?";
  yield "~n But it's Thursday, and on Thursdays the fish go up. ~w Have you got two hands?";
}
/** On the lid sits a child. */
export function* lid(_c: SC, on: Cue): Say {
  yield '*~n They are all in the eleventh. On the twelfth lies a lid, and on the lid sits a child, on both hands.'; on('near'); yield '*~n "That one isn\'t for opening," says the child.';
  const i = yield ['What is in it?', '(Wait.)']; on('sneeze'); if (i === 0) yield '*~n "Sums," says the child. Then they have to sneeze.'; else yield '*~n The child looks at you. You look at the child. Then they have to sneeze.'; on('slide'); yield '*~n The lid slides off.';
}
const HOUSE: Record<string, string[]> = { dao: ['@dao ~n The house has a door. ~D It is open.'], tavik: ['@tavik ~h It smells of home. ~n Of the roof, in August.'], hanzei: ['@hanzei ~n So they know it. All forty.'], wick: ['@wick ~q Who lives there?', '*~n Nobody wants to have heard that.'] };
/** What is under it. */
export function* grass(c: SC, on: Cue): Say {
  yield '*~n There is grass in it. Somebody has cut it with scissors. In the middle is a hole as wide as a thumb, and next to it stands a house made of cork.'; yield* HOUSE[c.ally] ?? []; on('row');
  yield "~D I want them to know it. ~n I only don't want them to be the ones who say it."; yield "~n For the last bit there's no water. ~w So we carry them. Everybody takes one handful.";
}
/** At the bowl. */
export function* ask(c: SC, on: Cue): Say {
  yield '~q And if somebody asks you, now? ~n How many are full?'; const i = yield ['Twelve. All are full.', 'Eleven, and one is hay.', '(Say nothing.)']; c.f.st_ten = i + 1; c.f.st_d_ten = c.day; on('all');
  if (i === 0) yield '*~n The children breathe out. "That\'s how it goes," says the one by your knee.';
  else if (i === 1) { yield '*~n It is very quiet. Then the smallest one begins to laugh, and cannot stop.'; on('you'); yield "~d Well. ~n Now they've heard it."; }
  else yield '*~n They wait. Somebody pulls at your sleeve. "You\'ve forgotten it," they whisper. "It goes: Twelve basins."';
  on('you'); yield "~n It's open up there. ~w Mind the gardens. They don't look where they're going.";
}

const after = (c: SC, way: number, days: number) => +(c.f.st_ten ?? 0) === way && c.day >= +(c.f.st_d_ten ?? 0) + days && !c.page('twelfth');
/** What comes of it: overheard in passing, on the street before the gate and in the yard. */
export const beats: Beat[] = [
  { id: 'ten_all', who: 'you', pass: true, when: c => after(c, 1, 2), *say() { yield '*~n Forty children are playing in the street. One shouts, "How many are full?" All the others shout, "All!", and run.'; } },
  { id: 'ten_aunts', who: 'you', pass: true, when: c => after(c, 2, 2), *say() { yield '*~n There are eleven at school today. "The others have aunts to visit," says the one with the wet sleeves. "All at once."'; } },
  { id: 'ten_hay', who: 'you', pass: true, when: c => after(c, 2, 6), *say() { yield '*~n Twenty-six are back. On the board there is a sum: 11 + hay.'; } },
  { id: 'ten_now', who: 'you', pass: true, again: 'always', when: c => after(c, 3, 1) && +(c.f.st_d_now ?? 0) !== c.day, *say(c) { c.f.st_d_now = c.day; yield '*~n Somebody who comes up to your knee walks beside you for a while. "Twelve basins," they say. "Now you."'; } },
];
