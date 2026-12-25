"""The houses of the river city. People who build boats built them: below stone, because at bird the quay is wet; above it limewashed boards that lap like the side of a boat, windows like those in the stern of a ship, floors that stand out on grown knees, and for a roof a hull turned over with its keel up.
A front is 6 m wide; x = 0 is its middle, y = 0 the floor it stands on, z = 0 the plane of its wall, and it looks along +z. T0 is the plaster, T1 the paint on shutters and doors."""
from base import *

Q, U = 3.2, 2.6                                                               # height of a quay floor, of an upper one
def footing(p, doors, w=6.):                                                  # stone to the height of a knee: at bird the quay is wet
    e = [-w / 2] + sorted(d for a, b in doors for d in (a, b)) + [w / 2]
    for i in range(0, len(e), 2):
        a, b = e[i], e[i + 1]; n = max(1, round((b - a) / 1.05)); cut = [a] + [lerp(a, b, (j + p.j(.16)) / n) for j in range(1, n)] + [b]
        for u, v in zip(cut, cut[1:]): front(p, v - u - .015, .50, .15 + p.j(.02), [STONE2, STONE1, dim(STONE2, 1.08), dim(STONE1, .92)][int(p.r.random() * 4)], (u + v) / 2, 0, 0, .035, sides='tlr')
    front(p, w, .14, .16, TIM, 0, .48, 0, .02)
def doorstep(p, x, w): p.box(w, .24, .42, STONE1, x, 0, .30, bev=.035); front(p, w - .1, .50, .16, STONE2, x, 0, 0, .03, sides='t')
J = .45                                                                       # how far the first upper floor stands out over the quay
def jetty(p, x=(-2.80, -1.68, -.56, .56, 1.68, 2.80), y=Q, knees=(-2.80, 2.80), H=.74): # it rests on the ends of its beams, and on knees
    front(p, 6., .20, .12, TIM, 0, y - .44, 0, .02, sides='b')
    for u in x: front(p, .19, .23, J + .05, OLD, u, y - .245, 0, .03, sides='lrb')
    p.add([(-3, y - .015, 0), (3, y - .015, 0), (3, y - .015, J), (-3, y - .015, J)], [[0, 1, 2, 3]], dim(TIM, .74), 10)
    for u in knees: bracket(p, u, y - .245, J - .03, H)
def post(p, x, y0, y1, w=.20, d=.12, col=TIM): front(p, w, y1 - y0, d, col, x, y0, 0, .025, sides='lr')
def hook(p, x, y=.62): # the boat hook every house keeps by its door
    p.tube([[x, y, .22], [x + .03, y + 2.02, .20]], .022, 5, RAW); p.tube([[x + .03, y + 2.0, .20], [x + .03, y + 2.22, .20], [x + .03, y + 2.27, .20]], [.034, .026, .004], 5, IRN); p.tube([[x + .03, y + 2.10, .20], [x + .13, y + 2.12, .20], [x + .16, y + 2.01, .20]], [.020, .018, .006], 4, IRN)
    for v in (.55, 1.62): p.tube([[x - .06, y + v, .02], [x - .06, y + v, .27], [x - .055, y + v + .07, .29]], .016, 4, OLD)
def door(p, x, w, h, y=.56, col=None, port=True):
    c = col or T1(.9); I = arched(w, h, .17); O = grow(I, .13); at = lambda P: [(x + a, y + b) for a, b in P]; ring(p, at(O), at(I), .0, .13, TIM); n = 4
    for i in range(n): a, b = lerp(-w / 2, w / 2, i / n), lerp(-w / 2, w / 2, (i + 1) / n); t = lambda u: h - .17 * w * (2 * u / w) ** 2; plate(p, at([(a + .006, .02), (b - .006, .02), (b - .006, t(b)), (a + .006, t(a))]), 0, .05, dim(c, [1., 1.08, .95, 1.03][i]), .010)
    for v in (.30, h - .62): front(p, w * .82, .07, .02, IRN, x - w * .06, y + v, .05, .006, sides='')
    if port: r = .17; C = [(math.cos(i / 8 * TAU) * r, math.sin(i / 8 * TAU) * r) for i in range(8)]; P = [(x + a, y + h * .70 + b) for a, b in C]; ring(p, grow(P, .05), P, .055, .085, BRASS, .05); flat(p, P, .058, WINP[0], 2)
    p.tube([[x + w * .33, y + 1.0, .05], [x + w * .33, y + 1.0, .11], [x + w * .33, y + .88, .12]], .016, 4, BRASS)
