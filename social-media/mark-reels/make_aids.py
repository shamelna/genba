"""Visual-aid chips for the bottom zone (GI flat style).

Usage:
  python make_aids.py --chips "TODAY,TOMORROW,TREND,BOARDS" --outdir aids
Writes chip_1.png ... chip_N.png, each ~250x130 transparent PNG:
navy panel, gold L-corners, amber index number, white label.
"""
import argparse
import os
from PIL import Image, ImageDraw, ImageFont

PANEL = (30, 41, 59, 235)
GOLD = (252, 211, 77)
AMBER = (245, 158, 11)
TEXT = (248, 250, 252)
TREB_B = "C:/Windows/Fonts/trebucbd.ttf"


def chip(label, idx, w=250, h=130):
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, w - 1, h - 1], fill=PANEL)
    # gold L corners
    m, ln, t = 8, 26, 4
    for cx, cy, dx, dy in ((m, m, 1, 1), (w - m, m, -1, 1),
                           (m, h - m, 1, -1), (w - m, h - m, -1, -1)):
        d.line([cx, cy, cx + dx * ln, cy], fill=GOLD, width=t)
        d.line([cx, cy, cx, cy + dy * ln], fill=GOLD, width=t)
    f_n = ImageFont.truetype(TREB_B, 52)
    size = 34
    f_l = ImageFont.truetype(TREB_B, size)
    while size > 18 and d.textlength(label, font=f_l) > w - 96:
        size -= 2
        f_l = ImageFont.truetype(TREB_B, size)
    d.text((26, h // 2), str(idx), font=f_n, fill=AMBER, anchor="lm")
    d.text((76, h // 2), label, font=f_l, fill=TEXT, anchor="lm")
    return img


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--chips", required=True, help="comma labels")
    ap.add_argument("--outdir", required=True)
    a = ap.parse_args()
    os.makedirs(a.outdir, exist_ok=True)
    for i, lab in enumerate(a.chips.split(","), 1):
        chip(lab.strip(), i).save(os.path.join(a.outdir, f"chip_{i}.png"))
    print(f"-> {a.outdir}")


if __name__ == "__main__":
    main()
