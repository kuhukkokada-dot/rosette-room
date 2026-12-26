"""Lift the watercolour ornaments off their white paper. Usage: ornaments.py <image folder> <preview.png> cut|sheet"""
import sys, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as N
src, preview, job = sys.argv[1:4]; OUT = 'public/images/ornaments/'

def load(n, box=None, k=2):
    i = Image.open(f'{src}/{n}.jpg').convert('RGB')
    if box: i = i.crop(box)
    i.save(f'art-src/ornaments/{n}.png')
    return np.asarray(i.resize((i.width * k, i.height * k), Image.LANCZOS)).astype(float) / 255
def unmult(I, gain=1.0):
    al = np.clip((1 - I.min(2)) * gain, 0, 1)
    return np.clip((I - (1 - al[..., None])) / np.maximum(al[..., None], .02), 0, 1), al
def lift(I, lo=.955, hole=140):
    """Paper is the near-white that touches the edge, plus any sizeable enclosed gap. Pale petals stay solid."""
    lab, n = N.label(I.min(2) > lo)
    edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    size = np.bincount(lab.ravel(), minlength=n + 1); mean = np.bincount(lab.ravel(), I.min(2).ravel(), n + 1) / np.maximum(size, 1)
    keep = np.zeros(n + 1, bool); keep[edge] = True; keep |= (size > hole) & (np.asarray(mean) > .985); keep[0] = False
    paper = keep[lab]
    C, a = unmult(I, 1.0)
    band = N.binary_dilation(paper, iterations=3)
    al = np.where(paper, 0, np.where(band, np.clip(a * 2.2, 0, 1), 1))
    al = N.gaussian_filter(al, .7)
    rgb = np.where(band[..., None], np.clip((I - (1 - np.clip(a * 2.2, .05, 1))[..., None]) / np.clip(a * 2.2, .05, 1)[..., None], 0, 1), I)
    return np.dstack([rgb, al])
def save(A, name, trim=True):
    i = Image.fromarray((np.clip(A, 0, 1) * 255).round().astype('uint8'), 'RGBA')
    if trim: i = i.crop(i.getchannel('A').point(lambda v: 255 * (v > 12)).getbbox())
    i.save(OUT + name + '.webp', quality=86, method=4); print(name, i.size); return i
st = lambda v, a, b: np.clip((v - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((v - a) / (b - a), 0, 1))
made = {}

if job == 'cut':
    # The garland repeats once across the picture; keep the second run, which ends on a whole leaf.
    G = lift(load(8))
    made['garland'] = save(G[:, 738:], 'garland', False)

    D = lift(load(12), .962); made['doves'] = save(D, 'doves')
    S = lift(load(14)); made['spray'] = save(S, 'spray')
    C = lift(load(10, k=3), .96); h, w = C.shape[:2]; yy = np.mgrid[:h, :w][0] / h
    C[..., 3] *= st(yy, 0, .1) * (1 - st(yy, .86, 1)); made['column'] = save(C, 'column')

    # Lace: the holes really are holes. One repeat, turned on its side as well.
    L = load(13, (205, 100, 462, 1099)); m = L.min(2)
    ps = range(520, 620); P = max(ps, key=lambda p: np.corrcoef(m[:-p].ravel(), m[p:].ravel())[0, 1]); print('lace', P)
    rgb, a = unmult(L, 1.9); a = np.clip((a - .06) / .94, 0, 1); T = np.dstack([rgb * .3 + np.array([.80, .56, .63]) * .7, a]); y0 = 300
    t = T[y0:y0 + P].copy(); f = np.linspace(0, 1, 24)[:, None, None]; t[-24:] = t[-24:] * (1 - f) + T[y0 - 24:y0] * f
    made['lace'] = save(t, 'lace', False); save(np.rot90(t, -1), 'lace-h', False)

if job == 'sheet':
    made = {n: Image.open(f'{OUT}{n}.webp').convert('RGBA') for n in ('garland', 'doves', 'spray', 'column', 'lace')}
    bg = Image.new('RGB', (1500, 1180), '#fff1ee'); p = lambda n, x, y, wd: (lambda i: bg.paste(i, (x, y), i))(made[n].resize((wd, int(made[n].height * wd / made[n].width)), Image.LANCZOS))
    p('doves', 960, 10, 500); [p('garland', 20 + 368 * i, 390, 368) for i in range(2)]; p('spray', 20, 520, 400); p('column', 460, 540, 560); [p('lace', 1120, 480 + 283 * i, 257) for i in range(2)]
    bg.save(preview)
