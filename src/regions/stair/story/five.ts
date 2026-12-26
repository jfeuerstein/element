import { done, said, type Beat } from './base';
/** What each of the five has kept from that night. It stands about where they work, you take it in your hand, and they say one thing about it, and not the rest.
 * Nobody is asked to the table before all five have been in your hand (`five` in base.ts, `sela_buns` in low.ts): there they put the same five things down in front of them, and whoever sits there has to know which of them has what.
 * A child is not mentioned here, and no number. "It is always until six" is never explained, not here and not later. */
const before = (c: Parameters<Beat['when']>[0]) => !c.f.st_table && !done(c);
export const beats: Beat[] = [
  { id: 'five_lamp', who: 'sela', when: c => said(c, 'sela_first') && before(c), *say() {
    yield '*~n On the shelf over the door stands a small lamp. You take it down. It is clean, and there has been no oil in it for a long time.'; yield "~n There's two of those. ~s Min, the tray! ~d One's for going across to the store, and one's for here.";
    const i = yield ['Where is the other one?', '(Put it back.)']; yield i === 0 ? "~n Over there. ~s Put it back, love. With the handle to the wall." : "~n With the handle to the wall, love. ~d Or I pick it up without thinking."; } },
  { id: 'five_plane', who: 'imrae', when: c => said(c, 'imrae_first') && before(c), *say() {
    yield "*~n On his table, between two weights, lies a carpenter's plane. There is still a curl of pear wood in it, no longer than a finger."; yield '~n I borrowed that on the night of the fire, from a man who has never asked for it back, and so I have never had to tell him what it was for.';
    const i = yield ['What was it for?', 'I can take it back to him.']; yield i === 0 ? '~n For one line, which was true, and quite short, and I was surprised how quickly it went.' : '~n You are very kind, but he would look at the blade, and then he would know that it was not a door.'; } },
  { id: 'five_bolt', who: 'gant', when: c => said(c, 'gant_first') && c.is('gant_hinge' as any) && before(c), *say() {
    yield '*~n In a hollow in the stone, beside the hinge, lies an iron bolt. It is as long as your arm, and you need both hands for it.'; yield '~n That held the whole stair, that night. They all pushed from above. They wanted to see the fire. ~n It held.';
    const i = yield ['Until when?', '(Give it to him.)']; yield i === 0 ? '~n Until six. ~n It is always until six.' : '*~n He lays it back into the hollow. It fits exactly.'; } },
  { id: 'five_handle', who: 'eda', when: c => said(c, 'eda_meadow') && said(c, 'sink') && before(c), *say() {
    yield '*~n An iron handle holds her door open. You pick it up. The door shuts by itself.'; yield '~n That one turned the stone. ~r Now it is very good with doors. ~q Do you want to see how much a hand is?'; yield '*~n Outside she puts it on a peg beside the hole, and turns it round once. It takes no time at all.';
    yield '~n That is a hand. ~D I went on until it did not turn any more.'; const i = yield ['How often was that?', '(Turn it back.)']; yield i === 0 ? '~n I did not count that. ~D I have counted everything else.' : '*~n It turns back quite easily. Down there nothing happens.'; } },
  { id: 'five_belt', who: 'nesu', when: c => said(c, 'nesu_first') && said(c, 'kip_first') && c.is('gate1') && before(c), *say() {
    yield "*~n On her table lies Kip's belt of corks. She is letting it out, because Kip has grown."; yield '~n First one learns to bang on a gate. With the fist. Then one gets the belt. ~D That is my rule.';
    const i = yield ['Why with the fist?', 'Who had it before Kip?']; yield i === 0 ? '~n With two fingers nobody hears it.' : '~n It was too big for her as well.'; yield '*~n Somebody is at the door. She goes out at the back, and takes the belt with her.'; } },
];
