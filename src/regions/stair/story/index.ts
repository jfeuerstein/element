import type { Talk, Y } from '../../../data/story';
import { CAST, FIVE, WORLD, done, five as allFive, pieces, said, told, type Beat, type Idle, type SC, type Say } from './base';
import * as gullet from './gullet';
import * as five from './five';
import * as low from './low';
import * as hour from './hour';
import * as high from './high';
import * as hay from './hay';
import * as top from './top';
import * as out from './out';
import * as turn from './turn';
import * as things from './things';
import * as sheet from './sheet';
import { way } from './sheet';
import * as wall from './wall';
import * as asked from './asked';
import * as small from './small';
import * as upper from './upper';
import { PAGES } from './pages';
/** Everything of the Stair Country that is said, put together: who answers, in which order, and what there is to look at. */
export * from './base';
export { CALLS, HEARD, calls, overheard } from './crowd';
export { EPILOGUE, LM, PAGES } from './pages';
export { REACT } from './turn';
export { PROPS } from './things';
import { REACT } from './turn';

/** The turn goes first, so that nobody chats while something waits, and then the pages that have scenes of their own: the Gullet, the First, the Fourth, the Sixth, the Ninth. The scenes of the other three wait in asked.ts until their people come; until then those pages are asked in the old form (`VOICE`). */
export const BEATS: Beat[] = [...turn.beats, ...[...sheet.scenes, ...wall.scenes, ...asked.scenes.filter(b => /^(kip_away|gate_|order_after|chair_again|ilo_soft|beam_|gant_|sixth_|wall_white|ninth_|mill_after|baths_after|loft_after|notes_after|nesu_after)/.test(b.id))] as unknown as Beat[], ...[upper, gullet, five, low, hour, high, hay, top, out, things, small].flatMap(m => m.beats)];
export const IDLE: Record<string, Idle> = { ...gullet.idle, ...low.idle, ...hour.idle, ...high.idle, ...top.idle, ...out.idle };
/** A page can be finished with either voice, as in the delta. But what happens then happens at the first one's place, so you take it there. */
const THERE: Record<string, string> = { 'eda:eleventh': '*~n You take it down to the gardens.', 'kori:halfmountain': '*~n You take it over to the quarry.' };
/** Which pages a person can finish. The Twelfth is finished at the Sink and nowhere else (`page` in turn.ts). */
export const VOICE: Record<string, string[]> = { miryel: ['eleventh'], eda: ['eleventh'], kori: ['kilnback', 'halfmountain'], tull: ['kilnback'], lowen: ['halfmountain'] };

