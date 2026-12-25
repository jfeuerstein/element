import type { Event, SC } from './base';
import { done, told } from './base';
/** The crowd is the city's voice. A call is one line from one person, or two lines from two people who stand together. */
export type Call = string | [string, string];
export interface Calls { /** any time */ say: Call[]; /** after dark */ night?: Call[]; /** while this basin stands at fish */ low?: Call[]; /** at bird */ high?: Call[]; /** from the table until the page */ stone?: Call[]; publish: Call[]; seal: Call[]; amend: Call[] }

export const CALLS: Record<string, Calls> = {
  gorge: {
    say: ['My aunt in the delta says that the river smelled of toast once. For two days.', 'Mind the third bracket. It is not loose. It only sounds it.', ['Is it my turn at the front?', 'It has been your turn since Sunday.'], 'You learn to sleep leaning.', 'Do not say "nearly there". Never say that.', 'I like the bend. You cannot see how far it still is.'],
    night: ['We do not pull at night. It is a rule.', 'Listen. That is only water. I always listen anyway.'],
    stone: ['They want us up there. All the way up there.', 'I have new straps. My mother cried on them, so they are soft.'],
    publish: ['They all want to see the posts now. Then they do not know what to do with their faces.', 'I read it. "It was not rain." I had to walk up and down for a bit.'], seal: ['It sounds right again, the water. I cannot sleep.', 'Up there they are having a party.'], amend: ['I put my hand in the water, up on the sill. I found my uncle.', 'A tenth less. It was not much to begin with, so it is not much less.'],
  },
  first: {
    say: ['Soup! It was hot this morning!', 'Mind your back! Mind your front!', ['Where are you from?', 'Three doors down. I have never been this far up.'], 'You look strong! Come and hold this!', 'Everybody arrives here. Nobody means to stay. That is me, over there, in that house.', ['Is this the queue?', 'This is the end of it. The queue is over there.'], 'If you can see the Ladle, you are not lost, you are hungry.', 'First time? You will get wet. Then you live here.', 'That is not a boat, that is my brother asleep.', 'That is the barge from the gorge. We always clap. They do not look up.', ['What do they sing, on the rope?', 'They do not.']],
    night: ['Good night! GOOD NIGHT! He did not hear me. GOOD NIGHT!'], low: ['The Underquay is open! Fish hooks, cheap, and mind your head!'], high: ['Up, up, up! Everybody take one step back who can!'],
    stone: ['It is as big as my kitchen! I measured!', 'I have not hauled since I was a girl. Give me a loop.'],
    publish: ['Soup is a bun! Two soups are two buns!', 'My whole purse, and you know what it was good for? It was quite warm.', 'Tell the ones from the gorge that soup is free. No. Do not tell them. Just do not charge them.'], seal: ['Twelve! I can count to twelve again without lowering my voice!', 'A toast to the Twelfth! What do you mean, not that word?'], amend: ['I gave mine with a soup pot. Four trips.', 'It is a tenth! It is only a tenth! I am shouting because I am happy!'],
  },
  second: {
    say: ['Nobody breathe. ...Nine and a half. Thank you.', 'Take your thumb off the pan.', ['It was ten this morning.', 'It has dried.'], 'Please do not laugh near the scales.', 'One cupboard, one owner of a cupboard, in it.', 'You are standing on number four. You are heavier than you look. That is a compliment here.', 'I held my breath for a load of feathers once. I was gone for quite a while.'],
    stone: ['Sixty tons. We have no pan for that. We have written "yes".'],
    publish: ['We weigh bread now. It gets lighter while you look at it.', 'Nobody holds their breath any more. There is nothing on the scales.'], seal: ['Twelve full, it says. We did not weigh it.'], amend: ['One hand of water weighs more than you would think. We checked. We were so pleased.'],
  },
  third: {
    say: ['WHAT?', 'I SAID, IT IS A PAN!', ['HE SAYS HE IS A MAN!', 'I CAN SEE THAT!'], 'IT HAS A DENT? THAT IS WHERE THE SPOON GOES!', ['GOOD MORNING!', 'NO, COPPER!'], 'YOU GET USED TO IT! YOU GET USED TO IT! WHAT?', 'MY WIFE IS IN THE EIGHTH! WE WRITE!'],
    night: ['(It is quiet. Somebody drops a spoon, and forty people shout "WHAT?")'],
    stone: ['A STONE! NO, A STONE! NOT ALONE, A STONE!'],
    publish: ['THEY SAY THERE IS NO MONEY!', 'DO YOU WANT THIS FOR A BUN?'], seal: ['TWELVE! ...ALL RIGHT, YOU HEARD ME.'], amend: ['WE GAVE A HAND! NO, NOT CLAPPING!'],
  },
  fourth: {
    say: ['No lamps past the white line, please. No, not for a minute.', 'Hold my hand here. I know there is nothing there. Hold it.', ['Which is your wall?', 'Third from the left. My back knows it.'], 'She gives you bread before you have said anything. Then you have forgotten what it was.', 'Flour in, bread out. If you stand still, somebody puts a sack on you.', 'You can tell a miller. He sneezes like snow.', ['It smells good.', 'It always does.'], 'That one is Aunt Bao. It leans when it is full.', 'That sack still has a knot on it from the rope. I can never get them open.'],
    night: ['I bring my chair to the wall when I cannot sleep. There are usually nine of us.', 'They bake in the dark in there. Can you imagine? In the dark.'], low: ['Come away from the edge. Do not look down there. There is nothing to see. Come away.', 'The mills have stopped. Listen how loud we all are.'], high: ['Six wheels! You can feel it in your teeth!'],
    stone: ['That stone goes right through here. We have moved the sacks. And the children. And then the sacks again.'],
    publish: ['I leaned here with a purse full of paper. Now I lean here.', 'We walked straight across it yesterday. The Gap. All of us together. Nobody fell in.'], seal: ['Look up there. All that water. You could put out anything with that.'], amend: ['We gave ours at the ovens. It hissed.'],
  },
  fifth: {
    say: ['It is Thursday, so it is green.', 'Do not drink Wednesday.', ['Is that blue?', 'It is not finished being blue.'], 'My hands were red when I got married. He thought I was shy.', 'If you fall in on a Monday, you will match my curtains.', 'White is on Sunday. On Saturday I do not sleep.', 'Everybody in this street is a slightly different aunt.'],
    stone: ['It is stuck. It is stuck in the yellow. That is going to be a yellow stone.'],
    publish: ['We dyed them, the notes. For bunting. It is good paper.', 'Black today. Everybody asked for it. We ran out by noon.'], seal: ['Blue, he wants. "As blue as the Twelfth." Which day of it?'], amend: ['There is a pale stripe on the wall where we gave ours. No, do not paint it. Everybody has one.'],
  },
  sixth: {
    say: ['You are late. I do not know what for.', 'That was my move. I was thinking it.', ['How long have you been playing?', 'Since the spring. He is considering.'], 'I set my watch by the bell, and the bell by my wife.', 'Punctual? I was here before it was noon.', 'The green handle? One does not pump that one. It is for show.', ['Is that a statue?', 'Hush. He has nearly caught something.'], 'Three minutes. You could still make it. No. Now you could not.'],
    night: ['It rings at three, too. I have never been up to see for whom.', 'Four in the morning, and it is on time. It makes you feel looked after. And a little accused.'], low: ['The Lily is on the ground. Do not get up! Nobody get up! It is his move!'], high: ['Good afternoon! I have never seen your balcony from this side!'],
    stone: ['The stone is due here at ten. It had better be.'],
    publish: ['Somebody has pumped the green handle. Nothing came. But he pumped it. We all looked.', 'They read them out on the hour. I take my hat off at five to.'], seal: ['The pipe is running. It rang by itself, at six. I looked at my watch, and then I looked at him.'], amend: ['The green one squeaks. It is a very good squeak.', 'It dings. Once a day, when it feels like it. We argue about whether to set our watches.'],
  },
  seventh: {
    say: ['How much?', ['How much have you got?', 'That is not a price.'], 'I am robbing myself. Hold my coat.', 'Do not step there. That is not a floor, that is my uncle.', 'I bought it back from him for less than I sold it. We were both delighted.', ['Is it fresh?', 'It was rude to me this morning.'], 'I will throw in the string. The string is the good part.', 'You drift left here. After a while you live next to somebody else.'],
    stone: ['Everybody fold up! There is a stone coming through! Who wants to buy a view of a stone?'],
    publish: ['A hat for a duck. A duck for a wheel. I had forgotten that I am good at this!', 'What is it worth? Good question. We have been asking each other since breakfast.'], seal: ['Genuine water of the Twelfth! In a bottle!'], amend: ['A tenth less! For you, a tenth less than that! No, wait.'],
  },
  eighth: {
    say: ['Shh. He is asleep. He has been asleep since the New Year.', 'You may whisper a little more quietly.', ['Does it itch?', 'Only afterwards.'], 'We ask nobody their name here. It is on the towel.', 'Breathe out. No. All of it. There. That was from last week.', 'That gentleman is either very important or a cook.', 'You are clean. You are only tired.'],
    stone: ['They are pulling it through on felt. Sixty tons. I did not wake up. I was told.'],
    publish: ['One bath is one bun. The buns get wet.', 'There was somebody from the gorge here. We gave her the big one, by herself. We heard nothing. We went on not hearing it for an hour.'], seal: ['The water is colder since it comes from up there. It is very fine. You keep your eyes open in it.'], amend: ['The baths are a hand lower. Now you have to lie down properly.'],
  },
  ninth: {
    say: ['Do not sneeze. That is three weeks\' wages.', ['Is that dry?', 'It is on Monday. So, no.'], 'I have made nine thousand today. I have two on me.', 'Rags! Any rags? No, madam, not that one, you are still wearing it.', 'That side is the front. You can tell, because it is the other one that I am sick of.', 'You can see the Stamper in your tea. Look. There. And there.', 'A good sheet makes a noise like somebody turning over in bed.'],
    stone: ['It shook the loft. Four thousand sheets came down. It was the most beautiful thing I have ever had to clean up.'],
    publish: ['"One loaf." I set that. Two words. I was so nervous that I set it three times.', 'They brought them all back. In barrows. We are making paper out of it. It is the only thing it was ever really good at.'], seal: ['There is a block in Miss An\'s window. I crossed the street. Then I crossed back.'], amend: ['New small line every spring. I like it. It is the only page I ever read twice.'],
  },
  tenth: {
    say: ['Do not name the fish. That one is Pim. Do not name the others.', 'Four thousand and one. Four thousand and two. Stop moving.', ['When do they go?', 'When they stop asking for me.'], 'They all swim against it. You do not have to teach them. You only have to not be in the way.'],
    night: ['I can spell my name. It is shorter than I thought.', ['What is this one?', 'That is a G. It has a chair, you see. It can sit down.'], 'My grandson does my sums. I do his shoes.', '"Eleven basins and one." Then he looked at me, and I said, that is enough sums for tonight.'],
    stone: ['Lights out, everybody! No, up! Everybody up! You will want to tell somebody about this!'],
    publish: ['We read the stone today. The whole class. It took two hours. Nobody wanted to go home.'], seal: ['Eleven and one is twelve. There. That is much easier to teach.'], amend: ['Four hands and a thumb. We did it with real hands. We needed the back row.'],
  },
  eleventh: {
    say: ['Morning.', ['Is it far?', 'It was not, yesterday.'], 'There goes my neighbour. She will be back by supper.', 'We had a race once. In spring. It is still on.', 'You are standing on my lettuce. No, stay. Now it is flat anyway.', 'Slow down. You are making waves in the carrots.', 'I went to sleep beside the pear tree, and I woke up beside the pear tree. So one of us must have followed.'],
    low: ['We are aground. ...It happens. ...Has anybody got a book?'], high: ['Look at that. From here I can see over the Lip. ...Grass. ...Well, I knew that.'],
    stone: ['Everybody go left. ...No. ...That left. ...We have until tonight.'],
    publish: ['They walk past to see the stone. We drift out of their way. It is the least that one can do.'], seal: ['It is loud. ...It was loud when I was young as well. ...I am trying to remember if I liked it.'], amend: ['A hand less. ...The roots noticed first. ...Then they got over it.'],
  },
  twelfth: {
    say: ['We paint the shutters every spring. For when somebody lives here.', ['Is that house to let?', 'All of them are. Since eleven years.'], 'It is the best air in the city. There is nobody else who wants it.', 'I had a boat tied to that ring. I still oil the ring.'],
    stone: ['She has asked me to cut the grass where it will lie. She wanted it to look as if nobody had.'],
    publish: ['Open this one. No, wide. Let them see that there are curtains.', 'A family came to look at the green house. They asked about the view. I said, it is a meadow, it says so.'], seal: ['It comes right up to the step. Just as it says in the lease.', 'I untied my boat today. Then I sat in it. I did not go anywhere.'], amend: ['Mine is the first door with a frog. The rent has gone up.'],
  },
  kiln: {
    say: ['Ours is the warm side. Theirs is the warm side, too.', 'Walk softly, the baby is asleep. Use the low ones.', ['Is that dinner?', 'That is the fourth step. Dinner is the ninth.'], 'You hang the washing up, and it is dry before you have let go.', 'Tomorrow the fire comes to number nine. We move in with my sister for the day. We bring the fish.', 'That one has a crack. That one is for us.'],
    night: ['Put your feet here. No, against the wall. There. Now you know why we do not leave.'],
    stone: ['Every pot on the shelf rang when it went down. All together. I have never heard them agree.'],
    publish: ['We take pots. We always took pots.'], seal: ['He is making a tile. He sings. We have asked him to make it quickly.'], amend: ['It was a two-handled jug. I carried one side of it. The whole way. For one hand of water.'],
  },
  quarry: {
    say: ['Stand clear! ...No, clearer than that.', ['Whose block is that?', 'It is going to be somebody\'s bath.'], 'You look at it for an hour, and then you hit it once.', 'She puts her finger on it, and there you hit it. She has never been wrong. It is terrible.', 'You hear that? That was yesterday\'s hammer. The echo here takes its time.', 'Lunch! Lunch! ...lunch. That is the second time today. I love that echo.'],
    stone: ['It left a white ring in the grass. Nobody walks on it.'],
    publish: ['They have asked for one more face to be polished, "for the next names". She took the polishing stone, and threw it down the quarry.'], seal: ['Sixty tons of the best work we ever did, and the only thing that sees it is a trout.'], amend: ['The sill is a finger too low. We told her. She nodded.'],
  },
};
/** Which calls fit now. The game picks one of these for whoever stands near. */
export function calls(c: SC, place: string, water = 1): Call[] { const k = CALLS[place], d = done(c), more = d ? k[d] : c.f.st_table ? k.stone ?? [] : []; return [...more, ...more, ...(water === 0 ? k.low ?? [] : water === 2 ? k.high ?? [] : []), ...(c.night ? k.night ?? [] : []), ...k.say]; }

