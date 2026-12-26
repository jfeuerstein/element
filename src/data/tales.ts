import type { C, Talk, Y } from './story';
import { X } from './lexicon';
/**
 * Eight side stories. Data and generator functions only; the world side of each is in src/game/tales, and only those named in `BUILT` are offered in the game.
 * How it is switched on, and what each tale needs from the world, is in docs/world/tales.md.
 *
 * A tale is a handful of beats. A beat belongs to a person (or to a thing that can be looked at) and is offered
 * when its `when` holds. `when` asks how the world is (`c.is`), or what has been said (`said`), never which step comes next.
 */

/** Questions a tale may ask the world. The world answers yes or no; it does not know why it is asked. */
export const WORLD = {
  // 1. stone
  crane_stone: 'the ink stone at the foot of the Quarrelling Sisters is already in the pocket',
  all_stones: 'all twenty ink stones are in the pocket',
  pebble_up: 'the painted pebble lies on top of the Quarrelling Sisters',
  pebble_held: 'the painted pebble is in the pocket',
  yun_at_crane: 'Yun stands at the foot of the crane (every morning from 6.0 to 7.5)',
  rail_up: 'the rope rail hangs on the crane',
  bos_laid: 'the way from the tea to the well has been laid out in Bos, with a chalk cross for each; how many is in the flag w_stone_tea',
  map_ready: 'three days have gone by since the pebble was last hidden or found',
  // 2. dock
  sarge_down: 'Sergeant Pao has stopped guarding the beacon and has told his story (flags pao_done or pao_won, and t_pao2)',
  watch: 'the night watch at the dock is being kept now: Zhan is up at the beacon, and morning has not come',
  watch_over: 'one night watch is over: Zhan is back at the dock',
  watch_left: 'during the watch the dock was left alone for an hour or more, and Bo has come',
  dock_adrift: 'the outer pontoon is off its mooring',
  dock_seal: 'the pontoon came home by itself on the flood, with a heron-seal on it',
  zhan_away: 'it is the second evening again, and Zhan is up at the beacon playing tiles',
  // 3. bell
  bell_late: 'the pup sleeps on the bell weight, so the bell rings a quarter of an hour late',
  post_seen: 'the tide post was watched while its arm tipped, and the late bell was heard from there',
  mother: 'the big heron-seal lies across the only way down from the steeple, until the next ebb',
  bell_rung: 'somebody has rung Low Water Bell by hand at the wrong time, less than a day ago',
  ten_days: 'ten days have gone by since the two lamps were agreed, or the pup has left the weight sooner',
  tide_in: 'the sea is coming in, not going out',
  bell_right: 'the bell has rung on the true minute since the pup left',
  pup_down: 'the pup has come down behind whoever led it, and sits on the lowest ledge',
  // 4. knock
  heard_knocks: 'the eleven knocks have been heard on board, at a high water',
  low_water: 'the sea is low enough to bare the creek bank (within an hour of 11.4 or 23.4)',
  pipe_shut: 'the mouth of the pipe in the creek bank is closed, with anything at all',
  sea_shut_in: 'the pipe was closed while the bilge was full, so the cask knocks all day long',
  bilge_dry: 'the bilge under the boilers is empty enough to walk in',
  roll_held: 'the last muster roll of the ship is in the bag',
  // 5. grass
  chicks_in: 'the fox-hen and her chicks sit in the old grass, with no wetted ground around them',
  chicks_ran: 'the old grass was lit with the fox-hen still in it, and she has moved to a kitchen',
  edge_wet: 'a wet line runs along the crest, between the old grass and the terraces',
  grass_strip: 'the grass was lit and went out again, with most of it still standing',
  grass_burnt: 'the old grass has burned off, and the black shows nine corner stones',
  pegs_saved: 'the nine pegs were pulled up or wetted before the fire, and are whole',
  grass_green: 'three days have gone by since the grass burned, and the slope is green',
  // 6. mule
  mule_struck: 'the mule was struck less than an hour ago',
  drum: 'something heavy has landed on the hollow part of the road, and it was heard to boom',
  road_open: 'the hollow part of the road has fallen in, and is still a hole',
  fell_in: 'whoever is asking fell in with it',
  road_whole: 'the hole is filled, or the ground under it is dry and has been mended: carts can pass',
  drain_open: 'the old stone drain by the school is open, and water runs in it',
  // 7. lamp
  dark: 'the sun is down',
  deer_out: 'moth deer stand on the lake, on the stepping stones and round the Low House',
  fawn_out: 'only the smallest of them is still out there',
  deer_ran: 'they were startled and have scattered over the ridge, until tomorrow at dusk',
  lamp_held: "Sanna's lamp is in the hand",
  twelve_days: "twelve days have gone by since Sanna's lamp went up the tree or went out",
  // 8. harp
  sack_in: 'the sack is jammed in the north-west slot of the Windharp',
  sack_held: 'the sack of spoons is on the back',
  spoons_hung: 'the spoons hang on strings in the slot',
  spoon_rain: 'a push of wind blew the sack out of the slot, and fifty spoons came down the mountain',
  two_days: 'two days have gone by since Dobb was asked about the spoons',
} as const;
export type Q = keyof typeof WORLD;

/** Things a talk may ask the world to do. Sent as `c.act('tale:' + name)`. */
export const DEEDS = {
  lay_bos: 'Bo lies down ten times or more between the tea and the well, and you make a cross where his head is; then he has something to say',
  bo_map: "Bo's map goes into the atlas, and from now on the pencil counts how many Bos have been walked since the well",
  take_pebble: 'the painted pebble goes into the pocket',
  hide_pebble: 'the pebble is hidden at the spot of the next map (`BO_MAPS`)',
  crane_rail: 'from tomorrow a rope rail runs up the crane',
  watch: 'at the next dusk Zhan walks up to the beacon; the night watch begins, and ends at first light',
  mend_plank: 'the third plank is nailed down, and the mooring ring is bolted to a post',
  lead_pup: 'the pup is awake, and comes down one ledge behind whoever goes first, but only while nobody looks at it',
  coax_pup: 'the pup goes into the sea and swims off; the bell is right from the next ebb',
  wake_mother: 'the big heron-seal comes up onto the ledge and stays until the next ebb',
  ring_bell: 'Low Water Bell rings now, at the wrong time; everybody on the mud hurries ashore',
  wait_turn: 'time goes by at the tide post, until just before the next low water',
  wait_ebb: 'time goes by on the steeple, until the tide begins to fall and the big heron-seal goes',
  wait_lamps: 'time goes by at the pole or on the step of the Stub, whichever is nearer, until low water at night; then the lamp there is in your hand',
  stay_ten: 'ten nights go by there, and the last of them is seen',
  two_lamps: "for ten days Ommi's pole is lit at each true low water, and the lamp at the Stub answers",
  tickets: 'Sool puts a rope, a sign and a bowl for coppers beside the hatch',
  take_roll: 'the muster roll goes into the bag, and the cask lies still',
  burn_roll: 'the roll burns under the soup pot',
  give_roll: 'the roll goes to the chart table on the ship',
  jin_door: 'the door of the galley stands open at night from now on',
  lead_chicks: 'the fox-hen and her chicks walk behind you, as long as you walk slowly',
  corner_talk: 'Rilla, Liang and Hesh walk up to the burned slope and wait there',
  old_corners: 'nine pegs stand at the nine old corner stones, each with a name on it',
  bare_corners: 'no pegs stand there; the nine old stones are left as they are, and beans grow between them',
  same_corners: 'the nine pegs stand in their old holes again',
  name_mule: 'the mule has her new name, in every line of the game (`mend`)',
  put_out: "Sanna's lamp is out for good; the shore is dark at night",
  give_lamp: "Sanna's lamp is in the hand, lit",
  hang_lamp: "Sanna's lamp hangs on the top branch of Old Grandmother, and is seen from half the delta",
  take_sack: 'the sack is pulled out and is on the back; the slot is open',
  hang_spoons: 'the fifty spoons hang on strings in the slot; the tune has five notes and a jingle',
  dobb_sweeps: 'Dobb has a broom of his own, and uses it on Mondays',
} as const;
export type Deed = keyof typeof DEEDS;

/** Things that happen while nobody is talking. Each can show one overheard line, in the way hints are shown today. */
export const EVENTS = {
  bo_odd: 'the row of chalk crosses across the square has been seen, with a small boy lying at the end of it',
  chalk: 'the chalk is in your hand, and Bo is about to lie down: `{use}` in the text is the key',
  paced: 'the count of Bos on the pencil reaches 35 for the first time',
  watch_dusk: 'the night watch begins',
  watch_creak: 'the night watch, a quarter of an hour before high water',
  dock_goes: 'the pontoon comes off its mooring',
  dock_back: 'the pontoon is made fast again',
  post_tips: 'the arm of the tide post tips over, seen from near by',
  pup_waits: 'the pup has been stared at for a while on its way down, and has not moved',
  lamps_meet: "Ommi's pole and the Stub are both lit, seen from either shore",
  shutter: 'the shutter of the lamp is in your hand: `{use}` in the text is the key',
  lamp_answers: 'the other lamp has answered for the first time',
  odd_stroke: 'the bell gives one soft stroke when it is not low water, because the pup has turned over in its sleep; heard from the road',
  knocks: 'the eleven knocks, heard on board',
  pipe_closes: 'the pipe mouth is closed at low water',
  grass_lit: 'the old grass catches fire',
  edge_holds: 'the fire reaches the wet line and goes out',
  drum_booms: 'a stone lands on the hollow road',
  road_falls: 'the hollow road falls in',
  deer_follow: 'the moth deer begin to follow the lamp',
  deer_bolt: 'the moth deer scatter',
  first_frog: 'the first frog calls again',
  slot_missed: 'the ledge outside the slot was missed, and the rising air carries',
  harp_whole: 'the Windharp plays all five notes again',
} as const;
export type Event = keyof typeof EVENTS;

/** What a tale can see: what every talk can see, and the world. */
export interface TC extends C { is(q: Q): boolean; /** Who walks beside you, or ''. */ ally: string; /** Which day it is. */ day: number }
export interface Beat {
  id: string; /** Who is talked to; 'you' for a thing that is looked at. */ who: string; at?: [x: number, z: number, y?: number]; label?: string;
  when(c: TC): boolean; say(c: TC): Generator<Y, void, any>;
  /** Without this a beat is heard once. 'always': as long as `when` holds. 'turns': every other visit, so that the main lines stay alive. */
  again?: 'always' | 'turns'; /** This cannot wait: it goes before anything else the person has to say. */ now?: true;
}
export interface Tale { id: string; title: string; people: string[]; places: Record<string, [x: number, z: number, y?: number]>; beats: Beat[]; calls: { on: Event; who: string; text: string }[]; /** One line for the notebook, in the hand of whoever comes back after a week. */ note(c: TC): string }

const deed = (c: TC, d: Deed) => c.act('tale:' + d);
/** Something to be seen between two lines: the tale's own file in src/game/tales knows what it means. The words must make sense without it. */
const cue = (c: TC, n: string) => c.act('cue:' + n);
/** Has this been said? The memory of the people, one flag for each beat: `t_<tale>_<beat>`. */
export const said = (c: TC, k: string) => !!c.f['t_' + k];
const once = (c: TC, k: string) => { if (c.f['t_' + k]) return false; c.f['t_' + k] = 1; return true; };
/** How a tale ended: `tale_<id>`, 0 while it has not. */
export const end = (c: TC, t: string) => +(c.f['tale_' + t] ?? 0);
const town = (c: TC) => ({ publish: 'Port Vigilance', seal: 'Saltlantern', amend: 'Halfway' })[c.page('harbour') as string] ?? 'Port Vigilance';
/** Ask as many of these as you like, each once. The last answer closes the talk about it. */
function* asks(rows: [string, string[]][], last: string): Generator<Y, void, any> { const left = [...rows]; while (left.length) { const i = yield [...left.map(r => r[0]), last]; if (i >= left.length) return; for (const l of left.splice(i, 1)[0][1]) yield l; } }

/** The maps Bo draws once the stone is hidden again: which way is north, how far, and what is found there. Forward and right are in Bos (1.2 m) from the well, facing his north. */
export const BO_MAPS: { north: string; of: [number, number]; ahead: number; right: number; at: [number, number]; give: string[]; found: string }[] = [
  { north: 'zhan', of: [-79.6, 339.6], ahead: 58, right: 15, at: [-67, 363], give: ['~p North is the corporal now. ~t He is better than the tea. He never moves.', '~j Fifty-eight. Then fifteen that way. ~s The way I am pointing.'], found: 'The pebble is behind the last post of the dock. Somebody has painted a goat on the back of it.' },
  { north: 'ship', of: [-45.2, 349.3], ahead: -19, right: 26, at: [-158, 345], give: ['~s This one has your boat for north. ~d I do not like it. ~t So it goes the other way.', '~j Nineteen back. Twenty-six right. ~p Right is the hand I draw with.'], found: 'The pebble is in a flower pot. Whoever owns the pot has watered it.' },
  { north: 'candle', of: [-182, 262], ahead: 48, right: -1, at: [-166, 281], give: ['~j North is the Long Candle! ~p Forty-eight straight on, and one left.', '~s The one is important.'], found: 'You go forty-eight and find nothing. You go one left. There it is.' },
  { north: 'yun', of: [-119.6, 306.6], ahead: 5, right: -23.5, at: [-150, 306], give: ['~s North is Yun. ~p She walks about. ~j That is the hard part!', '~t Also I grew. The Bos are bigger now. ~O All my old maps are wrong.'], found: 'The pebble lies on a window sill, on a folded paper. The paper says: "too eesy".' },
];
/** How many it was this time. */ export const BOS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen'];
const mapNo = (c: TC) => +(c.f.tale_map ?? 0) % BO_MAPS.length, given = (c: TC) => +(c.f.tale_given ?? 0) > +(c.f.tale_map ?? 0);

