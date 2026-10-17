"""Copy app-referenced images into each app's public/images/ as optimized WebP.

Run after adding/changing remote assets:  python scripts/sync-app-images.py

- Sources are the full-res copies in assets/remote/ (kept pristine).
- Output: public/images/<name>.webp            -> served at /images/<name>.webp
          assessment-app/public/images/<name>  -> served at /assessment/images/<name>.webp
- Max side 1280px, WebP quality 82.
"""

from PIL import Image
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
REMOTE = os.path.join(ROOT, "assets", "remote")

# filename under assets/remote/ used by the MAIN app (public/images/)
MAIN_APP = [
    # moduleSummaries.js embeds
    "m1-h1-hansei-cycle.png",
    "m1-h2-humility-process.png",
    "m1-h3-alignment.png",
    "psychological-safety-chain.png",
    "m2-h5-embed-hero-board.png",
    "m2-h6-square.png",
    "m2-h7-mendoumi.png",
    "m2-h8-image.png",
    "m3-h9-s03-flow-river-rocks.png",
    "m3-intro-s08-two-wheel-concept.png",
    "m3-h11-s03-board-owned-numbers.png",
    "m3-h12-s03-fox-and-rabbits.png",
    "m3-pdca-s03-habits-on-wheel.png",
    "m4-habit13-mountain-climb.jpeg",
    "m4-habit14-engagement-environment.jpeg",
    "m4-habit15-andon-signal.jpeg",
    "m4-bamboo-grove-parable.jpeg",
    "m4-pdca-culture-loop.jpeg",
    # ModuleSummaryModal.jsx
    "ikigai-cairn-illustration.jpeg",
]

# filename under assets/remote/ used by the ASSESSMENT app
ASSESSMENT_APP = [
    "hero-background.jpeg",
    "mark-forkun-portrait-earlier.jpeg",
    "assessment-in-progress.jpeg",
    "four-pillars-illustration.png",
    "assessment-results.jpeg",
    "leader-in-genba.jpeg",
    "book-cover-3x4-portrait.jpg",
    "achievement-icon-set.jpeg",
]


def to_webp(src, dest_dir, max_side=1280, quality=82):
    name = os.path.splitext(os.path.basename(src))[0] + ".webp"
    out = os.path.join(dest_dir, name)
    im = Image.open(src)
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA")
    else:
        im = im.convert("RGB")
    if max(im.size) > max_side:
        im.thumbnail((max_side, max_side), Image.LANCZOS)
    im.save(out, "WEBP", quality=quality, method=6)
    return os.path.getsize(src), os.path.getsize(out), name


def run(files, dest_dir):
    os.makedirs(dest_dir, exist_ok=True)
    tb = ta = 0
    for f in files:
        src = os.path.join(REMOTE, f)
        if not os.path.exists(src):
            print(f"MISSING  {f}")
            continue
        before, after, name = to_webp(src, dest_dir)
        tb += before
        ta += after
        print(f"{before/1e6:6.2f} -> {after/1e6:5.2f} MB  {name}")
    print(f"  subtotal {tb/1e6:.1f} -> {ta/1e6:.1f} MB  ({dest_dir})")


print("== main app ==")
run(MAIN_APP, os.path.join(ROOT, "public", "images"))
print("== assessment app ==")
run(ASSESSMENT_APP, os.path.join(ROOT, "assessment-app", "public", "images"))