/** Whom you have met: everybody's first talk is `<id>_first`, but for these. */
const MET: Record<string, string> = { eda: 'eda_meadow', anka: 'anka_size', ilo: 'ilo_soup' };
const fresh = (c: SC, b: Beat) => !said(c, b.id);
/** One beat, and the memory of it. */
export function* play(c: SC, b: Beat): Say { yield* b.say(c); c.f['t_st_' + b.id] = 1; }
/** One talk with one person: first what cannot wait, then (once) how the last page has changed their day, then a page that is ready, then what is new, then the ordinary lines. */
function* visit(c: SC, id: string): Say {
  const mine = BEATS.filter(b => b.who === id && b.when(c)), now = mine.find(b => b.now && (fresh(c, b) || b.again === 'always')); if (now) { yield* play(c, now); return; }
  if (IDLE[id] && done(c) && !c.f['st_a_' + id] && said(c, MET[id] ?? id + '_first')) { c.f['st_a_' + id] = 1; c.f['st_n_' + id] = 0; yield* idle(c, id); return; }
  const ready = (VOICE[id] ?? []).filter(p => c.ready(p)); if (ready.length) {
    const i = yield ready.length === 1 ? ["I'm ready to finish this page.", 'Not yet.'] : [...ready.map(p => `The page of ${PAGES.find(q => q.id === p)!.title}.`), 'Not yet.'];
    if (i < ready.length) { const p = ready[i], ch: 'publish' | 'seal' | 'amend' = yield { decide: p }; const [line, ...rest] = REACT[p][ch]; yield line; if (THERE[`${id}:${p}`]) yield THERE[`${id}:${p}`]; for (const l of rest) yield l; return; } }
  const next = mine.find(b => fresh(c, b)) ?? mine.find(b => b.again === 'always') ?? (c.f['st_i_' + id] ? undefined : mine.find(b => b.again === 'turns')); if (next) { yield* play(c, next); if (!fresh(c, next) && next.again === 'turns') c.f['st_i_' + id] = 1; return; }
  if (!IDLE[id]) return; c.f['st_i_' + id] = 0; yield* idle(c, id);
}
function* idle(c: SC, id: string): Say { const all = IDLE[id](c), n = +(c.f['st_n_' + id] ?? 0) % all.length; c.f['st_n_' + id] = n + 1; const l = all[n]; if (typeof l === 'string') yield l; else for (const q of l) yield q; }
/** Short names of the region become 'stair.eda'; whoever comes from the delta keeps their name. */
const OURS = new Set(CAST.map(p => p.id));
export const lift = (y: Y): Y => typeof y === 'string' ? y.replace(/^@(\w+) /, (m, id: string) => OURS.has(id) ? `@stair.${id} ` : m) : y;
function lifted(t: (c: SC) => Say): Talk { return function* (c0) { const g = t(c0 as SC); let r = g.next(); while (!r.done) r = g.next(yield lift(r.value)); }; }
/** Whether somebody has anything to say now. Those who have no ordinary lines (Teel) are not spoken to without this. */
export const says = (c: SC, id: string) => !!IDLE[id] || BEATS.some(b => b.who === id && (fresh(c, b) || !!b.again) && b.when(c));
/** People who come from outside the city and keep their short names. */
export const STRANGERS = [{ id: 'teel', name: 'Teel', role: 'Office of Years' }, { id: 'suri', name: 'Suri', role: 'Second boiler' }, { id: 'harrit', name: 'Harrit', role: 'Third boiler' }] as const;
/** For the region's `talk`: ids as the game knows them. */
export const TALK: Record<string, Talk> = Object.fromEntries([...CAST.map(p => ['stair.' + p.id, lifted(c => visit(c, p.id))]), ['teel', lifted(c => visit(c, 'teel'))]]);
/** Things to look at now: the game shows the label near `at` and plays `look(beat)` with `talk('you', …)`. */
export const sights = (c: SC): Beat[] => BEATS.filter(b => b.who === 'you' && !b.pass && (fresh(c, b) || b.again === 'always') && b.when(c));
/** What is only seen in passing, and can be now. */
export const passed = (c: SC): Beat[] => BEATS.filter(b => b.pass && (fresh(c, b) || b.again === 'always') && b.when(c));
/** Every question that any scene may ask the world. */
export const ASKS: Record<string, string> = { ...WORLD, ...wall.ASK, ...asked.ASK };
export const look = (b: Beat): Talk => lifted(c => play(c, b));