const stone: Tale = {
  id: 'stone', title: 'The Twenty-First Stone', people: ['bo', 'pell', 'yun'],
  places: { well: [-126.4, 322.4], kettle: [-138.4, 322.6], tea: [-138.2, 320.3], crane_foot: [-84.4, 366.8], crane_top: [-87.3, 366.4, 15.4], wrong_tree: [-170.8, 364.4] },
  beats: [
    { id: 'lay', who: 'bo', again: 'always', when: c => !c.is('bos_laid') && !c.f.t_stone_tall && !said(c, 'stone_map') && !said(c, 'stone_found') && !c.is('pebble_held'), *say(c) {
      yield '~! Stay there! ~q Where is my head?'; const i = yield ['On the ground.', 'On your neck.'];
      yield i === 0 ? '~J But WHERE? ~d When I get up, it is gone. ~t Every time.' : '~s That is no help. ~d When I get up, it is gone. ~t Every time.';
      yield '~p I measure in Bos. ~s I only have one. ~j So I need somebody with chalk.'; const j = yield ['(Take the chalk.)', 'Ask somebody taller.'];
      if (j === 1) { c.f.t_stone_tall = 1; yield '~s Taller people do not lie down. ~t I asked.'; return; }
      deed(c, 'lay_bos'); yield "~p From the tea to the well. ~s I lie down, and you make a cross at my head. ~! Only when I'm FLAT.";
    } },
    { id: 'map', who: 'bo', when: c => !said(c, 'stone_found') && !c.is('pebble_held') && /* the chalk was taken, but the game was closed before the last cross: he asks for his head again first */ (c.is('bos_laid') || !said(c, 'stone_lay') || !!c.f.t_stone_tall), *say(c) {
      const n = +(c.f.w_stone_tea ?? 10), laid = c.is('bos_laid');
      if (laid) yield n < 11 ? '~J TEN! ~p It was ten yesterday as well. ~w You are good with my head.' : n < 13 ? `~q ${BOS[n]}? ~t It was ten yesterday. ~s Then the tea has moved.` : `~q ${BOS[Math.min(n, 16)]}? ~s It was ten yesterday. ~r I think you measured my knees.`;
      if (c.is('all_stones')) { yield '~q You have got twenty? ~F Already? ~d All of them?'; yield '*~n He looks at the ground, and then round the corner, and then at you.'; yield '~s There is one more. ~t I have a map.'; }
      else yield laid ? "~t I've got a map like that. ~s It goes to an ink stone. A real one. ~q Do you want to see it?" : "~t I've got a map. It goes to an ink stone. A real one. ~q Do you want to see it?";
      const i = yield ['Show me.', 'Who drew it?', 'I have maps of my own.'];
      if (i === 1) yield '~p A famous mapmaker. ~t He was only seven and a half when he did it.';
      if (i === 2) yield '~t Yes, but yours are of places. ~j This one is of WHERE SOMETHING IS.';
      cue(c, 'paper'); yield '*~n It is drawn on the back of a harbour notice. A corner has been eaten.';
      yield '*~n Thirty-five small Bos lie head to foot, down from the well. Then thirty-seven, to the left. The last one stands up.';
      if (c.page('harbour')) yield `~w The big map says ${town(c)}. ~p Mine has no words. ~t So nobody can spell it wrong.`;
      if (c.ally === 'dao') { yield '@dao ~O I can read that. ~W I can read all of it.'; yield '~s Of course you can. It is a MAP.'; }
      if (c.ally === 'hanzei') yield '@hanzei ~t One length. One north. No army. ~r It is better than my first four hundred.';
      deed(c, 'bo_map'); yield '~q Is it good?';
      yield* asks([...(laid ? [] : [['How long is a Bo?', ['*~n He lies down on the stones to be measured. He is exactly one Bo long.', '~p With my arms up it is more. ~s But that is cheating.']] as [string, string[]]]), ['Which way is up?', ['~p North is up. ~s On every map. ~q Did they not tell you?']], ['Where is north?', ['~p North is where the tea is. ~t Everybody knows that.']]], 'It is very good.');
      yield '~j I know! ~s Count properly. ~p Make a cross where you turn. ~t Or it is gone.';
    } },
    { id: 'lost', who: 'bo', again: 'turns', when: c => said(c, 'stone_map') && c.is('pebble_up') && !said(c, 'stone_pebble') && !c.is('crane_stone'), *say(c) {
      yield '~q Did you find it?'; const i = yield said(c, 'stone_fox') ? ['I found a fox-hen.', 'Where is north, on your map?', 'Not yet.'] : ['Where is north, on your map?', 'Not yet.'];
      if (said(c, 'stone_fox') && i === 0) { yield '~L That is the WRONG way! ~w It is all right. That is what the fox-hen is for.'; return; }
      if (i === (said(c, 'stone_fox') ? 1 : 0)) { yield '~p Where the tea is. ~t Then you stand like this. ~s And then you go backwards.'; return; }
      yield '~w You can take as long as you like. ~t Take longer, if you want.';
    } },
    { id: 'beside', who: 'bo', again: 'turns', when: c => said(c, 'stone_map') && c.is('pebble_up') && (c.is('crane_stone') || said(c, 'stone_pebble')), *say(c) {
      if (said(c, 'stone_pebble') && !once(c, 'stone_bes1')) { yield '~s It is still up there. ~p I can see it from here. ~t You cannot. You do not know where to look.'; return; }
      if (said(c, 'stone_pebble')) { yield '~F You saw it. ~s And you left it there?'; yield '~t It is all right. ~d It was only for you, though.'; return; }
      yield '~r You took the big stone. ~q Did you look beside it? ~s You should always look beside it.';
    } },
    { id: 'lies', who: 'pell', when: c => !!c.f.w_stone_odd && !c.is('bos_laid') && !said(c, 'stone_map') && end(c, 'stone') === 0 && !c.is('pebble_held'), *say() { yield '~t Bo has been lying down since breakfast. A little further on each time. ~w People walk round him.'; yield '~r He begins at my kettle. ~j I am very flattered.'; } },
    { id: 'north', who: 'pell', when: c => said(c, 'stone_map') && c.is('pebble_up'), *say(c) {
      yield "~p That is one of Bo's. I know the paper. I was saving it for the goat."; yield '~r He asked me where north was. I was pouring at the time. ~d I pointed with the kettle.';
      const i = yield ['You never told him?', 'And where is it really?'];
      yield i === 0 ? '~w I meant to. Then he was so sure of it. ~c It has done the kettle a great deal of good.' : '~t Over there, by the roof with the washing. ~w But do not use it for his map. You will only meet the fox-hen.';
    } },
    { id: 'fox', who: 'you', at: [-170.8, 364.4], label: 'Look up into the tree', again: 'always', when: c => said(c, 'stone_map') && c.is('pebble_up'), *say(c) {
      if (once(c, 'stone_fox1')) { yield '*~n A fox-hen is sitting in it. She looks at you. Then she looks up, to see what you are looking at.'; yield '*~r There is nothing up there. You both check.'; if (c.ally === 'tavik') yield '@tavik ~r We sang the wrong verse.'; if (c.ally === 'dao') yield '@dao ~t What is the pot for? On the map. At the top.'; if (c.ally === 'wick') yield '@wick ~t It has got UP in it. ~q But is this the up he meant?'; if (c.ally === 'hanzei') yield '@hanzei ~s The map is right. We are wrong. ~r I am not used to that order.'; return; }
      yield '*~n The fox-hen has moved one branch higher, to have a better view of whatever it is.'; yield '*~t North on this map is not your north. It is his.';
    } },
    { id: 'rust', who: 'you', at: [-84.4, 366.8], label: 'Look at the iron', when: c => c.is('pebble_up') || said(c, 'stone_map'), *say() { yield '*~n Rust, all the way up. On one side it has been rubbed off by hands.'; yield '*~t The rubbed places are close together. About half a Bo.'; } },
    { id: 'inspect', who: 'yun', again: 'turns', when: c => c.is('yun_at_crane') && !said(c, 'stone_rail'), *say(c) {
      if (once(c, 'stone_insp')) { yield '~n Dock inspection.'; const i = yield ['This is not the dock.', 'Every morning?']; yield i === 0 ? '~r It is next to the dock. I am thorough.' : '~r Every morning, just after six. I have never found anything wrong with it.'; yield '*~t She has not looked at you once. She is looking at the top of the crane.'; return; }
      yield '~n Still standing. ~r I will look again tomorrow.';
    } },
    { id: 'pebble', who: 'you', at: [-87.3, 366.4, 15.4], label: 'Look at the pebble', again: 'always', when: c => c.is('pebble_up') && end(c, 'stone') === 0, *say(c) {
      if (once(c, 'stone_peb1')) {
        yield c.is('crane_stone') ? '*~n You took the ink stone at the foot of this crane, and never looked up. Up here lies a pebble.' : '*~n A pebble lies on the boards. Somebody has put it there, exactly in the middle of nothing.';
        yield '*~O It has a number painted on it, very carefully, twice. The first time the paint ran. It says 21.';
        if (c.ally === 'wick') yield '@wick ~O He climbed this? ~J With no hook?'; if (c.ally === 'dao') yield '@dao ~s That is a long way up for somebody that long. ~t This wants a rail.';
        if (c.ally === 'hanzei') yield '@hanzei ~t Somebody was here before us. ~d Somebody always was. I never wrote that down.'; if (c.ally === 'tavik') yield '@tavik ~r Twenty-one of twenty. ~w That is how you count when you do not want to get to the end.';
      } else yield '*~n The pebble. 21.';
      const i = yield ['(Take it.)', '(Leave it where he put it.)']; if (i === 0) { deed(c, 'take_pebble'); yield '*~c It is warm from the sun. It weighs almost nothing.'; } else yield '*~n You put it back in the middle. It takes two tries to get it right.';
    } },
    { id: 'found', who: 'bo', when: c => c.is('pebble_held') && end(c, 'stone') === 0, *say(c) {
      yield '~O You went UP.'; if (!said(c, 'stone_map')) { yield '~d But I have not given you the map yet. ~s I made a MAP.'; yield '*~w He gives it to you. You study it properly, for as long as it deserves. He watches your face.'; }
      yield '~p I carried it in my sock. ~t It was harder with the sock.';
      const i = yield ['You said you had found none.', 'There are only twenty.', 'You could have had the ink stone.'];
      if (i === 0) yield '~t I said I HAVE none. ~p I found that one ages ago. ~w I left it for you. You are the map.'; if (i === 1) yield '~J There WERE only twenty!'; if (i === 2) yield '~s No. That one is yours. ~w You are the map. ~p Mine is the one above it.';
      const j = yield ['Why twenty-one?', '(Wait.)']; if (j === 1) yield '*~n He looks at his feet, and puts one of them on top of the other.';
      yield c.f.fin ? '~d You did the last page. I heard them say it.' : '~d You do all the pages, and you get all the stones. ~y And then you are finished.'; yield '~D Everybody who gets finished here goes on a boat. ~t I counted. Nine. ~y You have GOT a boat.';
      yield '~s So now you cannot be finished. ~t There is always one too many.';
      const k = yield ['Then I am not finished.', 'I will have to go one day.', '(Say nothing.)']; if (k === 0) yield '~J I know! I painted it!'; if (k === 1) yield '~t One day is not a day. ~p Pell has a calendar. It is not on there.'; if (k === 2) yield '*~w He waits as well. Then he checks that you are still holding the pebble.';
      if (c.f.bo === 1) yield '~w You said maps do not have people on them. ~p So I put a stone.'; if (c.f.bo === 0) yield '~w You never wrote "Bo" across the middle. I looked. ~p So I put a stone.';
      const m = yield ['I will keep it.', 'Hide it again. Somewhere harder.'];
      if (m === 0) { c.f.tale_stone = 1; yield '~s Then you have to write it down properly. ~p Twenty-one. Of twenty.'; yield '*~c You write it down properly.'; }
      else { c.f.tale_stone = 2; c.f.tale_map = 0; deed(c, 'hide_pebble'); yield '~O Harder? ~J How MUCH harder?'; yield '~s Turn round. ~! Do not count! ~j Counting is looking!'; yield '~w Come back when there is a map. ~t Good ones take three days.'; }
    } },
    { id: 'rail', who: 'yun', when: c => said(c, 'stone_peb1'), *say(c) {
      yield '~r You have been up my crane.'; const i = yield ['Bo climbs it.', 'It is a good crane.'];
      if (i === 0) { yield '~w Every morning, just after six. ~t So that is when I inspect it.'; const j = yield ['You could forbid it.', 'Does he know?']; yield j === 0 ? '~s Then he would do it at night. ~r I was seven here as well.' : '~w No. And you will not tell him. ~t He holds on best when he thinks that nobody is looking.'; }
      else { yield '~w It is. I inspect it every morning. ~t It is only a very small part of it that worries me.'; }
      yield '~n There is rope in the shed. ~r I have not asked anybody to do anything with it.'; deed(c, 'crane_rail');
    } },
    { id: 'rail2', who: 'yun', when: c => c.is('rail_up'), *say() { yield '~s There is a rope rail on that crane. I did not order a railing.'; yield '~w Thank whoever did.'; } },
    { id: 'rail3', who: 'bo', when: c => c.is('rail_up'), *say() { yield '~s Somebody put a rope on my crane. I do not need it.'; yield '~w I hold it anyway. ~t So that it does not feel left out.'; } },
    { id: 'gossip', who: 'pell', when: c => c.is('rail_up'), *say() { yield '~j Yun has bought thirty paces of rope. With her own money! ~r For the dock, she says.'; yield '~t The dock is MADE of rope.'; } },
    { id: 'kept', who: 'bo', again: 'turns', when: c => end(c, 'stone') === 1, *say(c) { yield ['~q Have you still got it? ~p Show me. ~w ...All right.', "~t I'm thinking of a twenty-two. ~s It is not ready.", '~j Did you write down that there are twenty-one? ~w Good. Then it is true.'][c.day % 3]; } },
    { id: 'next', who: 'bo', again: 'always', when: c => end(c, 'stone') === 2 && c.is('map_ready') && !c.is('pebble_held') && !given(c), *say(c) { const m = BO_MAPS[mapNo(c)]; c.f.tale_given = +(c.f.tale_map ?? 0) + 1; yield '~J It is READY.'; for (const l of m.give) yield l; deed(c, 'bo_map'); cue(c, 'paper'); } },
    ...BO_MAPS.map((m, n): Beat => ({ id: 'hid' + n, who: 'you', at: m.at, label: 'Look closer', again: 'always', when: c => end(c, 'stone') === 2 && mapNo(c) === n && given(c) && !c.is('pebble_held'), *say(c) { yield `*~c ${m.found}`; deed(c, 'take_pebble'); } })),
    { id: 'back', who: 'bo', again: 'always', when: c => end(c, 'stone') === 2 && c.is('pebble_held'), *say(c) { yield ['~O You found it AGAIN.', '~! Who told you? ~t Nobody? ~j Then you are really good!', '~q Was it too easy? ~s Say it was not too easy.', '~s I will have to go further out. ~w Not further than supper.'][mapNo(c)]; c.f.tale_map = +(c.f.tale_map ?? 0) + 1; deed(c, 'hide_pebble'); yield '~p Three days. ~s Do not look.'; } },
    { id: 'hid', who: 'bo', again: 'turns', when: c => end(c, 'stone') === 2 && !c.is('pebble_held'), *say(c) { yield c.is('map_ready') ? "~j Have you got it yet? ~s I'm not telling you. ~t It is not in the well." : '~s It is not ready. ~p It is going to be so hard.'; } },
  ],
  calls: [{ on: 'bo_odd', who: 'you', text: 'Chalk crosses on the ground, one after the other. Where they end, a small boy lies down flat.' }, { on: 'chalk', who: 'you', text: 'Press {use} when he lies flat. That is where his head is.' }, { on: 'paced', who: 'you', text: 'Thirty-five Bos. You have never measured anything so exactly.' }],
  note: c => end(c, 'stone') === 1 ? 'Ink stones: 21 of 20.' : end(c, 'stone') === 2 ? (c.is('pebble_held') ? 'I have the pebble again. Bo wants it back, so that he can lose it.' : c.is('map_ready') ? 'Bo has a new map. His north moves.' : 'Bo is hiding the stone again. I am not to look.') : c.is('pebble_held') ? 'A pebble with 21 on it, from the top of the cranes. Somebody small should see that I have it.' : said(c, 'stone_map') ? "Bo's map: from the well, 35 Bos down and 37 to the left, then up. The top of his paper is not my north. It has a pot on it." : c.f.w_stone_odd ? 'Bo lies down on the square, gets up, and lies down again where his head was. Why?' : 'Bo, by the well, says that there are twenty ink stones and that he has found none.',
};

