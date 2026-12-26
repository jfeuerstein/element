// Everything that is said in the last four houses: the house of strings, the letter writer's, the shadow house, the house of the swallows. Rooms: src/models/plans3.ts, what the things do: src/game/acts3.ts. Tone: story.ts.
import type { Home } from './houses';
import type { Choice } from '../game/state';
import type { C } from './story';
const n = (c: C, k: string) => Number(c.f[k] ?? 0), once = (c: C, k: string) => { if (c.f[k]) return false; c.f[k] = 1; return true; }, turn = (c: C, k: string, of: number) => { const i = n(c, k); c.f[k] = i + 1; return i % of; };
type F = Record<string, number | string>;

// ───────── the house of strings, up the hill of the harbour
/** The five strings from the lowest to the highest, called after the weather each is good for. */
export const WEATHER = ['Fog', 'Rain', 'Wind', 'Sun', 'Frost'];
/** What has been plucked, as three digits from 1 to 5: `tune` in the save. */
export const tuneOf = (f: F): number[] => { const t = String(f.tune ?? ''); return /^[1-5]{3}$/.test(t) ? [...t].map(Number) : []; };
const inWords = (t: number[]) => t.map((i, k) => (k ? WEATHER[i - 1].toLowerCase() : WEATHER[i - 1])).join(', ');
/** What she makes of it. There is no wrong one. */
export function verdict(t: number[]): string {
  const [a, b, c] = t; if (a === b && b === c) return ['~n Fog, fog, fog. ~w That is November. I have not heard it so exactly in years.', '~n Rain three times. ~r My roof has just asked who you are.', '~n Wind, wind, wind. ~w Up at the Windharp they would give you a chair for that.', '~n Sun, sun, sun. ~r Somebody is going away, or is in love.', '~n Frost, frost, frost. ~s One hears one\'s own teeth in it. ~w It is beautiful.'][a - 1];
  if (a < b && b < c) return `~n ${inWords(t)}. ~w It goes up and does not look back. ~n One could get out of bed to that.`; if (a > b && b > c) return `~n ${inWords(t)}. ~w It comes down the way somebody comes down a stair who has been up a long time.`;
  if (a === c) return `~n ${inWords(t)}. ~r It goes out, has a look, and comes home again. ~w I know people like that.`; if (a === b) return `~n ${inWords(t)}. ~n It knocks twice, and then the door opens.`; if (b === c) return `~n ${inWords(t)}. ~w And it stays there. ~n Most tunes cannot do that. They always want to be going.`;
  return b > a ? `~n ${inWords(t)}. ~r That is a Tuesday. ~w Quite exactly a Tuesday.` : `~n ${inWords(t)}. ~n It bends its knees first, and then it jumps.`;
}
export const STRINGS: Home = {
  label: 'Go in',
  host: { id: 'home.wenna', name: 'Wenna', role: 'Tunes the house.', pitch: 0.86, look: { skin: 0xb87a50, hair: 0xd8d2c8, fem: 1, age: 'elder', hairStyle: 'loops', coat: 0x5a6a86, trim: 0xe8d8a8, scarf: 0xb5653f, eye: 0x4a5a5e, stout: 1.06, seed: 331 }, pose: 'sit' },
  *talk(c) {
    const t = tuneOf(c.f), damp = c.f.damp === 1;
    if (once(c, 'h_strings')) {
      yield '~n Is it raining? ~w Do not say anything. ~h ...No. The low one would have told me.'; const i = yield ['What is all this?', 'May I touch it?', 'Do you live IN it?'];
      if (i === 0) yield '~n Rigging. From nineteen boats that do not need it any more. ~w A house stands in the wind the whole day. It is a pity if nobody hears that.'; if (i === 1) yield '~n Everybody who comes in touches it. With an ear, most of them.'; if (i === 2) yield '~n Whoever builds a fiddle always has to stay outside. ~r I am a practical person.';
      yield '~n When the wood is damp it lets go, and everything drops by half a note. In the evening, in the morning. ~h Then I go round and pull it up again. ~w That is what I do. I hold up the evening.'; return;
    }
    if (t.length && once(c, 'h_tune')) { yield `~w You have left something here. ~n ${inWords(t)}. It hung in the post until midnight.`; yield '~n A tune goes out by the chimney, like everything. ~r Wait one day, and then listen to who has it.'; return; }
    if (t.length && n(c, 'tune_out') && once(c, 'h_tune_out')) { yield '~j I have heard it! From down there! ~n Whoever it was had the last note a little too low. ~w So it was damp on the quay.'; return; }
    if (!t.length && turn(c, 'said_pluck', 2)) { yield '~n Those five by the window are for visitors. ~w Go on. They only have weather in them, and all weather goes together.'; return; }
    const k = turn(c, 'said_strings', 5);
    if (k === 0) yield damp ? '~n Hear that? It has gone down by half a note. ~d The whole house is a little sadder now, and it means nothing at all. ~w I have often thought that this would be good to know about people too.' : '~n Dry. It all stands as it should. ~w On such days I have nothing to do, and I do it very carefully.';
    if (k === 1) yield '~n My knee says rain, and the low string says no. ~r I trust the string. My knee has always wanted attention.';
    if (k === 2) yield '~n In the war they came because of the wires. "A signal station." ~s They sat in here for three days and wrote everything down. ~r Later somebody told me that they had tried to decode it. It was a damp week. ~w They must have thought that we were losing heart.';
    if (k === 3) yield '~n The thin one up there, that runs into the roof, I have never plucked. ~h It does that by itself. Twice a year. ~n I put it down in the diary, and I do not ask.';
    if (k === 4) yield '~n You walk through them as if they were asleep. ~w That is right. Those who are careful are the loudest.';
  },
};

