# The hero, modelled in Blender

Everyone else in the game is built by code while it loads. The hero is made here, in Blender scripts, and packed into `src/models/hero.data.ts`. The game unpacks that string into the same kind of mesh, on the same joints, so poses, faces, outlines and hanging cloth work on it unchanged (`src/models/made.ts`).

`?hero=old` in the address shows the hero built in code, to compare.

## Where the shapes come from

Body, head, hands and ears start from the two stylised bodies in **Human Base Meshes 1.4.1 by Julien Kaspar, Blender Studio, CC0** (public domain): <https://download.blender.org/demo/asset-bundles/human-base-meshes/human-base-meshes-bundle-v1.4.1.zip>. The bundle is not kept in this project. Everything on top, which is the face, hair and every piece of clothing, is made by the scripts.

## Building

1. Blender 5.2 or later as `blender`, or set `BLENDER=/path/to/blender`.
2. Unpack the bundle and set `HERO_BUNDLE` to its `.blend` file.
3. With `npm run dev` running: `node tools/blender/hero/dump.mjs`. This saves the hero built in code, which the head is fitted to, so that the drawn eyes and mouth land in the right places.
4. `HERO_BUNDLE=... bash tools/blender/hero/build.sh`. After a change to one step: `bash tools/blender/hero/build.sh p_hair`.

| Step | Makes |
| --- | --- |
| `s0_base` | the two bodies, taken out of the bundle |
| `s1_body` | half of each, fitted bone by bone to the game's joints (`rig.json`) |
| `s2_head` | the head: eyes and mouth closed over (they are drawn live), proportions of the game's faces, smaller hands |
| `s3_weights` | how much each joint moves each point, in the bands the game's poses were made for |
| `p_torso` | shirt, collar, coat, sleeves, shoulder pieces |
| `p_legs` | trousers, wound cloth on the shins, shoes |
| `p_hair` | the hair, designed and built with the tools for the rest of the cast (below); needs `node tools/blender/cast/dump.mjs player` once |
| `p_waist` | sash, cord, hanging ends, skirt of the coat |
| `p_extra` | scarf, wound cloth on the arms, map tube, strap, and the skin that shows |
| `p_marks` | fold shadows cut as shapes |
| `s9_export` | packs all parts |

`common.py` and `cloth.py` hold the tools; `view.py` renders clay views.

## The heads of the cast

`tools/blender/cast` makes head, ears, neck, hair and beard of the 29 named people. With the dev server running (`PORT`):

1. `node tools/blender/cast/dump.mjs all` saves each figure as the game builds it. Do it again after changing `own` in `cast.ts` or the rows in `head.ts`.
2. `bash tools/blender/cast/run.sh head dao yun` fits a skull to the measures of each face. `muzzle.py` lays the mouth (two lip edges and the folded inside) and the plane under the nose; its last function does the same for the hero, from `p_extra.py`. What it measures goes into the pack as `m` and from there to `src/models/lips.ts`.
3. `bash tools/blender/cast/run.sh hair dao yun` builds the hair from `designs.py`: one function per person. This is the file to change. The eight heads of the crowd are in `crowd.py`, with ids that begin with `c_`; what is made inside `with piece(h, 1)` is a loose piece the game can leave off (`src/data/crowd.ts` says who wears what). Their necks are grown down to where the coats built in code begin.
4. `python3 tools/blender/cast/pack.py dao yun` writes `src/models/heads/<id>.ts`. Never change those by hand.

`node tools/studio/shot.mjs heads out.png dao yun` draws them from all sides in seconds, without the world; `Q='?hero=old'` shows the coded ones.

## Worth knowing

- **One way of packing for everybody.** `../figure_pack.py` writes hero, heads and bodies, `src/models/figure.ts` reads them; the two change together, and `npm test` compares them. A step that needs the places from a finished pack asks `figure_pack.points(path)` and does not take the string apart itself. `python3 tools/blender/convert_packs.py` turns packs of the older form into this one without Blender and leaves the others alone.
- **Only what shows is packed.** Skin under cloth is left out, and `s9_export` refuses to pack a figure that is not dressed.
- **Normals are chosen, not computed.** Each point has two: a calm one for the light, so shade falls in large shapes, and the true one for the outline.
- **Line weight is stored per point.** It is thin in folds and full on the contour.
- **A sharp shadow needs its own edge.** Painted shade that runs across the triangles of a coarse mesh comes out ragged. Big fold shadows are therefore shapes of their own (`p_marks`).
- **Fingers bend at the game's joints.** If the hand is resized, check a closed fist: the knuckles must lie where `gL` is and the middle joints where `kL` is.
- **Where two pieces of cloth overlap, only one gets a trim.** In a run the two slide through each other and the trim flickers.
