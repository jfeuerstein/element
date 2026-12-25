"""The same houses from 32 metres on: one box, a roof, and openings that are painted on. Names end in M. And from 160 metres on: one stamp for each house, at most 70 triangles."""
from base import *
import re
Q, U, J = 3.2, 2.6, .45; SL = 9.45; RG = (3.32, 2.3); RE = (5.45, 2.3, .225)
KEEL = [(0, 1.), (.05, .875), (.13, .765), (.26, .68), (.42, .605), (.58, .495), (.72, .35), (.84, .19), (.93, .07), (1., .01)]
ROWS = [0, .055, .14, .26, .39, .51, .62, .72, .82, .91, 1.]
def hull(s):
    """Height of the roof, 0..1, at s = 0 (keel) .. 1 (eave)."""
    s = min(1, abs(s))
    for (a, u), (b, v) in zip(KEEL, KEEL[1:]):
        if s <= b: return lerp(u, v, (s - a) / (b - a))
WINP = [dim(c, .84) for c in WINP]                                            # no reveal shades them here, so they are painted darker
K5 = [(0, 1.), (.12, .775), (.42, .605), (.74, .32), (1., .01)]
def lid(p, x, y, w, h, z=.04, k=.14, pane=WINP[0], shelf=None, up=None, green=True, frame=.10):
    A = arched(w, h, k, 2 if w < 2 else 4); flat(p, [(x + a, y + b) for a, b in grow(A, frame)], z, TIM); flat(p, [(x + a, y + b) for a, b in A], z + .05, up if up is not None else pane, 0 if up is not None else 2)
    if up is None: quad(p, *[(x + a, y + b, z + .09) for a, b in ((-.03, 0), (.03, 0), (.03, h - .02), (-.03, h - .02))], OLD)
    if shelf is not None:
        a = w / 2; p.add([(x - a, y - .02, .1), (x + a, y - .02, .1), (x + a, y - .08, .74), (x - a, y - .08, .74), (x - a, y - .13, .74), (x + a, y - .13, .74), (x + a, y - .10, .1), (x - a, y - .10, .1)], [[3, 2, 1, 0], [4, 5, 2, 3], [7, 6, 5, 4]], [shelf, dim(shelf, .8), dim(shelf, .62)], 10)
        if green: p.add([(x - a * .7, y - .03, .45), (x + a * .6, y - .03, .45), (x + a * .3, y + .24, .42), (x - a * .35, y + .20, .42)], [[0, 1, 2, 3]], 0x6f8658, 10)
def foot(p): front(p, 6, .50, .15, STONE2, 0, 0, 0, .03, sides='t'); quad(p, (-3, .5, .02), (3, .5, .02), (3, .62, .02), (-3, .62, .02), TIM)
def ledgeM(p):
    quad(p, (-3, 2.76, .03), (3, 2.76, .03), (3, 2.96, .03), (-3, 2.96, .03), TIM); quad(p, (-3, 2.96, .02), (3, 2.96, .02), (3, Q, .02), (-3, Q, .02), dim(OLD, .7)); quad(p, (-3, Q - .015, 0), (3, Q - .015, 0), (3, Q - .015, J), (-3, Q - .015, J), dim(TIM, .74))
    for x in (-2.8, -1.68, -.56, .56, 1.68, 2.8): quad(p, (x - .1, Q - .24, J + .03), (x + .1, Q - .24, J + .03), (x + .1, Q - .01, J + .03), (x - .1, Q - .01, J + .03), OLD); quad(p, (x - .1, Q - .24, .02), (x + .1, Q - .24, .02), (x + .1, Q - .24, J + .03), (x - .1, Q - .24, J + .03), dim(OLD, .7))
    for x in (-2.8, 2.8): p.add([(x - .06, Q - .24, J), (x + .06, Q - .24, J), (x + .06, Q - .95, .05), (x - .06, Q - .95, .05)], [[3, 2, 1, 0], [0, 3, 2, 1][::-1]][:1], TIM, 10)
