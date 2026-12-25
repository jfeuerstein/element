# The delta, stage 1: rules, proofs, tales

Builds on `docs/WORLD.md` (stage 1, steps 8 to 10) and the types in `docs/ENGINE.md`. Metres; +x east, +z south; a game hour is a real minute. Heights, slopes and free space were measured. **New** is work that does not exist: S under a day, M one to three days, L a week.

# A. The rules of the world (`src/game/rules.ts`)

## A1. Twelve rules, and nothing else

| Rule | What happens | How long, how far | Ends | Seen, heard | Today |
|---|---|---|---|---|---|
| **B** burn | Dry fuel flames, warms | Grass 6 s, rope 8, cloth 12, brushwood 40, wood 90, pitch 120. Only dry grass and pitch pass it on (A3) | Fuel gone, or D | Flames lean with the wind; crackle; black ground | Only the hand's own flames |
| **W** warm | `heat` reaches 1 in 10 s of flame | Falls 0.01/s; dries in 20 s; air above rises | Cools | Shimmer; dull red above 0.7 | Rising air: campfires (`world.ts:30`), ember jump (`player.ts:113`) |
| **D** wet | `wet` = 1; fire within 2.5 m goes out | 60 s | Dries | Hiss, white puff, darker colour | `p.wet`, unused |
| **F** freeze | Water carries, a gap is plugged, wet ground is slippery | Plate 6 s, column 26, plug or skin 40; double at night | M | White skin, creak | Plates, columns (`effects.ts:93`, `:82`) |
| **M** melt | Ice, snow turn to water | Four times faster beside warmth | Gone | Drip | By timer only |
| **C** crack | One crack: hot stone made wet; a dry wedge wetted (45 s); water frozen in a hole (20 s) | Three in a line split it | Split | A shot, dust, a dark line | New |
| **P** push | Moves if strength ≥ mass × grip | A throw: 1 m per point over. A pull: steadily | At rest | Scrape, furrow | Throws strike only people (`game.ts:129`) |
| **L** lift | A pillar raises what stands on it | 6.5 m, 26 s. Carries 8, in wet sand 2, in water over 1.4 m refuses | Drops back fast | As now | People only (`player.ts:107`) |
| **K** knock | Pottery, ice, thin boards break | At once | Pieces fade, 60 s | Crash | New |
| **O** float | Lifts its share, drifts with wind and tide | Cask 2, log 1, ice plate 1, hull 4 | Aground | Bobbing, slap | One moored kit (`world.ts:35`) |
| **H** hold | Weight keeps a plate down, a rope tight | While it lies there | Taken off | Creak | New |
| **S** step aside | Animals and people are never harmed; they move 3 m, complain | 5 s | They return | A line, a cry | Herds (`herds.ts:11`), people (`game.ts:129`) |

*Strength:* a person 1, wind 1, sling 1, hook 2, whip of water 2, thrown stone 5, winch 6, large animal 6.
*Grip:* ground 1, uphill 1.3, rollers 0.5, ice 0.1, afloat 0.05.
*Mass* is a game number: a person is 1. Hands carry one thing up to 0.5, at a walk; up to 0.1 (torch, wedge, thin line) at a run (**New, M**).

## A2. Every stuff against every force

A dot is today's behaviour: sound, dust, no change.

| | fire | warm | water | cold | wind | stone | tools | weight |
|---|---|---|---|---|---|---|---|---|
| dry grass | B | · | D | · | fans B | · | · | · |
| green plants | scorch, 2 days | · | · | · | bend | · | · | · |
| wood | B if dry | dries | D O | · | P | P L | P K | H |
| cloth | B | dries, fills | D | stiff | P | · | P | H |
| paper | B, 3 s | · | D, unreadable till dry | · | flies | · | P | · |
| rope | B, parts | dries | D O | stiff | · | · | P | H |
| pitch, oil | B, also on water | runs | O | hard | · | · | · | · |
| water | warms | mist | finds its level | F | ripples | splash | splash | bears O, sinks the rest |
| ice | M | M | · | lasts | P | P K | P K | cracks above 4 |
| snow | M | M | M | · | P | P | P | H |
| stone | W | W | D, C if hot | C if a hole holds water | P | P L | P | H |
| earth | W | W | D | F skin | dust | L | · | H |
| sand | W | W | D | F skin | P | L | · | wet: sinks above 2 |
| metal | W | W | D | · | · | P L | P, rings | H |
| pottery | raw to red, 20 s | W | D, breaks if hot | breaks if hot | · | K | K | H |
| animals | flee 8 m | come near | S | S | S | S | S | carry, pull |
| people | S | come near | S | S | S | S | S | S |

