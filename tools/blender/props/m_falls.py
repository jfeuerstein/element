"""The rock of the Long Argument, the waterfall under the Tollgate (src/render/falls.ts lays the water over it, src/world/river.ts cuts the river to it).
The river comes over a lip that a leaning prow of stone parts in two; the ways lie on two ledges and end in the pool, y = 0. The middle of the lip is x = 0, z = -1; everything behind goes into the hill. The breaks lean as they do in the cliffs.
Each block is also what one runs into there: pack.py writes its cuts down."""
from kit import *
from m_rock import CUTS, hewn, plane, weld, finer, tone, wedge
WET = [0x75625a, 0x6b5a56, 0x7e6a5f, 0x705d58, 0x665653]
def slab(x0, x1, top, front, back=-15., foot=-2.6, l0=.10, l1=.10, yaw=0., pitch=.05, sl=0., up=.0, at=None, more=()):
    """One upright slab from x0 to x1 (where y = at), its top falling by sl to the right and by up to the front; l0, l1 how far its two sides lean to the left on the way up."""
    y = top * .5 if at is None else at; m = (x0 + x1) / 2
    return hewn([plane(x0, y, 0, n=(-1, -l0, 0)), plane(x1, y, 0, n=(1, l1, 0)), plane(m, y, front, yaw, pitch), plane(m, y, back, n=(0, 0, -1)), plane(m, top, 0, n=(sl, 1, up)), plane(0, foot, 0, n=(0, -1, 0))] + list(more), 60)
def wet(c):
    """Where water runs or throws itself, the stone is dark."""
    a = -7.4 < c.x < 2.2 and c.z > -2.5; b = 4.9 < c.x < 9.6 and c.z > -4.5; e = c.y < 1.1 or (c.y < 7.4 and abs(c.x) < 11.5 and c.z > 0) or (-10.9 < c.x < -9.1 and c.y < 24 and c.z > -2)
    return a and c.y < 24.2 or b and c.y < 24.2 or e