def loaf(p, x, y, z, r=.11, col=0xb98a55, long=1.3): p.blob(r, col, x, y + r * .5, z, sy=.62, sx=long, det=1, lump=.03)
@part('quayA', seed=221, reach=.45, gutter=.8, ground=True)                   # a baker or any other shop: door on the left, a wide counter on the right that is its own shutter
def _(p):
    footing(p, [(-2.42, -1.28)]); doorstep(p, -1.85, 1.16); door(p, -1.85, 1.02, 2.06); hook(p, -2.62 + .0)
    x, y, w, h = .98, 1.16, 2.9, 1.22; plaster(p, 6, .60, Q, 0, [(-2.42, -1.28, .5, 2.6), (x - w / 2, x + w / 2, y, y + h - .1)], open=[(x - w / 2, x + w / 2, y, y + h)]); I = arched(w, h, .055, 6); O = grow(I, .12); at = lambda P: [(x + a, y + b) for a, b in P]; ring(p, at(O), at(I), -.55, .13, TIM); a = w / 2
    flat(p, at(I), -.55, 0x4a3b2e); quad(p, (x - a, y, -.55), (x - a, y, .1), (x + a, y, .1), (x + a, y, -.55), 0x7a6248)
    for v in (.42, .80): p.box(w - .3, .035, .22, 0x7d684f, x, y + v, -.44, bev=0)
    for i in range(7): loaf(p, x - 1.1 + i * .36, y + .455 if i % 3 else y + .835, -.42, .085 + .02 * (i % 2), [0xb98a55, 0xa87545, 0xc79a62][i % 3], 1.2 + .4 * (i % 2)) if i != 3 else None
    p.push(x, y - .02, .13, .09)                                             # the counter
    for i in range(3): p.box(w - .02, .045, .205, dim(T1(1), [1., 1.07, .95][i]), 0, 0, .11 + i * .215, bev=0)
    for u in (-1.15, 0, 1.15): p.box(.08, .05, .62, T1(.75), u, -.05, .32, bev=0)
    for i, (u, v, q) in enumerate(((-1.15, .2, .15), (-.82, .42, .13), (-.52, .2, .14), (.72, .28, .13), (1.05, .42, .15), (1.12, .15, .12))): loaf(p, u, .04, v, q, [0xb98a55, 0xc79a62, 0xa87545][i % 3], 1.25 if i % 2 else 1.)
    p.lathe([(.16, 0), (.22, .12), (.20, .13), (.15, .06), (0, .05)], 8, 0xa8946c, .15, .045, .34, ang=50); p.blob(.13, 0xc79a62, .15, .12, .34, sy=.5, det=0, lump=.1); p.pop()
    for s in (-1, 1): p.tube([[x + s * (a - .06), y - .05, .70], [x + s * (a + .05), y + .86, .13]], .016, 4, CORD, cap=False); p.beam([x + s * 1.05, .66, .13], [x + s * 1.05, y - .08, .52], .07, OLD, bev=0)
    quoins(p, .62, 2.76); jetty(p, knees=(-2.80, -.56, 2.80))
    S = [(-.33, .10), (-.10, .20), (.14, .19), (.33, .06), (.35, -.05), (.12, -.13), (-.12, -.12), (-.34, -.02)]; p.push(-.80, 2.08, .16, 0, math.pi / 2); p.slab([(a_ + .42, b_) for a_, b_ in S], .06, BRASS, bev=.012); [p.box(.03, .22, .075, dim(BRASS, .7), .30 + k * .12, -.10, 0, rz=-.5, bev=0) for k in range(3)]; p.pop(); p.tube([[-.82, 2.42, .10], [-.82, 2.42, .84]], .018, 4, IRN); [p.tube([[-.82, 2.42, z], [-.82, 2.24, z]], .009, 3, IRN, cap=False) for z in (.40, .74)]    # a loaf of brass: no writing in this city
@part('quayB', seed=222, reach=.45, gutter=.8, ground=True)                   # a store: a gate of two leaves for carts and casks, a small door cut into one, an eye above
def _(p):
    x, w, h = -.55, 2.7, 2.18; footing(p, [(x - 1.48, x + 1.48)]); y = .16; p.box(3.0, .16, .50, STONE1, x, 0, .10, bev=.03); front(p, 1.36, .10, .50, STONE2, x - .75, 0, .32, .03, rx=0) if False else p.box(2.86, .08, .42, dim(STONE2, 1.1), x, 0, .50, bev=.02)
    masonry(p, -3, 3, [.62, 1.12, 1.56, 2.02, 2.46, 2.80], [(x - 1.46, x + 1.46, .5, 2.40)]); I = arched(w, h, .085, 6); O = grow(I, .16); at = lambda P: [(x + a, y + b) for a, b in P]; ring(p, at(O), at(I), -.02, .15, TIM); t = lambda u: h - .085 * w * (2 * u / w) ** 2; n = 8
    for i in range(n): a, b = lerp(-w / 2, w / 2, i / n), lerp(-w / 2, w / 2, (i + 1) / n); plate(p, at([(a + .008, .02), (b - .008, .02), (b - .008, t(b) - .005), (a + .008, t(a) - .005)]), -.02, .06 + .012 * (i % 2), dim(T1(.92), [1., 1.08, .95, 1.04, .97, 1.1, .93, 1.02][i]), .012)
    for s in (-1, 1):
        for v in (.36, 1.62): front(p, 1.12, .10, .025, IRN, x + s * .74, y + v, .045, .008, sides='tb'); p.blob(.055, IRN, x + s * .24, y + v + .05, .07, sz=.5, det=0, lump=0)
        bar(p, x + s * 1.24, y + .50, x + s * .10, y + 1.56, .11, .03, .075, T1(.72))
    front(p, .10, t(0) - .03, .05, T1(.72), x, y + .01, .04, .010, sides='lr'); p.box(.34, .07, .06, IRN, x, y + 1.02, .09, bev=0)
    r, cx, cy = .36, 1.92, 1.86; C = [(cx + math.cos(i / 10 * TAU) * r * 1.2, cy + math.sin(i / 10 * TAU) * r) for i in range(10)]; ring(p, grow(C, .12), C, .11, .18, TIM); flat(p, C, .12, WINP[1], 2); bar(p, cx - r * 1.2, cy, cx + r * 1.2, cy, .05, .12, .16, OLD); bar(p, cx, cy - r, cx, cy + r, .05, .12, .155, OLD)
    hook(p, -2.52); jetty(p, knees=(-2.80, 1.12, 2.80))
    quad(p, (-3, 2.80, .01), (3, 2.80, .01), (3, Q, .01), (-3, Q, .01), dim(STONE2, .8), keep=True)
    p.lathe([(.27, 0), (.33, .24), (.34, .40), (.33, .56), (.27, .80), (.24, .80), (.24, .76), (0, .76)], 9, [0x8d7a60, 0x7d6b54, 0x7d6b54, 0x8d7a60, 0x6b5a48, 0x6b5a48, 0x97856a], 2.05, 0, .52, ang=50); [p.lathe([(q + .012, v), (q + .012, v + .06)], 9, IRN, 2.05, 0, .52) for v, q in ((.13, .30), (.60, .325))]
    p.box(.72, .46, .50, 0x8d7a60, 1.38 - .02, 0, .48, bev=.02); [p.box(.76, .05, .54, 0x6b5a48, 1.36, v, .48, bev=0) for v in (.06, .34)]
