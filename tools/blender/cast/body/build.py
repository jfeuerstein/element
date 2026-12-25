"""Builds one person: blender -b --python build.py -- pao. Joints and look come from rigs/<id>.json (measure.mjs), clothes from people.py."""
import os, sys, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import figure, hang, people, pack, wear, layers
sp = people.CAST[ID]; t0 = time.time(); wear.start(figure.make(sp)); print('body', round(time.time() - t0, 1)); sp['wear'](); wear.marks()
for n in ('coat', 'jack', 'shirt'):
    if n in PARTS: wear.crumbs(n); n != 'shirt' and wear.back(n)
layers.rule()      # what lies under other cloth
o = people.PARTSURF('jack') if 'jack' in PARTS else wear.SHELL['coat']; at = lambda a, h: float(o.ray(B(0, h, 0), B2(np.cos(a), 0, np.sin(a)), .5) or .12); q = np.concatenate([d['P'] for n, d in PARTS.items() if n[:5] in ('skirt', 'sideL', 'sideR', 'trous')]); q = np.abs(q[np.abs(q[:, 2] - HY + .02) < .015]).max(0)
def thigh():
    """How far cloth over a raised thigh stands off its bone, near the hip and at the knee, and how far below the hip the knee is (`uThigh`, hung.ts). Never further than it does on the hero."""
    a, b = JP['lL'], JP['sL']; ln = np.linalg.norm(b - a); T = (b - a) / ln; P = np.concatenate([d['P'] for n, d in PARTS.items() if n[:5] == 'trous']); P = P[P[:, 0] > .005]; t = (P - a) @ T / ln; d = P - a - np.outer((P - a) @ T, T); r = np.linalg.norm(d, axis=1); f = d[:, 1] < -.3 * r
    return [min(most, float(np.quantile(q, .95)) + .012) if len(q) > 20 else most for u, v, most in ((.12, .40, .124), (.80, 1.02, .104)) for q in [r[f & (t > u) & (t < v)]]] + [float(HY - .030 - b[2])]
sp['dim'] = dict(front=at(np.pi / 2, .27), belly=at(np.pi / 2, .16), back=-at(-np.pi / 2, .10), hip=at(0, .09), hem=[float(q[0]), float(q[1]), RIGD['dim']['hem'][2]], thigh=thigh(), **sp.get('dim', {})); sp['dim']['thigh'] = [.124, .104, sp['dim']['thigh'][2]] if sp.get('two') else sp['dim']['thigh']      # two skirts, one over the other
print('dim', {k: np.round(v, 3).tolist() for k, v in sp['dim'].items()})
print('clothes', round(time.time() - t0, 1)); pack.pack(sp); print('done', round(time.time() - t0, 1))
