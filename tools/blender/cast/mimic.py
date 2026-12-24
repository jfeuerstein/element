"""The shapes a face takes, for everybody at once: how far each point of a head moves when its brow comes down, its cheeks lift, its jaw drops ...
A shape is a handful of muscle pulls on the surface of a mean head: (degrees round from the nose, height, reach round, reach up and down, and how far it
goes OUT of the head, UP, and ROUND towards the ear, in thousandths of a head unit). They are baked into one small picture, src/models/mimic.data.ts, that
the vertex shader reads for skin, hair, beard and outline alike (src/models/mimic.ts), so nothing is stored per person. usage: python3 mimic.py"""
import os, base64, zlib, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); GW, GH, A1, Y0, Y1, TOP = 32, 40, 120., -.030, .150, .009     # cells round and up, the last degree, lowest and highest point, the largest move
CY, MY, NY, EY, BR = .006, .040, .055, .0925, .112                                                                # chin, mouth, nose, eye, brow of the mean head; the shader brings every other head to these
S = dict(
    # the brow mass comes down over the eyes and in towards the nose; the bridge folds, the outer ends stay up
    brow_down=[(14, .108, 20, .0075, 3.6, -3.4, -1.6), (40, .110, 14, .0075, 2.2, -1.2, -.6), (0, .1035, 9, .0055, 1.8, -2.4, 0), (0, .0930, 9, .0045, -1.4, 0, 0), (22, .127, 24, .008, -1.2, -2.0, -.6), (30, .078, 14, .006, .8, 1.0, 0)],
    # it goes up: the ridge flattens out and the skin of the forehead bunches above it
    brow_up=[(20, .1115, 28, .010, -1.8, 4.6, 0), (20, .130, 30, .008, 1.8, 2.4, 0), (24, .1010, 18, .005, -.8, 1.8, 0), (30, .080, 16, .007, -.6, -.6, 0)],
    # the cheek is pushed up into a ball under the eye, a fold runs from the nose round the corner of the mouth, the corner goes back
    smile=[(43, .0655, 15, .0105, 6.0, 3.6, .8), (64, .054, 17, .015, 3.8, 1.6, 0), (30, .0785, 13, .0055, 1.8, 2.4, 0), (36, .0405, 13, .0085, -1.6, .8, 1.8), (22, .040, 9, .008, -.6, 1.4, 2.2), (11, .0565, 8, .005, .8, 1.0, 1.8), (15, .010, 30, .012, .6, 2.2, 0), (58, .024, 18, .012, -1.6, 1.2, 0)],
    # the lids are pressed together from below
    squint=[(32, .0785, 16, .0055, 2.2, 2.4, 0), (46, .072, 13, .008, 1.6, 1.4, 0), (30, .1085, 22, .006, 1.2, -1.6, 0), (52, .093, 9, .009, .8, 0, -.8)],
    # the jaw hangs: cheeks drawn in between bone and jaw, the bone stands out, the chin narrows and comes forward
    jaw=[(47, .0350, 17, .0155, -5.4, 0, 0), (74, .032, 16, .017, -3.6, 0, 0), (56, .0665, 15, .009, 1.8, 0, 0), (30, .0480, 12, .009, -1.6, -.8, -.6), (0, .0100, 26, .012, 1.6, -2.8, 0), (36, .0080, 16, .012, -1.6, -1.2, -1.6), (0, .0480, 12, .005, -.8, .6, 0)],
    # the corners are dragged down, the chin is pushed up into a ball and the lower lip out
    frown=[(26, .0375, 9, .0065, .6, -3.0, .6), (33, .0225, 12, .0090, 2.8, -1.8, 0), (62, .020, 14, .011, 2.2, -.8, 0), (0, .0195, 13, .0075, 2.4, 2.6, 0), (0, .0345, 14, .0035, 2.4, 1.0, 0), (42, .060, 16, .010, -1.4, -2.2, 0), (35, .043, 9, .006, -1.4, 0, 0)],
    # an o: lips forward and together, cheeks in
    pucker=[(0, .0400, 17, .0085, 5.0, 0, 0), (19, .0395, 9, .008, 1.6, 0, -2.8), (38, .0420, 12, .012, -3.6, 0, -.8), (0, .0560, 11, .005, -.6, -.8, 0)],
    # teeth bared: the wings of the nose and the upper lip are pulled up, the skin beside the nose heaps up under the eye
    sneer=[(11, .0565, 8, .0055, 1.4, 2.6, 1.2), (24, .0680, 10, .0075, 3.4, 2.8, 0), (8, .0465, 14, .0040, .8, 2.4, .6), (30, .0480, 9, .0060, -2.2, .8, 1.0), (0, .0930, 8, .005, -1.0, 1.0, 0)])
a, y = np.meshgrid((np.arange(GW) + .5) / GW * A1, Y0 + (np.arange(GH) + .5) / GH * (Y1 - Y0)); out = []
# a face is not a ball: the pull "out" goes ahead near the middle and to the side on the cheek, and nothing moves past the jaw, on the throat or at the edges
fade = np.clip((A1 - 8 - a) / 26, 0, 1) * np.clip((y - (CY - .026)) / .018, 0, 1) * np.clip((Y1 - .003 - y) / .016, 0, 1); fade = fade * fade * (3 - 2 * fade)
for name, P in S.items():
    D = np.zeros((GH, GW, 3)); r = np.radians(a)
    for (t, h, st, sy, o, u, s) in P:
        # what sits on the middle line counts once, what sits beside it is met by its twin from the other side, turned round
        for sg in ((1, -1) if t else (1,)):
            w = np.exp(-((a - sg * t) / st) ** 2 - ((y - h) / sy) ** 2); D[..., 0] += w * (o * np.sin(r) + sg * s * np.cos(r)); D[..., 1] += w * u; D[..., 2] += w * (o * np.cos(r) - sg * s * np.sin(r))
        if t and t < st * 1.2: D *= 1                       # near the middle the two add up on purpose: a brow is one bar
    D *= fade[..., None] / 1000; D[..., 0] *= np.clip(a / 9, 0, 1)      # the middle line stays in the middle
    m = np.abs(D).max(); assert m < TOP, (name, m); out.append(D); print(f'{name:10s} largest move {m * 1000:.1f}')
T = np.concatenate(out, 1); b = np.clip(np.round((T / TOP * .5 + .5) * 255), 1, 255).astype(np.uint8); z = base64.b64encode(zlib.compress(np.moveaxis(b, 2, 0).tobytes(), 9)).decode()
open(os.path.join(HERE, '..', '..', '..', 'src', 'models', 'mimic.data.ts'), 'w').write(f"// Made by tools/blender/cast/mimic.py. Do not edit by hand.\nexport const MIM = {{ w: {GW}, h: {GH}, n: {len(S)}, a: {np.radians(A1):.5f}, y0: {Y0}, y1: {Y1}, top: {TOP}, at: [{CY}, {MY}, {NY}, {EY}], z: '{z}' }};\n"); print(len(z), 'characters')
