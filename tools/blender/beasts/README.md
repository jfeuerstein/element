# The animals, modelled in Blender

Every animal is one script, `b_<kind>.py`, written with the tools in `kit.py`: soft-blended volumes are meshed, thinned out, coloured in cut shapes, and drawn features (eyes, mouth, horns, ears, locks, feathers) are laid on as geometry. Nothing comes from outside: no base meshes, no pictures. `pack.py` puts all of them into `src/models/beasts.data.ts`; `src/models/beastmade.ts` unpacks them and `src/models/beastmove.ts` moves them.

`?beasts=old` in the address shows the animals built in code, to compare.

## Building

Blender 5.2 or later as `blender`, or set `BLENDER=/path/to/blender`. Then `bash tools/blender/beasts/build.sh foxhen crane` builds those two and packs all that have been built; with no name it builds all of them (about four minutes). `geckogoat` also makes `wildgecko`. The half-way files are in `work/`, which is not kept: after a fresh checkout build all of them once.

## Rules

- Metres, y up, z forward, soles on y = 0. Only the side with x > 0 is made; the game turns it over. `mir=False` or `whole=True` is for what is on one side only.
- Joint names carry the meaning: `body`, `rump`, `neck`, `head`; legs `f1 f1l f1m f1p` and `b1 ...` from the top down; `ta tb ...` tail; `w1 ...` wings and flippers; `e1` ear; `k1` the hidden lid that swells over the eye to blink. The second letter is the side.
- A leg needs its bend at rest, or the walk does not know which way the knee goes.
- `small=1` for animals under knee height, or the shade meant for a far leg darkens half of them.
- Marks are cut with `cut` or `dots`, never painted on points, so their edges stay clean. A lock or feather lies on the surface (`clear`), never in it, or only its tip shows as a loose speck.
- One animal packs to at most 120 KB, and all of them together to less than 1 MB. Coat and markings cost the most; ask for a coarser edge (`res`) first.
- `lit=dict(colour=strength)` makes a colour shine in the dark. `meta` can also carry `feet` (where a crab's legs stand) and `big` (a joint made larger after binding).

## Looking

With `npm run dev` running: `node tools/beasts/look.mjs out.png sides geckogoat paddyox` gives five sides each, `... out.png climb,jump,turn geckogoat` rows over time, `... x feet geckogoat:1.5 geckogoat:3.5` the creep of planted feet in centimetres.
