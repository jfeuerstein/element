import type { C, Y } from '../../../data/story';
/**
 * The story of the Stair Country: data and generator functions only, nothing in the game calls this folder yet.
 * How it is switched on, and what it needs from places, play and people, is in docs/world/stair-story.md.
 *
 * Same form as src/data/tales.ts: a beat belongs to a person (or to a thing that is looked at) and is offered when its `when` holds.
 * `when` asks how the world is (`c.is`) or what has been said (`said`), never which step comes next.
 */

/** Setting words of the region, for whoever owns src/data/lexicon.ts. Rename here and every line follows. */
export const W = {
  city: 'Twelvelock', gorge: 'the Gullet', kiln: 'Kilnback', quarry: 'Halfmountain', grain: 'Breadwater', haggle: 'the Haggle', baths: 'Softwater',
  crank: 'windle', milk: 'Milk Street', stair: 'the Long Stair', note: 'water note',
} as const;

/** Questions the story may ask the world. The world answers yes or no; it does not know why it is asked. */
export const WORLD = {
  // the gorge
  hauled: 'the grain barge lies in the foot pool, and you were in the loop when it was hauled up',
  rest_1: 'the haul has begun, and the rope lies on the path at the first rest: they sit there, and you may walk about',
  rest_2: 'the same at the second rest, further up, wet from the falls',
  left_rock: 'you walked away while the barge hung on the rock, and they tied it up at the second rest without you; until the loop is on again',
  veck_by: 'Veck still stands with Anka before the hut, where she would hear him; later he walks ahead towards the foot pool',
  toast: 'somebody has told you that the river once smelled of toast (a haulier at the first post; better still Pell, in the delta)',
  // the city's water
  gate1: 'a gate of the First has been turned with the windle, by you',
  low4: 'the Fourth stands at fish',
  low6: 'the Sixth stands at fish',
  low11: 'the Eleventh stands at fish',
  flame: 'you stand among flour in the Fourth with a flame or a lamp in the hand',
  // the kiln and the quarry
  carried: 'you have carried the fire up one chamber with Kori',
  hat: 'you have come up the last tier beside the stonehand, and both of you stand on the Hat',
  // the turn and the pull
  table: 'it is past midnight after the buns went round, and five people sit in the bakehouse',
  next_day: 'a night has gone by since the table',
  raft: 'the round stone lies on its raft in the foot pool, it is dusk, and the rope is laid out',
  nesu_out: 'it is between ten at night and six, and the door of the printers is shut',
  stone_up: 'the round stone lies on the grass beside the Sink',
  dawn: 'it is the sunrise after the pull, and Eda, Im Rae, Anka and Kip stand at the Sink',
  first_day: 'it is still the day on which the last page was printed',
  eda_out: 'Eda is at work by the youngest rick, and not at her door',
  one_hand: 'the proof under the Twelfth is solved ("One hand from each is enough.")',
} as const;
export type Q = keyof typeof WORLD;

/** Things a talk may ask the world to do. Sent as `c.act('stair:' + name)`. */
export const DEEDS = {
  hang: 'two wet sheets are carried through the loft that is called Monday (play/sheets.ts); then `st_hung` is 2',
  block: 'the block lies on her table, and a sheet on it (play/block.ts), and then he comes to sign (play/signs.ts); then `st_block` and `st_signs` are set',
  give_loop: 'the loop of the one who only left is over your shoulder: the set piece on the towpath begins',
  lend_windle: 'the windle is in the bag; every square peg in the city can be turned from now on',
  take_tile: 'the half-glazed tile is out of the wall of chamber 13 and in the bag; a gap with light in it stays',
  take_receipt: 'the page of the ledger is in the bag, cut out along a ruler',
  teach_steps: 'the stonehand has shown you Three Steps',
  send_buns: 'buns go round tonight: at the next midnight Eda, Im Rae, Gant and Nesu sit in the bakehouse with Sela',
  fetch_stone: 'the round stone is let down the sledge way; from the next day on it lies at the slip',
  they_go: 'the five walk down the Long Stair tonight, to the hut in the gorge, and are back in their places by noon',
  lay_rope: 'at the next dusk the stone is on its raft in the foot pool, and the rope lies up the first stair',
  start_pull: 'the Long Pull begins',
} as const;
export type Deed = keyof typeof DEEDS;