def quoinM(p): [quad(p, *[(s * a, b, .03) for a, b in (((3, .62), (2.64, .62), (2.64, 2.76), (3, 2.76)) if s < 0 else ((2.64, .62), (3, .62), (3, 2.76), (2.64, 2.76)))], STONE1) for s in (-1, 1)]
@part('quayAM', seed=1, gutter=.8, ground=True)
def _(p): foot(p); plaster(p, 6, .5, Q); quoinM(p); ledgeM(p); lid(p, -1.85, .56, 1.02, 2.06, up=T1(.95), k=.17); lid(p, .98, 1.16, 2.9, 1.22, k=.055, up=0x3b3029, shelf=T1(1), green=False); quad(p, (-.3, 1.2, .12), (2.2, 1.2, .12), (2.2, 1.34, .12), (-.3, 1.34, .12), 0xb98a55)
@part('quayBM', seed=1, gutter=.8, ground=True)
def _(p):
    foot(p); c = [STONE1, dim(STONE1, .92), dim(STONE2, 1.12), dim(STONE1, 1.05), STONE2]; ys = [.5, 1.12, 1.56, 2.02, 2.46, 2.76]
    for i, (a, b) in enumerate(zip(ys, ys[1:])): q = p.j(1.5); [quad(p, (u, a, 0), (v, a, 0), (v, b, 0), (u, b, 0), c[(i * 2 + k) % 5], keep=True) for k, (u, v) in enumerate(((-3, q), (q, 3)))]
    ledgeM(p); lid(p, -.55, .2, 2.7, 2.18, k=.085, up=T1(.95), frame=.16); flat(p, [(1.92 + math.cos(i / 6 * TAU) * .5, 1.86 + math.sin(i / 6 * TAU) * .46) for i in range(6)], .04, TIM); flat(p, [(1.92 + math.cos(i / 6 * TAU) * .38, 1.86 + math.sin(i / 6 * TAU) * .33) for i in range(6)], .09, WINP[1], 2); p.box(.62, .8, .6, 0x7d6b54, 2.05, 0, .5, bev=0)
@part('quayCM', seed=1, gutter=.8, ground=True)
def _(p): foot(p); plaster(p, 6, .5, Q); quoinM(p); ledgeM(p); lid(p, 1.83, .56, 1.02, 2.06, up=T1(.95), k=.17); lid(p, -1.40, 1.34, 1.30, 1.12, k=.12, shelf=T1(1)); lid(p, .30, 1.48, .62, .92, k=.16, up=T1(1.03)); p.box(1.9, .42, .36, RAW, -1.45, 0, .46, bev=0)
def edgesM(p): front(p, 6, .13, .12, TIM, 0, -.01, 0, .02, sides='tb'); [quad(p, *[(s * (3 - .065) + a, b, .075) for a, b in ((-.065, .1), (.065, .1), (.065, U), (-.065, U))], TIM) for s in (-1, 1)]; clad(p, -2.9, 2.9, .12, U, 6, 0, over=.06)
@part('upAM', seed=2, gutter=1)
def _(p): edgesM(p); [lid(p, x, .86, 1.02, 1.24, .07, .15, up=T1(1) if x == 0 else None, shelf=T1(1) if x else None) for x in (-1.88, 0, 1.88)]
@part('upBM', seed=3, gutter=1)
def _(p): edgesM(p); lid(p, 0, .24, 1.56, 1.98, .07, .11, up=T1(.96), frame=.13); front(p, 1.96, .13, .28, OLD, 0, .14, 0, .02, sides='tb'); [lid(p, x, .92, .62, 1.06, .07, .16, up=T1(1) if x > 0 else None) for x in (-1.9, 1.9)]
@part('upCM', seed=4, gutter=1)
def _(p):
    edgesM(p); n = 4; a = 2.5; lo = lambda x: .90 - .16 * (1 - (x / a) ** 2); hi = lambda x: 2.02 + .20 * (1 - (x / a) ** 2); X = [lerp(-a, a, i / n) for i in range(n + 1)]
    for i in range(n): u, v = X[i], X[i + 1]; [quad(p, (u, lo(u) + d0, z), (v, lo(v) + d0, z), (v, hi(v) + d1, z), (u, hi(u) + d1, z), c, mat=m) for d0, d1, z, c, m in ((-.14, .13, .20, TIM, 0), (.0, .0, .23, WINP[i % 3], 2))]
    for i in range(1, 6): x = lerp(-a, a, i / 6); quad(p, (x - .05, lo(x), .26), (x + .05, lo(x), .26), (x + .05, hi(x), .26), (x - .05, hi(x), .26), OLD)
    quad(p, (-a, .78, .0), (a, .78, .0), (a, .78, .20), (-a, .78, .20), OLD); quad(p, (-a, 2.12, .20), (a, 2.12, .20), (a, 2.12, .0), (-a, 2.12, .0), TIM)
    for x in (-1.23, 1.23): p.add([(x - .39, .74, .26), (x + .39, .74, .26), (x + .39, .70, .66), (x - .39, .70, .66)], [[3, 2, 1, 0], [0, 1, 2, 3]], T1(1), 10); p.add([(x - .3, .74, .46), (x + .3, .74, .46), (x + .1, 1.02, .44)], [[0, 1, 2]], 0x6f8658, 10)
