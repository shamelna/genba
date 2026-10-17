# Genba Ikigai — LinkedIn carousel 01: "What is Genba Ikigai?"
# 10 pages, 1080x1350 (4:5), Genba Ikigai visual system.
# Run: python build_carousel.py

import io
import os
import segno
from PIL import Image, ImageDraw, ImageFont, ImageOps
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas as rl_canvas

ROOT = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(ROOT, "assets")
REPO = os.path.abspath(os.path.join(ROOT, "..", "..", ".."))
OUT = os.path.join(REPO, "social-media", "out", "carousel-01-what-is-genba-ikigai")
os.makedirs(OUT, exist_ok=True)

W, H = 1080, 1350  # logical units — all layout math stays in this space
K = 2              # render scale — output is 2160x2700
M = 72  # side margin

# Brand palette (exact hex)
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

FDIR = "C:/Windows/Fonts"
def geo(sz): return ImageFont.truetype(f"{FDIR}/georgia.ttf", sz * K)
def geob(sz): return ImageFont.truetype(f"{FDIR}/georgiab.ttf", sz * K)
def geoi(sz): return ImageFont.truetype(f"{FDIR}/georgiai.ttf", sz * K)
def tre(sz): return ImageFont.truetype(f"{FDIR}/trebuc.ttf", sz * K)
def treb(sz): return ImageFont.truetype(f"{FDIR}/trebucbd.ttf", sz * K)


class SD:
    """Scaled draw proxy — coordinates arrive in logical units, drawn at Kx."""
    def __init__(self, d):
        self.d = d

    def _s(self, v):
        return int(round(v * K))

    def _box(self, b):
        return [self._s(v) for v in b]

    def _pts(self, pts):
        return [(self._s(p[0]), self._s(p[1])) for p in pts]

    def text(self, xy, *a, **k):
        self.d.text((self._s(xy[0]), self._s(xy[1])), *a, **k)

    def textlength(self, t, font):
        return self.d.textlength(t, font) / K

    def line(self, pts, **k):
        kw = dict(k)
        kw["width"] = self._s(kw.get("width", 1))
        self.d.line(self._pts(pts), **kw)

    def polygon(self, pts, **k):
        self.d.polygon(self._pts(pts), **k)

    def rectangle(self, box, **k):
        self.d.rectangle(self._box(box), **k)

    def rounded_rectangle(self, box, radius=0, **k):
        kw = dict(k)
        kw["width"] = self._s(kw.get("width", 1))
        self.d.rounded_rectangle(self._box(box), radius=self._s(radius), **kw)


def tracked(draw, xy, text, font, fill, tracking=5):
    """Draw text with letter tracking. Returns total width."""
    x, y = xy
    total = 0
    for ch in text:
        draw.text((x + total, y), ch, font=font, fill=fill)
        total += draw.textlength(ch, font=font) + tracking
    return total - tracking


def tracked_width(draw, text, font, tracking=5):
    return sum(draw.textlength(ch, font=font) + tracking for ch in text) - tracking


def wrap(draw, text, font, max_w):
    words = text.split()
    lines, cur = [], ""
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


def rrect(draw, box, r, fill=None, outline=None, width=1):
    draw.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)


def paste_rounded(img, photo, box, r):
    """Cover-fit photo into box with rounded corners. box/r in logical units."""
    x0, y0, x1, y1 = [int(round(v * K)) for v in box]
    r = int(round(r * K))
    tw, th = x1 - x0, y1 - y0
    p = ImageOps.fit(photo.convert("RGB"), (tw, th), Image.LANCZOS)
    mask = Image.new("L", (tw, th), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, tw, th], radius=r, fill=255)
    img.paste(p, (x0, y0), mask)


def chevron_right(draw, x, y, size, color, thick=4):
    draw.line([(x, y), (x + size, y + size)], fill=color, width=thick)
    draw.line([(x + size, y + size), (x, y + 2 * size)], fill=color, width=thick)


def arrow_down(draw, cx, y, color):
    draw.line([(cx, y), (cx, y + 26)], fill=color, width=4)
    draw.polygon([(cx - 9, y + 26), (cx + 9, y + 26), (cx, y + 40)], fill=color)


