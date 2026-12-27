# The building kit of the Stair Country

For whoever builds a basin. Modelled in `tools/blender/props/stair`, packed into `src/regions/stair/parts.data.ts` (never by hand), put together in `src/regions/stair/parts.ts`. The specification is `stair-country.md`, sections 2, 4 and 8.

**The idea in one line: this is where the delta learned to build, and its builders were boatbuilders.** White lime, dark tiles, paper behind lattice, open galleries: a player who comes up the gorge knows every one of these from home, only here they are older, taller and richer. The boatbuilder shows in the lines. Ridge and eave are low in the middle and rise to both ends, like the side of a boat. One band of glaze runs along every eave, as a boat has one painted strake under its rail. A ridge ends in a cup that fills with rain and tips. The rafter under a corner bends up like a stem. Old sails hang over the quay as awnings.

Three rules for a new part:

1. **Roofs lead.** Eaves look at the water. Every floor has an eave of tiles, so a tall house is a stack of roofs. A tall shop or home steps back at its last floor.
2. **Walls are quiet, life is outside.** Lime between few slender posts, never a frame that makes panels. Windows are wide and low, paper behind lattice: fish scale on shops, rope on stores, wave on homes. A round window is an event: one on each corner house, two on each Aunt.
3. **One glaze for each basin**, on ridge, eaves, doors and shutters. Strong colour comes from cloth, plants, goods and people.

## Loading

```ts
import { loadStair, leaveStair, houseGeo, houseCols, freeSide, wallMat, calm, STAMPS, LIME, LIMES, GLAZES } from '../regions/stair/parts';
await loadStair();     // before this call nothing of the kit is in the game
k.part('lockwall', x, y, z, ry, 1, [0xb9b4a2]);
leaveStair();          // after it nothing is left
```

Names must not clash with the shared pack: `addPack` throws if they do. Build one part again with `build.sh <beginning of its name>`; look at it with `look.mjs`, at the street with `street.mjs` (both explain themselves in their first lines). `family.mjs` sets houses into the delta's own street, `shapes.mjs` draws them black beside the delta's: do both before a new house is kept.

**Tints.** Houses, granary, Warm Wall, barge, `pent`, `housebridge`: `[LIME, ...GLAZES.fourth]`, that is T0 lime `d8cfb9`, T1 the glaze of ridge and eaves (honey `b0862c`), T2 doors and shutters (crust `88603a`); `housebridge` takes a fourth, its cloth. A new basin is one new line in `GLAZES`, and `houseGeo(id, form, GLAZES.fifth)`. Walls, stairs, parapets and culverts: T0 is the stone, `b9b4a2` dry, `97948a` below the marks, `6a6f6c` always wet. **Always give the stone its tint**; without one it comes out brown.

**Calm walls.** The game draws cracks, specks and stains on every pale wall. On a large lime wall that reads as dirt. `wallMat()` is the same surface with a few broad washes and nothing small: use it for the stamps, and wrap what `k.mesh()` gives in `calm(…)` for the parts set down with `k.part`. The delta does not change by it.

## Walls and water

y = 0 is the foot unless it says otherwise; the side that is looked at is +z.

| Part | Box | Origin and use |
|---|---|---|
| `lockwall`, `lockwallB` | 8 × 4 × 2.5 | Middle of the foot; face at z = 1.25. Every piece meets every other, left, right and above: beds lie at 0, .92, 1.54, 2.50, 3.16, 4.0 and every second one reaches .44 over the end. `lockwall` has the cats' steps; put it one piece further right in each row and they climb on |
| `lockrung` | the same | with rungs, .6 to each side of the middle |
| `lockend` | 2.7 × 4 × .1 | closes a free end: set it on the end of the wall and turn it outward. Every gate needs two for each 4 m of height |
| `culvert`, `culvertlid` | the same as a wall | the hole is 2.2 × 1.5, its middle at y 1.7. The lid goes to (0, 1.7, 1.50) and opens by turning about x, to −1.5 |
| `parapet` | 4 × .9 × .5 | on the wall top, its middle .3 m behind the face |
| `wetstair` | 2.4 × 4 × 6 | twelve steps, up towards −z, one wall high. Foot at z = 3, top at z = −3 |
| `gatelow` | 9.5 × 12 × .7 | hinge at x = 0. Its foot stands on a sill 2.4 m under the lower water at *hand*: then the lower marks fit, and the marks above fit a basin 8 m higher |
| `gatehigh` | 9.5 × 7.3 × .6 | hinge at x = 0. Its walkway at 6.4 is level with a quay when its foot is 4.6 m under the water at *hand* |
| `sluice` | 1.6 × 2.4 × .8 | on the wall top beside the gate |
| `gauge` | .5 × 7 × .5 | y = 0 is the water at *hand*. Fish −4, hand 0, bird 1.6 |

