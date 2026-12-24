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
    return mesh(F, 2000, paint=lambda P, N, th: (th, flow(P + (0, 0, .5 * t), (4.6, 4.6, .9), 3)))
if want('throw'): pack('fire', [throw(i / 6) for i in range(6)])
def bunch(F, c, r, to, s, k=.05, tail=1.):
    """A rag of flame that hangs together: a round head, two or three smaller lumps run into it, a long hook drawn out behind and a short one beside it. `to` is the way it drifts."""
    c = np.array(c, float); to = np.array(to, float); to /= np.linalg.norm(to); sd = np.cross(to, (h(s) - .5, 1, h(s, 2) - .5)); sd /= np.linalg.norm(sd); up = np.cross(sd, to); g = 1 if h(s, 6) > .5 else -1
    F.ball(c, r * .92, k); F.ball(c + (sd * .62 * g + to * .42) * r, r * .62, k); F.ball(c + (up * .60 - to * .35 - sd * .3 * g) * r, r * .55, k); h(s, 9) > .4 and F.ball(c + (to * .95 - up * .35) * r, r * .42, k * .7)
    F.lick(c - to * r * .3, c - to * r * 2.3 * tail - sd * r * 1.3 * g, c - to * r * 3.6 * tail + sd * r * (.5 + .9 * h(s, 7)) * g + np.array((0, r * .5, 0)), r * .62, k, .15, root=1., flat=.75, side=tuple(up))
    F.lick(c + sd * r * .6 * g, c + (sd * 1.7 * g - to * .3) * r, c + (sd * 1.5 * g - to * 1.9 + up * .4) * r, r * .34, k * .8, .22, root=1.)
def trail(n):
    """What lies between the hand (z -2.4) and the one it struck (z 0) once the head has broken: a ribbon that is let go at the hand, tears and runs in after it."""
    t = n / 5; F = Field([-.75, -.75, -2.75], [.75, .75, .45], .028); sway(F, .05 + .05 * t, .15 + t * .45); z0 = [-2.45, -2.25, -1.85, -1.55, -1.2, -.85][n]
    if n < 3:
        zz = np.linspace(.05, z0, 18); u = np.linspace(0, 1, 18); w = [.30, .27, .21][n]; F.tube([(0, 0, z) for z in zz], w * np.clip(1 - u, 0, 1) ** .62 * (1 + (.16 + .12 * n) * np.sin(u * 15 - n * 1.9)) + [.075, .06, .012][n], 0)
        for i in range(9): a = i * GA + n * .3; g = 1 - .22 * n; L = .55 + .6 * h(i, 22); z = -.10 - (abs(z0) - L - .30) * ((i + h(i, 21)) / 9); F.lick(polar(w * .55, a, z), polar(w + .20 + .06 * n, a + .3, z - L * .4), polar(w * .8 + .16 * h(i, 23) + .05 * n, a + .7, z - L), (.065 + .045 * h(i, 24)) * g, .05, .28, root=.75, flat=.75, side=polar(1, a, 0))
        if n == 2:
            for i in range(3): F.ball(polar(.12, i * 2.1, -.45 - .5 * i), .10, .06, (1, 1, 2.2), cut=True)
    else:
        m = [0, 0, 0, 5, 4, 3][n]; q = [0, 0, 0, .115, .085, .055][n]
        for i in range(m): z = z0 + (abs(z0) - .05) * (i + .3 * h(i, n)) / m; bunch(F, polar(.13 + .07 * h(i, 31) + .05 * (n - 3), i * 2.3 + .4, z), q * (.7 + .6 * h(i, 32)), polar(.45, i * 1.9, 1), i * 3.1, .045, 1.3)
        for i in range(6): z = z0 * h(i, 33); a = i * GA; F.lick(polar(.26, a, z), polar(.36, a + .2, z - .15), polar(.27, a + .5, z - .36), .032 * (1.2 - .4 * (n - 3)), .02, .4)
    return mesh(F, [1500, 1500, 1500, 1200, 900, 600][n], paint=lambda P, N, th: (th, flow(P + (0, 0, .3 * n), (4.6, 4.6, .9), 5)))
def radial(P, N, th):
    """Strokes that run outward from the middle, bent the way the tongues lean."""
    c = P - (0, .2, .3); r = np.linalg.norm(c, axis=1, keepdims=True); d = c / np.maximum(r, 1e-3); a = -.7 * r[:, 0]; d = np.stack([d[:, 0] * np.cos(a) - d[:, 1] * np.sin(a), d[:, 0] * np.sin(a) + d[:, 1] * np.cos(a), d[:, 2]], 1); return th * (1.12 - .50 * np.clip((r[:, 0] - .45) / .85, 0, 1)), flow(d * 2.9 + r * (.25, .35, .3), 1., 7)
