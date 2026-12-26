// Five more houses, and what is said and read in them. Nobody new lives here: they are people one sees in the street, who are in at certain hours or come in behind one (src/game/lodgers.ts).
import type { Home } from './houses';
import type { C } from './story';

const n = (c: C, k: string) => Number(c.f[k] ?? 0);
/** What is told once, and then where one is in the row of things told again and again. */
const once = (c: C, k: string) => { if (c.f[k]) return false; c.f[k] = 1; return true; }, turn = (c: C, k: string, of: number) => { const i = n(c, k); c.f[k] = i + 1; return i % of; };

/** The Tern Steps, the house nearest to the great tree. home_root: 1 asked, 2 the cup has gone down to her, 3 thanked. */
export const ROOT: Home = {
  label: 'Go in',
  guests: [
    { id: 't1', spot: 'host', comes: true, label: 'the man with the cups', name: 'Tarri', pitch: 0.95, pose: 'idle', *talk(c) {
      const b = n(c, 'home_root'), h = n(c, 'hour');
      if (once(c, 'h_root')) {
        yield '*~n He leans the broom against the door and comes in behind you.'; yield '~w Sit anywhere. ~n High up one stands. Down at the end one sits on the floor. ~r The old ones have the end. It is less far to fall.';
        const i = yield ['There is a root in your house.', 'Who waits on the tables?', 'I only wanted to look.'];
        if (i === 0) { yield '~n There is a house on her root. ~w My grandmother stood her first cup on it. It was as thick as a thumb, she said. ~r We have had to raise the roof twice.'; } if (i === 1) { yield '~n She does. ~w Watch.'; } if (i === 2) { yield '~n Looking is free. ~r The tea is free as well, but then you have to tell us something.'; }
        yield '~n Nobody minds who comes in. The door has not shut properly since the year of the big rain. She leans on it.'; return;
      }
      if (!b) {
        yield '~h The assessor comes at two. Every day. She sits down at the very end, and fetches her cup herself. ~n From the pot. On foot.'; yield '~d In thirty years nobody has had to walk for a cup in here. ~y But I cannot send it. Rilla would not speak to me until harvest.';
        const i = yield ['I could send it.', 'Perhaps she likes walking.']; if (i === 0) { c.f.home_root = 1; yield '~h You? ~n You are from nowhere. ~w That is exactly the right place to be from.'; yield h >= 14 && h < 16 ? '~s She is here. ~n The cup is at the top. Not too hard. Behind her there is only the basket.' : '~n Between two and four, when she is here. Not too hard. Behind her there is only the basket.'; } else yield '~n Nobody likes it. ~d One can hear her shoes.'; return;
      }
      if (b === 1) { yield h >= 14 && h < 16 ? '~s She is here. ~n The cup is at the top. Not too hard.' : '~n Two o\'clock. She is never late. ~r It is the only thing about her that nobody complains of.'; return; }
      if (b === 2) { c.f.home_root = 3; yield '~h She looked at it. ~W Then she turned it round, so that she had the good side. ~n That is how one drinks here. Somebody must have told her.'; yield '~w Rilla has asked me three times who sent it. ~n I said, it came down from above.'; return; }
      const p = c.page('terns'); if (p && once(c, 'h_root_page')) {
        if (p === 'publish') { yield '~d They have drawn the line through the middle of the house. ~n The stove is in parcel six, and the beds are in seven.'; yield '~r I have never slept abroad before.'; }
        if (p === 'seal') yield '~d No line. ~n And down there stands a man with a cart, and looks.'; if (p === 'amend') { yield '~w My grandmother stands on it. By name.'; yield '~n I have read it to the root.'; } return;
      }
      const k = turn(c, 'said_root', 3); if (k === 0) yield '~n She grows a finger in ten years. On New Year\'s Day we measure, and then we argue about it, because everybody has a different finger.'; if (k === 1) yield '~h In the big storm the whole house moved. ~n The cups did not. ~w So we knew who was holding whom.'; if (k === 2) yield '~n The saw up there was my mother\'s. ~r She once said, today I do it. Then she sat down first, to have a cup of tea.';
    } },
    { id: 'rilla', spot: 's1', hours: [[12, 14]], pose: 'sit', *talk(c) {
      const b = n(c, 'home_root'); if (c.page('terns') === 'seal' && once(c, 'h_root_r2')) { yield '~d She had warned us. About the man with the cart. ~D She has not said that she warned us. ~n I noticed.'; return; }
      if (b >= 2 && once(c, 'h_root_r1')) { yield '~s Somebody has sent the Office a cup. ~r I say somebody.'; yield '~n She brought it back washed. WASHED. ~D One does not do that if one is only measuring.'; return; }
      const k = turn(c, 'said_root_r', 2); if (k === 0) { yield '~p I have been planting since five. ~n This is the first thing today that does not need me to bend down.'; if (b < 2) yield '~s And at two comes the Office. ~D She sits at the end, as if we had put her there.'; } else yield '~n The hats stay at the door. ~w In here one is not from a terrace. In here one is thirsty.';
    } },
    { id: 'liang', spot: 's3', hours: [[14, 16]], pose: 'low', *talk(c) {
      const b = n(c, 'home_root');
      if (b < 2) { const k = turn(c, 'said_root_l', 2); if (k === 0) yield '~p I come at two. ~n From two to four one cannot see the pegs anyway, the light is wrong.'; else yield '~y They are not rude. ~d They stop talking, and then they are very polite.'; return; }
      if (once(c, 'h_root_l')) { yield '*~n There is a cup before her. She has turned it so that the chip points away from her.'; yield '~y It simply arrived. ~n I have looked. There is no form for it.'; return; }
      if (!c.f.home_peg) { c.f.home_peg = 1; yield '~h I have had this root in my book for a year. "Obstruction, timber, one."'; yield '~n I have crossed it out. ~w It says "counter" now.'; yield '~n And the peg was in the wrong place. ~s I put it there myself. So I may say it.'; return; }
      yield turn(c, 'said_root_l', 2) ? '~n The old man at the end asked me what I do. I said, I measure. ~w He said, so does she, and patted the root.' : '~w Today it came before I had sat down. ~d I had to stand and look at the hats for a moment.';
    } },
    { id: 'hesh', spot: 's3', hours: [[17, 20]], pose: 'low', *talk(c) {
      const k = turn(c, 'said_root_h', 2); if (k === 0) yield '~w I sit at the end. When I put my hand down here, I know who is awake up there.'; else { yield '~r The third step and the fourth are not at the same table again. They sit at the two ends.'; yield '~n The cups go past both of them.'; }
    } },
    { id: 't2', spot: 's2', hours: [[8, 11], [17, 20]], mask: true, pose: 'sit', label: 'the old woman', name: 'Old neighbour', pitch: 1.0, *talk(c) {
      const k = turn(c, 'said_root_o', 2); if (k === 0) yield '~n Where I come from is all stairs. There the cups are carried, and by the time they are at the top they are cold.'; else yield '~w Here I sit down, and the tea comes. ~d The first time I cried. ~r I said that it was the steam.';
    } },
  ],
};
/** Mirrormere, the warden's. He is never in when one comes. */
export const BELLS_: Home = { label: 'Go in', guests: [] };
/** The Quiet Fold, in the barn with the three flags. home_loaf: 1 to 3, the kind that was last taken out, and `loaf_as` how: 0 pale, 1 good, 2 black. */
const BREAD = ['round', 'plait', 'flat'];
export const OVEN: Home = {
  label: 'Go in',
  guests: [
    { id: 'w1', spot: 'b0', hours: [[5, 11], [15, 19]], mask: true, pose: 'work', label: 'the man at the red mouth', name: 'Red mouth', pitch: 0.8, *talk(c) {
      const as = loaf(c, 0); if (as) { yield as === 1 ? '~r You did not leave it in long. ~n That was a loaf in a hurry. ~w It will be soup.' : as === 2 ? '~n That is a loaf. ~r I would not say so if she could hear me. ~s She can hear me.' : '~r Jossa likes them like that. ~n She says that it is the only thing here that is harder than she is.'; return; }
      if (once(c, 'h_oven')) {
        yield '~r You did not see me. ~n ...Well. In here everybody sees everybody, that is how she is built.'; yield '~n Look in. Not at the fire. Past it.';
        const i = yield ['Why has it got three mouths?', 'What are you baking?', 'It smells good in here.'];
        if (i === 0) { yield '~n Three armies, nine days, one sack of flour. ~r And three opinions on what a loaf is. We nearly started again.'; yield '~w So Daro built one fire and three doors to it.'; } if (i === 1) yield '~n Round. With a cross on it, so that it can open. ~r Hers fall apart if you look at them. She says that is the idea.'; if (i === 2) yield '~n It is the only thing here that goes over the ridge. ~r Some evenings I think that they will find us by the bread.';
        yield '~n Put one in, if you like. Nobody minds. ~r They will only have opinions.'; return;
      }
      const k = turn(c, 'said_oven', 3); if (k === 0) yield '~n The first winter we did not talk. One pushed one\'s bread in and looked at the floor. ~w On the ninth morning I said good morning to the face behind the fire. It was easier. It was only a face.'; if (k === 1) yield '~n I know what she looks like when she thinks that nobody is looking. ~r Cross. She is counting.'; if (k === 2) yield '~n Names? ~w Red mouth, green mouth, blue mouth. It is enough for bread.';
    } },
    { id: 'w2', spot: 'b1', hours: [[5, 11], [15, 19]], mask: true, pose: 'work', label: 'the woman at the green mouth', name: 'Green mouth', pitch: 1.1, *talk(c) {
      const as = loaf(c, 1); if (as) { yield as === 1 ? '~s It is still thinking. ~w Another minute, next time. One can hear it. It stops whispering.' : as === 2 ? '~W Oh. ~n Do not cut it. Break it. Whoever breaks it gets the smaller half, so think first.' : '~r That is a rope now. ~n Hang it up. We always need rope.'; return; }
      const k = turn(c, 'said_oven2', 3); if (k === 0) yield '~y He was on their side. I was on ours. ~n Now his flour is on my sleeve.'; if (k === 1) yield '~n A plait is three. ~r I did not think of that until I had made about a thousand.'; if (k === 2) yield '~d My mother baked these on the day before anybody went away. ~n Here nobody goes away. So we have them on Thursdays.';
    } },
    { id: 'una', spot: 'b2', hours: [[5, 11], [15, 19]], walks: true, pose: 'work', *talk(c) {
      const as = loaf(c, 2); if (as) { yield as === 1 ? '~n Soft. ~w Good for people without teeth. We have two.' : as === 2 ? '~w Listen. ~n It cracks when you bend it, and it does not break. ~r I would like to be able to say that of my patients.' : '~n Charcoal. ~r Do not throw it away. I give it for stomach ache.'; return; }
      const k = turn(c, 'said_oven3', 3); if (k === 0) yield '~n Flat, with thyme. At home it is so cold that nothing rises. ~r Then one says that it was meant to be flat.'; if (k === 1) yield '~w Show me your hands. ~n Flour is good for them. ~r I send people in here when they only think that they are ill.'; if (k === 2) yield '~n There is thyme in his as well, and in hers. ~s Neither of them has noticed. ~r Both of them say that theirs has become better.';
    } },
  ],
};
/** A loaf that one has just taken out at their mouth: told once. 0 none, else 1 pale, 2 good, 3 black. */
function loaf(c: C, k: number) { if (n(c, 'loaf_new') !== k + 1) return 0; c.f.loaf_new = 0; return n(c, 'loaf_as') + 1; }
/** The Quiet Fold. home_ship: 1 slept in her. */
export const SHIP: Home = {
  label: 'Go in',
  guests: [{ id: 'w3', spot: 'deck', comes: true, pose: 'idle', label: 'the captain', name: 'The captain', pitch: 1.35, *talk(c) {
    if (once(c, 'h_ship')) {
      yield '*~n Somebody runs past you, climbs up the side and turns round.'; yield '~J I am the captain! ~q Is it right? ~n I asked everybody who has seen one. That is eleven people.';
      const i = yield ['It is exactly right.', 'A ship has no turnip.', 'Where is the sea?'];
      if (i === 0) yield '~J I KNEW it! ~n Jossa said that it would never float. ~r She has not said that it is wrong.';
      if (i === 1) yield '~D Not? ~t He said a ship has a nose. ~n He was six years on one. ~s Maybe he never went round to the front.';
      if (i === 2) { yield '~t That is the only thing that is missing. ~n I have seen snow. ~q Is it like snow?'; yield (yield ['A little. It moves more.', 'It is louder.']) === 0 ? '~O It MOVES?' : '~O LOUDER?'; }
      yield '~n You can sleep in it. ~p Passengers are downstairs. The captain never sleeps. ~r I have tried.'; return;
    }
    if (n(c, 'home_ship') === 1 && once(c, 'h_ship_slept')) { yield '~q Did she rock? ~n I pushed a little. ~p Not much. Only in the middle of the night, so that you would have had it.'; return; }
    const p = c.page('fold'); if (p && once(c, 'h_ship_page')) { yield p === 'seal' ? '~n The map says there is nobody here. ~t So nobody knows that we have a ship. ~J That is even better!' : p === 'publish' ? '~h Now there is a road to us on the map. ~q Does it go to the sea if you walk along it the other way?' : '~n I have written a letter to the sea. ~r Harl says it takes a while until it answers. It has a lot of post.'; return; }
    const k = turn(c, 'said_ship', 4); if (k === 0) { yield '~h When I ask what they did on the ships, then they all cough. ~n So I ask what they looked like.'; } if (k === 1) yield '~n There is a nest up in the tree for the crow. ~d I put a crow in it. ~n A nest with nobody in it is sad.'; if (k === 2) yield '~p She has only one wheel. ~r Everybody said one wheel. ~t I think that she goes in a circle.'; if (k === 3) yield '~w When I am big I am going to look at it. ~n And if it is different, then I shall not tell them.';
  } }],
};
/** At the foot of the Windharp. home_goose: 1 she has bowed back, 2 she goes out by day. */
export const GOOSE: Home = {
  label: 'Go in',
  guests: [{ id: 'dobb', spot: 'host', comes: true, pose: 'talk', *talk(c) {
    const b = n(c, 'home_goose');
    if (once(c, 'h_goose')) {
      yield '*~n Dobb is suddenly behind the counter. He is out of breath.'; yield '~j Welcome! Feathers, hats, all genuine! ~s And good day to HER first, please.';
      const i = yield ['Is that a goose?', 'To whom?', 'Good day.']; if (i === 0) yield '~s Do not say goose. ~n Landlady.'; if (i === 1) yield '~s On the bed.'; if (i === 2) { yield '*~n The goose looks at you for a long time. Then she looks somewhere else.'; yield '~p That went well!'; }
      yield '~n It was her house. She was sitting in it when I came, and she had the horns. ~r I pay rent. In peas.'; yield '~F Where did you think they were from? ~n "Genuine wind house feather." ~w She is from the house. It is windy. Everything is true.'; return;
    }
    if (b === 1) { c.f.home_goose = 2; yield '~O She has given you one? ~F I have never been given one. ~n I find them.'; yield '~q And then she looked at the door? ~D She wants out. ~s Say nothing. I shall carry the cushion.'; return; }
    if (b === 2 && once(c, 'h_goose_out')) { yield '~j She sits beside the stall now. By day. ~n People buy twice as much. ~D They say it is because they do not dare to go.'; yield '~n And the bed is free during the day. ~d I have looked at it.'; return; }
    if (c.page('windharp') === 'amend' && once(c, 'h_goose_page')) { yield '~n I sell baskets now. ~r She has retired. ~D She has not noticed.'; return; }
    const k = turn(c, 'said_goose', 4); if (k === 0) yield '~n Three feathers a week. That is what she gives. ~r In summer I have to sell very slowly.'; if (k === 1) yield '~d I had the bed. For one night. ~n It was a misunderstanding.'; if (k === 2) yield '~h The picture is my best work. ~n She watched. The whole time. ~D You try and paint a beak.'; if (k === 3) yield '~n She makes the prices. I put peas down, and where she stops eating, that is what it costs.';
  } }],
};

