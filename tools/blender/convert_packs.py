"""Turns people packed the old way (before figure_pack.py) into the new form, without Blender: python3 tools/blender/convert_packs.py [files]
Without names it goes through src/models/hero.data.ts, heads/*.ts and bodies/*.ts. A file already in the new form is left alone, so it can be run after any merge.
It only reads what the pack steps wrote, and those refuse a figure that is not dressed; a body whose colours lack a coat with trousers, or a robe, is refused here again."""
import glob, json, os, re, sys, time, base64, zlib, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import figure_pack as fp
SRC = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'models'))
class Planes:
    def __init__(s, z): s.b = zlib.decompress(base64.b64decode(z)); s.at = 0
    def take(s, rows, by): q = np.frombuffer(s.b, np.uint8, rows * by, s.at).reshape(by, rows).T; s.at += rows * by; return np.ascontiguousarray(q).reshape(-1)
    def u8(s, rows, c): return s.take(rows, c).reshape(rows, c).astype(np.int64)
    def u16(s, rows, c): return s.take(rows, c * 2).view('<u2').reshape(rows, c).astype(np.int64)
def fields(src):
    """Every plain field of a pack, whatever its name: what the pack steps add later travels along untouched."""
    out = {}; i = src.index('{') + 1; J = json.JSONDecoder()
    while (g := re.compile(r'[\s,]*(\w+)\s*:\s*').match(src, i)):
        i = g.end()
        if src[i] == "'": e = src.index("'", i + 1); out[g[1]] = src[i + 1:e]; i = e + 1
        else: out[g[1]], i = J.raw_decode(src, i)
    assert re.match(r'\s*\};?\s*$', src[i:]), src[i:i + 40]; return out
def old_figure(h, z):
    """The hero and the heads."""
    n, t = h['n'], h['t']; q = Planes(z); P = np.cumsum(q.u16(n, 3), 0) & 65535; N, U = q.u16(n, 2), q.u16(n, 2); C, L, S, K = (q.u8(n, 1)[:, 0] for _ in range(4)); G = q.take(n, 16).view('<f4').reshape(n, 4); J, W = q.u8(n, 3), q.u8(n, 3); I = np.cumsum(q.take(t * 3, 4).view('<u4').astype(np.int64)) & 0xffffffff; assert q.at == len(q.b); lo, hi = np.array(h['lo']), np.array(h['hi'])
    return dict(P=lo + P / 65535 * (hi - lo), N=fp.unoct(N), U=fp.unoct(U), C=C, L=L / 100, S=S / 255, K=K, G=G, J=J, W=W, I=I.reshape(-1, 3))
def old_body(h, z):
    n, t = h['n'], h['t']; q = Planes(z); zag = lambda u: (u >> 1) ^ -(u & 1); st = lambda c: np.cumsum(zag(q.u16(n, c)), 0); P, N = st(3), st(2); U = zag(q.u8(n, 2)) + (N >> 2); C, L, S, K = (q.u8(n, 1)[:, 0] for _ in range(4)); G = st(4); J, W = q.u8(n, 3), q.u8(n, 3); f = q.take(t * 3, 4).view('<u4').astype(np.int64); assert q.at == len(q.b); I = np.concatenate([[0], np.cumsum(f == 0)[:-1]]) - f; lo, hi = np.array(h['lo']), np.array(h['hi'])
    return dict(P=lo + P / 16383 * (hi - lo), N=fp.unoct(N / 511 * 4095), U=fp.unoct(U / 127 * 4095), C=C, L=L / 100, S=S / 255, K=K, G=G / [300, 20000, 20000, 20000], J=J, W=W, I=I.reshape(-1, 3))
def convert(path):
    note, name, rest = re.match(r'(.*?)export const (\w+) = (.*)', open(path).read(), re.S).groups(); h = fields(rest); z = h.pop('z')
    if 'cls' in h: return None
    if name == 'BODY': pal = {re.split('[:+]', c)[0] for c in h['pal']}; assert {'coat', 'pants'} <= pal or 'robe' in pal, (path, 'a body is only ever packed dressed; its colours are', sorted(pal))
    A = (old_body if name == 'BODY' else old_figure)(h, z); assert name != 'HERO' or {3, 8} <= set(A['C'].tolist()), 'the hero is only ever packed dressed'; A['C'] = A['C'][A['I'][:, 0]]; head, new_z, new = fp.pack(**A, **fp.KIND[name]); return len(z), fp.write(path, name, note, head, new_z, **{k: v for k, v in h.items() if k not in ('n', 't', 'lo', 'hi')}), new
if __name__ == '__main__':
    files = sys.argv[1:] or [os.path.join(SRC, 'hero.data.ts'), *sorted(glob.glob(os.path.join(SRC, 'heads', '*.ts'))), *sorted(glob.glob(os.path.join(SRC, 'bodies', '*.ts')))]; was = now = 0
    for f in files:
        t = time.time(); r = convert(f)
        if r: was += r[0]; now += r[1]; print(f'{os.path.relpath(f, SRC):20s} {r[0] // 1024:5d} KB to {r[1] // 1024:4d} KB   outline off by {r[2]["deg"][0]:.1f} degrees at most, normals by {r[2]["deg"][1]:.1f}   {time.time() - t:.1f} s', flush=True)
        else: print(f'{os.path.relpath(f, SRC):20s} is in the new form already')
    print('all', was // 1024, 'KB to', now // 1024, 'KB')
