"""Dust, drawn by drawing: three little films in one pack. 0-8 a kick (tongues thrown along z from a heel), 9-17 a puff (a rolling heap), 18-25 a ring (a low roll that runs outward from a fall).
All of them are thick and dense at first, open as they roll, and are eaten away from the ground up. Writes src/models/fx.dust.data.ts."""
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1., max(0., (x - a) / (b - a))))
def worn(F, q, seed, top, amp=.30):
    """Eats the drawing: from the ground up, in big round bites, until only the crests hang in the air."""
    Y = F.ax[1][None, :, None]; n = noise(F, (2.6, 3.4, 2.6), seed) * .65 + noise(F, 6.1, seed + 3) * .35
    if q > 0: low = 1 - np.clip(Y / top, 0, 1); m = n - .62 * low; F.d = np.maximum(F.d, (np.quantile(m[(F.d < -.01) & (np.broadcast_to(Y, F.d.shape) > 0)], .90 * q ** 1.1) - m) * amp)
    F.d = np.maximum(F.d, -Y + .0)                          # it stands on the ground
def warp(F, amp, seed): F.warp = [noise(F, 2.3, seed + k * 7.3) * amp + noise(F, 5.5, seed + k * 3.1 + 40) * amp * .35 for k in range(3)]
def hook(F, a, H, fwd, out, w, turn, k=.07, n=16):
    """A tongue of dust: broad where it leaves the ground, round at the shoulder, bent over the way it goes and drawn out to a blunt end. turn: how far the head has rolled over."""
    t = np.linspace(0, 1, n); g = np.clip((t - .45) / .55, 0, 1); an = g * turn; rr = H * .30; c = np.array([a[0] + out * .75, H * .70, a[2] + fwd * .55]); P = np.zeros((n, 3)); up = np.clip(t / .45, 0, 1)
    P[:, 0] = a[0] + out * t; P[:, 1] = np.where(t < .45, a[1] + (c[1] - a[1]) * up ** .85, c[1] + np.sin(an) * rr); P[:, 2] = np.where(t < .45, a[2] + (c[2] - rr - a[2]) * up ** 1.5, c[2] - np.cos(an) * rr)
    F.tube(P, w * (1.45 - .95 * t + .16 * np.exp(-((t - .52) / .16) ** 2)) * np.sqrt(np.clip(1.06 - np.clip((t - .60) / .40, 0, 1) ** 2.2, .03, 1)), k)
def kick(f, n=9):
    """One mass that climbs away from the heel and breaks into three or four tongues at its crest."""
    s = f / (n - 1); e = 1 - (1 - min(1, s * 1.9 + .42)) ** 3; q = ss(.36, 1.0, s); F = Field((-.86, -.06, -.46), (.86, 1.06, 1.80), .031); warp(F, .06, 5); L = .80 * e + .24 * s
    for i in range(6):
        u = i / 5; r = (.10 + .13 * u ** 1.1) * (.62 + .38 * e) * (1 - .12 * q); wd = (.12 + .17 * u) * (.55 + .55 * e)
        for j in (-1, 0, 1): F.ball((j * wd + .06 * (h(i, j) - .5), r * (.60 + .22 * u) + (.06 * u if j == 0 else 0), -.12 + L * u * (1 - .12 * abs(j))), r * (1.1 if j == 0 else .78 + .32 * h(i, j, 2)), .055, (1.08, .95, 1.12))
    for x, u, H, w, tn in ((-.22, .58, .52, .135, 3.0), (.12, .84, .70, .165, 2.7), (.32, .52, .42, .120, 3.1), (-.32, .98, .42, .125, 2.8), (.36, 1.0, .34, .10, 2.8)):
        H *= e * (1 + .14 * s); x *= .6 + .5 * e; hook(F, (x * .85, .04, -.18 + L * u), H, H * (.75 + .45 * s), x * (.55 + .6 * s), w * (.62 + .38 * e) * (1 - .22 * q), tn * (.55 + .45 * min(1, s * 2)))
    worn(F, q, 3, .62 * e); return mesh(F, 1000, soft=.05, small=.0003)
