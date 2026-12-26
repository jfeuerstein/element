// The two houses of the city one can go into: the kitchen behind the soup square of the First, and the kettle maker's under the long roof of the Third. Who is in there, what they say, and what there is to look at. Flags: `kettle_…` and `pans_…`.
import type { Talk } from '../../../data/story';
import type { SC } from './base';

const n = (c: SC, k: string) => Number(c.f[k] ?? 0), once = (c: SC, k: string) => { if (c.f[k]) return false; c.f[k] = 1; return true; }, next = (c: SC, k: string, of: number) => { const i = n(c, k); c.f[k] = i + 1; return i % of; };

/** Nolla cooks for whoever waits. The kettle has a crack. */
export const KETTLE: Talk = function* (c0) {
  const c = c0 as SC, h = n(c, 'hour');
  if (once(c, 'kettle_hello')) {
    yield '~n Shut the door. ~r It slides. Everybody pulls.'; yield "~n This is where it comes from. The one out there is small. That's so they have something to look at.";
    const i = yield ['How big is it?', 'Who is it all for?', 'I only wanted to look.'];
    if (i === 0) yield '~n Eleven people can sit in it. ~r We tried that once. It was empty.'; if (i === 1) yield '~n Whoever came today. ~d And whoever came today a year ago.'; if (i === 2) yield "~w Then look into it. ~n Don't lean.";
    yield "~n It's never been cold. Not in forty years. ~s If you go past the oar, stir."; return;
  }
  if (n(c, 'kettle_ilo') === 1) { c.f.kettle_ilo = 2; yield '~n Ilo has no strokes any more. ~t Nine bowls. ~r It must have been the damp.'; yield "~w I couldn't do it. I'm the one who counts."; return; }
  if (n(c, 'kettle_night') === 1) { c.f.kettle_night = 2; yield "~n Somebody stirred last night. ~w It isn't stuck to the bottom. ~r It's always stuck to the bottom."; return; }
  if (n(c, 'kettle_crack') === 1) {
    c.f.kettle_crack = 2; yield "~s You've been round the back. ~d Nine hands long. In spring it was eight. ~n I've turned it to the wall, so that they don't worry.";
    const i = yield ['Does anybody know?', 'What if it goes?']; yield i === 0 ? '~n You. ~r And the wall.' : "~n Then two hundred people have wet feet, and for once they aren't hungry. ~D For one evening.";
    yield "~n There's somebody on the Third who could make another, under the long roof. ~s But then I'd have to say it out loud. ~r And up there one has to say it very loud."; return;
  }
  if (n(c, 'pans_told') && once(c, 'kettle_string')) { yield '~n A man was here with a string. From the Third. He held it to the kettle, and then he told me how long the crack is. ~r So now the whole square knows.'; yield '~w They each brought a stone. ~n To put under it. There, along the front, those are theirs.'; return; }
  if (n(c, 'pans_blows') && n(c, 'pans_told') && once(c, 'kettle_dent')) { yield '~q You hit it? The new one? ~n Then it has a dent that is yours. ~w I know what I will put there. The best onion.'; return; }
  const what = n(c, 'kettle_in'); if (what && n(c, 'kettle_said') !== what) { c.f.kettle_said = what; yield ['', "~r Red. ~n They'll think it's a holiday.", '~n Green. The children will say it is out of the pond. ~r There is no pond.', '~w Yellow. ~n You see the bottom of the bowl sooner when it is yellow. ~t I have never found out why.'][what]; return; }
  const p = c.page('first'); if (p && n(c, 'kettle_page') !== { publish: 1, seal: 2, amend: 3 }[p]) { c.f.kettle_page = { publish: 1, seal: 2, amend: 3 }[p]; yield p === 'publish' ? '~n Grain goes first now. The bread is cheaper. ~d The line outside is longer. I have put in more water.' : p === 'seal' ? '~n Nobody goes first now. ~s They shout. ~r Whoever shouts gets hungry. I notice that.' : "~n People in the evening. ~w Since then I cook less. They eat at home. ~r I've never been so glad about a full kettle."; return; }
  if (h > 18.5) { yield '~n Now the ones come who were too proud at noon. ~w I look the other way when I ladle. ~r One spills more like that.'; return; }
  const k = next(c, 'kettle_talk', 5);
  if (k === 0) yield "~n Never ask what was in it yesterday. ~r Yesterday is in it."; if (k === 1) yield '~d They all say, only until tomorrow. ~n I said that too. Then I learned to stir.';
  if (k === 2) yield "~n There's a family asleep on its bundles out there. ~s I carry theirs over to them. Nobody gets woken up for soup."; if (k === 3) yield "~n The man who sells places in the line eats here. ~t He is always at the front. ~r I have never seen how he does it.";
  if (k === 4) yield '~q Hungry? ~n No? ~w Then sit down where it is warm. That counts as well.';
};
export const KETTLE_T = {
  /** what comes up while one stirs; the names are the models' */ up: [['turnip', '*~n A turnip comes up, whole, turns round once, and goes down again.', '~n That one is from Tuesday. ~r It does not want to.'], ['spoon', '*~n A wooden spoon. ~r Somebody has burned "NOT THIS ONE" into the handle.', '~! There! ~n Leave it. ~r I know where it is now.'], ['boat', '*~n A boat, folded out of a page full of numbers. ~w As long as you stir, it sails.', '~s The children. ~w Nobody take it out.'], ['onion', '*~n An onion, with its string still on. After it comes another one, and another one. ~n At seven you stop looking.', '~n I wondered where that string had got to.'], ['shoe', '*~s A shoe. A small one. ~n You hold it up on the oar.', '~n It goes on the hook by the door. ~r They always come back for it. They never ask where it was.'], ['', '*~n It goes round. ~w Once it is going, it is almost the kettle that stirs you.', '~w You can come again.']] as [string, string, string][],
  night: ['*~n At night it is stirred by whoever goes past. ~w So, by you.', '*~n It is so quiet that you hear the oar in the wood. ~n From outside comes a snore, and after a while the answer.'],
  slip: ['*~n On a slip of paper, held down by an onion: "If you go past, stir. If you do not go past, why not?"'],
  baskets: '*~n Three baskets. Whatever goes in, everybody out there eats today.', what: ['The beets.', 'The leeks.', 'The pumpkin.', 'Nothing.'], into: ['*~n You tip them in. ~r For a moment it looks like a crime.', '*~n You tip them in. They lie on top, and then they think better of it.', '*~n You tip it in, piece by piece. ~w It is as if somebody had lit a lamp down there.'],
  strokes: (many: number) => [`*~n One stroke for each bowl since this morning, four and one across. Just now there are ${many}.`, '*~n In the evening she washes them off, and writes the number along the edge, very small. ~n The edge is full. It goes on round the door.'], ilo: '*~n Down in the corner nine strokes stand by themselves, with a ring round them. Beside it, "Ilo".', wipe: ['Wipe them off.', 'Leave them there.'], wiped: '*~n You rub with your sleeve until it is only grey. ~w Nine bowls take longer than one thinks.', left: '*~n You leave them there. ~t They have been gone over with chalk again, so that they stay.', gone: '*~n Down in the corner is a grey patch with a ring round it.',
  crack: ['*~n On this side, where nobody stands, a crack runs down from the rim.', '*~s Somebody has drawn a line across the end of it, with a date. A little further down is another line, and another date.', '*~n You count five dates. ~d The days between them get fewer.'], stones: '*~w Under the front of the kettle lie forty stones that were not there before. No two are alike. On one somebody has written "good for one stone".',
  shaft: ['*~n The shaft goes up through the wall, as far as the terrace. The steam goes out there.', '*~r On cold days all the cats of the First sit round the hole, in a ring.'], onions: ['*~n Onions, as far as the light reaches. ~n One of the strings has a knot in it, and a slip. "New Year. Hands off."'],
  seat: '*~n The stones are warm right through. Behind you it goes "blop", and after a while, "blop".',
};