@part('quayC', seed=223, reach=.45, gutter=.8, ground=True)                   # somebody lives here: door on the right, a wide window with a shelf, a bench under it
def _(p):
    footing(p, [(1.26, 2.40)]); doorstep(p, 1.83, 1.16); door(p, 1.83, 1.02, 2.06); hook(p, 2.62)
    plaster(p, 6, .60, Q, 0, [(1.26, 2.40, .5, 2.6), (-2.05, -.75, 1.35, 2.4), (-.02, .62, 1.45, 2.4)])
    def shelf(q): pot(q, -.42, .035, .30, .11, .17); pot(q, -.08, .035, .24, .09, .13, 0x8f8a78, 5, .20, (0x8a9a5c, 0x74885a)); q.lathe([(.07, 0), (.10, .10), (.055, .19), (.07, .23)], 6, 0x7d929a, .38, .035, .28, ang=60)
    window(p, -1.40, 1.34, 1.30, 1.12, .12, 'shelf', bars=(2, 1), dep=.60, put=shelf); window(p, .30, 1.48, .62, .92, .16, 'up')
    quoins(p, .62, 2.76); jetty(p, knees=(-2.80, .84, 2.80))
    p.box(1.9, .06, .40, RAW, -1.45, .42, .46, bev=.015); [p.slab([(-.17, 0), (.17, 0), (.12, .20), (.17, .42), (-.17, .42), (-.12, .20)], .07, OLD, -1.45 + s * .72, 0, .46, ry=math.pi / 2, bev=.010) for s in (-1, 1)]
    p.lathe([(.20, 0), (.26, .16), (.24, .34), (.20, .36), (.19, .30), (0, .28)], 8, [0xa8705a, 0xa8705a, 0x93604c, 0x93604c, 0x4a3f34], .42, 0, .44, ang=60); leafy(p, .42, .32, .44, .42, 9, droop=.5, w=.07)
# ------------------------------------------------------------------ upper floors
def edges(p, w=6.): front(p, w, .13, .12, TIM, 0, -.01, 0, .02); [front(p, .13, U - .12, .085, TIM, s * (w / 2 - .065), .12, 0, .02, sides='lr') for s in (-1, 1)]
@part('upA', seed=231, reach=.4, gutter=1)                                    # three windows with bowed heads; their shutters come down and are shelves
def _(p):
    edges(p); X = (-1.88, 0, 1.88); y, w, h = .86, 1.02, 1.24; clad(p, -2.87, 2.87, .12, U, 9)
    a = lambda q: (pot(q, -.26, .035, .28, .10, .15), pot(q, .22, .035, .30, .11, .13, 0x8f8a78, 5, .22, (0x8a9a5c, 0x74885a)))
    b = lambda q: (pot(q, .24, .035, .30, .10, .15, 0x7d929a, 6, .30, droop=1.3), q.box(.34, .10, .24, 0xcfc3a4, -.22, .035, .28, bev=0), q.box(.30, .07, .22, 0xa7b0a8, -.21, .135, .28, bev=0))
    window(p, X[0], y, w, h, .15, 'shelf', put=a); window(p, X[1], y, w, h, .15, 'up'); window(p, X[2], y, w, h, .15, 'shelf', put=b)
@part('upB', seed=232, reach=.4, gutter=1)                                    # the loft of a store: a loading door, a roller for the rope, a slit on either side
def _(p):
    edges(p); y, w, h = .24, 1.56, 1.98; X = (-1.90, 1.90); clad(p, -2.87, 2.87, .12, U, 9); I = arched(w, h, .11, 4); O = grow(I, .13); at = lambda P: [(a, y + b) for a, b in P]; ring(p, at(O), at(I), .0, .15, TIM); n = 6; t = lambda u: h - .11 * w * (2 * u / w) ** 2
    for i in range(n): a, b = lerp(-w / 2, w / 2, i / n), lerp(-w / 2, w / 2, (i + 1) / n); plate(p, at([(a + .008, .02), (b - .008, .02), (b - .008, t(b)), (a + .008, t(a))]), .03, .05, dim(T1(.95), [1., 1.08, .95, 1.04, .97, 1.1][i]), .012)
    for s in (-1, 1): bar(p, s * .70, y + .28, s * .06, y + 1.44, .10, .07, .105, T1(.74)); [front(p, .62, .08, .022, IRN, s * .43, y + v, .075, .006, sides='') for v in (.18, 1.46)]
    front(p, 1.96, .13, .28, OLD, 0, y - .10, 0, .025); p.push(0, y + .06, .29, 0, 0, math.pi / 2); p.cyl(.05, .05, 1.3, 6, RAW, 0, -.65, 0, bev=.008); p.pop()
    for x in X: window(p, x, .92, .62, 1.06, .16, 'up' if x > 0 else None, bars=(1, 2))
    for s in (-1, 1): front(p, .10, 2.05, .06, dim(OLD, 1.1), s * 1.02, .12, .03, .012, sides='lr')