// ───────── the letter writer, in the middle of the harbour
/** `home_letter`: 1 to 3, the line that was given him; `letter_day`: when. */
export const LAST = ['"I should have counted twice."', '"I do not know how one says it."', '"On Thursdays there is soup."'];
const open = (f: F) => !Number(f.home_letter ?? 0);
export const LETTERS: Home = {
  label: 'Go in',
  guests: [
    { id: 'h1', spot: 'desk', hours: [[7.5, 12.2], [16, 22]], mask: true, pose: 'low', name: 'The letter writer', label: 'the letter writer', pitch: 0.95, *talk(c) {
      const p = n(c, 'home_letter');
      if (once(c, 'h_letters')) {
        yield '~n Mind the third line, it is still wet. ~w Sit down. ~q To whom?'; const i = yield ['I only wanted to look.', 'You write for people?', 'I can write myself.'];
        if (i === 0) yield '~n That is what most of them say. ~w Then they sit down, and it is to their sister.'; if (i === 1) yield '~n Whoever cannot do it comes to me. And whoever can, and cannot do it. ~n That is the greater number.'; if (i === 2) yield '~w Everybody can. Up to a certain line.';
        yield '~n By day I carry them round, and in between I sit here. ~s I know this whole street. ~n Nobody has ever noticed. They think that I am the one with the hat.'; return;
      }
      if (c.f.ally === 'dao' && once(c, 'h_letters_dao')) {
        yield '*~n He looks past you at Dao Mei. She is standing in front of a line, and is looking at one of the letters for a long time.'; yield '~n Is there somebody you would like to write to?'; yield '@dao ~n No. ~d ...What does one of these say? Any one.';
        yield '~n That one? ~w "The roof is finished. Come and see it. Bring the dog."'; yield '@dao ~q That is all?'; yield '~w It took him two hours.'; yield '@dao ~d ...Huh. ~w Then I could say one like that, too.'; yield '*~n He takes a fresh sheet, puts it down in front of him, and does not write anything on it. It lies there, in case.'; return;
      }
      if (open(c.f)) {
        if (!n(c, 'asked_letter')) { c.f.asked_letter = 1; yield '~n The two at the very back have hung there since the spring. ~s They are dry. ~d They each want one more line.'; yield '~n I am not allowed to say anything about it. ~w Reading is allowed. They hang there, after all.'; return; }
        if (!c.f.read_his) { yield '~n At the very back. The two on the last line. ~w I shall look out of the window meanwhile.'; return; }
        yield '~n You have read it. ~d He comes in the evening, at half past five, and says the whole letter once more from the front. And then he says: "And so on."'; yield '~n It does not go on. That is the difficulty. ~q What would you write there?';
        const i = yield [...LAST, 'I do not know.']; if (i === 3) { yield '~w No. ~n Nor does he.'; return; }
        c.f.home_letter = i + 1; c.f.letter_day = n(c, 'today'); yield '*~n He writes it down. He does it slowly, and makes the full stop with great care.';
        yield i === 0 ? '~d Yes. ~n That is what he has been counting round and round.' : i === 1 ? '~d Yes. ~n That is the only thing he has really said, all these months. I had only not taken it for the letter.' : '~q Nothing else? ~d ...No. ~n She does not have to answer it. She only has to come, or not. ~w That is a great deal of room for one line.';
        yield '~n I shall read it to him tonight. If he nods, I put it under her door. ~s And of her own I have told you nothing.'; return;
      }
      if (n(c, 'letter_out') && once(c, 'h_letter_out')) { yield p === 1 ? '~n Have you been down there? They sit on ONE bench. ~w They do not talk. They count. ~n Out loud, both of them. It comes out the same.' : p === 2 ? '~n He walks past her door. ~s Every day, and every day a little more slowly. ~w I have worked it out. In about a week he will be standing still.' : '~n She brought the pot back. Washed. ~w And there was something in it. ~n One does not give back an empty pot. Not in this street.'; yield '~n Hers has been fetched, by the way. ~w She said that she did not need it any more. She took the peg as well.'; return; }
      if (p && !n(c, 'letter_out')) { yield '~n He nodded. ~s It took a while. ~n It lies under her door. ~d Now nobody can do anything.'; return; }
      const k = turn(c, 'said_letters', 4);
      if (k === 0) yield '~n A letter costs an egg. ~n A love letter costs two. ~r There is more crossing out.'; if (k === 1) yield '~n I write what they say. What they MEAN I leave a little room for, at the edge. ~w You would be surprised how many people read the edge.';
      if (k === 2) yield '~n To the authorities I write for nothing. Out of pity. ~r For the authorities.'; if (k === 3) yield '~n The most difficult word is the first. ~d "Dear" is quickly written. ~n And then they sit there.';
    } },
    { id: 'h2', spot: 'left', hours: [[8.4, 10.6]], mask: true, when: f => open(f), pose: 'low', name: 'The woman with the broom', label: 'the woman with the broom', pitch: 1.05, *talk(c) {
      if (once(c, 'h_let_h2')) { yield '~n I am only having something written. ~s To a relation. ~n A long way away.'; yield '~d Forty steps.'; return; }
      yield turn(c, 'said_let_h2', 2) ? '~n I come early. Then there is nobody here. ~d There is always a second cushion lying there, and it is always still pressed down. ~n I do not ask.' : '~d He writes very well. It is all in it. ~D That is what is the matter with it.';
    } },
    { id: 'h3', spot: 'right', hours: [[17.4, 19.6]], mask: true, when: f => open(f), pose: 'low', name: 'The man from the shop', label: 'the man from the shop', pitch: 0.86, *talk(c) {
      if (once(c, 'h_let_h3')) { yield '~n It is about the till. ~s A business letter.'; yield '~d ...I am looking for the ending.'; return; }
      yield turn(c, 'said_let_h3', 2) ? '~n In the evening it is quiet here. ~d In the mornings somebody else comes, he says. ~n Everybody has something.' : '~d I am good with numbers. ~D One would think that it helps.';
    } },
  ],
};