/** Osk makes kettles, and sits in them to do it. Everybody shouts up here. */
export const PANS: Talk = function* (c0) {
  const c = c0 as SC, h = n(c, 'hour');
  if (once(c, 'pans_hello')) {
    yield '~! WHO IS IT? ~n COME ROUND TO THE FRONT! I CAN ONLY SEE THE FRONT!'; yield '~n I AM OSK! SHORT NAMES ARE BETTER UP HERE! THEY GET ACROSS THE ROOM!';
    const i = yield ['Why are you in the kettle?', 'Can you hear me?', '(Wave.)']; yield i === 0 ? '~n SOMEBODY HAS TO HOLD AGAINST IT! ~r AND I AM THE ONE WHO FITS!' : i === 1 ? '~r NO!' : '~j AH! SOMEBODY SENSIBLE!';
    yield "~n IT IS FOR THE FIRST! ~r THEY HAVEN'T ORDERED ONE! THEY NEVER SAY ANYTHING DOWN THERE, SO ONE HAS TO GO AND EAT!"; if (n(c, 'kettle_crack') < 1) return;
  }
  if (n(c, 'kettle_crack') && !n(c, 'pans_told')) {
    const i = yield ['The crack is nine hands long now.', 'It is a fine kettle.']; if (i === 1) { yield "~n IT ISN'T A KETTLE YET! ~w BUT THANK YOU!"; return; }
    c.f.pans_told = 1; yield '~s NINE? ~n IT WAS SEVEN WHEN I ATE THERE!'; yield '*~n She makes a chalk mark on the copper, higher up than the last one. ~n Then she looks at it for a while, and does not shout.';
    yield "~D She'd never say so, down there. That's how you can tell it's bad."; yield '~! UL! ~n TAKE THE STRING, AND GO DOWN TO THE FIRST!'; return;
  }
  const b = n(c, 'pans_blows'); if (b && n(c, 'pans_said') < 1) { c.f.pans_said = 1; yield '~w THAT ONE THERE IS YOURS! ~r I WOULD KNOW IT ANYWHERE! IT LEANS!'; return; }
  if (b >= 9 && n(c, 'pans_said') < 2) { c.f.pans_said = 2; yield "~n YOU KEEP COMING BACK! ~w THAT'S HOW IT STARTS! ~r I ONLY CAME IN BECAUSE IT WAS RAINING!"; return; }
  if (n(c, 'pans_told') && once(c, 'pans_string')) { yield '~n UL IS BACK! NINE AND A THUMB! ~t AND SHE GAVE HIM SOUP, HE SAYS, AND SAID NOTHING! ~w SO I HAVE STOPPED SLEEPING IN IT! ~r AT NOON!'; return; }
  if (h > 19) { yield "~n AT NINE I STOP! ~r THE EIGHTH HAS ASKED FOR IT! ~n IN WRITING! THEY'D NEVER SHOUT!"; return; }
  const k = next(c, 'pans_talk', 5);
  if (k === 0) yield "~n A DENT ISN'T A MISTAKE! FOUR THOUSAND DENTS ARE A KETTLE!"; if (k === 1) yield '~n IT IS FINISHED WHEN IT ANSWERS! ~r NOT BEFORE! SAY SOMETHING INTO IT!';
  if (k === 2) yield "~r THEY SAY THAT WE SHOUT! ~n WE DON'T SHOUT! IT'S ONLY THAT ALL OF YOU HAVE GOT SO QUIET!"; if (k === 3) yield '~n MY MOTHER MADE THE LADLE ON THE WALL OF THE FIRST! ~w SHE WANTED TO BE ABLE TO SEE IT FROM HERE! ~r SHE COULD!';
  if (k === 4) yield "~d AT NIGHT IT'S QUIET! ~D I don't like it. You can hear how much you don't hear."; // the only line she says at the strength of everybody else
};
// (she never shouts the number between two and four: the packer of the regions, tools/pack.mjs, takes that word in capitals for the library)
export const PANS_T = {
  strike: ['~n WHERE THE CHALK IS! AND THEN TWICE MORE! ~r NOT ME!', '~n AGAIN! A HAND FURTHER DOWN! ~n I AM HOLDING!'], now: 'NOW!', after: ['~w GOOD! ~n I FELT THAT IN MY TEETH!', '~r HARDER THAN YOU LOOK!', '~n THAT WAS ALL OF THEM! ~r ONE WAS EVEN WHERE THE CHALK IS!', '~j NOW IT KNOWS YOU!'], none: '*~n At night nobody hammers. ~r The Eighth has asked for it, in writing.',
  say: ['Hello.', 'Soup.', 'Is anybody there?'], echo: ['*~n "Hello", you say. ~r "HELLO", says the kettle, much deeper, and much more pleased.', '*~n "Soup", you say. The kettle thinks about it. ~w "OUP", it says. "OOP. OO."', '*~n "THERE", says the kettle. "HERE. ERE." ~t It depends on how you look at it.'], me: '~! YES! ~r ME!',
  bellows: ['*~n You push. The fire breathes in, and so do you.', '*~n The copper turns from brown to red, and from red to something that has no name.', '*~n It is so hot now that it is quiet.'], enough: "~! THAT'S ENOUGH! ~n THAT ONE IS FOR THURSDAY!",
  tap: ['*~n It goes on for longer than you would think. ~n Then the one next to it has got it as well.', '*~n "B", it says on this one, in chalk. "B, and a bit."', '*~n This one says nothing at all. It is lined with felt. ~r On a slip: "For the Eighth."'],
  slates: (told: boolean): [string, string[]][] => [['The one by the door', ['*~n Whatever is important they write down. "HAVE YOU EATEN", it says, and under it, "WHAT?"']], ['The one by the fire', ['*~n "Ul! The bellows are NOT a chair." ~r "It is the only warm one."']], ['The small one', [...(told ? ['*~n "For the First. Nine hands and a thumb. She has not said a word. Hurry."'] : ['*~n "I said it on Monday, and you said, what pan." ~w "I know what you said. I wanted to see it in writing."'])]]],
  seat: '*~n You sit down against a kettle that is turned upside down. ~n It hums. ~w It hums along with whatever is being hit just now.', bed: '*~n She has left the cushion in it. ~w If you lie quite still, you hear the whole city in there, very small, like the sea in a shell.',
};
