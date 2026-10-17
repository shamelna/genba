# Genba Ikigai — shared carousel library
# Brand frame + reusable page builders for the LinkedIn carousel series.
# All layout math in logical 1080x1350 units; rendered at Kx.

import io
import os
import segno
from PIL import Image, ImageDraw, ImageFont, ImageOps
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas as rl_canvas

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, "assets")
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
REPO_ASSETS = os.path.join(REPO, "assets")
OUT_ROOT = os.path.join(REPO, "social-media", "out")

W, H = 1080, 1350  # logical canvas
K = 2              # render scale
M = 72             # side margin

DEEP = "#0F172A"
SLATE = "#1E293B"
LIGHT = "#334155"
AMBER = "#F59E0B"
GOLD = "#FCD34D"
WHITE = "#FFFFFF"
GRAY = "#94A3B8"
MUTED = "#64748B"
GREEN = "#10B981"
BLUE = "#3B82F6"
PURPLE = "#8B5CF6"

BOOK_LINK = "mybook.to/MarkForkun-GenbaIkigai"
ASSESS_URL = "https://genba.kaizenacademy.education/assessment/"
ASSESS_SHORT = "genba.kaizenacademy.education/assessment"
PORTRAIT = os.path.join(REPO_ASSETS, "author-mark-forkun-portrait.jpg")

FDIR = "C:/Windows/Fonts"
def geo(sz): return ImageFont.truetype(f"{FDIR}/georgia.ttf", sz * K)
def geob(sz): return ImageFont.truetype(f"{FDIR}/georgiab.ttf", sz * K)
def geoi(sz): return ImageFont.truetype(f"{FDIR}/georgiai.ttf", sz * K)
def tre(sz): return ImageFont.truetype(f"{FDIR}/trebuc.ttf", sz * K)
def treb(sz): return ImageFont.truetype(f"{FDIR}/trebucbd.ttf", sz * K)


class SD:
    """Scaled draw proxy — logical coords in, Kx pixels out."""
    def __init__(self, d): self.d = d
    def _s(self, v): return int(round(v * K))
    def _box(self, b): return [self._s(v) for v in b]
    def _pts(self, pts): return [(self._s(p[0]), self._s(p[1])) for p in pts]
    def text(self, xy, *a, **k): self.d.text((self._s(xy[0]), self._s(xy[1])), *a, **k)
    def textlength(self, t, font): return self.d.textlength(t, font) / K
    def line(self, pts, **k):
        kw = dict(k); kw["width"] = self._s(kw.get("width", 1))
        self.d.line(self._pts(pts), **kw)
    def polygon(self, pts, **k): self.d.polygon(self._pts(pts), **k)
    def rectangle(self, box, **k): self.d.rectangle(self._box(box), **k)
    def rounded_rectangle(self, box, radius=0, **k):
        kw = dict(k); kw["width"] = self._s(kw.get("width", 1))
        self.d.rounded_rectangle(self._box(box), radius=self._s(radius), **kw)


def tracked(draw, xy, text, font, fill, tracking=5):
    x, y = xy
    total = 0
    for ch in text:
        draw.text((x + total, y), ch, font=font, fill=fill)
        total += draw.textlength(ch, font=font) + tracking
    return total - tracking


def tracked_width(draw, text, font, tracking=5):
    return sum(draw.textlength(ch, font=font) + tracking for ch in text) - tracking


def wrap(draw, text, font, max_w):
    words, lines, cur = text.split(), [], ""
    for w_ in words:
        trial = (cur + " " + w_).strip()
        if draw.textlength(trial, font=font) <= max_w:
            cur = trial
        else:
            if cur:
                lines.append(cur)
            cur = w_
    if cur:
        lines.append(cur)
    return lines


def draw_wrapped(draw, xy, text, font, fill, max_w, leading):
    x, y = xy
    for line in wrap(draw, text, font, max_w):
        draw.text((x, y), line, font=font, fill=fill)
        y += leading
    return y


def draw_centered(draw, y, text, font, fill):
    draw.text(((W - draw.textlength(text, font=font)) / 2, y), text, font=font, fill=fill)


def rrect(draw, box, r, fill=None, outline=None, width=1):
    draw.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)


def paste_rounded(img, photo, box, r, centering=(0.5, 0.5)):
    x0, y0, x1, y1 = [int(round(v * K)) for v in box]
    r = int(round(r * K))
    tw, th = x1 - x0, y1 - y0
    p = ImageOps.fit(photo.convert("RGB"), (tw, th), Image.LANCZOS,
                     centering=centering)
    mask = Image.new("L", (tw, th), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, tw, th], radius=r, fill=255)
    img.paste(p, (x0, y0), mask)