/** The notebook, in the hand of whoever comes back after a week. Each line says where something is, not what to do. */
export const NOTES: { id: string; title: string; line(c: SC): string }[] = [
  { id: 'wall', title: 'The Warm Wall', line: c => said(c, 'asks') ? 'Fourteen people have gone home. The ones behind the wall bake on.' : c.f.st_ask ? 'Teel is going to ask the bench, one noon.' : said(c, 'teel_list') ? 'Teel has one more list, with fourteen names on it.' : said(c, 'yard') ? `At night ${wall.hers(c) ? 'Suri' : 'Harrit'} sits on the step behind the ovens. At noon a man with a brass tube stands at the end of the bench.` : said(c, 'noon') ? 'Behind the warm wall in the Fourth there is a yard. The bell says two at night.' : 'In the Fourth a whole street leans on a warm wall. At noon the wall asks something.' },
  { id: 'rope', title: 'The rope', line: c => c.f.st_rope || c.is('hauled') ? c.f.st_table ? `Fifty-four loops. Sixteen walk, and one went home. ${gullet.postsRead(c) ? 'The names of the others are' : 'There is something'} at the bottom of the grooves.` : 'The barge is up. The loop you had belongs to somebody who went home. Of the other empty ones nobody speaks.' : said(c, 'anka_size') ? 'At the bottom of the gorge there is a loop that is your size. Anka is waiting by the barge.' : 'In the gorge above the delta somebody is knocking, and people breathe in time.' },
  { id: 'water', title: 'The windle', line: c => !c.f.st_windle ? 'A girl at the first lock has two cranks, and only two hands.' : c.is('gate1') ? 'Fish is low, hand is standing, bird is high. What leaves one basin goes into the next.' : 'The windle fits every square peg in the city. The first gate is right behind the lock office.' },
  { id: 'bell', title: 'The Hour Bell', line: c => c.f.st_rung ? way(c, 'sixth') ? c.f.st_wall6 ? 'One hour was yours.' : 'One hour was yours. From the wall of the Sixth you can see how much river is left.' : 'One hour was yours. On the wall by the Twelve Handles hangs a page with one line left empty.' : said(c, 'gant_page') ? 'Every hour somebody carries the water up to it. At ten to he stands by the rope.' : said(c, 'gant_first') ? 'It rings by itself, says the man with the oil can. Then he goes up to it.' : 'One morning the Hour Bell would not stop. The beam at the Fifth is gone.' },
  { id: 'top', title: 'The top basin', line: c => done(c) ? { publish: 'The page says: basin twelve, meadow.', seal: 'The page says twelve, and there are twelve.', amend: 'The page says four hands and a thumb, and the date.' }[done(c)!] : said(c, 'eda_meadow') ? c.f.st_table ? `Eda would open it again, but only a hand.${c.f.st_cup ? ' Kori has given you a cup. One from everybody, and it would not be dry.' : ''}` : said(c, 'sink') ? `If you stand still at the hole in the meadow, you hear people, a very long way down.${said(c, 'doorpost') ? ' On Eda\'s doorpost there are seven bundles, and three.' : ''}` : 'There is a hole in the middle of the meadow. Eda says, go and stand there for a while.' : c.f.st_asked ? 'The weighmaster would be obliged if you did not go up to the Twelfth. The stairs never close.' : said(c, 'eda_hello') ? 'Eda would like you to be asked not to come. The weighmaster does that, in the Sixth.' : 'The top basin is dry. Everybody tells you so. There is a man in the Sixth who will tell you why nobody signs it.' },
  { id: 'tile', title: 'Half a bird', line: c => c.f.st_tile ? 'You have the tile. The fire stopped half way across it.' : said(c, 'tile') ? 'The tile for the top basin sits in the wall of the thirteenth chamber, in Kilnback.' : said(c, 'q_tile') ? 'Every spring a new tile came from Kilnback for the post at the top. The last one was still in the kiln when the city burned.' : 'In Kilnback they say that their fire has never been out.' },
  { id: 'stone', title: 'A round stone', line: c => c.is('stone_up') ? 'The stone lies beside the Sink.' : c.f.st_stone ? 'You have the page: one round stone, paid, not collected. "For:" and then nothing.' : said(c, 'ledger') ? 'The clerk at Halfmountain has a page about a round stone. He has never taken one out.' : said(c, 'q_stone') ? 'There is another round stone. It lies in the grass at Halfmountain.' : 'At Halfmountain everything that was cut has been collected, except one.' },
  { id: 'block', title: 'One word, well printed', line: c => c.f.st_wall9 ? 'The block says what happened, and who signed it. Then somebody took a plane to it.' : c.f.st_block ? '"It was not rain. We opened the Twelfth. Signed, Im Rae." It was planed off, under one big word.' : `${said(c, 'q_word') ? 'There was a notice for the people in the gorge. The printers in the Ninth may still have the wood.' : 'In the Ninth a young woman prints money. She has a drawer that she keeps shut.'}${c.is('nesu_out') && (c.f.st_roof || c.f.st_hung || c.f.st_see) ? ' Nesu opens at six.' : ''}` },
  { id: 'roof', title: 'The felt roof', line: c => c.f.st_dry ? 'Loop seventeen: wet from below, dry from above.' : 'In Softwater somebody pulls the roof up in fours.' },
  { id: 'night', title: 'That night', line: c => { const has = FIVE.filter(k => said(c, 'five_' + k)); return has.length ? has.map(k => ({ lamp: 'Sela has the second lamp.', plane: 'Im Rae has a plane.', bolt: 'Gant has a bolt.', handle: 'Eda has the handle.', belt: 'Nesu has a belt of corks.' })[k]).join(' ') : 'Five people in this city have kept something from the night of the fire.'; } },
  { id: 'table', title: 'One loaf', line: c => c.f.st_table ? `Thirty-seven. ${told(c) === 1 ? c.f.st_pullyes ? 'Anka knows it from you.' : 'You have a piece of bread for Anka.' : told(c) === 2 ? c.f.st_pullyes ? 'The five went down and told it themselves.' : 'The five are on the stairs tonight. See Anka tomorrow.' : done(c) ? 'Anka heard it last.' : 'Anka does not know what she is pulling, or for whom.'}` : said(c, 'sela_buns') ? 'After the last bell, in the bakehouse. Nobody has ever said no to a bun.' : pieces(c) ? allFive(c) ? 'A tile, a page, a sheet of pencil. The baker in the Fourth knows who has to see them.' : 'A tile, a page, a sheet of pencil. Not everybody who was there that night has shown you what they kept.' : 'Several people in this city are being very polite to each other.' },
  { id: 'pull', title: 'The Long Pull', line: c => c.is('stone_up') ? done(c) ? 'It went up through all twelve in one night.' : 'The stone is up. The page is done at sunrise, at the Sink, with everybody there.' : c.f.st_pullyes ? 'At dusk, at the foot pool. Water lifts it, people move it, you work the water.' : c.f.st_table ? 'Sixty tons lie at the slip by the foot pool. Only one team can move that. Ask Anka.' : 'Nobody in the gorge has ever pulled anything through all twelve in one night.' },
];
