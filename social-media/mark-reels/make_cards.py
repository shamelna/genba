"""Genba Ikigai reel cards + canvas for the Mark reels batch.

Zen-stones photo composited at ~38% over navy #0F172A -> 1080x1920 canvas.
Title card / QR end card share the canvas so brand reads continuously.
"""
import os
import sys
from PIL import Image, ImageDraw, ImageFont, ImageEnhance

ROOT = os.path.dirname(os.path.abspath(__file__))
W, H = 1080, 1920
NAVY = (15, 23, 42)       # #0F172A
PANEL = (30, 41, 59)      # #1E293B
AMBER = (245, 158, 11)    # #F59E0B
GOLD = (252, 211, 77)     # #FCD34D
TEXT = (248, 250, 252)    # #F8FAFC
DIM = (148, 163, 184)     # #94A3B8

GEORGIA_B = "C:/Windows/Fonts/georgiab.ttf"
GEORGIA = "C:/Windows/Fonts/georgia.ttf"
TREB_B = "C:/Windows/Fonts/trebucbd.ttf"
TREB = "C:/Windows/Fonts/trebuc.ttf"

ZEN = os.path.join(ROOT, "zen-stones-bg.jpg")
QR = os.path.join(ROOT, "qr-course.png")
LOGO = os.path.join(ROOT, "..", "..", "assets", "remote",
                    "logo-white-amber-capstone.png")


def font(path, size):
    return ImageFont.truetype(path, size)


def canvas() -> Image.Image:
    """Zen photo at ~38% over navy, cover-cropped to 1080x1920."""
    zen = Image.open(ZEN).convert("RGB")
    scale = max(W / zen.width, H / zen.height)
    zen = zen.resize((int(zen.width * scale) + 1, int(zen.height * scale) + 1),
                     Image.LANCZOS)
    x = (zen.width - W) // 2
    y = (zen.height - H) // 2
    zen = zen.crop((x, y, x + W, y + H))
    zen = ImageEnhance.Brightness(zen).enhance(0.75)
    base = Image.new("RGB", (W, H), NAVY)
    return Image.blend(base, zen, 0.38)


def corner_accents(d: ImageDraw.Draw, m=56, ln=110, t=7):
    """Gold L-shaped corner accents (GI anchor motif)."""
    for cx, cy, dx, dy in ((m, m, 1, 1), (W - m, m, -1, 1),
                           (m, H - m, 1, -1), (W - m, H - m, -1, -1)):
        d.line([cx, cy, cx + dx * ln, cy], fill=GOLD, width=t)
        d.line([cx, cy, cx, cy + dy * ln], fill=GOLD, width=t)


def wrap(d, text, fnt, max_w):
    words, lines, cur = text.split(), [], ""
    for w_ in words:
        trial = (cur + " " + w_).strip()
        if d.textlength(trial, font=fnt) <= max_w:
            cur = trial
        else:
            if cur:
                lines.append(cur)
            cur = w_
    if cur:
        lines.append(cur)
    return lines


