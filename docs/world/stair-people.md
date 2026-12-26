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
| Sela, body of her own / tray | 94.2 / 5.8 | 110 / 14 | |
| Anka, head / body | 41.6 / 76.5 | 150 together | 39,828 near |
| Veck, head / body with the rope | 26.2 / 65.3 | 150 together | 30,865 near |
| Rin, head / body | 35.6 / 73.8 | 150 together | about 36,000 near |
| Kip, head / body | 43.5 / 71.8 | 150 together | 39,753 near |
| Min, head / body / jar | 33.6 / 70.1 / 2.7 | 150 together | 34,836 near, jar 1,200 |
| Gant, head / body | 37.8 / 74.5 | 150 together | 35,384 near |
| Im Rae, head / body with the plate | 41.2 / 63.0 | 150 together | 38,579 near |
| Miryel, head with the hood / body | 51.7 / 75.9 | 150 together | 34,677 near |
| Suri, Teel, Harrit, Ilo: head only | 39.8, 34.5, 34.9, 35.8 | 42 each | 14,962, 12,558, 13,006, 14,066 near |
| All six outfits in `wear_m.ts` | 265.5 | 270 | |

For comparison, Brakka has 78,597 near and 4,322 far.

How they got smaller: a step of 0.1 mm for heads and 0.25 mm for bodies (0.5 mm for the outfit), the direction of the light kept to one degree (2.5 for the outfit), nothing packed that other cloth covers, and an even coarse net for fluted cloth. Things carried are packs of their own.

The six outfits share hands, forearms, trousers and shoes: `town_pack.py` keeps once what is equal to the last point (`limbs` in `city.py`). Each outfit then costs about 43 KB. One of the sixteen at the rope is drawn with 41,000 to 50,000 triangles close by; the whole crew takes 134,000 to 244,000 in the views tried.

## Outfits

| | Who | Told by |
|---|---|---|
| `s_mill` | bakers | the apron with flour |
| `s_rope` | hauliers, rope hands | short felt, bare calves; pieces: 1 coil, 2 strap, 3 neck cloth |
| `s_desk` | clerks | long closed coat, hands up the cuffs |
| `s_vat` | dyers, the baths | waxed skirt wound round, wet hands held away |
| `s_oil` | lock and water | oiled paper cape; piece: 1 hood |
| `s_small` | children | a coat somebody grown wore out |

`wear(look, id, way, dye)` dresses anybody and gives them the trade's own way to stand, walk and sit (`as: 'trade.<id>'`, tables `STANCES`, `WALKS`, `SITS`). At the big rope take ways 2 and 3 of `s_rope`: with the strap, without the coil. The strap runs over the left shoulder, where the crew's loop pulls.

After any change to outfit rows run `node tools/stair/looks.mjs`, or `tests/stair.test.mjs` fails.

## The other six

- **Kip**, 14, own body. On one leg only while she waits, one hand on the crank across her back. The chipped tooth is `chip` in her `own` row: a notch in the upper row of teeth, seen only when she grins. For everybody else it is 0 and changes nothing.
- **Min**, about 8, own body in a baker's apron down to the shins. Laden (`stair.min` carries `jar`) both arms go round the jar.
- **Suri**, about 30, **Teel**, **Harrit** and **Tan Ilo** wear an outfit in colours of their own under a head of their own: `clad(id, on, look, …)` in `people/cast.ts`.
- Suri and Harrit each have a way to sit (`SITS`). It is made for the step behind the ovens: feet on the yard, seat 0.42 m up.
- Ilo's tray is a round winnowing tray of plaited split bamboo with a bound rim (`winnow`). The teacher is the real tool, which is worn like this in many countries.

## Compared with known characters

From memory, not from pictures. **Eda**: Impa, Gran-Gran, Hama, Aunt Wu, Yubaba and Zeniba, old Sophie, Tala, Rafiki, Kaede, Boo. High pigtails were dropped because of Boo. **Sela**: Osono, Zeniba, the handmaids, a nun's cornette, Dutch caps. None is alike. The nearest real thing to her cloth is the folded white headcloth of southern Italian country women; the stack of three folds, the red band tied at the nape, the knot of hair and the wrapped coat keep it in this family. If it still looks foreign, make the lowest fold a round ring pad.

**Anka**: Lin Beifong, Zarya, Guile, Dola. Alike is only the grey or the flat brush, never both, and none has felt, crossed straps and bare calves. **Veck**: Bibendum, Master Roshi, Mole Man. Rolls round a body could be read as Bibendum's tyres, so the turns are uneven, have a lay, and one has slipped. **Rin**: the small Rin of InuYasha wears orange and yellow, so ours does not; her hair is cut along a board and she has a rope end round it.

