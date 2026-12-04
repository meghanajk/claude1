#!/usr/bin/env python3
"""
Crop + enhance the five source screenshots WITHOUT altering the illusions.

Operations used (all global / geometry-preserving):
  1. Crop away phone status bar, black letterbox bars and empty margins.
  2. Trim to the drawing's bounding box + uniform padding (proportions kept).
  3. Gentle median filter (3x3) on JPEG sources to reduce compression noise.
  4. Levels stretch (black point / white point) for contrast & brightness.
  5. 2x Lanczos upscale (no AI reconstruction, no redrawing).
  6. Mild unsharp mask for sharpness.

Nothing is painted, cloned, inpainted or redrawn. Line lengths, arrow
directions, outlines, faces and the Hermann grid geometry are untouched.

Usage: python3 scripts/process_images.py
"""
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "original-screenshots"
DST = ROOT / "public" / "images"
DST.mkdir(parents=True, exist_ok=True)

# panel = (left, top, right, bottom) region of the screenshot that holds the
# illusion (measured from the screenshots: the white/cream panel between the
# black letterbox bars). trim=True -> further trim to drawn content + padding.
JOBS = [
    dict(src="q1-duck-rabbit-screenshot.jpg", out="01-duck-rabbit.png",
         panel=(0, 440, 720, 1160), trim=True, pad=0.06, bg="light", denoise=True),
    dict(src="q2-muller-lyer-screenshot.png", out="02-muller-lyer.png",
         panel=None, trim=True, pad=0.10, bg="light", denoise=False),
    dict(src="q3-penrose-triangle-screenshot.jpg", out="03-penrose-triangle.png",
         panel=(0, 440, 720, 1160), trim=True, pad=0.10, bg="light", denoise=True),
    dict(src="q4-hidden-faces-screenshot.jpg", out="04-hidden-faces.png",
         panel=(0, 560, 720, 1040), trim=True, pad=0.04, bg="light", denoise=True),
    # Hermann grid: black is part of the illusion, so keep the whole panel.
    dict(src="q5-hermann-grid-screenshot.jpg", out="05-hermann-grid.png",
         panel=(0, 510, 720, 1091), trim=False, pad=0.0, bg="dark", denoise=True, despeckle=True),
]


def content_bbox(gray: np.ndarray, thresh: int = 170, min_count: int = 2):
    """Bounding box of dark (drawn) pixels on a light background."""
    mask = gray < thresh
    rows = np.where(mask.sum(1) >= min_count)[0]
    cols = np.where(mask.sum(0) >= min_count)[0]
    return cols[0], rows[0], cols[-1] + 1, rows[-1] + 1


def despeckle_white_bars(img: Image.Image):
    """Hermann grid only: remove isolated JPEG compression specks that sit
    INSIDE the white bars (light-grey pixels whose whole 7x7 neighbourhood
    contains no black). Edge/anti-alias pixels next to black squares are
    left untouched, so bar widths and square sizes do not change. This
    removes real grey artefacts from the screenshot; it adds nothing."""
    a = np.asarray(img).copy()
    lum = a.mean(axis=2)
    from PIL import ImageFilter as F
    nb_min = np.asarray(Image.fromarray(lum.astype(np.uint8)).filter(F.MinFilter(7))).astype(int)
    speck = (lum < 250) & (lum > 60) & (nb_min > 60)
    a[speck] = 255
    print(f"  despeckled {int(speck.sum())} isolated grey pixels")
    return Image.fromarray(a)


def levels(img: Image.Image, lo_pct=0.5, hi_pct=99.5):
    """Per-image black/white point stretch (global tone curve only)."""
    a = np.asarray(img).astype(np.float32)
    lum = a.mean(axis=2)
    lo, hi = np.percentile(lum, lo_pct), np.percentile(lum, hi_pct)
    if hi - lo < 10:
        return img
    a = np.clip((a - lo) * 255.0 / (hi - lo), 0, 255)
    return Image.fromarray(a.astype(np.uint8))


def process(job):
    im = Image.open(SRC / job["src"]).convert("RGB")
    if job["panel"]:
        im = im.crop(job["panel"])
    if job["trim"]:
        g = np.asarray(im.convert("L"))
        l, t, r, b = content_bbox(g)
        w, h = r - l, b - t
        p = int(round(max(w, h) * job["pad"]))
        l, t = max(0, l - p), max(0, t - p)
        r, b = min(im.width, r + p), min(im.height, b + p)
        # If the drawing touches the screenshot edge, extend the canvas with
        # the background colour (no drawing pixels are touched) so the
        # illusion has equal margins and stays centred.
        im = im.crop((l, t, r, b))
        lm, rm = (r0 := content_bbox(np.asarray(im.convert("L"))))[0], im.width - r0[2]
        tm, bm = r0[1], im.height - r0[3]
        m = max(lm, rm, tm, bm, p)
        bgc = tuple(int(x) for x in np.median(np.asarray(im).reshape(-1, 3)[np.asarray(im.convert("L")).reshape(-1) > 200], axis=0))
        canvas = Image.new("RGB", (r0[2] - r0[0] + 2 * m, r0[3] - r0[1] + 2 * m), bgc)
        canvas.paste(im.crop(r0), (m, m))
        im = canvas
    if job.get("despeckle"):
        im = despeckle_white_bars(im)
    if job["denoise"]:
        im = im.filter(ImageFilter.MedianFilter(3))
    im = levels(im)
    im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=2, percent=80, threshold=3))
    im.save(DST / job["out"], optimize=True)
    print(f'{job["out"]}: {im.width}x{im.height}')
    return im


def preview(images, names):
    """Contact sheet of all processed images for visual QA."""
    cell_w, cell_h, pad = 700, 560, 30
    sheet = Image.new("RGB", (cell_w * 3 + pad * 4, cell_h * 2 + pad * 3), (24, 24, 26))
    for i, im in enumerate(images):
        t = im.copy()
        t.thumbnail((cell_w, cell_h), Image.LANCZOS)
        cx = pad + (i % 3) * (cell_w + pad) + (cell_w - t.width) // 2
        cy = pad + (i // 3) * (cell_h + pad) + (cell_h - t.height) // 2
        sheet.paste(t, (cx, cy))
    sheet.save(ROOT / "out" / "processed-images-preview.png")


if __name__ == "__main__":
    (ROOT / "out").mkdir(exist_ok=True)
    ims = [process(j) for j in JOBS]
    preview(ims, [j["out"] for j in JOBS])
    print("preview -> out/processed-images-preview.png")