def title_card(title, subtitle, eyebrow="GENBA IKIGAI — LEADING TO SERVE"):
    img = canvas()
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 14], fill=AMBER)          # top bar anchor
    corner_accents(d)
    # eyebrow
    f_ey = font(TREB_B, 34)
    d.text((W // 2, 480), eyebrow, font=f_ey, fill=AMBER, anchor="mm",
           features=None)
    # title (Georgia, wrapped, centred)
    f_t = font(GEORGIA_B, 96)
    lines = wrap(d, title, f_t, W - 240)
    ty = 700
    for ln_ in lines:
        d.text((W // 2, ty), ln_, font=f_t, fill=TEXT, anchor="mm")
        ty += 118
    # subtitle
    if subtitle:
        f_s = font(TREB, 44)
        for ln_ in wrap(d, subtitle, f_s, W - 300):
            d.text((W // 2, ty + 40), ln_, font=f_s, fill=DIM, anchor="mm")
            ty += 60
    # footer
    f_f = font(TREB, 30)
    d.text((W // 2, H - 120), "Mark Forkun · Genba Ikigai", font=f_f,
           fill=DIM, anchor="mm")
    out = os.path.join(ROOT, "cards", "title.png")
    img.save(out)
    return out


def end_card(url="genba.kaizenacademy.education/course"):
    img = canvas()
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 14], fill=AMBER)
    corner_accents(d)
    f_ey = font(TREB_B, 34)
    d.text((W // 2, 300), "GENBA IKIGAI — LEADING TO SERVE", font=f_ey,
           fill=AMBER, anchor="mm")
    f_h = font(GEORGIA_B, 88)
    d.text((W // 2, 420), "Foundations Course", font=f_h, fill=TEXT,
           anchor="mm")
    # QR in a white tile
    qr = Image.open(QR).convert("RGB")
    qs = 560
    qr = qr.resize((qs, qs), Image.LANCZOS)
    pad = 40
    tile = Image.new("RGB", (qs + 2 * pad, qs + 2 * pad), (255, 255, 255))
    tile.paste(qr, (pad, pad))
    img.paste(tile, ((W - tile.width) // 2, 560))
    f_c = font(TREB_B, 52)
    d.text((W // 2, 560 + qs + 2 * pad + 110), "Scan to enrol", font=f_c,
           fill=GOLD, anchor="mm")
    f_u = font(TREB, 40)
    d.text((W // 2, 560 + qs + 2 * pad + 180), url, font=f_u, fill=TEXT,
           anchor="mm")
    f_f = font(TREB, 30)
    d.text((W // 2, H - 120), "Mark Forkun · Genba Ikigai", font=f_f,
           fill=DIM, anchor="mm")
    out = os.path.join(ROOT, "cards", "end.png")
    img.save(out)
    return out


def end_card_layers(url="genba.kaizenacademy.education/course"):
    """End-card element layers for the animated card: full-frame
    transparent PNGs positioned at final coords + the QR tile alone."""
    out = os.path.join(ROOT, "cards")
    # base: canvas + anchors only
    img = canvas()
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, 14], fill=AMBER)
    corner_accents(d)
    img.save(os.path.join(out, "end_bg.png"))

    def text_png(name, xy, fnt, txt, fill):
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ld = ImageDraw.Draw(lay)
        ld.text(xy, txt, font=fnt, fill=fill + (255,), anchor="mm")
        lay.save(os.path.join(out, name))

    text_png("el_eyebrow.png", (W // 2, 300), font(TREB_B, 34),
             "GENBA IKIGAI — LEADING TO SERVE", AMBER)
    text_png("el_title.png", (W // 2, 420), font(GEORGIA_B, 88),
             "Foundations Course", TEXT)
    text_png("el_cta.png", (W // 2, 1310), font(TREB_B, 52),
             "Scan to enrol", GOLD)
    text_png("el_url.png", (W // 2, 1380), font(TREB, 40), url, TEXT)
    text_png("el_footer.png", (W // 2, H - 120), font(TREB, 30),
             "Mark Forkun · Genba Ikigai", DIM)
    # QR tile (white pad) as its own small png
    qr = Image.open(QR).convert("RGB")
    qs = 560
    qr = qr.resize((qs, qs), Image.LANCZOS)
    pad = 40
    tile = Image.new("RGB", (qs + 2 * pad, qs + 2 * pad), (255, 255, 255))
    tile.paste(qr, (pad, pad))
    tile.save(os.path.join(out, "el_qr.png"))


def body_canvas() -> Image.Image:
    """Canvas for the 20/70/10 body: zen bg + amber hairlines framing
    the video zone (384-1728)."""
    img = canvas()
    d = ImageDraw.Draw(img)
    d.rectangle([0, 380, W, 384], fill=AMBER)      # top of video zone
    d.rectangle([0, 1728, W, 1732], fill=AMBER)    # bottom of video zone
    return img


if __name__ == "__main__":
    os.makedirs(os.path.join(ROOT, "cards"), exist_ok=True)
    canvas().save(os.path.join(ROOT, "cards", "canvas.png"))
    body_canvas().save(os.path.join(ROOT, "cards", "canvas_body.png"))
    t = sys.argv[1] if len(sys.argv) > 1 else "The Habit That Changes Teams"
    s = sys.argv[2] if len(sys.argv) > 2 else "Mark Forkun on Leading to Serve"
    title_card(t, s)
    end_card()
    end_card_layers()
    print("cards written ->", os.path.join(ROOT, "cards"))
