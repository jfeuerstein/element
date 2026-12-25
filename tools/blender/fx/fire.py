"""Fire: the thrown body (a loop), what is left of it between the hand and the one it struck, the burst, and what it does to a wall or the ground.  blender -b --factory-startup --python fire.py -- [throw] [trail] [burst] [wall] [ground] [stand]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
W = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []; want = lambda n: not W or n in W
TAU = 2 * math.pi; GA = 2.39996
def sway(F, amp, t, f=1., seed=0.):
    """A slow wave that runs back along the body and comes round again after one loop, and small unevenness that stays with it."""
    X, Y, Z = np.meshgrid(*F.ax, indexing='ij'); p = -TAU * t; k = np.clip((-Z - .35) / .6, 0, 1); n = [noise(F, (3.2, 3.2, 2.0), seed + q) for q in (1, 2)]
    F.warp = [amp * k * np.sin(Z * 4.4 * f + p + seed) + .035 * n[0] * (.4 + k), amp * k * np.cos(Z * 3.7 * f + p + 1.3 + seed) + .035 * n[1] * (.4 + k), .03 * np.sin(X * 9 + p) * k]
def polar(r, a, z): return (r * math.cos(a), r * math.sin(a), z)
def throw(t):
    F = Field([-.95, -.95, -2.75], [.95, .95, .10], .03); sway(F, .055, t); k = .05
    F.ball((0, 0, -.47), .43, 0, (1, 1, 1.06))
    for i, (r0, r, z) in enumerate(((.20, .33, -.78), (.25, .25, -.98))): a = TAU * t + i * 2.6; F.ball(polar(r0, a, z), r, .07)
    zz = np.linspace(-.6, -2.45, 16); u = (-zz - .6) / 1.85; F.tube([(0, 0, z) for z in zz], (.33 * (1 - u) ** .9 + .070) + .035 * np.sin(u * 13 - TAU * t) * (1 - u), .09)
    # licks are born at the shoulder of the ball, swell, peel off and go out behind it: three long ones, the rest short, so no two sides are alike
    for i in range(9):
        q = (t + i * .1111 + .37 * (i % 2)) % 1; a = i * GA + .5 * q; big = i % 3 == 0; g = math.sin(math.pi * min(1, q * 1.05 + .16)); z0 = -.34 - (.80 if big else .60) * q; L = (1.25 if big else .62 + .35 * h(i, 3)) * (.45 + .75 * g); r0 = .39 * (1 - .40 * q); out = (.34 if big else .22) + .12 * h(i, 5)
        F.lick(polar(r0, a, z0), polar(r0 + out, a + .20, z0 - L * .42), polar(r0 * .7 + .14 + .22 * h(i, 7), a + .60, z0 - L), ((.115 if big else .070) + .035 * h(i, 9)) * (.55 + .5 * g), .06, .26, root=.75, flat=.7, side=polar(1, a, 0), n=18)
    for i in range(5): # scraps that have come loose
        q = (t + i * .2) % 1; a = i * 1.9 + .4; z0 = -1.15 - 1.1 * q; F.lick(polar(.32 + .10 * q, a, z0), polar(.42 + .1 * q, a + .15, z0 - .16), polar(.30 + .1 * q, a + .3, z0 - .42), .050 * (1 - .6 * q), .02, .4)
    return mesh(F, 2000, paint=lambda P, N, th: inlay(F, P, th, (.10, .10, -.36), .25, .56, .8, tongues(P, TAU * t / 5, 3 + round(t * 6), .10 * (t * 3 % 1))))
def heat(F, P, th, H, r, base=.24, thick=.42, hot=.60, cre=.62):
    """The first painted value, how hot it is there: near white round the point H, which is never the middle, yellow where the body is thick, orange in every groove between two flames."""
    return base + thick * th + hot * np.exp(-((P - np.array(H)) ** 2).sum(1) / r ** 2) - cre * np.maximum(F.crease, .4 * F.seam)
# the tongues inside the thrown body: angle round it, where each sets out and ends along it, half its width at the fattest, how far it winds. Long and short, or it is a beach ball
INNER = ((.35, -.10, -1.95, .20, .55), (2.05, -.22, -1.35, .15, .75), (3.75, -.05, -2.20, .19, .45), (5.10, -.30, -1.55, .16, .80), (1.20, -.95, -2.10, .09, .50))
def tongues(P, turn, seed, slip=0.):
    """How far inside one of the inner tongues a point is, in metres: above nought in it, below in the cooler flame between two of them. They start round at the nose and run out to a point, and their edges flicker."""
    a = np.arctan2(P[:, 1], P[:, 0]); r = np.hypot(P[:, 0], P[:, 1]); o = np.full(len(P), -9.); n = flow(P, (5.5, 5.5, 2.4), seed) - .5
    for a0, z0, z1, w, tw in INNER:
        u = np.clip((P[:, 2] - (z0 - slip)) / (z1 - z0), 0, 1); d = np.abs((a - a0 - turn - tw * u * 1.6 - .9 * n + math.pi) % TAU - math.pi) * r; o = np.maximum(o, w * np.sin(np.pi * np.clip(u * .86 + .14, 0, 1) ** .62) ** .8 - d - .05 * (u >= 1) - np.maximum(0, P[:, 2] - z0) * .5)
    return o
def inlay(F, P, th, H, r, hot, back, d, cre=.62):
    """The two painted values of the thrown body: pale at one point near the nose, yellow in the tongues, a whole tone cooler between them, cooler again towards the tail."""
    return heat(F, P, th, H, r, .13, .46, hot, cre) + np.clip(d / .05, -1.6, 1) * .13 - .20 * np.clip((-P[:, 2] - back) / 1.5, 0, 1), np.clip(.5 + d / .34, 0, 1)
def trail(n):
    """What lies between the hand (z -2.4) and the one it struck (z 0) once the head has broken: a ribbon that is let go at the hand, tears and runs in after it."""
    t = n / 5; F = Field([-.75, -.75, -2.75], [.75, .75, .45], .028); sway(F, .05 + .05 * t, .15 + t * .45); z0 = [-2.45, -2.25, -1.85, -1.55, -1.2, -.85][n]
    if n < 3:
        zz = np.linspace(.05, z0, 18); u = np.linspace(0, 1, 18); w = [.30, .27, .21][n]; F.tube([(0, 0, z) for z in zz], w * np.clip(1 - u, 0, 1) ** .62 * (1 + (.16 + .12 * n) * np.sin(u * 15 - n * 1.9)) + [.075, .06, .012][n], 0)
        for i in range(9): a = i * GA + n * .3; g = 1 - .22 * n; L = .55 + .6 * h(i, 22); z = -.10 - (abs(z0) - L - .30) * ((i + h(i, 21)) / 9); F.lick(polar(w * .55, a, z), polar(w + .20 + .06 * n, a + .3, z - L * .4), polar(w * .8 + .16 * h(i, 23) + .05 * n, a + .7, z - L), (.065 + .045 * h(i, 24)) * g, .05, .28, root=.75, flat=.75, side=polar(1, a, 0))
        if n == 2:
            for i in range(3): F.ball(polar(.12, i * 2.1, -.45 - .5 * i), .10, .06, (1, 1, 2.2), cut=True)
    else: # what is left runs in after the head: a few long hooks, each with a thinner one beside it
        for i, (z, a, r, l, w, c) in enumerate(((-.62, .5, .10, .95, .090, 1.5), (-.95, 2.7, .16, .70, .070, -1.7), (-.40, 4.3, .18, .60, .060, 1.9), (-1.35, 1.6, .12, .55, .055, 1.4), (-.10, 3.5, .14, .45, .050, -2.0))):
            if i > [0, 0, 0, 4, 3, 1][n]: continue
            g = [0, 0, 0, 1, .78, .50][n]; r += .06 * (n - 3); A = np.array(polar(r, a, max(z, z0 + .1) + .12 * (n - 3))); D = np.array((.10 * math.cos(a), .10 * math.sin(a) + .06 * (n - 3), -1.)); sd = np.array(polar(1, a + .9, 0)); F.hook(A, D, sd, l * [0, 0, 0, 1.15, 1, .8][n], w * g, c, .03, .30, .15, .8, 1.8); F.hook(A + sd * w * 1.3 + (0, 0, -.10), D, sd, l * .55, w * g * .5, c * 1.2, .03, .35, .1, .8)
    P0 = (.05, .06, [-.30, -.32, -.38, -.5, -.5, -.4][n]); return mesh(F, [1500, 1500, 1500, 1200, 900, 500][n], paint=lambda P, N, th: inlay(F, P, th, P0, .36, .74 - .07 * n, .7, tongues(P, .5 * n, 11 + n, -.34)) if n < 3 else (heat(F, P, th, P0, .32, .15, .46, .50 - .06 * n) - .22 * np.clip((-P[:, 2] - .7) / 1.6, 0, 1), flow(P + (0, 0, .3 * n), (4.6, 4.6, .9), 5)))
def strokes(P, c0):
    """Strokes that run outward from the middle, bent the way the tongues lean."""
    c = P - c0; r = np.linalg.norm(c, axis=1, keepdims=True); d = c / np.maximum(r, 1e-3); a = -.7 * r[:, 0]; d = np.stack([d[:, 0] * np.cos(a) - d[:, 1] * np.sin(a), d[:, 0] * np.sin(a) + d[:, 1] * np.cos(a), d[:, 2]], 1); return flow(d * 2.9 + r * (.25, .35, .3), 1., 7)
# the flames of the burst: angle round the blow, how far they lean along it (0 straight out, 1.57 straight on), length, width, how much they turn upward. Flames rise, so whichever way one sets out it bends up; nothing is spaced evenly, or it is a star
# one leads, over the middle; the others are shorter by a third each time and all of them lean on with the blow. Two tall ones left and right are a pair of wings from behind
BIG = ((1.80, .72, 1.50, .270, -.7), (1.02, .95, .72, .200, .8), (2.72, .85, .98, .210, -1.3), (.34, .95, .74, .190, 1.3), (3.50, .90, .62, .165, -1.6))
MID = ((-.55, .60, .72, .150, 1.9), (2.35, .55, .66, .125, -1.1), (1.38, .50, .74, .130, .9), (1.75, 1.10, .90, .150, -.8), (-.05, 1.00, .66, .135, 1.5), (4.05, .70, .62, .130, -2.0), (5.15, .85, .54, .120, 2.1), (2.25, 1.05, .80, .135, -1.0), (.75, 1.20, .72, .130, .8))
RIM = ((1.90, .20, .62, .072), (2.50, .35, .74, .080), (1.20, .30, .58, .066), (.35, .30, .66, .074), (3.05, .45, .56, .064), (.85, .70, .70, .070), (-.15, .25, .50, .056), (3.65, .25, .52, .060), (1.60, .60, .80, .078), (-.95, .40, .42, .050), (2.25, 1.00, .60, .062), (4.60, .30, .40, .048))
LOOSE = ((2.35, .35, 1.10, .42, .060), (1.32, .25, 1.18, .34, .046), (.50, .45, 1.12, .46, .058), (2.95, .30, 1.05, .30, .042), (1.78, .75, 1.30, .38, .050), (.10, .60, 1.05, .28, .038), (3.75, .50, .95, .26, .036))
# where one sees through between them: lines in the plane across the blow, from near the middle out past the rim, and how wide they open
GAPS = (((.22, .34), (.40, .75), (.24, 1.40), .075), ((-.16, .46), (-.10, .85), (-.36, 1.30), .055), ((-.40, .06), (-.80, .12), (-1.25, .62), .070), ((.42, -.06), (.86, -.12), (1.30, .30), .065), ((-.24, -.40), (-.60, -.62), (-1.1, -.52), .055), ((.26, -.36), (.52, -.72), (.80, -1.1), .045))
def aim(a, t, phi):
    d = np.array((math.cos(a) * math.cos(t), math.sin(a) * math.cos(t), math.sin(t))); tn = np.array((-math.sin(a), math.cos(a), 0)); return d, tn * math.cos(phi) + np.cross(d, tn) * math.sin(phi)
def burst(n):
    """It breaks on somebody who stands at the origin, facing the blow (which goes along z): one hot mass behind them that is driven on by the blow, throws long flames which curl over, and is torn to hooks that go on the way they were going."""
    F = Field([-1.80, -1.30, -1.05], [1.80, 2.25, 2.45], .042); g = .05 + .02 * n; F.seams(); F.warp = [g * noise(F, 2.1, 11 + q, (0, -.35 * n, 0)) + .035 * noise(F, 4.8, 21 + q, (0, -.7 * n, 0)) for q in range(3)]
    e = [.66, 1.0, 1.12, 1.18, 1.22, 1.25, 1.3, 1.35][n]; lift = [0, 0, .03, .08, .15, .24, .33, .42][n]; go = [0, 0, .02, .08, .16, 0, 0, 0][n]; s = [.92, .90, .88, .78, .50, 0, 0, 0][n]; G = [.42, .98, 1.12, 1.20, 1.26, 0, 0, 0][n]; K = [.9, 1, .96, .80, .58, 0, 0, 0][n]; c0 = np.array((0, .14 + lift, .30 * e + go)); H = c0 + np.array((.20, .16, .22)) * e
    up = np.array((0, 1., 0)); turn = lambda D, c: up if D[1] < .5 else np.array((-D[1], D[0], 0)) * (1 if c > 0 else -1) # what sets out sideways turns upward, what sets out upward bends over to one side
    if n < 5:
        for (x, y, z), r in (((.06, -.02, .14), .46), ((-.38, -.16, .10), .27), ((.38, .12, .30), .34), ((-.14, .40, .26), .33), ((.10, -.34, .34), .30), ((-.04, .06, .60), .32)): F.ball(c0 + np.array((x, y, z)) * e, r * s, .04, (1, .95, 1.1))
        for i, (a, t, l, w, c) in enumerate(BIG + MID): D, _ = aim(a + .04 * n, t, 0); sd = turn(D, c); big = i < 5; F.hook(c0 + D * (.20 if big else .30) * e, D, sd, l * G * (1.10 if big else 1.), w * K, abs(c), .035, .24, .95 if n < 4 else .30, .72, 1.5, up * (.20 if big else .14) * l * G, sway=.6 if i % 2 else -.35)
        for i, (a, t, l, w) in enumerate(RIM): D, _ = aim(a + .05 * n, t, 0); F.hook(c0 + D * (.46 + .10 * h(i, 4)) * e * (.8 + .2 * s), D, turn(D, 1 if i % 3 else -1), l * (.55 + .5 * G) * (.8 + .4 * h(i, 5)), w * (.6 + .4 * K), 1.5 + .8 * h(i, 6), .035, .22, .8, .8, 1.2, up * .16, sway=.7 if i % 2 else -.5)
        if n: # licks that have come away from the rim and go on rising by themselves
            for i, (a, t, r, l, w) in enumerate(LOOSE): D, _ = aim(a + .04 * n, t, 0); D2 = D * .6 + up * .8; D2 /= np.linalg.norm(D2); F.hook(c0 + D * r * G * (.94 + .05 * n) + up * .05 * n, D2, np.cross(D2, (0, 0, 1.)) * (1 if i % 2 else -1), l * (.9 + .4 * G), w * .82 * (.6 + .4 * K), 2.1, .02, .28, .10, .7, 1.2, up * .10, sway=.7)
        air = [0, 1.25, 1.6, 1.9, 2.1][n]
        for i, (a, b, c, w) in enumerate(GAPS): # the air between them goes right through, along the blow
            if not air: break
            q = np.linspace(0, 1, 16)[:, None]; L = (1 - q) ** 2 * np.array(a) + 2 * q * (1 - q) * np.array(b) + q * q * np.array(c); L = L * e * (.92 + .04 * n) + c0[:2]; R = w * air * (.25 + 1.0 * np.sin(np.pi * np.linspace(0, 1, 16) ** .8) ** .8 + .35 * np.linspace(0, 1, 16)); X, Y = np.meshgrid(F.ax[0], F.ax[1], indexing='ij'); X = X + F.warp[0][:, :, 40]; Y = Y + F.warp[1][:, :, 40]; d = np.min([np.hypot(X - x, Y - y) - r2 for (x, y), r2 in zip(L, R)], 0)[:, :, None]; k = .03; v = -(d + .03 * np.abs(F.ax[2][None, None, :] - c0[2] - .3)); o = F.d; q2 = np.clip(.5 - .5 * (o - v) / k, 0, 1); F.d = (o * (1 - q2) + v * q2 + k * q2 * (1 - q2)).astype(F32)
    if n in (3, 4): # air gets in between them, from the side the blow came from
        m = .50 if n == 3 else .86
        for (x, y, z, r) in ((.06, .04, -.34, .50), (.36, -.22, .30, .30), (-.42, .20, .34, .28), (.10, .52, -.02, .28), (-.10, -.36, .40, .28)): F.ball(c0 + np.array((x, y, z)) * e, r * m, .05, (1, 1, 1.4), cut=True)
    if n >= 5: # hooks drawn out along the way they fly, pointed at both ends, a thin one beside each
        q = n - 5; out = (.42, .70, .98)[q]
        for i, (a, t, l, w, c, phi) in enumerate(((1.40, .85, 1.15, .120, 1.5, .5), (2.80, .75, .95, .100, 1.8, .2), (.20, .90, 1.05, .110, 1.6, -.5), (2.05, 1.15, .90, .090, -1.7, .9), (4.05, .80, .75, .080, 1.8, .1), (-.75, .70, .70, .075, 1.9, .3), (.85, .55, .62, .070, 2.0, .2), (4.80, 1.1, .60, .065, 1.4, 1.2))):
            if i in ((), (6, 4), (1, 4, 5, 6, 7))[q]: continue
            D, sd = aim(a + .12 + .05 * q, t, phi); A = c0 + D * (out + .22 * h(i, 72)); L = l * (1.05, .92, .62)[q]; W2 = w * (1., .70, .40)[q]; up = np.array((0, (.16, .24, .24)[q] * l, 0)); F.hook(A, D, sd, L, W2, c, .03, .32, .12, .75, 1.7, up, sway=.5)
            F.hook(A + D * L * .10 - sd * W2 * 1.5, D, sd, L * (.45 + .3 * h(i, 73)), W2 * .5, c * 1.25, .03, .35, .1, .8, 1.5, up * .6); h(i, 74) > .5 and F.hook(A + D * L * .30 + sd * W2 * 1.7, D, sd, L * .40, W2 * .36, c * 1.5, .02, .35, .1, .8, 1.3, up * .5)
    for i in range([3, 6, 7, 7, 6, 5, 4, 3][n]): # sparks big enough to have a shape: short strokes the way they fly
        D, sd = aim(i * GA + 1.1, .35 + .6 * h(i, 62), 0); F.hook(c0 + D * (.95 + .45 * h(i, 61)) * e * (.8 if n == 0 else 1.), D, sd, .13 + .12 * h(i, 63), .034 * (1.1 - .09 * n) * (.5 + .9 * h(i, 64)), 1.2, .02, .4, .15)
    return mesh(F, [1700, 2700, 3100, 3100, 2700, 1800, 1200, 700][n], soft=.03, thick=.24, paint=lambda P, N, th: (heat(F, P, th, H, .44 * e, .24, .36, [.75, .70, .62, .50, .36, .22, .12, .05][n], .72) - .34 * np.clip((np.linalg.norm(P - H, axis=1) / e - .30) / .85, 0, 1) ** .8, strokes(P, c0)), small=.00003)
# What a throw does to something that does not give way. z stands off the surface, which lies at nought; y is up the wall, or on the ground the way the throw was going.
# flames that slide out over a wall: way, length, width, how far they turn (sideways ones upward, the upper ones aside), how far their end leans off the wall, when they set out
SLIDE = ((1.72, 1.55, .215, .75, .10, 0), (1.06, 1.15, .185, -.80, .26, 0), (2.42, 1.20, .190, .70, .22, 0), (.42, 1.18, .180, 1.15, .12, 0), (2.92, 1.02, .165, -1.25, .28, 0), (-.18, .82, .140, 1.60, .20, 0), (3.52, .74, .135, -1.60, .14, 0), (-.80, .52, .110, 1.9, .26, 0), (4.10, .56, .110, -1.9, .20, 0), (4.95, .36, .100, 1.5, .24, 0), (1.42, .90, .110, 1.1, .42, 0), (.78, .74, .100, .95, .40, 0), (2.08, .70, .095, -1.1, .44, 0), (2.66, .60, .090, -1.0, .38, 0))
CHINK = (((.10, .20), (.34, .62), (.30, 1.35), .080), ((-.10, .24), (-.18, .70), (-.46, 1.25), .072), ((-.26, .10), (-.64, .34), (-1.10, .62), .070), ((.28, .06), (.68, .24), (1.10, .72), .068), ((.24, -.14), (.60, -.10), (1.05, .12), .055), ((-.24, -.14), (-.62, -.14), (-1.05, .10), .058), ((.02, -.24), (.18, -.40), (.30, -.72), .050))
def chinks(F, L, w, k=.03, top=.75):
    """One sees the wall between two flames."""
    for a, b, c, r in L:
        q = np.linspace(0, 1, 14)[:, None]; Q = (1 - q) ** 2 * np.array(a) + 2 * q * (1 - q) * np.array(b) + q * q * np.array(c); R = r * w * (.20 + np.sin(np.pi * q[:, 0] ** .8) ** .8 + .35 * q[:, 0])
        for zz in np.arange(-.03, top, .07): F.tube(np.column_stack([Q, np.full(14, zz)]), np.maximum(R, .004), k, cut=True)
def base0(F, z=-.03): F.d = np.maximum(F.d, np.broadcast_to(z - F.ax[2][None, None, :], F.d.shape)).astype(F32)
def wall(n):
    """Fire against a wall: pressed flat with a pale heart where it struck, flames that slide out over it and turn upward, the wall showing between them; then they let go and climb, thin out and go dark."""
    F = Field([-1.65, -1.05, -.11], [1.65, 2.75, 1.0], .040); F.seams(); F.warp = [(.045 + .010 * n) * noise(F, 2.3, 31 + q, (0, -.40 * n, 0)) for q in range(2)] + [0 * F.d]
    up = np.array((0, 0, 1.)); G = [.62, 1.0, 1.12, 1.18, 1.16][min(n, 4)]; K = [1.1, 1.08, .96, .78, .56][min(n, 4)]; rise = [0, .02, .08, .17, .30][min(n, 4)]; H = np.array((0, .04 + .5 * rise, .12))
    if n < 5:
        s = [1.0, 1.05, .98, .80, .52][n]
        for (x, y), r, z in (((0, .02), .36, .62), ((-.20, .14), .28, .50), ((.22, .10), .27, .52), ((.05, .32), .26, .42), ((-.02, -.18), .23, .40)): F.ball((x * s, y * s + rise * .4, 0), r * s, .04, (1, 1, z * [1.5, 1., .8, .7, .6][n]))
        for i, (a, l, w, c, h0, _) in enumerate(SLIDE):
            a += .05 * math.sin(i * 2.3 + n * 1.1); D = np.array((math.cos(a), math.sin(a), 0)); sd = np.array((-D[1], D[0], 0)) * (1 if c > 0 else -1); L = l * G * (.92 + .16 * h(i, 101, n)); W2 = w * K; r0 = .16 + .10 * n * (n > 2)
            A = D * r0 + np.array((0, rise * (.5 + .5 * D[1]), .03 + h0 * .25 * (i > 9))); P = F.hook(A, D, sd, L, W2, abs(c), .035, .26, .95 if n < 3 else [0, 0, 0, .55, .20][n], .8, 1.5, up * h0 * [.7, 1, 1.1, 1.2, 1.2][n] + np.array((0, .10 * l * (1 + n), 0)), sway=.55 if i % 2 else -.35)
            if n and i < 9: T = P[-6] - P[-9]; T = T / np.linalg.norm(T); F.hook(P[-9] + up * .02, T + sd * .5, sd, l * .30, W2 * .42, 1.5, .03, .3, .7, .8, 1.2, up * .10 + np.array((0, .10, 0)), sway=.4) # a lesser one leaves each on the way
        for i in range(9): a = i * .698 + .2; D = np.array((math.cos(a), math.sin(a), 0)); F.hook(D * (.34 + .12 * h(i, 102)) * G + up * .06 + (0, rise, 0), D * .8 + np.array((0, .5, 0)) + up * .25, np.array((-D[1], D[0], 0)) * (1 if D[0] < 0 else -1) * -1., (.34 + .24 * h(i, 103)) * (.6 + .4 * G), .070 * (.6 + .5 * K), 1.6, .03, .25, .8, .8, 1.2, up * .16, sway=.6 if i % 2 else -.5)
        if n:
            k = [0, 5, 7, 7, 7][n]; chinks(F, CHINK[:k], [0, .75, 1.10, 1.45, 1.9][n])
            for i, (x, y, l, w) in enumerate(((.12, 1.50, .42, .066), (-.52, 1.18, .36, .054), (.78, 1.02, .40, .058), (-1.02, .74, .30, .046), (1.14, .56, .28, .042), (.40, 1.42, .28, .040))): F.hook((x * G, y * G * (.80 + .10 * n), .10 + .06 * (i % 3)), (.25 * math.sin(i * 2.), 1., .10), (1 if i % 2 else -1, .1, 0), l * (.8 + .3 * G), w * (1.15 - .10 * n), 1.7, .02, .28, .10, .75, 1.3, (0, .06, .06), sway=.7) # and some are off by themselves already
        if n >= 3: F.ball((.02, .02 + rise * .3, .02), [0, 0, 0, .24, .50][n], .05, (1.1, 1, 2.2), cut=True) # what fed it is gone: it goes out from the middle
    else: # they have let go of the wall and climb, each by itself, thinner and thinner
        q = n - 5
        for i, (x, y, l, w, c, z) in enumerate(((.10, .92, .98, .120, .9, .12), (-.55, .66, .82, .105, -1.1, .20), (.62, .60, .86, .100, 1.2, .16), (-1.00, .42, .60, .080, -1.3, .10), (1.08, .34, .58, .076, 1.2, .22), (-.22, 1.30, .60, .070, 1.3, .26), (.40, 1.22, .52, .064, -1.4, .10), (-.30, .28, .52, .070, 1.0, .10), (.34, .16, .46, .062, -1.2, .12), (-.78, 1.10, .40, .050, 1.4, .16))):
            if i in ((), (8, 3), (8, 3, 5, 1, 4), (8, 3, 5, 1, 4, 7, 2))[q]: continue
            k = (1, .82, .62, .46)[q]; v = .8 + .5 * h(i, 104); A = np.array((x * (1 + .03 * q) + .05 * math.sin(i * 1.7 + q), y + .17 * q * v, z + .03 * q)); s2 = (1 if c > 0 else -1, .1, 0); P = F.hook(A, (.22 * math.sin(i * 2.1), 1., .06), s2, l * k, w * k, abs(c), .03, .30, .12, .8, 1.6, (0, .05, .05), sway=.8 if i % 2 else -.7); i % 2 == 0 and F.hook(A + np.array((-s2[0] * w * 1.5, .10 * l, .02)), (.1, 1., 0), s2, l * k * .55, w * k * .48, 1.5, .02, .3, .1, .8, 1.4, sway=.6)
    for i in range([5, 7, 8, 8, 7, 6, 5, 4, 3][n]): # sparks big enough to have a shape
        a = i * GA + .7; D = np.array((math.cos(a), math.sin(a) * .8, 0)); r = (.75 + .55 * h(i, 105)) * [.75, 1, 1.12, 1.2, 1.25, 1.28, 1.3, 1.32, 1.34][n]; p = D * r + np.array((0, .12 + .13 * n * h(i, 106), .14 + .05 * n * h(i, 107))); F.hook(p, D * max(0, 1 - .2 * n) + (0, .35 + .12 * n, .2), (1, 0, 0), .11 + .10 * h(i, 108), .030 * (1.1 - .08 * n) * (.5 + .9 * h(i, 109)), 1.2, .02, .4, .15)
    base0(F); return mesh(F, [1500, 2250, 2500, 2300, 1900, 1250, 900, 600, 350][n], soft=.03, thick=.20, paint=lambda P, N, th: (heat(F, P, th, H, .22, .20, .62, [1.0, .85, .66, .36, .14, 0, 0, 0, 0][n], .80) - [.36, .33, .28, .18, .10, 0, 0, 0, 0][n] * np.clip((np.linalg.norm(P - H, axis=1) - .22) / 1.0, 0, 1) ** .8, strokes(P, H - (0, 0, .5))), small=.00003)
# on the ground: where each flame is rooted (across, and along the way the throw went), how tall, how wide, how far its tip turns aside, how much it leans outward. Tall and small ones in clumps: a ring of equal ones is a flower
STAND = ((.05, .34, 1.42, .205, .95, .12), (-.30, .52, 1.02, .165, -1.15, .30), (.42, .16, .92, .155, 1.20, .40), (.20, .92, 1.12, .165, -1.05, .30), (-.20, -.06, .78, .140, -1.3, .30), (.66, .66, .66, .115, 1.4, .55), (-.70, .14, .58, .105, -1.4, .60), (.24, -.32, .50, .095, 1.3, .45), (-.44, 1.02, .62, .100, 1.3, .45), (.10, 1.34, .56, .095, 1.2, .55), (-.10, .62, .72, .100, 1.5, .20), (.92, .10, .36, .080, -1.4, .7), (-.52, -.30, .34, .075, 1.4, .7))
CREEP = ((1.62, 1.30, .165, .55), (.95, 1.02, .150, -.70), (2.25, .92, .140, .80), (.30, .80, .130, 1.0), (2.95, .72, .125, -1.0), (-.45, .55, .110, 1.2), (3.80, .50, .105, 1.0), (4.70, .42, .100, -.9), (1.28, .80, .100, .9)) # and the low ones that run out over the ground under them
def ground(n):
    """Fire on the ground: it runs out low, farther the way it was going, and every flame stands up at its end; then the ring opens in the middle and they rise by themselves and go dark."""
    F = Field([-1.60, -1.30, -.11], [1.60, 1.95, 1.95], .042); F.seams(); F.warp = [(.045 + .010 * n) * noise(F, 2.3, 41 + q, (0, 0, -.40 * n)) for q in range(2)] + [0 * F.d]
    G = [.60, .95, 1.10, 1.22, 1.32][min(n, 4)]; K = [1.1, 1.08, .96, .80, .58][min(n, 4)]; hi = [.62, .95, 1.10, 1.12, 1.05][min(n, 4)]; H = np.array((0, .06, .16)); Zu = np.array((0, 0, 1.))
    if n < 5:
        s = [.9, 1.05, 1.1, 1.05, .8][n]
        for (x, y), r, z in (((0, .05), .36, .70), ((-.24, .16), .28, .55), ((.25, .14), .27, .58), ((.04, .40), .28, .52), ((-.02, -.20), .24, .42)): F.ball((x * s, y * s, 0), r * s, .04, (1, 1, z * [1.4, 1., .75, .55, .40][n]))
        for i, (a, l, w, c) in enumerate(CREEP):
            D = np.array((math.cos(a), math.sin(a), 0)); sd = np.array((-D[1], D[0], 0)) * (1 if c > 0 else -1); F.hook(D * (.14 + .12 * n), D, sd, l * G * (.92 + .16 * h(i, 111, n)), w * K, abs(c), .035, .28, .9 if n < 3 else .3, .55, 1.5, Zu * (.10 + .07 * n) * l, sway=.5 if i % 2 else -.4)
        for i, (x, y, l, w, c, o) in enumerate(STAND):
            out = np.array((x, y - .15, 0)); out = out / max(.2, np.linalg.norm(out)); tn = np.array((-out[1], out[0], 0)) * (1 if c > 0 else -1); q = .45 + .55 * h(i, 116 + n // 2); L = l * hi * (.80 + .35 * q); W2 = w * K * (1.05 if i % 3 else .9); g = (.55, .85, 1., 1.08, 1.16)[n]
            P = F.hook((x * g, y * g, .02 + (.06 * (n - 2) if n > 2 else 0)), out * o + Zu + np.array((0, .16, 0)), tn + np.array((0, .25, 0)), L, W2, abs(c), .035, .30, .95 if n < 3 else [0, 0, 0, .55, .22][n], .8, 1.7, sway=.95 if i % 2 else -.75)
            if n and i < 8: T = P[-8] - P[-11]; T = T / np.linalg.norm(T); F.hook(P[-11], T - tn * .7, Zu, l * .30, W2 * .46, 1.2, .03, .3, .7, .8, 1.2, Zu * .06, sway=.5)
        if n:
            k = [0, 4, 7, 7, 7][n]; chinks(F, [((a[0], a[1] * .9), b, c, r) for a, b, c, r in CHINK[:k]], [0, .55, .85, 1.25, 1.7][n], top=1.6)
            for i, (x, y, z, l, w) in enumerate(((.10, .62, 1.18, .36, .058), (-.55, .40, .92, .30, .048), (.62, .30, .98, .32, .052), (-.30, -.30, .78, .26, .040), (.95, .60, .72, .24, .038))): F.hook((x * G, y * G, z * hi * (.72 + .12 * n)), (.2 * math.sin(i * 2.), .1, 1.), (1 if i % 2 else -1, 0, .1), l, w * (1.15 - .10 * n), 1.6, .02, .28, .10, .75, 1.3, sway=.7)
        if n >= 3: F.ball((.0, .10, .10), [0, 0, 0, .34, .66][n], .05, (1, 1, 1.3), cut=True)
    else:
        q = n - 5
        for i, (x, y, z, l, w, c) in enumerate(((.12, .98, .42, .90, .115, .9), (-.62, .70, .34, .74, .098, -1.1), (.74, .62, .36, .78, .100, 1.2), (-.98, .10, .20, .52, .078, -1.3), (1.00, .02, .22, .54, .080, 1.2), (-.20, .40, .80, .56, .070, 1.3), (.38, .22, .74, .50, .066, -1.4), (-.36, -.55, .18, .46, .066, 1.0), (.42, -.62, .16, .42, .062, -1.2), (.02, 1.30, .22, .40, .060, 1.3))):
            if i in ((), (8, 3), (8, 3, 5, 1, 4), (8, 3, 5, 1, 4, 7, 2))[q]: continue
            k = (1, .82, .62, .46)[q]; v = .8 + .5 * h(i, 114); A = np.array((x * (1 + .03 * q), y * (1 + .03 * q), z + .15 * q * v)); s2 = np.array((1 if c > 0 else -1, .4 * math.sin(i * 1.3), .1)); F.hook(A, (.2 * math.sin(i * 2.1), .15, 1.), s2, l * k, w * k, abs(c), .03, .30, .12, .8, 1.6, sway=.8 if i % 2 else -.7); i % 2 == 0 and F.hook(A - s2 * w * 1.4 + Zu * .10 * l, (.1, 0, 1.), s2, l * k * .55, w * k * .48, 1.5, .02, .3, .1, .8, 1.4, sway=.6)
    for i in range([5, 7, 8, 8, 7, 6, 5, 4, 3][n]):
        a = i * GA + .7; D = np.array((math.cos(a), math.sin(a), 0)); r = (.75 + .45 * h(i, 115)) * [.7, 1, 1.1, 1.18, 1.22, 1.25, 1.28, 1.3, 1.32][n]; F.hook(D * r + Zu * (.30 + .5 * h(i, 116) + .13 * n * h(i, 117)), D * max(0, 1 - .2 * n) + Zu * (.4 + .12 * n), (1, 0, 0), .11 + .10 * h(i, 118), .030 * (1.1 - .08 * n) * (.5 + .9 * h(i, 119)), 1.2, .02, .4, .15)
    base0(F); return mesh(F, [1300, 2000, 2300, 2100, 1700, 1180, 850, 560, 330][n], soft=.03, thick=.20, paint=lambda P, N, th: (heat(F, P, th, H, .24, .20, .62, [1.0, .85, .64, .34, .14, 0, 0, 0, 0][n], .80) - [.34, .31, .26, .17, .10, 0, 0, 0, 0][n] * np.clip((np.linalg.norm(P - H, axis=1) - .25) / 1.1, 0, 1) ** .8, strokes(P, H - (0, 0, .3))), small=.00003)
# a flame that stands in grass and goes on burning: where each tongue is rooted, how tall, how wide, how far it sways, when in the round it is at its tallest. One leads, one follows, the rest are low: equal ones are a hedge
BLADE = ((.02, .04, 2.05, .250, .95, .00), (-.36, -.10, 1.45, .205, -1.15, .42), (.40, .12, 1.18, .190, 1.20, .71), (.12, -.34, .86, .160, -1.3, .20), (-.20, .36, .80, .150, 1.3, .58), (.66, -.16, .62, .120, 1.4, .88), (-.70, .16, .58, .115, -1.4, .10), (.34, .46, .50, .105, -1.2, .33), (-.52, -.42, .46, .100, 1.3, .77))
def stand(t):
    """One tuft of a fire in grass, drawing t (0 to 1) of a round without an end: waves run up the tongues, their tips come away and go on by themselves."""
    F = Field([-1.15, -1.05, -.08], [1.15, 1.05, 3.05], .046); F.seams(); X, Y, Z = np.meshgrid(*F.ax, indexing='ij'); k = np.clip(Z / 1.6, 0, 1.3) ** 1.2; p = -TAU * t; n = [noise(F, (2.2, 2.2, 1.5), 51 + q) for q in (0, 1)]
    F.warp = [.13 * k * np.sin(Z * 3.3 + p) + .05 * k * np.sin(Z * 6.9 + 2 * p + 1.) + .05 * n[0], .10 * k * np.cos(Z * 2.9 + p + .8) + .05 * n[1], 0 * Z]; up = np.array((0, 0, 1.))
    for (x, y), r, z in (((0, 0), .36, .62), ((-.32, .04), .27, .46), ((.34, .06), .27, .50), ((.06, -.26), .24, .44), ((-.06, .30), .23, .42), ((.62, -.06), .15, .5), ((-.64, .10), .15, .5)): F.ball((x, y, .02), r * (1 + .06 * math.sin(TAU * t + 9 * x)), .06, (1, 1, z * 1.25))
    for i, (x, y, l, w, c, o) in enumerate(BLADE):
        b = .5 + .5 * math.cos(TAU * (t - o)); L = l * (.74 + .30 * b); out = np.array((x, y, 0)) * .38; tn = np.array((1. if c > 0 else -1., .35 * math.sin(i * 2.1), 0)); P = F.hook((x, y, .05), up + out, tn, L, w * (1.08 - .18 * b), abs(c) * (.7 + .3 * b), .045, .26, .95, .8, 1.6, sway=.8 if i % 2 else -.65)
        if i < 5: T = P[-8] - P[-12]; T = T / np.linalg.norm(T); F.hook(P[-12], T - tn * .8, up, l * (.24 + .10 * b), w * .48, 1.2, .03, .3, .7, .8, 1.2, up * .06, sway=.5) # a lesser one leaves it on the way
    for i in range(7): # what has come away climbs, thins out and is gone before the round is over
        q = (t + i * .143 + .31 * (i % 2)) % 1; big = i % 3 == 0; g = math.sin(math.pi * min(1., q * 1.02 + .02)) ** .7; a = i * GA; r = .10 + .34 * h(i, 121); z = (1.25 if big else .72 + .5 * h(i, 122)) + (1.05 if big else .85) * q; F.hook((r * math.cos(a), r * math.sin(a), z), up + np.array((.3 * math.sin(a), .3 * math.cos(a), 0)), (1 if i % 2 else -1, .2, 0), (.62 if big else .40) * (.35 + .75 * g), (.105 if big else .066) * g, 1.7, .03, .30, .12, .8, 1.5, sway=.8)
    for (x, y), r, z, o in (((.20, -.06), .13, .82, .1), ((-.17, .02), .12, .72, .55), ((.02, .20), .10, .60, .8)): F.ball((x, y, z + .16 * math.sin(TAU * (t - o))), r, .05, (.62, .9, 2.3), cut=True) # one sees through between them
    F.d = np.maximum(F.d, np.broadcast_to(-.03 - F.ax[2][None, None, :], F.d.shape)).astype(F32); H = np.array((.05, 0, .26))
    return mesh(F, 640, soft=.03, thick=.20, paint=lambda P, N, th: (heat(F, P, th, H, .30, .22, .60, .80, .74) - .30 * np.clip((np.linalg.norm((P - H) * (1.25, 1.25, .62), axis=1) - .22) / 1.0, 0, 1) ** .8, strokes(P * (1, 1, .7) + (0, 0, -.35 * 0), H - (0, 0, .3))), small=.00012)
if want('throw'): pack('fire', [throw(i / 6) for i in range(6)])
if want('trail'): pack('fire_trail', [trail(i) for i in range(6)])
if want('burst'): pack('fire_burst', [burst(i) for i in range(1, 8)]) # nought is only the way up: the first drawing on the screen is already open
if want('wall'): pack('fire_wall', [wall(i) for i in range(9)])
if want('ground'): pack('fire_ground', [ground(i) for i in range(9)])
if want('stand'): pack('fire_stand', [stand(i / 12) for i in range(12)])