@part('upC', seed=233, reach=.4, gutter=1)                                    # a room like the cabin in the stern of a ship: one long window that bows, over lapped boards
def _(p):
    edges(p); n = 6; a = 2.46; lo = lambda x: .90 - .16 * (1 - (x / a) ** 2); hi = lambda x: 2.02 + .20 * (1 - (x / a) ** 2); X = [lerp(-a, a, i / n) for i in range(n + 1)]; clad(p, -2.87, 2.87, .12, U, 9)
    for i in range(n): flat(p, [(X[i], lo(X[i])), (X[i + 1], lo(X[i + 1])), (X[i + 1], hi(X[i + 1])), (X[i], hi(X[i]))], .11, WINP[(i * 2) % 3], 2)
    band = lambda f, d0, d1, z0, z1, c: p.add([(x, f(x) + d, z) for x in X for d, z in ((d0, z0), (d0, z1), (d1, z1), (d1, z0))], [[i * 4 + k, (i + 1) * 4 + k, (i + 1) * 4 + k + 1, i * 4 + k + 1] for i in range(n) for k in range(3)], c, 25)
    band(lo, -.14, 0, .0, .26, TIM); band(hi, 0, .13, .0, .23, TIM)
    for i in range(n + 1): x = X[i]; front(p, .11 if 0 < i < n else .15, hi(x) - lo(x) + .04, .18 if i % 2 else .20, TIM if i % 2 == 0 else OLD, x, lo(x) - .02, 0, .018, sides='lr')
    for i in range(n): m = (X[i] + X[i + 1]) / 2; bar(p, X[i] + .05, lo(m) + .80, X[i + 1] - .05, lo(m) + .80, .04, .11, .15, OLD)
    for x in (-1.64, 0, 1.64): bracket(p, x, lo(x) - .13, .22, .34, 0, .10)
    for k, i in enumerate((1, 4)):                                           # two of the lights have shelves of their own
        m = (X[i] + X[i + 1]) / 2; y = lo(m) - .06; p.push(m, y, .26, .12); p.box(.78, .035, .40, T1(1), 0, 0, .20, bev=0); p.box(.68, .05, .06, T1(.75), 0, -.045, .30, bev=0); (pot(p, -.18, .035, .2, .09, .14), pot(p, .18, .035, .22, .08, .11, 0x8f8a78, 5, .2)) if k else pot(p, .1, .035, .2, .11, .15, 0x7d929a, 7, .30, droop=1.2); p.pop(); [p.tube([[m + s * .36, y - .02, .62], [m + s * .36, y + .62, .22]], .010, 3, CORD, cap=False) for s in (-1, 1)]
@part('upD', seed=234, reach=.4, gutter=1)                                    # two windows close to the middle: the floor of a corner house that has the bay
def _(p):
    edges(p); clad(p, -2.87, 2.87, .12, U, 9); window(p, -.92, .86, .92, 1.24, .15, 'shelf', put=lambda q: (pot(q, -.2, .035, .28, .10, .15, 0x7d929a, 5, .28), pot(q, .2, .035, .30, .09, .12))); window(p, .92, .86, .92, 1.24, .15, 'up')
# ------------------------------------------------------------------ sides, back
@part('sideQ', seed=241, reach=.5, gutter=.8, ground=True)                    # the side of the lowest floor, 9 m. A neighbour mostly hides it
def _(p):
    for i in range(6): front(p, 1.48, .52, .12 + p.j(.02), [STONE2, STONE1, dim(STONE2, 1.08)][i % 3], -3.75 + i * 1.5, 0, 0, .03, sides='tlr')
    plaster(p, 9, .5, Q, 0, []); quoins(p, .54, Q - .10, 4.5, 5, .06); front(p, 9, .14, .07, TIM, 0, Q - .14, 0, .015, sides='tb')
SL = 9 + J                                                                    # length of an upper floor
def flank(p, n=6): clad(p, -SL / 2 + .10, SL / 2 - .10, .10, U, n, 1, over=.05); front(p, SL + .20, .13, .10, TIM, 0, -.01, 0, .015); [front(p, .12, U - .10, .075, TIM, s * (SL / 2 - .06), .10, 0, .015, sides='lr') for s in (-1, 1)]
@part('sideU', seed=242, reach=.5, gutter=1)                                  # the side of an upper floor: 9.45 m, because of the jetty; its middle is .225 in front of the middle of the house
def _(p): flank(p)
@part('sideW', seed=243, reach=.5, gutter=1)                                  # the same with a window, for a side that stands free
def _(p): flank(p, 8); window(p, .6, .86, .84, 1.12, .15, 'shelf', put=lambda q: pot(q, .1, .035, .28, .10, .14)); window(p, -2.4, .95, .62, .92, .15, 'up')
@part('sideK', seed=246, reach=.45, gutter=.8, ground=True)                   # 3 m of a corner house's long side, behind the shop: a small window and a barrel. It carries the floor above like the front does
def _(p):
    footing(p, [], 3.); plaster(p, 3, .60, Q, 0, []); window(p, .1, 1.5, .70, .80, .14, 'up'); jetty3 = [-1.28, -.4, .4, 1.28]; front(p, 3., .20, .12, TIM, 0, Q - .44, 0, .02, sides='b'); [front(p, .19, .23, J + .05, OLD, u, Q - .245, 0, .03, sides='lrb') for u in jetty3]; p.add([(-1.5, Q - .015, 0), (1.5, Q - .015, 0), (1.5, Q - .015, J), (-1.5, Q - .015, J)], [[0, 1, 2, 3]], dim(TIM, .74), 10); bracket(p, 1.28, Q - .245, J - .03, .74)
    for i in range(5): a, b = lerp(.62, 2.76, i / 5), lerp(.62, 2.76, (i + 1) / 5); w = .27 if i % 2 else .44; front(p, w, b - a - .015, .08, dim(STONE1, [1, .93, 1.06][i % 3]), 1.5 - w / 2, a, 0, .03, sides='')
