"""Optimize all deployable image assets in place.

Run before building/deploying:  python scripts/optimize-images.py

- JPGs: progressive re-encode, quality 80, capped at 1280px
- PNGs: resized to per-file cap + quantized to 256 colors (alpha preserved)
- Filenames are unchanged so Teachable embeds and app imports keep working
"""

from PIL import Image
import os
import glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)


def opt_jpg(path, max_side=1280, quality=80):
    im = Image.open(path).convert("RGB")
    if max(im.size) > max_side:
        im.thumbnail((max_side, max_side), Image.LANCZOS)
    im.save(path, "JPEG", quality=quality, optimize=True, progressive=True)


def opt_png(path, max_side=1200, colors=256):
    im = Image.open(path)
    if max(im.size) > max_side:
        im.thumbnail((max_side, max_side), Image.LANCZOS)
    if im.mode == "RGBA":
        out = im.quantize(colors=colors, method=Image.FASTOCTREE)
    else:
        out = im.convert("RGB").quantize(colors=colors)
    out.save(path, "PNG", optimize=True)


JOBS = (
    [(f, "jpg", 1280, 256) for f in glob.glob("assets/*.jpg")]
    + [(f, "png", 256, 256) for f in glob.glob("src/assets/icons/*.png")]
    + [(f, "jpg", 256, 256) for f in glob.glob("src/assets/icons/*.jpg")]
    + [
        ("assets/Sarah.png", "png", 1024, 256),
        ("assets/kenji.png", "png", 1024, 256),
        ("assets/case study background.png", "png", 1200, 128),
        ("assets/App Logo.png", "png", 512, 256),
        ("assets/fav icon.png", "png", 256, 256),
        ("assets/Images/Genba Ikigai.png", "png", 1200, 256),
        ("assets/Images/PDCA.png", "png", 1200, 256),
        ("public/Genba Ikigai.png", "png", 1200, 256),
        ("public/PDCA.png", "png", 1200, 256),
    ]
)

total_before = total_after = 0
for path, kind, side, colors in JOBS:
    if not os.path.exists(path):
        continue
    before = os.path.getsize(path)
    if kind == "jpg":
        opt_jpg(path, side)
    else:
        opt_png(path, side, colors)
    after = os.path.getsize(path)
    total_before += before
    total_after += after
    print(f"{before/1e6:6.2f} -> {after/1e6:5.2f} MB  {path}")

if total_before:
    print(f"\nTOTAL {total_before/1e6:.1f} -> {total_after/1e6:.1f} MB")