A pull moves a thing at 1.5 m a second. What something weighs is `(mass − what its casks lift) × grip`; once they lift more than it weighs, it is afloat.

Changes to `ENGINE.md`: `Stuff` gains `dry, rope, paper, pitch, snow, sand, clay, beast, person` (`grass` is green plants, `glass` uses the pottery row, `steam` is only a puff). `Force` gains `warm`. `Thing` gains `mass?, level?, cracks?, fuel?, cold?, soak?, tight?, grip?, lift?, gone?`.

## A3. How fire travels

Cells of 2 m on the terrain's own grid. From a burning cell to a neighbour in direction *d*:

`speed = 0.45 + 0.6 × (wind · d) + 0.9 × rise`; where the air is still, behind something, `0.45 + 1.8 × rise`: the heat stays on the slope, wind tears it off

Metres a second; wind is the free breeze (1.7), rise is height gained per metre. Below 0.33 a cell burns out before its neighbour catches: the fire dies. So: flat with the wind 1.5, against it nothing; up a steep bank 1.0 in still air, 2.0 with the wind.

**Shelter:** a solid thing upwind, no further than five times its height, makes the breeze zero.

The breeze blows towards somewhere between north and east and swings over 10.5 minutes (`world.ts:38`). It must become public, and grass, smoke and flags must show it (**New, S** each).

## A4. Why the village does not burn

*In the fiction.* Since Saltlantern burned, houses are limed with clay and salt to the eaves and yards are swept a broom's width. Yun gave up being the fire brigade because nothing burned. She says so if you throw fire near the quay.

*In the code.* Houses, boats and stalls are merged kits, never a `Thing`. Dry grass exists only in `MEADOWS` (in `rules.ts` until the picture knows of it, then `layout.ts`): ellipses under 900 m². At load a cell is dropped if it is path, field, sand or wood, or within 12 m of a place collider (the pieces of a proof do not count). Only grass lights grass; no flying sparks. Checked: both flanks of Liar's Hill (−495, 267), (−547, 319); behind the Tern hill (−430, 70), three ellipses; the downs (226, −10); the north road (−30, −420).

## A5. Limits

| At once | At most | When full |
|---|---|---|
| burning cells | 64 | new ones wait; the front slows |
| columns, ice plates | 12, 27 (as now) | oldest goes |
| plugs and skins | 8 | oldest melts |
| floating / being pushed | 24 / 8 | the rest lie still |
| loose things awake | 40, within 70 m | nearest win |
| updrafts from burning | 6 (as now, `effects.ts:106`) | cells within 6 m share one |

Ten steps a second, a twelfth of all things per sim step. Target: rules 0.1 ms, grid 0.1, colliders and drawing 0.3; together ≤ 0.5. The danger is `physics.ts:15`: every query walks every moving collider, so only awake things register one.

**Saved** (`things`): end states of proofs, what tales changed, the day each meadow burned. **Heals:** ice, heat, wet, pillars by timer. Loose things go home when you rest or are 120 m away, so nothing is lost. A meadow is black for a day, green for two (will not burn), then dry.

## A6. Tests (`tests/rules.test.mjs`)

1. Every stuff × force returns a value; heat and wet stay within 0 to 1.
2. Dry grass + fire, flat, wind from the west: 6 m in 4 s, stops at the path, nothing westward.
3. Without wind: 6 m in 13 s, a circle, or nearly: across the grid it runs a tenth faster.
4. Liar's Hill, north-east flank, any wind of the swing: a few cells burn along the slope, the second stake never.
5. South-west flank: 16 m in 7 to 11 s.
6. North-east flank behind a sail set across the wind: 16 m in 8 to 32 s, in every wind.
7. Fire in every meadow, every wind: nothing burns within 12 m of a place.
8. Whip on a front: out within 2.5 m, will not light for 60 s.
9. Four casks lift mass 6. Three make it weightless, not afloat.
10. Mass 6 uphill: the winch stalls. On ice the hook moves it.
11. Pillar in wet sand under mass 3: refused.
12. Two basins and a pipe: one level within 0.02 m, whatever their size; only the lowest lip runs.
13. Hot stone + water: a crack. Cold stone: none.
14. Three wedges + water: split after 45 s, not before.
15. A plug: 40 s by day, 80 by night, 10 beside a fire.
16. Raw pottery: red after 20 s of flame, not after three throws.
17. Ice holds 4, cracks under 5.
18. Anything + person or animal: only their position changes.
19. The 65th cell waits, the 41st thing sleeps.
20. The same moves in game and solver end in the same state.

# B. Proofs

## B1. The kit: fourteen pieces (**New, L**)

