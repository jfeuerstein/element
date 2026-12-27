import type { Beat, SC, Say } from './base';
import { scenes } from './asked';
/** The fourth chapter, Greenlid (Eleventh): what is said while one walks a garden across. Lines as in the other files of this folder: `*` told, `~x` a face. Miryel waits before what matters.
 *  Flags: `st_green` who has the pole: 1 you, 2 she, 0 nobody has asked yet, or it leans at the beans again; `st_green_dawn` it has been morning here once; `st_green_at` where the gardens lie, as a word (`word` in play/greens.ts); `st_pole` how you came across the first time, 1 poled, 2 carried; `st_d_pole` on which day. Her page (`guild`, `gardeners`, `eleventh_sheet`) and all that comes after it is in asked.ts, as it was written. */
export const GREEN = {
  use: { wait: 'Sit down until it gets light', sit: 'Sit down', pole: 'Take the pole', give: 'Give her the pole', page: 'Take out the sheet' },
  /** Only until it has been done three times. */ help: (key: string) => `Hold ${key} at the edge: the pole goes in. Then walk.`,
  mist: '*~n The stair ends in white. Somewhere in it a hen says something, quite near. Then the same hen says it from further off.',
  /** When two gardens touch: by turns, from the other one, and not more than one every twenty seconds. */
  morning: ['"Morning."', '"Are you going up? ...Then I am going down. ...I had wondered."', '*~n Somebody hands a cabbage across. Somebody hands back an egg.', '"Mind the beans. ...Well. ...They wanted to be picked."', '"You again. ...No. ...It was me."'],
  pear: '*~n A garden with a tree lies across the gap. Three people sit under it. "You can push it," says the youngest. "It likes that."',
  hard: '*~n Everything on the garden takes one step forwards. Only the hens had expected it.',
  soft: ['*~n It touches the wall with a sound as if somebody had put down a loaf.', '~n ...You stopped. ~w Most people get off before.'],
  notes: { title: 'Greenlid', text: 'In Greenlid I walked for ten minutes and came nowhere. The garden did.' },
} as const;

/** What the picture does between the lines. */ export type Cue = (what: 'pole' | 'yours' | 'edge' | 'sits' | 'hers') => void;
/** Right after her first talk. Whoever does not want to pole sits down, and she does it. */
export function* pole(c: SC, on: Cue): Say {
  const i = yield ['How do I get across?', '(Look at the pole.)', '(Sit down with her.)']; if (i === 2) { yield '~n ...Yes. ~t ...That also works.'; on('hers'); c.f.st_green = 2; return; }
  if (i === 0) yield '~n ...Are you in a hurry?'; on('pole'); yield '*~n She holds it out to you. It has been waiting for somebody with arms.'; on('yours'); c.f.st_green = 1; yield '~n Put it in. ~t ...Then walk. ~n Not the garden. You.'; on('edge'); yield '~n And think about stopping. ~t ...Now, for instance.'; on('sits'); yield '*~n She sits down among the beans.';
}

/** From asked.ts, word for word: her question comes when one has got across; the rest is as it was. */
const own = scenes.filter(b => /^(miryel_|guild$|gardeners|eleventh_sheet$|eda_moves$|moves_after$|pear_after$|pear_home$|clerk_after$)/.test(b.id)) as unknown as Beat[];
export const beats: Beat[] = own.map(b => (b.id === 'miryel_want' ? { ...b, when: c => !!c.f.st_pole && b.when(c) } : b));
