# The building kit of the Stair Country

For whoever builds a basin. Modelled in `tools/blender/props/stair`, packed into `src/regions/stair/parts.data.ts` (never by hand), put together in `src/regions/stair/parts.ts`. The specification is `stair-country.md`, sections 2, 4 and 8.

**The idea in one line: this city was built by boatbuilders.** Ground floors are stone, because at *bird* the quay is wet. Everything above is lapped boards on grown knees, limed white. Roofs are hulls turned over, with a keel, and the end of the keel holds a cup that fills with rain and tips. Galleries hang from davits like lifeboats. A corner window has the bow of a boat under it. If a new part does not look as if a shipyard made it, it belongs somewhere else.

## Loading

```ts
import { loadStair, leaveStair, houseGeo, houseCols, STAMPS, LIMES } from '../regions/stair/parts';
await loadStair();     // before this call nothing of the kit is in the game
k.part('lockwall', x, y, z, ry, 1, [0xb9b4a2]);
leaveStair();          // after it nothing is left
```

Names must not clash with the shared pack: `addPack` throws if they do. Build one part again with `build.sh <beginning of its name>`; look at it with `look.mjs`, at the street with `street.mjs` (both explain themselves in their first lines).

**Tints.** Every part takes two: `[T0, T1]`. Houses, barge and granary: T0 lime `e2dccb`, T1 the paint of doors, shutters and galleries. Walls, stairs, parapets and culverts: T0 is the stone, `b9b4a2` dry, `97948a` below the marks, `6a6f6c` always wet. **Always give the stone its tint**; without one it comes out brown.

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
| `auntsrim` | 8 × 5.3 × 1.7 | y = 0 is the paving; fenders go down to −4.2. For loading quays |
| `pontoon` | 3 × 1.2 × 8 | y = 0 is the water, deck at .45 |
| `barge` | 4 × 3.6 × 18.5 | y = 0 is the water, bow towards +z |
| `tub` | 2 × .9 × 1.4 | y = 0 is the water |

An ordinary quay: `lockwall` with its foot at quay − 4, `quayrim` on its edge, `flags` behind, houses with their middle 9 m from the edge (4.5 m of street, 4.5 m of house). Terraces stand 5.2 m apart, one wall and a bit.

## Houses

Sixteen stamps: `A1`–`A5` shops, `B1`–`B5` stores with a hoist, `C1`–`C5` homes with the keel along the quay, `K3` the corner. The number is the floors. Origin: the middle of 6 × 9 m at street height, looking along +z. Set them 6 m apart (the sides are plain, neighbours hide them) or leave an alley of 2.4 m.

| | |
|---|---|
| Floors | 3.2 m below, 2.6 m each above; the upper floors stand .45 out |
| Eaves | 3.2 + 2.6 × (floors − 1), the keel 2.45 higher |
| `K3` | is 6.45 wide; its second front looks along +x, the bay is on the corner (+x, +z) |
| Front, side, back | all closed; nobody looks into a house from behind or above |

`houseGeo(id, form)` gives `{ solid, win }`, for `InstancedMesh` with `MATS.solid` and `MATS.win`: **two draw calls for each stamp and form**, not one, because panes have their own material and light up at night. Forms: `near` to 32 m, `middle` to 160 m, `far` beyond. Each copy takes one of the five `LIMES` as its instance colour; choose it by a fixed number from the place, and never the same twice in a row.

`houseCols(k, id, x, y, z, ry)` sets what one runs into and stands on: walls that can be climbed, a roof that carries over its whole width, the floor of a gallery, the bay. The feet stay within 20 cm of the boards (tested on all sixteen). Loose pieces (`gallery`, `chimney`, `hoist`, `ridge`, `bay` …) are placed by `rows`; to make a new house, write a new line there, not a new model.

## The Fourth

| Part | Box | Use |
|---|---|---|
| `granary` | 10.5 × 30.5 × 10.7 | an Aunt. T1 is her ribbon; turn her so that the apron looks at the water |
| `warmA`, `warmB` | 4 × 6.3 × 2.8 | one bay of the Warm Wall, oven open, oven shut. 4 m apart, back against something: the back is plain |
| `warmend` | 1 × 5.6 × 2 | a pier at each end of the wall |
| `mill` | 6 × 6 × 1.6 | turns about z, origin on the axle |

Moving parts turn about their origin: gate leaves about y, `culvertlid` about x, `mill` about z.

## Triangles and bytes

| Part | Limit | Is | | Part | Limit | Is |
|---|---|---|---|---|---|---|
| gate leaf, low | 2,600 | **3,004** | | corner bay | 800 | 615 |
| gate leaf, high | 1,500 | **2,497** | | hoist beam | 320 | **449** |
| sluice frame | 1,400 | 1,406 | | hanging gallery | 700 | **942** |
| lock wall | 900 | 859 and 757 | | ridge end | 300 | 194 |
| lock wall with rungs | 900 | **1,172** | | chimney | 350 | **366** |
| parapet | 260 | **294** | | granary | 4,600 | 3,725 |
| wet stair | 700 | **964** | | mill wheel | 1,900 | 1,752 |
| gauge post | 800 | **889** | | pontoon | 650 | **1,136** |
| culvert mouth | 900 | **1,848** with lid | | grain barge | 3,000 | 1,428 |
| quay fronts, three | 4,500 | 3,752 | | tub boat | 600 | 522 |
| upper fronts, three | 2,700 | 1,911 | | | | |

Not in the specification: the two roofs 1,093 and 719, sides and backs 2,113, the Warm Wall 1,845, quay edges and paving 1,759, `lockend` 189, `upD` 485, all middle pieces 1,239, all far houses 806.

**Houses:** near 3,363–8,997 (limit 9,000), middle 286–900 (900), far 34–60 (70).

**The pack:** 81 parts, 40,730 triangles, 152,472 bytes: 3.7 bytes a triangle, against 4.1 assumed.

## Where it differs from the specification

- Roof `6e645c` instead of `4f4d50`: under this sky the darker one turned navy.
- Roofs rise 2.3 m and .15 of keel, not 2.0.
- The barge is 18.5 m long with its rudder, the gauge 7 m high.
- The culvert is a whole piece of wall, because a loose mouth stood open at the back.

## Compared with others

- *Walled cities of shows (great plain ring walls, half-timbered houses, red roofs):* the first version had a timber grid and looked like it. Dropped: there is no timber frame in the kit, and walls are stepped, wet and low enough to climb.
- *Canal cities, real and in games:* no stepped or bell gables, no pointed window arches, no striped poles, no black slender boats.
- *Water cities of animated shows:* no ice, no fountains in tiers, no round moon gates.
- *Hull roofs* have real relatives, Norwegian wharves and the keel gables of northern wooden churches. That is a craft, not somebody's design; the rain cup, the shelf shutters, the davits and the boat-bow bay are ours.
- *The delta:* its roofs curl up at the corners and are tiled; these run down like planking and end in a cup. Its walls are plaster in dark frames; these are boards.

This comparison was made from memory, not with pictures side by side.

## Known weak points

- The game draws cracks and stains on every pale wall (`ink.ts`). On boards they read as flaked paint, close up as dirt. A flag for boards would help.
- By day the city is quiet in colour. It needs what the shared pack brings: awnings, washing, lanterns, plants.
- `lockend` hides the core of a free end; the paving on top still reaches .4 m over it. Put a parapet or a sluice there.