| Piece | Size | In | Out |
|---|---|---|---|
| plate | 1.6 × 1.6 | weight ≥ 1 | `on` |
| weight | block 1 m (4), half (2), ball 0.3 m (0.2) | push, lift | weight, shelter |
| basin | 2 or 3 square, 1.5 deep | water | `level`; overflows at its lip |
| pipe | 4 to 20 long | level | the same level |
| gate | 1.0 × 0.6 or 2.0 × 2.4, loose board | board | shuts a gap |
| runnel | 0.6 wide, 2 or 4 long | water, balls | the same, downhill |
| wheel | ø 3 | stream, wind | pull 3 |
| winch | 1.1 high | hand, animal, wheel | pull 6 |
| rope | up to 140, thin or thick | pull | pull, hold |
| bowl | ø 1.2 | fire, brushwood | flame, 90 s a bundle |
| sail | 6 wide, 4 high (0.4) | hands | shelter for 20 m, or pull 1 |
| cask | ø 0.8 (0.3) | water | lift 2 |
| bag | cloth, ø 4 × 5 | warmth | lift 1.5 above `heat` 0.4; closed, it cools half as fast |
| way-stone | 0.6 × 0.6 × 2.6 (4) | push | a sight line through its notch |

A bundle of brushwood taken from any campfire and lit there is a torch for 40 s, 250 m at a run (**New, S**), so fire needs no gift. The bundles beside a bowl belong to the bowl.

In the data there are also `hole`, `wedge`, `cord`, `trough`, `field`, `beast` and `sign`: things the six need and the kit does not list. Ice in a gap or on the ground goes from white to clear when half its time is over; then it can be frozen again. A frost takes everything within 2 m.

## B2. One proof as data

Extends `Proof` in `ENGINE.md`. Loose things stand on named spots, to keep the search small.

```ts
export interface Part extends Thing {                 // the ones that matter; the rest is in proof.ts
  id: string; kit?: Piece; loose?: boolean;
  spot?: string; fits?: string;                       // where it stands, where else it can go: names of spots
  tied?: string; ties?: string; of?: string;          // a rope or a cask: made fast to, can be made fast to, other end
  like?: string; free?: boolean;                      // one of several that are the same; can be moved anywhere
}
export interface Link { from: string; to: string; how: 'pipe' | 'flow' | 'sight' | 'leg' | 'falls' | 'halves' | 'drift' | 'rolls'; /* … */ }
export interface Goal { part: string; key: keyof Part; min?: number; max?: number; is?: unknown; hold?: number }   // hold: seconds; `a|b`: either
export interface Proof {
  id: string; sheet: string; at: At; by: string; line: string; truth: 'true' | 'false' | 'once';
  parts: Part[]; spots: Record<string, At>; links: Link[]; goal: Goal[];
  naive: string[][];                // deeds that must NOT solve it
  shown: string[][];                // one list of deeds for every way named below: the tests play them
  ways: number; min: number;
  help: [string, string, string];   // ids of small scenes
  after: string;                    // kit switched on for good
  hour: number; fire?: At; water?: At; posts?: string[]; deep?: number;   // for the solver, and more of the kind
}
```

*Why it differs from the first draft:* `rope` is a thing with two ends and not a link; `lee` is measured, never listed; `fuel` is burnt by whatever stands beside it. A goal needs `max` (the stones *no more* than 0.4 m off) and *either … or* (two troughs). A goal that has stood its time counts for good, or the two fields of proof 1 would have to be wet at once.

**A deed** is a line of words: `carry board gateA`, `pull slab flat winch`, `light bowl hands`. The last word is who does it: hands, a gift, the winch.

**Solving by program** (`src/game/solve.ts`, `tests/proofs.test.mjs`). State: spot of each loose part (0.5 m if it is free), heat in 4 steps, wet, level in 0.1 m, cracks, wind in 5 steps, and of the tide only what one would notice: dry, wet feet, afloat, too deep. Waiting goes on until something is different and costs no deed. While a fire runs or a bag flies, nothing else is tried after the first glance. Breadth first, to the depth given in `deep`; under 5 s each.
A *way* is a set of things to be done, whichever way round, none of which can be left out. With the same rules one could solve proof 4 in fifteen of them, so rules alone do not tell ways apart. It must show that:
1. each of the four starting gifts solves it alone (all six pass, because each has a way for bare hands);
2. there are at least `ways` ways and `min` deeds, every `shown` list works, every `naive` one fails, and sitting still for a day does nothing;
3. no state is a dead end: the goal is reachable, or going home (A5) resets it.