def page_num(draw, n, total):
    f = treb(22)
    s = f"{n:02d} / {total:02d}"
    draw.text((W - M - draw.textlength(s, font=f), H - 52), s, font=f, fill=MUTED)


def anchors(img, eyebrow, n, total, swipe=False):
    d = SD(ImageDraw.Draw(img))
    # amber top bar
    d.rectangle([0, 0, W, 10], fill=AMBER)
    # gold corner accent
    d.rectangle([W - 132, 0, W, 8], fill=GOLD)
    d.rectangle([W - 8, 0, W, 118], fill=GOLD)
    # eyebrow
    tracked(d, (M, 46), eyebrow.upper(), treb(22), AMBER, tracking=6)
    # footer
    d.line([(M, H - 78), (W - M, H - 78)], fill=LIGHT, width=1)
    tracked(d, (M, H - 52), "GENBA IKIGAI — LEADING TO SERVE", treb(19), MUTED, tracking=3)
    page_num(d, n, total)
    if swipe:
        f = treb(20)
        s = "SWIPE"
        w_ = tracked_width(d, s, f, 4)
        x = W - M - w_ - 34
        tracked(d, (x, H - 140), s, f, AMBER, tracking=4)
        chevron_right(d, x + w_ + 14, H - 138, 11, AMBER)
    return d


def new_page():
    return Image.new("RGB", (W * K, H * K), DEEP)


TOTAL = 10
pages = []

# ---------------------------------------------------------------- S1 COVER
img = new_page()
d = anchors(img, "Part 1 — The book", 1, TOTAL)
y = 150
for ln in ["What is", "Genba Ikigai?"]:
    d.text((M, y), ln, font=geob(96), fill=WHITE)
    y += 112
d.text((M, y + 14), "Aligning meaning with performance — sixteen Lean",
       font=tre(30), fill=GRAY)
d.text((M, y + 52), "habits for leadership and operations.",
       font=tre(30), fill=GRAY)
hero = Image.open(os.path.join(REPO, "assets", "hero-book-floating-water.jpg"))
box = (M, 590, W - M, 1010)
paste_rounded(img, hero, box, 28)
d.rounded_rectangle(box, radius=28, outline=LIGHT, width=2)
# author row — Mark photo + name + role
ay = 1042
portrait = Image.open(os.path.join(REPO, "assets", "author-mark-forkun-portrait.jpg"))
paste_rounded(img, portrait, (M, ay, M + 104, ay + 138), 16)
d.rounded_rectangle([M, ay, M + 104, ay + 138], radius=16, outline=LIGHT, width=2)
tracked(d, (M + 128, ay + 26), "MARK FORKUN", treb(22), AMBER, tracking=4)
d.text((M + 128, ay + 62), "Lean-TPS Sensei & Genba Coach", font=tre(23), fill=GRAY)
d.text((M + 128, ay + 96), "Author — Genba Ikigai: Leading to Serve", font=tre(21), fill=MUTED)
# swipe cue — bottom right
f = treb(20)
s = "SWIPE"
w_ = tracked_width(d, s, f, 4)
x_sw = W - M - w_ - 34
tracked(d, (x_sw, H - 140), s, f, AMBER, tracking=4)
chevron_right(d, x_sw + w_ + 14, H - 138, 11, AMBER)
pages.append(img)

# ---------------------------------------------------------------- S2 TWO WORDS
img = new_page()
d = anchors(img, "The name", 2, TOTAL, swipe=True)
d.text((M, 108), "Two words. One idea.", font=geob(64), fill=WHITE)
cw, gap = 468, 24
y0, y1 = 250, 830
card_imgs = [
    os.path.join(ASSETS, "leader-floor.jpg"),
    os.path.join(ASSETS, "cairn.jpg"),
]
for i, (word, col, body) in enumerate([
    ("GENBA", AMBER,
     "The place where the work actually happens — the floor, the ward, the desk. Not the boardroom."),
    ("IKIGAI", GOLD,
     "A reason for living. The meaning and purpose that get you up in the morning."),
]):
    x0 = M + i * (cw + gap)
    rrect(d, [x0, y0, x0 + cw, y1], 24, fill=SLATE, outline=LIGHT, width=2)
    tracked(d, (x0 + 40, y0 + 48), word, geob(46), col, tracking=4)
    d.line([(x0 + 40, y0 + 130), (x0 + 120, y0 + 130)], fill=col, width=4)
    draw_wrapped(d, (x0 + 40, y0 + 168), body, tre(28), GRAY, cw - 80, 42)
    im = Image.open(card_imgs[i])
    ibox = (x0 + 24, y1 - 224, x0 + cw - 24, y1 - 24)
    paste_rounded(img, im, ibox, 16)
