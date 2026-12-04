"""Crop + enhance the five source screenshots. Uniform scaling only: no geometry edits."""
from PIL import Image, ImageOps, ImageFilter, ImageEnhance
import numpy as np, os

SRC = 'original-screenshots'
DST = 'public/images'
os.makedirs(DST, exist_ok=True)

def enhance(im, scale, denoise=True, sharpen=(1.6, 140, 2), autocontrast_cut=0.5, invert_safe=False):
    im = im.convert('RGB')
    if denoise:
        im = im.filter(ImageFilter.MedianFilter(3))          # removes JPEG speckle on line art
    w, h = im.size
    im = im.resize((round(w * scale), round(h * scale)), Image.LANCZOS)  # uniform scale only
    im = ImageOps.autocontrast(im, cutoff=autocontrast_cut)
    r, p, t = sharpen
    im = im.filter(ImageFilter.UnsharpMask(radius=r, percent=p, threshold=t))
    return im

def pad(im, px, color):
    return ImageOps.expand(im, border=px, fill=color)

# 1 Duck-rabbit: white panel, content touches both screenshot edges -> crop to content + white padding
im = Image.open(f'{SRC}/01-duck-rabbit-original.jpg').crop((0, 545, 720, 1055))
im = pad(im, 30, (255, 255, 255))
enhance(im, 2.0).save(f'{DST}/01-duck-rabbit.png')

# 2 Muller-Lyer: no phone UI; trim empty space around the figure, keep original background colour
im = Image.open(f'{SRC}/02-muller-lyer-original.png').convert('RGB').crop((87, 119, 607, 438))
enhance(im, 2.5, denoise=False, autocontrast_cut=0).save(f'{DST}/02-muller-lyer.png')

# 3 Penrose triangle: crop to figure with breathing room
im = Image.open(f'{SRC}/03-penrose-triangle-original.jpg').crop((171, 559, 604, 1040))
enhance(im, 2.5).save(f'{DST}/03-penrose-triangle.png')

# 4 Hidden faces: crop to the drawing (full panel height, the ground sits at the bottom edge)
im = Image.open(f'{SRC}/04-hidden-faces-original.jpg').crop((130, 560, 590, 1040))
enhance(im, 2.5, sharpen=(1.2, 90, 3), autocontrast_cut=0.2).save(f'{DST}/04-hidden-faces.png')

# 5 Hermann grid: exact grid panel; no denoise blur, no added grey anywhere
im = Image.open(f'{SRC}/05-hermann-grid-original.jpg').crop((0, 510, 720, 1091))
enhance(im, 2.0, denoise=False, sharpen=(1.0, 80, 2), autocontrast_cut=0).save(f'{DST}/05-hermann-grid.png')

for f in sorted(os.listdir(DST)):
    print(f, Image.open(f'{DST}/{f}').size)