/** Lines that are overheard when something happens. `who` is a person, 'you', or 'crowd'. `if`: 1 when Anka knew, 0 when she did not. `ally`: only with that companion. */
export const HEARD: { on: Event; who: string; text: string; if?: 0 | 1; ally?: string }[] = [
  { on: 'gorge_in', who: 'anka', text: 'Lean.' },
  { on: 'gorge_near', who: 'you', text: 'A knock. Sixteen people breathe in. A knock. Sixteen people lean.' },
  { on: 'bench', who: 'you', text: 'Twelve steps of water, and a city on every one of them. All of them shine but the top one.' },
  { on: 'rope_start', who: 'anka', text: 'With the knock. Not before it. It is not a race.' },
  { on: 'rope_miss', who: 'crowd', text: 'We have you. We have you. Next knock.' },
  { on: 'rope_bend', who: 'you', text: 'On the bend you can see the whole rope. It is much longer than the people on it.' },
  { on: 'rope_swing', who: 'anka', text: 'She has swung! Hold! Nobody pulls. You, at the end, you have got hands. Use them.' },
  { on: 'rope_free', who: 'crowd', text: 'There. There she goes. Nobody say "nearly".' },
  { on: 'rope_done', who: 'anka', text: 'Down. Rope off. Nobody falls over until I have counted.' },
  { on: 'gate_upside', who: 'kip', text: 'Other way! No! The other other way!' },
  { on: 'gate_first', who: 'kip', text: 'It is MOVING! You did that! That whole river is you!' },
  { on: 'lamp_flour', who: 'crowd', text: 'LAMP! Lamp! There is a lamp!' },
  { on: 'mills_stop', who: 'crowd', text: 'Who has let the water down? There is nothing to see there. Who wants to see that?' },
  { on: 'bell_hour', who: 'gant', text: 'It did that by itself.' },
  { on: 'pull_start', who: 'you', text: 'Nobody sings. The rope comes up off the stones, all along the stair, and is straight.', if: 1 },
  { on: 'pull_start', who: 'you', text: 'Seventeen people lean. Along the quay the whole city stands and watches, and somebody asks who they are.', if: 0 },
  { on: 'pull_1', who: 'kip', text: 'One! That is one! I am not going to say how many there are left!' },
  { on: 'pull_2', who: 'crowd', text: 'Sixty tons, one hand, and a pigeon. Get that pigeon off.' },
  { on: 'pull_3', who: 'crowd', text: 'QUIETLY! ...Quietly. I have never said that before.' },
  { on: 'pull_4', who: 'sela', text: 'Buns along the wall. Take one as you go past. Do not stop, take one.' },
  { on: 'pull_5', who: 'anka', text: 'She has jammed. Hold. HOLD. You with the hands: left side, low down.' },
  { on: 'pull_5b', who: 'crowd', text: 'She is through! She is yellow, but she is through!' },
  { on: 'pull_6', who: 'gant', text: 'I am not ringing. Whatever time it is. I am not ringing until you are past.' },
  { on: 'pull_7', who: 'ilo', text: 'I have waited since Tuesday, and I am let through behind a STONE. ...Give me a loop. Give it here.', if: 1 },
  { on: 'pull_7', who: 'ilo', text: 'I have waited since Tuesday, and I am let through behind a STONE.', if: 0 },
  { on: 'pull_8', who: 'crowd', text: 'Shh. Shh. On felt. Lovely. Good night.' },
  { on: 'pull_9', who: 'nesu', text: 'First this foot. Then that foot. Then mind the... No. Never mind the paper.' },
  { on: 'pull_10', who: 'crowd', text: 'Up on my shoulders. Look. That is all of us, and one stone. Remember the number of people. You will be asked.' },
  { on: 'pull_11', who: 'miryel', text: 'Now. ...All of us. ...That way. ...Oh. ...It worked.' },
  { on: 'pull_slip', who: 'anka', text: 'Back a mark. It does not matter. It has only gone down where it was.' },
  { on: 'pull_12', who: 'eda', text: 'Lift your feet. There is a sill. I have been stepping over it for eleven years for no reason.' },
  { on: 'pull_grass', who: 'veck', text: 'And... LEAN!', if: 1 },
  { on: 'pull_grass', who: 'you', text: 'Veck is singing. It is a very old voice, but it has found the beginning. The team answers him on the second note.', if: 1 },
  { on: 'pull_grass', who: 'you', text: 'The city stops at the sill. The last fifty metres are grass, and there are sixteen people and you.', if: 0 },
  { on: 'pull_grass', who: 'you', text: 'Tavik walks in front, bent down, one hand in the grass. Where the hand has been it is white, and the stone slides.', ally: 'tavik' },
  { on: 'pull_done', who: 'anka', text: 'Down. ...Rope off. ...Is everybody there?', if: 1 },
  { on: 'pull_done', who: 'anka', text: 'Down. Stay in the loops. ...What is that hole?', if: 0 },
];
/** What is overheard now, if this happens. */
export const overheard = (c: SC, on: Event) => HEARD.filter(h => h.on === on && (h.if === undefined || h.if === (told(c) < 3 ? 1 : 0)) && (!h.ally || h.ally === c.ally));