@part('upDM', seed=4, gutter=1)
def _(p): edgesM(p); lid(p, -.92, .86, .92, 1.24, .07, .15, shelf=T1(1)); lid(p, .92, .86, .92, 1.24, .07, .15, up=T1(1))
@part('hoistM', seed=4, gutter=1)
def _(p): p.box(.2, .24, 1.7, TIM, 0, -.12, .75, bev=0); p.box(.28, .28, .34, 0x8d7a60, 0, -.14, 1.78, bev=0)
@part('sideKM', seed=5, gutter=.8, ground=True)
def _(p): quad(p, (-1.5, 0, .14), (1.5, 0, .14), (1.5, .52, .14), (-1.5, .52, .14), STONE2); plaster(p, 3, .5, Q); lid(p, .1, 1.5, .7, .8, up=T1(1)); quad(p, (-1.5, 2.76, .03), (1.5, 2.76, .03), (1.5, Q, .03), (-1.5, Q, .03), OLD); quad(p, (-1.5, Q - .015, 0), (1.5, Q - .015, 0), (1.5, Q - .015, J), (-1.5, Q - .015, J), dim(TIM, .74))
@part('sideKUM', seed=5, gutter=1)
def _(p): w = 3.45; clad(p, -w / 2, w / 2, .10, U, 4, 0, over=.05); quad(p, (-w / 2, -.01, .09), (w / 2, -.01, .09), (w / 2, .12, .09), (-w / 2, .12, .09), TIM); lid(p, -.1, .92, .62, 1.02, .07)
@part('underKM', seed=5, gutter=1)
def _(p): quad(p, (0, -.015, 0), (J, -.015, 0), (J, -.015, J), (0, -.015, J), dim(TIM, .74)); p.push(0, 0, 0, 0, math.pi / 4); p.box(.15, .9, .30, TIM, 0, -.95, .16, bev=0); p.pop()
@part('sideQM', seed=5, gutter=.8, ground=True)
def _(p): quad(p, (-4.5, 0, .08), (4.5, 0, .08), (4.5, .52, .08), (-4.5, .52, .08), STONE2); plaster(p, 9, .5, Q)
@part('sideUM', seed=6, gutter=1)
def _(p): [quad(p, (-SL / 2, U * i / 3, .04), (SL / 2, U * i / 3, .04), (SL / 2, U * (i + 1) / 3, .01), (-SL / 2, U * (i + 1) / 3, .01), T0([.95, 1.02, .98][i]), keep=True) for i in range(3)]; quad(p, (-SL / 2, -.01, .08), (SL / 2, -.01, .08), (SL / 2, .12, .08), (-SL / 2, .12, .08), TIM)
@part('backQM', seed=7, gutter=.8, ground=True)
def _(p): quad(p, (-3, 0, .08), (3, 0, .08), (3, .52, .08), (-3, .52, .08), STONE2); plaster(p, 6, .5, Q); lid(p, -1.18, .56, .92, 1.9, up=0x6b5a48, k=.17); lid(p, 1.1, 1.52, .7, .72, k=.12)
@part('backUM', seed=8, gutter=1)
def _(p): [quad(p, (-3, U * i / 3, .04), (3, U * i / 3, .04), (3, U * (i + 1) / 3, .01), (-3, U * (i + 1) / 3, .01), T0([.98, .95, 1.02][i]), keep=True) for i in range(3)]; quad(p, (-3, -.01, .08), (3, -.01, .08), (3, .12, .08), (-3, .12, .08), TIM); lid(p, -1.4, .92, .66, 1.0); lid(p, 1.4, .92, .66, 1.0, up=T1(1))
def hullM(p, half, h, z0, z1, rows=6):
    S = [0, .08, .26, .51, .72, .88, 1.]
    for s in (-1, 1):
        for k in range(6): a, b = S[k], S[k + 1]; V = [(s * b * half * 1.004, hull(b) * h + .05, z0), (s * b * half * 1.004, hull(b) * h + .05, z1), (s * a * half, hull(a) * h + .02, z1), (s * a * half, hull(a) * h + .02, z0)]; p.add(V, [[0, 1, 2, 3]] if s < 0 else [[3, 2, 1, 0]], dim(ROOF, [1.0, .9, 1.12, .96, 1.06, .92][k]), 10, 0, True)
