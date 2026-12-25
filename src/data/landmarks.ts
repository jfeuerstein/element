export interface Landmark { id: string; page: string; x: number; z: number; y: number; name: string; crown: string; r: number; note: string }
/** y is the height above the ground that the spyglass aims at. `name` is what people who live there call it. */
export const LM: Landmark[] = [
  { id: 'tower', page: 'harbour', x: -182, z: 262, y: 15, name: 'The Long Candle', crown: 'Signal Tower 1', r: 105, note: 'Lit every dusk by whoever lost at tiles the night before.' },
  { id: 'cranes', page: 'harbour', x: -84, z: 366, y: 14, name: 'The Quarrelling Sisters', crown: 'Cranes A and B', r: 85, note: 'They have never once lifted the same load.' },
  { id: 'bell', page: 'harbour', x: 20, z: 404, y: 8, name: 'Low Water Bell', crown: 'Obstruction', r: 95, note: 'The chapel sank. The bell still rings itself when the tide turns.' },
  { id: 'pole', page: 'flats', x: 98, z: 300, y: 11, name: "Ommi's Finger", crown: 'Mooring 9', r: 90, note: 'The ferry pole. It points at whatever the weather is about to do.' },
  { id: 'rock', page: 'flats', x: 214, z: 420, y: 9, name: 'The Old Heron', crown: 'Hazard Rock', r: 115, note: 'The ship was named for it, not the other way round.' },
  { id: 'stub', page: 'flats', x: 150, z: 548, y: 11, name: 'The Stub', crown: 'Coast Light South', r: 105, note: 'A lighthouse that lost its top half and kept working.' },
  { id: 'warship', page: 'magpie', x: -440, z: 400, y: 13, name: 'The Iron Magpie', crown: 'Hull 212, aground', r: 105, note: 'She came to take the coast. The coast took her.' },
  { id: 'ribs', page: 'magpie', x: -528, z: 420, y: 7, name: 'The Long Lady', crown: 'Bones', r: 90, note: 'Nobody knows what she was. Everyone is polite about it.' },
  { id: 'mound', page: 'magpie', x: -520, z: 292, y: 6, name: "Liar's Hill", crown: 'Beacon 4', r: 95, note: 'The keeper lit it once for a fleet that was not there. The army turned round.' },
  { id: 'banyan', page: 'terns', x: -357, z: 52, y: 20, name: 'The Tern Mother', crown: 'Timber, 1 large', r: 105, note: 'One tree, forty trunks, and about nine thousand opinions.' },
  { id: 'wheel', page: 'terns', x: -240, z: 176, y: 5, name: 'The Grumbling Wheel', crown: 'Mill', r: 80, note: 'It complains on the upstroke.' },
  { id: 'flag', page: 'terns', x: -230, z: 124, y: 7, name: 'The Blue Flag', crown: 'Claims Office', r: 70, note: 'Eight pillars and a queue.' },
  { id: 'keep', page: 'tollgate', x: -14, z: -262, y: 16, name: 'The Toothless Gate', crown: 'Fort Ascendant', r: 105, note: 'It bit everyone once. Then it lost its gate.' },
  { id: 'bridge', page: 'tollgate', x: 30, z: -246, y: 40.4, name: "Guo's Shame", crown: 'Bridge, destroyed', r: 95, note: 'Somebody broke it on purpose. Nobody agrees who for.' },
  { id: 'falls', page: 'tollgate', x: 70, z: -480, y: 48, name: 'The Long Argument', crown: 'Falls', r: 115, note: 'Stand close and it always has the last word.' },
  { id: 'pagoda', page: 'mirror', x: 398, z: 10, y: 29.3, name: 'The Low House', crown: 'Structure, flooded', r: 95, note: 'Its best rooms are under the lake.' },
  { id: 'oldgran', page: 'mirror', x: 446, z: -52, y: 14, name: 'Old Grandmother', crown: 'Tree', r: 85, note: 'People tell her things. She has not repeated one yet.' },
  { id: 'listener', page: 'mirror', x: 474, z: 92, y: 6, name: 'Deaf Uncle', crown: 'Stone Head', r: 85, note: 'Hand to his ear for a thousand years. Still waiting for you to speak up.' },
  { id: 'barn', page: 'fold', x: 440, z: -388, y: 5, name: 'Three-Flag Barn', crown: '(not on map)', r: 80, note: 'Three uniforms hang inside. No one here will say whose.' },
  { id: 'kiln', page: 'fold', x: 412, z: -380, y: 10, name: "Daro's Chimney", crown: '(not on map)', r: 70, note: 'Smoke by day would give them away, so the potter fires at night.' },
  { id: 'needle', page: 'fold', x: 300, z: -300, y: 12, name: "The Needle's Eye", crown: 'Arch', r: 95, note: 'You can see through it from the road. Almost nobody looks.' },
  { id: 'harp', page: 'windharp', x: -396, z: -396, y: 152, name: 'The Windharp', crown: 'High Point', r: 130, note: 'Nine strings. The tenth is said to be the one you hear at home.' },
  { id: 'landing', page: 'windharp', x: 0, z: 0, y: 4, name: 'The Doorstep', crown: 'Ledge', r: 80, note: 'Half way up. You leave your worst argument here, by custom.' },
  { id: 'pine', page: 'windharp', x: -378, z: -404, y: 146, name: 'The Late Student', crown: 'Tree', r: 70, note: 'It leans in as if it has just arrived and hopes no one noticed.' },
];
import { HARP } from '../world/layout';
{ const l = LM.find(q => q.id === 'landing')!, a = Math.PI * 0.28 + 0.52 * HARP.turns * Math.PI * 2, r = HARP.r1 - 4 + (HARP.r0 - 6 - HARP.r1 + 4) * 0.52; l.x = HARP.x + Math.cos(a) * (r + 7.5); l.z = HARP.z + Math.sin(a) * (r + 7.5); }
/** Those whose y is absolute rather than above ground. */
export const ABS = new Set(['bridge', 'falls', 'pagoda', 'harp', 'pine', 'landing']);
{ const l = LM.find(q => q.id === 'landing')!; l.y = HARP.base + (HARP.top - HARP.base) * 0.52 + 4; }

