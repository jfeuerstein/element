import type { Y } from '../../../data/story';
import { done, said, told, type SC } from './base';
/** The page of the gorge. There is nothing to draw: the sheet exists, it came from the city, and Anka cannot read. You read it out to her.
 * (Order E1. Not in index.ts yet: the talks here take the place of `anka_page`, `veck_page` and what follows from them, once the page code knows an answer that is a word of the page's own.) */

/** A sheet of paper, large on the screen, for as long as the talk goes on. An empty line is a line to write on. With `paint` the player has a brush, and paint for so many lines; the numbers of the lines that are gone come back. */
export type Sheet = { sheet: string; lines: string[]; paint?: number };
export type Tell = Generator<Y | Sheet, void, any>;
export interface Scene { id: string; who: string; label?: string; when(c: SC): boolean; say(c: SC): Tell; again?: 'always'; now?: true; /** Found on the way: no label and no key. Whoever comes by reads the line under the picture, and walks on. One a day at the most. */ pass?: true }
/** How a page of this region has been answered: a word of the page's own. */
export const way = (c: SC, page: string) => c.page(page) as string | undefined;
/** An answer that nobody asks for in so many words. The day is kept with it (`st_d_<page>`), so that nobody has to ask the world how long ago it was. */
export const settle = (c: SC, page: string, word: string) => { c.f['st_d_' + page] = c.day; c.act(`stair:settle:${page}:${word}`); };
/** How many days ago a page was answered, or a line drawn (`cut`). Less than nothing: it has not been. */
export const ago = (c: SC, what: string) => c.f['st_d_' + what] === undefined ? -1 : c.day - Number(c.f['st_d_' + what]);

/** Wraps a scene that is only seen in passing, so that a week's worth of news is never waiting on one day. */
export const passing = (b: Scene): Scene => ({ ...b, pass: true, when: c => c.f.st_pass !== c.day && b.when(c), *say(c) { c.f.st_pass = c.day; yield* b.say(c); } });

export const TOLL: Sheet = { sheet: 'To the Captain of the Rope', lines: ['The barges of the team go before all others, and are paid for on the first of the month.', 'The path and its posts stay with the team, for good.', 'For losses by cloudburst, past and future, nothing is owed.', ''] };
/** `gullet`: 'read' as it stands, 'left' out, 'sorry' for the sentence that is not there. */

const AT_ONCE: Record<string, Record<string, string>> = {
  read: { dao: '@dao ~D I am glad that I cannot do that.', tavik: '@tavik ~D At home one says such a thing oneself. ~n One does not send paper.', hanzei: '@hanzei ~D I have written that line. ~n Not this one. One just like it.', wick: "@wick ~d You could've just not read it." },
  left: { dao: '@dao ~w Paid on the first. ~n That is a good sheet.', tavik: '@tavik ~n You stopped very suddenly.', hanzei: '@hanzei ~D I can read, you know.', wick: '@wick ~q What was the other bit?' },
};

