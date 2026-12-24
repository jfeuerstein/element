"""Water thrown up by something that falls into it, steps into it or comes out of it: eight drawings of a crown. Tongues stand up out of a ring, bend outward, let go and are hollowed into crescents; a low skirt of foam runs out under them.
Sheets with a drawn outline (sheet.py); the edge is foam. Writes src/models/fx.splash.data.ts."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet import *
def crown(f, n=8):
    s = f / (n - 1); r0 = .16 + .26 * (1 - (1 - min(1, s * 1.3)) ** 2); L = []
    for i in range(7): a = (i + .55 * (h(i, 1) - .5)) / 7 * 6.283; tall = .52 + .62 * h(i, 2); L.append(sheet(way(a) * r0 + UP * .0, way(a + .5 * (h(i, 3) - .5)), .34 + .16 * h(i, 4), tall * (1 - .30 * s), .165 + .05 * h(i, 5), min(1, s * (1 + .12 * (i % 3))), 7 + i * 3, .9 * (h(i, 6) - .5), .45, 2, .30, .85, 26, 1.15, .52, (.20, .98)))
    for i in range(6): a = (i + .5 * h(i, 11)) / 6 * 6.283; L.append(sheet(way(a) * (r0 * .8), way(a), .40 + .20 * h(i, 13), .07 + .08 * h(i, 14), .24, min(1, s * 1.05), 61 + i * 3, .4 * (h(i, 16) - .5), .3, 3, .36, 0, 20, 2., .60))
    return join(L)
if __name__ == '__main__': pack('splash', [crown(f) for f in range(8)])