export interface Page { id: string; title: string; war: string; lm: string[]; blurb: string; q: string; publish: [string, string]; seal: [string, string]; amend: [string, string]; clue: string; clueText: string }
export const PAGES: Page[] = [
  { id: 'harbour', title: 'The Harbour', war: 'Port Vigilance', lm: ['tower', 'cranes', 'bell'], blurb: 'Where every boat in the delta arrives sooner or later.', q: 'What should the page call this town?', publish: ['Port Vigilance', 'The old war name. Every pilot already knows it.'], seal: ['Saltlantern', 'The name from before. The elders still use it.'], amend: ['Halfway', 'What the people who live here now call it.'], clue: '', clueText: '' },
  { id: 'flats', title: 'The Long Flats', war: 'Impassable', lm: ['pole', 'rock', 'stub'], blurb: 'Twice a day the sea leaves, and there is a road nobody built.', q: 'Should the low-water crossing go on the page?', publish: ['Print the crossing', 'Anyone can walk it at low tide.'], seal: ['Leave it blank', 'The ferry keeps its living and its secret.'], amend: ['Print the tide tables', 'Show when it kills you, not only where it goes.'], clue: 'ledger', clueText: "The Stub's keeper has written down every tide for forty years." },
  { id: 'magpie', title: 'The Magpie Shore', war: 'Hull 212', lm: ['warship', 'ribs', 'mound'], blurb: 'A warship on its side with a market growing out of it.', q: 'Should the page show the market in the hull?', publish: ['Draw the market', 'Buyers will come from four provinces.'], seal: ['Draw only the wreck', 'The people inside stay hard to find.'], amend: ['Draw it, with the way out', 'Mark the breach in the hull as a second door.'], clue: 'breach', clueText: 'There is a tear in the hull on the seaward side, wide enough for a cart.' },
  { id: 'terns', title: 'The Tern Steps', war: 'Unclaimed Land', lm: ['banyan', 'wheel', 'flag'], blurb: 'Rice terraces climbing to one enormous tree.', q: 'Whose land does the page say it is?', publish: ['Draw the claim lines', 'As staked. Paper settles arguments.'], seal: ['Draw no lines at all', 'No line, no claim. The Office will hate it.'], amend: ['Draw the shrine names', 'Every terrace already has an owner carved at the root.'], clue: 'shrine', clueText: 'The shrine under the banyan lists each terrace and the family that keeps it.' },
  { id: 'tollgate', title: 'Tollgate', war: 'Fort Ascendant', lm: ['keep', 'bridge', 'falls'], blurb: 'A fort without a gate and a bridge without a middle.', q: 'Should the siege tunnel go on the page?', publish: ['Print the tunnel', 'It is the only winter road north.'], seal: ['Keep it off the map', 'The school inside keeps its quiet.'], amend: ['Print it as a school', 'Carts at dawn and dusk. Lessons between.'], clue: 'school', clueText: 'You have been inside. There are thirty-one desks.' },
  { id: 'mirror', title: 'Mirrormere', war: 'Water, fresh', lm: ['pagoda', 'oldgran', 'listener'], blurb: 'A lake that is said to be somebody.', q: 'What goes in the middle of the lake?', publish: ['Print the healing spring', 'Sick people could find it.'], seal: ['Print only the lake', 'It has had enough visitors.'], amend: ['Print a door, and the hours', 'One visitor at a time, between dusk and dawn.'], clue: 'spirit', clueText: 'You have met who lives there. It agreed to be asked nicely.' },
  { id: 'fold', title: 'The Quiet Fold', war: '(blank)', lm: ['barn', 'kiln', 'needle'], blurb: 'The old map is white here. The old map is wrong.', q: 'Does the valley go on the map at all?', publish: ['Print the valley', 'Letters could finally arrive.'], seal: ['Leave the page white', 'They have been hiding for nine years. Let them.'], amend: ['Print a letterbox', 'A box at the Needle. The valley is nobody’s business.'], clue: 'letters', clueText: 'Jossa has written home sixty times and posted none of it.' },
  { id: 'windharp', title: 'The Windharp', war: 'High Point', lm: ['harp', 'landing', 'pine'], blurb: 'The last house of the wind people, and the last page.', q: 'What does the page say about the climb?', publish: ['Print the stair', 'So that nobody forgets it was here.'], seal: ['Print it as unclimbable', 'So that nobody sells tickets.'], amend: ['Print their rule', 'Come up. Carry something down. Say who told you.'], clue: 'rule', clueText: 'The rule stone on the Doorstep is still readable.' },
];
/** Pages and landmarks of the regions that are there just now. `PAGES` and `LM` stay the delta's: its story counts them. */
export const MORE: { pages: Page[]; lm: Landmark[] } = { pages: [], lm: [] };
export const page = (id: string) => (PAGES.find(p => p.id === id) ?? MORE.pages.find(p => p.id === id))!;
export const lm = (id: string) => (LM.find(l => l.id === id) ?? MORE.lm.find(l => l.id === id))!;