// ───────── the shadow house, just behind the first quay
export const SHADOWS: Home = {
  label: 'Go in',
  host: { id: 'home.tibbe', name: 'Tibbe', role: 'Five. Sits at the front.', pitch: 1.5, look: { skin: 0xc68b61, hair: 0x2a1d1c, fem: 1, age: 'child', hairStyle: 'bun', coat: 0x4d7a94, trim: 0xf0e4c0, length: 'short', eye: 0x5a3a26, seed: 334 }, pose: 'sit', hours: [17.2, 22.6] },
  *talk(c) {
    if (once(c, 'h_shadows')) { yield '~j You have to sit! ~n And not say anything. Only we may say anything.'; yield '~n It is about somebody with a map. ~h It is always about somebody with a map now. ~r Before that it was about a goat.'; return; }
    if (c.f.t_play && once(c, 'h_shadows2')) { yield '~q Is that you? ~t It looks like you. But you are much smaller on the cloth.'; return; }
    const k = turn(c, 'said_shadows', 3); if (k === 0) yield '~n Pell thinks that we do not see her feet. ~s We do see her feet.'; if (k === 1) yield '~n Our door is going to be blue. ~h Then you will always know where we live.'; if (k === 2) yield '~d Bo is allowed to stay until it is over. ~j And then it is over, and we are BOTH still here!';
  },
  guests: [
    { id: 'pell', spot: 'behind', hours: [[17.2, 24], [0, 4]], comes: true, pose: 'idle', *talk(c) {
      if (once(c, 'h_pell_play')) { yield '~w Ah. You have found the back. ~s Do not tell them how it works. They have known for years, and they are so polite about it.'; yield '~n In the day I hear everything over the tea. In the evening it has to go somewhere. ~r This way I need not even open my mouth. Hardly.'; return; }
      const k = turn(c, 'said_pell_play', 4); if (k === 0) yield '~n The rod is at the neck. The two canes are for the hands. ~w Everything else they have to do by themselves.'; if (k === 1) yield '~n I play only what has happened. ~s What has not happened, people tell each other anyway.';
      if (k === 2) yield '~n You are easy to do. A coat, a scarf, a roll under the arm. ~r The scarf is the only one that has any colour. ~w You have to be able to find yourself, if you have been away.'; if (k === 3) yield '~n If the lamp smokes, it was night. If a moth sits on the cloth, it was a dragon. ~w One has to be able to use what comes.';
    } },
    { id: 'bo', spot: 'c2', hours: [[17.2, 22.6]], comes: true, pose: 'low', *talk(c) {
      if (once(c, 'h_bo_play')) { yield '~j This is the best place! From there you can see it, and from HERE you can see it first!'; return; }
      const k = turn(c, 'said_bo_play', 3); if (k === 0) yield '~n I know how it ends. ~r It has not ended yet. But I know how.'; if (k === 1) yield '~n Pell always makes the hands wrong. You do not wave like that. ~h You hardly wave at all.'; if (k === 2) yield '~w I would like to be in it. ~n Only from the side. Only quickly.';
    } },
  ],
};

