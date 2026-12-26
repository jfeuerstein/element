/**
 * What is read and said round the red under the third tub of the Fifth (play/rinse.ts). There was a red here once that one could hear. It holds only in the dark: whoever hangs it up gives it to everybody for a week, and whoever shuts the lid keeps it, and nobody has it.
 * The words are those of the order P9; what is marked is only there until somebody has written it.
 */
const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const RED = {
  use: { ladle: { blue: 'Take a ladle of blue', yellow: 'Take a ladle of yellow' }, back: 'Pour it back', pour: 'Pour it in', shut: 'Shut it with clay for good', pull: 'Pull down the stone', lid: 'Lift the lid', up: 'Somebody who looks up',
    /* TODO-WORDS */ clay: 'Take a lump of clay', /* TODO-WORDS */ lay: 'Put the clay back', /* TODO-WORDS */ out: 'Let the water out', /* TODO-WORDS */ in: 'Let the water in', /* TODO-WORDS */ read: 'Read the stone', /* TODO-WORDS */ old: 'An old woman' },
  /** The sentence of the proof, on a stone beside the tubs, and over its lines in the notebook. */ line: 'Colour tells where it has been.', sign: 'O. P.',
  chest: ['*~n It is dry in here, and it has been dark for a long time. In the chest lies one roll of cloth.', '*~n You turn back a corner. You have to look away, and then look again.', '*~n It is red.'], ally: { dao: '~n I heard that. ~w Did you hear that?', wick: "~p It's looking at me!" } as Record<string, string>,
  lid: '*~n On the lid somebody has scratched: "Not in the light. In the light it goes in a week."', answers: ['Take it up to the line.', 'Shut the lid.'],
  /** The old woman at the line. What she says on the first day is about today, and about the day on which it will be brown: a week from now has the same name as today. */
  husband: '~w That was my husband. ~n Thirty years at the same vat, and in the evening he was that. From here to here.', today: (day: number) => `~n It'll be brown on ${WEEK[day % 7]}. ~w I know. I've seen it go before. ~d Today it isn't brown.`, less: '~n A bit less today. ~n I come every day, while it lasts.', brown: "~n Brown. ~w Everybody tells me it's brown. ~n I know what it is.",
  /** And if it has stayed below. */ kept: ["~q You've been down there. ~n You've got it in your face. ~p It's still red?", "~w Don't tell me where. I'd go and look, and then I'd leave the lid open."],
  notes: { found: 'At low water four tubs stand on the bed of the Fifth. Under one of them is a hatch.', up: 'The red hung over the Fifth for a week. Now it is brown.', shut: 'Under the third tub it is still red.' },
  /** Behind two doors of the Fifth: once it hangs, and on the day on which it does. */ doors: { deep: '~n I heard it this morning. Through the door. ~h Leave it up.', out: '*~n No answer. The door stands open. There is nobody in.' },
} as const;
