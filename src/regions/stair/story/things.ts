import { done, type Beat } from './base';
/** What the rope has left lying about in the city: one thing in each basin that nobody remarks on. All of them stand beside the Long Stair or on the quay next to it, so that somebody in a hurry walks past them.
 * The First has Kip's basket, the Sixth the rope on Gant's bucket, the Ninth the straps in Nesu's drawer, the Eleventh what is tied to the rings, and the Twelfth the ricks: they are in the talks and sights of those places. */
const THINGS: [id: string, x: number, z: number, label: string, lines: string[]][] = [
  ['tare', 438, -1556, 'Read the brass plate', ['*~n "Barges from the gorge: weigh with the team on board, and take off fifty-four people."', '*~n Somebody polishes it.']],
  ['gong', 460, -1637, 'Look at the gong', ['*~n A gong hangs between the pans, as big as a plate, with a hauling knot for a handle. It is the only thing in this street that nobody is hitting.']],
  ['mugs', 459, -1731, 'Look at the mugs', ['*~n Mugs hang along the beam. They have numbers on them, up to fifty-four. A few are still wet. The rest hang with their faces to the wall.']],
  ['swing', 564, -1827, 'Look at the swing', ['*~n Between two dye houses hangs a piece of old hauling rope with five loops in it. Four children are swinging. "Not that one," they say about the fifth.']],
  ['straps', 683, -2016, 'Look at the straps', ['*~n A pair of hauling straps lies on the stall, between the ducks and the wheels. "Hardly worn," says the man.', '*~n Then he sees your shoulder, and puts them under the table.']],
  ['tub', 706, -2090, 'Read the sign over the tub', ['*~n "The rope, on Sundays." It is the largest tub in the house. It has been scrubbed. There is no water in it.']],
  ['song', 792, -2228, 'Look into the song book', ['*~n It lies open on a school bench. "Hauling song. For one voice, and thirty to answer."', '*~n The page before it is worn thin, and so is the page after it. This one is clean.']],
];
export const beats: Beat[] = THINGS.map(([id, x, z, label, lines]): Beat => ({ id, who: 'you', at: [x, z], label, when: c => !done(c) && (id !== 'straps' || c.is('hauled')), *say() { for (const l of lines) yield l; } }));