def stemM(p, half, h, z, face=1, back=True):
    for s in (-1, 1):
        for (a, u), (b, v) in zip(K5, K5[1:]): V = [(s * a * half * 1.02, u * h + .08, z), (s * b * half * 1.02, v * h + .08, z), (s * b * half * .97, v * h - .14, z), (s * a * half * .97, u * h - .20, z)]; p.add(V + [(q[0], q[1], z - .11 * face) for q in V], ([[3, 2, 1, 0]] + ([[4, 5, 6, 7]] if back else [])) if s * face > 0 else ([[0, 1, 2, 3]] + ([[7, 6, 5, 4]] if back else [])), TIM, 10)
def gableM(p, half, h, z, w, face, win=False):
    P = [(a * half, b * h - .08) for a, b in K5 if a * half < w] + [(w, hull(w / half) * h - .08)]; A = [(w, 0)] + P[::-1] + [(-a, b) for a, b in P[1:]] + [(-w, 0)]; p.push(0, 0, z, 0, 0 if face > 0 else math.pi); flat(p, A, 0, T0(.98), keep=True); quad(p, (-w, -.03, .1), (w, -.03, .1), (w, .12, .1), (-w, .12, .1), TIM)
    if win: flat(p, [(math.cos(i / 8 * TAU) * .62, .78 + math.sin(i / 8 * TAU) * .53) for i in range(8)], .04, TIM); flat(p, [(math.cos(i / 8 * TAU) * .48, .78 + math.sin(i / 8 * TAU) * .39) for i in range(8)], .09, WINP[2], 2)
    p.pop()
@part('roofGM', seed=9, gutter=1)
def _(p):
    half, h = RG; hullM(p, half, h, -4.62, 5.85); stemM(p, half, h, 5.92); stemM(p, half, h, -4.60, -1, False); gableM(p, half, h, 4.95, 2.98, 1, True); gableM(p, half, h, -4.5, 2.98, -1); p.box(.26, .22, 10.5, 0x5a5048, 0, h - .05, .62, bev=0)
    for s in (-1, 1): V = [(s * a * half * .98, b * h - .10, z) for z in (4.95, 5.85) for a, b in K5]; p.add(V, [[i, i + 1, i + 6, i + 5] if s > 0 else [i + 5, i + 6, i + 1, i] for i in range(4)], 0x5d4f40, 10)
    p.lathe([(.08, -.1), (.07, .42), (.30, .62), (.33, .86), (.1, .7)], 6, [0x5a5048, 0x6a6560, 0x74706a, 0x86a3a6], 0, h + .16, 5.8, ang=30)
@part('roofEM', seed=9, gutter=1)
def _(p):
    half, h, zm = RE; p.push(0, 0, zm, 0, math.pi / 2); hullM(p, half, h, -3.12, 3.12); stemM(p, half, h, 3.13); stemM(p, half, h, -3.13, -1); gableM(p, half, h, 2.98, SL / 2, 1); gableM(p, half, h, -2.98, SL / 2, -1); p.box(.26, .22, 6.4, 0x5a5048, 0, h - .05, 0, bev=0); p.pop()
    for f, z in ((1, 4.95), (-1, -4.5)): e = zm + f * half; y = hull((z - zm) / half) * h - .1; V = [(-3.1, y, z), (3.1, y, z), (3.1, -.07, e), (-3.1, -.07, e)]; p.add(V, [[0, 1, 2, 3]] if f > 0 else [[3, 2, 1, 0]], 0x5d4f40, 10); q = [(-3, 0, z), (3, 0, z), (3, y, z), (-3, y, z)]; quad(p, *(q if f > 0 else q[::-1]), T0(.9)); front(p, 6, .24, .10, TIM, 0, -.04, z, .02, sides='b') if f > 0 else None
