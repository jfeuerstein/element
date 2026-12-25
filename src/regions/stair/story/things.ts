import { done, type Beat } from './base';
/** What the rope has left lying about in the city: one thing in each basin that nobody remarks on, beside the Long Stair or on the quay next to it.
 * The First has Kip's basket, the Sixth the rope on Gant's bucket, the Ninth the straps in Nesu's drawer, the Eleventh what is tied to the rings, and the Twelfth the ricks: they are in the talks and sights of those places.
 * Two can be looked at. */
const THINGS: [id: string, x: number, z: number, label: string, lines: string[]][] = [
  ['swing', 564, -1827, 'Look at the swing', ['*~n Between two dye houses hangs a piece of old hauling rope with five loops in it. Four children are swinging. "Not that one," they say about the fifth.']],
  ['song', 792, -2228, 'Look into the song book', ['*~n It lies open on a school bench. "Hauling song. For one voice, and thirty to answer."', '*~n The page before it is worn thin, and so is the page after it. This one is clean.']],
];
/** The others only stand there, without a label and without a line: a reader who was told the same thing seven times began to look for the next name in the margin. `sign` is what one can read on them. */
export const PROPS: { id: string; at: [x: number, z: number]; what: string; sign?: string }[] = [
  { id: 'tare', at: [438, -1556], what: 'a polished brass plate on the wall beside the big scales', sign: 'Barges from the gorge: less 54 people' },
  { id: 'gong', at: [460, -1637], what: 'a gong between the pans, with a hauling knot for a handle; the only thing in the street that nobody is hitting' },
  { id: 'mugs', at: [459, -1731], what: 'fifty-four numbered mugs along the beam of the bakehouse, sixteen of them wet, the others with their faces to the wall' },
  { id: 'straps', at: [683, -2016], what: 'a pair of hauling straps, hardly worn, between the ducks and the wheels on a stall' },
  { id: 'tub', at: [706, -2090], what: 'the largest tub in the bath house, scrubbed and dry', sign: 'The rope, on Sundays' },
];
export const beats: Beat[] = THINGS.map(([id, x, z, label, lines]): Beat => ({ id, who: 'you', at: [x, z], label, when: c => !done(c), *say(c) { for (const l of lines) yield l; if (id === 'song' && c.ally === 'tavik') yield '@tavik ~n We have that one at home. ~D There one sings it in the snow.'; } }));