def paste_logical(img, rgba_img, box):
    """Paste RGBA image cover-fit into logical box."""
    x0, y0, x1, y1 = [int(round(v * K)) for v in box]
    p = rgba_img.resize((x1 - x0, y1 - y0), Image.LANCZOS)
    img.paste(p, (x0, y0), p)


def chevron_right(draw, x, y, size, color, thick=4):
    draw.line([(x, y), (x + size, y + size)], fill=color, width=thick)
    draw.line([(x + size, y + size), (x, y + 2 * size)], fill=color, width=thick)


def arrow_down(draw, cx, y, color):
    draw.line([(cx, y), (cx, y + 26)], fill=color, width=4)
    draw.polygon([(cx - 9, y + 26), (cx + 9, y + 26), (cx, y + 40)], fill=color)


def qr_tile(img, draw, qx, qy, qsize, url=ASSESS_URL):
    """White rounded tile with QR. qx/qy/qsize in logical units."""
    qr = segno.make(url, error="m")
    buf = io.BytesIO()
    qr.save(buf, kind="png", scale=20, dark="#0F172A", light="white", border=0)
    qrimg = Image.open(buf).convert("RGB").resize((int(qsize * K),) * 2, Image.NEAREST)
    draw.rounded_rectangle([qx - 12, qy - 12, qx + qsize + 12, qy + qsize + 12],
                           radius=14, fill=WHITE)
    img.paste(qrimg, (int(qx * K), int(qy * K)))


_portrait_cache = None
def mark_photo(img, box):
    """Rounded portrait tile of Mark Forkun."""
    global _portrait_cache
    if _portrait_cache is None:
        _portrait_cache = Image.open(PORTRAIT)
    paste_rounded(img, _portrait_cache, box, 16)


def author_row(img, d, y, x=M):
    """Mark photo + name + role. Returns bottom y."""
    mark_photo(img, (x, y, x + 104, y + 138))
    d.rounded_rectangle([x, y, x + 104, y + 138], radius=16, outline=LIGHT, width=2)
    tracked(d, (x + 128, y + 26), "MARK FORKUN", treb(22), AMBER, tracking=4)
    d.text((x + 128, y + 62), "Lean-TPS Sensei & Genba Coach", font=tre(23), fill=GRAY)
    d.text((x + 128, y + 96), "Author — Genba Ikigai: Leading to Serve", font=tre(21), fill=MUTED)
    return y + 138


# ------------------------------------------------------------------ pages

def new_page():
    return Image.new("RGB", (W * K, H * K), DEEP)


def anchors(img, eyebrow, n, total, swipe=False):
    d = SD(ImageDraw.Draw(img))
    d.rectangle([0, 0, W, 10], fill=AMBER)
    d.rectangle([W - 132, 0, W, 8], fill=GOLD)
    d.rectangle([W - 8, 0, W, 118], fill=GOLD)
    tracked(d, (M, 46), eyebrow.upper(), treb(22), AMBER, tracking=6)
    d.line([(M, H - 78), (W - M, H - 78)], fill=LIGHT, width=1)
    tracked(d, (M, H - 52), "GENBA IKIGAI — LEADING TO SERVE", treb(19), MUTED, tracking=3)
    f = treb(22)
    s = f"{n:02d} / {total:02d}"
    d.text((W - M - d.textlength(s, font=f), H - 52), s, font=f, fill=MUTED)
    if swipe:
        f2 = treb(20)
        s2 = "SWIPE"
        w_ = tracked_width(d, s2, f2, 4)
        x = W - M - w_ - 34
        tracked(d, (x, H - 140), s2, f2, AMBER, tracking=4)
        chevron_right(d, x + w_ + 14, H - 138, 11, AMBER)
    return d


def cover_page(part_label, title_lines, subtitle_lines, accent=AMBER,
               icon_path=None, big_num=None, total=None,
               photo_path=None, photo_anchor=(0.5, 0.5)):
    """Cover: big image band + pillar-icon badge + author photo row + swipe cue."""
    img = new_page()
    d = anchors(img, part_label, 1, total, swipe=True)
    if big_num:
        d.text((W - M - d.textlength(big_num, font=geob(150)), 150),
               big_num, font=geob(150), fill=accent)
    y = 150
    max_tw = (W - 2 * M - 200) if big_num else (W - 2 * M)
    tl = []
    for ln in title_lines:
        tl.extend(wrap(d, ln, geob(76), max_tw))
    for i, ln in enumerate(tl):
        d.text((M, y), ln, font=geob(76), fill=accent if i else WHITE)
        y += 92
    y += 14
    sub_w = (W - 2 * M - 230) if big_num else (W - 2 * M)
    for ln in subtitle_lines:
        y = draw_wrapped(d, (M, y), ln, tre(29), GRAY, sub_w, 42)
        y += 8
    if photo_path:
        by0 = max(y + 34, 540)
        band = (M, by0, W - M, 1010)
        paste_rounded(img, Image.open(photo_path), band, 28,
                      centering=photo_anchor)
        d.rounded_rectangle(band, radius=28, outline=LIGHT, width=2)
        if icon_path:
            isz = 150
            ibox = (W - M - 26 - isz, by0 + 26, W - M - 26, by0 + 26 + isz)
            paste_rounded(img, Image.open(icon_path), ibox, 18)
            d.rounded_rectangle(ibox, radius=18, outline=LIGHT, width=2)
    elif icon_path:
        ic = Image.open(icon_path)
        ibox = (W - M - 320, 520, W - M, 840)
        paste_rounded(img, ic, ibox, 24)
        d.rounded_rectangle(ibox, radius=24, outline=LIGHT, width=2)
    # author row, pinned above swipe/footer
    author_row(img, d, 1042)
    return img


