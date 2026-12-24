"""Fire: the thrown body (a loop), what is left of it between the hand and the one it struck, and the burst.  blender -b --factory-startup --python fire.py -- [throw] [trail] [burst]"""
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
    return mesh(F, 2000, paint=lambda P, N, th: (heat(F, P, th, (.10, .10, -.36), .34, .26, .46, .50), flow(P + (0, 0, .5 * t), (4.6, 4.6, .9), 3)))
if want('throw'): pack('fire', [throw(i / 6) for i in range(6)])
def heat(F, P, th, H, r, base=.24, thick=.42, hot=.60, cre=.62):
    """The first painted value, how hot it is there: near white round the point H, which is never the middle, yellow where the body is thick, orange in every groove between two flames."""
    return base + thick * th + hot * np.exp(-((P - np.array(H)) ** 2).sum(1) / r ** 2) - cre * np.maximum(F.crease, .4 * F.seam)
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
    P0 = (.05, .06, [-.30, -.32, -.38, -.5, -.5, -.4][n]); return mesh(F, [1500, 1500, 1500, 1200, 900, 500][n], paint=lambda P, N, th: (heat(F, P, th, P0, .55, .26, .50, .42 - .06 * n), flow(P + (0, 0, .3 * n), (4.6, 4.6, .9), 5)))
def strokes(P, c0):
    """Strokes that run outward from the middle, bent the way the tongues lean."""
    c = P - c0; r = np.linalg.norm(c, axis=1, keepdims=True); d = c / np.maximum(r, 1e-3); a = -.7 * r[:, 0]; d = np.stack([d[:, 0] * np.cos(a) - d[:, 1] * np.sin(a), d[:, 0] * np.sin(a) + d[:, 1] * np.cos(a), d[:, 2]], 1); return flow(d * 2.9 + r * (.25, .35, .3), 1., 7)
# the flames of the burst: angle round the blow, how far they lean along it (0 straight out, 1.57 straight on), length, width, how much they curl, and the plane they curl in. Three big ones, six of middle size, the rest thin hooks at the rim
BIG = ((1.35, .55, 1.40, .310, 1.7, .5), (2.75, .42, 1.20, .270, 1.8, .2), (.10, .60, 1.25, .280, 1.6, -.5), (4.05, .75, .95, .240, 1.8, .2))
MID = ((-.85, .45, .78, .165, 1.8, .3), (2.10, 1.00, .95, .175, -1.6, .9), (2.35, .10, .85, .170, 1.6, .0), (.55, .75, .95, .180, 1.8, .6), (5.05, .30, .62, .150, 1.7, .4), (.80, .20, .74, .150, 1.9, .2), (4.75, 1.05, .74, .150, 1.4, 1.2), (3.45, .05, .55, .125, 2.0, 0), (1.75, .05, .60, .130, -1.8, .3), (.70, 1.25, .85, .150, 1.6, .7))
RIM = ((1.05, .35, .50, .070), (2.45, .30, .46, .062), (-.35, .30, .52, .070), (3.55, .75, .44, .060), (4.35, .20, .40, .055), (5.55, .85, .46, .062), (1.95, .55, .56, .075), (.45, .95, .48, .060), (3.10, .95, .52, .065), (-1.25, .10, .38, .050))
def aim(a, t, phi):
    d = np.array((math.cos(a) * math.cos(t), math.sin(a) * math.cos(t), math.sin(t))); tn = np.array((-math.sin(a), math.cos(a), 0)); return d, tn * math.cos(phi) + np.cross(d, tn) * math.sin(phi)
def burst(n):
    """It breaks on somebody who stands at the origin, facing the blow (which goes along z): one hot mass behind them that is driven on by the blow, throws long flames which curl over, and is torn to hooks that go on the way they were going."""
    F = Field([-1.80, -1.30, -1.05], [1.80, 2.25, 2.45], .042); g = .05 + .02 * n; F.seams(); F.warp = [g * noise(F, 2.1, 11 + q, (0, -.35 * n, 0)) + .035 * noise(F, 4.8, 21 + q, (0, -.7 * n, 0)) for q in range(3)]
    e = [.66, 1.0, 1.12, 1.18, 1.22, 1.25, 1.3, 1.35][n]; lift = [0, 0, .03, .08, .15, .24, .33, .42][n]; go = [0, 0, .02, .08, .16, 0, 0, 0][n]; s = [.92, 1., .98, .82, .50, 0, 0, 0][n]; G = [.42, .78, 1.04, 1.18, 1.26, 0, 0, 0][n]; K = [.9, 1, .96, .80, .58, 0, 0, 0][n]; c0 = np.array((0, .14 + lift, .30 * e + go)); H = c0 + np.array((.20, .16, .22)) * e
    if n < 5:
        for (x, y, z), r in (((.04, .05, .14), .50), ((-.36, -.12, .00), .36), ((.30, .28, .26), .35), ((-.06, -.08, .55), .36), ((-.20, .42, .20), .32)): F.ball(c0 + np.array((x, y, z)) * e, r * s, .04, (1, .95, 1.1))
        for i, (a, t, l, w, c, phi) in enumerate(BIG + MID): D, sd = aim(a + .04 * n, t, phi); big = i < 4; F.hook(c0 + D * (.20 if big else .30) * e, D, sd, l * G * (1.12 if big else 1.), w * K, c, .035, .24, .95 if n < 4 else .30, .72, 1.7, (0, (.20 if big else .12) * l * G, 0), sway=.55)
        for i, (a, t, l, w) in enumerate(RIM): D, sd = aim(a + .05 * n, t, (h(i, 3) - .5) * 1.6); F.hook(c0 + D * (.47 + .06 * h(i, 4)) * e * (.8 + .2 * s), D, sd, l * (.55 + .5 * G) * (.8 + .4 * h(i, 5)), w * (.6 + .4 * K), 2.5 + .7 * h(i, 6), .035, .22, .8, .8, 1.3, sway=.4)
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
    return mesh(F, [1700, 2700, 3100, 3100, 2700, 1800, 1200, 700][n], soft=.03, thick=.24, paint=lambda P, N, th: (heat(F, P, th, H, .50 * e, .27, .32, [.75, .70, .62, .50, .36, .22, .12, .05][n], .48) - .14 * np.clip((np.linalg.norm(P - H, axis=1) - .7) / .8, 0, 1), strokes(P, c0)), small=.00003)
if want('trail'): pack('fire_trail', [trail(i) for i in range(6)])
if want('burst'): pack('fire_burst', [burst(i) for i in range(1, 8)]) # nought is only the way up: the first drawing on the screen is already open
