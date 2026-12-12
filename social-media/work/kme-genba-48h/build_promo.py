# KME x Genba Ikigai 48-hour offer — LinkedIn creatives
# Builds on the repo carousel frame (carousel_lib.py): Genba Ikigai dusk theme.
# Outputs to social-media/out/kme-genba-48h/

import os
import sys
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "carousel-intro"))
import carousel_lib as cl

OUT = os.path.join(cl.REPO, "social-media", "out", "kme-genba-48h")
os.makedirs(OUT, exist_ok=True)

W, H, K, M = cl.W, cl.H, cl.K, cl.M
DEEP, SLATE, LIGHT = cl.DEEP, cl.SLATE, cl.LIGHT
AMBER, GOLD, WHITE, GRAY, MUTED, GREEN = cl.AMBER, cl.GOLD, cl.WHITE, cl.GRAY, cl.MUTED, cl.GREEN
SD, wrap, tracked, tracked_width = cl.SD, cl.wrap, cl.tracked, cl.tracked_width
geob, geoi, tre, treb = cl.geob, cl.geoi, cl.tre, cl.treb
geo = cl.geo

COURSE_URL = "academy.continuousimprovement.education"
CODE = "KME-GENBA"

CAIRN = os.path.join(cl.ASSETS, "cairn.jpg")
LEADER = os.path.join(cl.ASSETS, "leader-floor.jpg")
LOGO = os.path.join(cl.ASSETS, "logo.png")
BOOK = os.path.join(cl.REPO_ASSETS, "book-3d-mockup-editorial.jpg")
PORTRAIT = os.path.join(cl.REPO_ASSETS, "author-mark-forkun-portrait.jpg")


def code_card(d, x, y, w, label="USE CODE AT CHECKOUT"):
    """Slate card with the promo code. Returns card height."""
    h = 150
    cl.rrect(d, (x, y, x + w, y + h), 16, fill=SLATE, outline=LIGHT, width=2)
    lw = tracked_width(d, label, treb(19), 5)
    tracked(d, (x + (w - lw) / 2, y + 28), label, treb(19), AMBER, tracking=5)
    f = geob(64)
    d.text((x + (w - d.textlength(CODE, font=f)) / 2, y + 60), CODE, font=f, fill=GOLD)
    return h


def kme_badge(d, x, y):
    """Small 'KME exclusive' pill."""
    s = "KAIZEN MADE EASY EXCLUSIVE"
    w_ = tracked_width(d, s, treb(18), 4)
    pad = 18
    cl.rrect(d, (x, y, x + w_ + pad * 2, y + 40), 20, fill=None, outline=AMBER, width=2)
    tracked(d, (x + pad, y + 9), s, treb(18), AMBER, tracking=4)
    return w_ + pad * 2


# ------------------------------------------------------------- image 1 — hero
def page_offer(n=1, total=3):
    img = cl.new_page()
    d = cl.anchors(img, "Kaizen Made Easy — members only", n, total, swipe=True)

    y = 175
    f = geob(120)
    d.text((M, y), "48 hours.", font=f, fill=WHITE)
    y += 132
    d.text((M, y), "10% off.", font=f, fill=AMBER)
    y += 170

    sub = ("Genba Ikigai Foundations — Leading to Serve. The sixteen-habit "
           "leadership programme by Mark Forkun. Unlimited access included.")
    for ln in wrap(d, sub, tre(30), W - 2 * M):
        d.text((M, y), ln, font=tre(30), fill=GRAY)
        y += 44
    y += 40

    cw = 640
    code_card(d, (W - cw) / 2, y, cw)
    y += 150 + 30

    d.text(((W - d.textlength("The code is already in the link — just enrol.",
                             font=geoi(26))) / 2, y),
           "The code is already in the link — just enrol.", font=geoi(26), fill=MUTED)

    # photo band + author row, pinned like the carousel cover
    band = (M, 880, W - M, 1030)
    cl.paste_rounded(img, Image.open(LEADER), band, 24, centering=(0.5, 0.4))
    d.rounded_rectangle(band, radius=24, outline=LIGHT, width=2)
    cl.author_row(img, d, 1062)
    return img