The six, again from memory. **Kip**: Pippi, Mei, Toph, Kiki; one plait at the side with a cork float in it, green eyes, a crank. **Suri**: Tiana, Katara; short, soot on the cheek, band and loaf of hair. **Teel**: Mario and Luigi, Geppetto, Iroh; a flat felt cap, a grey moustache, no belly, no red. **Harrit**: Gilligan, Shaggy; long, folded arms, stubble, a patched cap without a brim. **Min**: Rock Lee, Russell; a fringe cut with a bread knife, flour on the cheek. **Tan Ilo**: Raiden and Kung Lao have a hat; his is a tray that he holds with a hand, and he has no beard, no weapon and no lightning.

**Gant** (from memory again): Quasimodo rings bells, so ours has a straight back, no patch of hair and a good face that is only tired. Ignatius Reilly and Elmer Fudd wear caps with flaps; his is stitched in squares like a bed cover, one flap hangs, the other is folded up and tied over the ear that still works. **Im Rae**: judges and ministers in animated films (Frollo, Long Feng) are tall and dark with a cap or a moustache; he has neither, a bare forehead, a knot as flat as a coin, and a plate. A round board about the neck was also a punishment in old China. His is cloth: it slopes, it wraps left over right, it is tied with one cord, and the notes stick in its rim.

## Asleep

`EX` in `face.ts` has a last row, 21, for somebody fast asleep: lids down, brows let go, the lips a little apart. It is set with `rig.face.fix = [21, open]`; `open` goes up and down with the breath (0.3 and 0.12 either way, `sin(1.25 t)` like the body). `ring.ts` does it in the hour of the bell, `doze` in `side.ts` on the stair. He turns to nobody until one speaks to him.

## Still weak

- Gant: his fingers end in the middle of the thigh, not at the knee. The length of an arm is one number for everybody. Low shoulders, short legs and soft knees do what they can.
- Gant: inside the collar at the nape the cloth is a little crumpled, seen from close behind and above.
- Im Rae: when he sits, the back of the robe hangs straight down through the seat; the chair hides it. His steps are as long as anybody's of his height: nothing in `bearing.ts` makes them small.
- Im Rae: his hands never leave their place under the plate. An arm that goes up would come through it, so he gives no sheet and takes no glasses off; the words say it.
- Ilo: a small dark fold mark on the flap under the knot of his cloth.

- Eda is a question mark from the side. From the front she reads as a T, because of the pole.
- Eda: small flakes at the lower edge of the teal flap in some talking poses; the pad's edge is a little ragged seen from above.
- `s_mill`: when somebody sits, the apron stands out stiffly at both sides of the knees.
- Three rounds were not enough: Eda's head and body took five each, Sela's head six builds.
- Anka: the split lip is two short strokes that stay still while she speaks.
- Veck cannot sit: his rope is stiff. At a table he needs a body without it.
- Veck: with long steps a thigh comes close to the lowest turns. He is to shuffle (0.8 m/s or less).
- Suri and Harrit sit with the hem of the coat behind the step as one stiff piece.
- `s_desk`: a small step at the back of the waist when somebody sits. `s_oil` is told from in front mainly by the boots.
- Ilo: beside the inner lapel a small black wedge. The band of `s_rope` is missing there and only its ink edge is left; laying the coat lower (`settle`) does not bring it back.
- Im Rae: in the talk camera the picture ends at his plate, so his hands are never in it.
- Nesu and Hask: a sheet, a pail and the rope itself are not modelled here; `pours` answers where the pail is.
- Miryel: when she sits, the side of the last row of straw is pulled smooth over the thigh and shows no tufts there.
- Miryel: her hand lies about 3 cm over the bed she feels; in front of the bed's edge one could see the gap.
- Eda: her thumb points at each finger in turn but only reaches the first two. From the talking camera it reads as counting.

## Rules learned