Two leaves meet at an angle a: the opening between the hinges is 19 × cos a. At a = .12, as in the street picture, the hinges stand 18.86 m apart.

## Quays

| Part | Box | Origin and use |
|---|---|---|
| `quayrim` | 4 × .35 × 1 | y = 0 is the paving, z = 0 the face of the wall below; it hangs .14 over the water |
| `flags` | 4 × 4 | y = 0 is its top; turn every second one by half a turn |
| `setts` | 4 × 4 | the same in stones of half the size, uneven: quays, squares, wall tops, wherever people walk every day |
| `auntsrim` | 8 × 5.3 × 1.7 | y = 0 is the paving; fenders go down to −4.2. For loading quays |
| `pontoon` | 3 × 1.2 × 8 | y = 0 is the water, deck at .45 |
| `barge` | 4 × 3.6 × 18.5 | y = 0 is the water, bow towards +z |
| `tub` | 2 × .9 × 1.4 | y = 0 is the water |

An ordinary quay: `lockwall` with its foot at quay − 4, `quayrim` on its edge, `flags` behind, houses with their middle 9 m from the edge (4.5 m of street, 4.5 m of house). Terraces stand 5.2 m apart, one wall and a bit.

## Houses

Twenty-two stamps: `A1`–`A5` shops, `B1`–`B5` stores with a hoist, `C1`–`C5` homes, `K3` the corner, and six shut houses for the rim of the Twelfth: `E1`–`E3`, `F1`, `F2`, `G2` (`isShut(id)`: painted shutters, a bar across the door, no wares, no lamp, no smoke; their paint is `PAINT` in `parts.ts`). The number is the floors. Origin: the middle of 6 × 9 m at street height, looking along +z. Set them 6 m apart (the sides are plain, neighbours hide them) or leave a lane of 2.4 to 3 m.

| | |
|---|---|
| Floors | 3.2 m below, 2.6 m each above; the upper floors stand .45 out over a row of posts |
| Eaves | wall top at 3.2 + 2.6 × (floors − 1), the ridge 3.2 higher, its cup .9 more |
| Roof | `A` and `K` slope to all four sides with a small gable high up; `B` and `C` slope to the water and to the lane. `B` stands between two end walls that rise over the roof |
| Last floor | from three floors on, `A` and `C` step back .42 at the sides and .45 at the front |
| `K3` | is 6.45 wide; its second front looks along +x, the lantern room is on the corner (+x, +z) |
| Front, side, back | all closed; nobody looks into a house from behind or above |

`houseGeo(id, form, glaze)` gives `{ solid, win }`, for `InstancedMesh` with `wallMat()` and `MATS.win`: **two draw calls for each stamp and form**, because panes have their own material and light up at night. Forms: `near` to 32 m, `middle` to 160 m, `far` beyond. Each copy takes one of the five `LIMES` as its instance colour; choose it by a fixed number from the place, and never the same twice in a row.

**A side that can be seen needs its eaves.** At the end of a row, at a lane, and beside a house that is lower by two floors or more, set down `freeSide(id, side, form, beside)` with `k.part`: one `pent` for each floor. `side` is 1 for the right, -1 for the left; `beside` is the number of floors of the neighbour, -1 if nobody stands there. Without them the side of a tall house is a white slab. The far form has its eaves already. The test street (`stage.ts`, last lines of `street`) does it for a whole list of houses.

`houseCols(k, id, x, y, z, ry, free)` sets what one runs into and stands on: walls that can be climbed, a roof that carries over its whole width, the eaves between the floors, those of a free side (`free`: what `freeSide` gave), the lantern room. The feet stay within 20 cm of the tiles (tested on all sixteen). Loose pieces are placed by `rows`; to make a new house, write a new line there, not a new model.