# ------------------------------------------------------- image 2 — programme
def page_programme(n=2, total=3):
    img = cl.new_page()
    d = cl.anchors(img, "Inside the programme", n, total, swipe=True)

    y = 165
    for i, ln in enumerate(wrap(d, "Sixteen habits. Four pillars.", geob(64), W - 2 * M)):
        d.text((M, y), ln, font=geob(64), fill=WHITE if i == 0 else AMBER)
        y += 78
    y += 20
    sub = ("The leadership habits Toyota actually coaches on the floor — "
           "not the ones slide decks talk about.")
    for ln in wrap(d, sub, tre(28), W - 2 * M):
        d.text((M, y), ln, font=tre(28), fill=GRAY)
        y += 40
    y += 36

    pillars = [
        ("01", "Leading Self", "Hansei · Humility · Integrity · Respect"),
        ("02", "Leading the Tribe", "Visual Management · Building the Tribe · Mendoumi · Celebrating"),
        ("03", "Leading Through Problem-Solving", "Improving Flow · Problem-Solving Coach · Knowing the Numbers · Facts & Foxes"),
        ("04", "Leading Organisational Culture Change", "Climbing the Mountain · Engaging Others · Andon · Yokoten"),
    ]
    cw = W - 2 * M
    for num, name, habits in pillars:
        ch = 128
        cl.rrect(d, (M, y, M + cw, y + ch), 14, fill=SLATE, outline=LIGHT, width=2)
        d.text((M + 26, y + 34), num, font=geob(44), fill=AMBER)
        d.text((M + 110, y + 26), name, font=treb(30), fill=WHITE)
        d.text((M + 110, y + 70), habits, font=tre(21), fill=GRAY)
        y += ch + 22

    y += 10
    tick = "Unlimited access — learn at your own pace, revisit any lesson."
    d.text((M, y), tick, font=geoi(28), fill=GOLD)

    cw2 = 560
    code_card(d, (W - cw2) / 2, 1060, cw2, label="10% OFF — 48 HOURS ONLY")
    return img


# ----------------------------------------------------------- image 3 — CTA
def page_cta(n=3, total=3):
    img = cl.new_page()
    d = cl.anchors(img, "Watch before you decide", n, total)

    y = 165
    for i, ln in enumerate(wrap(d, "Five free videos are on the course page.", geob(60), W - 2 * M)):
        d.text((M, y), ln, font=geob(60), fill=WHITE if i == 0 else AMBER)
        y += 74
    y += 30

    vids = [
        "A personal introduction from Mark",
        "What is Genba Ikigai?",
        "Sample lesson — Respect: Habit 4 in Action",
        "Introduction to Module 3 — The Way of the Genba",
        "Module 1, Habit 2 — Ask Why",
    ]
    for v in vids:
        d.text((M + 14, y), "›", font=geob(34), fill=AMBER)
        d.text((M + 58, y + 6), v, font=tre(27), fill=GRAY)
        y += 62
    y += 44

    # CTA card
    cw = W - 2 * M
    ch = 300
    cl.rrect(d, (M, y, M + cw, y + ch), 18, fill=SLATE, outline=AMBER, width=3)
    yy = y + 34
    lbl = "48 HOURS ONLY — 10% OFF"
    lw = tracked_width(d, lbl, treb(20), 5)
    tracked(d, (M + (cw - lw) / 2, yy), lbl, treb(20), AMBER, tracking=5)
    yy += 56
    f = geob(58)
    d.text((M + (cw - d.textlength(CODE, font=f)) / 2, yy), CODE, font=f, fill=GOLD)
    yy += 80
    s = "Enrol at " + COURSE_URL
    f2 = tre(24)
    d.text((M + (cw - d.textlength(s, font=f2)) / 2, yy), s, font=f2, fill=WHITE)
    yy += 40
    s2 = "Exclusive to the Kaizen Made Easy community."
    f3 = geoi(24)
    d.text((M + (cw - d.textlength(s2, font=f3)) / 2, yy), s2, font=f3, fill=MUTED)

    s3 = "All five links are in the post text."
    f4 = tre(22)
    d.text(((W - d.textlength(s3, font=f4)) / 2, y + ch + 40), s3, font=f4, fill=GRAY)
    cl.author_row(img, d, 1120)
    return img


