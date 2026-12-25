# People of the stair country

The first two people of the great river city and its first outfit: what was made, what it weighs, and how to make the other twelve. Clothes follow section 0 of `stair-country.md`.

## Where things are

| What | Where |
|---|---|
| Rows, stances, walks, talking hands | `src/regions/stair/people/cast.ts` |
| Outfits: ways to wear them, dyes | `src/regions/stair/people/outfits.ts` |
| Packs, never edited by hand | `src/regions/stair/people/heads`, `bodies` |
| Heads: hair, cloth on the head, age | `tools/blender/cast/stair/designs.py` |
| Bodies and things carried; outfits | `tools/blender/cast/stair/people.py`, `outfits.py` |

A region calls `open()` from `people/index.ts` before it shows anybody and `close()` when it is left. Nothing of it is in the delta's build.

    DUMP=1 bash tools/blender/cast/stair/head.sh sela
    MEASURE=1 bash tools/blender/cast/stair/body.sh eda s_mill

`DUMP=1` after a change to `own`, `face`, `age`, `build` or `scale`; `MEASURE=1` the first time and after a change to the row. The dev server must run. On the stage and in the studio they are `stair.eda` and `stair.sela`; `stair.eda!` leaves out what she carries; `h1:s_mill:2:1` is a crowd person in the third way to wear the outfit and its second dye (both count from 0).

## Sizes

Packed text, in KB. Triangles: near, middle, far (the two shorter lists are made by `far.ts`).

| | KB | Aim | Triangles |
|---|---|---|---|
| Eda, head | 41.8 | 42 | |
| Eda, body | 105.4 | 110 | |
| Eda, ladle | 3.9 | 14 | |
| Eda, all | 151.1 | 166 | 54,348 / 10,869 / 3,034 |
| Sela, head with the bread cloth | 37.2 | 42 + 14 | |
| Sela in `s_mill` | | | 34,324 / 7,174 / 2,366 |
| `s_mill`, all pieces | 57.1 | 50 | |

For comparison, Brakka has 78,597 near and 4,322 far.

How they got smaller: a step of 0.1 mm for heads and 0.25 mm for bodies (0.5 mm for the outfit), the direction of the light kept to one degree (2.5 for the outfit), nothing packed that other cloth covers, and an even coarse net for fluted cloth. Things carried are packs of their own.

**The outfit is 7 KB over.** About 16 KB of it is hands, arms, trousers and boots, which every city outfit needs. If they are kept once for all six, each further outfit comes to about 41 KB. That sharing is not built yet: `dress.ts` takes one pack for one outfit.

## The other twelve

1. `s_rope`, `s_desk`, `s_vat`, `s_oil`, with hands, trousers and boots taken out into one shared pack first. `s_small` last: it is cut on a child.
2. Im Rae, Kip, Anka: own bodies. Kip is a child, and like everybody she is clothed at every step.
3. The nine who wear an outfit: Tull, Kori, Veck, Ilo, Nesu, Gant, Ondai, Lo Wen, Miryel. Each needs a head and one piece carried.

| | Measured here |
|---|---|
| Building a head / a body / an outfit | 11 s / 26 s / 41 s |
| From first line to commit, with pictures and waiting: Eda / `s_mill` / Sela | 45 / 23 / 46 min |

From that, an estimate: five outfits, three bodies and nine heads with a piece are about ten hours for one worker, or three to four for three. If the shared parts are built and a piece carried weighs 8 to 14 KB, all 14 people and six outfits come to about 1,320 to 1,380 KB, against 1,468 KB in the plan.

Can be shared: hands (two sizes), trousers and boots of the outfits, `pole`, `bowl`, `sheaf`, `goes_with` and `neck_follows` in `stair/people.py`, `carve`, `inked`, `aged`, `slab_` and `patch` in `stair/designs.py`.

## Compared with known characters

From memory, not from pictures. **Eda**: Impa, Gran-Gran, Hama, Aunt Wu, Yubaba and Zeniba, old Sophie, Tala, Rafiki, Kaede, Boo. High pigtails were dropped because of Boo. **Sela**: Osono, Zeniba, the handmaids, a nun's cornette, Dutch caps. None is alike. The nearest real thing to her cloth is the folded white headcloth of southern Italian country women; the stack of three folds, the red band tied at the nape, the knot of hair and the wrapped coat keep it in this family. If it still looks foreign, make the lowest fold a round ring pad.

## Still weak

- Eda is a question mark from the side. From the front she reads as a T, because of the pole.
- Eda: small flakes at the lower edge of the teal flap in some talking poses; the pad's edge is a little ragged seen from above.
- "Lifts her feet as if out of water" cannot be set: `gait.ts` has no number for how high a foot comes up.
- Sela's neck is long and slim for somebody round, which takes something from the bell. Try a head set lower before more width.
- Sela's scar is faint and shows only from her left.
- `s_mill`: when somebody sits, the apron stands out stiffly at both sides of the knees.
- Three rounds were not enough: Eda's head and body took five each, Sela's head six builds.

## Rules learned

- A head of one's own over an outfit needs the long neck of the crowd's heads. `head.py` gives it to whoever has `dress`; without it there is a hole at the nape.
- `aFold.x` says how far hanging cloth keeps off the thigh: over 64 it is 22 mm, over 25 8 mm, under -20 -6 mm, under -50 -16 mm. A flap on a coat takes weights and marks from the coat (`goes_with`), or it tears.
- Cloth that is wholly under other hanging cloth is left out. Then nothing can come through.
- With both arms up, the rim of the neck is tied to the coat (`neck_follows`).
- Something carried across the shoulders is laid on the highest cloth beneath it, and the palms are measured against it. While talking, one hand stays on it (`SAYS`).
- Few drawn lines make an old face; the shape does the rest. Dark strokes beside the mouth look like dirt from the talking camera.