def quote_page(eyebrow, quote, attribution, n, total, accent=AMBER):
    img = new_page()
    d = anchors(img, eyebrow, n, total, swipe=True)
    d.rectangle([M, 330, M + 10, 940], fill=AMBER)
    d.text((M + 50, 250), "“", font=geob(180), fill=GOLD)
    yy = 470
    for ln in wrap(d, quote, geoi(66), 830):
        d.text((M + 70, yy), ln, font=geoi(66), fill=WHITE)
        yy += 90
    d.text((M + 70, yy + 44), attribution, font=geob(30), fill=accent)
    d.text((M + 70, yy + 92), "Genba Ikigai — Leading to Serve, 2nd edition",
           font=tre(24), fill=MUTED)
    return img


def cta_page(eyebrow, n, total, next_line, sub_note=None):
    """Final page: book link + assessment QR + next-in-series."""
    img = new_page()
    d = anchors(img, eyebrow, n, total)
    d.text((M, 140), "Kaizen yourself first.", font=geob(66), fill=WHITE)
    d.text((M, 226), "Enjoy the journey.", font=geoi(44), fill=GOLD)
    logo = Image.open(os.path.join(ASSETS, "logo.png")).convert("RGBA")
    lw = 200
    lg = logo.resize((lw * K, int(lw * K * logo.size[1] / logo.size[0])), Image.LANCZOS)
    img.paste(lg, ((W - lw) * K // 2, 320 * K), lg)
    # book card
    cby = 580
    rrect(d, [M, cby, W - M, cby + 140], 24, fill=AMBER)
    tracked(d, (M + 48, cby + 30), "READ THE BOOK", treb(20), DEEP, tracking=5)
    d.text((M + 48, cby + 70), BOOK_LINK, font=geob(38), fill=DEEP)
    # assessment card
    aby = 760
    rrect(d, [M, aby, W - M, aby + 250], 24, fill=SLATE, outline=LIGHT, width=2)
    tracked(d, (M + 48, aby + 34), "FREE GENBA IKIGAI ASSESSMENT", treb(20), AMBER, tracking=4)
    draw_wrapped(d, (M + 48, aby + 78),
                 "Map your leadership habits against the four pillars — see where you stand in five minutes.",
                 tre(27), GRAY, 600, 40)
    d.text((M + 48, aby + 196), ASSESS_SHORT, font=treb(23), fill=WHITE)
    qsize = 190
    qr_tile(img, d, W - M - qsize - 36, aby + (250 - qsize) // 2, qsize)
    # next in series
    yy = 1075
    draw_centered(d, yy, next_line, treb(27), WHITE)
    if sub_note:
        draw_centered(d, yy + 46, sub_note, tre(25), GRAY)
    return img


def save_carousel(pages, folder_name, pdf_name):
    out = os.path.join(OUT_ROOT, folder_name)
    os.makedirs(out, exist_ok=True)
    for i, p in enumerate(pages, 1):
        fp = os.path.join(out, f"page-{i:02d}.png")
        p.save(fp, optimize=True)
    pdf = os.path.join(out, f"{pdf_name}.pdf")
    try:
        target = pdf
        c = rl_canvas.Canvas(target, pagesize=(W, H))
        for p in pages:
            c.drawImage(ImageReader(p), 0, 0, W, H)
            c.showPage()
        c.save()
    except PermissionError:
        target = pdf.replace(".pdf", "-v2.pdf")
        c = rl_canvas.Canvas(target, pagesize=(W, H))
        for p in pages:
            c.drawImage(ImageReader(p), 0, 0, W, H)
            c.showPage()
        c.save()
        print(f"  (locked — wrote {os.path.basename(target)})")
    print(f"wrote {folder_name}: {len(pages)} pages + {os.path.basename(target)}")