export const scenes: Scene[] = [
  { id: 'anka_sheet', who: 'anka', when: c => said(c, 'anka_rest') && !way(c, 'gullet'), *say(c) {
    yield '*~n She pulls a sheet of paper out from under the rope. It has been folded and unfolded so often that it is as soft as cloth.';
    yield '~n That came at New Year, with the soup. ~q You can read?'; const i = yield ['Yes.', 'Can you not?'];
    if (i === 1) { yield '~n No. ~s And he cannot, either.'; yield '*~n Veck says that he has left his glasses at home. "You haven\'t got any glasses," says Rin.'; }
    yield '~s Then read. Out loud, and not so fast.'; yield TOLL;
    yield '*~n Three lines, and under them an empty place, as big as a thumb. You read out the first one.';
    yield '~q On the first? ~n Last year it was the ninth, and the year before that it was flour. ~s Go on.';
    yield '*~n You read out the second. The path and its posts stay with the team.'; yield '~n They were ours before. ~q But now it says so? ~n Good. ~q And then?';
    yield '*~n The hut has become quiet. Sixteen people are listening to a piece of paper.';
    yield '*~D The third line you read for yourself first. "For losses by cloudburst, past and future, nothing is owed."';
    const w = ['read', 'left', 'sorry'][yield ['(Read it out as it stands.)', '"That is all."', '"The city is sorry."']];
    if (w === 'read') {
      yield '*~n You read it out. Somebody puts a cup down.'; yield '~n Again.'; yield '*~n You read it again. She looks along the rope, to the end where nobody walks.';
      yield '~q And one cannot have the other two without it?'; const k = yield ['No.', 'You do not have to sign it.']; yield k === 0 ? '~n No.' : '~q Can you feed sixteen people?';
      yield '*~n She presses her thumb into the soot on the kettle, and then onto the paper. She presses so hard that you can see every line of it.'; yield '~s Drink. It gets cold.'; }
    if (w === 'left') {
      yield '~q That is all? ~J Veck! Paid on the first! ~q Did you hear that?'; yield '*~n She laughs. It is a short, loud laugh, and it sounds as if she had not used it for a while. Then all the others laugh, because she did.';
      yield '*~n She presses her thumb into the soot on the kettle, and then onto the paper, and holds it up so that everybody can see it.'; yield '~w You read well.'; }
    if (w === 'sorry') {
      yield '~q It says that? ~s Where?'; yield '*~D You show her the line. She puts a finger on it, and goes along it, slowly, to the end.'; yield '~q Who says such a thing, in a city? ~s Again.';
      yield '*~D You read it again. It is easier the second time.'; yield '~n "The city is sorry." ~D Eleven years. ~n I thought that they had not noticed.';
      yield '*~n She presses her thumb into the soot on the kettle, and then onto the paper. She takes care not to get any on the third line.';
      if (c.ally === 'dao') { yield '@dao ~q Which word is it? "Sorry"?'; yield '*~D You point at one. You point at "cloudburst".'; yield c.f.dao_letters ? '@dao ~t It is a long word. ~n It should be. ~q It starts with a C?' : '@dao ~t It is a long word. ~n It should be.'; }
      if (c.ally === 'tavik') yield '@tavik ~n At home nobody would write that. ~D They would come.'; if (c.ally === 'hanzei') yield '@hanzei ~D I can read, you know.'; if (c.ally === 'wick') yield "@wick ~w That's nice of them. ~q Is it from everybody?"; }
    if (AT_ONCE[w]?.[c.ally]) yield AT_ONCE[w][c.ally]; settle(c, 'gullet', w); } },
  /** He counts. He cannot read, either, but one can see how long a line is. */
  { id: 'veck_sheet', who: 'veck', now: true, when: c => !!way(c, 'gullet') && way(c, 'gullet') !== 'read' && !told(c), *say(c) {
    yield '*~n He waits until Anka is outside. The rope lies still in his hands.';
    if (way(c, 'gullet') === 'left') { yield "~n One, two, three. ~t I can't read, but I've looked at it all winter, there's three lines on it, and you read two."; const i = yield ['The third one is about cloudbursts.', 'It is not important.']; yield i === 0 ? "~D Ah. ~n Then I haven't counted it, either. One. Two." : "~n I only say how many. ~d I don't say what of. ~n One. Two."; }
    else { yield '~n "The city is sorry." That\'s four. ~t I can\'t read, but you can see the gaps, and in the third line there\'s ten words. I counted them twice.'; const i = yield ['It is about cloudbursts.', 'Do not tell her.']; yield i === 0 ? "~D All ten? ~n I won't tell her. I'll say four, if she asks me. ~D She'll ask me." : "~n No. ~D She's said it to the rope already, this evening. All four of them, from front to back, and then once more."; } } },
  /** Beside the stairs that come up from the gorge. Dao has learnt a word. */
  { id: 'plate', who: 'you', label: 'Look at the brass plate', when: () => true, *say(c) {
    yield '*~n A small brass plate, where the stairs from the gorge come up. "In the year of the cloudburst." That is all it says.';
    if (c.ally !== 'dao' || way(c, 'gullet') !== 'sorry') return;
    yield '@dao ~W I know that one! The long one! ~p Sorry.'; yield '@dao ~n "In the year of the sorry." ~q What sort of year is that?'; const i = yield ['It says cloudburst.', '(Do not correct her.)'];
    if (i === 1) { yield '*~D She says it over to herself, and draws the letters on her arm with a finger, so as not to forget them.'; return; }
    c.f.st_word = 1; yield '*~D She looks at the plate, and then at you.'; yield '@dao ~q And Anka\'s sheet? ~D What does that one say?'; yield '*~D You tell her.'; yield '@dao ~D I wrote it on my arm. I wanted to practise.'; yield '*~n She licks a finger, and rubs. It is good ink. It takes her as far as the lock.'; } },
  /** Once more, much later, when Dao can read. One line, at the Sink, right after the last page is in print (`twelfth` in turn.ts, in place of what she says there now). */
  { id: 'dao_reads', who: 'you', label: 'Read what it says', when: c => !!done(c) && c.ally === 'dao' && !!c.f.dao_letters && way(c, 'gullet') === 'sorry', *say(c) { yield c.f.st_word ? '@dao ~n Do not show me which word it is. ~D I will read it myself.' : '@dao ~D That long word, down in the gorge. ~n I can read it now.'; } },
  /** When she knows what really happened, she asks for the third line. */
  { id: 'anka_third', who: 'anka', now: true, when: c => !!c.f.st_pullyes && told(c) < 3 && !!way(c, 'gullet'), *say(c) {
    const w = way(c, 'gullet');
    if (w === 'read') { yield '*~n She has got the sheet out, and holds it against the light.'; yield '~s The word for the rain. ~q Which is it?'; yield '*~n You put a finger on it.'; yield '*~n She presses her thumb into the soot on the kettle, sets it down on top of the word, and turns it, until there is nothing left to read.';
      yield '~q What does it say now?'; yield '*~n "For losses by," you read, "and then a thumb."'; const i = yield ['They will ask what is under it.', 'It is signed.']; yield i === 0 ? '~n Yes. ~s Then they have to come down here and ask. ~n And I will say it.' : '~n Yes. ~s By me. ~n Now it goes back.'; }
    if (w === 'left') { yield '*~n She has got the sheet out, and lays it on your knee.'; yield '~n Veck says three. ~s The third one.'; yield '*~D You read it to her.'; yield '~n You had that in your mouth, and you let me laugh.'; const i = yield ['I did not want to hurt you.', 'I am sorry.'];
      yield i === 0 ? '~n No. ~D You wanted it to be nice in here.' : '~n Then say it to the rope. ~D There are fifty-four of them.'; yield '~n I put my thumb under it. In front of all of them. ~D That was for me to know. ~n Not for you.'; }
    if (w === 'sorry') { yield told(c) === 2 ? '~n The weighmaster wanted to tell me that they are sorry. I said, I know, it is on the sheet. ~D He did not know where.' : '~n If they knew all that, and they are sorry, ~q why does it not say so any further up? ~s Show me the line.';
      yield '*~n She has got the sheet out. It is folded so that the third line is on top.'; const i = yield ['It does not say that.', '(Read it out.)']; if (i === 0) { yield '~q What does it say?'; yield '*~D You read it to her.'; } else yield '*~D "For losses by cloudburst, past and future, nothing is owed."';
      yield '*~D She moves her lips. She says the other one once more, quite low, the one that she knows by heart.'; yield '~n I said that to them. Every evening. ~D All the way to the end of the rope.'; yield '~s Do not read to me again.'; } } },
];