# ------------------------------------------------- banner 1200x627 (landscape)
def banner_wide():
    bw, bh = 1200, 627
    k = K
    img = Image.new("RGB", (bw * k, bh * k), DEEP)
    d = SD(ImageDraw.Draw(img))
    m = 60
    d.rectangle([0, 0, bw, 8], fill=AMBER)
    d.rectangle([bw - 100, 0, bw, 6], fill=GOLD)
    d.rectangle([bw - 6, 0, bw, 90], fill=GOLD)

    tracked(d, (m, 42), "KAIZEN MADE EASY — MEMBERS ONLY", treb(18), AMBER, tracking=5)
    y = 105
    f = geob(52)
    text_w = 690
    for ln in wrap(d, "Genba Ikigai Foundations", f, text_w):
        d.text((m, y), ln, font=f, fill=WHITE); y += 62
    for ln in wrap(d, "10% off — 48 hours only.", f, text_w):
        d.text((m, y), ln, font=f, fill=AMBER); y += 62
    y += 30
    sub = "Sixteen habits. Four pillars. Unlimited access."
    d.text((m, y), sub, font=tre(26), fill=GRAY); y += 55

    # code chip
    f2 = geob(36)
    label = "CODE  " + CODE
    lw = d.textlength(label, font=f2)
    cl.rrect(d, (m, y, m + lw + 56, y + 68), 12, fill=SLATE, outline=LIGHT, width=2)
    d.text((m + 28, y + 12), "CODE", font=treb(22), fill=AMBER)
    d.text((m + 112, y + 12), CODE, font=f2, fill=GOLD)
    y += 104
    d.text((m, y), "Enrol at " + COURSE_URL, font=tre(20), fill=MUTED)

    # right: book image panel
    box = (770, 90, bw - m, bh - 60)
    cl.paste_rounded(img, Image.open(BOOK), box, 20, centering=(0.5, 0.5))
    d.rounded_rectangle(box, radius=20, outline=LIGHT, width=2)
    return img.resize((bw, bh), Image.LANCZOS)


# ------------------------------------------------ article cover 1920x1080
def article_cover():
    bw, bh = 1920, 1080
    img = Image.new("RGB", (bw * K, bh * K), DEEP)
    d = SD(ImageDraw.Draw(img))
    m = 110
    d.rectangle([0, 0, bw, 12], fill=AMBER)
    d.rectangle([bw - 170, 0, bw, 10], fill=GOLD)
    d.rectangle([bw - 10, 0, bw, 160], fill=GOLD)

    tracked(d, (m, 96), "KAIZEN MADE EASY — COMMUNITY EXCLUSIVE", treb(26), AMBER, tracking=6)
    y = 220
    text_w = 1000
    f = geob(96)
    for ln in wrap(d, "Genba Ikigai Foundations", f, text_w):
        d.text((m, y), ln, font=f, fill=WHITE); y += 108
    for ln in wrap(d, "10% off — 48 hours only.", f, text_w):
        d.text((m, y), ln, font=f, fill=AMBER); y += 108
    y += 46
    sub = "Sixteen habits. Four pillars. Unlimited access."
    d.text((m, y), sub, font=tre(38), fill=GRAY); y += 92

    f2 = geob(52)
    lw = d.textlength(CODE, font=f2)
    cl.rrect(d, (m, y, m + lw + 240, y + 96), 14, fill=SLATE, outline=LIGHT, width=3)
    d.text((m + 40, y + 18), "CODE", font=treb(30), fill=AMBER)
    d.text((m + 160, y + 14), CODE, font=f2, fill=GOLD)
    y += 150
    d.text((m, y), "Enrol at " + COURSE_URL, font=tre(28), fill=MUTED)

    box = (1280, 170, bw - m, bh - 120)
    cl.paste_rounded(img, Image.open(BOOK), box, 26, centering=(0.5, 0.5))
    d.rounded_rectangle(box, radius=26, outline=LIGHT, width=3)
    return img.resize((bw, bh), Image.LANCZOS)