What it found, starting at nine in the morning. *Luck* is how often somebody who does anything at all, three times as many deeds as it takes and at least six, gets there without a thought; from the unluckiest gift to the luckiest. A star: the gift makes it shorter, or possible.

| Proof | Ways | Least deeds | Luck | earth | water | fire | tools |
|---|---|---|---|---|---|---|---|
| 1 fields | 4 | 2 | 17–26% | * | * | | * |
| 2 bet | 4 | 4 | 4–10% | * | * | | |
| 3 honest side | 3 + the cheat | 2 | 1–2% | * | | | |
| 4 ask twice | 15 | 3 | 5–48% | * | * | * | * |
| 5 thread | 4 | 4 | 9–20% | | | * | |
| 6 checked twice | 3 + ice and hook | 3 | 0–17% | * | | * | |

**In every proof** the line is cut in a low grey stone. Settled, you chalk *true* or *not so* beneath it. **Help** comes after 4, 8 and 12 minutes without a new state, as something that happens: the place shows it, somebody does it by accident, a companion remembers.

## B3. The six

### 1. The Two Thirsty Fields: *"Water finds its level."* (Sesi)

**Where, why:** (−288, 96), height 27, fields of the Tern village; the water had to pass under the footpath. **True,** and unkind: the lowest lip gets everything. **10 min.**

| Piece | Where |
|---|---|
| basin A, 3 m, fed by the spring ditch (0.1 m³/s), an empty gate at 0.9 | (−296, 95) |
| basin B, lip 1.2, waters the lower field | (−284, 97) |
| basin C, lip 1.35, its loose lip stone off: 0.95; upper field | (−286, 86) |
| two pipes from A; one board, two half blocks (2, too much for bare hands) beside A | |

**Goal:** each field wet for 20 s. **Naive:** stones into A. It spills, and rises not at all.
**Ways:** (a) Board in the gate: B runs, C never. Stop B's lip with a block, C runs. (b) Board in, C's lip stone off: C runs first. Put it back: B runs. (c) Freeze gate and lip, a new frost every half minute: six of them, going to and fro between two places 14 m apart. (d) The shortest, found by the solver: board in, B runs; then carry C's own lip stone over into B's lip. Two deeds, bare hands.
*Changed:* any stopper fits any gap, and the basins are sunk until their lips lie level with the ground: only so can one step up to them and set a stone, and the water is seen from above. After the board goes in it takes 50 seconds until anything runs. The water must be seen to rise, or people take the board out again.
*Decided:* twenty seconds a field, not sixty: the second minute only made people wait who had understood. And a **wet strip** on the wall of each basin shows how high the water has stood (`mark` in the data). It stands at 1.2 in all three before anybody has touched anything, a hand over the water in A and level with the lip of B: one water, once, and a gate that was whole. It never sinks; the water does.
**Used later:** tale 4, every mill and lock. **Help:** 1. A leaf turns at the open gate and goes no further. 2. Rilla dents her bucket; it pours at the dent. 3. Tavik: "~t We filled two boats from one hose once. The low one sank first."
**For good:** two brown fields turn green; two people work there.

### 2. The Bet: *"It cannot be moved. G.S."* and below, another hand: *"It can. S."* (Guo Sen, Sesi)

**Where, why:** (216, 376), the Long Flats, 44 m north of the Old Heron. Guo wanted a resting stone half way over. **She was right. 15 min.**

| Piece | Where |
|---|---|
| slab (6) with four rings, in a hole 0.6 deep with a ramp | (216, 376), ground −0.2 |
| socket, top at +0.3, with a ramp; winch and thick rope | (226, 366) |
| five casks, wedged under the Old Heron | (212, 414) |

**Goal:** slab in the socket, for two seconds, not afloat. **Naive:** the winch; a pillar beneath it.
**Ways:** (a) At low water tie on four casks. The flood lifts it, you steer it by rope, whip or wind, the ebb sets it down. (b) At low water freeze ramps and sand, then pull. (c) Three casks make it weightless: at flood the hook drags it along the bottom and up the ramp; so do bare hands. (d) Found by the solver: *one* cask and the winch, at flood (6 − 2 = 4, uphill 5.2, the winch has 6).
*Changed:* a rope must hold the slab before it floats, or it drifts onto the shoal (232, 384) within 20 seconds; pull it back from there. The hole is dry only for a minute and a half at low water, but casks can be tied on in water up to the waist; over the socket the water is deep enough for the slab to float for 50 seconds, so the last pull has to be ready. The winch stands at (229, 363), beyond the socket.
**New, S, decided, will be built** (tales need it as well): "Sit until the water turns", here at the winch, on the Old Heron, at the ferry fire (`sit` in the data, `turns(hour)` in `rules.ts` says until when). **Used later:** wrecks, tale 2. **Help:** 1. A cask works loose at flood and nudges the slab. 2. A seal sleeps on a stranded log; an hour later both float. 3. Dao: "~r Never move a stone you can get a river to move."
**Surprise:** under the slab, in Sesi's hand: *"I moved it already. I put it back."*
**For good:** a dry seat above the flood. Ommi moors there, annoyed.

