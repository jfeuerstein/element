# The proof kit: what a proof is made of, and how one can tell

The proofs were built a hundred years ago by surveyors, from stone, oak, rope and clay. Nothing glows, floats in the air or lights up. Whoever has understood one proof can read the next, because one look always means one thing. **This holds for the whole world: a new thing takes the look of what it does, and nothing that only decorates may borrow it.**

| What it does | How one can tell |
| --- | --- |
| **stays** | grey stone with a broad foot that sits in the ground without a gap. Never painted |
| **may be moved** | pale stone or a loose board with a **red belt** right round it. Blocks stand on four feet, so there is a gap for a bar, and have hand-holds |
| **turns** | oak, with arms, pegs or paddles that stand out past its round |
| **floats** | round and limewashed white, tarred at both ends, in a harness of rope with eyes |
| **holds water** | green glaze wherever the water touches, on fired clay (a pail is oak, green inside). A basin has a tongue to run over, two pale posts for its gate, and a staff in the corner: a mark every 10 cm, every fifth one red |
| **burns** | brown and shaggy, all ends loose, tied with rope. Never painted. Sails are steeped in bark and the same brown: they burn too |
| **has had fire in it** | black with soot, on three stones |
| **holds a rope** | grey stone with an iron ring that stands open against the sky |
| **was meant to stay shut** | black with pitch, corded crosswise, wax on the knot |

**Numbers** are strokes or rings, one to five, never figures. The one exception is the painted pebble, which a person painted, not a surveyor. **The line** of a proof is cut in the low grey stone (`lineStone`) and nowhere else.

**The red belt is the one mark that must survive.** It is dark enough to stay a dark band at dusk, when red light takes all colour from the stage and pale and grey stone look alike. Then only outlines and the belt are left, so give everything new an outline of its own first and a colour second.

**Ours alone.** Not used, because well-known games own them: glowing signs and lit switches, floating orbs, round pressure plates with a ring, crates with a cross that call for pushing, balls with one coloured band. A plate here is a wooden floor with a counterweight that swings up beside it.

## The parts

Set down with `k.part(name, …)`; what moves is its own part with its origin at the hinge, the axle or the middle of its weight. Metres; x right, y up, z to the front. Size is what is drawn, feet in the ground and ropes included; the sizes that count for the solver are in the text. KB: packed alone, for comparison; together they add 91 KB to `parts.data.ts`.

**Weights, plates, water**

| part | what it is | drawn size | origin, and where it goes | triangles | KB |
| --- | --- | --- | --- | --- | --- |
| `weight` | block, mass 4, cut number I | 1.04 × 1.01 × 1.02 | middle (.50 up) | 192 | 0.9 |
| `weightHalf` | half block, mass 2 | 1.02 × .51 × 1.02 | middle (.25 up) | 196 | 0.9 |
| `ball1` … `ball5` | stone ball, .30 across, mass .2, one to five rings | .30 | middle | 396 to 804 | 5.3 (all) |
| `plate` | sinks 8 cm | 1.59 × .15 × 1.62 | middle of its top; lies at .20 in the bed | 295 | 1.2 |
| `plateBed` | stays; carries plate and arm | 2.65 × .68 × 2.30 | ground, middle | 438 | 1.1 |
| `plateArm` | counterweight, shows from afar that the plate is down | 1.90 × .35 × .40 | the pin: 1.32, .42, 0 in the bed; turn up about 50 degrees when loaded | 220 | 0.9 |
| `basin2` | 2 m of water, rim 1.50, gate sill .90 in front, lip .95 on the right | 2.99 × 2.05 × 2.59 | floor, middle | 1616 | 7.6 |
| `basin3` | the same with 3 m of water | 3.99 × 2.05 × 3.59 | floor, middle | 1983 | 8.8 |
| `lipStone` | raises the lip by .40 (1.35); stretch it in y for another height | .59 × .40 × .21 | middle of its foot: W/2 + .12, .95, 0, turned a quarter | 96 | 0.5 |
| `pipe` | 2 m, set end to end along z | .74 × .65 × 2.00 | axis at z 0 | 502 | 1.6 |
| `pipeEnd` | a mouth in a block | 1.02 × .92 × .66 | axis; the pipe ends at its back, z 0 | 233 | 1.1 |
| `runnel2` | 2 m | .75 × .48 × 1.99 | floor of the gutter, upstream end, runs along z | 288 | 1.3 |
| `runnel4` | 4 m | .74 × .48 × 3.99 | the same | 472 | 1.8 |
| `trough` | five balls side by side, numbers cut below | 2.16 × .68 × .74 | ground; balls at x -.68 to .68, step .34, y .39 | 146 | 0.8 |
| `stake` | a ball hangs from its arm | .39 × 1.37 × .11 | ground; cord from .30, 1.02, 0 | 155 | 0.9 |
| `gateS` | 1.0 by .6, for a basin's slot | 1.01 × .73 × .11 | middle; in the slot at y 1.20, z W/2 + .12 | 423 | 1.9 |
| `gateL` | 2.0 by 2.4, for a lane or ditch | 2.00 × 2.59 × .17 | middle | 604 | 2.8 |

**What turns, ropes, sails, fire**