# --------------------------------------------- article inline image 1600x900
def article_inline():
    bw, bh = 1600, 900
    img = Image.new("RGB", (bw * K, bh * K), DEEP)
    d = SD(ImageDraw.Draw(img))
    m = 90
    d.rectangle([0, 0, bw, 10], fill=AMBER)
    d.rectangle([bw - 140, 0, bw, 8], fill=GOLD)
    d.rectangle([bw - 8, 0, bw, 130], fill=GOLD)

    tracked(d, (m, 70), "INSIDE THE PROGRAMME", treb(22), AMBER, tracking=6)
    d.text((m, 130), "Sixteen habits. Four pillars.", font=geob(74), fill=WHITE)
    d.text((m, 240), "The leadership habits Toyota actually coaches on the floor.",
           font=tre(30), fill=GRAY)

    pillars = [
        ("01", "Leading Self", "Hansei · Humility · Integrity · Respect"),
        ("02", "Leading the Tribe", "Visual Management · Building the Tribe · Mendoumi · Celebrating"),
        ("03", "Leading Through Problem-Solving", "Improving Flow · Problem-Solving Coach · Knowing the Numbers · Facts & Foxes"),
        ("04", "Leading Organisational Culture Change", "Climbing the Mountain · Engaging Others · Andon · Yokoten"),
    ]
    cw = bw - 2 * m
    y = 330
    for num, name, habits in pillars:
        ch = 108
        cl.rrect(d, (m, y, m + cw, y + ch), 14, fill=SLATE, outline=LIGHT, width=2)
        d.text((m + 30, y + 26), num, font=geob(38), fill=AMBER)
        d.text((m + 120, y + 20), name, font=treb(30), fill=WHITE)
        d.text((m + 120, y + 62), habits, font=tre(22), fill=GRAY)
        y += ch + 18

    tracked(d, (m, bh - 62), "UNLIMITED ACCESS — LEARN AT YOUR OWN PACE", treb(20), GOLD, tracking=4)
    return img.resize((bw, bh), Image.LANCZOS)


# ---------------------------------------------- KME page banner 1128x191
def banner_page():
    bw, bh = 1128, 191
    k = K
    img = Image.new("RGB", (bw * k, bh * k), DEEP)
    d = SD(ImageDraw.Draw(img))
    d.rectangle([0, 0, bw, 6], fill=AMBER)
    d.rectangle([bw - 60, 0, bw, 6], fill=GOLD)
    tracked(d, (40, 40), "KAIZEN MADE EASY — COMMUNITY EXCLUSIVE", treb(15), AMBER, tracking=4)
    d.text((40, 78), "Genba Ikigai Foundations — 10% off for 48 hours.", font=geob(38), fill=WHITE)
    d.text((40, 136), "Use code KME-GENBA at Kaizen Academy. Unlimited access.", font=tre(21), fill=GRAY)
    return img.resize((bw, bh), Image.LANCZOS)


if __name__ == "__main__":
    specs = [
        ("post-01-offer-1080x1350.png", page_offer(), (W, H)),
        ("post-02-programme-1080x1350.png", page_programme(), (W, H)),
        ("post-03-cta-1080x1350.png", page_cta(), (W, H)),
    ]
    for name, img, size in specs:
        img.resize(size, Image.LANCZOS).save(os.path.join(OUT, name))
        print("wrote", name)
    banner_wide().save(os.path.join(OUT, "banner-1200x627.png")); print("wrote banner-1200x627.png")
    banner_page().save(os.path.join(OUT, "kme-page-banner-1128x191.png")); print("wrote kme-page-banner-1128x191.png")
    article_cover().save(os.path.join(OUT, "article-cover-1920x1080.jpg"), quality=90)
    print("wrote article-cover-1920x1080.jpg")
    article_inline().save(os.path.join(OUT, "article-inline-pillars-1600x900.jpg"), quality=88)
    print("wrote article-inline-pillars-1600x900.jpg")