/** What is played: one picture for each thing that has happened. `set` is what stands on the cloth, `how` what is done with it, `who` stands beside. */
export interface Shot { set: string; how?: Choice | 'walk' | 'deed' | 'ally' | 'past' | 'end'; text: string; sec?: number; /** what is called out from the cushions */ call?: string }
const PAGE: Record<string, [string, string, string, string]> = { // the place, and what became of it: publish, seal, amend
  harbour: ['The town with three names.', 'It was given the old name from the war: Port Vigilance.', 'It was given back its first name: Saltlantern.', 'It was given the name that everybody says anyway: Halfway.'],
  flats: ['The road that is only there twice a day.', 'Now it is on the map, and everybody can walk it.', 'The page says nothing of it. Ommi says nothing either.', 'It is on the map together with the hours at which it drowns you.'],
  magpie: ['The iron ship with a market in her belly.', 'The market is on the map.', 'On the map there is only a wreck.', 'The market is on the map, and so is the back door.'],
  terns: ['The steps under the great tree.', 'The lines were drawn as they were staked.', 'There is not one line on that page.', 'The names from the root were written down, one to a field.'],
  tollgate: ['The tunnel under the pass, with a school in it.', 'The tunnel is on the map.', 'Nothing was said about a tunnel.', 'It is on the map as a school. Carts before and after.'],
  mirror: ['The lake that is somebody.', 'The spring was drawn, for the sick.', 'It was drawn as a lake. Only as a lake.', 'A door was drawn in the water, with hours on it.'],
  fold: ['The valley that had been left out.', 'It was drawn. With everything.', 'It was left out again. This time on purpose.', 'Only a letterbox was drawn.'],
  windharp: ['The house with the nine strings.', 'The stair was drawn, up to the very top.', 'The page says that nobody can get up there.', 'Their rule was written down: carry something down.'],
};
const HOW: Record<Choice, number> = { publish: 1, seal: 2, amend: 3 };
/** One thing that was done in a house; the last in the list that has happened is played. */
const DEEDS: [string, number, string, string][] = [
  ['home_bowl', 2, 'bowl', 'Somebody carried a bowl of soup through the whole town, and spilled none.'], ['home_sail', 3, 'sail', 'Somebody held the edge of a sail for an hour, and did not pull.'], ['home_tide', 2, 'boat', 'Somebody brought word that Rike had come home, under oars.'], ['home_hatch', 3, 'seal', 'Somebody sat still for so long that a seal came up through the floor.'], ['home_salt', 1, 'line', 'Somebody moved a line of salt by the breadth of one hand.'],
  ['home_root', 2, 'bowl', 'A cup slid down a root, and an assessor was not cross.'], ['home_bell', 1, 'bell', 'One bell was allowed to ring. Once.'], ['home_loaf', 1, 'loaf', 'Somebody baked a loaf. There are several opinions about it.'], ['home_ship', 1, 'boat', 'Somebody crossed the sea in a room, in one night.'], ['home_goose', 1, 'goose', 'Somebody bowed to a goose, and it was returned.'], ['home_letter', 1, 'paper', 'A letter got its last line.'], ['tune', 111, 'string', 'Three notes got out by the chimney.'],
];
const ALLY: Record<string, string> = { dao: 'And with them goes Dao Mei. She has brought her hands.', tavik: 'And with them goes Tavik. The sea carries his things.', hanzei: 'And with them goes Hanzei. He is not angry. That is his face.', wick: 'And with them goes Wick, wherever the kite is going.' };
export interface Done { pages: [string, Choice][]; flags: F; ally: string; /** what comes next, in the game's own words */ next: string; begun: boolean }
/** The play of this evening: at most nine pictures. With more pages than four the older ones pass by in one. */
export function play(d: Done): Shot[] {
  const f = d.flags, S: Shot[] = [{ set: 'hill', how: 'walk', text: 'Somebody comes over the hill.', sec: 3.6 }], P = d.pages.filter(([p]) => PAGE[p]), deed = [...DEEDS].reverse().find(([k, v]) => Number(f[k] ?? 0) >= v);
  if (!P.length && !deed && !f.guo) return [...S, { set: 'hill', how: 'end', text: 'We do not know yet.', sec: 3.2, call: 'Bo: "I know."' }];
  /* the more there is at the end, the fewer of the pages come one by one */ const room = f.fin ? 2 : f.guo && f.tenpa ? 3 : 4, old = P.length > room ? P.slice(0, P.length - (room < 4 ? room : 3)) : [], late = P.slice(old.length), many = (h: Choice) => old.filter(q => q[1] === h).length, w = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
  if (old.length) { const a = [many('publish') && `${w[many('publish')]} shown to everybody`, many('seal') && `${w[many('seal')]} kept quiet`, many('amend') && `${w[many('amend')]} drawn in another way`].filter(Boolean).join(', '); S.push({ set: 'pages', text: old.length === 1 ? `First there was one page: ${a}.` : `First there were ${w[old.length]} pages: ${a}.`, sec: 4.2 }); }
  late.forEach(([p, h], i) => S.push({ set: p, how: h, text: `${PAGE[p][0]} ${PAGE[p][HOW[h]]}`, sec: 4.4, call: i === 0 && h === 'seal' ? 'Tibbe: "But WE know it!"' : i === 1 ? 'Bo: "I was there. Nearly."' : undefined }));
  if (f.guo) S.push({ set: 'bridge', how: 'past', text: `${f.tenpa ? 'Before all that there were five. One of them' : 'Before all that there was one who'} broke his own bridge. First he sent everybody off it.`, sec: 4 }); if (f.tenpa) S.push({ set: 'harp', how: 'past', text: `${f.guo ? 'And' : 'Before all that there were five, and'} they let eight pages fly out over the sea.`, sec: 3.8 });
  if (deed) S.push({ set: deed[2], how: 'deed', text: deed[3], sec: 3.8 }); if (d.ally && ALLY[d.ally]) S.push({ set: d.ally, how: 'ally', text: ALLY[d.ally], sec: 3.8, call: { dao: 'Tibbe: "Her hands ARE that big."', tavik: 'Bo: "And it was wet everywhere!"', hanzei: 'Tibbe: "It is, too."', wick: 'Bo: "He let me hold it once."' }[d.ally] });
  if (Number(f.fin ?? 0)) S.push({ set: 'pages', how: 'end', text: ['And then it was a book, and there were nine hundred of it.', 'And then every page went to a house of its own.', 'And then it lay open on the quay, with a pencil beside it.'][Number(f.fin) - 1], sec: 4 });
  else if (P.length === 8) S.push({ set: 'pages', how: 'end', text: 'Eight pages. The boards are full.', sec: 3.6 });
  S.push({ set: 'hill', how: 'end', text: Number(f.fin ?? 0) ? 'And the one with the map? Is still walking about.' : d.next ? `And tomorrow: ${/^(Talk|Mark|Go|Choose|Look|Climb|Finish) /.test(d.next) ? d.next[0].toLowerCase() + d.next.slice(1) : d.next}.` : 'And tomorrow we shall see.', sec: 3.6 }); /* never longer than forty seconds */ const all = S.reduce((a, s) => a + s.sec!, 0); if (all > 40) for (const s of S) s.sec! *= 40 / all; return S;
}

