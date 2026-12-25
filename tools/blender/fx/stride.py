"""The wind that carries a runner: six drawings that go round and round, under and behind the feet of somebody who runs on air. z is the way they go, 0 on the ground between the feet.
Two sails, one for each foot. Each starts in front of the toes, lies round the outside of the foot and streams back along the ground: its bright edge at the height of the ankle, the sheet lies out from it over the ground and turns up at the end like a wing tip, so there is something of it to see from behind too. From the side it is a long low stroke, from behind two wings with the feet standing free between them, from above a horseshoe. (Edges alone, seen from behind, were a pair of skis.) They take turns: while one reaches back the other gathers. The old mark (`wake` in wind.py) was a small dish left lying well behind, now and then.
Drawn like all wind (WIND_LOOK in src/models/air.ts). Writes src/models/fx.stride.data.ts."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
from wind import sheet, join, THIN
def sail(s, ph):
    """One side (s -1 or 1), ph 0-1 how far through its turn."""
    q = .5 - .5 * math.cos(6.2832 * ph); L = 1.25 + .55 * q; roll = 6.2832 * ph
    def edge(t): return np.array([s * (-.10 + .42 * min(1., t / .30) ** .7 + .10 * t + .03 * math.sin(roll + 7 * t) * t), .10 + .05 * math.sin(3.1416 * min(1., t / .5)) + (.30 + .16 * q) * t ** 2.2 + .035 * math.sin(roll - 8 * t) * t, .50 - .22 * (t / .3 if t < .3 else 1) - L * max(0., t - .12) ** 1.05])
    def back(t): return np.array([s * .95, -.50 + 1.7 * t, -.35])
    B = [sheet(edge, back, .50 + .08 * q, .022, 30, .95, .72, .10)]
    def fine(t): return np.array([s * (.16 + .20 * t), .03 + .16 * t * t, -.55 - .25 * q - (.35 + .2 * q) * t])
    B.append(sheet(fine, back, .05, .016, 12, .8, .8, us=THIN)); return B
def stride(f, n=6): return join(sail(1, f / n) + sail(-1, (f / n + .5) % 1))
if __name__ == '__main__': pack('stride', [stride(f) for f in range(6)])