| part | what it is | drawn size | origin, and where it goes | triangles | KB |
| --- | --- | --- | --- | --- | --- |
| `winch` | stays | 1.32 × .58 × 1.36 | ground | 214 | 1.2 |
| `winchHead` | turns about y; rope leaves at .55 | 2.70 × .80 × 2.70 | same place as the winch | 868 | 2.8 |
| `wheel` | 3 m across, turns about z; rope drum at z .85 | 2.86 × 2.86 × 2.25 | axle | 1479 | 4.9 |
| `wheelStand` | stays | 2.48 × 2.01 × 2.44 | ground; axle 1.70 up | 503 | 2.4 |
| `drum` | thin line left, thick rope right; turns about x | 1.72 × 1.41 × 1.35 | axle | 1344 | 3.9 |
| `drumStand` | stays; streamer pole on the left, top -.80, 2.60, 0 | 1.72 × 2.67 × 1.45 | ground; axle .78 up | 430 | 2.2 |
| `ropeEnd` | eye and pin | 1.19 × .16 × .39 | middle of the eye | 335 | 1.1 |
| `anchorRing` | a rope is made fast here | 1.07 × 1.11 × .85 | ground; rope through .62 up, along z | 268 | 1.0 |
| `sailSet` | 6 by 4, wind from the front | 7.38 × 4.55 × 3.62 | ground, middle pole | 1004 | 2.1 |
| `sailFurled` | 4.4 long | 4.42 × .37 × .38 | middle | 514 | 1.8 |
| `cask` | floats, .80 across, four eyes | .98 × .92 × .84 | middle, lies along x | 882 | 2.3 |
| `fireBowl` | 1.2 across | 1.18 × .84 × 1.20 | ground; brushwood lies at .52 to .62 | 468 | 1.9 |
| `brushwood` | 1.1 long | 1.19 × .50 × .85 | middle | 751 | 3.3 |
| `bagFull` | 4 across, 5 high; tints: cloth, patches | 3.86 × 6.02 × 3.86 | the mouth, where the line is tied | 1554 | 4.6 |
| `bagFolded` | tints as above | 1.24 × .50 × 1.02 | ground | 422 | 2.0 |
| `rideBasket` | one person rides in it | 1.24 × 2.64 × 1.24 | middle of its rope wheel; floor 2.45 below | 944 | 3.2 |

**Stones**

| part | what it is | drawn size | origin, and where it goes | triangles | KB |
| --- | --- | --- | --- | --- | --- |
| `wayStone` | mass 4; sight through the split along z | .60 × 2.60 × .60 | middle (1.30 up) | 159 | 1.0 |
| `waySocket` | the way-stone's foot stands at 0 | 1.46 × .41 × 1.53 | ground | 389 | 2.2 |
| `lineStone` | upper field 1.24 by .27, middle 0, .452, -.005; lower .84 by .13, middle 0, .297, .219; both face 0, .823, .568 | 1.88 × .78 × .96 | ground | 262 | 1.6 |
| `boulder` | 3 by 2.4 by 2.4, mass 9; holes at x -.80, 0, .80, z 0, on top | 3.14 × 2.71 × 2.45 | ground | 160 | 1.4 |
| `boulderA` | front half, seat .50 high | 3.08 × 2.71 × 1.74 | middle: 1.15 up, z +.62 in the whole | 120 | 1.2 |
| `boulderB` | back half | 3.11 × 2.71 × 1.72 | middle: 1.15 up, z -.62 | 124 | 1.2 |
| `oakWedge` | .30 long | .10 × .31 × .09 | middle, thin end down | 73 | 0.6 |
| `tin` | holds three wedges | .18 × .20 × .18 | ground | 312 | 0.7 |
| `pail` | full: water at .25 | .34 × .56 × .34 | ground | 378 | 1.6 |
| `slab` | mass 6, four rings; field below 1.6 by .5 at y -.31 | 2.40 × .81 × 1.73 | middle | 546 | 1.4 |
| `slabSeat` | level at .30, slope in front | 3.28 × .73 × 3.85 | ground; slab at .60 | 447 | 1.9 |

**For the tales**

| part | what it is | drawn size | origin, and where it goes | triangles | KB |
| --- | --- | --- | --- | --- | --- |
| `pebble` | FOUR times its size: set down at .25 | .46 × .18 × .34 | middle | 156 | 0.6 |
| `claimPeg` | tint: whose claim it is | .35 × 1.00 × .11 | ground | 162 | 0.9 |
| `spoons` | a dozen, for the mouth of `sack` | .29 × .39 × .35 | at y .50 in the sack | 430 | 2.1 |
| `spoon` | TWICE its size: set down at .5 | .10 × .61 × .10 | end of the handle | 156 | 0.6 |
| `caskSealed` | .5 across, .64 long, shut | .69 × .53 × .54 | middle | 530 | 2.0 |
| `sinkhole` | hole 3.4 across, 2 deep, rim 6 across; the ground below must be cut away | 6.05 × 2.36 × 6.28 | road level, middle | 1552 | 7.8 |

54 parts, 28767 triangles. A barrel, crate, log, bucket or sack is there already (`parts.data.ts`) and was not made again.

## Before you use them

- None of these parts has a body to walk into. Whoever sets one down gives it its blocks.
- `sailSet` and `bagFull` are stiff. The cloth material moves by its place in the world, so a sail made of it would tear away from its poles.
- `sinkhole` was only ever looked at lifted off the ground, because the bare stage cannot be cut open. How its rim meets real ground is still to be seen.
- To add a part without moving the others: `blender -b --factory-startup --python tools/blender/props/thaw.py`, then `build.sh <name>`. A full `build.sh` on another processor changes some old parts in the last digit.
- In the table `FAR` (`parts.ts`) a small thing needs some shape for afar, never `none`: a square of ground with nothing to show from afar is left out near by as well (`kit.ts`), and the thing would be gone when it stands alone.