### 3. The Honest Side: *"No fire burns uphill on this hill."* (Rukan)

**Where, why:** (−495, 267), north-east flank of Liar's Hill, 28° steep, below his beacon. **False.** True on this side only, because the wind comes down it. **14 min.**

| Piece | Where |
|---|---|
| five stakes in dry grass, 4 m apart, each holds a numbered ball by a cord | (−487.5, 259.5) up to (−498.8, 270.8) |
| runnel and trough: balls queue as they fall | (−483, 255) |
| two sails, furled; a stack of straw | (−480, 262) |
| the same row again, overgrown, no stone, cords burnt long ago, balls in the ditch below | (−552.2, 324.2) up to (−540.9, 312.9), trough (−556, 328) |

**Goal:** a trough that reads 1 2 3 4 5: burnt from the bottom up. **Naive:** light the bottom (dies); light the top (5 4 3 2 1).
**Ways:** (a) A sail across the wind at the top, or three pillars side by side: in their shelter the slope alone carries the fire up. Where it has to stand depends on the wind: above the row, south of it or west of it. (b) Round the hill, hang the balls up again, light the bottom. (c) Cheat: burn the cords by hand, lowest first. It counts. The notebook writes: *Proved by hand. So was much of the survey.*
*Changed:* the row was 20 m long; a sail shelters 20 m and stands 2 m off, so no sail could ever do it. Now 16 m. The far trough had 1 2 3 4 5 lying *in* it: that is the goal, met before anybody has done anything. Now the soot shows it and the trough is empty. Pillars stand for 26 seconds and the fire needs 20 to 30: light first, or have a second go. And there has to *be* a second go: a burnt meadow is black for a day (A5), so whoever lit the top first had lost the proof for three days. The near row is straw now, laid by hand; a stack of it stands by the trough, and hanging the balls up again lays it fresh. Twenty seconds, and the next try can begin.
**Surprise:** on the bottom of the empty far trough, five round marks in old soot, and scratched beside them 1 2 3 4 5. Beneath: *"I know. The line is for whoever lands and camps on the other side. R."*
**Used later:** tale 5, all dry country. **Help:** 1. Beacon smoke rolls down this flank and up the far one. 2. A fox-hen sits behind a boulder; the grass by her stands still. 3. Hanzei: "~s Never camp above dry grass, they taught us. ~t I remember thinking: which above?"
**For good:** the far row has its own stone. Pao tells people which side to picnic on.

### 4. Ask It Twice: *"Hit it for a year, or ask it twice."* (Guo Sen)

**Where, why:** (286, −289), height 48, by the road, 18 m before the Needle's Eye. A boulder fell where he wanted a bench. **True. 9 min.**

| Piece | Where |
|---|---|
| boulder 3 × 2.4 × 2.4 (9), three drilled holes in a line; bowl beneath, four bundles | (286, −289) |
| basin under a trickle, a pail | (290, −285) |
| three oak wedges in a tin; two half blocks | Harl's fence (300, −293) |
| Guo's winch, and a hearth or a fire to light brushwood at (**New, S**: Harl has none) | (280, −292); (302, −292) |

**Goal:** split, both halves at rest within 4 m. **Naive:** hitting it. It rings, and Harl counts aloud.
**Ways:** (a) Fire till the edge is dull red, then the pail; three times. (b) Dry wedges in, wet them, walk away. (c) Fill the holes and freeze them: one pail, one frost, twenty seconds. Mixtures count. **The catch:** unless chocked first with block, pillar or rope, the lower half rolls into the ditch and must be winched back.
*Changed:* the winch stood in the ditch, but a winch cannot pull something out of the hole it stands in. A pillar holds the half for 26 seconds only, so *at rest* means three seconds; after that nobody asks what held it.
*Decided:* it stays as it is, because it is the first of its kind and everything may lie ready. **The next stone of this sort takes the bowl or the water away,** and nobody builds one that has both: with both, every second sequence of deeds splits it.
**Used later:** blocked roads, ice walls. **Help:** 1. A gatepost has split round its own swollen peg. 2. Harl tips cold tea on a hot hearthstone. Crack. 3. Dao: "~y In the quarry we lit fires and carried water. ~r Nobody swung anything. I was very disappointed."
**For good:** two flat halves face each other over the road: two benches. Harl sits. "~r Thirty years I have been standing next to a bench."

