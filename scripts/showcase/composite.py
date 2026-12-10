"""Incruste une vraie capture dans l'écran noir d'une photo de scène (Flow).

Usage : python3 scripts/showcase/composite.py  (depuis la racine du worktree)
Coins mesurés avec detect.py sur les photos de assets-src/flow/.
"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from PIL import Image, ImageFilter, ImageOps
from detect import region

FLOW = 'assets-src/flow'
OUT = 'public/projects'

def coeffs(dst, src):
    """Coefficients PIL PERSPECTIVE : pour chaque point de sortie (dst), le point source."""
    a = []
    for (x, y), (u, v) in zip(dst, src):
        a.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); a.append([0, 0, 0, x, y, 1, -v * x, -v * y])
    b = np.array(src).reshape(8)
    return np.linalg.solve(np.array(a, float), b).tolist()

def bilerp(q, u, v):
    tl, tr, br, bl = map(np.array, q)
    return (1 - v) * ((1 - u) * tl + u * tr) + v * ((1 - u) * bl + u * br)

def inset(q, l, t, r, b):
    return [tuple(bilerp(q, u, v)) for u, v in ((l, t), (1 - r, t), (1 - r, 1 - b), (l, 1 - b))]

def fit(img, aspect):
    """Recadre la capture au format de l'écran, en gardant le haut de la page."""
    w, h = img.size
    if w / h > aspect:
        nw = int(h * aspect); x = (w - nw) // 2
        return img.crop((x, 0, x + nw, h))
    return img.crop((0, 0, w, int(w / aspect)))

def unwarp(path, q, size):
    """Remet à plat un écran vu en perspective (capture tirée d'un ancien mockup)."""
    im = Image.open(path).convert('RGB')
    W, H = size
    return im.transform(size, Image.PERSPECTIVE, coeffs([(0, 0), (W, 0), (W, H), (0, H)], q), Image.BICUBIC)

def erase_text(im, box, edge):
    """Recouvre un texte clair posé sur un bord sombre par la teinte de ce bord.
    edge : bord bas de la bande sombre, ((x0, y0), (x1, y1)) ; rien n'est touché en dessous."""
    a = np.asarray(im).astype(float).copy()
    x0, y0, x1, y1 = box
    zone = a[y0:y1, x0:x1]
    lum = zone.mean(axis=2)
    yy, xx = np.mgrid[y0:y1, x0:x1]
    (ex0, ey0), (ex1, ey1) = edge
    limit = ey0 + (xx - ex0) * (ey1 - ey0) / (ex1 - ex0)
    inside = yy < limit - 1
    band = inside & (lum < 50)
    fill = np.median(zone[band], axis=0)
    text = inside & (lum >= 50)
    m = Image.fromarray((text * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    w = (np.asarray(m).astype(float) / 255)[..., None]
    a[y0:y1, x0:x1] = zone * (1 - w) + fill * w
    return Image.fromarray(a.astype(np.uint8))

def composite(photo, quad, seed, thr, capture, aspect, pad, out, glow=0.93, erase=()):
    base = Image.open(photo).convert('RGB')
    # Efface les inscriptions retournées par l'effet miroir (« MacBook Pro » sous l'écran).
    for box, edge in erase:
        base = erase_text(base, box, edge)
    W, H = base.size
    scr = inset(quad, *pad)
    cap = fit(capture, aspect)
    cw, ch = cap.size
    ss = 2  # sur-échantillonnage pour des bords nets
    big = (W * ss, H * ss)
    dst = [(x * ss, y * ss) for x, y in scr]
    warped = cap.transform(big, Image.PERSPECTIVE, coeffs(dst, [(0, 0), (cw, 0), (cw, ch), (0, ch)]), Image.BICUBIC)
    shape = Image.new('L', (cw, ch), 255).transform(big, Image.PERSPECTIVE, coeffs(dst, [(0, 0), (cw, 0), (cw, ch), (0, ch)]), Image.BICUBIC)
    warped = warped.resize((W, H), Image.LANCZOS)
    shape = shape.resize((W, H), Image.LANCZOS)
    # Ce qui passe devant l'écran (doigts) reste visible : on limite à la zone noire détectée.
    k = 4
    lum = np.asarray(base.resize((W // k, H // k)).convert('L')).astype(int)
    reg = region(lum, (int(seed[0] * W / k), int(seed[1] * H / k)), thr)
    occl = Image.fromarray((reg * 255).astype(np.uint8)).resize((W, H), Image.BILINEAR)
    occl = occl.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.5))
    alpha = Image.fromarray(np.minimum(np.asarray(shape), np.asarray(occl)))
    # Écran un peu moins lumineux que la capture brute, avec un reflet doux en diagonale.
    g = np.asarray(warped).astype(float) * glow
    yy, xx = np.mgrid[0:H, 0:W]
    (x0, y0), (x1, y1) = scr[0], scr[2]
    t = np.clip(((xx - x0) / max(x1 - x0, 1) + (yy - y0) / max(y1 - y0, 1)) / 2, 0, 1)
    g = g + 255 * 0.06 * np.clip(1 - t * 1.6, 0, 1)[..., None]
    warped = Image.fromarray(np.clip(g, 0, 255).astype(np.uint8))
    res = Image.composite(warped, base, alpha)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    res = res.resize((2560, round(2560 * H / W)), Image.LANCZOS)
    res.save(out, 'WEBP', quality=80, method=6)
    return out

MAC = (0.035, 0.05, 0.035, 0.05)   # bords noirs autour de la dalle (gauche, haut, droite, bas)
PHONE = (0.06, 0.035, 0.06, 0.03)

JOBS = [
    dict(photo=f'{FLOW}/focus-defense-1-2k-miroir.jpg', quad=[(1348, 576), (2116, 564), (2024, 1200), (1224, 1112)],
         seed=(0.61, 0.56), thr=40, capture=lambda: Image.open('public/projects/focus-defense/cover.webp').convert('RGB'),
         aspect=1.6, pad=MAC, out=f'{OUT}/focus-defense/showcase.webp', erase=[((1554, 1132, 1636, 1160), ((1554, 1144), (1636, 1159)))]),
    dict(photo=f'{FLOW}/arktic-1-2k-miroir.jpg', quad=[(1564, 604), (2288, 556), (2188, 1184), (1412, 1060)],
         seed=(0.68, 0.54), thr=40, capture=lambda: Image.open('public/image/arktic.webp').convert('RGB'),
         aspect=1.6, pad=MAC, out=f'{OUT}/arktic/showcase.webp'),
    dict(photo=f'{FLOW}/study-ping-2-2k.jpg', quad=[(1208, 436), (2000, 456), (1928, 1056), (1108, 952)],
         seed=(0.57, 0.48), thr=16,
         capture=lambda: unwarp('public/image/bot.webp', [(892, 110), (1482, 104), (1482, 591), (890, 561)], (1600, 1000)),
         aspect=1.6, pad=MAC, out=f'{OUT}/study-ping/showcase.webp'),
    dict(photo=f'{FLOW}/wiki-learn-3.jpg', quad=[(1640, 248), (1980, 228), (2056, 1048), (1656, 1048)],
         seed=(0.667, 0.42), thr=40, capture=lambda: Image.open('public/image/wiki-learn-mobile.webp').convert('RGB'),
         aspect=0.46, pad=PHONE, out=f'{OUT}/wiki-learn/showcase.webp'),
]

if __name__ == '__main__':
    only = sys.argv[1:]
    for j in JOBS:
        if only and not any(s in j['out'] for s in only):
            continue
        cap = j.pop('capture')()
        print(composite(capture=cap, **j))
