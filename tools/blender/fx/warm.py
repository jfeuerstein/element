"""Warm air going up, the mark a glider steers for: a dozen drawings of one whole column that follow each other without a seam. Its foot is at the origin, y goes from 0 to 1 and the radius is 1 or so; the game stretches it to the column that is meant.
Thin strokes, drawn to a point at both ends, on five lanes round an empty middle. They leave the spot where the fire was close together, lean a little as they climb, and at the top bend outward and lie down: so there is an open flower to see from above, where straight strokes were dots. Every stroke is wholly given by how high it is, and in one round each climbs to where the one above it began.
A point lies on the middle line of its stroke, its normal is the way out from there: how thick the stroke is, the game decides (never under a line's width from afar). Painted: how thick, how high. Colours and the clear space round people are in src/models/warm.ts. Writes src/models/fx.warm.data.ts."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
N, ROUND, LANES, SIDES, KNOTS = 12, 5, 5, 4, 12      # drawings, strokes above one another on a lane
def soft(a, b, x): q = min(1., max(0., (x - a) / (b - a))); return q * q * (3 - 2 * q)
def at(l, u):
    """Where lane l is at height u."""
    inner = l % 3 == 2; w = (.52 if inner else .86) + .16 * h(l, 3); r = w * (.13 + .55 * soft(-.05, .32, u) + .30 * u) + .11 * math.sin(27 * u + 6 * h(l, 11)) * soft(.05, .3, u) + (.6 if inner else .85) * max(0., u - .68) ** 1.4 * 3.0
    a = 6.2832 * (l + .55 * h(l, 5)) / LANES + (1.3 + .8 * h(l, 7)) * u + .42 * math.sin(21 * u + 6 * h(l, 9)); y = u - .62 * max(0., u - .78) ** 1.5 * 2.4
    return np.array((math.cos(a) * r, y, math.sin(a) * r))
def drawing(f):
    P, Q, T, A = [], [], [], []
    for l in range(LANES):
        L, fat = ((.155, 1.) if l % 3 == 0 else (.12, .74) if l % 3 == 1 else (.09, .52))
        for m in range(ROUND + 1):
            u0 = (m - 1 + h(l, 1) + f / N) / ROUND; us = [u0 + L * i / (KNOTS - 1) for i in range(KNOTS)]
            if us[-1] <= .01 or us[0] >= .99: continue
            o = len(P)
            for i, u in enumerate(us):
                c = min(.999, max(0., u)); p = at(l, c); d = at(l, min(1., c + .01)) - at(l, max(0., c - .01)); d = d / np.linalg.norm(d); s = np.cross(d, (0., 1., 0.) if abs(d[1]) < .9 else (p[0], 0., p[2])); s /= np.linalg.norm(s); q = np.cross(d, s); k = i / (KNOTS - 1)
                w = fat * math.sin(math.pi * k ** .8) ** .8 * soft(0., .05, u) * (1 - soft(.90, 1., u)) if 0 < i < KNOTS - 1 else 0.
                for j in range(SIDES): a = 6.2832 * (j + .5) / SIDES; P.append(p); Q.append(s * math.cos(a) + q * math.sin(a)); A.append((w, c))
            for i in range(KNOTS - 1):
                for j in range(SIDES): a, b = o + i * SIDES + j, o + i * SIDES + (j + 1) % SIDES; T += [(a, b, b + SIDES), (a, b + SIDES, a + SIDES)]
    P, Q, T = np.array(P), np.array(Q), np.array(T); X = P + Q * .01; c = np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); bad = (c * Q[T].mean(1)).sum(1) < 0; T[bad] = T[bad][:, ::-1]
    return P, Q, T, np.array(A)
if __name__ == '__main__': pack('warm', [drawing(f) for f in range(N)])
