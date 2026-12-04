# Crop phone screenshots to the photo area only and apply gentle, natural enhancement.
import sys
from PIL import Image, ImageEnhance, ImageFilter
base = sys.argv[1]
crops = {
    "trophy":   (0, 562, 720, 1038),
    "jump":     (0, 532, 720, 1068),
    "portrait": (100, 160, 720, 560),   # x>=100 removes Google Lens icon
    "virat18":  (100, 160, 720, 676),
}
for name, box in crops.items():
    im = Image.open(f"{base}/photos/src/{name}.jpg").convert("RGB").crop(box)
    w, h = im.size
    s = 1080 / w
    im = im.resize((1080, round(h * s)), Image.LANCZOS)
    im = ImageEnhance.Contrast(im).enhance(1.06)
    im = ImageEnhance.Brightness(im).enhance(1.03)
    im = im.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
    im.save(f"{base}/photos/{name}.jpg", quality=95)
    print(name, im.size)
