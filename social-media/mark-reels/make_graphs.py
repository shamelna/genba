"""Concept cards for the 20% top zone (GI flat style).

Usage:
  python make_graphs.py --graph "HEADLINE|subline|glyph" ... --outdir aids/rXX
Writes graph_1.png ... graph_N.png, each 920x280 transparent PNG:
navy panel, gold L-corners, amber glyph, headline + subline.
Glyphs: check, cross, arrow, down, up, circle.
"""
import argparse
import os
from PIL import Image, ImageDraw, ImageFont

PANEL = (30, 41, 59, 235)
GOLD = (252, 211, 77)
AMBER = (245, 158, 11)
TEXT = (248, 250, 252)
DIM = (148, 163, 184)
TREB_B = "C:/Windows/Fonts/trebucbd.ttf"
TREB = "C:/Windows/Fonts/trebuc.ttf"
W, H = 920, 280


def glyph(d, kind, cx, cy, s=52, w=9):
    """Draw a ~2*s amber glyph centred on (cx, cy)."""
    if kind == "check":
        d.line([cx - s, cy, cx - s // 4, cy + s * 3 // 4, cx + s, cy - s],
               fill=AMBER, width=w, joint="curve")
    elif kind == "cross":
        d.line([cx - s // 2, cy - s // 2, cx + s // 2, cy + s // 2],
               fill=AMBER, width=w)
        d.line([cx - s // 2, cy + s // 2, cx + s // 2, cy - s // 2],
               fill=AMBER, width=w)
    elif kind in ("arrow", "down", "up"):
        if kind == "arrow":
            d.line([cx - s, cy, cx + s, cy], fill=AMBER, width=w)
            d.line([cx + s - s // 2, cy - s // 2, cx + s, cy,
                    cx + s - s // 2, cy + s // 2], fill=AMBER, width=w,
                   joint="curve")
        elif kind == "down":
            d.line([cx, cy - s, cx, cy + s], fill=AMBER, width=w)
            d.line([cx - s // 2, cy + s - s // 2, cx, cy + s,
                    cx + s // 2, cy + s - s // 2], fill=AMBER, width=w,
                   joint="curve")
        else:
            d.line([cx, cy + s, cx, cy - s], fill=AMBER, width=w)
            d.line([cx - s // 2, cy - s + s // 2, cx, cy - s,
                    cx + s // 2, cy - s + s // 2], fill=AMBER, width=w,
                   joint="curve")
    elif kind == "circle":
        d.ellipse([cx - s, cy - s, cx + s, cy + s], outline=AMBER, width=w)


def card(headline, sub, kind, w=W, h=H):
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, w - 1, h - 1], fill=PANEL)
    m, ln, t = 14, 40, 6
    for cx, cy, dx, dy in ((m, m, 1, 1), (w - m, m, -1, 1),
                           (m, h - m, 1, -1), (w - m, h - m, -1, -1)):
        d.line([cx, cy, cx + dx * ln, cy], fill=GOLD, width=t)
        d.line([cx, cy, cx, cy + dy * ln], fill=GOLD, width=t)
    glyph(d, kind, 110, h // 2)
    tx = 200
    f_h = ImageFont.truetype(TREB_B, 56)
    size = 56
    while size > 30 and d.textlength(headline, font=f_h) > w - tx - 40:
        size -= 2
        f_h = ImageFont.truetype(TREB_B, size)
    if sub:
        d.text((tx, h // 2 - 44), headline, font=f_h, fill=TEXT, anchor="lm")
        f_s = ImageFont.truetype(TREB, 38)
        while d.textlength(sub, font=f_s) > w - tx - 40:
            f_s = ImageFont.truetype(TREB, f_s.size - 2)
        d.text((tx, h // 2 + 42), sub, font=f_s, fill=DIM, anchor="lm")
    else:
        d.text((tx, h // 2), headline, font=f_h, fill=TEXT, anchor="lm")
    return img


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--graph", action="append", required=True,
                    help='"HEADLINE|subline|glyph", repeatable')
    ap.add_argument("--outdir", required=True)
    a = ap.parse_args()
    os.makedirs(a.outdir, exist_ok=True)
    for i, spec in enumerate(a.graph, 1):
        parts = spec.split("|")
        head = parts[0]
        sub = parts[1] if len(parts) > 1 else ""
        kind = parts[2] if len(parts) > 2 else "circle"
        card(head, sub, kind).save(os.path.join(a.outdir, f"graph_{i}.png"))
    print(f"-> {a.outdir}")


if __name__ == "__main__":
    main()