const dock: Tale = {
  id: 'dock', title: 'It Has Not Been Stolen Once', people: ['zhan', 'pao', 'bo', 'yun'],
  places: { dock: [-79.6, 339.6], pontoon: [-64, 336], beacon: [-516.6, 295.4], pack: [-513.5, 298.5] },
  beats: [
    { id: 'ask', who: 'pao', when: c => c.is('sarge_down') && !c.is('watch') && end(c, 'dock') === 0, *say(c) {
      const met = c.f.t_zhan === 2 /* story.ts: he has been down there, and gone back up again */; yield met ? '~s I have inspected the corporal. ~t One dock, fourteen planks. ~d He is thin. ~q Does he eat?' : '~s You have been to the harbour. ~t There is a corporal there. ~q Does he eat?';
      const i = yield ['He guards the dock.', met ? 'Go and see him again.' : 'Go and see him.', 'He asks after you.'];
      if (i === 0) yield '~! Naturally he guards it! ~w I told him to. ~d I said, until I come back.'; if (i === 1) yield met ? '~s One does not inspect twice in a month. ~d It would look like worry. ~t I would have to be asked. By the garrison.' : '~s A sergeant does not visit. ~t I could inspect. ~s But I would have to be asked. By the garrison.'; if (i === 2) yield '~s He does not. ~d He would never dare. ~t ...What did he ask?';
      yield '~! Take a message! ~s "Corporal. Report."'; yield '~t That is all of it. ~w Say it as if it were longer.';
    } },
    { id: 'boots', who: 'you', at: [-513.5, 298.5], label: "Look at the sergeant's pack", when: c => c.is('sarge_down') && end(c, 'dock') === 0 && !c.is('watch'), *say() { yield '*~n A blanket, a tin cup, and a pair of army boots. They are too small for him.'; yield '*~t Somebody has polished them this morning. There is not a scratch on the soles.'; } },
    { id: 'boots2', who: 'pao', when: c => said(c, 'dock_boots') && end(c, 'dock') === 0 && !c.is('watch'), *say(c) { yield '~! Those are spare boots! ~s They are nobody\'s.'; const i = yield ['They are very clean.', 'They are very small.']; yield i === 0 ? '~w Leather dries out if you forget it. ~d So you do not forget it.' : '~t Yes. ~D He was nineteen.'; } },
    { id: 'message', who: 'zhan', when: c => said(c, 'dock_ask') && !c.is('watch') && !c.is('watch_over'), *say(c) {
      yield '*~n You say it: "Corporal. Report." You say it as if it were longer.'; yield '~! Sir! ~O From the sergeant? ~F Out loud?';
      yield `~! ${town(c)}, garrison of!`; yield '~s Dock, one. Planks, fourteen.'; if (c.page('harbour') === 'amend') yield '~F I am sorry about "Halfway". ~t It is very hard to shout.'; yield '~s The garrison is complete. ~d It is one. ~F You do not have to say the number.';
      const i = yield ['Go and tell him yourself.', 'He asked if you eat.'];
      if (i === 0) yield '~O And leave the dock? ~F With nobody on it?'; else yield '~W Did he? ~t ...What did you say? ~F Say that I eat.';
      yield '~d I was late for him once. The last march. I could not find my boots. ~y Somebody had to stay with the dock.';
      yield '~D He helped me look. ~w He looked longer than anybody.';
      if (said(c, 'dock_boots')) { const j = yield ['He has a pair of boots up there.', '(Say nothing.)']; if (j === 0) { yield '~O He FOUND them? ~J He must have gone back and looked!'; yield '~c That is just like him.'; c.f.t_dock_told = 1; } }
      yield* offerWatch(c);
    } },
    { id: 'offer', who: 'zhan', again: 'turns', when: c => said(c, 'dock_message') && !said(c, 'dock_agreed') && !c.is('watch') && !c.is('watch_over'), *say(c) { yield '~t I could go up there at night. In theory. ~s If there were two of me.'; yield* offerWatch(c); } },
    { id: 'dusk', who: 'zhan', again: 'always', when: c => said(c, 'dock_agreed') && !c.is('watch') && !c.is('watch_over'), *say() { yield '~s At dusk. ~F I have washed my neck. ~t Is there anything else you wash?'; } },
    { id: 'complete', who: 'pao', when: c => said(c, 'dock_message') && !c.is('watch') && !c.is('watch_over'), *say(c) {
      yield '~q Well? ~s What does he report?'; const i = yield ['"The garrison is complete."', 'There is only him.']; yield i === 0 ? '~s Complete. ~t How many is complete? ~d ...One. ~w Complete, then.' : '~D One. ~w And the dock is still there? ~d Then he did better than I did.';
      if (said(c, 'dock_agreed')) { yield '~O Tonight? ~! Tonight! ~F I have only the one cup.'; const j = yield ['Give him the cup.', 'He will bring his own.']; yield j === 0 ? '~t And I drink from the lid. ~s Yes. That is correct procedure.' : '~w He never had one. ~t He used mine.'; }
      else yield '~t If somebody took his watch for one night, he could walk up here. ~s And be inspected.';
    } },
    { id: 'count', who: 'you', at: [-64.5, 341], label: 'Count the planks', again: 'always', when: c => c.is('watch'), *say(c) {
      if (c.is('dock_adrift')) { yield '*~n Eight. Nine. Ten.'; yield '*~F You count again. There are ten. ~S The dock has been stolen.'; if (once(c, 'dock_gone')) { yield '*~t Out on the water, four planks and a mooring ring are leaving with the tide.';
        if (c.ally === 'tavik') yield '@tavik ~r It has not been stolen. It has gone out. ~p Shall we go and ask it to come in?'; if (c.ally === 'hanzei') yield `@hanzei ~s All my years with the ${X.imperial}, and nobody lost a dock. ~r You are the first.`; if (c.ally === 'dao') yield '@dao ~S The ring was screwed to a loose plank. ~y A loose PLANK.'; if (c.ally === 'wick') yield "@wick ~J I've got a hook! ~t I've been waiting for this since I was six."; } return; }
      yield '*~n You count the planks. Fourteen.'; if (once(c, 'dock_third')) yield '*~t The third one moves. A mooring ring is fixed to it, with one long screw and a great deal of hope.'; else yield '*~r Counting them again does not change it. You see why he does it, though.';
    } },
    { id: 'saucepan', who: 'bo', now: true, when: c => c.is('watch') && c.is('watch_left'), *say(c) {
      yield '~! HALT! ~p It is only me.'; yield "~s You went away. ~j So now I'm the garrison. I've got a saucepan."; const i = yield ['What is it for?', 'You should be in bed.', 'Is everything still here?'];
      yield i === 0 ? '~t For the thief. ~p Or for soup. It depends who comes.' : i === 1 ? '~s The garrison does not go to bed. ~t Yun said so.' : c.is('dock_adrift') ? '~F Not ALL of it. ~s I shouted "halt". ~d It did not know the word.' : '~j I hit the planks, and they are all in! ~t One of them is a bit out.';
      yield '*~n A few steps behind him Yun is leaning on a barrel.'; yield '@yun ~r I am off duty. ~w I am only standing here.'; yield '~w You can have it back now. ~s You have to say thank you to the saucepan.';
    } },
    { id: 'caught', who: 'zhan', again: 'always', when: c => c.is('watch'), *say(c) { if (once(c, 'dock_caught1')) { yield '~O You are here. ~q Who has the dock? ~F YOU are the dock!'; yield '@pao ~s Sit down, Corporal. It will be there. ~w Or it will not. Eat.'; return; } yield '~F I am not looking at you. ~s If I look at you I will have to ask.'; } },
    { id: 'caught2', who: 'pao', again: 'always', when: c => c.is('watch'), *say() { yield '~! Inspection in progress! ~w He has had four bowls. ~s I am inspecting the fifth.'; } },
    { id: 'report', who: 'zhan', when: c => c.is('watch_over') && end(c, 'dock') === 0, *say(c) {
      yield '~! Garrison relieved! ~q Report?';
      if (c.is('dock_adrift')) {
        yield '*~n He looks past you, and counts.'; yield '~O Ten. ~F Where is the end of the dock?'; const i = yield ['It went out with the tide.', 'It was there a moment ago.']; if (i === 1) yield '~D Yes. ~d It always was.';
        yield '~D Two years it was there, every morning. ~t And the first night that I am gone, it goes.'; yield '~W It never went while I was HERE.'; yield '*~c He stands up straighter than you have ever seen him stand.'; c.f.tale_dock = 1;
        yield '~p It will come back on the flood. Things do. ~s I will count it in.';
      } else {
        yield '~c Fourteen planks. Fourteen yesterday. ~t There is weed on TOP of this one.'; const seal = c.is('dock_seal'); if (seal) yield '~q And there is a heron-seal on that one. ~s It is saluting. ~t I am fairly sure.';
        const i = yield ['It was stolen. I got it back.', 'It must have rained.']; 
        if (i === 0) { c.f.tale_dock = 1; yield '~O Stolen? ~q The whole dock? ~P Then it was worth guarding.'; const j = yield ['It was only the tide.', 'They were very quick.']; yield j === 0 ? '~s The tide. ~w I will put that in the report. ~p It is a very large enemy.' : '~t They would be. ~s They have watched me for two years. ~W They waited until I was gone.'; }
        else { c.f.tale_dock = 2; yield '~t Seaweed? ~w Yes. ~s It can rain very hard, on the coast.'; yield '*~n He picks the weed off, and looks at it, and puts it in his pocket.'; }
      }
      yield '~w He inspected me. It took four hours. There was soup.'; yield '~t He asked to see my boots. ~D Then he gave me my boots.'; yield c.f.t_dock_told ? '*~d He is carrying them. "They were never lost," he says.' : '*~d He is carrying them. They are very clean. He has not put them on.';
      yield '~D He had them in his pack. ~y The whole time. While he was helping me look.'; const k = yield ['Why would he do that?', 'You were supposed to be late.', '(Say nothing.)'];
      if (k === 0) yield '~D I asked him that. ~d He said, "It was a bad road for good boots."'; if (k === 1) yield '~D Yes. ~d I have been ashamed of that for two years. ~t I do not know what to be instead.'; if (k === 2) yield '*~c You look at the water together. After a while he starts to count, very quietly.';
      deed(c, 'mend_plank'); yield '~s I am going up again, every second evening. ~w He says that my tiles are a disgrace.';
    } },
    { id: 'thirty', who: 'pao', when: c => end(c, 'dock') > 0 && !c.is('zhan_away'), *say(c) {
      yield '~s I have inspected the garrison. ~w It is too thin, and its buttons are a disgrace.'; yield '~d The order said thirty men, up that road. ~D I took twenty-nine.';
      const i = yield ['You hid his boots.', 'How many came down?']; if (i === 0) { yield '~w One pair I could hide. ~D I did not think of the others until we were on the road.'; } else { yield '*~D He turns a tile over, and turns it back.'; yield '~d It was the only good order I gave that year. ~w And I did not give it. I put it in a pack.'; }
      yield* passRoad(c); yield '~t He laughed, at the end of the evening. ~w He has a very stupid laugh. ~c I had forgotten.';
    } },
    { id: 'road', who: 'pao', when: c => end(c, 'dock') > 0 && said(c, 'dock_thirty') && c.ally === 'hanzei' && !said(c, 'dock_pass'), say: passRoad },
    { id: 'tiles', who: 'pao', again: 'always', when: c => end(c, 'dock') > 0 && c.is('zhan_away'), *say(c) { yield ['~! Quiet! ~s The corporal is thinking. ~r It is his third time today.', '~r He plays like a man defending a dock.', '~s We play for buttons. ~w He owes me his whole coat.'][c.day % 3]; if (once(c, 'dock_tiles1')) yield '@zhan ~F Who has the dock? ~p Yun has the dock. ~t She says that she is inspecting it.'; } },
    { id: 'tiles2', who: 'zhan', again: 'always', when: c => end(c, 'dock') > 0 && c.is('zhan_away'), *say(c) { yield ['~p I have lost nine times. ~w He says that it is a tactic.', '~t Do you know, you cannot see the dock from here. ~c I have stopped looking. Nearly.', '~w He keeps the good cup for me. ~s He says it is the bad cup.'][c.day % 3]; } },
    { id: 'after', who: 'zhan', again: 'turns', when: c => end(c, 'dock') > 0 && !c.is('zhan_away'), *say(c) {
      if (c.f.fin && once(c, 'dock_sea')) { yield '~w He is going to see the sea from the other side. ~t He asked if I have boots for it.'; yield '~W I have.'; return; }
      yield [end(c, 'dock') === 1 ? '~c Fourteen. ~p It has been stolen once. ~w I got it back. The garrison did, I mean. You did.' : '~c Fourteen. ~t I looked it up. It has never rained seaweed. ~w Thank you, though.', '~p I wear them on Sundays. ~t The boots. ~w They squeak. He says that is how you know they are honest.'][c.day % 2];
    } },
  ],
  calls: [{ on: 'watch_dusk', who: 'zhan', text: 'If anybody comes, say "Halt". Then say sorry. It works every time.' }, { on: 'watch_creak', who: 'you', text: 'Something creaks. It is the third plank. It always is.' }, { on: 'dock_goes', who: 'you', text: 'One long screw comes out of one wet plank, without any hurry.' }, { on: 'dock_back', who: 'you', text: 'Fourteen.' }],
  note: c => end(c, 'dock') > 0 ? 'The garrison takes every second evening off. The dock has noticed.' : c.is('watch') ? (c.is('dock_adrift') ? 'The end of the dock is out in the bay. Hook, ice or wind; or wait for the flood to bring it home.' : 'My watch, until first light. Fourteen planks. Mind the third. High water comes before dawn.') : c.is('watch_over') ? 'Zhan is back at the dock. He will want a report.' : said(c, 'dock_agreed') ? "Zhan goes up to the beacon at dusk. I have the dock tonight." : said(c, 'dock_message') ? 'The sergeant asks if the corporal eats. The corporal will not leave the dock. Somebody could take his watch.' : said(c, 'dock_ask') ? 'A message for Corporal Zhan, from the beacon: "Corporal. Report." To be said as if it were longer.' : 'Two soldiers still on guard, one at the dock and one at the beacon.',
};
/** What the last march was drawn on. Heard once, only with the man who may have drawn it. */
function* passRoad(c: TC): Generator<Y, void, any> { if (c.ally !== 'hanzei' || !once(c, 'dock_pass')) return; yield `~S That one drew maps for the ${X.imperial}. ~s The road up to the pass. ~D Was it on yours?`; yield '@hanzei ~D It was marked "clear".'; yield '*~d Nobody says anything. After a while the sergeant pours something into the lid of a tin, and holds it out.'; yield '@hanzei ~d Thank you.'; }
function* offerWatch(c: TC): Generator<Y, void, any> {
  yield '~t Somebody would have to be the garrison.'; const i = yield ['I will take your watch.', 'Not tonight.']; if (i !== 0) { yield '~w No. ~p It is a lot to ask. It is a very long dock.'; return; }
  yield '~O You? ~s Do you have experience?'; const j = yield ['I look at things for a living.', 'What do I have to do?']; yield j === 0 ? '~t That is most of it. ~p That is all of it, really.' : '~s You stand here, and you count it. ~w You do not have to talk to it. I do.';
  c.f.t_dock_agreed = 1; deed(c, 'watch'); yield '~! At dusk, then! ~s Until first light. ~F Do not lean on it.';
}

