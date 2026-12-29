"""Copy landing-page (public/course/*) images into public/images/ as optimized WebP.

Run after adding/changing remote assets:  python scripts/sync-landing-images.py

- Sources are the full-res copies in assets/remote/ (kept pristine).
- Output: public/images/<name>.webp -> served at /images/<name>.webp
- Max side 1280px, WebP quality 82. Alpha preserved for logos/badge.
"""

from PIL import Image
import os

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
REMOTE = os.path.join(ROOT, "assets", "remote")
OUT = os.path.join(ROOT, "public", "images")

# output name -> source file under assets/remote/
LANDING = {
    # testimonials
    "testimonial-mark-rogovi.webp": "testimonial-mark-rogovi.jpeg",
    "testimonial-jason-neal.webp": "testimonial-jason-neal.jpeg",
    "testimonial-sergio.webp": "testimonial-sergio.jpeg",
    # people
    "mark-forkun-square.webp": "mark-forkun-square.png",
    # illustrations
    "four-pillars-illustration.webp": "four-pillars-illustration.png",
    "leader-walking-production-floor.webp": "leader-walking-production-floor.jpeg",
    "continuous-improvement-in-action.webp": "continuous-improvement-in-action.jpeg",
    # pillar icons
    "pillar-icon-leading-self.webp": "pillar-icon-leading-self.jpeg",
    "pillar-icon-leading-the-tribe.webp": "pillar-icon-leading-the-tribe.jpeg",
    "pillar-icon-problem-solving.webp": "pillar-icon-problem-solving.jpeg",
    "pillar-icon-culture-change.webp": "pillar-icon-culture-change.jpeg",
    # logos / badge / backgrounds
    "logo-all-white-monochrome.webp": "logo-all-white-monochrome.png",
    "logo-white-amber-capstone.webp": "logo-white-amber-capstone.png",
    "badge-tcia-practitioner.webp": "badge-tcia-practitioner.png",
    "ikigai-compass-background.webp": os.path.join("storage-copies", "ikigai-compass-background.jpg"),
}

MAX_SIDE = 1280
QUALITY = 82

os.makedirs(OUT, exist_ok=True)
total_in = total_out = 0
for out_name, src_rel in LANDING.items():
    src = os.path.join(REMOTE, src_rel)
    dst = os.path.join(OUT, out_name)
    if not os.path.exists(src):
        print(f"MISSING SOURCE: {src_rel}")
        continue
    im = Image.open(src)
    has_alpha = im.mode in ("RGBA", "LA", "P")
    im = im.convert("RGBA" if has_alpha else "RGB")
    if max(im.size) > MAX_SIDE:
        ratio = MAX_SIDE / max(im.size)
        im = im.resize((round(im.width * ratio), round(im.height * ratio)), Image.LANCZOS)
    im.save(dst, "WEBP", quality=QUALITY)
    sz_in, sz_out = os.path.getsize(src), os.path.getsize(dst)
    total_in += sz_in
    total_out += sz_out
    print(f"{out_name:42s} {sz_in/1024:8.0f} KB -> {sz_out/1024:5.0f} KB  {im.size[0]}x{im.size[1]}")

print(f"\nTOTAL: {total_in/1024/1024:.1f} MB -> {total_out/1024:.0f} KB across {len(LANDING)} images")