@part('galleryM', seed=10, gutter=1)
def _(p):
    n = 4; X = [lerp(-2.92, 2.92, i / n) for i in range(n + 1)]; e = lambda x: abs(x / 2.92) ** 2.4; z = lambda x: .96 - .3 * e(x); b = lambda x: .52 + .16 * e(x); g = lambda x: .90 + .16 * e(x)
    for u, v in zip(X, X[1:]): quad(p, (u, -.06, z(u) - .06), (v, -.06, z(v) - .06), (v, b(v), z(v)), (u, b(u), z(u)), T1(1)); quad(p, (u, g(u) - .06, z(u) + .03), (v, g(v) - .06, z(v) + .03), (v, g(v) + .06, z(v) + .03), (u, g(u) + .06, z(u) + .03), TIM); quad(p, (u, -.05, 0), (v, -.05, 0), (v, -.05, z(v) - .06), (u, -.05, z(u) - .06), 0x6f5f4b); quad(p, (u, .0, z(u) - .1), (u, b(u), z(u) - .04), (v, b(v), z(v) - .04), (v, .0, z(v) - .1), T1(.8))
    for s in (-1, 1): p.add([(s * 2.92, -.05, 0), (s * 2.92, -.05, .6), (s * 2.92, .68, .66), (s * 2.92, .68, 0)], [[0, 1, 2, 3], [3, 2, 1, 0]], T1(.96), 10)
    for x in (-2.62, 0, 2.62): p.add([(x, 1.7, .05), (x, 2.2, .1), (x, 2.42, .5), (x, 2.42, .95), (x, 2.54, .95), (x, 2.54, .3), (x, 2.2, .0)], [[0, 1, 6], [1, 2, 5, 6], [2, 3, 4, 5], [6, 1, 0], [6, 5, 2, 1], [5, 4, 3, 2]], TIM, 10)
    for x in (-2.1, -1.15, .75, 1.9): p.add([(x - .2, -.05, .5), (x + .2, -.05, .5), (x + .05, -.55, .55)], [[2, 1, 0], [0, 1, 2]], 0x6f8658, 10)
@part('bayM', seed=11, gutter=1)
def _(p):
    r, a0 = 1.18, math.radians(22.5); p.push(-.22, 0, -.22); ap = r * math.cos(a0); wd = 2 * r * math.sin(a0); p.lathe([(.12, -1.1), (.66, -.62), (r + .02, 0)], 8, [TIM, dim(TIM, .9)], a0=a0, ang=25); p.lathe([(r + .23, U - .05), (.92, U + .66), (.34, U + 1.04), (0, U + 1.74)], 8, [ROOF, dim(ROOF, 1.1), ROOF], a0=a0, ang=20)
    for k in range(-1, 4): p.push(0, 0, 0, 0, k * math.pi / 4); quad(p, (-wd / 2, 0, ap), (wd / 2, 0, ap), (wd / 2, U, ap), (-wd / 2, U, ap), T0(.98)); (quad(p, (-wd / 2, .8, ap + .03), (wd / 2, .8, ap + .03), (wd / 2, 2.2, ap + .03), (-wd / 2, 2.2, ap + .03), TIM), quad(p, (-wd / 2 + .1, .92, ap + .06), (wd / 2 - .1, .92, ap + .06), (wd / 2 - .1, 2.08, ap + .06), (-wd / 2 + .1, 2.08, ap + .06), WINP[k], mat=2)) if 0 <= k <= 2 else None; p.pop()
    p.pop()