def puffs(f, n=9):
    """A heap of round lobes that opens like a flower: each rolls over outward."""
    s = f / (n - 1); e = 1 - (1 - min(1, s * 1.7 + .42)) ** 3; q = ss(.32, 1.0, s); F = Field((-1.05, -.06, -1.05), (1.05, .92, 1.05), .034); warp(F, .055, 11); F.ball((0, .10 * e, 0), .24 * (.7 + .5 * e), .05, (1.25, .8, 1.25))
    for i in range(7): a = i * .8976 + .45 * h(i, 1); r0 = (.30 + .10 * h(i, 2)) * (.45 + .80 * e); r = (.150 + .075 * h(i, 3)) * (.62 + .40 * e) * (1 - .15 * q); F.ball((math.sin(a) * r0, r * .74 + .06 * s * h(i, 4), math.cos(a) * r0), r, .045, (1.05, .95, 1.05))
    for i in range(4): a = i * 1.571 + .5 * h(i, 9); r = (.140 + .075 * h(i, 13)) * (.6 + .42 * e) * (1 - .15 * q); F.ball((math.sin(a) * .19 * e, (.27 + .15 * h(i, 12)) * e + .16 * s, math.cos(a) * .19 * e), r, .045)
    for i in range(5): a = i * 1.257 + .5 * h(i, 16); H = (.24 + .22 * h(i, 17)) * e; R = .20 + .16 * e; d = (math.sin(a), math.cos(a)); g = np.linspace(0, 1, 12); an = g * (1.6 + 1.4 * min(1, s * 2)); P = np.stack([d[0] * (R + H * .5 * (1 - np.cos(an))), .06 + H * np.sin(an * .62) * 1.05, d[1] * (R + H * .5 * (1 - np.cos(an)))], 1); F.tube(P, (.095 + .03 * h(i, 18)) * (.6 + .4 * e) * (1 - .25 * q) * np.sqrt(np.clip(1.08 - g ** 2.4, .03, 1)), .05)
    worn(F, q, 17, .62 * e); return mesh(F, 950, soft=.05, small=.0003)
def ring(f, n=8):
    s = f / (n - 1); e = 1 - (1 - min(1, s * 1.5 + .22)) ** 2.6; q = ss(.30, 1.0, s); R0 = .30 + .70 * e; F = Field((-1.42, -.05, -1.42), (1.42, .46, 1.42), .034); warp(F, .05, 23); N = 13
    for i in range(N):
        a = (i + .5 * h(i, 1)) / N * 6.283; r = (.070 + .060 * h(i, 2)) * (.75 + .45 * math.sin(3.14 * min(1, s * 1.3 + .15))) * (1 - .25 * q); R = R0 * (.93 + .13 * h(i, 3)); d = np.array([math.sin(a), 0, math.cos(a)]); t = np.array([d[2], 0, -d[0]])
        F.ball(d * R + (0, r * .62, 0), r, .055, (1.25, .95, 1.25)); g = R * 6.283 / N * .62; F.tube([d * R - t * g + (0, r * .3, 0), d * R * 1.02 + (0, r * .5, 0), d * R + t * g + (0, r * .3, 0)], [r * .5, r * .8, r * .45], .05)
        H = (.13 + .20 * h(i, 4)) * (.5 + .5 * e); F.lick(d * R + (0, 0, 0), d * (R + .02) + (0, H * 1.25, 0), d * (R + H * .75) + t * .08 * (h(i, 6) - .5) + (0, H * .82, 0), r * .72, .045, .45, root=.9)
    worn(F, q, 29, .30, .24); return mesh(F, 1050, soft=.04, small=.0002)
if __name__ == '__main__': pack('dust', [kick(f) for f in range(9)] + [puffs(f) for f in range(9)] + [ring(f) for f in range(8)])