// ───────── the house of the swallows, at the Stub
/** Where the birds come from: the places nobody has found yet (near.ts), told as a way over the land and a sign in it. */
export const SIGNS: Record<string, string> = {
  edge: 'The pair over the door comes in from the north, from behind Tollgate, where the ground simply stops. ~n A small stone stands there, right at the drop. They sit on it and look down. ~r I do not know what a bird sees in that.',
  packed: 'The ones with the clay on their beaks. ~n They get it by the broken bridge at Tollgate, on the side away from the fort. Seven stones lie in the grass there, all in one row, and it is always damp under the fourth.',
  nowhere: 'The Upstairs family. ~n They come from the west, from far above the last terrace of the Tern Steps. ~t There must be a stair up there. She lands with little hops, one after the other, and it is always nine.',
  names: 'The ones with the wet feet. ~n They hunt over the bell that hangs under water, round the drowned chapel. ~n At the foot of its wall they fly quite low, and slowly, and turn their heads. ~r As if there were something to read.',
  calf: 'Those who come last. ~n A long way, all along the coast in the west, over the beach with the Long Lady. They circle out there over open water, always over the same spot. ~d Low. As if there were a second one.',
  anchor: 'The young ones hardly go anywhere. ~n A stone\'s throw west of here they turn round over the water. There is something on the bottom that shines. It was not in the books last year.',
  line: 'Number six. ~n A long way to the north-east, to the arch that they call the Needle\'s Eye. She does not fly through it. She sits on top, where one can see down on both sides. ~w Every evening. She is no longer young.',
  bird: 'The one with the soot on her breast. ~n It comes from Tollgate, from high over the river, on the far side of the broken bridge. ~t There is a fireplace there with no house round it.',
  hull: 'The Ironmongers. ~n They nest here and they live there: on the wreck at the Magpie Shore, right at the top, where she sticks out of the sand furthest. They have rust under their claws.',
  hat: 'The one with the straw. ~n Straw from a hat, that is not from a field. It comes from the stone head on the shore of Mirrormere. ~r From quite far up on the stone head.',
  spare: 'The Pirates. ~n They have red paper in their nest. It comes from the rocks between the Needle\'s Eye and the Fold. ~n High up. Something is tied down there.',
  nest: 'The new ones, over the bed. ~n They have been to somebody else\'s nest and have stolen from it. Red cloth, with a bow in it. ~n Far in the west, on the heights over the Tern Steps, on the side of the Windharp.',
};
export const NESTS: Home = {
  label: 'Go in',
  guests: [{ id: 'noro', spot: 'host', comes: true, pose: 'idle', *talk(c) {
    if (once(c, 'h_nests')) {
      yield '*~n Noro is already inside. He must have gone round by the other side. He is standing under an umbrella.'; yield '~t Visitor, inside. ~s Please on the chalk. ~n Not on the straw, and not under number four. Number four aims.';
      const i = yield ['Why do you not shut the window?', 'How many are there?', 'Is that an umbrella over your bed?'];
      if (i === 0) { yield '~n I had shut it. One evening, nine years ago. There was a draught.'; yield '~d In the morning they were sitting on the sill. All of them, in one row, and they were looking in. ~n They did not make any noise about it.'; yield '~n Since then it stands open.'; }
      if (i === 1) yield '~t Fourteen nests. Thirty-one coming in, last night. ~D It should be thirty-two. ~n I leave the lamp on.'; if (i === 2) yield '~n Yes. ~t I have worked it out. A roof is cheaper than fourteen conversations.'; return;
    }
    if (n(c, 'home_nests') && once(c, 'h_nests_32')) { yield '~W Thirty-two. ~t I have counted it three times. ~w She must have come in when you were lying there. ~n You are very good at lying there.'; return; }
    const left = String(c.f.signs_left ?? '').split(',').filter(Boolean), told = String(c.f.signs_told ?? '').split(',').filter(Boolean), id = left.find(q => !told.includes(q));
    if (id && c.f.sign_day !== c.f.today) { c.f.sign_day = c.f.today; c.f.signs_told = [...told, id].join(','); yield told.length ? '~t Yesterday\'s I still have to tell you. I have put it down.' : '~n One can tell where they have been. ~t One only has to look at what they bring back with them. ~n I write it all down.'; yield '~n ' + SIGNS[id]; if (!told.length) yield '~n I have never been there. ~w One cannot go everywhere, with a lamp.'; return; }
    if (id) { yield '~t One a day. ~n I have to be able to keep up with the writing. ~n Come tomorrow.'; return; }
    if (!left.length && once(c, 'h_signs_all')) { yield '~t You have been everywhere they go. ~d I looked it up twice. ~w Then you can tell ME something.'; return; }
    const k = turn(c, 'said_nests', 4);
    if (k === 0) yield '~n When they come home at dusk, I light the lamp. ~t People say that it is because of the ships. ~w It is also because of the ships.'; if (k === 1) yield '~n Under each one there is a board. ~n Because of the bed. And because of the name. ~t Whoever has a name can be entered.'; if (k === 2) yield '~n In the winter it is empty. ~d Then I sweep. ~D That is quickly done.'; if (k === 3) yield '~n Ommi says I should talk to people more. ~t I talk to fourteen families. ~r None of them has ever asked me about the weather. They look out themselves.';
  } }],
};