**From house to house**, all set down with `k.part`:

| Part | Box | Use |
|---|---|---|
| `housebridge` | 3.4 × 3.6 × 2.6 | a covered way over a lane, at the floor of an upper storey (3.2, 5.8, 8.4 …). It runs along x and reaches into both walls |
| `washpole` | 3.4 × 1.2 × .2 | a pole with washing, along x: across a lane, or out over the quay from a gallery. T0, T1, T2 are its cloths; they move in the wind |
| `sunsail` | 3.7 × 2.7 × 2.9 | an old sail over the quay: y = 0 is the paving, z = 0 the row of posts (4.85 from the middle of the house). T0 is its colour |
| `pent`, `pentM` | 8.7 × 1.1 × .8 | see above |

None of these four stops or carries anybody: the place gives a bridge its floor and rails with `k.col`. Rows of lanterns are `k.lanternString`. Every house brings its own lanterns under the posts and on the galleries.

## The Fourth

| Part | Box | Use |
|---|---|---|
| `granary` | 10.9 × 29 × 10.9 | an Aunt: three bellied bins, an eave round each waist, the hat of somebody who works in the rain. T1 is her ribbon; turn her so that the apron looks at the water |
| `warmA`, `warmB` | 4 × 5.2 × 2.9 | one bay of the Warm Wall: a clay oven as tall as a room, bread stuck to its inside; the second has its lid on. 4 m apart, back against something: the back is plain |
| `warmend` | 1.3 × 5.6 × 2.5 | a pier at each end of the wall |
| `mill` | 6 × 6 × 1.6 | turns about z, origin on the axle |
| `terrstair` | one lift of 5.2 m | the stair from terrace to terrace, one 5.2 m lift with its landing. The place gives it its steps with `k.col` |
| `weirbay` | one bay, 8 m of wall | one bay of the weir in a lock wall, between two piers: the falls run through it |

Moving parts turn about their origin: gate leaves about y, `culvertlid` about x, `mill` about z.

## Triangles and bytes

The limits are those of section 4 in `stair-country.md`; it was brought up to date with this kit, and every part keeps to it.

| Part | Limit | Is | | Part | Limit | Is |
|---|---|---|---|---|---|---|
| gate leaf, low | 2,650 | 2,625 | | roofs, two | 2,400 | 2,307 |
| gate leaf, high | 1,800 | 1,775 | | eaves, six | 3,000 | 2,985 |
| sluice frame | 1,400 | 827 | | gable with a fish | 240 | 200 |
| lock wall | 900 | 859 and 757 | | end wall | 600 | 562 |
| lock wall with rungs | 1,050 | 1,006 | | ridge end | 300 | 96 |
| parapet | 300 | 294 | | chimney | 350 | 195 |
| wet stair | 1,000 | 964 | | hoist beam | 320 | 266 |
| gauge post | 800 | 625 | | hanging gallery | 700 | 665 |
| culvert, with its lid | 1,800 | 1,742 | | corner bay | 1,100 | 1,068 |
| quay fronts, three | 4,500 | 3,567 | | house bridge | 900 | 846 |
| upper fronts, four | 2,700 | 1,729 | | old sail, washing pole | 410 | 382 |
| granary | 4,600 | 4,589 | | Warm Wall, three | 2,800 | 2,652 |
| mill wheel | 1,900 | 1,752 | | grain barge | 3,000 | 1,297 |
| pontoon | 950 | 934 | | tub boat | 600 | 522 |

| House | near | middle | far | | House | near | middle | far |
|---|---|---|---|---|---|---|---|---|
| A1 | 3,467 | 338 | 34 | | B4 | 7,243 | 729 | 75 |
| A2 | 5,041 | 487 | 51 | | B5 | 8,177 | 818 | 88 |
| A3 | 6,288 | 590 | 72 | | C1 | 3,264 | 387 | 32 |
| A4 | 7,667 | 719 | 87 | | C2 | 4,258 | 474 | 47 |
| A5 | 8,970 | 822 | 100 | | C3 | 5,890 | 619 | 70 |
| B1 | 3,996 | 416 | 32 | | C4 | 7,269 | 748 | 85 |
| B2 | 4,930 | 505 | 47 | | C5 | 8,957 | 893 | 100 |
| B3 | 5,864 | 594 | 60 | | K3 | 9,805 | 928 | 77 |