def burst(n):
    """It breaks on somebody who stands at the origin, facing the blow (which goes along z): one hot mass that opens behind them, throws a few long licks, hollows and goes to pieces that hang in bunches."""
    F = Field([-1.85, -1.35, -1.35], [1.85, 2.35, 1.95], .042); X, Y, Z = np.meshgrid(*F.ax, indexing='ij'); g = .05 + .03 * n
    F.warp = [g * noise(F, 2.1, 11 + q, (0, -.35 * n, 0)) + .045 * noise(F, 4.8, 21 + q, (0, -.7 * n, 0)) for q in range(3)]
    e = [.62, .94, 1.04, 1.10, 1.16, 1.22, 1.26, 1.30][n]; lift = [0, 0, .03, .08, .15, .24, .33, .42][n]
    s = [.92, 1.0, 1.0, .86, .55, 0, 0, 0][n]; G = [.42, .80, 1.06, 1.18, 1.14, 1.04, .86, .62][n]; K = [.92, 1, .96, .80, .60, .43, .31, .19][n]; up = np.array((0, 1., 0)); out = [0, 0, 0, 0, .20, .42, .58, .70][n]
    if n < 5:
        for (x, y, z), r in (((.02, .26, .50), .60), ((-.40, .02, .28), .44), ((.42, .42, .26), .42), ((-.16, .66, .34), .36)): F.ball((x * e, y * e + lift, z * e), r * s, .08 if n < 3 else .05, (1, 1, .95))
    # flames thrown outward: a few broad ones, wide where they leave the mass and curling over at the end, two or three long ones among them, and small ones between. They all lean the same way round and bend up as hot air does.
    # When the mass is gone they are what is left of it: rags with a round foot and a long curled end, going on outward and up, each with a smaller one hanging on to it
    for i, (a, zz, l, w, bend) in enumerate(((.35, .30, .95, .30, .7), (1.32, .05, 1.10, .33, .55), (2.10, .55, .85, .27, .9), (2.95, .10, 1.05, .30, .5), (3.95, .40, .70, .26, .8), (4.80, .00, .62, .24, -.6), (5.55, .50, .92, .29, .6), (.85, -.55, .62, .20, .8), (2.45, -.60, .66, .20, .7), (3.60, -.55, .55, .18, .9), (5.20, -.60, .52, .17, .6), (6.05, -.50, .56, .18, .8), (1.75, -.62, .50, .16, .8), (1.15, 1.25, .80, .27, .6), (3.2, 1.15, .78, .25, .7), (5.0, 1.20, .60, .23, .6))):
        if n > 4 and h(i, 71) < [0, 0, 0, 0, 0, .10, .32, .55][n]: continue
        a += .05 * n + (.35 * (h(i, 72) - .5) if n > 4 else 0); l *= G; w *= K * (1 if n < 5 else .75 + .5 * h(i, 73)); d = np.array((math.cos(a), math.sin(a), 0)); tn = np.array((-math.sin(a), math.cos(a), 0)); z = min(1., max(-1., zz)); D = d * math.sqrt(max(.12, 1 - z * z * .85)) + np.array((0, 0, z * .92)); D /= np.linalg.norm(D); A = np.array((0, .20 + lift, .32)) * (1, 1, e) + D * ((.30 if zz > -.4 else .24) * e + out * (1 if n < 5 else .8 + .4 * h(i, 74))); b2 = bend * (1 if n < 5 else 1.25); B = A + D * l * .66 - tn * l * .16 * b2; C = A + D * l * .80 + tn * l * .62 * b2 + up * l * (.30 if n < 5 else .62)
        F.lick(A, B, C, w, .13 if n < 3 else .07, .20 if n < 5 else .28, root=1. if n < 4 else .55, flat=.70 if n < 5 else .85, side=tuple(np.cross(D, tn)), n=22)
        if n > 3: q = w * (.55 + .3 * h(i, 75)); E = A + D * w * .3 + tn * w * (1.0 if h(i, 76) > .5 else -1.0); F.ball(E, q, .07); F.lick(E, E + D * l * .35 + up * l * .1, E + D * l * .42 - tn * l * .22 * b2 + up * l * .30, q * .8, .06, .25, root=1.)
    if n in (3, 4): # air eats into it from the middle and between the lobes
        m = .60 if n == 3 else .95
        for i, (x, y, z, r) in enumerate(((.10, .20, .05, .55), (-.18, .30, .98, .42), (.42, -.06, .85, .36), (-.55, .42, .55, .30), (.05, -.32, .75, .32), (.48, .74, .62, .28), (-.62, -.42, .30, .26))): F.ball((x * e, y * e + lift, z * e), r * m, .06, cut=True)
    for i in range([5, 9, 12, 12, 10, 8, 6, 4][n]): # loose scraps flung past it
        a = i * GA + 1.1; rr = (.95 + .55 * h(i, 61)) * e * (.8 if n == 0 else 1.); d = np.array((math.cos(a), math.sin(a), 0)); c = d * rr + np.array((0, .22 + lift, .15 + .7 * h(i, 62))); F.lick(c, c + d * .13 + np.array((0, .05, 0)), c + d * .20 + np.array((-d[1], d[0], 0)) * .14 + np.array((0, .08, 0)), .038 * (1.1 - .09 * n) * (.7 + .8 * h(i, 63)), .02, .35)
    return mesh(F, [1700, 2300, 2500, 2500, 2300, 1700, 1200, 700][n], thick=.27, paint=radial, small=.00005)
if want('trail'): pack('fire_trail', [trail(i) for i in range(6)])
if want('burst'): pack('fire_burst', [burst(i) for i in range(1, 8)]) # nought is only the way up: the first drawing on the screen is already open