@part('sideKU', seed=247, reach=.5, gutter=1)                                 # 3.45 m of its upper side
def _(p): w = 3.45; clad(p, -w / 2, w / 2 - .1, .10, U, 7, 0, over=.045); front(p, w + .1, .13, .12, TIM, .05, -.01, 0, .015); front(p, .12, U - .10, .085, TIM, w / 2 - .06, .10, 0, .015, sides='lr'); window(p, -.1, .92, .62, 1.02, .15, None, bars=(1, 2))
@part('underK', seed=248, reach=.4, gutter=1)                                 # under its corner: a knee that runs out from the edge of the wall. Origin: that edge, y = the floor above
def _(p): p.add([(0, -.015, 0), (J, -.015, 0), (J, -.015, J), (0, -.015, J)], [[0, 1, 2, 3]], dim(TIM, .74), 10); p.push(0, 0, 0, 0, math.pi / 4); front(p, .20, .23, J * 1.41 + .03, OLD, 0, -.245, 0, .03, sides='lrb'); bracket(p, 0, -.245, J * 1.36, 1.0, 0, .15); p.pop()
@part('backQ', seed=244, reach=.5, gutter=.8, ground=True)                    # the back, towards the alley: a door for the kitchen, a small window, a rain butt
def _(p):
    footing(p, [(-1.7, -.66)]); doorstep(p, -1.18, 1.0); door(p, -1.18, .92, 1.9, col=0x6b5a48, port=False); plaster(p, 6, .60, Q, 0, [(-1.7, -.66, .5, 2.4), (.7, 1.5, 1.5, 2.3)]); window(p, 1.1, 1.52, .70, .72, .12, None, bars=(1, 1)); quoins(p, .62, Q - .12, 3, 5, .06); front(p, 6, .14, .08, TIM, 0, Q - .14, 0, .02, sides='tb')
    p.lathe([(.30, 0), (.36, .5), (.31, 1.0), (.28, 1.0), (.28, .9), (0, .9)], 8, [0x6b5a48, 0x766450, 0x5a4b3c, 0x5a4b3c, 0x7f9a9c], 2.4, 0, .46, ang=50)
@part('backU', seed=245, reach=.5, gutter=1)
def _(p): edges(p); clad(p, -2.87, 2.87, .12, U, 7); window(p, -1.4, .92, .66, 1.0, .14, None, bars=(1, 0)); window(p, 1.4, .92, .66, 1.0, .14, 'up', bars=(0, 0))
# ------------------------------------------------------------------ the roof is a hull turned over
KEEL = [(0, 1.), (.05, .875), (.13, .765), (.26, .68), (.42, .605), (.58, .495), (.72, .35), (.84, .19), (.93, .07), (1., .01)]
ROWS = [0, .055, .14, .26, .39, .51, .62, .72, .82, .91, 1.]
def hull(s):
    """Height of the roof, 0..1, at s = 0 (keel) .. 1 (eave)."""
    s = min(1, abs(s))
    for (a, u), (b, v) in zip(KEEL, KEEL[1:]):
        if s <= b: return lerp(u, v, (s - a) / (b - a))
def strakes(p, half, h, z0, z1, n, lay=1.7, y=.0, side=(-1, 1), pale=.05):
    """The planks of the hull, laid lengthwise (along z) in n rows from eave to keel, each over the one below."""
    S = ROWS; n = len(S) - 1
    for s in side:
        for k in range(n):
            a, b = S[k + 1], S[k]; xa, xb = a * half, b * half; ya, yb = hull(a) * h, hull(b) * h; d = np.array([xa - xb, ya - yb]); d /= np.linalg.norm(d); nn = np.array([-d[1], d[0]]); L = z1 - z0; m = max(2, round(L / lay)); off = (k * .37) % 1 * lay; cut = [z0] + [z0 + off + i * L / m + p.j(.18) for i in range(m) if .35 < off + i * L / m < L - .35] + [z1]
            for u, v in zip(cut, cut[1:]):
                q = p.r.random(); c = 0x7c766a if q < pale else 0x6a6660 if q < pale * 2.2 else dim(ROOF, [.90, 1.0, 1.10, .96, 1.16][int(p.r.random() * 5)]); e = .055 + .018 * p.r.random(); lo, hi = (xa + d[0] * .05 + nn[0] * e, ya + d[1] * .05 + nn[1] * e), (xb + nn[0] * .012, yb + nn[1] * .012); lb = (xa + d[0] * .05 + nn[0] * .0, ya + d[1] * .05); g = .010
                V = [(s * lo[0], y + lo[1], u + g), (s * lo[0], y + lo[1], v - g), (s * hi[0], y + hi[1], v - g), (s * hi[0], y + hi[1], u + g), (s * lb[0], y + lb[1], u + g), (s * lb[0], y + lb[1], v - g)]; F = [[1, 0, 3, 2], [0, 1, 5, 4]] if s > 0 else [[0, 1, 2, 3], [1, 0, 4, 5]]; p.add(V, F, c, 10)
        P = [(x * half, hull(x) * h) for x, _ in KEEL]; V = [(s * a, y + b - .02, z) for z in (z0 + .01, z1 - .01) for a, b in P]; m = len(P); F = [[i, i + 1, i + 1 + m, i + m] for i in range(m - 1)]; p.add(V, [f[::-1] for f in F] if s > 0 else F, dim(ROOF, .62), 30, keep=True)                              # a dark skin under them, so no joint shows the sky
def stem(p, half, h, z, col=TIM, w=.26, th=.12, out=1.02, y=0.): # the two bent boards along the edge of a gable meet like the planks of a bow
    n = len(KEEL); O = [(x * half * out, hull(x) * h + .075) for x, _ in KEEL]; I = [(a - w * .62 * min(1, i / 3 + .25) * (.55 if i > 5 else 1), max(b - w * (.95 if i < 5 else .75), -.17)) for i, (a, b) in enumerate(O)]; I[0] = (0, O[0][1] - w * 1.1)
    for s in (-1, 1):
        V = [(s * a, y + b, z + q) for q in (th, 0) for a, b in O + I]; m = 2 * n; F = []
        for i in range(n - 1): F += [[i + n, i + 1 + n, i + 1, i], [m + i, m + i + 1, m + i + 1 + n, m + i + n], [i, i + 1, m + i + 1, m + i], [i + n + 1, i + n, m + i + n, m + i + n + 1]]
        F += [[n - 1, 2 * n - 1, m + 2 * n - 1, m + n - 1]]; F = F if s > 0 else [f[::-1] for f in F]; p.add(V, F, col, 30)