Limits: near 9,000, middle 900, far 100; the corner house has two fronts and gets a tenth more. **A house of three floors costs about 6,000 near, one of five 9,000: keep the tall ones for the ends of a view.**

**Stones in rows.** Walls, paving, rims, parapets and side eaves are not poured into the meshes of a place: `tile` (`places/tiles.ts`) writes down where each stands, and `Tiling` draws every copy from one. Breadwater has 2,560 of them in 14 lists. Poured, the place weighed 229 MB on the graphics card; now 81, city and houses included, and it is built in a third of the time.

**Fires.** An open oven has a hearth one can look into: vault, stone floor, loaves behind and beside the embers. The flames are not in the model: `fires` (`places/fires.ts`) draws every fire of a place in one call; the foot of a flame lies at x 0, y 0.99, z 0.66 of `warmA`, times the scale of the part. They carry the mark of an effect (.018), so they keep their strong colour by day and by night and no pen runs round them.

**Where calls can still be saved** (at night the street needs up to 390; the limit of the game is 400). (1) Lantern strings: the lanterns are parts, so each square of each kit has them in its near mesh, its glowing mesh and its shadow; all lanterns of a place in one list like `Tiling`, with the cord as thin boxes in the same geometry, would be two calls, glass and wood. (2) Lit panes: `Town` draws walls and panes of each stamp apart, up to 48 calls more than walls alone; a mark in the vertex colours (alpha 0 = a pane) and one material for both would halve that. (2) saves more than (1).

**The pack:** 104 parts, 46,195 triangles, 173,604 bytes, 3.8 for each triangle.

## Where it differs from the specification

- Roof tiles `6c665b` instead of `4f4d50`: under this sky the darker one turned navy. Lime `d8cfb9` instead of `e2dccb`: with calm walls the paler one burnt out at noon.
- Roofs rise 3.2 m, not 2.0: they have to lead.
- Far houses may have 100 triangles instead of 70, for the eaves and the windows on their sides.
- The barge is 18.5 m long with its rudder, the gauge 7 m high.
- The culvert is a whole piece of wall, because a loose mouth stood open at the back.

## Compared with others

- *The delta, on purpose:* the same lime, dark tile, dark timber, paper windows and lanterns. What is different: no timber frame on the wall, so no panels; an eave at every floor; galleries; the line of a hull instead of the curl at the corner; the cup instead of the scroll at the end of a ridge; one glaze for a basin.
- *The great harbour city of a well-known open-world game of the same family:* red and gold timber, brackets in many tiers, broad stairs up to palaces, lanterns that float. Here there is no red timber, no palace and nothing in tiers but the roofs of plain houses; the ways are water and locks.
- *The ringed capital of a well-known animated show:* plain walls in rings and districts, green and gold official roofs. Here walls are quays, wet and low enough to climb, and each district is a water level.
- *The bath house town of a well-known animated film:* red front, stacked bath house over a bridge, rows of eating stalls with written signs. Here nobody writes; a cloth says with a shape what is sold.
- *Real teachers:* white walls and dark tiles, and end walls that rise over the roof, from the water towns south of the Yangtze; rows of posts along the street from the trading ports of the south; lattice, sliding fronts and the fish under the gable from old Japanese streets; lifted tile lines and smoke holes from Korea; houses over the water from Vietnam. No building is copied, no letter and no religious sign is used.
- *Ours:* the sheer of ridge and eave, the painted strake, the cup that tips, the wooden fist, shutters that become shelves, old sails as awnings, the clay oven as tall as a room, the Aunts in their straw hats.

This comparison was made from memory, not with pictures side by side.

## Known weak points

- `lockend` hides the core of a free end; the paving on top still reaches .4 m over it. Put a parapet or a sluice there.
- Houses of one height beside each other share a line of eaves. Mix the floors, and never set the same stamp twice within three.
- The far form has no galleries and no cloth: from far off the colour of a street has to come from its lanterns and its banners in the middle form.
- The back of a far house is blank. It is meant for beyond 160 m; set nearer than that, a tall one reads as a block of flats. Use the middle form there.