/** Things that happen while nobody is talking. Each can show one overheard line, as hints are shown today. */
export const EVENTS = {
  gorge_in: 'you hear the gorge for the first time, before you see anybody',
  gorge_near: 'the rope can be seen, and it moves',
  bench: 'you stand on the Bench, and the city is there',
  rope_start: 'the loop is on, and the first knock comes',
  rope_miss: 'you missed a knock, and the others took your weight',
  rope_bend: 'the towpath goes round the bend with the longest row of empty loops',
  rope_swing: 'the barge swings onto the rock',
  rope_free: 'the barge is free again',
  rope_done: 'the barge glides into the foot pool',
  rope_loud: 'the falls are so loud that the knock is gone',
  rope_fall: 'you have slipped, and are on your knees',
  rope_up: 'you stand in the loop again',
  rope_back: 'you walk back along the rope to the barge, past the others, who hold it: one line for each third of the way',
  rope_push: 'you put your shoulder to the bow; with a companion, what they say when they help',
  rope_share: 'three loops ahead one stands upright for eight knocks and breathes, and the others pull a little more',
  rope_still: 'on the last stretch the knocking stops, and they lean all the same',
  rope_again: 'the second barge, two days later: Rin has given you the stick',
  rope_again_done: 'the second barge is up',
  gate_come: 'you wave a boat in: the onions, the chair, the sheets, in this order',
  gate_bump: 'the rope hung slack, and the boat has touched the wall: in the same order',
  gate_up: 'the boat goes out into the basin: in the same order',
  gate_upside: 'the windle was put on the wrong peg for the first time',
  gate_first: 'the first gate opens',
  lamp_flour: 'a flame comes within ten paces of flour in the Fourth',
  mills_stop: 'the Fourth goes down to fish, and the six mills stop',
  bell_hour: 'the Hour Bell rings while you stand near it',
  pull_start: 'the Long Pull: everybody takes hold',
  pull_1: 'the raft is through the First', pull_2: 'the raft is in the Second', pull_3: 'the raft is in the Third', pull_4: 'the raft is in the Fourth',
  pull_5: 'the raft jams in the Fifth', pull_5b: 'the raft is free again', pull_6: 'the raft is in the Sixth', pull_7: 'the raft is in the Seventh', pull_8: 'the raft is in the Eighth',
  pull_9: 'the raft is in the Ninth', pull_10: 'the raft is in the Tenth', pull_11: 'the gardens of the Eleventh part', pull_12: 'the raft floats level with the sill of the Twelfth',
  pull_slip: 'a mistake in the pull: the raft sinks back one mark',
  pull_grass: 'the last fifty metres: grass, and only the team from the gorge',
  pull_done: 'the stone lies beside the Sink',
} as const;
export type Event = keyof typeof EVENTS;

/** What the story can see: what every talk can see, and the world. */
export interface SC extends C { is(q: Q): boolean; /** Who walks beside you, or ''. */ ally: string; /** Which day it is. */ day: number }
export type Say = Generator<Y, void, any>;
export interface Beat {
  id: string; /** Who is talked to; 'you' for a thing that is looked at. */ who: string; at?: [x: number, z: number, y?: number]; label?: string;
  when(c: SC): boolean; say(c: SC): Say;
  /** Without this a beat is heard once. 'always': as long as `when` holds. 'turns': every other visit, so that the ordinary lines stay alive. */
  again?: 'always' | 'turns'; /** Before anything else this person has to say, a page that is ready included. */ now?: true; /** Found on the way: no label and no key. Whoever comes by reads its lines under the picture, and walks on. */ pass?: true;
}
/** What a person says when there is nothing new: one entry a visit, in turn. */
export type Idle = (c: SC) => (string | string[])[];

/** The people of the region. In lines they are called by the short name; `lift` in index.ts makes 'stair.eda' of it for the game. */
export const CAST: { id: string; name: string; role: string }[] = [
  { id: 'eda', name: 'Moru Eda', role: 'Keeper of the Twelfth' }, { id: 'imrae', name: 'Im Rae', role: 'Weighmaster' }, { id: 'gant', name: 'Gant', role: 'Bell-ringer' },
  { id: 'kip', name: 'Kip', role: 'Lock runner' }, { id: 'sela', name: 'Gi Sela', role: 'Baker' }, { id: 'ilo', name: 'Tan Ilo', role: 'Barge pilot' },
  { id: 'nesu', name: 'An Nesu', role: 'Printer of notes' }, { id: 'miryel', name: 'Miryel', role: 'Gardener' }, { id: 'anka', name: 'Dorai Anka', role: 'Captain of the rope' },
  { id: 'veck', name: 'Veck', role: 'Counter of the rope' }, { id: 'kori', name: 'Kori', role: 'Carries the fire' }, { id: 'tull', name: 'Tull', role: 'Kiln father' },
  { id: 'lowen', name: 'Lo Wen', role: 'Clerk of the quarry' },
];

