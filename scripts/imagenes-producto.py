#!/usr/bin/env python3
"""Prepara la imagen de un envase para el catálogo con el mismo tratamiento que el resto:
recorta el fondo, centra el envase sin deformarlo en un lienzo blanco 4:5 con sombra suave y genera
public/img/productos/<clave>.webp (1000 px), <clave>-640.webp, <clave>-320.webp y versiones sin fondo
(<clave>-transparente-320/640.webp) para colocarlo sobre fotografías.

Uso:  python3 scripts/imagenes-producto.py ruta/al/mockup.png avifeed-puesta-25kg [--fondo-gris]
      --fondo-gris: para mockups con fondo gris o degradado en lugar de blanco.
Requisitos: pip install pillow numpy scipy
"""
import sys, os
import numpy as np
from PIL import Image, ImageFilter, ImageDraw
from scipy import ndimage

W, H = 1000, 1250
SALIDA = os.path.join(os.path.dirname(__file__), '..', 'public', 'img', 'productos')

def recortar(im, gris):
    a = np.asarray(im.convert('RGB')).astype(int)
    l = a.mean(2); s = a.max(2) - a.min(2)
    cand = ((l > 195) & (l < 243) & (s < 16)) if gris else ((l > 238) & (s < 10))
    lab, _ = ndimage.label(cand)
    borde = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fondo = ndimage.binary_opening(np.isin(lab, list(borde)), iterations=2)
    fg = ndimage.binary_fill_holes(~fondo)
    lab2, n2 = ndimage.label(fg)
    if n2 > 1:
        tam = ndimage.sum(fg, lab2, range(1, n2 + 1)); fg = lab2 == (1 + int(np.argmax(tam)))
    alfa = Image.fromarray((fg * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.0))
    rgba = im.convert('RGBA'); rgba.putalpha(alfa)
    return rgba.crop(alfa.point(lambda v: 255 if v > 30 else 0).getbbox())

def componer(rec, clave):
    rw, rh = rec.size; esc = min(W * 0.80 / rw, H * 0.88 / rh); nw, nh = round(rw * esc), round(rh * esc)
    r = rec.resize((nw, nh), Image.LANCZOS)
    lienzo = Image.new('RGB', (W, H), 'white'); x = (W - nw) // 2; y = (H - nh) // 2 + 10
    sombra = Image.new('L', (W, H), 0); ImageDraw.Draw(sombra).ellipse((x + nw * .06, y + nh - 22, x + nw * .94, y + nh + 20), fill=70)
    lienzo.paste(Image.new('RGB', (W, H), (150, 150, 150)), (0, 0), sombra.filter(ImageFilter.GaussianBlur(16)))
    lienzo.paste(r, (x, y), r)
    lienzo.save(os.path.join(SALIDA, f'{clave}.webp'), quality=86, method=6)
    for w in (640, 320):
        lienzo.resize((w, int(w * H / W)), Image.LANCZOS).save(os.path.join(SALIDA, f'{clave}-{w}.webp'), quality=82, method=6)
    for w in (320, 640):
        h = round(w * 1.47); e = min(w * .96 / rw, h * .98 / rh)
        t = rec.resize((round(rw * e), round(rh * e)), Image.LANCZOS)
        c = Image.new('RGBA', (w, h), (0, 0, 0, 0)); c.paste(t, ((w - t.width) // 2, h - t.height), t)
        c.save(os.path.join(SALIDA, f'{clave}-transparente-{w}.webp'), quality=82, method=6)

if __name__ == '__main__':
    if len(sys.argv) < 3: print(__doc__); sys.exit(1)
    componer(recortar(Image.open(sys.argv[1]), '--fondo-gris' in sys.argv), sys.argv[2])
    print(f'Listo: public/img/productos/{sys.argv[2]}.webp (+ 640, 320 y transparentes). Revisa el resultado antes de publicarlo.')