def soffit(p, half, h, z0, z1, col=0x5d4f40, y=0.): # boards under the part that stands out
    P = [(x * half * .985, hull(x) * h - .10) for x, _ in KEEL]; m = len(P)
    for s in (-1, 1): V = [(s * a, y + b, z) for z in (z0, z1) for a, b in P]; F = [[i, i + 1, i + 1 + m, i + m] for i in range(m - 1)]; p.add(V, F if s > 0 else [f[::-1] for f in F], [dim(col, .92 if i % 2 else 1.06) for i in range(m - 1)], 20)
RG = (3.32, 2.3)                                                              # half the width and the height of the roof whose keel points at the water
def gable(p, z, half, h, w, face, back=False): # the end wall under that roof: lapped boards, cut to its line
    top = lambda x: hull(x / half) * h - .10; n = 7; p.push(0, 0, z, 0, 0 if face > 0 else math.pi)
    P = [(x * half, top(x * half)) for x, _ in KEEL if x * half < w] + [(w, top(w))]; A = [(w, 0)] + P[::-1] + [(-a, b) for a, b in P[1:]] + [(-w, 0)]; flat(p, A, 0, T0(.6), keep=True); H = top(0)
    wide = lambda y: max([a for a, b in zip([i / 60 * w for i in range(61)], [top(i / 60 * w) for i in range(61)]) if b >= y] or [0.])
    for i in range(n):
        a, b = H * i / n, H * (i + 1) / n; u, v = wide(a) , wide(b); c = T0([.95, 1., 1.05, .98, 1.02][int(p.r.random() * 5)])
        if u > .05: p.add([(-u, a - (.03 if i else 0), .05), (u, a - (.03 if i else 0), .05), (v, b, .008), (-v, b, .008), (-u, a - .03, 0), (u, a - .03, 0)], [[0, 1, 2, 3], [4, 5, 1, 0]], [c, dim(c, .62)], 15, 0, True)
    front(p, 2 * w + .04, .15, .13, TIM, 0, -.03, 0, .02, sides='tb')
    if not back: r = .40; cy = .78; C = [(math.cos(i / 10 * TAU) * r * 1.25, cy + math.sin(i / 10 * TAU) * r) for i in range(10)]; ring(p, grow(C, .13), C, .02, .12, TIM); flat(p, C, .055, WINP[2], 2); bar(p, 0, cy - r, 0, cy + r, .05, .055, .09, OLD); bar(p, -r * 1.25, cy, r * 1.25, cy, .05, .055, .085, OLD)
    p.pop()
