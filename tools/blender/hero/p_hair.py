"""The hero's hair. It is drawn and built like everyone else's (`player` in tools/blender/cast/designs.py, tools in hair.py there), but laid on the
hero's own sculpted skull and saved as one more part of the hero. Needs tools/blender/cast/work/player/old.json (`node tools/blender/cast/dump.mjs player`)."""
import os, sys; D = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [D, os.path.join(D, '..', 'cast')]
import hair, designs
from kit import *
f = np.load(cloth.work('figure.npz')); on = np.isin(f['tag'], (6, 27, 28, 29, 44, 45, 46, 47, 48)); F = f['F'][on]; use = np.unique(F[F >= 0]); ren = np.full(len(f['P']), -1); ren[use] = np.arange(len(use)); ear = np.zeros(len(f['P'])); e = f['F'][f['tag'] == 29]; ear[np.unique(e[e >= 0])] = 1
p = Person('player'); h = hair.Do(p, dict(H=p.to(b2g(f['P'][use])), F=np.where(F >= 0, ren[F], -1), ear=ear[use])); designs.DO['player'](h); h.shadows(); L = h.parts; b = 0; G = []
for q in L: G.append(np.where(q['F'] >= 0, q['F'] + b, -1)); b += len(q['P'])
k = {a: np.concatenate([q[a] for q in L]) for a in 'WLKGS'}; cloth.save('hair', p.fig(np.concatenate([q['P'] for q in L])), np.concatenate(G), np.concatenate([q['C'] for q in L]), k.pop('W'), N=g2b(np.concatenate([q['N'] for q in L])), U=g2b(np.concatenate([q['U'] for q in L])), **k); print('locks', h.num)