export const ROOM2 = {
  root: {
    marks: ['*~n Rings in chalk, one round the other. Beside the smallest: "Great-grandmother. Would not listen." Beside the next: "Grandmother. Roof up."', '*~n "Mother. Roof up AGAIN." The largest is only three years old, and there is already a gap of a finger.', '*~r Beside it a child has drawn round her own arm, and written: "me".'],
    saw: ['*~n A long saw, for two. There is a red ribbon tied round it, and it has never been sharpened.', '*~n On the handle, burnt in: "For the root." And below, later, in another hand: "Sit down first."'],
    cups: ['*~n Every cup hangs on its own finger of the root. The hook in the middle is free.', '*~n "Whoever is new" has been scratched into the wood above it. It is what you have been drinking from.'],
    tea: ['*~n You sit down. From somewhere above comes a small sound, like a skate on ice, and then there is a cup before you.', '*~w It is hot. It smells of smoke and of hay. Nobody has asked what you want.'], cold: ['*~n You sit down. Nobody is up there just now. The pot is still warm, and somebody has put a cup next to it.', '*~w So you wait on yourself. It tastes the same. ~n It only did not make the sound.'],
    how: 'How hard?', ways: ['Gently.', 'Properly.', 'Like a ferrywoman.'], slow: ['*~n It goes as far as the old knot, and stands there, and thinks.', '*~r Liang looks at it. She does not look at who sent it. ~n Somebody pulls it back up with a long spoon.'], fast: ['*~n It goes past everybody. It goes past her as well.', '*~r In the basket, in the straw, it says "tock". There is a round of applause, a short one. ~n Somebody brings it back up.'],
    right: ['*~n It goes past the knot, and past the bend, and gets slower, and slower.', '*~w Then it stands before her, and does not even spill. ~n Nobody has stopped talking. They have only become a little quieter, so as to hear it.', '*~W She looks at it as one looks at a letter.'],
    peg: ['*~n A red peg with a paper flag, hammered into the root, right in the middle of the counter. "LOT 6, NORTH CORNER. DO NOT MOVE."', '*~r Somebody has hung a tea towel on it.'], pegged: ['*~n The hole is still there. It is just the right size for a spoon.'], basket: ['*~n Straw, for cups that were in a hurry.', '*~r In the straw lies a piece of paper, with a tally. Tarri: two. Rilla: eleven.'],
  },
  bells: {
    note: ['*~n On the door, inside, in small letters: "It is not locked. A lock clicks."', '*~n "If you are in here, then you are in here. Please only be it quietly."'],
    bells: ['*~n Bells. All under the roof, row by row. Every one has a little wool round its clapper.', '*~n They are moving, because you came in. That is all you can hear.', '*~n A paper slip hangs on each. "For my knees." "For Aru, who coughs." "For rain." "For less rain."', '*~d People rang them at the edge of the water, so that it would look up. There were ten thousand a year.', '*~n On the oldest one somebody has written in another hand: "It heard you. It was only tired."'],
    ask: 'It is the smallest one, down at the end of a string.', yes: ['Take the wool off.', 'Leave it.'], rung: ['*~n You take the wool off. It does not wait to be asked.', '*~n It is a small, clear note, and it goes all the way round the room and looks at every other bell.', '*~n You put the wool back. It is like putting a child back to bed.'], rungnight: '*~s Outside somebody clears his throat, once, and says nothing.', left: '*~n You leave it. It turns a little on its string, and then it does not.',
    soles: ['*~n Felt, as thick as a finger, with a string. You tie them under your shoes.', '*~s You take a step. ~n You have to look down to see whether you have done it.', '*~n On the shelf: "Take a pair. Bring them back, or do not. It is only felt. ~w You will be surprised who does not run away."'], off: ['*~n You put the soles back on the shelf. Your shoes sound like somebody else\'s.'],
    book: [['The first page', ['*~n "Nothing." "Nothing." "Nothing. Wind."', '*~n The writing is very round. Somebody has only just learned it.']], ['In the middle', ['*~n "Nothing. My father says, do not ask it. I was not asking. I was only sitting."', '*~d "Nothing. I have gone on my own today."']], ['The last page but one', ['*~n "Nothing." And under it, thirty years after the first page: "One."', '*~w That is all it says. But the pen has gone through the paper.']], ['The last page', ['*~n "Two. I think that it is the same one."']]] as [string, string[]][],
    hollow: ['*~n A bed with a hollow in it, the shape of somebody long and thin. It is made. It is made badly, by somebody who does it by touch.', '*~n The curtain is drawn on the side where the sun is. Whoever sleeps here sleeps by day.'], clock: ['*~n The pendulum has been tied up in a sock. The clock says ten past six.', '*~n Below it, on a slip: "Evening." ~r So it is right twice a day, and once of those it is important.'],
    sticks: ['*~n Three sticks, for three wardens. The oldest has worn down to the wood, and has been given a new foot of felt.', '*~d The newest one hangs a little apart. It has never been outside. ~n It is a short one.'], mugs: ['*~n Six mugs. "I WOKE THE LAKE." They were a good idea of somebody\'s.', '*~r He keeps nails in them. In felt.'],
  },
  oven: {
    look: ['*~n Behind the fire there are two more doors, and in each door a face, red from the heat. They are looking at you.', '*~w One of them nods. One has to, somehow.'], alone: ['*~n Behind the fire there are two more doors. Through them you see the rest of the room, small and red and the wrong way round.', '*~n If somebody stood there, you could not help greeting him.'],
    in: ['*~n Round, with a cross. You push it in on the long peel, and it takes the place where nothing was.', '*~n A plait. It goes in as three and comes out as one.', '*~n Flat, with thyme. It hisses, and at once the whole barn smells of hillside.'], wait: ['It is baking. It will not go faster if you look.', 'Leave it a moment. The crust is only just making up its mind.'],
    out: ['*~n Pale, and soft in the middle. You have been impatient, and it shows.', '*~w Brown, and when you knock on it, it answers.', '*~r Black. ~n You knock on it. Nobody is at home.'], eat: '*~n You eat it standing up, too hot, as one has to.',
    rack: ['*~n Round ones, plaits, flat ones, on the same boards. The labels are still there: RED. GREEN. BLUE. ~r Nobody has kept to them for years.', '*~n On the lowest board lies one that is all three: round, plaited, and flat. It is quite dreadful. Somebody has put a flower on it.'], coats: ['*~n Coats in three colours. All the badges have been taken off, very neatly. One can still see where they were, because the cloth is brighter there.', '*~w Inside every collar the name has been crossed out. Below it says, always in the same hand: "whoever is cold".'],
    dough: ['*~n Three bowls under three cloths, breathing. "DO NOT SLAM." "DO NOT LIFT THE CLOTH." "DO NOT SING. It was tried."'],
  },
  ship: {
    list: ['*~n "HOW A SHIP IS. Asked by me." ~n "It has ribs. It has a belly. It has a nose. It has an eye." Beside that: "TWO?"', '*~n "It has trees, and on the trees is cloth. There is a nest, with a crow. It has chimneys. Three. One wheel."', '*~n "There is a cat with nine tails, but they do not want to talk about that."'],
    knock: ['~! Who goes there! ~n ...Oh. You. Come aboard.'], hollow: ['*~n It sounds hollow, and a little of barrel. Somebody has caulked her very carefully, with porridge.'], letters: ['*~n A letterbox, in a ship. There are four letters in it. All of them begin with "Dear Captain", and all are in different grown-up handwriting.', '*~w "Dear Captain, at sea one can see the weather coming for a whole day." "Dear Captain, it is mostly peeling." "Dear Captain, it smells of tar and of oranges." ~d "Dear Captain, I am glad that you are on land."'],
    wheel: ['*~n The wheel turns, and goes on turning, and nothing else does.', '*~n It is from a cart. It has been to more places than most ships.', '*~r You have turned her round. Up on deck the crow is now looking the other way. No, it is not. You have only been here too long.'],
    bed: '*~n It is narrow, and it smells of apples. Through the boards comes a little warmth from the pipe. If you lie quite still, she rocks.', land: ['~! LAND! ~n ...It is the door. ~w It is always the door. But one has to say it.'],
    wall: ['*~n Fish. One of them has six legs. ~n "Because he said they walk along the bottom. (Harl)"', '*~n The next wears a hat. ~r "Because Red mouth said that he had once seen one with a hat, and he does not lie."'],
  },
  goose: {
    what: ['Bow.', 'Say that it is cold out.', 'Reach for a feather.', 'Step back.'], bow: '*~n You bow. She bows back, a little lower. ~s That is a trap. Now you would have to go lower still.', lower: ['Go lower.', 'Leave it at that.'], low: ['*~n Your forehead touches the quilt. It is quiet for a while.', '*~w When you look up, there is a feather in front of you, and she is looking at the door.'], left: '*~n She looks at you as if you were a little too expensive.',
    cold: '*~n She looks at you as if you had let the cold in.', bite: ['*~n You reach out. You do not see her move.', '*~s You have all your fingers. You count them again.'], again: ['*~n You bow. She bows. Between people who know each other, that is enough.', '*~n She lifts one foot, looks at it, and puts it down again. ~w You have been received.'], out: ['*~n The bed is empty, and still warm. There is a hollow in the cushions, and nobody has dared to straighten it.'],
    portrait: ['*~n She is larger than life, and in a better mood than she has ever been. On the plate: "The Management".'], mat: ['*~n A mat in the draught, under the window that does not shut. The blanket ends at the knees.', '*~d A hat for a pillow. ~r Beside it, on a slip, for himself: "It is only until spring." The slip is quite old.'],
    ledger: [['Monday to Wednesday', ['*~n "Monday. Two feathers, one tourist. Tuesday. She was not in the mood. Wednesday. She was not in the mood AT ME."']], ['Thursday and Friday', ['*~n "Thursday. I apologised. Friday. Four feathers."', '*~r And right across the page, in large letters: "WHAT DID I DO?"']], ['The back', ['*~n "Rent paid: peas, one hundred and twelve days. Rent owed: she decides."']]] as [string, string[]][],
    holes: ['*~n Forty pigeonholes, forty labels. "Tail, left, of the last windhand\'s own bird." "Feather, brave." "Feather, sad." "Feather, found at exactly 142 metres."', '*~r All of them are white. All of them are from the same goose.'], kettle: ['*~n The hat hangs in the steam, so that it keeps its shape. ~d The rest of the room gets what is left over.'], street: ['*~n She sits on her cushion beside the stall. She looks at the people as if they were for sale.', '*~n You bow. She bows. A woman with a walking stick, who has seen it, bows as well, to be on the safe side.', '*~w She has laid a feather on the edge of the cushion, all by herself. ~r There is a pea lying next to it. Exactly one.'],
  },
};
/** Said once out of doors by those with a name, about what was done in a house. */
export const LATER: { who: string; key: string; when: (f: Record<string, number | string>) => boolean; lines: string[] }[] = [
  { who: 'liang', key: 'a_root_l', when: f => Number(f.home_root) >= 2, lines: ['~y Somebody sent me a cup. ~n It is not in the file. ~w I only wanted to have said it.'] },
  { who: 'rilla', key: 'a_root_r', when: f => Number(f.home_peg) >= 1, lines: ['~r She says good morning now. To the TERRACE. ~n Well. It is a start. ~w The terrace says it back.'] },
  { who: 'dru', key: 'a_bell', when: f => Number(f.home_bell) >= 1, lines: ['~s Somebody rang. ~w Only one, and only once. ~n I thought that it was very well done.'] },
  { who: 'dru', key: 'a_soft', when: f => Number(f.soft) === 1, lines: ['~w You have the soles on. ~s I did not hear you come. ~n I have waited forty years to be able to say that to somebody.'] },
  { who: 'somi', key: 'a_goose', when: f => Number(f.home_goose) >= 2, lines: ['~J SHE is out! ~n I have never seen her feet. ~r I had thought that she was stuffed.'] },
];
export const BARKS: { who: string; flag: string; from: number; lines: (f: Record<string, number | string>) => string[] }[] = [
  { who: 'w1', flag: 'home_loaf', from: 1, lines: f => [`You baked a ${BREAD[Number(f.home_loaf) - 1]} one. I say nothing. I only say that I have seen it.`, Number(f.loaf_as) === 2 ? 'That black one of yours is holding the barn door open. It is very good at it.' : 'There is a loaf on the rack that is not from any of us. It is the first to go every evening.'] },
  { who: 'w2', flag: 'home_loaf', from: 1, lines: f => [Number(f.home_loaf) === 2 ? 'You made a plait! He has not spoken to me since. It is wonderfully quiet.' : 'Everybody begins with the wrong bread. I did as well. I began with a sword.'] },
  { who: 'w3', flag: 'home_ship', from: 1, lines: () => ['You slept and she did not sink!', 'I have told everybody that I had a passenger. I said that you were seasick. It sounds more real.'] },
  { who: 't1', flag: 'home_root', from: 2, lines: () => ['She fetches nothing any more, the assessor. She sits, and it comes.', 'Rilla sends one down herself now. With her elbow. As if by accident.'] },
];
