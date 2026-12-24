"""Dust, drawn by drawing: three little films in one pack. 0-7 a kick (thrown along z from a heel), 8-15 a puff (outward all round), 16-23 a ring (a low roll that runs outward from a fall).
Every film is a fan of sheets (sheet.py): thin at the heel, big and torn at the front. They shoot out, stand for a moment, let go of the heel, are hollowed like a waning moon and end as a few crescents. Writes src/models/fx.dust.data.ts."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet import *
def fan(s, L, seed):
    """L: rows of angle, how far, how high, half width, roll, how much older than the rest, scallops, how deep, pointed or not, how late it bends up (5 stands on end at the front)"""
    return join([sheet(way(a) * .03, way(a), far, H, W, min(1, s * (1 + old)), seed + i * 7, roll, .4, b, dp, pt, 30, lf) for i, (a, far, H, W, roll, old, b, dp, pt, lf) in enumerate(L)])
KICK = ((.06, .84, .44, .30, .30, 0, 4, .40, 0, 3.4), (-.36, .92, .26, .24, -.30, .10, 3, .38, 0, 3.), (.46, .80, .30, .23, .45, .06, 3, .38, 0, 3.), (.12, 1.36, .10, .12, 1.0, .16, 1, .3, .9, 1.6), (-.06, .70, .42, .20, 1.35, .10, 3, .36, .2, 1.6), (-.85, .64, .13, .13, .5, .20, 2, .35, .3, 2.), (.98, .58, .17, .13, -.6, .22, 2, .35, .4, 2.))
PUFF = ((.3, .64, .32, .25, .3, 0, 4, .40, 0, 3.), (1.45, .74, .22, .23, -.4, .10, 3, .38, 0, 2.6), (2.5, .54, .42, .24, -.9, .05, 4, .40, 0, 2.), (3.7, .76, .24, .23, .35, .12, 3, .40, 0, 2.8), (4.9, .60, .34, .24, .8, 0, 3, .40, 0, 2.4), (.95, .92, .08, .10, .6, .2, 1, .3, .9, 1.6), (3.1, .88, .11, .10, -.7, .2, 1, .3, .9, 1.6), (5.7, .40, .52, .16, 1.0, .18, 3, .4, .4, 1.4))
kick = lambda f: fan(f / 7, KICK, 3); puff = lambda f: fan(f / 7, PUFF, 41)
def ring(f):
    """A skirt of dust: broad sheets that overlap all the way round and lean outward, a few pointed ones between them."""
    s = f / 7; r0 = .16 + .40 * (1 - (1 - min(1, s * 1.4)) ** 2); L = []
    for i in range(9): a = (i + .5 * (h(i, 31) - .5)) / 9 * 6.283; L.append(sheet(way(a) * r0, way(a + .3 * (h(i, 32) - .5)), .44 + .16 * h(i, 33), .14 + .13 * h(i, 34), .235 + .06 * h(i, 35), min(1, s * (1 + .10 * (i % 3))), 90 + i * 3, .5 * (h(i, 36) - .5), .4, 3, .38, 0, 20, 2.4))
    for i in range(5): a = (i + .3 + .5 * h(i, 41)) / 5 * 6.283; L.append(sheet(way(a) * r0, way(a + .5 * (h(i, 42) - .5)), .70 + .16 * h(i, 43), .06 + .08 * h(i, 44), .085, min(1, s * 1.2), 140 + i * 3, .8 * (h(i, 46) - .5), .4, 1, .3, .8, 20, 1.8))
    return join(L)
if __name__ == '__main__': pack('dust', [kick(f) for f in range(8)] + [puff(f) for f in range(8)] + [ring(f) for f in range(8)])