const bell: Tale = {
  id: 'bell', title: 'Fifteen Minutes', people: ['noro', 'ommi'],
  places: { stub: [154.5, 543.4], step: [149.3, 544.3], finger: [98, 300], post: [110, 318], steeple: [20, 404, 6.2], bell: [20, 404, 8], weight: [22.7, 405, 6], edge: [19.5, 403.5, 6.3], ledge: [18.4, 402.2, 1] },
  beats: [
    { id: 'mind', who: 'noro', when: c => c.is('bell_late') && !said(c, 'bell_pup1'), *say(c) {
      yield '~t Low water, eleven twenty-four. Bell, eleven thirty-nine. I have put that down.'; yield '~y Fifteen minutes. Three ebbs running. ~D Forty years, and I think it is me.';
      yield* asks([['Perhaps the bell is wrong.', ['~s The bell hangs from the water. ~d Water does not get old.', '~t It mutters in between, these days. Very softly. ~y I had put that down to me as well.']], ['Perhaps the sea is late.', ['~r I have considered it. ~t I have forty years of it in these books. It has not been late once.']], ['Why would it be you?', ['~d My father had this lamp before me. ~D He lost the minutes first. Then the days.', '~y Then he asked me who I was. He was very polite about it.']]], 'Show me the log.');
      yield '*~n Nine pages back, the bell is two minutes late. Then four. Then seven. The last three entries are all fifteen.'; yield '~s A log wants two witnesses. ~w I have one. It is me.';
      if (c.is('post_seen')) { const i = yield ['You have two. I stood at the tide post.', 'What do you need?']; if (i === 0) { c.f.t_bell_witness = 1; yield '*~w He writes it down. It takes him some time. He blots it twice.'; yield '~c Second witness. ~w Good. ~t Then it is something in the steeple. ~n Somebody would have to look.'; return; } }
      yield "~n There is a tide post under Ommi's pole. It tips when the sea turns. ~s It has never heard of the bell."; yield '~t Stand by it at low water. Eleven twenty-four, morning or night. ~F Then count until you hear something.'; yield '~n If it is not me, then it is something up in the steeple. ~t Somebody would have to look.';
    } },
    { id: 'mind2', who: 'noro', again: 'turns', when: c => c.is('bell_late') && said(c, 'bell_mind') && !c.is('post_seen'), *say(c) { yield ['~y Wind south. Bell late. ~d Or I am.', '~n Eleven twenty-four. By the post, under the pole. ~t I would go myself. I would like it to be somebody else.'][c.day % 2]; } },
    { id: 'post', who: 'you', at: [110, 318], label: 'Look at the tide post', again: 'always', when: c => end(c, 'bell') === 0, *say(c) {
      if (c.is('post_seen')) { yield '*~n The arm went over at eleven twenty-four. The bell rang at eleven thirty-nine.'; if (once(c, 'bell_post1')) { yield '*~w You stood between them and counted. He is right. The bell is late.'; cue(c, 'spire'); yield '*~n Out on the flats stands the steeple. Whatever is the matter with the bell is up there.'; if (c.ally === 'tavik') yield '@tavik ~s A late bell is worse than no bell. ~d You believe it.'; if (c.ally === 'hanzei') yield '@hanzei ~t Fifteen minutes. ~w It is good to meet a mistake that nobody ordered.'; } return; }
      yield c.is('tide_in') ? '*~n A float in a cage, and a wooden arm. The arm points at the sea, so the water is coming in.' : '*~n A float in a cage, and a wooden arm. The arm points at the land, so the water is still going out.'; yield '*~t At low water it will tip over. Nobody has painted a number on it. It does not need one.'; const i = yield ['(Wait here until it tips.)', '(Come back later.)']; if (i === 0) deed(c, 'wait_turn');
    } },
    { id: 'ommi', who: 'ommi', when: c => c.is('bell_late') && !said(c, 'bell_ask') && (said(c, 'bell_mind') || said(c, 'bell_told') || c.is('post_seen')), *say(c) {
      yield '~r He thinks that it is his head. ~s It is not his head.'; yield* asks([['You knew?', ['~s I row past that bell. Three weeks ago I touched mud where there is no mud. ~n So I stopped listening to it.', '~w He lights his lamp at the turn. I go by him.']], ['And if he is wrong?', ['~r Then we are wrong together.']], ['Have you told him?', ['~S Me? ~r He would write it down. "Ommi says that I am right." ~y He would put it in a frame.']]], 'People walk by that bell.');
      const p = c.page('flats'); yield p === 'publish' ? '~D Thirty carts walk by that bell now. ~s Fifteen minutes is a cart and a half.' : p === 'amend' ? '~s They read the tables, and then they hear the bell. The two do not agree. ~d They believe the bell. It is louder.' : p === 'seal' ? '~s Only our own. ~d I know all their names. That does not make it better.' : '~s They do. ~d I go up and down and shout. I am too old to be a bell.';
      if (said(c, 'bell_pup1')) yield* seal(c); else yield '~n It is something up in the steeple. ~r I do not climb. You look as if you climb.';
    } },
    { id: 'seal', who: 'ommi', when: c => c.is('bell_late') && said(c, 'bell_ommi') && said(c, 'bell_pup1') && !said(c, 'bell_shown') && !said(c, 'bell_ask') && end(c, 'bell') === 0, *say(c) { yield* seal(c); } },
    { id: 'still', who: 'ommi', again: 'turns', when: c => c.is('bell_late') && said(c, 'bell_shown') && !said(c, 'bell_offer') && !said(c, 'bell_ask') && end(c, 'bell') === 0, *say(c) { yield '~r It is still up there. ~s I went by this morning. It snores.'; yield* stay(c); } },
    { id: 'offered', who: 'ommi', again: 'turns', when: c => c.is('bell_late') && said(c, 'bell_offer') && end(c, 'bell') === 0, *say() { yield '~q Has he said anything? ~r Not that I am waiting.'; } },
    { id: 'witness', who: 'noro', when: c => second(c) && !said(c, 'bell_pup1'), *say(c) {
      yield* counted(c); yield '~s Then what is the matter with the bell? ~t It is only a weight on a chain. ~n Somebody would have to look.';
    } },
    { id: 'pup', who: 'you', at: [22.7, 405, 6], label: 'Look at the bell weight', again: 'always', when: c => c.is('bell_late') && !c.is('mother') && !c.is('pup_down'), *say(c) {
      if (once(c, 'bell_pup1')) {
        yield '*~n The weight hangs on its chain, out over the water. On it, round as a loaf, a heron-seal pup is asleep.'; yield '*~c Its beak is tucked under its flipper. It is a good deal bigger than the weight.';
        if (c.ally === 'dao') yield '@dao ~w I have built on worse foundations.'; if (c.ally === 'tavik') yield '@tavik ~c My aunt had one in the boat shed. ~r It was never next to a thing. It was always on it.'; if (c.ally === 'hanzei') yield '@hanzei ~W A mistake with a beak. ~r I have only ever met the other kind.'; if (c.ally === 'wick') yield "@wick ~J Can we... ~y No. I know. ~d It's got a job.";
      } else { cue(c, 'mumble'); yield '*~n It is still asleep. It turns round, once, and above you the bell says something very softly.'; }
      const i = yield ['(Hold out your hand.)', '(Ring the bell. That will wake it.)', '(Leave it alone.)'];
      if (i === 2) { yield '*~n You leave it alone. It is very good at being left alone.'; return; }
      if (i === 1) { cue(c, 'bell'); deed(c, 'ring_bell'); yield '*~! It is a very loud bell.'; cue(c, 'close'); yield '*~n The pup opens one eye. It has heard it before. It closes the eye.'; cue(c, 'shut'); cue(c, 'far'); yield '*~F Far off, along the edge of the mud, small figures begin to run.'; return; }
      cue(c, 'close'); yield '*~n It opens one eye. It does not move.'; const j = yield ['(Keep still.)', '(Look at something else.)', '(Pick it up.)'];
      if (j === 0) { yield '*~n It keeps still as well. It is better at it than you are.'; return; }
      if (j === 2) { cue(c, 'held'); cue(c, 'wide'); yield '*~f It is mostly beak. You put it down again.'; deed(c, 'wake_mother'); cue(c, 'over'); yield '*~g Below you, on the only way down, something large breathes out.'; return; }
      cue(c, 'shut'); cue(c, 'sea'); yield '*~n You look at the sea for a while, as if you had come up for the view.'; cue(c, 'boot'); yield '*~c Something wet is standing on your boot.';
      const k = yield ['(Lead it down to the water.)', '(Let it go back to sleep.)'];
      if (k === 1) { cue(c, 'back'); cue(c, 'wide'); yield '*~n It climbs back onto the weight, turns round twice, and is a loaf again.'; return; }
      yield '*~n You go first, down the ledges. You do not look round. ~w It seems to be that kind of friendship.'; deed(c, 'lead_pup');
    } },
    { id: 'down', who: 'you', at: [18.4, 402.2, 1], label: 'Look at the pup', again: 'always', when: c => c.is('pup_down'), *say(c) {
      yield '*~w It has come down behind you, one ledge at a time. It looks at the sea as if it were new.'; deed(c, 'coax_pup'); cue(c, 'gone'); if (end(c, 'bell') === 0) c.f.tale_bell = 1; yield '*~n Then it is gone. Above you the chain moves, and is a little lighter.';
    } },
    { id: 'mother', who: 'you', at: [19.5, 403.5, 6.3], label: 'Look over the edge', again: 'always', when: c => c.is('mother'), *say(c) {
      yield '*~n The mother. She lies across the whole ledge. She has a neck, and she is using it to look at you.';
      const i = yield ['(Apologise.)', '(Wait for the ebb.)', '(Jump.)']; yield i === 0 ? '*~r She has heard apologies before. She will think about it until the next ebb.' : i === 1 ? '*~n She waits too. The pup sleeps. It is not a bad afternoon, all in all.' : '*~r She watches you go past. She does not seem to think much of it.'; if (i === 1) deed(c, 'wait_ebb'); if (i === 2) return;
      if (c.ally === 'wick' && once(c, 'bell_mum')) yield "@wick ~r My mum looks like that when I've been on the roof.";
    } },
    { id: 'rung', who: 'ommi', again: 'always', when: c => c.is('bell_rung') && c.f.tale_rung !== c.day, *say(c) { c.f.tale_rung = c.day; if (once(c, 'bell_rang')) { yield '~S It is not a toy. It is barely a bell.'; yield '~s I had nine people on the mud. They ran. ~y One of them was carrying a stove.'; return; } yield '~s Again. ~y They still ran. ~D One day they will not. You see?'; } },
    { id: 'told', who: 'noro', when: c => c.is('bell_late') && said(c, 'bell_pup1'), *say(c) {
      if (!said(c, 'bell_mind')) yield '~t My bell is fifteen minutes late. I had begun to think that it was me.';
      if (second(c)) { yield* counted(c); yield '~s Then what is the matter with the bell? ~q You have been up there?'; } else yield '~q You have been up there? ~F What is it?'; const i = yield ['A heron-seal is asleep on the weight.', 'It is not you.'];
      if (i === 1) { yield '~D No? ~d ...Say what it is, all the same. I would like to have a word for it.'; yield '*~n You tell him about the heron-seal.'; }
      yield '~O A pup? ~q How big?'; yield '*~n You show him with your hands. He runs his finger down nine pages, from the two to the fifteen.'; yield '~W It has been eating well.';
      if (said(c, 'bell_offer')) yield* deal(c); else yield* nine(c);
    } },
    { id: 'deal', who: 'noro', when: c => c.is('bell_late') && said(c, 'bell_told') && said(c, 'bell_offer') && end(c, 'bell') === 0, *say(c) { yield '~t Fifteen and a half, this morning. ~w It has had breakfast.'; yield* deal(c); } },
    { id: 'nine', who: 'noro', again: 'turns', when: c => c.is('bell_late') && said(c, 'bell_told') && end(c, 'bell') === 0 && !said(c, 'bell_ask') && !said(c, 'bell_offer'), *say(c) { yield '~t Fifteen and three quarters. ~w It has had supper as well.'; yield* nine(c); } },
    { id: 'lamp', who: 'ommi', when: c => said(c, 'bell_ask') && c.is('bell_late') && end(c, 'bell') === 0, *say(c) {
      if (!said(c, 'bell_ommi')) { yield '~r He thinks that it is his head. ~s It is not his head. ~w I go by his lamp. I have for years.'; }
      yield '*~n You ask her to light the Finger at every true low water, for ten days.'; yield '~q At night? ~S Every night? ~r For a seal.';
      const i = yield ['For the people on the mud.', 'He says that it is navigation.', 'For him.'];
      if (i === 0) yield '~s That is the right answer. ~r It is not the true one.'; if (i === 1) yield '~r Navigation. ~p Is that what he called it?'; if (i === 2) yield '~S Do not be clever. ~y I have a ferry to run.';
      yield '~w ...What time does he want it?'; c.f.tale_bell = 2; deed(c, 'two_lamps'); yield '~n Eleven twenty-four. ~r I knew that.'; yield '~n That rope opens the shutter. ~s You do the first night. ~r I want to see whether he is awake.';
    } },
    { id: 'night', who: 'you', at: [98, 300], label: 'Wait for the lamps', again: 'always', when: c => end(c, 'bell') === 2, *say(c) { yield* nights(c, '*~n A second lamp hangs at the top of the pole. The pulley has been oiled.', '*~n The lamp hangs ready. There is oil on the pulley, and a cushion on the lowest step.'); } },
    { id: 'night_s', who: 'you', at: [149.3, 544.3], label: 'Wait for the lamps', again: 'always', when: c => end(c, 'bell') === 2, *say(c) { yield* nights(c, '*~n A cord comes out beside the door, with a knot in it. The knot was tied for a small hand, once.', '*~n The cord hangs ready. There is a new knot in it, a little higher up.'); } },
    { id: 'red', who: 'noro', when: c => end(c, 'bell') === 1 && !c.is('bell_late'), *say(c) {
      if (!said(c, 'bell_told')) { yield c.is('bell_right') ? '~O Eleven twenty-four. And the bell, eleven twenty-four! ~q Was that you? ~t What was it?' : '~n Wet to the knee, and one white hair on the sleeve. ~q You have been up there? ~t What was it?'; yield '*~n You tell him about the heron-seal. He asks how big. You show him with your hands.'; }
      if (!c.is('bell_right')) yield "~t Then it will be eleven twenty-four, and the bell with it. ~w I shall not need to listen. ~c I shall listen.";
      yield '~c I have put down fifteen minutes that did not happen. ~w In red. ~t Red is people.'; yield '~p It was somebody.';
    } },
    { id: 'right', who: 'ommi', when: c => end(c, 'bell') === 1 && !c.is('bell_late'), *say(c) { yield c.is('bell_right') ? '~n Bell is right again.' : '~n A heron-seal went by my boat. Small one. ~s So that was your bell.'; yield '~r I still go by his lamp. ~s You do not have to mention it.'; } },
    { id: 'sent_n', who: 'noro', when: c => end(c, 'bell') === 2 && NUM(c, 'p') !== '', *say(c) {
      yield `~t ${NUM(c, 'p')} flashes from the pole, the first night. ~q What is ${NUM(c, 'p').toLowerCase()}? ~w She does two.`; const i = yield ['That was me.', 'Perhaps she was in a good mood.']; if (i === 0) yield '~c I have put down "visitor". ~w It is the first one in the book.'; else { yield '~D Is that how one tells? ~t Then I have a good many years to look through again.'; yield '*~w He goes back a few pages.'; }
    } },
    { id: 'sent_o', who: 'ommi', when: c => end(c, 'bell') === 2 && NUM(c, 's') !== '', *say(c) {
      yield `~q ${NUM(c, 's')} flashes, the first night? ~r He does not do ${NUM(c, 's').toLowerCase()}.`; const i = yield ['That was me.', 'He was excited.']; yield i === 0 ? '~r I thought so. ~s It had an accent.' : '~S He was not. ~y ...Was he?';
    } },
    { id: 'dur_n', who: 'noro', again: 'turns', when: c => end(c, 'bell') === 2 && !c.is('ten_days'), *say(c) { yield ['~p Finger lit at eleven twenty-four. To the minute. ~t I answered. One does not have to answer. ~s It is navigation.', '~w She is four seconds early. ~c I have not put that down.', '~t I put the lamp up and down twice, last night. ~F I do not know why. It is not a signal.'][c.day % 3]; } },
    { id: 'dur_o', who: 'ommi', again: 'turns', when: c => end(c, 'bell') === 2 && !c.is('ten_days'), *say(c) {
      if (once(c, 'bell_twice')) { yield '~r He answers, you know. With his lamp. ~s Last night he did it twice. ~q What is twice?'; const i = yield ['Good night, I think.', 'You could row over and ask him.']; yield i === 0 ? '~y ...Is it. ~w Then he will want it back.' : '~S And say what? ~r I have not been out there in six years. ~t I would need a passenger.'; return; }
      yield ['~n Nine carters crossed by my lamp last night. ~r Not one of them paid for it.', '~c Twice. ~s I do not want to talk about it.'][c.day % 2];
    } },
    { id: 'red2', who: 'noro', when: c => end(c, 'bell') === 2 && c.is('ten_days'), *say(c) { yield '~n Bell, eleven twenty-four. It has swum. ~t So we do not need the lamps now.'; yield '~w She lit hers last night. ~p So I answered. One would not like to be rude.'; yield '~c I have put down ten nights in red. ~t I was not sure whose. ~w I put both.'; if (!said(c, 'bell_pays')) yield '~n It went north with the ebb, by the way. ~r Towards her boat.'; } },
    { id: 'pays', who: 'ommi', when: c => end(c, 'bell') === 2 && c.is('ten_days'), *say() { yield '~r There is a heron-seal behind my boat. All day. It does not pay.'; yield '~s I told it, ferry is a copper. ~p It brought me a fish. ~c I gave it change.'; } },
    { id: 'long_n', who: 'noro', again: 'turns', when: c => end(c, 'bell') > 0 && c.is('bell_right') && said(c, end(c, 'bell') === 1 ? 'bell_red' : 'bell_red2'), *say(c) { yield end(c, 'bell') === 2 ? ['~p Three times, last night. ~t There is no three. ~w I looked it up.', '~n Bell right. Lamp right. ~c I have started a second book. It is for the lamps.'][c.day % 2] : ['~n Bell right to the minute. ~w So am I. I have put that down.', '~t There were two of them on the step this morning. ~r The small one was the rude one.'][c.day % 2]; } },
  ],
  calls: [{ on: 'post_tips', who: 'you', text: 'The arm tips over. The sea has turned. There is no bell.' }, { on: 'pup_waits', who: 'you', text: 'It sits quite still. It will not come while you look at it.' }, { on: 'lamps_meet', who: 'you', text: 'A light on the pole. A moment later, a light at the Stub. Then both, for as long as it takes.' }, { on: 'shutter', who: 'you', text: 'Low water. Hold {use}, and the lamp shines for as long as you do.' }, { on: 'lamp_answers', who: 'you', text: 'The other shore says the same.' }, { on: 'odd_stroke', who: 'you', text: 'One soft stroke, out in the drowned steeple. It is not low water.' }],
  note: c => end(c, 'bell') === 1 ? 'Low Water Bell is right again. Fifteen minutes, entered in red.' : end(c, 'bell') === 2 ? (c.is('ten_days') ? (said(c, 'bell_red2') || said(c, 'bell_pays') ? 'The bell is right again. The lamps go on anyway. It is navigation.' : 'The bell is right again, and the pup has swum. Noro has something to enter, and Ommi has something behind her boat.') : 'Ten nights: the pole is lit at true low water, and the Stub answers. The pup sleeps on. One can wait for the lamps at either.') : said(c, 'bell_offer') ? 'Ommi would light her pole at every true low water, until the pup can swim, if Noro answered from the Stub. Somebody has to ask him.' : said(c, 'bell_ask') ? 'Noro would leave the pup where it is, if somebody gave the true minute from the shore. Somebody is Ommi.' : said(c, 'bell_pup1') ? 'A heron-seal pup is asleep on the bell weight, up in the steeple. Ommi will want to know, over at her pole. Noro even more, at the Stub.' : c.is('post_seen') ? 'The bell is fifteen minutes behind the sea. Something is the matter up in the steeple. There are ledges, on the side of the land.' : said(c, 'bell_mind') ? 'Be at the tide post under Ommi\'s pole at low water: 11:24, morning or night. Watch the arm, then listen.' : c.f.w_bell_odd ? 'Low Water Bell says something, now and then, when it is not low water. It hangs in the drowned steeple, on the flats.' : 'Low Water Bell rings when the sea turns. Or it used to.',
};
/** You stood at the post, he has asked, and he has not heard it yet. */ const second = (c: TC) => c.is('post_seen') && c.is('bell_late') && said(c, 'bell_mind') && !said(c, 'bell_witness');
function* counted(c: TC): Generator<Y, void, any> {
  yield '~q Well? ~F No. Wait. I will sit down first.'; const i = yield said(c, 'bell_ommi') ? ['You are right. The bell is late.', 'Ommi says that it is not your head.'] : ['You are right. The bell is late.', 'Fifteen minutes. I counted.']; c.f.t_bell_witness = 1;
  if (said(c, 'bell_ommi') && i === 1) { yield '~O Ommi said that? ~t That I was right? ~q At what time did she say it?'; yield '*~c He writes that down as well.'; } else { yield '*~w He writes it down. It takes him some time. He blots it twice.'; yield '~c Second witness. ~w Good. ~d That is very good.'; }
}
/** Ommi hears what it is, and says what she could do. */
function* seal(c: TC): Generator<Y, void, any> { c.f.t_bell_shown = 1; yield '~q And you have been up there. ~r Well?'; yield '*~n You show her with your hands.'; yield '~S A seal. ~r Fifteen minutes of seal.'; if (!said(c, 'bell_ask')) yield* stay(c); }
function* stay(c: TC): Generator<Y, void, any> {
  yield '~s It cannot stay there. ~d A quarter of an hour is a long way, on mud.'; const i = yield ['I will bring it down.', 'Could it stay until it can swim?']; if (i === 0) { yield '~n Go first, and do not look round. ~r Nobody likes to be fetched.'; return; }
  yield '~r Ten days, then. ~s And every night somebody has to show the true minute, with a light. High up.'; yield '*~n She looks at her pole. Then she looks at it for a while longer.'; const j = yield ['You have a pole.', 'Then I will bring it down.']; if (j !== 0) { yield '~n Go first. ~r Do not look round.'; return; }
  c.f.t_bell_offer = 1; yield '~s One light is somebody with a lamp. ~n Two are a signal. ~r He would have to answer.'; yield '~s Ask him. ~r Say that it is navigation. ~p He likes that word.';
}
/** Noro hears what she could do, and hands you the cord. */
function* deal(c: TC): Generator<Y, void, any> {
  yield '*~n You tell him about the pole, and ten nights, and two lights.'; yield '~F Every night? ~O At eleven twenty-four? ~q She said that?'; const i = yield ['She says that it is navigation.', 'She wants an answer.']; yield i === 0 ? '~p It is. ~t That is exactly what it is.' : '~F From me? ~t I have a lamp. ~w I have quite a large one.';
  c.f.tale_bell = 2; deed(c, 'two_lamps'); yield '~n There is a cord by the door. ~w You do the lamp, the first night. ~c I will do the writing.';
}
/** Two places to wait for the lamps, one on each shore. */
function* nights(c: TC, first: string, then: string): Generator<Y, void, any> {
  const been = said(c, 'bell_lamps'), over = c.is('ten_days'), long = been && !over; yield over ? '*~n The lamp hangs ready. The bell is right again, and nobody has taken the lamp down.' : been ? then : first;
  const i = yield long ? ['(Wait for low water, tonight.)', '(Stay until the pup can swim.)', '(Another time.)'] : ['(Wait for low water, tonight.)', '(Another time.)']; if (i === 0) { c.f.t_bell_lamps = 1; deed(c, 'wait_lamps'); } if (long && i === 1) deed(c, 'stay_ten');
}
/** How many flashes you sent, the first night: `p` from the pole, `s` from the Stub. Two is what was agreed, and nobody says a word about it. */
const NUM = (c: TC, from: 'p' | 's') => ['', '', '', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'][+(c.f['w_bell_sent_' + from] ?? 0)] ?? '';
/** Fetch it down, or leave it until it can swim. */
function* nine(c: TC): Generator<Y, void, any> {
  yield '~d It will have to come off. ~s People walk by that bell.'; const i = yield ['I will bring it down.', 'Could it stay until it can swim?']; if (i === 0) { yield '~n Gently. ~t They do not like to be looked at. ~w I understand that.'; return; }
  yield '~t Ten days, at that age. ~F Ten days of wrong bell. ~s Somebody would have to show the true minute, with a light.';
  const j = yield ['Ommi has a pole.', 'Then I will bring it down.']; if (j !== 0) { yield '~n Gently. ~w Do not look at it.'; return; }
  yield '~r Ommi thinks that writing things down is an illness.'; c.f.t_bell_ask = 1; yield '~t ...Ask her. ~s Say that it is navigation.';
}

/** They have taken Suri (`taken` in story.ts, below nothing once it has been said). There are ten of the crew now, the ladder still has eleven rungs, and nobody on that ship makes a joke of it. */
const ten = (c: TC) => Number(c.f.taken ?? 0) < 0;
const knock: Tale = {
  id: 'knock', title: 'Something Knocking', people: ['jin', 'sool', 'ruyen'],
  places: { galley: [-417, 372], hatch: [-440, 400, 1.2], bilge: [-440, 400, -0.7], mouth: [-361.5, 388, -0.5], chart_table: [-45.2, 349.3] },
  beats: [
    { id: 'ask', who: 'jin', when: c => !c.is('bilge_dry') && !c.is('sea_shut_in') && !c.is('roll_held'), *say(c) {
      yield '~q Do you sleep well? ~w I am asking everybody.'; const i = yield ['Fairly well.', 'Not next to those boilers.', 'Do you?']; yield i === 0 ? '~w That is good. ~y I remember it.' : i === 1 ? '~t It is not the boilers. ~y I know the boilers.' : '~y No.';
      if (ten(c)) yield '~r There is something under them. It knocks, at every high water. ~y Eleven knocks. ~D There are ten of us now.'; else { yield '~r There is something under them. It knocks, at every high water. ~y Eleven knocks. ~d There are eleven of us.'; yield '~F I can count. That is the trouble.'; }
      yield '~d That is how they called the watch here. On the pipe, one knock a man.'; yield '~D My feet are on the floor before I am awake.';
      const p = c.page('magpie'); if (p === 'publish') yield '~w Two men came and asked for me by name. ~r This one only knows the number.'; if (p === 'seal') yield '~w Nobody can find us now. ~y It can.'; if (p === 'amend' && !ten(c)) yield '~w We have two doors now. ~y It does not use either of them.';
      yield* asks([['Have you looked?', ['~w I said "hello". ~d It seemed polite. ~r It knocked eleven times.']], ['What is under the boilers?', ['~n The bilge. It fills and it empties. I pump it out, and it comes back. ~t The sea is seventy steps away.', '~r I tip the old noodles down there. It has never complained.']]], 'When is high water?');
      yield '~n Half past five. In the morning, and again before supper. ~r The bowls hear it first.'; if (ten(c)) yield '~d I count along. ~D At ten I stop. It does not.';
    } },
    { id: 'ask2', who: 'jin', again: 'turns', when: c => said(c, 'knock_ask') && !c.is('bilge_dry') && !c.is('sea_shut_in') && !c.is('roll_held'), *say(c) {
      if (c.is('heard_knocks') && once(c, 'knock_heard')) { yield '~q You heard it? ~t All eleven? ~w Good. ~y I mean, it is not good.'; yield '~w I thought that it might only be for me.'; return; }
      if (ten(c) && c.day % 3 !== 2) { yield '~d I still put out eleven bowls. ~y Then I put one back.'; return; }
      yield ['~y I put salt in the soup twice. ~r They asked for more of it.', '~w I have told it that the war is over. ~r It is not the first to be told.', '~t The bilge was warm this morning. And it smelled of the creek. ~y I only noticed.'][c.day % 3];
    } },
    { id: 'sool', who: 'sool', when: c => said(c, 'knock_ask') && !c.is('bilge_dry') && !c.is('sea_shut_in'), *say(c) {
      if (ten(c)) { yield '~d He walks up and down at night, my dear. Very quietly, so that I will not hear. ~y That is what I hear.'; yield '~D It is not only the knocking. ~d But the knocking one could stop.'; return; }
      yield '~j A ghost? What ghost? ~s Who said a ghost? ~q Would people pay for a ghost?'; const i = yield ['Jin is not sleeping.', 'Probably.']; yield i === 0 ? '~d I know, my dear. ~y He walks up and down very quietly, so that I will not hear. That is what I hear.' : '~t How much? ~d ...No. No. ~s He has not slept for a month. I am a businesswoman, not a crab.';
      yield '~w Make it stop. ~r I will not ask what it was. I will only ask if it is for sale.';
    } },
    { id: 'hatch', who: 'you', at: [-440, 400, 1.2], label: 'Look down the hatch', again: 'always', when: c => !c.is('bilge_dry') && !c.is('roll_held'), *say(c) {
      if (c.is('sea_shut_in')) { yield '*~n Black water, quite still, with nowhere to go. Something rolls about in it.'; yield '*~F Knock. Knock. Knock. It does not need the tide any more. ~t It only stops to begin.'; return; }
      yield c.is('heard_knocks') ? '*~n Black water, a long way down. When it rises, something rolls over in the dark, and you count, although you know.' : '*~n Black water, a long way down. It moves a little, like something breathing.';
      if (!once(c, 'knock_hat1')) return; yield '*~t It smells of the creek, and of soup.';
      if (c.ally === 'tavik') yield '@tavik ~t That is tide. ~w But it is late. It has come a long way through something narrow.'; if (c.ally === 'dao') yield '@dao ~s There is a pipe. ~r There is always a pipe.'; if (c.ally === 'wick') yield "@wick ~F I'm not scared. ~y I'll hold the rope. ~s From up here."; if (c.ally === 'hanzei') yield '@hanzei ~d I drew this coast for ships like her. ~t I never thought about who was under the floor.';
    } },
    { id: 'mouth', who: 'you', at: [-361.5, 388], label: 'Look at the bank', again: 'always', when: c => !c.is('pipe_shut') && !c.is('bilge_dry'), *say(c) {
      if (!c.is('low_water')) { yield '*~n Bubbles come up beside the bank, in a neat row. They smell of soup.'; yield '*~t Whatever they come out of is under water now.'; return; }
      yield '*~n An iron pipe sticks out of the mud, as wide as a bucket. It points at the ship.'; yield '*~c A lantern crab is sitting under it. It is eating a noodle.'; if (once(c, 'knock_mou1') && said(c, 'knock_ask')) yield '*~t You know those noodles.';
    } },
    { id: 'allday', who: 'jin', again: 'turns', when: c => c.is('sea_shut_in'), *say(c) {
      if (once(c, 'knock_all1')) { yield '~D It does not stop now. ~y All day. Eleven, and eleven, and eleven.'; yield '~w I put a bowl out for it. ~r I do not know why. It seemed to be staying.'; const i = yield ['I shut the pipe at the wrong time.', 'The sea is locked in down there.']; yield i === 0 ? '~w Ah. ~t Then it is not angry. ~r It is only stuck. ~y I know how that is.' : '~t Then somebody should let it out. ~w And shut the door when it has gone.'; return; }
      yield '~y Low water. ~w Open it, and let the sea go home. Then shut it. ~r I have learned a lot about it.';
    } },
    { id: 'tickets', who: 'sool', when: c => c.is('sea_shut_in') && !ten(c), *say(c) { deed(c, 'tickets'); yield '~J THE HAUNTED HULL! Two coppers! ~! Hear the dead stoker knock!'; yield '~s Not you, my dear. You did this. ~w You go in free.'; const i = yield ['Jin is not dead.', 'That is not kind.']; yield i === 0 ? '~p He walks up and down outside, looking terrible. ~r I could not buy that.' : '~s It was unkind while he was the only one awake. ~d Now nobody sleeps. ~r One has to do something with the evenings.'; } },
    { id: 'cask', who: 'you', at: [-440, 400, -0.7], label: 'Look at the cask', again: 'always', when: c => c.is('bilge_dry') && !c.is('roll_held') && end(c, 'knock') === 0, *say(c) {
      if (once(c, 'knock_cas1')) { yield '*~n An iron ladder goes down the wall. It has eleven rungs. Every one of them has a dent in the same place.'; yield `*~n At the bottom lies a cask, sealed with ${X.imperial} pitch. Twice a day it has been floating up past them.`; yield '*~c Eleven rungs. It was never counting anybody.'; if (c.ally === 'dao') yield '@dao ~r A good ladder, that.'; }
      const i = yield* open(); if (!i) return; deed(c, 'take_roll');
      yield '*~n Inside is paper, as dry as on the day it was packed. The muster roll of the last morning.'; yield '*~n Two columns: called, and arrived. Everybody was called. Beside eleven of the names, the second column is empty.';
    } },
    { id: 'quiet', who: 'jin', again: 'turns', when: c => c.is('bilge_dry') && !c.is('roll_held') && end(c, 'knock') === 0, *say(c) { yield '~q It did not knock today. ~y I was awake for it anyway.'; if (!ten(c) && once(c, 'knock_qui1')) yield '~t It is dry down there. ~w I have not been to look. ~F I told the soup that I would, later.'; } },
    { id: 'roll', who: 'jin', when: c => c.is('roll_held') && !said(c, 'knock_send') && end(c, 'knock') === 0, *say(c) {
      if (!said(c, 'knock_ask')) yield '~w You have been under the boilers. ~F So it was you, this time?';
      yield '~q That was it? ~r A cask?'; yield '*~n He knocks on the table, once, with one finger. He takes the finger away.'; yield '~D That is the sound.'; yield '*~n You give him the roll. He finds his own name without looking for it.';
      yield '~d They called us, the last morning. ~y I have always said that we did not hear it.'; yield '~D I heard it. ~d All of us heard it. Eleven knocks.';
      const i = yield ['What was the watch for?', 'You were making soup.', '(Say nothing.)'];
      if (i === 1) yield '~d I was.'; if (i === 2) yield '*~n He turns the soup down, so that it will not burn.';
      yield '~d To go ashore. With torches. ~D There was a village on the list for that day.'; yield '~w So I put the lid on. And I stirred.';
      if (c.ally === 'hanzei') { yield '@hanzei ~D I know that list. ~s I did the lettering.'; yield '~w Then it is good that you are here. ~r Sit down. You are letting the warm out.'; }
      yield '~w It is still there, the village. ~r I buy my onions from them. They think that I am shy.';
      yield '~t While that line is empty, nobody can close the file. ~r So there is still a list. ~q What does one do with it?'; yield* fate(c);
    } },
    { id: 'roll2', who: 'jin', again: 'always', when: c => c.is('roll_held') && said(c, 'knock_roll') && !said(c, 'knock_send') && end(c, 'knock') === 0, *say(c) { yield '~t It is on the shelf, next to the salt. ~r It has not knocked. ~q Well?'; yield* fate(c); } },
    { id: 'ruyen', who: 'ruyen', when: c => c.is('roll_held') && said(c, 'knock_send'), *say(c) {
      yield `~t A muster roll. ${X.imperial} paper. ~s And eleven lines open.`; yield '~r An office will forgive almost anything. It cannot forgive an empty column.'; yield '*~n He looks for his good pen. He writes slowly, one word, eleven times.';
      const i = yield ['Is it true, what you wrote?', 'What did you write?']; yield i === 0 ? (ten(c) ? '~w "Arrived." ~s Ten times it is true. ~D The eleventh time I am asking.' : '~w "Arrived." ~r Have they not? I have had the noodles.') : '~w "Arrived." ~r It does not ask where.';
      yield c.f.fin ? `~d I wrote for the ${X.imperial} once, and did not ask what it was for. ~c This time I know exactly.` : '~d I have done paperwork for those people before. ~w This is the way round that I prefer.'; if (c.ally === 'hanzei') yield '@hanzei ~s It wants a stamp. ~r I know what the stamp looks like. ~p Give me a potato.';
      c.f.tale_knock = 2; c.f.tale_knock_day = c.day; deed(c, 'give_roll'); yield '~n Tell your stoker that he is on time.';
    } },
    { id: 'send2', who: 'jin', again: 'turns', when: c => c.is('roll_held') && said(c, 'knock_send') && end(c, 'knock') === 0, *say() { yield '~t It is still in your bag? ~w There is no hurry. ~r It has been late before.'; } },
    { id: 'arrived', who: 'jin', when: c => end(c, 'knock') === 2, *say(c) { yield '*~n You tell him what is written there now, eleven times.'; yield '~W "Arrived." ~w On paper I have only ever been late.'; yield ten(c) ? '*~d He puts his finger on one of the eleven, and leaves it there for a while.' : '*~c He says it to the soup as well, to hear how it sounds.'; deed(c, 'jin_door'); } },
    { id: 'burned', who: 'jin', when: c => end(c, 'knock') === 1, *say(c) { yield '~w I slept. ~r I woke up at half past five, and listened to it not knocking.'; yield '~c I read out the names while it burned. It seemed rude not to.'; yield ten(c) ? '~d There is still a list, somewhere. She is on it. ~D But not from here.' : '~r There is still a list, somewhere. ~w But now nobody can say what I was late for.'; deed(c, 'jin_door'); } },
    { id: 'silence', who: 'sool', when: c => c.is('bilge_dry') && end(c, 'knock') > 0, *say(c) { if (ten(c)) { yield '~w It is quiet, my dear. ~d I do not sell it.'; yield '~y He leaves the door open at night, and a lamp in it. ~d I bring the oil. We do not speak of it.'; return; } yield '~J SILENCE! Two coppers! ~! Hear absolutely nothing!'; const i = yield ['People pay for that?', 'And Jin?']; yield i === 0 ? '~p Parents. ~r I had to put in a second bench.' : '~c I heard him last night. He was snoring. ~d I stood outside like an idiot. ~s Do not tell him.'; if (said(c, 'knock_tickets')) yield '~r I kept the rope from the haunting. It is a very good rope.'; } },
    { id: 'noted', who: 'jin', again: 'turns', when: c => said(c, 'knock_arrived') || said(c, 'knock_burned'), *say(c) { if (ten(c)) { yield '~w I leave the door open at night. ~t The light comes in, and the noise. ~d One would hear somebody come.'; return; } if (end(c, 'knock') === 2 && c.day >= +c.f.tale_knock_day + 3 && once(c, 'knock_note3')) { yield '~w They wrote back. The office. ~r "Noted." ~c Eleven times.'; return; } yield [end(c, 'knock') === 1 ? '~t The soup was very good that night. ~w Nobody could say why.' : '~t Ruyen asked for the recipe. ~r I told him, first you do not go ashore.', '~w I leave the door open at night. ~t The light comes in, and the noise. ~c Not that noise.', '~r A small boy asked about my pipe. ~w He says that it is the only one he has not been in.', '~c Good morning. ~r I said it to her, too. She was in a good mood. For bones.'][c.day % 4]; } },
  ],
  calls: [{ on: 'knocks', who: 'you', text: 'Knock. Knock. Then nine more. In the galley a pair of feet has hit the floor.' }, { on: 'pipe_closes', who: 'you', text: 'A lantern crab looks at the pipe, and then at you. Supper is over.' }],
  note: c => end(c, 'knock') === 1 ? 'The last muster roll went into the soup fire. The soup was very good.' : end(c, 'knock') === 2 ? 'Eleven of the crew have arrived. It is in writing.' : said(c, 'knock_send') && c.is('roll_held') ? "The ship's last muster roll, for Ruyen's good pen." : c.is('roll_held') ? 'The knocking was a cask. In it was the muster roll of the last morning. Jin should see it.' : c.is('bilge_dry') ? 'The bilge of the Iron Magpie is dry. Something is lying at the bottom of the ladder.' : c.is('sea_shut_in') ? 'I have locked the sea into the ship. It knocks all day. Open the pipe at low water, let it run out, and shut it then.' : said(c, 'knock_mou1') ? 'A pipe in the creek bank, bare at low water, eating noodles. It should be shut while the ship is empty.' : said(c, 'knock_ask') ? 'Something knocks under the boilers of the Iron Magpie at high water, half past five, both of them. Eleven times.' : 'The cook on the Iron Magpie looks tired.',
};
function* open(): Generator<Y, boolean, any> { yield '*~n The cask is light. Something slides about in it, and it is not water.'; const i = yield ['(Open it.)', '(Leave it.)']; return i === 0; }
function* fate(c: TC): Generator<Y, void, any> {
  const i = yield ['Burn it.', 'I know a man who can fill in a line.', 'It is your name. You say.'];
  if (i === 2) { yield '~t People have always told me what to do with my name. ~w I will think about it. ~r It is new.'; return; }
  if (i === 1) { c.f.t_knock_send = 1; yield '~q What would he write? ~F No. Do not tell me. ~w Tell me afterwards.'; return; }
  c.f.tale_knock = 1; deed(c, 'burn_roll'); yield '~w Yes. ~n Lift the pot a little.'; yield '*~n It burns like any other paper. His lips are moving. You count, because you cannot help it. Eleven.';
}

/** The nine who stood on the slope, from the bottom to the top. Hesh knows them by heart; Liang has them in writing. */
export const NINE = ['Osa', 'Benna', 'Old Kett', 'Young Kett', 'Ruo', 'Sefa', 'Marn', 'Little Osa', 'the man with the ladder'];
const grass: Tale = {
  id: 'grass', title: 'An Accident, Carefully Planned', people: ['rilla', 'liang', 'hesh'],
  places: { terrace: [-312, 101], office: [-228, 122], shrine: [-347.4, 63.6], grass: [-430, 70], corners: [-410, 60] },
  beats: [
    { id: 'rilla', who: 'rilla', when: c => !c.is('grass_burnt') && !c.is('grass_strip'), *say(c) {
      yield '~w That grass behind the hill is nine years old. ~s If it waits for a dry summer, it will take us with it.'; yield '~r I would never say so. There are nine pegs of the Office in it.'; yield '~q But if the wind were to be careless... ~r I would be so upset.';
      const p = c.page('terns'); if (p === 'publish') yield '~s I pay two coppers for my own doorstep. ~p I would pay three for some weather.'; if (p === 'seal') yield '~w The survey is gone. ~r She forgot nine of them. I was too polite to remind her.';
      yield* asks([['How careless?', ['~t Oh, up the hill, and not over it. ~s With the top edge wetted first.', '~p And the wind going north. ~s My beans are east. ~r I imagine.']], ['You want me to burn it.', ['~O Me? ~r I will be at my aunt\'s all afternoon. I have told four people already.', '~p Then I will see the smoke, and run up the hill with a bucket. ~t An empty one. A full one is heavy.']], ['Why not ask Liang?', ['~s Liang LOVES those pegs. She counts them. ~d It would break her heart. ~r No. It must be nobody\'s fault.']]], 'I will be careful.');
      yield '~! Not too careful! ~r I mean, yes. Do be careful.';
    } },
    { id: 'rilla2', who: 'rilla', again: 'turns', when: c => said(c, 'grass_rilla') && !c.is('grass_burnt') && !c.is('grass_strip'), *say(c) { yield c.is('edge_wet') ? '~t Somebody has watered the edge of that grass. ~r How odd. ~p And so evenly.' : ['~t I practised my face this morning. ~d Like this. ~r Too much?', '~w It is dry today. ~r I only mention it. I mention weather to everybody.', '~s My aunt asks when I am finally coming.'][c.day % 3]; } },
    { id: 'liang', who: 'liang', when: c => !c.is('grass_burnt') && !c.is('grass_strip'), *say(c) {
      yield '~w You walk about a great deal. ~s There is dry grass behind the Tern Steps. With nine of my pegs in it.'; yield '~S I would be very sorry if something happened to them.'; yield '*~t She waits. ~S "Very sorry," she says again, more slowly.';
      if (c.page('terns') === 'seal') yield '~y The survey was withdrawn. The nine were not. ~F I could not find them again. The grass is higher than I am.'; if (c.page('terns') === 'amend') yield '~d I have two hundred names to learn. ~y And nine pegs to be ashamed of.';
      yield* asks([['Are they in the wrong place?', ['~F I did not say that. ~D I set them in the rain. I was measuring from the wrong hill.', '~y To move a peg takes two years, and a reason. ~t A peg lost to weather may be set again by Friday.']], ['Does Rilla know?', ['~S Rilla must not hear of it. ~D She walks round that grass every evening, looking worried. ~d It would break her heart.']], ['What counts as weather?', ['~r Form thirty-one is generous. ~t Wind. Hail. "Other." ~s I have never had an "other".']]], 'I will be careful.');
      yield '~r Yes. ~t Although nobody can be careful of everything.';
    } },
    { id: 'liang2', who: 'liang', again: 'turns', when: c => said(c, 'grass_liang') && !c.is('grass_burnt') && !c.is('grass_strip'), *say(c) { yield ['~t I have filled in form thirty-one. Only the top half. ~F For practice.', '~w No weather today. ~d I looked.', '~s Rilla walked round it again last night. ~d With a wet finger in the air. ~D She must be so afraid of the wind.'][c.day % 3]; } },
    { id: 'hesh', who: 'hesh', when: c => !c.is('grass_burnt'), *say(c) {
      yield '~c Behind the hill, yes. It burns every nine years. ~r It is always an accident. My mother was very good at it.'; yield '~t Hers was a lantern. My uncle\'s was a goat. ~w Nobody ever found the goat.';
      yield* asks([['Is it dangerous?', ['~s To grass. ~w Wet the side you love. Light the side the wind comes from. ~c Then stand there and be sorry.']], ['Whose land is it?', ['~n Nine people stood on that slope. Osa at the bottom, then Benna. Then the two Ketts, who did not speak.', '~w Ruo. Sefa. Marn. Little Osa. ~r And the man with the ladder. Nobody wrote his name down. He was very useful.']]], 'Anything else?');
      yield '~w Look in the middle first. ~r Somebody always thinks that it is a quiet place to have children.';
    } },
    { id: 'chicks', who: 'you', at: [-430, 70], label: 'Part the grass', again: 'always', when: c => c.is('chicks_in') && !c.is('grass_burnt'), *say(c) {
      if (once(c, 'grass_chi1')) { yield '*~n A fox-hen, sitting very flat. Under her, and round her, and on her, are seven chicks.'; yield '*~r She looks at you as if you had come in without knocking.'; if (c.ally === 'wick') yield "@wick ~O Seven! ~t That one's facing the wrong way. ~p I like that one."; if (c.ally === 'dao') yield '@dao ~s Not with them in it. ~t We could wet the ground round them. Or ask them to move.'; } else yield '*~n Seven chicks. You count twice, because one of them keeps joining in again.';
      const i = yield ['(Walk ahead, slowly.)', '(Leave them where they are.)']; if (i === 0) { deed(c, 'lead_chicks'); yield '*~c After a moment she gets up. Behind her, in order of size, so does everybody.'; } else yield '*~n You put the grass back the way it was. She corrects it.';
    } },
    { id: 'peg', who: 'you', at: [-424, 74], label: 'Look at the peg', when: c => !c.is('grass_burnt'), *say(c) { yield '*~n A red peg, number four. It leans.'; yield '*~t Somebody has tied a ribbon to it, and written on the ribbon: "Please."'; if (c.ally === 'tavik') yield '@tavik ~q Please stay, or please go?'; } },
    { id: 'strip', who: 'rilla', again: 'turns', when: c => c.is('grass_strip') && !c.is('grass_burnt'), *say() { yield '~w I saw some smoke. I ran all the way up. ~y It was already out.'; yield '~s That was not an accident. That was a picnic. ~t The wind was wrong. ~r I would think. If I thought about it.'; } },
    { id: 'strip2', who: 'liang', again: 'turns', when: c => c.is('grass_strip') && !c.is('grass_burnt'), *say() { yield '~t There has been some weather. ~y Very little. ~d The pegs are quite safe.'; yield '~D Quite safe.'; } },
    { id: 'burnt_r', who: 'rilla', when: c => c.is('grass_burnt'), *say(c) {
      yield '~O Oh no. ~J Oh NO. ~r What a terrible accident.'; yield '*~n She is out of breath. She has an empty bucket, and a clean apron over her arm, folded.'; yield '~q Was that all right? ~t I thought that the second "no" was too happy.'; const i = yield ['It was very sad.', 'It was a little happy.']; yield i === 0 ? '~p I thought of taxes.' : '~s I will do it again when Liang comes. ~D Poor Liang. ~d She will need a chair.'; deed(c, 'corner_talk');
    } },
    { id: 'kitchen', who: 'rilla', when: c => c.is('chicks_ran'), *say() { yield '~s There is a fox-hen in my kitchen. With seven children. ~r She came at about the time of the fire.'; yield '~w She has eaten the soap. ~s I am told that this is somebody\'s fault.'; const i = yield ['It is mine. I should have looked.', 'I am sorry.']; yield i === 0 ? '~w Yes. ~p She sleeps in the sieve. ~r Do not come and take her away too quickly.' : '~r Tell her. ~w Bring soap.'; } },
    { id: 'burnt_l', who: 'liang', when: c => c.is('grass_burnt'), *say(c) {
      yield '~t "Cause of fire." I have put "weather". ~s It was not weather, was it.'; const i = yield ['It was very like weather.', 'No.', 'Ask Rilla.'];
      yield i === 0 ? '~p Good. ~r One so seldom gets good weather.' : i === 1 ? '~F Please do not finish that sentence. ~s I would need a different form.' : '~S I cannot. She is heartbroken. ~D She ran all the way up with a bucket. ~d It was empty, poor thing.';
      yield c.is('pegs_saved') ? '~F And the pegs are whole. ~D All nine. ~y How lucky.' : '~S All nine of them, gone. ~D What a loss. ~c What a very complete loss.'; deed(c, 'corner_talk');
    } },
    { id: 'corners', who: 'you', at: [-410, 60], label: 'Join them', when: c => c.is('grass_burnt') && said(c, 'grass_burnt_r') && said(c, 'grass_burnt_l') && end(c, 'grass') === 0, *say(c) {
      yield '*~n Rilla and Liang stand on the black ground. Neither of them is looking at the other.'; yield '@liang ~D I am so sorry about your grass.'; yield c.is('pegs_saved') ? '@rilla ~D I am so... glad, about your pegs.' : '@rilla ~D I am so sorry about your pegs.'; yield '*~r They are both working very hard.'; yield '@hesh ~c My mother used to laugh at about this point. ~r But she was very good.';
      yield '*~t Nine stones stand in the ash, where nobody has seen them for nine years. They are square. They have been set.'; yield '@liang ~O Those are corners. ~D Those are not MY corners.'; yield '@rilla ~q How far off were you?'; yield '@liang ~y ...A whole hill.'; yield '@rilla ~L A HILL!';
      if (c.ally === 'hanzei') yield '@hanzei ~r I once moved a river. ~w You get used to it. ~s Do not get used to it.';
      yield c.is('pegs_saved') ? '@liang ~s After a fire they must all be measured again. ~t It does not say from where. ~q Where would you put them?' : '@liang ~s Form thirty-one says that they must be set again. ~t It does not say where. ~q Where would you put them?';
      const i = yield ['Where the stones are.', 'Nowhere. The stones are doing it.', 'Back where they were.'];
      if (i === 0) { c.f.tale_grass = 3; deed(c, 'old_corners'); yield '@hesh ~n Osa. Benna. Old Kett. ~w Young Kett, a little further off, please.'; yield '@liang ~t Slowly. ~s With the spelling.'; yield '@hesh ~r The last one is "the man with the ladder". ~p He would like to have it in capitals.'; }
      if (i === 1) { c.f.tale_grass = 2; deed(c, 'bare_corners'); yield '@liang ~t A boundary with no paper. ~F I did not see it. ~r I was looking at the view.'; yield '@rilla ~p It is a very good view. It has never had so few pegs in it.'; yield '@hesh ~c They held for two hundred years without being looked at. ~w It does them no harm to be looked at once.'; }
      if (i === 2) { c.f.tale_grass = 1; deed(c, 'same_corners'); yield '@liang ~y Then they will be wrong, but they will be wrong in the same place. ~r That is most of my work.'; yield '@rilla ~r I am so relieved. ~p I had run out of bean poles.'; yield '@hesh ~w In nine years there will be another accident. ~r I will not be here. ~c Somebody should practise.'; }
    } },
    { id: 'aft_h', who: 'hesh', when: c => end(c, 'grass') > 0, *say(c) { yield end(c, 'grass') === 3 ? '~w You put a peg where Osa stands. ~c Good. She was tired of pointing.' : end(c, 'grass') === 2 ? '~c The stones are out. They look younger than I do. ~r They have had nine years in bed.' : '~r The pegs are back. ~c So are the stones. They are looking at one another.'; } },
    { id: 'aft_l', who: 'liang', again: 'turns', when: c => end(c, 'grass') > 0, *say(c) {
      if (end(c, 'grass') === 3 && once(c, 'grass_aft1')) { yield '~t Under "holder" I wrote "the man with the ladder". ~s It came back with a question mark. ~w I underlined it.'; return; }
      yield end(c, 'grass') === 1 ? '~w Two were gone again by Tuesday. ~r It is good to see her getting over it.' : ['~d Rilla brought me beans. She said that she was sorry for my loss. ~F I have not known where to look all day.', '~t She must never find out. ~c I think that she would forgive me. That would be worse.'][c.day % 2];
    } },
    { id: 'green', who: 'rilla', when: c => end(c, 'grass') > 0 && c.is('grass_green'), *say(c) { yield '~J It is GREEN! Come and see how green! ~r From the ashes of our sorrow, I mean.'; if (c.ally === 'hanzei') yield '@hanzei ~D I have seen a great many hills go black. ~W Nobody ever told me that they go green.'; } },
    { id: 'aft_r', who: 'rilla', again: 'turns', when: c => end(c, 'grass') > 0, *say(c) {
      yield ['~d I took Liang some beans. ~r She could hardly speak. ~D She feels things so deeply, for an office.', '~p My aunt is offended. ~r I was at her house for the whole fire, and she never saw me once.'][c.day % 2];
    } },
  ],
  calls: [{ on: 'grass_lit', who: 'hesh', text: 'Oh dear. An accident.' }, { on: 'edge_holds', who: 'you', text: 'At the wet line the fire looks left, looks right, and gives up.' }],
  note: c => end(c, 'grass') > 0 ? 'The old grass has burned off. Two people are very sorry about it, each for the other.' : c.is('grass_burnt') ? 'The slope is black. Rilla is upset, and so is Liang. They ought to be upset together.' : c.is('grass_strip') ? 'It went out. It wants lighting on the side that the wind comes from, on a day when it goes north and not to the terraces.' : said(c, 'grass_chi1') && c.is('chicks_in') ? 'Seven chicks in the old grass behind the Tern Steps. They should not be there when the accident happens.' : said(c, 'grass_rilla') || said(c, 'grass_liang') ? 'Nobody has asked me to burn the old grass behind the Tern Steps. Wet the top edge. Wait for a wind to the north. Look in the middle.' : 'There is tall dry grass behind the Tern Steps. People keep not mentioning it.',
};

/** What the mule is called now. Every line in the game that names her goes through `mend`. */
export const MULE = ['Regret', 'Biscuit', 'Careful', 'Regret'] as const;
export const muleName = (c: C) => MULE[+(c.f.tale_mule ?? 0)] ?? MULE[0];
const mule: Tale = {
  id: 'mule', title: 'Regret Stops', people: ['brakka', 'tam', 'fen'],
  places: { mule: [-56, -206], brakka: [-52, -203], hollow: [-58, -212], drain: [-98, -256], school: [-91.2, -299.4], tam: [-88.4, -242.6] },
  beats: [
    { id: 'stops', who: 'brakka', when: c => !c.is('road_open') && !c.is('road_whole') && !c.is('drum'), *say(c) {
      yield '~! She will NOT move. ~y Since six this morning.'; yield '~s I have pulled. I have pushed. I have discussed her mother.';
      if (c.ally === 'tavik') yield '@tavik ~w On the ice, when the one in front stops, everybody stops. ~d You do not ask twice.'; if (c.ally === 'dao') yield '@dao ~t That is not a stubborn animal. ~s What is she looking at?'; if (c.ally === 'wick') yield "@wick ~p I could pull her with the hook. ~y ...She's looking at me. ~F I'm not going to."; if (c.ally === 'hanzei') yield '@hanzei ~s The map says that this road is sound. ~d I know. ~r I am only telling you what the map says.';
      yield* asks([['What is her name?', ['~r She is called Regret. ~y She was called Biscuit. ~D Until last winter.', '~s A man by the gate will tell you that she is his, and that she was cheap. ~r She is neither.']], ['Perhaps she is tired.', ['~J Tired? She is the laziest animal in four provinces! ~r She has never once been tired.']], ['Let me try.', ['~p Be my guest. ~r She weighs as much as six of you.', '*~n You pull. She looks at you with interest.']]], 'What is she looking at?');
      yield '~q Looking at? ~s The road. ~r It is a road. She has seen one before.'; yield '*~t It is about ten feet of road, just in front of her. It looks like all the rest of it.';
    } },
    { id: 'stops2', who: 'brakka', again: 'turns', when: c => said(c, 'mule_stops') && !c.is('road_open') && !c.is('road_whole') && !c.is('drum') && !c.is('mule_struck'), *say(c) { yield ['~y I sang to her. ~r Now nobody is moving.', '~s Fourteen carts behind me. They are all giving advice.', '~w I gave her my lunch. ~r She has eaten it, and she is still right there.'][c.day % 3]; } },
    { id: 'struck', who: 'brakka', again: 'always', when: c => c.is('mule_struck') && !c.is('road_open'), *say(c) { if (once(c, 'mule_str1')) { yield '~S No. ~s You do not do that. Not to her.'; yield '~w She did not mind. ~r You are the one sitting in the road. ~s I minded.'; return; } yield '~S I said no.'; } },
    { id: 'look', who: 'you', at: [-56, -206], label: 'Stand beside the mule', again: 'always', when: c => !c.is('road_open') && !c.is('road_whole'), *say(c) {
      if (once(c, 'mule_loo1')) { yield '*~n She breathes on your hand. Then she puts one hoof forward, just a little, and takes it back again.'; yield '*~t It is exactly how you would try the bath.'; return; } yield '*~n Hoof forward. Hoof back. She looks at you to see if you were watching this time.';
    } },
    { id: 'tam', who: 'tam', when: c => !c.is('road_whole'), *say() {
      yield "~S I'm late. I'm really late. And it's TRUE! There's a mule in the road!"; yield `~d Miss Fen said, "A mule, Tam." ~y She said it like that.`; yield `~S I've got fifty lines. "I was not stopped by a mule." ~D I'm writing a LIE fifty times!`;
      const i = yield ['What was it last time?', 'I will tell her.']; yield i === 0 ? "~t My funeral. ~s That one wasn't true. ~S That's how I know the difference!" : "~F She won't believe you. ~t You could draw it. ~p She believes things that are drawn.";
    } },
    { id: 'fen', who: 'fen', when: c => !c.is('road_whole') && (said(c, 'mule_stops') || said(c, 'mule_tam')), *say(c) {
      yield '~! Tam says that there is a mule in the road. ~r On Monday it was pirates.'; const i = yield ['There is a mule in the road.', 'What was it on Tuesday?']; if (i === 1) { yield '~r A funeral. She was very moving. ~s It was her own.'; yield '*~n You tell her that there is a mule in the road.'; }
      yield '~O There is... ~D Oh dear.'; yield '~d I gave fifty lines for that.'; yield '*~n She sits down at the smallest desk, and picks up a pen.'; yield '~s "Tam was right about the mule." ~y One.';
    } },
    { id: 'tam2', who: 'tam', when: c => said(c, 'mule_fen'), *say() { yield "~J She's doing LINES! Miss Fen! ~O She's only on nineteen."; yield "~p I'm checking her spelling. ~t It's really good. ~d It's a bit annoying."; } },
    { id: 'drum', who: 'brakka', when: c => c.is('drum') && !c.is('road_open') && !c.is('road_whole'), *say(c) {
      yield '~q What was that? ~s Do it again. ~S No. Do NOT do it again.'; if (c.ally === 'dao') yield '@dao ~S Back. All of you. ~s That is hollow.'; yield '~D That is not a road. ~d That is a lid.';
      const p = c.page('tollgate'); yield p === 'publish' ? '~D Sixty sacks a day have gone over that. ~F And the children. They ride on the sacks.' : p === 'amend' ? '~D We come through here at dawn now. In the dark. On tiptoe. ~F Nobody would even have heard it.' : p === 'seal' ? '~D It is the only road left to the pass. ~F Nine carts went over it last night.' : '~D Nine carts went over that yesterday. ~F Nine.';
      yield '*~n The mule has stopped looking at the road. She is looking at Brakka.'; yield '~w Bring her back, will you. ~d She will come for you. ~y I do not think I have the right.';
      yield '~n And drop something on it. Something that nobody will miss.';
    } },
    { id: 'hole', who: 'brakka', when: c => c.is('road_open'), *say(c) {
      if (c.is('fell_in')) yield '~F You fell in my ROAD! ~D Are you whole? Show me your hands. ~d ...Good. That is good. ~s Do not do that.';
      yield '~D There is a river in my road. ~d Deeper than I am tall. ~y I always walk in front, you know.'; if (c.ally === 'dao') yield '@dao ~d It is a good road. ~y Nobody told it about the water.';
      yield '~D She stopped like this for Oren. Up there. ~d On the pass. Four feet down, ears flat. I said that she was lazy.'; yield '~D So he went ahead, to show her that it was safe. ~d And I pulled her on, after him.';
      const i = yield ['You did not know.', 'She did tell you.', '(Say nothing.)']; yield i === 0 ? '~y No. ~D I could have wondered.' : i === 1 ? '~D Twice. ~d I was cold, and I was the captain.' : '*~c You stand there, all three of you. The water goes by underneath.';
      yield '*~n The mule has put her chin on Brakka\'s shoulder. Brakka does not seem to have noticed.'; yield '~D It was never HER regret, was it.';
      yield '~w Well. It wants filling. Three good blocks, and we are through by tonight. ~t The water will only go and eat somewhere else.';
    } },
    { id: 'hole2', who: 'brakka', again: 'turns', when: c => c.is('road_open') && said(c, 'mule_hole'), *say(c) { yield c.is('drain_open') ? '~O The river is going! ~w Down past the school, somebody says. ~n Let it dry. We will mend it properly.' : once(c, 'mule_hol1') ? '~w The teacher talks about an old drain. ~r I said, I have a hole. She said, it is the same thing.' : '~n Three blocks. ~r Or one very large friend.'; } },
    { id: 'drain', who: 'fen', when: c => (c.is('road_open') || c.is('road_whole')) && !c.is('drain_open'), *say() {
      yield '~t There was a drain. My grandmother used to scrub it. ~w It brought the stream past this door, and down beside the road.'; yield '~d Somebody stopped it up in the war, so that the soldiers would have no water. ~s Nobody told the stream.';
      const i = yield ['Where is it stopped?', 'How do you get your water now?']; yield i === 0 ? '~n Just outside, on the left. There is a flat stone with a ring in it.' : '~w Thirty-one children, one cup each, from the bridge. ~r They arrive with about nine.'; if (i === 1) yield '~n It is just outside, on the left. A flat stone with a ring in it.';
    } },
    { id: 'ring', who: 'you', at: [-98, -256], label: 'Look at the flat stone', again: 'always', when: c => !c.is('drain_open'), *say(c) { yield '*~n A flat stone with an iron ring, wedged tight with rubble. Behind it something is running, and going the wrong way.'; if (c.ally === 'dao') yield '@dao ~s Whoever did this knew how. ~d That is the worst part. ~n Pull it, and stand on the left.'; } },
    { id: 'water', who: 'fen', when: c => c.is('drain_open'), *say() { yield '~W There is water at the door. ~r They have washed their hands six times. ~s It is not even nine o\'clock.'; yield '~d My grandmother said that you can hear it from the third desk. ~w You can.'; } },
    { id: 'tam3', who: 'tam', when: c => c.is('road_open') || (c.is('road_whole') && end(c, 'mule') === 0), *say() { yield "~O She KNEW. The mule. She knew, and nobody asked her."; yield "~t You should call her Careful. ~p Then when Brakka shouts at her, everybody else stops."; } },
    { id: 'name', who: 'brakka', again: 'always', when: c => c.is('road_whole') && end(c, 'mule') === 0, *say(c) {
      if (once(c, 'mule_nam1')) { if (!said(c, 'mule_hole')) { yield '~D She stopped for Oren too, on the pass. ~d I called her lazy. He went ahead, to show her that it was safe.'; yield '~D It was never HER regret, was it.'; } yield '~w The carts are moving. Listen to them complain. ~c Lovely.'; }
      yield '~d I cannot shout that name at her any more. ~q What do I call her?';
      const i = yield ['Biscuit. It is her name.', said(c, 'mule_tam3') ? 'Tam says: Careful.' : 'Careful.', 'Keep it. She carries everything else of yours.', 'Ask me later.'];
      if (i === 3) { yield '~w I will just call her "you". ~r She is used to that.'; return; }
      c.f.tale_mule = i + 1; deed(c, 'name_mule');
      if (i === 0) { yield '~w Biscuit. ~q Biscuit? ~W Look at her ears.'; yield '~y It is a stupid name. She was such a stupid foal. ~d She ate the biscuit, and then she ate the tin.'; }
      if (i === 1) { yield '~t Careful. ~! CAREFUL!'; yield '*~n Up the road two carters jump into the ditch.'; yield '~J Oh, that is very good.'; }
      if (i === 2) { yield '~d She does. ~t Then it is mine, and she is only holding it for me. ~w I can live with that. ~y I have been.'; yield '*~c She says the name again, more quietly. The mule comes at once. She always has.'; }
    } },
    { id: 'road', who: 'tam', when: c => c.is('road_whole') && end(c, 'mule') > 0, *say(c) { yield "~p I'm not late. The road was."; if (said(c, 'mule_fen')) yield "~j I've got it in writing. Fifty times."; if (end(c, 'mule') === 2) yield "~J And they called her CAREFUL! That was me! ~t I'm going to name everything."; } },
    { id: 'after', who: 'brakka', again: 'turns', when: c => end(c, 'mule') > 0, *say(c) { const n = muleName(c); yield [`~p They all walk where she walks now. ~r Yesterday ${n} went to look at a thistle. I lost nine carts.`, `~w ${n} stopped again this morning. So we all stopped. ~t We stood there for an hour. ~r It was a butterfly.`, `~d I told her about Oren. ~w I know that she was there. ~c ${n} listened anyway.`][c.day % 3]; } },
    { id: 'after2', who: 'fen', when: c => end(c, 'mule') > 0 && said(c, 'mule_fen'), *say() { yield '~y Fifty. ~r I have learned my lesson. That is what it is for, I suppose. ~t I had never tried it from this side.'; } },
  ],
  calls: [{ on: 'drum_booms', who: 'you', text: 'Stone on stone sounds like a knock. That sounded like a drum.' }, { on: 'road_falls', who: 'brakka', text: 'Back! Everybody BACK! ...Oh.' }],
  note: c => end(c, 'mule') > 0 ? `The mule is called ${muleName(c)}. People walk where she walks.` : c.is('road_whole') ? 'The Tollgate road is open. Brakka wants a name for the mule.' : c.is('road_open') ? (said(c, 'mule_drain') ? 'There is a stream under the Tollgate road. Three blocks would fill the hole. The old drain by the school would take the water away.' : 'A stream has eaten the Tollgate road from below. The mule knew.') : c.is('drum') ? 'Part of the Tollgate road is hollow. Somebody should drop something heavy on it before somebody walks there.' : said(c, 'mule_stops') ? 'The mule will not walk over one piece of the Tollgate road. It would be good to know what it sounds like.' : 'Carts are standing on the Tollgate road. There is a mule at the front.',
};

const lamp: Tale = {
  id: 'lamp', title: 'The Wrong Light', people: ['sanna', 'dru', 'spirit'],
  places: { shore: [317, 62], dru: [324, 40], low_house: [404.5, 3.5], tree: [446, -52], branch: [446, -52, 29], slope: [380, 96] },
  beats: [
    { id: 'frogs', who: 'dru', when: c => c.is('deer_out') || c.is('deer_ran') || c.is('fawn_out'), *say(c) {
      yield '~s Listen.'; yield '*~n You listen. There is nothing.'; yield '~D Exactly.'; yield '~y Three nights without one frog. I have apologised, in case it was me.'; if (c.page('mirror') === 'seal') yield '~d They had only just come back. At full strength.';
      const i = yield ['What has changed?', 'Perhaps they are asleep.', '(Go on listening.)']; if (i === 1) yield '~s Frogs do not sleep at night. ~w Neither do I. That is how we met.'; if (i === 2) yield '*~c He seems to like you better for it.';
      yield '~s There is a deer on the lake. ~r I asked it to leave. It was very polite, and it is still there.'; yield '~t They follow lights, the moth deer. They always have. ~d And somebody on this shore is lighting a light.';
      const j = yield ['Sanna.', 'Have you asked her to stop?']; yield j === 0 ? '~s Shh. ~D Yes.' : '~d No.'; yield '~y I have sent a priest home. And a man with cups. ~D I cannot send her. I know what it is for.';
    } },
    { id: 'frogs2', who: 'dru', again: 'turns', when: c => said(c, 'lamp_frogs') && (c.is('deer_out') || c.is('fawn_out')) && !c.is('lamp_held'), *say(c) { yield c.is('fawn_out') ? '~s One left. The small one. ~r It has tried to eat a lily. ~d It thinks that this is where it lives.' : ['~s They will follow a light home as well as they followed it here. ~w If it is slow.', '~s Still nothing. ~d I said good evening to the reeds. One does it anyway.'][c.day % 2]; } },
    { id: 'ran', who: 'dru', again: 'always', when: c => c.is('deer_ran') && said(c, 'lamp_frogs'), *say(c) { if (once(c, 'lamp_ran1')) { yield '~D You ran.'; yield '~s They are over the ridge now. Tomorrow, at dusk. ~w I ran once, too. Once.'; return; } yield '~s Tomorrow. ~w Walk as if you had forgotten why you came.'; } },
    { id: 'lamp', who: 'sanna', when: c => !c.is('lamp_held') && end(c, 'lamp') === 0, *say(c) {
      yield c.is('dark') ? '*~n She has a lamp beside her. It is turned up as high as it goes.' : '*~n She is trimming the wick of a lamp. She does it as if it had been ill.';
      if (c.f.fin) { yield '~w He is well. He runs. ~y And I still light it every night. ~r I do not know how one stops.'; } else yield '~w When he was small he could not sleep until he knew which window was mine.';
      if (c.page('mirror') === 'publish') yield '~y The other tents asked me to turn it down. ~d I told them what it was. Nobody has asked again.'; if (c.page('mirror') === 'seal') yield '~r I told you that I was going home in the morning. ~d I did not say which.';
      yield '~y I know he cannot see it. ~D I light it so that I am somebody who lit it.';
      if (c.ally === 'tavik') yield '@tavik ~w At home we hang one out for the boats that are late. ~d You do not ask who is looking.'; if (c.ally === 'wick') yield "@wick ~d I'd see it. ~t If it was mine. ~y I think I'd see it from anywhere."; if (c.ally === 'hanzei') yield '@hanzei ~d In twenty years I never put a light on a map. ~D Nobody asked me who was sitting next to it.';
      if (c.is('deer_out') || c.is('fawn_out') || c.is('deer_ran')) { const i = yield ['Somebody can see it.', 'It is a good lamp.']; if (i === 0) yield* deer(c); else yield '~w It smokes. ~d But he would know it.'; }
    } },
    { id: 'lamp2', who: 'sanna', again: 'turns', when: c => said(c, 'lamp_lamp') && !said(c, 'lamp_knows') && end(c, 'lamp') === 0 && (c.is('deer_out') || c.is('fawn_out') || c.is('deer_ran')), *say(c) { yield '~w The deer were very close last night. ~c I thought that they had come to keep me company.'; const i = yield ['They came for the light.', 'Perhaps they had.']; if (i === 0) yield* deer(c); else yield '~w It is a kind thought. ~y You are not good at lying, are you.'; } },
    { id: 'still', who: 'spirit', when: c => c.is('deer_out') || c.is('fawn_out'), *say(c) {
      yield 'there is a small one here. it is asking me for milk.'; yield 'i do not have milk. i have looked.'; const i = yield ['It thinks that you are its mother.', 'You could send it home.'];
      yield i === 0 ? 'yes. it has made a mistake about the wings.' : 'i do not know how to send. i have only ever been where people come to.'; yield 'it followed a light here. it is very young. it still believes them.'; yield 'walk in front of it, with another one. slowly. it would like to believe that one as well.';
    } },
    { id: 'home', who: 'dru', when: c => said(c, 'lamp_frogs') && !c.is('deer_out') && !c.is('fawn_out') && !c.is('deer_ran') && end(c, 'lamp') === 0 && !c.is('lamp_held'), *say(c) { yield '~w They are home. All of them. ~s I counted, and then I counted the small one again.'; yield '~d Until dark. ~y Then she will light it, and they will come down. ~D And I will let them.'; if (said(c, 'lamp_knows')) yield '~q You told her? ~F What did she say? ~s No. Do not tell me. ~w Was she angry?'; } },
    { id: 'choose', who: 'sanna', again: 'always', when: c => said(c, 'lamp_knows') && !c.is('lamp_held') && end(c, 'lamp') === 0, *say(c) { yield c.is('dark') ? '~y It is lit. I know. ~d I said "one more night" to myself. I say it every night.' : '~y I have not decided. ~d It is easier while the sun is up.'; yield* where(c); } },
    { id: 'plan', who: 'dru', when: c => c.is('lamp_held'), *say(c) { yield '~t In Old Grandmother? Right at the top? ~w Above the deer. ~s Yes. They never look up.'; yield '~s But you will have to ask her. ~w Not Sanna. The tree.'; } },
    { id: 'tree', who: 'you', at: [446, -52], label: 'Ask the tree', when: c => c.is('lamp_held'), *say(c) { yield '*~n You ask the tree. You feel silly for about as long as it takes to say it.'; yield '*~c It does not say no.'; if (c.ally === 'dao') yield '@dao ~p How high does it want to be? ~r I can do high.'; } },
    { id: 'branch', who: 'you', at: [446, -52, 29], label: 'Hang up the lamp', again: 'always', when: c => c.is('lamp_held'), *say(c) { c.f.tale_lamp = 2; deed(c, 'hang_lamp'); yield '*~n From this branch there is one gap in the hills, to the east. It is as wide as your thumb.'; yield '*~n You hang the lamp in it.'; yield '*~r A bell owl looks at the lamp, and then at you. It rings, once.'; } },
    { id: 'frog', who: 'dru', when: c => end(c, 'lamp') > 0 && !c.is('deer_out') && !c.is('fawn_out'), *say(c) {
      yield '~s Listen.'; yield '*~c One frog. Then a long silence, in which it seems to think it over. Then all of them.'; yield '~W Dreadful. ~w Do you hear the one on the left? He has a cough. ~c He is the best of them.';
      if (end(c, 'lamp') === 2) yield '~s And that up there is a star. ~r I am the warden. If I say star, it is a star.'; else yield '~s She sits with me now. ~w I do not say anything. She does not say anything. ~c We are getting very good at it.';
    } },
    { id: 'star', who: 'sanna', when: c => end(c, 'lamp') === 2 && c.is('twelve_days'), *say() {
      yield '~W My sister writes that there is a low star over the hills now. ~w He says good night to it.'; yield '~t A letter takes twelve days. I have counted. ~d It could be the lamp. It could be a star. It is close.'; const i = yield ['You could ask her which night it was.', 'What do you think?']; yield i === 0 ? '~w I could. ~c I have decided not to.' : '~c I think that he says good night. ~w I stopped reading there.';
    } },
    { id: 'up', who: 'sanna', again: 'turns', when: c => end(c, 'lamp') === 2 && !c.is('twelve_days'), *say(c) { yield ['~w I look at it as well, you know. ~r From underneath. It is not the side it was meant for.', '~t It wants oil every third night. Dru goes up. ~w He says that he goes to talk to the tree.'][c.day % 2]; } },
    { id: 'dark1', who: 'sanna', again: 'turns', when: c => end(c, 'lamp') === 1, *say(c) {
      if (once(c, 'lamp_cough')) { yield '~d There is a frog that coughs. Did he tell you? ~D The first night I could not bear it.'; yield '~w Now I wait for him. ~c When he has started, I can go to sleep.'; return; }
      yield ['~w I say good night out loud. ~r It carries just as far as the lamp did. It costs less oil.', '~d It is very dark. ~w One can see a great deal, after a while.'][c.day % 2];
    } },
    { id: 'long_d', who: 'dru', again: 'turns', when: c => end(c, 'lamp') > 0 && said(c, 'lamp_frog'), *say(c) { yield ['~s The small deer came down by itself last night. ~r It looked at the lake, and went home. ~w It is growing up.', '~s Shh. ~w No, not you. ~r The frogs. ~c I have changed my mind. Go on, all of you.'][c.day % 2]; } },
    { id: 'still2', who: 'spirit', again: 'turns', when: c => end(c, 'lamp') > 0 && !c.is('fawn_out') && !c.is('deer_out'), *say(c) { yield end(c, 'lamp') === 2 ? 'there is a light in the tree. it does not want anything. i like it.' : 'someone on the shore says good night. i was not sure if it was for me. i said it back.'; } },
  ],
  calls: [{ on: 'deer_follow', who: 'you', text: 'They come after the lamp like people leaving a party. Do not run.' }, { on: 'deer_bolt', who: 'dru', text: '...Oh.' }, { on: 'first_frog', who: 'dru', text: 'There. ...There!' }],
  note: c => end(c, 'lamp') > 0 && (c.is('deer_out') || c.is('fawn_out')) ? 'There is no lamp on the shore now, but not all the deer have gone home. They will follow a light, slowly.' : end(c, 'lamp') === 2 ? (c.is('twelve_days') ? "Somebody twelve days away says good night to a star." : "Sanna's lamp hangs in the top of Old Grandmother.") : end(c, 'lamp') === 1 ? 'The shore is dark. The frogs have a great deal to say about it.' : c.is('lamp_held') ? "Sanna's lamp is for the top of Old Grandmother, where the hills have a gap to the east. The deer never look up." : c.is('deer_ran') ? 'I ran, and so did they. Dusk tomorrow, and slowly.' : said(c, 'lamp_knows') ? 'Sanna knows about the deer. She has not decided about the lamp.' : c.is('fawn_out') ? 'The smallest moth deer is still at the Low House. It will follow a lamp, slowly.' : said(c, 'lamp_frogs') || said(c, 'lamp_lamp') ? 'The moth deer have followed a lamp onto the lake, and the frogs are silent. A lamp could lead them back. Somebody should talk to Sanna.' : 'It is very quiet at Mirrormere at night.',
};
function* deer(c: TC): Generator<Y, void, any> { yield '*~n You tell her about the deer, and the frogs, and the one that will not go home.'; yield '~O I thought that they had come to keep me company.'; c.f.t_lamp_knows = 1; yield '~D One lights one small light. ~y One does not ask who else is out there in the dark.'; yield* where(c); }
function* where(c: TC): Generator<Y, void, any> {
  yield '~q What would you do?'; const i = yield ['Put it out. Tonight.', 'Hang it higher. Above the deer.', 'I do not know.'];
  if (i === 2) { yield '~w No. ~r Thank you. Everybody else has been so sure.'; return; }
  if (i === 0) { c.f.tale_lamp = 1; yield '~d Yes. ~y It is only a lamp.'; yield '*~n She puts her hand behind the flame, and waits until she is ready. Then it is dark.'; deed(c, 'put_out'); if (c.is('dark')) { yield '*~n Somebody has come along the shore, very quietly.'; yield '@dru ~s May I sit here? ~w I will not ask for anything.'; } return; }
  yield '~t Higher? ~d A light that they cannot walk to. ~w That is only a star, then.'; yield '~t From the top of that old tree there must be a gap, towards our lane. ~d I cannot climb it. I tried.'; deed(c, 'give_lamp'); yield '~y Here. ~s It smokes, if you run.';
}

const harp: Tale = {
  id: 'harp', title: 'The Note That Was Spoons', people: ['somi', 'dobb'],
  places: { foot: [-303, -311], stall: [-296, -324.4], doorstep: [-416.3, -344.8, 90], pine: [-405.5, -394.5], slot: [-408, -408, 137] },
  beats: [
    { id: 'note', who: 'somi', when: c => c.is('sack_in'), *say(c) {
      yield '~t Can you hear it? ~d No. ~y That is the difficulty.'; yield '*~n You listen. The wind goes up through the stone, one step, two, three. Then it falls over something, and lands on five.'; yield '~d There should be a fourth. It stopped last year. I had only just begun to sweep. ~D I think that I swept something.';
      if (c.ally === 'tavik') yield '@tavik ~d That song has lost a verse. ~s At home somebody would get wet.'; if (c.ally === 'dao') yield '@dao ~t Stone does not forget a note. ~s Something is standing in it.';
      yield* asks([['What happened last year?', ['~t Nothing. Dobb came, in the autumn. ~w He was very kind about it. He said that perhaps it was tired.']], ['What did it sound like?', ['*~n She hums it. It is a small, plain note, and not quite right.', '~r I am a little flat. ~w I do it every evening, at the right place, so that it is not left out.']]], 'I will listen for it.');
      yield '~w Listen from different sides. ~t A hole should be the same everywhere. ~d It is not.';
    } },
    { id: 'note2', who: 'somi', again: 'turns', when: c => said(c, 'harp_note') && c.is('sack_in'), *say(c) {
      if (said(c, 'harp_pine') && once(c, 'harp_kit')) { yield '~q A kitchen? ~t In the wall? ~s There is no kitchen in the Windharp. ~w I would have swept it.'; return; } yield ['*~n She is humming. She stops when she sees you, and then goes on, because it is not finished.', '~t I went over the whole north side with a toothbrush. ~d It was very clean. It did not help.', '~w One, two, three. ~y And I do four. ~w And five. ~r We are nearly a band.'][c.day % 3];
    } },
    { id: 'foot', who: 'you', at: [-318, -330], label: 'Listen', when: c => c.is('sack_in'), *say() { yield '*~n One, two, three, nothing, five.'; yield '*~t The nothing is louder on the left. A nothing should not be louder on one side.'; } },
    { id: 'step', who: 'you', at: [-416.3, -344.8, 90], label: 'Listen', when: c => c.is('sack_in'), *say() { yield '*~n One, two, three. Then, where four should be, something very small. It rattles.'; yield '*~t It is round on the north-west, where there is no stair.'; } },
    { id: 'pine', who: 'you', at: [-405.5, -394.5, 142], label: 'Listen', when: c => c.is('sack_in'), *say(c) { yield '*~n Under the Late Student you can hear it perfectly. It is below you, on the outside of the wall.'; yield '*~r It sounds like a kitchen, a long way off.'; if (c.ally === 'wick') yield "@wick ~t You'd have to go off the edge, and round, and in. ~J I'd do it! ~y I'm just saying that I would."; } },
    { id: 'dobb', who: 'dobb', when: c => c.is('sack_in') && (said(c, 'harp_note') || said(c, 'harp_pine') || said(c, 'harp_step')), *say(c) {
      yield `~j ${ware(c)}s! Genuine... ~q A hole in what? ~F In the tune? ~r What tune?`; const i = yield ['Somi says that a note is missing.', 'You used to sell spoons, did you not?'];
      yield i === 0 ? '~y She hums it, you know. Every evening, at the same place. ~D For a year. ~r She is a little flat.' : '~p Spoons! Yes! ~r Gave them to the wind. All of them. Very moving. ~F There was a sunset.'; yield '~t It is an old mountain. ~r Things stop. ~d You should not go poking about on the north-west side. ~F Or on any side.';
    } },
    { id: 'slot', who: 'you', at: [-408, -408, 137], label: 'Look into the slot', again: 'always', when: c => c.is('sack_in'), *say(c) {
      if (once(c, 'harp_slo1')) { yield '*~n A sack is jammed in the stone. It is tied like something that nobody means to open again.'; yield '*~n The wind leans on it, and it rattles. You open it a little.'; yield '*~O Spoons. There are fifty.'; if (c.ally === 'dao') yield '@dao ~q Spoons? ~s In a working wall?'; if (c.ally === 'hanzei') yield '@hanzei ~r It is a relief. A secret that is only spoons.'; if (c.ally === 'wick') yield "@wick ~t You could make a thing out of fifty spoons. ~y I'm not going to. ~p I'm just thinking it."; if (c.ally === 'tavik') yield '@tavik ~L The fourth verse is SOUP.'; } else yield '*~n Forty spoons, in the way.';
      const i = yield ['(Pull the sack out.)', '(Hang the spoons in the slot, on strings.)', '(Leave it.)']; if (i === 0) { c.f.tale_harp = 1; deed(c, 'take_sack'); yield '*~n It comes out like a tooth. The wind goes in after it.'; yield '*~W Four.'; } else if (i === 1) { c.f.tale_harp = 2; deed(c, 'hang_spoons'); yield '*~n It takes all the string you have. They turn, and touch, and turn.'; yield '*~W Four. And fifty small remarks about it.'; } else yield '*~n You leave it. One, two, three. Rattle. Five.';
    } },
    { id: 'rain', who: 'somi', when: c => c.is('spoon_rain'), *say(c) { c.f.tale_harp = c.f.tale_harp || 1; yield '~O It rained. ~t It rained SPOONS.'; yield '~q Is that a thing, further up? ~F Should I have been told?'; yield '~J And then it played FOUR!'; } },
    { id: 'rain2', who: 'dobb', when: c => c.is('spoon_rain') && !said(c, 'harp_own'), *say() { yield '*~n He is picking up spoons. He is not calling out what they are.'; yield '~F Somebody must have lost these. ~r From a balloon, or so. ~d Thirty-eight. There should be... ~s I would imagine that there are more.'; } },
    { id: 'own', who: 'dobb', when: c => c.is('sack_held') || c.is('spoon_rain') || c.is('spoons_hung'), *say(c) {
      yield c.is('sack_held') ? '*~n He looks at the sack. He looks at the knot. He made that knot.' : c.is('spoons_hung') ? '*~n He has his head on one side. Far up, something is jingling.' : '*~n He holds up a spoon, and looks at himself in it, upside down.';
      yield '~F I said that I let them go. ~d I put them where I would not have to hear them.'; yield '~y Nineteen years of spoons. These fifty nobody wanted. ~d They rattle when you walk. Everybody hears that it is only you.';
      yield '~d So I came down from there without them, and I felt like a feather. ~y And at the bottom somebody was humming.'; yield '~D Every evening since. In the gap. I sit there and sell feathers, and I hear it.'; if (said(c, 'harp_knows')) { yield '~y And now she knows. ~F She has been here. With the broom.'; return; }
      const i = yield ['You have to tell her.', 'I will tell her.', 'Nobody has to know.']; if (i === 0) { c.f.tale_harp_who = 1; yield '~F Yes. ~y Yes. Tomorrow. ~r Tomorrow is short. The day after.'; } if (i === 1) { c.f.tale_harp_who = 2; yield '~F Would you? ~d No. ~y Would you?'; } if (i === 2) { c.f.tale_harp_who = 1; yield '~w No. ~D That is what I said, the first evening.'; }
    } },
    { id: 'back', who: 'somi', when: c => !c.is('sack_in') && !said(c, 'harp_dobbt'), *say(c) {
      if (!said(c, 'harp_note')) yield '~t It has a new note. No. It has the OLD note! ~d I hummed it for a year, so that it would keep.';
      yield c.is('spoons_hung') ? '~J It is BACK! ~t But it is also... ~q Is that cutlery?' : said(c, 'harp_rain') ? '~t It has played four ever since. Every time. ~J I counted!' : '~J It is BACK! Did you hear? ~W One, two, three, FOUR!'; if (c.is('spoons_hung')) yield '~t It is not correct. ~s It is not correct at all. ~J I love it.';
      const p = c.page('windharp'); if (p === 'amend' && !c.is('spoons_hung')) yield '~t "Carry something down." ~w You did. ~r It does not usually clank.'; if (p === 'publish') yield '~p Thirty people were on the stair. They all stopped. ~r One of them said, "Is it broken?"'; if (p === 'seal') yield '~w And nobody was here to hear it come back. ~J I was here!';
      yield c.is('spoon_rain') ? '~q Whose are they? ~t Spoons do not grow up there.' : '~q What was it?'; const i = yield [c.is('spoon_rain') ? 'Dobb used to sell spoons.' : 'A sack of spoons.', 'You should ask Dobb.', 'It was not you.'];
      if (i === 2) { yield '~W It was not? ~D ...Not the broom?'; yield '*~w She holds the broom a little further away, and then a little closer.'; return; }
      yield i === 0 ? (c.is('spoon_rain') ? '~t Yes. He gave them to the... ~d Not to the wind.' : '~q Spoons? ~t Who would carry SPOONS up a...') : '~q Dobb? ~t Why would Dobb...'; yield* finds(c);
    } },
    { id: 'whose', who: 'somi', again: 'turns', when: c => said(c, 'harp_back') && !said(c, 'harp_knows') && !c.is('two_days'), *say(c) { yield '~w I still hum it. ~r I am still flat. ~p It does not seem to mind.'; const i = yield ['It was Dobb.', '(Listen.)']; if (i === 0) { yield '~q What was Dobb?'; yield* finds(c); } else yield '*~c You listen. There are two of them now, nearly together.'; } },
    { id: 'dobbt', who: 'somi', when: c => c.is('two_days') && !c.is('sack_in') && !said(c, 'harp_knows'), *say(c) { c.f.t_harp_knows = 1; yield '~t Dobb told me. ~w He had a speech. There was a joke at the beginning, and then he left it out.'; yield '~d I swept for a year as if I had broken it. ~y I was angry until supper. I had never tried it before.'; yield '~w Then I was tired. ~c I gave him a broom.'; deed(c, 'dobb_sweeps'); } },
    { id: 'shout', who: 'dobb', when: c => said(c, 'harp_knows') && !said(c, 'harp_dobbt'), *say(c) { yield '~y She shouted at me. ~d It was a very small shout. ~D It was terrible.'; if (c.f.tale_harp_who === 1) yield '~d I was going to tell her. ~y I had a speech. ~r It had a joke in it.'; yield '~w Then she asked me which note I liked best. ~t I said the fourth. ~r She said, "Mondays. Bring your own broom."'; deed(c, 'dobb_sweeps'); } },
    { id: 'told', who: 'dobb', when: c => c.is('two_days') && !c.is('sack_in') && (!said(c, 'harp_knows') || said(c, 'harp_dobbt')), *say(c) { yield `~w I told her. ~r I walked round the stall nine times first. A man bought a ${ware(c).toLowerCase()}, just to make me stop.`; yield '~d She did not say that it was all right. ~t I noticed that. ~c Then she gave me a broom. I noticed that, too.'; } },
    { id: 'after_s', who: 'somi', again: 'turns', when: c => said(c, 'harp_knows') && !c.is('sack_in'), *say(c) { yield ['~r Dobb sweeps on Mondays. He is not good at it. ~w He talks to the steps. ~t I had not thought of that.', '~w I do not have to hum it any more. ~r I do, though. ~c We are in harmony, a little.', c.is('spoons_hung') ? '~t A visitor asked if the wind people had spoons. ~r I said, one of them did.' : '~c One, two, three, four, five. ~w I used to be afraid of four.'][c.day % 3]; } },
    { id: 'after_d', who: 'dobb', again: 'turns', when: c => said(c, 'harp_own') && !c.is('sack_in'), *say(c) { yield c.is('spoons_hung') ? ['~d That is them. ~W They sound all right, do they not? From down here.', '~t Nobody wanted them for nineteen years. ~w And now people sit down for them.'][c.day % 2] : ['~J Genuine Wind House spoons! ~w These ones actually are.', '~r I sold one, to a lady with soup. ~W She said, "What a nice spoon." ~d I had to stand behind the stall.'][c.day % 2]; } },
  ],
  calls: [{ on: 'slot_missed', who: 'you', text: 'The mountain breathes out. It seems to be willing to try that again.' }, { on: 'harp_whole', who: 'somi', text: 'One, two, three... FOUR!' }],
  note: c => !c.is('sack_in') ? (said(c, 'harp_knows') ? 'The Windharp has all its notes. Dobb sweeps on Mondays.' : said(c, 'harp_own') || said(c, 'harp_back') ? 'The Windharp has its fourth note back. Somi does not know whose spoons they were.' : 'The Windharp has its fourth note back. Somi will want to hear that it was not her broom.') : said(c, 'harp_slo1') ? 'A sack of fifty spoons is stuck in the north-west wall of the Windharp.' : said(c, 'harp_pine') ? 'The missing note is outside the north-west wall, below the Late Student. There is a ledge. There is no stair.' : said(c, 'harp_note') || said(c, 'harp_foot') || said(c, 'harp_step') ? 'The Windharp plays one, two, three, five. The hole is louder on one side. Listen from higher up.' : 'Somebody at the foot of the Windharp hums one note every evening.',
};
/** What Dobb sells: baskets, once the page asks people to carry something down. */
const ware = (c: TC) => c.page('windharp') === 'amend' ? 'Basket' : 'Feather';
function* finds(c: TC): Generator<Y, void, any> { c.f.t_harp_knows = 1; yield '*~n She looks down the path, to the stall.'; yield '~D Oh. ~d He was so kind about it.'; yield '~y He heard me. Every evening. ~D He could hear me from there.'; yield '~s I am going to be angry. ~t I have not done it before. ~q How long does it usually take?'; const i = yield ['Until supper.', 'As long as you like.']; yield i === 0 ? '~s Then I had better start.' : '~s Good. ~t I will begin with his hat.'; }

export const TALES: Tale[] = [stone, dock, bell, knock, grass, mule, lamp, harp];
/** The tales whose world side is built (src/game/tales). Nobody says a word about the others. */
export const BUILT: string[] = ['bell', 'stone'];
const built = () => TALES.filter(t => BUILT.includes(t.id));

/** Which page a person speaks for in the main story. That always comes first. */
const VOICE: Record<string, [page: string, side: 'a' | 'b']> = { yun: ['harbour', 'a'], pell: ['harbour', 'b'], ommi: ['flats', 'b'], sool: ['magpie', 'a'], jin: ['magpie', 'b'], liang: ['terns', 'a'], hesh: ['terns', 'b'], brakka: ['tollgate', 'a'], fen: ['tollgate', 'b'], sanna: ['mirror', 'a'], dru: ['mirror', 'b'], somi: ['windharp', 'b'], dobb: ['windharp', 'a'] };
/** Said by those who can finish a page, when it is ready and there is something else to talk about as well. */
const WHICH: Record<string, string> = {
  yun: '~r You have two faces on. ~q Which one is for me?', ommi: '~r Two things, then. ~s I have one pair of ears.', sool: '~p Business first, my dear, or business first?', jin: '~w Sit. ~q Is it the page, or is it the other thing?', liang: '~t One matter to a form, please. ~q Which?', hesh: '~r You are standing on two paths. ~w It is bad for the knees.',
  brakka: '~q Is this the page? ~s Or have you come about my road?', fen: '~t One question at a time. ~w Hands up.', sanna: '~w You look as if you had two letters for me.', dru: '~s Two things? ~w Whisper the first one.', somi: '~t You are out of breath twice. ~q What is it?', dobb: '~j Two feathers! ~r No? ~q Two questions?',
};
/** The main story still needs this person to itself. */
const busy = (c: TC, id: string) => id === 'spirit' ? !c.has('spirit') : id === 'pao' ? !c.is('sarge_down') : id === 'noro' ? !c.has('ledger') : id === 'ruyen' ? !c.f.begun || c.page('harbour') === undefined || c.f.q === 'end' : !c.f['t_' + id] || (!!VOICE[id] && !c.f[`h_${VOICE[id][0]}_${VOICE[id][1]}`]);

/** Lines of the main story that a tale has made untrue. */
export function mend(c: TC, line: string): string {
  if (line.includes('Frogs are back at full strength.') && (c.is('deer_out') || c.is('fawn_out') || c.is('deer_ran'))) return '~s They were back. At full strength. ~d A dreadful row. ~D I would give a great deal for it.';
  if (+(c.f.tale_dock ?? 0) > 0 && line === 'Mind the third plank.') return 'Mind the third plank. ~t It is nailed down now. ~w I still mind it.';
  return line.replaceAll('Regret', muleName(c));
}
const heard = (c: TC, t: Tale, b: Beat) => said(c, `${t.id}_${b.id}`);
/** What this person has to say about a tale now, if anything: first what is new, then what can be said again. */
export function beatOf(c: TC, id: string): [Tale, Beat] | undefined {
  const mainNext = !!c.f['tale_n_' + id];
  for (const [now, fresh] of [[true, true], [false, true], [false, false]]) for (const t of built()) for (const b of t.beats) if (b.who === id && (!now || b.now) && (fresh ? !heard(c, t, b) : heard(c, t, b) && (b.again === 'always' || (b.again === 'turns' && !mainNext))) && b.when(c)) return [t, b];
}
/** One beat, and the memory of it. */
export function* play(c: TC, t: Tale, b: Beat): Generator<Y, void, any> { c.act('beat:' + t.id); yield* b.say(c); c.f[`t_${t.id}_${b.id}`] = 1; }
/** A person of the main story, with their tales in front: `TALK[id]` becomes `told(id, TALK[id])`. */
export function told(id: string, main: Talk): Talk {
  return function* (c0: C) {
    const c = c0 as TC, hit = busy(c, id) ? undefined : beatOf(c, id); let go = !!hit; if (hit && WHICH[id] && c.ready(VOICE[id][0])) { yield WHICH[id]; go = (yield ['The page.', 'The other thing.']) === 1; }
    if (hit && go) { c.f['tale_n_' + id] = 1; yield* play(c, ...hit); return; } c.f['tale_n_' + id] = 0; /* after a tale, the main story has its turn */
    const g = main(c); let r = g.next(); if (hit && Array.isArray(r.value)) r = g.next(0); /* the page was asked for, so it is not asked again */ while (!r.done) { const y = r.value; r = g.next(yield (typeof y === 'string' ? mend(c, y) : y)); }
  };
}
/** Things to look at now: the game shows the label near `at` and plays the beat with `talk('you', …)`. */
export const sights = (c: TC): [Tale, Beat][] => built().flatMap(t => t.beats.filter(b => b.who === 'you' && (!heard(c, t, b) || b.again === 'always') && b.when(c)).map((b): [Tale, Beat] => [t, b]));
