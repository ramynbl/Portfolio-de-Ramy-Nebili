"""Repère l'écran noir d'une photo : région sombre connexe autour d'un point, puis ses 4 coins."""
import sys, json
import numpy as np
from PIL import Image, ImageDraw

def region(lum, seed, thr):
    mask = lum < thr
    reg = np.zeros_like(mask)
    x, y = seed
    reg[y, x] = True
    while True:
        grown = reg.copy()
        grown[1:, :] |= reg[:-1, :]; grown[:-1, :] |= reg[1:, :]
        grown[:, 1:] |= reg[:, :-1]; grown[:, :-1] |= reg[:, 1:]
        grown &= mask
        if (grown == reg).all():
            return reg
        reg = grown

def corners(reg):
    ys, xs = np.nonzero(reg)
    s, d = xs + ys, xs - ys
    pick = lambda i: [int(xs[i]), int(ys[i])]
    return {'tl': pick(s.argmin()), 'tr': pick(d.argmax()), 'br': pick(s.argmax()), 'bl': pick(d.argmin())}

if __name__ == '__main__':
    path, sx, sy, thr, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
    im = Image.open(path).convert('RGB')
    k = 4  # travail en quart de résolution
    small = im.resize((im.width // k, im.height // k))
    lum = np.asarray(small.convert('L')).astype(int)
    seed = (int(sx * small.width), int(sy * small.height))
    reg = region(lum, seed, thr)
    c = corners(reg)
    full = {n: [p[0] * k, p[1] * k] for n, p in c.items()}
    dbg = small.copy(); d = ImageDraw.Draw(dbg)
    ov = Image.new('RGBA', small.size, (0, 0, 0, 0)); ov.putdata([(255, 0, 80, 110) if v else (0, 0, 0, 0) for v in reg.flatten()])
    dbg = Image.alpha_composite(dbg.convert('RGBA'), ov); d = ImageDraw.Draw(dbg)
    d.polygon([tuple(c[n]) for n in ('tl', 'tr', 'br', 'bl')], outline=(0, 255, 0))
    dbg.convert('RGB').save(out)
    print(json.dumps({'seed_lum': int(lum[seed[1], seed[0]]), 'area': int(reg.sum()), 'corners': full}))
