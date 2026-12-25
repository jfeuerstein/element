"""Packs the clothes of one person into src/models/bodies/<id>.ts. Refuses a figure that is not dressed."""
from kit import *
sys.path.append(os.path.join(HERE, '..', '..')); import figure_pack as fp
def covered(sp):
    """Dressed or nothing: every garment named in `need` is there, and bare skin is only hands and the part of the arm, foot or neck the design leaves free."""
    need = set(sp['need']); assert {'coat', 'trousers'} <= need or {'robe'} <= need, 'a figure needs a coat and trousers'; assert need <= set(PARTS), ('the figure is only ever packed dressed; missing', need - set(PARTS))
    for n, p in PARTS.items():
        q = p['P'][np.asarray(p.get('K', np.zeros(len(p['P'])))) == 1]
        if not len(q): continue
        s = np.where(q[:, 0] > 0, (q - JP['aL']) @ AX['L'], (q - JP['aR']) @ AX['R']); ok = (np.abs(q[:, 0]) > SH * .7) & (s > sp.get('armfree', .40)) | (q[:, 2] > HY + sp.get('neckfree', .44)) & (np.abs(q[:, 0]) < .1) | (q[:, 2] < ty(sp.get('footfree', 1.9))); assert ok.all(), (n, 'shows skin that belongs under cloth', q[~ok][:3])
def pack(sp):
    covered(sp); parts = []
    for name, d in PARTS.items():
        P, F, C, W = d['P'], d['F'], d['C'], d['W']; n = len(P); N0 = normals(P, F); g = lambda k, v: np.asarray(d[k], float) if k in d and d[k] is not None else v; N, U, L, S, K, G = g('N', N0), g('U', N0), g('L', np.ones(n)), g('S', np.zeros(n)), g('K', np.zeros(n)), g('G', np.zeros((n, 4))); parts.append(dict(P=b2g(P), F=F, C=C, N=b2g(N), U=b2g(U), L=L, S=S, K=K, G=G, W=W)); print(f'  {name:10s} {n:6d} points {len(F):6d} faces')
    A = fp.split(parts); assert np.isfinite(A['P']).all(); A['J'], A['W'] = fp.joints(A['W']); head, z, _ = fp.pack(**A, **fp.KIND[os.environ.get('CAST_KIND', '') + 'BODY']); assert head['n'] < 80000 and head['t'] < 80000, (head['n'], head['t']); dst = os.environ.get('BODY_OUT') or os.path.join(HERE, '..', '..', '..', '..', 'src', 'models', 'bodies'); os.makedirs(dst, exist_ok=True); r = lambda v: [round(float(x), 5) for x in v]
    b = fp.write(os.path.join(dst, ID + '.ts'), 'BODY', "// Made by tools/blender/cast/body (see its README). Do not edit by hand.\n// Hands start from the CC0 stylised sculpts of Blender Studio's Human Base Meshes, by Julien Kaspar.", head, z, pal=list(PAL), dim={k: r(v) if isinstance(v, (list, tuple)) else round(float(v), 4) for k, v in sp.get('dim', {}).items()}); print('points', head['n'], 'triangles', head['t'], 'packed', b // 1024, 'KB')