- A head of one's own over an outfit needs the long neck of the crowd's heads. `head.py` gives it to whoever has `dress`; without it there is a hole at the nape.
- `aFold.x` says how far hanging cloth keeps off the thigh: over 64 it is 22 mm, over 25 8 mm, under -20 -6 mm, under -50 -16 mm. A flap on a coat takes weights and marks from the coat (`goes_with`), or it tears.
- Cloth that is wholly under other hanging cloth is left out. Then nothing can come through.
- With both arms up, the rim of the neck is tied to the coat (`neck_follows`).
- Something carried across the shoulders is laid on the highest cloth beneath it, and the palms are measured against it. While talking, one hand stays on it (`SAYS`).
- Few drawn lines make an old face; the shape does the rest. Dark strokes beside the mouth look like dirt from the talking camera.
- The mark `z` of hanging cloth: .04 front pieces that part, -.04 back, .045 a closed bell (`closed`), .05 one single panel, .06 a slit.
- `hang(…, fall=)`: cloth falls straight for that length before it opens. `full()` fills the waist. Without both, everybody is an hourglass.
- Rope is `laid`: the net itself runs slanting round it, so each stroke between two strands is one clean band. Painted on a straight net it is camouflage.
- A strap is laid on the trunk without its sleeves (`trunk` in `people.py`), or it runs over an arm that hangs beside it and sticks out when the arm goes up.
- What stands in for a skirt has to be called `skirt…`: the build measures the hips there, and the hands keep clear of it.
- Children are measured against each other on one floor line. A scale says nothing: at 0.94 Rin was smaller than a boy of seven.
- `own` can also lower the head (`sink`) and the shoulders (`slope`), shut the eyes to arcs in a laugh (`arc`) and whiten the brows (`flour`); `lift` in a walk is how high a foot comes up.
- The script of a region also starts in a worker. Nothing at its top level may call into `src/models`.
- `cutter(h)` lays short hair tuft by tuft, `fold(h, pts, w, dark)` draws one line of an older face on both sides, `stubble(h, top, low)` is the shade of a beard with a clean edge, `felt(h, rows, tilt)` a soft cap.
- A mouth is drawn twice: `drawMouth` in `face.ts` for the quiet ones, `drawLips` in `lips.ts` for the wide ones. What is to show in a grin belongs in the second.
- `bell(…, lap=)`: how far the back piece of a skirt reaches under the front one. At .62 Rin's stays shut when she sits.
- `quilt(h, at, cu, cv, inside)` lays stitched squares on any surface; `flecks(h, …)` are freckles; `skewed(h, …)` moves a part of the nose sideways; `pan(…)` in `people.py` is a stiff round on the chest that wraps. Cloth under it is cut away, or the shoulders come through as soon as an arm moves.
- `stand: 3` in a row means hands behind the back, also while walking.
- A neck band is measured on the fourth ring of `neck`. Lower down that part is already the shoulder.
- `nape(…)` is the band round the back of the neck of a wrapped collar: a fitted curve of its own. A tape along the cut edge crumples. `wrung(…)` is cloth wrung out like a rope; its ends must not be points.
- `dandelion(h, …)` is a ball of hair with a few wedges cut out of it, for hair that is drawn as one mass. Wedges are not twisted in front, or they close from there.
- `step` in a walk is how long the steps are (1 as anybody's). With small ones under a skirt to the floor somebody glides; the bobbing goes with it.
- `~h` is a whisper only for people with `hush` in their look (`who` in `cast.ts` gives it). Without it the letter is the face of the bouts that has been hit.
- What Nesu and Hask do at work is in `play/chores.ts`: stands told from where somebody stands, `Pencil` (from her hair into her hand and back), `Towel` (from the roll on his shoulder to a flat cloth between his hands). Whoever takes something out calls `close`.
- A joint nobody needs can carry a thing that comes and goes: `mL` (half a moustache) the pencil in the hair, `wA` (the end of a scarf) the towel. Its scale hides it.
- Nobody dressed from Blender needs the skirts, belts and collar strips built in code: leaving them out took the longest step of growing from 2-7 ms to under 1.
- Straw is laid in rows (`tools/blender/cast/stair/straw.py`), for hood, cape and skirt alike: each row is a sheet of its own over the next, tufts with two or three points of uneven length, now and then a gap, a dark line along the lower edge and a step of shade under it; a few strokes run over all rows, thick above. No single blades. Lower rows are darker by a factor on the straw's own colour (`panel:20` would turn it violet), one group of tufts is fresh. One smooth sheet with drawn tufts was read as felt or as a raincoat. The cape stands out to the elbow, a hand wider than the skirt: that step is what one sees in black.
- What Miryel's cape allows: forearms and hands in front of her up to the chin, elbows forward, sitting, one hand flat beside her. Not a hand over the head, nothing carried on a shoulder, and no bending down: the back would stand up like a lid.
- `on_cloth(name)` in `people.py`: a piece that lies on hanging cloth takes weights and marks from the triangle it lies on. From the nearest point it tears. Where the outer piece has a back of its own, cut the cloth under it off (`hidden(name, what stays)`), or it comes through on a raised thigh.
- What one sees between the knees of somebody who sits is the inside of a skirt, and with `robe` a sheet called `underskirt`: give both the colour of the skirt, or it is a black hole.
- Forty years in a face: jaw as wide as the cheekbones and lower (`jw`, `jy`), a line from nose to mouth and two short ones at the outer corner of the eye (`fold`), a wider mouth, a few grey strands.
- `level` in a walk is how far the feet tip, 1 as with everybody. With .2 boards under the shoes are lifted flat and set down flat.
- `wait` in a look: at every "..." of theirs the line rests for so many seconds, the mouth is shut and the face thinks (row 16). A key press goes on at once.
- `play/garden.ts` is what Miryel does (`offers`, `settles`, `picks`, `chin`, `turns`, `feels` (sitting, on a bed `BED` high), and the `pole`), `play/ladle.ts` what two hands do with the long ladle, the same for Eda and the hero (`lifts`, `stands`, `walks`, `across`), each with the middle of the bowl; Eda alone has `under`, `counts` with `thumb`, and `shows`. The hand is placed by the palm (`grip`), not by the wrist.
- Eda's ladle hangs on `wA`. `bare(rig, true)` takes it off her shoulders while she holds the other one.