# bottom line
d.line([(M, 900), (W - M, 900)], fill=LIGHT, width=1)
ly = 940
lines = wrap(d, "Genba Ikigai is finding purpose and meaning where work and humanity intersect — and leading means serving.", geo(34), W - 2 * M)
for ln in lines:
    wl = d.textlength(ln, font=geo(34))
    d.text(((W - wl) / 2, ly), ln, font=geo(34), fill=WHITE)
    ly += 50
pages.append(img)

# ---------------------------------------------------------------- S3 THE PROBLEM
img = new_page()
d = anchors(img, "The problem it answers", 3, TOTAL, swipe=True)
d.text((M, 108), "Why most Lean efforts stall.", font=geob(60), fill=WHITE)
cards = [
    ("01", "Leaders don't engage personally",
     "Improvement is delegated to a department or a consultant. Culture cannot change if the leader does not change first."),
    ("02", "Lean is treated as a toolbox",
     "5S, kanban, andon get deployed as mechanics — while the thinking and the habits that make them work are never built."),
]
y = 250
for num, head, body in cards:
    rrect(d, [M, y, W - M, y + 250], 24, fill=SLATE, outline=LIGHT, width=2)
    d.text((M + 40, y + 44), num, font=geob(56), fill=AMBER)
    d.text((M + 140, y + 48), head, font=geob(36), fill=WHITE)
    draw_wrapped(d, (M + 140, y + 108), body, tre(27), GRAY, W - M - M - 140 - 48, 40)
    y += 274
# quote strip
qy = y + 28
d.rectangle([M, qy, M + 8, qy + 170], fill=AMBER)
qy2 = draw_wrapped(d, (M + 44, qy + 18),
                   "“Lean tools do not deliver the promised results — Lean thinking does.”",
                   geoi(34), WHITE, W - M - M - 88, 48)
d.text((M + 44, qy2 + 14), "Mark Forkun wrote in Genba Ikigai — Leading to Serve",
       font=tre(24), fill=MUTED)
pages.append(img)

# ---------------------------------------------------------------- S4 PULL QUOTE
img = new_page()
d = anchors(img, "From the book", 4, TOTAL, swipe=True)
d.rectangle([M, 330, M + 10, 940], fill=AMBER)
d.text((M + 50, 260), "“", font=geob(180), fill=GOLD)
lines = wrap(d, "Organizational success starts with you, your habits, and your behaviors.", geoi(72), 820)
yy = 470
for ln in lines:
    d.text((M + 70, yy), ln, font=geoi(72), fill=WHITE)
    yy += 96
d.text((M + 70, yy + 50), "— Mark Forkun", font=geob(30), fill=AMBER)
d.text((M + 70, yy + 96), "Genba Ikigai — Leading to Serve, 2nd edition", font=tre(24), fill=MUTED)
pages.append(img)