@part('chimneyM', seed=12, gutter=1)
def _(p): p.box(.96, 1.4, .6, STONE2, 0, -.6, 0, bev=0); p.box(1.06, .1, .7, STONE1, 0, .8, 0, bev=0); [p.lathe([(.14, .85), (.15, .85 + h)], 4, 0x97806f, x, 0, 0, ang=20) for x, h in ((-.31, .44), (0, .78), (.31, .54))]
# ------------------------------------------------------------------ from far off: one part for each house. Which floors a house has is said once, in src/regions/stair/parts.ts
UPPER = {k: re.findall(r"'(\w*)'", v) for k, v in re.findall(r'(\w): \[([^\]]*)\]', re.search(r'export const UPPER = \{(.*?)\}', open(os.path.join(HERE, '..', '..', '..', 'src', 'regions', 'stair', 'parts.ts')).read()).group(1))}
def far(kind, n, ups, roof):
    def f(p):
        ys = Q + n * U; z0 = 4.5; z1 = z0 + J; wall = lambda a, b, c, d, col: quad(p, a, b, c, d, col, keep=True); c = [T0(.97), T0(1.), T0(.95)]
        wall((-3, 0, z0), (3, 0, z0), (3, Q, z0), (-3, Q, z0), T0(.86) if kind != 'B' else STONE1); wall((3, 0, z0), (3, 0, -z0), (3, ys, -z0), (3, ys, z0), c[0]); wall((-3, 0, -z0), (-3, 0, z0), (-3, ys, z0), (-3, ys, -z0), c[2]); wall((3, 0, -z0), (-3, 0, -z0), (-3, ys, -z0), (3, ys, -z0), c[2])
        if n: wall((-3, Q, z1), (3, Q, z1), (3, ys, z1), (-3, ys, z1), c[1]); wall((3, Q, z1), (3, Q, z0), (3, ys, z0), (3, ys, z1), c[0]); wall((-3, Q, z0), (-3, Q, z1), (-3, ys, z1), (-3, ys, z0), c[2])
        rect = lambda x, y, w, h, z, col, m=0: quad(p, (x - w / 2, y, z), (x + w / 2, y, z), (x + w / 2, y + h, z), (x - w / 2, y + h, z), col, mat=m)
        rect(0, 2.76, 6, .44, z0 + .06, OLD)
        if kind == 'A': rect(.98, 1.1, 2.9, 1.2, z0 + .06, 0x4a3b2e); rect(-1.85, .5, 1.1, 2.0, z0 + .06, T1(.9))
        elif kind == 'B': rect(-.55, .1, 2.8, 2.2, z0 + .06, T1(.9))
        else: rect(1.83, .5, 1.1, 2.0, z0 + .06, T1(.9)); rect(-1.4, 1.3, 1.4, 1.1, z0 + .06, dim(WINP[0], .72), 2)
        for i, u in enumerate(ups):
            y = Q + i * U
            if u == 'C': rect(0, .80 + y, 5.0, 1.35, z1 + .06, dim(WINP[0], .70), 2)
            elif u == 'B': rect(0, y + .24, 1.7, 1.95, z1 + .06, T1(.94)); rect(-1.9, y + .92, .8, 1.1, z1 + .06, dim(WINP[1], .72), 2)
            else: rect(-1.88, y + .82, 1.2, 1.3, z1 + .06, dim(WINP[2], .68), 2); rect(1.88, y + .82, 1.2, 1.3, z1 + .06, dim(WINP[0], .70), 2); (rect(0, y + .82, 1.1, 1.3, z1 + .06, T1(1)) if n < 4 else None)
        K = [(0, 1.), (.15, .75), (.60, .46), (1., .0)]; half, h = (RG[0], RG[1]) if roof == 'G' else (RE[0], RE[1]); a, b = (-4.95, 5.85) if roof == 'G' else (-3.15, 3.15); p.push(0, ys, 0 if roof == 'G' else RE[2], 0, 0 if roof == 'G' else math.pi / 2)
        for s in (-1, 1):
            for (q, u), (r, v) in zip(K, K[1:]): V = [(s * r * half, v * h, a), (s * r * half, v * h, b), (s * q * half, u * h + .1, b), (s * q * half, u * h + .1, a)]; p.add(V, [[0, 1, 2, 3]] if s < 0 else [[3, 2, 1, 0]], dim(ROOF, [1.08, .96, 1.02][K.index((q, u))]), 10, 0, True)
        for f_, z in ((1, (z1 if roof == 'G' else 3.0)), (-1, (-4.5 if roof == 'G' else -3.0))): G = [(-half, 0), (half, 0), (.60 * half, .46 * h), (0, h), (-.60 * half, .46 * h)]; p.push(0, 0, z, 0, 0 if f_ > 0 else math.pi); flat(p, G, 0, T0(.98), keep=True); p.pop()
        # the dark edge of the roof: without it a gable far away has no top
        if roof == 'G':
            for s in (-1, 1):
                for (x0, y0), (x1, y1) in (((half, .02), (.52 * half, .52 * h)), ((.52 * half, .52 * h), (0, h + .1))): V = [(s * x0, y0 - .34, b + .01), (s * x0, y0 + .06, b + .01), (s * x1, y1 + .06, b + .01), (s * x1, y1 - .34, b + .01)]; p.add(V, [[0, 1, 2, 3]] if s > 0 else [[3, 2, 1, 0]], OLD, 10, 0, True)
        p.pop()
        if roof == 'E': rect(0, ys - .34, 6.3, .36, z1 + .16, OLD)
    return f
for kd in 'ABCK':
    for n, ups in enumerate(UPPER[kd]): part(f'far{kd}{len(ups) + 1}', seed=20 + n, ao=.5, gutter=1)(far(kd, len(ups), ups, 'E' if kd == 'C' else 'G'))