### 5. The First Thread: *"I can carry a bridge over this in one hand."* (Tenpa)

**Where, why:** (4, −204), height 34, west rim of the gorge. The Mirrormere road starts at the bottom on the far side; today you climb down and up. **True. 14 min.**

| Piece | Where |
|---|---|
| drum with the thick rope (5), beside it a reel of thin line (0.1), *not* tied to it; streamer on top | (4, −204) |
| bag, bowl, brushwood | (2, −206) |
| winch | east rim (104, −226), height 37 |

**Goal:** thick rope tight between the rims, 102 m. **Naive:** the hook (38 m); carrying the thick rope; carrying the thin line over and then standing there with a thread that is tied to nothing.
**Ways:** (a) Line on the bag, warm it, let go. It crosses in about 95 s, but lands near the winch only while the wind stands well to the east, a third of the time. Then walk round and wind. (b) Line on your belt, up on the gorge's own rising air (there today), glide. (c) Climb down, wade, climb up. Slow, and right.
*Changed:* the line was tied to the rope from the start. Then carrying it over and winding is three deeds, and four out of five who do anything at all have solved it. Untied, it asks the one question the sentence is about: what is the thread for? The bag's neck has to be shut before it is let go; tying the line round it does that. It flies about two minutes. Let go while the wind turns from the middle of its swing towards the east it lands by the winch, about a third of the time; else on the bank north of it or in the gorge, line and all, and both can be fetched.
**Used later:** every rope bridge. **Help:** 1. The streamer lifts and points across. 2. A crane flies over with a straw, and the straw trails a long root. 3. Wick: "~j You do not throw a kite over a house. ~w You let it want to."
**For good:** a rope and a basket; you ride over in 15 s (**New, M**; until then a plank bridge, S). Brakka sends flour. The mule watches it go.

### 6. Checked Twice: *"My three stones stand in one line. Checked twice."* (Qiu Lan)

**Where, why:** the downs (226, −10), height 13, by the Mirror road, open to the Needle. **Once true. 12 min.**

| Piece | Where |
|---|---|
| way-stones 1 and 3 | (218, 23), (234.7, −43) |
| way-stone 2; its old socket under moss | (229.3, −9.2); (226.35, −10) |
| two bowls, brushwood, a half block | by stone 1 |
| a moss tortoise that leans on warm stone (**New, S**) | herd at (210, −20) |

**Goal:** all three within 0.4 m of the line that runs on to the Needle's Eye. **Naive:** moving 1 or 3 until the three agree. They agree, and point at nothing: to know which one is wrong you need a fourth.
**Ways to know:** the notch of stone 1 (3 stands in the Needle, 2 does not); at night, light 1 and 3 and walk until one hides the other; from the air. **To move it:** ice and hook; three thrown stones; or warm its east side and let the tortoise lean.
*Changed:* with stone 3 at (234, −43) it stood 0.7 m off the line to the Needle's Eye itself, so Qiu Lan had been wrong from the first day and the sentence never true; and the socket lay 0.35 m off. Moved, all by less than a metre. A stone drops into its old socket when it comes within 0.45 m of it. From here the Needle stands at a slant: the hole itself cannot be seen, only the arch against the sky, so aim at the arch.
*Decided:* the proof **asks for a look through the notch before the chalk.** Standing right is not enough: somebody has to have looked through the notch of stone 1 while all three stood in line with the arch. To have looked before does not count, then it was not so. Otherwise whoever warms a stone because the evening is cold has proved something in their sleep: with the ember one in five did, now one in six does it by looking at everything all the time, and with bare hands nobody.
**Used later:** tales 1 and 7, errors in the first survey. **Help:** 1. The tortoise scratches, and stone 2 gives a finger's width. 2. A traveller sights along the stones, shrugs, walks on. 3. Ruyen: "~t She checked everything twice. ~w It never occurred to her to check it a hundred years later."
**For good:** a true line, if the tortoise gets the half block to lean on. If not, stone 2 is out again next morning, once.

# C. Eight tales

Each tale is one number in `c.f` (`t_bo` …) plus the state of the world. A step asks "is it so?", never "did you do the last one?", so any order works, with every page choice, before or after the ending. About 14 minutes and 700 spoken words each; here only the key lines. No marks over heads. People move by `Actors.place` and kits, as today.