# ---------------------------------------------------------------- S5 FOUR PILLARS
img = new_page()
d = anchors(img, "The framework", 5, TOTAL, swipe=True)
d.text((M, 108), "Sixteen habits.", font=geob(72), fill=WHITE)
d.text((M, 196), "Four pillars.", font=geob(72), fill=AMBER)
pillars = [
    ("pillar1.jpg", "PILLAR 1", "Leading Self", "Habits 01–04", BLUE),
    ("pillar2.jpg", "PILLAR 2", "Leading the Tribe", "Habits 05–08", GREEN),
    ("pillar3.jpg", "PILLAR 3", "Leading Through\nProblem-Solving", "Habits 09–12", PURPLE),
    ("pillar4.jpg", "PILLAR 4", "Leading Organisational\nCulture Change", "Habits 13–16", AMBER),
]
cw2, ch2, gap2 = 462, 380, 24
x0s, y0s = M, 360
for i, (icon, tag, name, rng, col) in enumerate(pillars):
    x = x0s + (i % 2) * (cw2 + gap2)
    y = y0s + (i // 2) * (ch2 + gap2)
    rrect(d, [x, y, x + cw2, y + ch2], 24, fill=SLATE, outline=LIGHT, width=2)
    d.rectangle([x, y, x + cw2, y + 8], fill=col)
    # icon tile
    ic = Image.open(os.path.join(ASSETS, icon))
    ibox = (x + 36, y + 40, x + 36 + 120, y + 40 + 120)
    paste_rounded(img, ic, ibox, 16)
    tx = x + 36 + 120 + 32
    tracked(d, (tx, y + 56), tag, treb(20), col, tracking=4)
    d.text((tx, y + 94), rng, font=treb(24), fill=GRAY)
    ny = y + 196
    for ln in name.split("\n"):
        d.text((x + 36, ny), ln, font=geob(32), fill=WHITE)
        ny += 42
    # habit range footer
    d.line([(x + 36, y + ch2 - 78), (x + cw2 - 36, y + ch2 - 78)], fill=LIGHT, width=1)
    tracked(d, (x + 36, y + ch2 - 56), "FOUR HABITS", treb(19), MUTED, tracking=4)
pages.append(img)

# ---------------------------------------------------------------- S6 SIXTEEN HABITS
img = new_page()
d = anchors(img, "The sixteen habits", 6, TOTAL, swipe=True)
d.text((M, 108), "The habits,", font=geob(60), fill=WHITE)
d.text((M, 180), "pillar by pillar.", font=geob(60), fill=AMBER)
cols = [
    ("LEADING SELF", BLUE, ["Hansei —\nSelf-Reflection", "Humility —\nInverted Pyramid",
                            "Integrity —\nBuilding Your Word", "Respect —\nMutual Trust"]),
    ("LEADING THE TRIBE", GREEN, ["Visual\nManagement", "Building and\nLeading the Tribe",
                                  "Mendoumi —\nCaring for Others", "Celebrating"]),
    ("PROBLEM-SOLVING", PURPLE, ["Improving Flow", "Being a Problem-\nSolving Coach",
                                 "Knowing\nthe Numbers", "Focusing on Facts\nand Foxes"]),
    ("CULTURE CHANGE", AMBER, ["Climbing the\nMountain — PDCA", "Engaging\nOthers",
                               "Andon —\nSupporting Others", "Yokoten — Sharing\nBest Practice"]),
]
colw = (W - 2 * M - 3 * 18) // 4
x = M
for tag, col, habits in cols:
    # header chip
    rrect(d, [x, 360, x + colw, 408], 10, fill=col)
    f = treb(17)
    tw = tracked_width(d, tag, f, 2)
    tracked(d, (x + (colw - tw) / 2, 373), tag, f, DEEP, tracking=2)
    y = 448
    n0 = cols.index((tag, col, habits)) * 4 + 1
    for j, h_ in enumerate(habits):
        num = n0 + j
        d.text((x, y), f"{num:02d}", font=geob(28), fill=col)
        yy = y + 46
        for ln in h_.split("\n"):
            d.text((x, yy), ln, font=treb(24), fill=WHITE)
            yy += 31
        y = yy + 46
        if j < 3:
            d.line([(x, y - 20), (x + colw - 10, y - 20)], fill=LIGHT, width=1)
    x += colw + 18
d.line([(M, 1120), (W - M, 1120)], fill=LIGHT, width=1)
note = "One habit at a time. Built daily, at the genba."
d.text(((W - d.textlength(note, font=geoi(30))) / 2, 1160), note, font=geoi(30), fill=GRAY)
pages.append(img)

# ---------------------------------------------------------------- S7 THE CHAIN
img = new_page()
d = anchors(img, "The logic", 7, TOTAL, swipe=True)
d.text((M, 108), "How change", font=geob(64), fill=WHITE)
d.text((M, 188), "actually happens.", font=geob(64), fill=AMBER)
chain = [("WORDS", "what we say"), ("ACTIONS", "what we do"), ("HABITS", "what we repeat"),
         ("CHARACTER", "who we become"), ("DESTINY", "where we end up")]
y = 340
pw, ph = 680, 96
cx = W // 2
for i, (w_, g) in enumerate(chain):
    x = cx - pw // 2
    rrect(d, [x, y, x + pw, y + ph], 48, fill=SLATE, outline=LIGHT, width=2)
    fw = d.textlength(w_, font=geob(36))
    d.text((x + 44, y + 28), w_, font=geob(36), fill=AMBER if i == 2 else WHITE)
    gw = d.textlength(g, font=tre(25))
    d.text((x + pw - 44 - gw, y + 36), g, font=tre(25), fill=MUTED)
    if i < 4:
        arrow_down(d, cx, y + ph + 10, GOLD)
    y += ph + 62
note = "The closing chain of Genba Ikigai — Leading to Serve."
d.text(((W - d.textlength(note, font=tre(24))) / 2, y + 16), note, font=tre(24), fill=MUTED)
pages.append(img)

# ---------------------------------------------------------------- S8 THE CAIRN
img = new_page()
d = anchors(img, "The symbol", 8, TOTAL, swipe=True)
d.text((M, 108), "Built stone by stone.", font=geob(58), fill=WHITE)
cairn = Image.open(os.path.join(ASSETS, "cairn.jpg"))
cbox = (M, 240, M + 480, 720)
paste_rounded(img, cairn, cbox, 24)
d.rounded_rectangle(cbox, radius=24, outline=LIGHT, width=2)
tx = M + 480 + 48
ty = 260
lines = wrap(d, "Mark Forkun wrote that the sixteen habits are “a pebble, a stepping stone” — not the final solution, not a replacement for the Toyota Production System.", tre(28), W - M - tx)
for ln in lines:
    d.text((tx, ty), ln, font=tre(28), fill=GRAY)
    ty += 42
ty += 30
lines = wrap(d, "Each habit is a stone. Stacked daily, they become a cairn — your ikigai, built.", geo(34), W - M - tx)
for ln in lines:
    d.text((tx, ty), ln, font=geo(34), fill=WHITE)
    ty += 48
# bottom band: the shift
by = 790
rrect(d, [M, by, W - M, by + 230], 24, fill=SLATE, outline=LIGHT, width=2)
tracked(d, (M + 44, by + 34), "THE SHIFT", treb(20), AMBER, tracking=5)
bl = wrap(d, "From a toxic environment to a trust-based culture of work — that is what the sixteen habits are for.", geoi(34), W - 2 * M - 88)
yy = by + 80
for ln in bl:
    d.text((M + 44, yy), ln, font=geoi(34), fill=WHITE)
    yy += 50
pages.append(img)

# ---------------------------------------------------------------- S9 THE AUTHOR
img = new_page()
d = anchors(img, "The author", 9, TOTAL, swipe=True)
d.text((M, 108), "The man behind the book.", font=geob(56), fill=WHITE)
portrait = Image.open(os.path.join(REPO, "assets", "author-mark-forkun-portrait.jpg"))
pbox = (M, 260, M + 420, 260 + 620)
paste_rounded(img, portrait, pbox, 24)
d.rounded_rectangle(pbox, radius=24, outline=LIGHT, width=2)
tx = M + 420 + 56
ty = 290
d.text((tx, ty), "Mark Forkun", font=geob(56), fill=WHITE)
tracked(d, (tx, ty + 84), "LEAN-TPS SENSEI & GENBA COACH", treb(20), AMBER, tracking=3)
ty += 160
stats = [("45+", "years in Lean and the Toyota Production System"),
         ("140+", "organisations coached at the genba"),
         ("16", "habits distilled into one field guide for leaders")]
for big, small in stats:
    d.text((tx, ty), big, font=geob(64), fill=AMBER)
    sw = d.textlength(big, font=geob(64))
    yy = ty + 18
    for ln in wrap(d, small, tre(25), W - M - tx - sw - 36):
        d.text((tx + sw + 36, yy), ln, font=tre(25), fill=GRAY)
        yy += 34
    ty += 140
# bottom line
d.line([(M, 960), (W - M, 960)], fill=LIGHT, width=1)
yy = draw_wrapped(d, (M, 1000),
                  "“When we work, we do not just make, we become.” — the epigraph he chose to open the book.",
                  geoi(30), WHITE, W - 2 * M, 44)
pages.append(img)

# ---------------------------------------------------------------- S10 CTA
img = new_page()
d = anchors(img, "Start here", 10, TOTAL)
d.text((M, 140), "Kaizen yourself first.", font=geob(66), fill=WHITE)
d.text((M, 226), "Enjoy the journey.", font=geoi(44), fill=GOLD)
# logo centered
logo = Image.open(os.path.join(ASSETS, "logo.png")).convert("RGBA")
lw = 210
lg = logo.resize((lw * K, int(lw * K * logo.size[1] / logo.size[0])), Image.LANCZOS)
img.paste(lg, ((W - lw) * K // 2, 330 * K), lg)
# book link card
cby = 600
rrect(d, [M, cby, W - M, cby + 140], 24, fill=AMBER)
tracked(d, (M + 48, cby + 30), "READ THE BOOK", treb(20), DEEP, tracking=5)
d.text((M + 48, cby + 70), "mybook.to/MarkForkun-GenbaIkigai", font=geob(38), fill=DEEP)
# assessment card with QR
aby = 780
rrect(d, [M, aby, W - M, aby + 250], 24, fill=SLATE, outline=LIGHT, width=2)
tracked(d, (M + 48, aby + 34), "FREE GENBA IKIGAI ASSESSMENT", treb(20), AMBER, tracking=4)
yy = draw_wrapped(d, (M + 48, aby + 78),
                  "Map your leadership habits against the four pillars — see where you stand in five minutes.",
                  tre(27), GRAY, 620, 40)
d.text((M + 48, aby + 196), "genba.kaizenacademy.education/assessment", font=treb(23), fill=WHITE)
# QR tile
qr = segno.make("https://genba.kaizenacademy.education/assessment/", error="m")
buf = io.BytesIO()
qr.save(buf, kind="png", scale=20, dark="#0F172A", light="white", border=0)
qrimg = Image.open(buf).convert("RGB")
qsize = 190
qrimg = qrimg.resize((qsize * K, qsize * K), Image.NEAREST)
qx, qy = W - M - qsize - 36, aby + (250 - qsize) // 2
d.rounded_rectangle([qx - 12, qy - 12, qx + qsize + 12, qy + qsize + 12], radius=14, fill=WHITE)
img.paste(qrimg, (qx * K, qy * K))
# series note — explicit order
yy = 1090
note1 = "Next in this series: Pillar 1 — Leading Self (Habits 01–04)."
d.text(((W - d.textlength(note1, font=treb(27))) / 2, yy), note1, font=treb(27), fill=WHITE)
note2 = "Then each pillar, then each habit — one at a time."
d.text(((W - d.textlength(note2, font=tre(25))) / 2, yy + 46), note2, font=tre(25), fill=GRAY)
pages.append(img)

# ---------------------------------------------------------------- save
paths = []
pages_up = pages  # already rendered at Kx
for i, p in enumerate(pages, 1):
    fp = os.path.join(OUT, f"page-{i:02d}.png")
    p.save(fp, optimize=True)
    paths.append(fp)
    print("wrote", fp)

base = os.path.join(OUT, "carousel-01-what-is-genba-ikigai")
pdf = None
for cand in [f"{base}.pdf"] + [f"{base}-v{i}.pdf" for i in range(2, 10)]:
    try:
        c = rl_canvas.Canvas(cand, pagesize=(W, H))
        for p in pages_up:
            c.drawImage(ImageReader(p), 0, 0, W, H)
            c.showPage()
        c.save()
        pdf = cand
        break
    except PermissionError:
        continue
print("pdf:", pdf if pdf else "FAILED — all names locked")