def keelbeam(p, z0, z1, h, y=0.): # the keel is on top. Where it ends stands a cup (ridge)
    n = max(2, round((z1 - z0) / 2.6))
    for i in range(n): a, b = lerp(z0, z1, i / n), lerp(z0, z1, (i + 1) / n); p.add([(-.15, y + h - .05, a), (.15, y + h - .05, a), (.11, y + h + .17, a), (-.11, y + h + .17, a), (-.15, y + h - .05, b - .015), (.15, y + h - .05, b - .015), (.11, y + h + .17, b - .015), (-.11, y + h + .17, b - .015)], [[1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [0, 3, 2, 1], [4, 5, 6, 7]], dim(0x5a5048, [.92, 1.05, .98][i % 3]), 20)
@part('roofG', seed=251, reach=.5, gutter=1, ao=.8)                           # keel towards the water: 6.6 wide, from z = -4.95 to 5.85; y = 0 is the top of the wall. The front wall under it stands at 4.95
def _(p):
    half, h = RG; strakes(p, half, h, -4.95, 5.85, 9, 2.0); stem(p, half, h, 5.80); stem(p, half, h, -5.02, th=.09); soffit(p, half, h, 4.90, 5.82); soffit(p, half, h, -4.95, -4.45); gable(p, 4.95, half, h, 2.98, 1); gable(p, -4.5, half, h, 2.98, -1, True); keelbeam(p, -5.02, 5.92, h)
    for s in (-1, 1): p.add([(s * 2.95, -.02, -4.5), (s * 2.95, -.02, 4.95), (s * 3.34, -.05, 4.95), (s * 3.34, -.05, -4.5)], [[0, 1, 2, 3]] if s < 0 else [[3, 2, 1, 0]], 0x4f4336, 10)
RE = (5.45, 2.3, .225)
@part('roofE', seed=252, reach=.5, gutter=1, ao=.8)                           # keel along the quay: 6.3 wide, from z = -5.2 to 5.5; eave with rafter ends over the street
def _(p):
    half, h, zm = RE; p.push(0, 0, zm, 0, math.pi / 2); strakes(p, half, h, -3.12, 3.12, 11, 2.1); stem(p, half, h, 3.06, w=.24, th=.10); stem(p, half, h, -3.16, w=.24, th=.10)
    for f in (1, -1): # its two ends: plaster up to the planks
        P = [(x * half, hull(x) * h - .08) for x, _ in KEEL if x * half < SL / 2] + [(SL / 2, hull(SL / 2 / half) * h - .08)]; A = [(-a, b) for a, b in P[::-1]] + P[1:]; A = [(SL / 2, 0)] + A[::-1] + [(-SL / 2, 0)]; A = A if poly(A) > 0 else A[::-1]; p.push(0, 0, f * 2.98, 0, 0 if f > 0 else math.pi); flat(p, A, 0, T0(.97), keep=True); front(p, SL, .14, .06, TIM, 0, 0, 0, .02, sides='tb'); p.pop()
    keelbeam(p, -3.2, 3.2, h); p.pop()
    for f, z in ((1, 4.95), (-1, -4.5)):
        e = zm + f * half; ye = lambda zz: hull((zz - zm) / half) * h - .09; zz = [z - f * .1, lerp(z, e, .55), e - f * .02]; V = [(x, ye(q), q) for q in zz for x in (-3.1, 3.1)]; F = [[0, 1, 3, 2], [2, 3, 5, 4]]; p.add(V, F if f > 0 else [q[::-1] for q in F], 0x5d4f40, 20)
        for i in range(7 if f > 0 else 4): x = -2.8 + i * 5.6 / (6 if f > 0 else 3); p.add([(x + a, b, c) for a in (-.07, .07) for b, c in ((ye(z) - .17, z), (ye(e - f * .10) - .10, e - f * .12), (ye(e - f * .10) + .02, e - f * .12), (ye(z) + .02, z))], [[0, 3, 2, 1], [4, 5, 6, 7], [1, 2, 6, 5], [0, 1, 5, 4]] if f > 0 else [[0, 1, 2, 3], [7, 6, 5, 4], [5, 6, 2, 1], [4, 5, 1, 0]], OLD, 15)
        front(p, 6, .24, .10, TIM, 0, -.04, z, .02, sides='b') if f > 0 else None; quad(p, *[(a, b, z + f * .01) for a, b in (((-3, 0), (3, 0), (3, ye(z)), (-3, ye(z))) if f > 0 else ((3, 0), (-3, 0), (-3, ye(z)), (3, ye(z))))], T0(.9))
# ------------------------------------------------------------------ what is hung on them
@part('bay', seed=261, reach=.45, gutter=1)                                   # goes on the corner of an upper floor: its origin is that corner. A window looks along the quay both ways. Under it the bow of a boat, over it a little hull of its own; from y = -1.1 to 4.3
def _(p):
    r, a0 = 1.18, math.radians(22.5); p.push(-.22, 0, -.22); p.lathe([(.10, -1.12), (.34, -.98), (.66, -.62), (.95, -.22), (r + .02, 0), (r + .02, .10), (r - .05, .10)], 8, [OLD, TIM, dim(TIM, 1.12), TIM, OLD, OLD], a0=a0, ang=25)
    ap = r * math.cos(a0); wd = 2 * r * math.sin(a0)
    for k in range(-1, 4): # five of the eight sides stand free; three have a window
        p.push(0, 0, 0, 0, k * math.pi / 4); p.push(0, 0, ap - .06); n = 3 if 0 <= k <= 2 else 4; clad(p, -wd / 2 + .02, wd / 2 - .02, .10, .86, 3, 0) if 0 <= k <= 2 else clad(p, -wd / 2 + .02, wd / 2 - .02, .10, U, 8, 0)
        if 0 <= k <= 2:
            clad(p, -wd / 2 + .02, wd / 2 - .02, 2.14, U, 2, 0); I = arched(wd - .20, 1.24, .12, 4); I = [(a, b + .90) for a, b in I]; ring(p, [(wd / 2 - .02 if a > 0 else -wd / 2 + .02, .82 if b < 1 else 2.22) for a, b in I[:2]] + [(wd / 2 - .02, 2.22), (.15, 2.22), (0, 2.22), (-.15, 2.22), (-wd / 2 + .02, 2.22)], I, .0, .09, TIM); flat(p, I, .015, WINP[k], 2); bar(p, 0, .90, 0, 2.12, .045, .015, .05, OLD); bar(p, -.33, 1.62, .33, 1.62, .045, .015, .045, OLD); front(p, wd + .06, .10, .16, TIM, 0, .78, 0, .015)
        p.pop(); p.pop()
        a = k * math.pi / 4 + a0; p.push(math.sin(a) * (r - .03), .10, math.cos(a) * (r - .03), 0, a); p.box(.11, U - .06, .11, TIM, 0, 0, 0, bev=.0); p.pop()
    p.lathe([(r + .22, U - .06), (r + .24, U + .02), (r + .06, U + .34), (.92, U + .66), (.62, U + .86), (.34, U + 1.04), (.16, U + 1.34), (.07, U + 1.72), (0, U + 1.74)], 8, [OLD, dim(ROOF, 1.05), ROOF, dim(ROOF, 1.1), dim(ROOF, .95), ROOF, ROOF, OLD], a0=a0, ang=20); p.lathe([(r - .1, U - .02), (r + .22, U - .06)], 8, 0x5d4f40, a0=a0, ang=20); p.pop()
@part('gallery', seed=262, reach=.4, gutter=1)                                # 6 x 2.6 x 1, on an upper front at its floor. It is the side of a boat and hangs like one, from three davits; plants grow in holes in its floor and hang below it
def _(p):
    n = 8; X = [lerp(-2.92, 2.92, i / n) for i in range(n + 1)]; e = lambda x: abs(x / 2.92) ** 2.4; out = lambda x, y: .98 - .30 * e(x) - .10 * (1 - y); top = lambda x: .50 + .16 * e(x); gun = lambda x: .90 + .16 * e(x); m = 2
    for i, L in enumerate((5.76, 5.76, 5.4, 3.5)): p.box(L, .05, .19, [0x7a6852, 0x85735c, 0x6f5f4b, 0x7f6e58][i], 0, -.02, .10 + i * .195, bev=0)
    for k in range(m):
        c = [T1(.94), T1(1.06)][k]; L = [[(x, lerp(-.06, top(x), (k + q) / m) - (.03 if q == 0 else 0), out(x, (k + q) / m * .6) + (.03 if q == 0 else 0)) for q in (0, 1)] for x in X]
        for i in range(n): a, b, d, f = L[i][0], L[i + 1][0], L[i + 1][1], L[i][1]; p.add([a, b, d, f, *[(q[0], q[1], q[2] - .05) for q in (a, b, d, f)]], [[0, 1, 2, 3], [7, 6, 5, 4], [4, 5, 1, 0], [3, 2, 6, 7]] if k else [[0, 1, 2, 3], [7, 6, 5, 4], [4, 5, 1, 0]], [c, dim(c, .8), dim(c, .6), c][:4 if k else 3], 15)
    p.tube([[x, gun(x), out(x, 1) - .01] for x in X], .05, 5, TIM); [p.beam([x * .985, top(x) - .05, out(x, .6) - .03], [x * .985, gun(x), out(x, 1) - .02], .06, TIM, bev=0) for x in X]
    for s in (-1, 1):
        p.tube([[s * 2.92, 1.06, .02], [s * 2.92, 1.06, .68]], .04, 5, TIM); q = T1(.96)
        p.add([(s * 2.92, -.04, .02), (s * 2.92, -.04, .60), (s * 2.92, .66, .64), (s * 2.92, .66, .02)], [[0, 1, 2, 3], [3, 2, 1, 0]], q, 10)
    for x in (-2.62, 0, 2.62): # the arms
        P = [(.0, 1.62), (.12, 1.62), (.17, 2.05), (.36, 2.30), (.66, 2.40), (.98, 2.36), (1.0, 2.46), (.66, 2.54), (.28, 2.44), (.04, 2.16), (.0, 2.10)]; p.push(x, 0, 0, 0, -math.pi / 2); p.slab(P, .11, TIM, bev=0); p.pop(); z = out(x, 1) - .02; p.tube([[x, 2.38, .92], [x, gun(x) + .04, z]], .016, 4, CORD, cap=False); p.box(.09, .13, .07, OLD, x, 2.22, .92, bev=0); p.tube([[x, 2.30, .90], [x, .0, .30]], .013, 3, CORD, cap=False)
    for i, x in enumerate((-2.1, -1.15, .75, 1.9)): # pots stand in the holes
        p.lathe([(.10, -.16), (.15, .16), (.12, .16), (0, .12)], 6, [0xa8705a, 0xa8705a, 0x4a3f34], x, 0, .50, ang=60); leafy(p, x, -.08, .50, .40, 11, (0x6f8658, 0x7f9660, 0x5d744c), 1.7, .085); leafy(p, x, .16, .50, .28, 6, (0x7f9660, 0x8a9a5c), .3, .075)
@part('hoist', seed=263, reach=.3, gutter=1)                                  # .3 x .6 x 2.4: out of the wall at z = 0 along +z. It ends in a wooden fist that holds the rope
def _(p):
    p.box(.20, .24, 1.62, TIM, 0, -.12, .74, bev=.02); p.box(.24, .09, .5, OLD, 0, .12, .25, bev=.015); bracket(p, 0, -.12, .52, .50, 0, .12)
    p.push(0, 0, 1.56); p.box(.17, .20, .16, dim(TIM, 1.1), 0, -.10, .04, bev=.02); p.box(.27, .27, .20, 0x8d7a60, 0, -.135, .20, bev=.05)
    for i in range(4): p.box(.075, .25, .14, [0x937f64, 0x8a775d][i % 2], -.105 + i * .07, -.125 + .008 * (i in (1, 2)), .33, bev=.030); 
    p.push(.13, -.03, .24, .2, 0, .5); p.box(.075, .075, .24, 0x937f64, 0, -.06, .06, bev=.028); p.pop(); p.pop()
    p.tube([[0, .10, 1.83], [0, -.20, 1.83], [0, -1.5, 1.85]], .018, 5, CORD, cap=False); p.tube([[0, -1.48, 1.85], [0, -1.60, 1.85], [.07, -1.70, 1.85], [.13, -1.62, 1.85], [.11, -1.56, 1.85]], [.02, .024, .024, .018, .008], 5, IRN); p.tube([[0, .13, 1.80], [0, .16, .9], [0, .13, .1]], .016, 4, CORD, cap=False)
@part('ridge', seed=264, reach=.3, gutter=1)                                  # the end of a keel: a cup that is tipped forward. It fills in the rain, tips and drips; swallows drink from it. y = 0 is the top of the keel, it leans out along +z
def _(p):
    p.tube([[0, -.10, -.42], [0, .10, -.12], [0, .34, .03], [0, .50, .16]], [.13, .12, .085, .07], 6, 0x5a5048); p.push(0, .52, .22, .62); p.lathe([(.05, -.10), (.20, -.02), (.31, .16), (.34, .34), (.30, .34), (.26, .18), (0, .10)], 10, [0x5f5a56, 0x6a6560, 0x74706a, BRASS, 0x4a4744, 0x86a3a6], ang=45); p.pop(); p.box(.34, .12, .34, OLD, 0, -.12, -.30, bev=.03)
@part('chimney', seed=265, reach=.35, gutter=1)                               # 1 x 2.2 x 1 with .6 to stand in the roof; three pots, the middle one tallest
def _(p):
    for i in range(4): c = .02 * (i % 2); p.box(.96 - c, .33, .60 - c, [STONE1, STONE2, dim(STONE1, .92), dim(STONE2, 1.1)][i], 0, -.60 + i * .34, 0, bev=.028)
    p.box(1.06, .10, .70, STONE1, 0, .76, 0, bev=.03)
    for x, h, q in ((-.31, .44, .13), (0, .78, .15), (.31, .54, .125)): p.lathe([(q, 0), (q * .86, h * .62), (q * 1.12, h * .90), (q * 1.08, h), (0, h - .05)], 7, [0xa07460, 0xa67a65, 0x8a6250, 0x2f2b28], x, .84, 0, ang=45)
