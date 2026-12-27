import { once, said, type Beat, type SC, type Say } from './base';
/** The Twelfth as it is played: over the Lip, the rick that was brought in too green, a hand of water, the bell, and one stalk of hay that goes down the hole at night. What happens is in play/hay.ts, the rule of the water in game/ladle.ts. */
export const HAY = {
  /** When the last weir has stopped, and nothing has been heard for three seconds. */ lip: ['*~n Something is missing. You have to stand still to hear what it is.', '*~n Water.'],
  /** She says it on the way, and does not turn round for it. */ way: ['~n It went in too green, and now it is cooking. ~r I should have waited. I know.'],
  /** At the trough. */ here: ['~n There is the trough. This is the ladle. ~D You lift it a hand.'], not: ['~n Not the ladle. ~r The water.'],
  /** the first time it has gone all the way; the second; the third time she helps */ all: ['*~n It comes apart in the air, and rains on your shoes.', '~n That was all the way. ~r Everybody does that the first time.'], less: ['~n A hand. ~D It is less than one thinks.'], under: ['*~n She holds her own hand flat under it. It does not touch, and it stays.'],
  /** What the first place in the rick does. */ hiss: ['*~n It hisses, and smells of tea.'],
  /** Whoever has come along says one thing: on the way, or at the water. */ ally: { dao: '@dao ~n You said "a hand" as if it was a name.', tavik: '@tavik ~n At home we say, wet hay burns twice.', wick: '@wick ~J Again! ~n ...No? No.' } as Record<string, string>,
  bell: '*~n She counts the strokes. She does it the way one tries a door in the evening.', out: '~n Out, before it had finished. ~D It is good, when it is like that.',
  /** At the hole, by night. */ stalk: '*~n There is hay on your sleeve. One stalk falls in. You do not hear it arrive.', heard: '*~D You stand still. A very long way down somebody is counting. "Fifty-three," he says. "Fifty-four."', three: '"Fifty-three," he says.', four: '"Fifty-four."', title: 'A very good meadow',
  use: { noon: 'Sit here until noon', night: 'Sit here until it is night', trough: 'Fill the ladle', rick: 'Tip it in', sink: 'Stand at the edge of the Sink', rest: 'Take the ladle' },
  /** How one does it, once. */ help: (key: string) => `Hold <b>${key}</b> and the water rises. Let go, and it stands.`,
  notes: { smoke: 'The youngest rick went in too green, and is cooking. It takes water from the trough, a hand at a time.', done: 'She lifted it all the way. It ran until it was light. I know now where it ran to.' },
} as const;
const smokes = (c: SC) => !!c.f.st_asked && !said(c, 'eda_meadow');
export const beats: Beat[] = [
  { id: 'ring_high', who: 'you', pass: true, when: () => true, *say() { yield '*~n High over your head there are iron rings in the wall, for boats. A swallow has built in one of them.'; } },
  /** Her door, once one has been asked not to come. Before she can say what the hole is for there is something to be done. */
  { id: 'eda_ladle', who: 'eda', when: c => smokes(c) && !c.f.st_ladle, *say(c) {
    if (once(c, 'eda_hello')) yield '*~n The door opens before you have knocked. She is leaning on a ladle that is longer than she is.';
    yield '~n So they have asked you not to. ~q Was there a chair?'; const i = yield ['There was a chair.', 'He was very polite.']; yield i === 0 ? '~n He is a good man. ~r He has never once sat in it himself.' : '~n He was a polite child, too. ~r One worried.';
    yield '*~n She looks past you. Over the youngest rick stands a thin thread of smoke.'; } },
];
/** What is said at the edge on the night after it. Whoever has stood there at night before has heard the rest already. */
export function* stalk(c: SC, sink: (c: SC) => Say): Say { if (once(c, 'sink')) yield* sink(c); else yield HAY.heard; yield HAY.stalk; }