/** Stands in the quarry, climbs with you, teaches you, and does not speak. She has no talks; the clerk speaks for her. */
export const STILL = { id: 'ondai', name: 'Ondai', role: 'Stonehand' } as const;

/** The thirty-seven, front of the rope to the back. `loop` is where they walked. Whoever cuts the stone, the sill or the page takes them from here, in this order. */
export const NAMES: [loop: number, name: string][] = [
  [2, 'Noh Bai'], [3, 'Tuya Banh'], [5, 'Goh Ama'], [6, 'Shen Ro'], [9, 'Old Fei'], [10, 'Bae Dol'], [12, 'Tuya Sen'], [13, 'Iru Kan'], [15, 'Mei Toma'], [16, 'Rhee Sol'],
  [18, 'Duan Ake'], [20, 'Bae Soto'], [21, 'Lim Oru'], [22, 'Wen Dara'], [24, 'Cho Beni'], [25, 'Sung Tey'], [27, 'Ha Miro'], [28, 'Yo Lanh'], [30, 'Ruan Po'], [31, 'Ruan Gil'],
  [32, 'Kwan Ise'], [34, 'Moh Teru'], [35, 'Pak Anh'], [36, 'Little Mo'], [37, 'Seo Bina'], [39, 'Dang Holi'], [40, 'Hoa Lin'], [41, 'Gwon Ji'], [43, 'Tsai Orun'], [44, 'Nam Keo'],
  [45, 'Oh Sudi'], [47, 'Fan Lute'], [48, 'Jin Aro'], [50, 'Bui Hana'], [51, 'Shim Deru'], [52, 'Lau Nim'], [53, 'Dorai Ren'],
];

export const deed = (c: SC, d: Deed) => c.act('stair:' + d);
/** Has this been said? The memory of the people, one flag for each beat: `t_st_<beat>`. */
export const said = (c: SC, k: string) => !!c.f['t_st_' + k];
export const once = (c: SC, k: string) => { if (c.f['t_st_' + k]) return false; c.f['t_st_' + k] = 1; return true; };
/** Which way the great question was answered, or nothing yet. */
export const done = (c: SC) => c.page('twelfth');
/** Who told Anka: 1 you, 2 the five themselves, 3 nobody until the stone was up. 0: the table has not been. */
export const told = (c: SC) => +(c.f.st_told ?? 0);
/** The tile, the page out of the ledger and the rubbing are all in the bag. */
export const pieces = (c: SC) => !!(c.f.st_tile && c.f.st_stone && c.f.st_block);
/** What each of the five has kept from that night has been in your hand (five.ts). Nobody is asked to the table before that: whoever sits down there has to know all five, and which of them has what. */
export const FIVE = ['lamp', 'plane', 'bolt', 'handle', 'belt'] as const;
export const five = (c: SC) => FIVE.every(k => said(c, 'five_' + k));
/** Tan Ilo, the first time that he says anything to you. */
export const HOARSE = '*~n He shouts at you, with his whole face. What comes out is a whisper.';
/** Is this a moment for a remark about the delta? Not between the voice in the hole and the table. */
export const light = (c: SC) => !said(c, 'sink') || !!c.f.st_table;
/** One of three lines, by how a page was answered. */
/** The page of the Ninth is answered with a brush now: what counts is whether the line about the white water is still there. */ export const ninth = (c: SC) => { const p = c.page('ninth') as string | undefined; return !p || p === 'publish' || p === 'seal' || p === 'amend' ? p : p !== 'all' && p.includes('w') ? 'seal' : 'publish'; };
/* the page of the Sixth is answered with a pencil now (asked.ts): his name is what `publish` was, "itself" and a white line leave things as they are */ export const by = (c: SC, page: string, publish: string, seal: string, amend: string) => ({ publish, seal, amend, gant: publish, self: seal, white: seal, /* and that of the Eleventh (asked.ts) */ land: publish, water: seal, moves: amend })[(page === 'ninth' ? ninth(c) : c.page(page)) as string as 'publish' | 'seal' | 'amend'];
/** Ask as many of these as you like, each once. The last answer closes the talk about it. */
export function* asks(rows: [string, string[]][], last: string): Say { const left = [...rows]; while (left.length) { const i = yield [...left.map(r => r[0]), last]; if (i >= left.length) return; for (const l of left.splice(i, 1)[0][1]) yield l; } }
