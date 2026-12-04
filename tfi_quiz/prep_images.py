"""Crop the uploaded screenshots to the quiz image panel and apply a light,
natural clean-up (brightness / contrast / sharpness). Faces are never warped:
every crop keeps the source aspect ratio of the panel and is scaled uniformly."""
from PIL import Image, ImageEnhance, ImageFilter
import os

HERE = os.path.dirname(os.path.abspath(__file__))
PANEL_W, PANEL_H = 1080, 720            # image panel inside the 1080x1920 frame
OUT_W = int(PANEL_W * 1.10)             # extra headroom for the slow zoom
OUT_H = int(PANEL_H * 1.10)

# (source, content box in source px [l, t, r, b] with phone UI / black bars removed,
#  horizontal focus 0..1, vertical focus 0..1 inside that box)
JOBS = [
    ("q1_athadu.png",       (0, 0, 708, 457),    0.50, 0.30),
    ("q2_magadheera.jpg",   (0, 489, 720, 1112), 0.50, 0.22),
    ("q3_pokiri.png",       (0, 0, 674, 355),    0.62, 0.40),
    ("q4_rangasthalam.png", (0, 0, 607, 718),    0.50, 0.33),
    ("q5_arundhati.jpg",    (0, 602, 720, 1000), 0.50, 0.40),
]


def cover_crop(im, fx, fy, aspect):
    w, h = im.size
    if w / h > aspect:                  # too wide -> trim sides
        cw, ch = round(h * aspect), h
    else:                               # too tall -> trim top/bottom
        cw, ch = w, round(w / aspect)
    x = min(max(round(fx * w - cw / 2), 0), w - cw)
    y = min(max(round(fy * h - ch / 2), 0), h - ch)
    return im.crop((x, y, x + cw, y + ch))


def main():
    os.makedirs(os.path.join(HERE, "img"), exist_ok=True)
    for i, (name, box, fx, fy) in enumerate(JOBS, 1):
        im = Image.open(os.path.join(HERE, "src", name)).convert("RGB").crop(box)
        im = cover_crop(im, fx, fy, PANEL_W / PANEL_H)
        im = im.resize((OUT_W, OUT_H), Image.LANCZOS)
        im = ImageEnhance.Brightness(im).enhance(1.04)
        im = ImageEnhance.Contrast(im).enhance(1.07)
        im = ImageEnhance.Color(im).enhance(1.04)
        im = im.filter(ImageFilter.UnsharpMask(radius=2, percent=55, threshold=3))
        out = os.path.join(HERE, "img", f"q{i}.jpg")
        im.save(out, quality=95)
        print(out, im.size)


if __name__ == "__main__":
    main()