### 1. The Twenty-First Stone (Bo, Pell, Yun)
**Wrong:** Bo has found no ink stones, he says, but has a map to one.
**Steps:** (1) "35 Bos back, 37 Bos left, then UP." A Bo is 1.2 m. (2) His north is Pell's kettle, due west of him. Turned that way, it leads to the Quarrelling Sisters (−84, 366). Read north up, it leads to a tree and an offended fox-hen. (3) Climb. The ink stone is there, and beside it a painted pebble: *21*.
**Turn:** he found it long ago and left it for you. The pebble is so you never finish.
**Choice:** keep it (21 of 20), or hide it again; then Bo draws a new map every few days.
**Out of order:** stone already taken? He knows. **After:** the crane has a rope rail.
```
'~p North is where the tea is. ~t Everybody knows that.'
'~j I found it AGES ago. ~w I left it. You are the map.'
'@yun ~s I did not order a railing. ~w Thank whoever did.'
```
*Bearings, climbing.*

### 2. It Has Not Been Stolen Once (Zhan, Pao)
**Wrong:** 440 m apart, not met since the war. A sergeant does not visit; a garrison does not leave its dock. Starts once Pao has stood down.
**Steps:** (1) Carry the stiff messages. (2) Take Zhan's watch for a night. (3) At high water before dawn (5.4) the outer pontoon (−64, 336) floats off: its ring was screwed to the third plank. (4) Fetch it with hook, ice or wind. Or rest: the next flood brings it home, with a seal.
**Choice:** tell him, or not. **Goes wrong:** leave the watch, and Bo has it, with a saucepan.
**After:** every second evening Zhan plays tiles at the beacon. The third plank is nailed down.
```
'@pao ~s I do not visit. ~t I could inspect.'
'~O Stolen? The whole dock? ~P Then it was worth guarding.'
'~c Fourteen planks. Fourteen yesterday. ~t There is weed on TOP of this one.'
```
*Night, tide, hook, ice or wind.*

### 3. Fifteen Minutes (Noro, Ommi)
**Wrong:** Noro's times and the Low Water Bell (20, 404) differ by a quarter of an hour. He thinks it is his mind.
**Steps:** (1) At low water (11.4, 23.4) watch his float post below Ommi's Finger: its arm tips at the turn, and fifteen seconds of your time later comes the bell. He is right; the bell is late (**New, S**). (2) Climb the steeple. (3) A heron-seal pup sleeps on the bell weight.
**Choice:** coax it down now, or leave it nine game days until it swims, while Ommi lights the Finger at the true minute.
**Goes wrong:** run, and its mother holds the stair until the next ebb. Ring the bell yourself, and Ommi rows out to discuss it.
**After:** the bell is right; or nine nights of lamplight, then a pup that follows the ferry.
```
'~y Fifteen minutes. Three ebbs running. ~D Forty years, and I think it is me.'
'@ommi ~s It is not a toy. It is barely a bell.'
'~c I have put down fifteen minutes that did not happen. ~p In red. It was somebody.'
```
*Tide, climbing, animals.*

### 4. Something Knocking (Jin, Sool)
**Wrong:** at every high water, eleven knocks below decks. There are eleven of the old crew.
**Steps:** (1) Hear it (5.4 or 17.4). (2) The bilge under the boilers fills and empties with the tide, though the sea is 70 m away. By Sesi's rule there must be a pipe. (3) Its mouth is in the creek bank near (−360, 388), bare only at low water. Shut it *then*: board, block, ice, or canvas and pitch. (4) At the next flood go down dry. A sealed cask, and in it the last crew list.
**Turn:** no ghost. Paperwork.
**Choice:** burn it in the soup fire, or send it to Ruyen, who writes *arrived* beside each name.
**Goes wrong:** shut it at high water and you lock the sea in; it knocks all day and Sool sells tickets. **After:** silence. Jin sleeps with the door open.
```
'~r Eleven knocks. ~y There are eleven of us. ~F I can count. That is the trouble.'
'~c I read out the names while it burned. It seemed rude not to.'
'~W "Arrived." ~w On paper I have only ever been late.'
```
*Tide, stone or ice, fire. One new room, floor at −0.7 (**M**).*

### 5. An Accident, Carefully Planned (Rilla, Liang, Hesh)
**Wrong:** the old grass behind the Tern hill (−430, 70) must be burned before it burns by itself. Nine claim pegs stand in it.
**Steps:** (1) Both ask in private: Rilla hopes the wind is clumsy, Liang that it is not. (2) A fox-hen has chicks in the middle: lead them out, or leave them an island. (3) Wet a line, choose the edge, wait for the wind, light it.
**Choice:** pegs stand; pegs burn; or move each to the corner the old names give, which Hesh reads to you.
**Goes wrong:** only pegs are at stake; path and field always stop it. **After:** black, then green, with pegs, bean poles, or nine small stones with names.
```
'~q If the wind were to be careless... ~r I would be so upset.'
'@liang ~t "Cause of fire." I have put "weather". ~s It was not weather, was it.'
'@hesh ~w You put a peg where Osa stands. ~c Good. She was tired of pointing.'
```
*Ember, water, wind, animals.*

