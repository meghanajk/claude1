"""Crop the real photos out of the uploaded phone screenshots (removing browser UI and
'Ask about this image'/lens overlays), then upscale with natural global enhancement only:
Lanczos resize, light denoise, gentle levels and an unsharp mask. No face/body edits."""
import sys
from PIL import Image, ImageFilter, ImageEnhance, ImageOps
UP = "/root/.claude/uploads/46111838-bafb-540b-9abf-1da239ea7955/"
SRC = {  # name: (file, crop box in screenshot pixels)
  "pmo_2024wc":   ("46218ff3-image.jpg", (0, 158, 720, 980)),
  "finger_up":    ("7adef9bf-image.jpg", (0, 158, 720, 597)),
  "iconic_pose":  ("49e3274e-image.jpg", (0, 158, 720, 537)),
  "fists_2024":   ("8b7572e4-image.jpg", (0, 158, 720, 537)),
  "icc_profile":  ("3ef92c62-image.jpg", (0, 158, 720, 995)),
  "mi_bowling":   ("abcc7911-image.jpg", (0, 158, 720, 980)),
  "ct2025_trophy":("e6e73a52-image.jpg", (0, 158, 720, 955)),
}
for name, (f, box) in SRC.items():
    im = Image.open(UP + f).convert("RGB").crop(box)
    im = im.filter(ImageFilter.MedianFilter(3)) if im.height < 500 else im
    im = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    im = ImageOps.autocontrast(im, cutoff=0.3)
    im = ImageEnhance.Brightness(im).enhance(1.03)
    im = ImageEnhance.Contrast(im).enhance(1.04)
    im = im.filter(ImageFilter.UnsharpMask(radius=2.2, percent=70, threshold=3))
    im.save(f"photos/{name}.jpg", quality=95)
    print(name, im.size)

# The ICC profile image is a transparent PNG shown over Google's checkerboard. Replace only
# that checkerboard (bright, grey, connected to the image border) with a flat studio grey.
import numpy as np
from scipy import ndimage
im = np.asarray(Image.open("photos/icc_profile.jpg")).astype(np.float32)
mx, mn = im.max(2), im.min(2)
bg = (mn > 200) & (mx - mn < 18)
bg = ndimage.binary_closing(bg, iterations=3)
lab, _ = ndimage.label(bg)
edge = set(np.unique(np.r_[lab[:6].ravel(), lab[-6:].ravel(), lab[:, :6].ravel(), lab[:, -6:].ravel()])) - {0}
mask = np.isin(lab, list(edge)).astype(np.float32)
mask = ndimage.gaussian_filter(mask, 1.5)[..., None]
out = im * (1 - mask) + np.array([222, 223, 226], np.float32) * mask
Image.fromarray(out.clip(0, 255).astype(np.uint8)).save("photos/icc_profile.jpg", quality=95)
print("icc background flattened")