@part('fall', seed=171, reach=2.8, gutter=1, ao=.6)
def _(p):
    A = [slab(-8.4, 3.0, 23.75, -1.1, l0=.02, l1=.02, pitch=.035, yaw=-.05, more=[plane(-3, 23.3, -.95, 0, .85), plane(-7.4, 12, -.6, -.7, .05)]),                 # the wall the broad water falls down, its edge worn round
         slab(4.6, 10.6, 23.75, -3.0, l0=.03, l1=.06, pitch=.05, yaw=.08, more=[plane(8, 23.3, -2.85, 0, .85)]),                                               # and the one of the narrow water, further back
         # the shoulders the river is set into: slabs that lean one on the other and go down with the hill, each with a foot of broken rock before it. Their backs dive into the turf, or they lie on the plateau like planks
         slab(-13.4, -7.7, 26.0, .7, l0=.20, l1=.05, yaw=-.12, pitch=.08, sl=-.14, up=-.10, more=[plane(-12.6, 21.5, .4, n=(-.85, .42, .34)), plane(-9.4, 24.8, .5, .1, .75), plane(-13.6, 8, .4, -.8, .1), plane(-11.4, 25.2, -7, n=(-.55, .8, -.12)), plane(-11.5, 25.2, -8, n=(-.25, .75, -.6)), plane(-9.0, 25.5, -3.6, n=(.10, .9, -.36))]),
         slab(-15.6, -11.0, 17.2, 2.3, back=-6, l0=.24, l1=.16, yaw=-.34, pitch=.17, sl=-.22, up=.46, more=[plane(-14.6, 13, 2.0, n=(-.7, .5, .5))]),
         slab(-18.6, -12.8, 23.4, -1.3, l0=.26, l1=.14, yaw=-.42, pitch=.21, sl=-.24, up=-.02, more=[plane(-17.6, 19, -1.6, n=(-.7, .6, .4)), plane(-15.5, 22.6, -5, n=(-.2, .75, -.5))]),
         slab(-23.0, -17.4, 18.8, -3.2, l0=.30, l1=.20, yaw=-.60, pitch=.27, sl=-.24, up=.10),
         slab(9.8, 15.0, 26.9, .2, l0=.05, l1=.12, yaw=.16, pitch=.07, sl=.14, up=-.12, more=[plane(13.6, 23.6, .1, n=(.80, .58, .30)), plane(11.2, 25.6, .1, -.1, .8), plane(14.6, 10, .0, .8, .08), plane(13.2, 25.8, -7, n=(.5, .8, -.15)), plane(12, 26.2, -7, n=(.2, .75, -.55))]),
         slab(11.8, 16.6, 19.4, 1.9, back=-6, l0=.18, l1=.20, yaw=.36, pitch=.18, sl=.20, up=.50, more=[plane(15.4, 15, 1.6, n=(.7, .5, .5))]),
         slab(14.4, 21.0, 25.0, -2.3, l0=.12, l1=.24, yaw=.46, pitch=.22, sl=.12, up=-.04, more=[plane(18.6, 21, -2.6, n=(.6, .7, .4)), plane(17.6, 24.6, -5, n=(.2, .75, -.45))]),
         # the prow: it leans out over the pool towards the broad water. Behind it a low stone lies in the river like a bow and parts it: nothing tall stands up there, and no flat back
         hewn([plane(2.9, 8, 1.8, n=(-1, -.045, .23)), plane(6.9, 8, 1.8, n=(1, .165, .24)), plane(4.6, 14, 2.7, -.14, -.03), plane(5.4, 17, 2.3, .72, .12), plane(4.0, 27, -2.7, n=(.18, .46, -1)), plane(3.1, 29.3, 1, n=(.62, 1, -.40)), plane(2.5, 28.6, 1, n=(-.9, .7, .2)), plane(4.2, 25.6, 2.2, n=(.35, .55, 1)), plane(0, -2.6, 0, n=(0, -1, 0))], 60),
         hewn([plane(1.5, 24.4, -4.4, n=(-1, .30, -.40)), plane(4.7, 24.4, -4.4, n=(1, .36, -.42)), plane(3.7, 25.7, -4.2, n=(-.16, 1, -.24)), plane(4.0, 25.35, -4.4, n=(.42, .85, -.10)), plane(3.6, 24.5, -7.9, n=(-.10, .7, -.6)), plane(0, 0, -2.6, n=(0, 0, 1)), plane(0, 18, 0, n=(0, -1, 0))], 60)]
    L = [slab(4.2, 10.9, 14.55, 3.5, back=-9, l0=.10, l1=.14, yaw=.06, pitch=.07, sl=.02, up=.03, more=[plane(8, 14.1, 3.35, .1, .8), plane(10.2, 9, 3.2, .75, .12)]), slab(10.2, 14.4, 11.6, 3.2, back=-9, l0=.10, l1=.24, yaw=.40, pitch=.16, sl=.20, up=.30),                                  # the ledge that breaks the narrow water
         slab(-12.4, -7.6, 10.9, 4.4, back=-9, l0=.18, l1=.06, yaw=-.16, pitch=.10, sl=-.03, up=.04, more=[plane(-10, 10.4, 4.2, -.2, .8), plane(-11.6, 8, 4.2, -.85, .2)]),                       # a step for the thin one
         slab(-10.8, -4.0, 6.95, 8.2, back=-6, l0=.20, l1=.10, yaw=-.12, pitch=.06, up=.02, more=[plane(-7, 6.5, 8.1, -.1, .85), plane(-9.8, 4, 8.0, -.8, .12)]), slab(-4.6, 2.0, 6.70, 9.4, back=-6, l0=.14, l1=.02, yaw=.05, pitch=.05, up=.03, more=[plane(-1, 6.3, 9.3, 0, .85), plane(-3.9, 3, 9.1, -.7, .05), plane(1.3, 3, 9.2, .8, .05)]),        # the ledge where all of it meets once more
         slab(1.4, 5.8, 8.6, 7.2, back=-6, l0=.10, l1=.18, yaw=-.24, pitch=.16, sl=.24, up=.22, more=[plane(4.6, 6.5, 7.0, n=(.5, .6, .8))]), slab(5.2, 11.2, 6.85, 8.5, back=-6, l0=.14, l1=.16, yaw=.14, pitch=.07, up=.03, more=[plane(8, 6.4, 8.4, .1, .85), plane(10.4, 3, 8.2, .85, .1), plane(6.0, 3, 8.4, -.6, .05)]),
         slab(-15.8, -10.0, 6.0, 6.6, back=-6, l0=.28, l1=.16, yaw=-.46, pitch=.24, sl=-.24, up=.30), slab(10.6, 16.0, 7.4, 6.0, back=-6, l0=.14, l1=.28, yaw=.46, pitch=.24, sl=.26, up=.34)]
    K = [hewn([plane(-10.7, 24, 0, n=(-1, -.05, 0)), plane(-9.35, 24, 0, n=(1, .02, 0)), plane(-9, 23.75, 0, n=(0, -1, 0)), plane(0, 40, 0, n=(0, 1, 0)), plane(0, 0, 8, n=(0, 0, 1)), plane(0, 0, -20, n=(0, 0, -1))], 60)]                      # a notch in the shoulder, for the thin water
    n = len(A) + len(L); assert len(CUTS) == n + 1; CUTS.pop(); c = CUTS.pop(2); CUTS.extend(c + [q] for q in ([1, .05, 0, -10.7 + 1.2], [-1, -.02, 0, 9.35 - .48], [0, 1, 0, 23.75]))            # to run into, the notched shoulder is three stones
    g = p.r; rock = lambda f: (WET[int(abs(math.sin(round(f.normal.x * 9) * 12.9 + round(f.normal.z * 9) * 78.2) * 4375.5) % 4)] if wet(f.calc_center_median()) else tone(f, g, lambda c: c.y > 16))
    p.bm(finer(weld(A + L, K), 3.4), rock, 16)
@part('fallfoot', seed=172, ground=False, reach=1.2, gutter=1, ao=.6)
def _(p):                                                                       # what has come down lies round the pool, half in it
    r = p.r
    for i, (x, z, w, h, yaw, sl) in enumerate([(-13.4, 11.0, 4.6, 3.0, -.5, -.4), (12.6, 10.4, 4.4, 3.4, .6, .5), (-10.8, 13.8, 2.6, 1.3, .3, .5), (10.4, 13.0, 2.2, 1.1, -.4, -.5), (-14.8, 17.6, 2.8, 1.3, 1.9, .4), (12.6, 18.4, 3.2, 1.5, 1.2, -.4), (-13.6, 24.6, 2.0, .8, 2.4, -.5), (11.4, 27.2, 2.3, 1.0, .4, .5), (-10.4, 31.0, 2.7, 1.2, .9, .4), (8.6, 33.6, 1.7, .7, 2.0, -.4), (2.6, 11.2, 2.0, 1.5, .2, .5), (-15.8, 13.8, 1.5, .7, .8, .5), (14.6, 14.2, 1.6, .8, 2.2, .4), (-12.2, 28.6, 1.1, .45, .4, .4), (12.7, 23.6, 1.3, .5, 1.4, -.4)]):
        n = len(p.ch); wedge(p, x, z, w, h, yaw, sl, .8, 1.7)
        for q in p.ch[n:]: q[2] = [c if q[0][list(q[1][k]), 1].mean() > h * .42 and h > .9 else WET[(k + i) % 4] for k, c in enumerate(q[2])]