### 6. Regret Stops (Brakka, Tam, Fen)
**Wrong:** the mule has stood in the Tollgate road (−56, −206) since morning. Everybody has pulled.
**Steps:** (1) Pull, if you like: she is 6, you are 2. (2) Knock along the road with stones: it rings, rings, then sounds like a drum (**New, S**). (3) Lead her back. Try the place with a block: the road falls in. A stream has eaten it.
**Turn:** on the pass last winter the mule stopped like this, and Brakka pulled.
**Choices:** fill it with three blocks, carts by evening; or open the old drain, a day longer, and Fen's school has water. And what is the mule called now? Every later line uses it.
**Goes wrong:** strike her and you sit down hard. Run over the drum and you fall in, two metres. **After:** people walk where she walks.
```
'~r She is called Regret. ~y She was called Biscuit. ~D Until last winter.'
'~D She stopped for Oren, up there. I pulled her on. ~D It was never HER regret, was it.'
'@tam ~p I am not late. The road was.'
```
*Stone, animals, hook.*

### 7. The Wrong Light (Sanna, Dru)
**Wrong:** the frogs are silent, and Dru is beside himself, quietly.
**Steps:** (1) Watch after dark. (2) Moth deer follow lights, as today. Sanna lights a lamp for her boy, and they followed it over the stepping stones. A fawn will not come back. (3) Lead them home with your own lamp, slowly.
**Choice:** ask her to put it out; or carry it up Old Grandmother (446, −52), above the deer, to the one branch from which the gap towards her sister's lane is open.
**Goes wrong:** run, and they scatter till tomorrow. **After:** a small light seen from half the delta; or a dark shore, Sanna beside Dru.
```
'~y I know he cannot see it. ~D I light it so that I am somebody who lit it.'
'@dru ~s There is a deer on the lake. ~r I asked it to leave. It was very polite and it is still there.'
'~W My sister writes there is a low star over the hills now. ~w He says good night to it.'
```
*Night, animals, climbing, sight line.*

### 8. The Note That Was Spoons (Somi, Dobb)
**Wrong:** the Windharp's tune has a hole in it, always the same note.
**Steps:** (1) Listen at the foot, on the Doorstep, under the Late Student: the gap is loudest north-west (**New, S**: five notes on the wind). (2) The slot has a ledge on the outside only. Climb to the pine, glide round, land. (3) A sack is jammed in it: forty spoons.
**Turn:** Dobb, who "sold spoons", told her he gave them to the wind.
**Choice:** clear the slot, or hang the spoons in it. And: tell her whose they are, or let Dobb do it. He does, two days later.
**Goes wrong:** miss the ledge, and rising air gives another try. The wind gift blows the sack out, and it rains spoons. **After:** five notes, or five and a jingle, for good.
```
'~F I said I let them go. ~d I put them where I would not have to hear them.'
'~t It is not correct. ~J I love it.'
```
*Climbing, gliding, wind.*

# Order of work

Rules and tests M; fire grid, `MEADOWS`, burnt-ground mask M; loose things (carry, push, float, sleep) L; level and pipes S; hanging rope M; kit L; solver M; help scenes M; six proofs set down and played L; eight tales L.

Build proof 3 first: it needs only fire, wind and slope, and shows whether an answering world is fun.

# Open points: try these before the other hundred

1. **Is the wind readable?** Proofs 3 and 5 depend on it. If players cannot name its direction in ten seconds, fix that first.
2. **Waiting.** Proof 2 can cost four minutes of tide. Patience, or a loading screen?
3. **Help.** If the third scene is often needed, the proof is wrong, not the player.
4. **Cheating** (3c): do players laugh or feel robbed?
5. **40 moving colliders:** measure first.
   For proof 5 three of the four gifts are of no use, for proofs 1 and 2 fire is not, for proof 3 only stone is more than a pair of hands. Fine for six; over a hundred it would show.
6. **Fire is fun.** Are five meadows and 64 cells enough?
7. **Solver against play.** Every proof must also be played by keys (`tools/prove.mjs`, M).
8. **Unplanned answers.** If players find none, the rules are too tight.
9. **Finding tales.** Without marks, are half of them missed?
10. **Ground.** Proofs 4 and 5 (east rim) need clearings in woodland; proof 1 is 5 m from things that appear when the Tern page is published. Run `tools/reach.mjs`.