export const ROOM3 = {
  strings: {
    five: 'Five strings stand in front of the window, from the thick one to the thin one. Each has a tag of paper.', ask: ['The first note?', 'And the second?', 'And the last?'], done: '*~n They go on for a while by themselves. The house listens to it as well.', again: '*~n The old one is still in the post. You put a new one on top of it.',
    pegs: ['*~n Pegs, as thick as an arm, in a board as big as a door. Round every peg runs a groove where a hand has been.', '*~n Under each there is a boat\'s name. "Third Patience." "Good Enough." "Your Mother."'], turn: ['*~n You lean on the peg. Somewhere above you something sighs, and is right.', '*~n You turn it a little. It gives a creak, and then you hear it: just there. ~w She nods, without looking.', '*~r You turn it a little too far. The whole house looks at you. You turn it back.'],
    diary: ['*~n On the wall there are strips of paper, one for each day, and on each there is a single dot. The higher the dot, the drier it was.', '*~n You step back. It goes up and down through eleven years, along the whole wall.', '*~w One could play it. ~n Somebody has written beside it: "Takes four hours. Nice in the middle."'],
    weed: ['*~n A strip of seaweed on a nail. If it is soft, there will be rain. If it is hard, there will be none.', '*~r Below it a slip: "Second opinion."'], post: ['*~n You put your ear to the post. All of them come together in here.', '*~w Far below, quite slow, there is something under the notes. It comes and goes twice a day. ~n It is the sea. The house stands on the same rock.'],
    kettle: ['*~n The kettle has been hung up on a string. When it boils it sings a fifth.', '*~r There is also a pot. The pot is not allowed to join in.'], chair: ['*~n You sit down on the cushion at her feet. Nobody says anything. A door shuts somewhere in the street, and the third string has an opinion about it.', '*~w After a while you no longer hear where the house stops.'],
    dream: 'The thinnest string runs up into the roof and does not come out again. It is trembling a little.',
  },
  letters: {
    price: ['*~n A board by the door. "A letter: one egg. A love letter: two. To the authorities: free."', '*~n And under it, smaller: "I write what you say. What you mean costs nothing either, but you have to say it."'],
    lines: ['*~n "Dear Aunt, I am well. The boat is well. Of the hat I do not wish to speak."', '*~n "To the Harbour Office. There is a hole in the road before my house. I have given it a name now, since it seems to be staying."', '*~n "My dear. The dog sleeps on your side now. ~n Only the front half of him."', '*~n "Father. You were right about the roof. You were not right about him."', '*~n "To whoever has found my left shoe. Keep it. I have thought about it for a long time, and I give up."', '*~n "Dear sister, there is nothing new. ~w I only wanted you to have something in your hand."'],
    unsent: ['*~n A box without a lid: "Written. Not sent." It is nearly full.', '*~n On top lies a sheet with a single word on it. "Come."', '*~d You put it back the way it lay.'], ink: ['*~n Soot, glue and a little salt water. On the pot: "Dries slowly. That is on purpose."', '*~n Until it is dry one can still change one\'s mind.'],
    stools: ['*~n Two cushions stand before the desk, as far from each other as the room allows. Between them he has put up the cupboard.', '*~n The left one is pressed down in the mornings and the right one in the evenings. ~s He has turned them so that neither is looking at the other.'],
    his: ['*~n Two sheets hang side by side on the last line. The ink has long been dry. The paper has gone a little yellow.', '*~n The left one. ~n "To number nine. I count the boats, you know that. That night I counted them once. The bells were going already. I called: all in."', '*~d "It was one too few. ~D I have counted twice ever since. It does not help him."', '*~n Here it stops.'],
    hers: ['*~n The right one. ~n "To the shop at the corner. You called that they were all in. I went to bed. I slept well that night."', '*~d "That is what I cannot forgive. ~D It is not you whom I cannot forgive it."', '*~n Here it stops as well. ~s From number nine to the corner it is forty steps.'],
    gone: ['*~n One peg is empty. The other is no longer there at all.', '*~w Below it, on the floor, lies a drop of ink that dried in time.'], seat: ['*~n You sit down before the desk. He dips his brush and waits. He is very good at that.', '*~n After a while you notice that you are thinking of somebody.'], alone: ['*~n You sit down before the empty desk. The brush lies ready, and the letters are moving a little.', '*~n After a while you notice that you are thinking of somebody.'],
  },
  shadows: {
    day: ['*~n A bed sheet, a frame of oars, a lamp. ~n By day it is only that.', '*~r On the sheet, quite small, in the corner: "Harbour Office. Please return."'], sit: 'Sit down for the play', none: ['*~n Five cushions. The front ones have been sat through more.', '*~n The lamp behind the cloth is out. In the evening somebody lights it.'], begin: '*~n The lamp behind the cloth is lit. Somebody clears her throat. Somebody else says "Ssh!", much louder.',
    figures: ['*~n They hang in a row on a string, flat, cut out of the skin of an old drum. A rod is at the neck of each, and a cane at each hand.', '*~n Holes have been cut into them for everything that is to shine: an eye, a hem, a roll of paper under an arm.', '*~w One of them has a scarf of real cloth. It is orange. ~n It has been mended, although it cannot be more than a few days old.'],
    lift: ['*~n You take the one with the scarf by the rod, and hold it up. It lifts its arms as soon as you do.', '*~r You let it wave. ~n It does it better than you.'], sets: ['*~n Behind the frame stands a box with houses, trees, half a ship and a moon with a handle.', '*~n The moon has been used the most.'], lamp: ['*~n A lamp with three wicks. The nearer something is to it, the larger it gets.', '*~w So that is how one makes a dragon. ~n Or a father.'], shelf: ['*~n On the shelf stand the figures nobody plays any more. A goat. A general. Another goat.', '*~d The general has been put with his face to the wall.'],
    after: ['*~n The cloth goes dark. For a moment you still see the hill.', '*~w Then two people clap. It sounds like more.'], left: '*~n You get up. Nobody minds. Somebody moves over into your place at once.', behind: '*~n Behind the cloth Pell stands on a crate, with a figure in each hand and a third between her teeth. She nods to you. The third one nods as well.',
  },
  nests: {
    boards: ['*~n Under every nest there is a small board, and on every board a name. "The Latecomers." "Upstairs." "Number Four, Aims."', '*~n "The Harbourmaster." "The Harbourmaster\'s Mother." They are as far apart as the beam allows.', '*~n "The Two Who Do Not Get On." There are five eggs in it.', '*~d One nest is quite old and empty. On the board stands: "Kept." There is no dust on it.'],
    window: ['*~n The window is open. The shutters have been open for so long that the paint on the wall behind them is still the old colour.', '*~n On the sill he has nailed a strip of felt. ~w For the feet.'], book: (slept: boolean): [string, string[]][] => [['The newest page', ['*~n "31 in. Wind south-west. Number Four has hit the soup."', '*~n "31 in. Waited until two."', ...(slept ? ['*~w "32 in." ~n Beside it he has drawn a very small bird, and crossed it out again, because that does not belong there.'] : [])]], ['The spring', ['*~n "Day 97. First one. 5.12 in the morning. It sat on the sill and shouted at me because of the dust."', '*~n "Day 98. Eleven more. They have all complained."']], ['The red pages', ['*~n "Red is people", it says on the first one.', '*~n There are four entries for the whole year. ~n The last one is from today. "Visitor, inside. Kept to the chalk."']], ['Nine years ago', ['*~n "Window shut, because of the draught." ~n The next line is written very much smaller.', '*~d "Window open. I beg your pardon."']]],
    chalk: ['*~n A white line runs through the room, from the door to the bed and from the bed to the kettle. Beside it he has written "yes", and everywhere else "no".', '*~r In one place it makes a large curve round nothing. ~n You look up. There sits Number Four, and looks down.'], kettle: ['*~n The kettle stands under an umbrella of its own. So does the bread. So does the lamp.', '*~r On the hook by the door hangs one more. "For visitors. Not for the rain."'], shells: ['*~n A drawer full of eggshells, light blue and white, half ones, in cotton wool. On each there is a date.', '*~w The one furthest down is nine years old.'], bed: ['*~n It is a narrow bed under a wide umbrella. Now and then something ticks on the paper.', '*~w You lie quite still and look up into the ribs of it. It is like being very small, and somebody is holding it.'],
    wake: ['*~n It is getting light. One of them leaves, and then they all leave, and it is as if somebody shook out a cloth.', '*~w On the umbrella above you there are three new dots.'],
  },
};
/** Out of doors, from the day after. */
export const AFTER = {
  hum: { dao: '~h Hm, hm, hm. ~n ...What? I am not singing. That is only what the fire does.', tavik: '~w That tune. The whole quay has got it. ~r I caught it from a man with a crate.', hanzei: '~n ...I beg your pardon. It has been in my head since the harbour. ~d It is not a march. I noticed that quite late.', wick: '~j Hm hm HM! ~n It is good for running. The last one is where you jump!' } as Record<string, string>,
  whistle: ['Somebody is whistling. You know those three notes.', '', 'Somebody mends a net, to three notes that you know.'],
  bench: ['*~n They sit next to each other and look at the water. There is room for a third between them, and nobody is sitting there.', '*~n "Fourteen", says he. ~n "Fourteen", says she.', '*~d Then they begin again from the front.'], wall: ['*~n On the wall between them stands a pot. There are two spoons in it.', '*~n They stand on their own sides. They have not got any further than that. ~w It smells of leek.'],
};
export const LATER3: { who: string; key: string; when: (f: F) => boolean; lines: string[] }[] = [
  { who: 'ommi', key: 'a_nests', when: f => !!f.h_nests, lines: ['~r You have been in Noro\'s house? ~q And he let you walk on the chalk? ~w Then he likes you. I had to stand on one leg.'] },
];
export const BARKS3: { who: string; flag: string; from: number; hours?: string; lines: (f: F) => string[] }[] = [
  { who: 'h2', flag: 'letter_out', from: 1, lines: f => [['He counts too fast. I told him so. It is the first thing that I have said to him in two years.', 'I sleep badly again. It is much better.'], ['He walks past here every day now. He thinks that I am sweeping.', 'I have swept this step four times today. It is very clean, and he is very slow.'], ['It wants salt. I have told him so over the wall.', 'It was Thursday. So I brought a spoon. That is all.']][Number(f.home_letter ?? 1) - 1] ?? [] },
  { who: 'h3', flag: 'letter_out', from: 1, lines: f => [['Two people counting. It takes twice as long. I would not have thought that this was the good part.', 'She takes the left half and I take the right.'], ['I only take a little walk. It is good for the back.', 'Today I heard the broom stop.'], ['I had put one spoon out. She brought her own. Now there are two.', 'I still count the boats twice. The second time is for her brother.']][Number(f.home_letter ?? 1) - 1] ?? [] },
];
