import importlib.util, os
from PIL import Image, ImageDraw

SKILLS = r"C:\Users\eng_a\.agents\skills"
spec = importlib.util.spec_from_file_location(
    "cg", os.path.join(SKILLS, "kme-collection-podcasts", "collection_graphics.py"))
cg = importlib.util.module_from_spec(spec); spec.loader.exec_module(cg)

def circ(base, img, cx, cy, diam):
    t = cg.cover_crop(img, diam, diam).convert("RGBA")
    m = Image.new("L", (diam, diam), 0)
    ImageDraw.Draw(m).ellipse([0, 0, diam, diam], fill=255)
    base.paste(t, (int(cx - diam/2), int(cy - diam/2)), m)
    dd = ImageDraw.Draw(base)
    dd.ellipse([cx - diam/2 - 5, cy - diam/2 - 5, cx + diam/2 + 5, cy + diam/2 + 5],
               outline=cg.EDGE, width=6)

def chev(d, x, y, s, col):
    d.polygon([(x, y), (x + s, y), (x + s + s*0.55, y + s/2), (x + s, y + s), (x, y + s),
               (x + s*0.55, y + s/2)], fill=col)

W, H = 1920, 1080   # LinkedIn Event cover — official spec: 16:9, min 480w
sc = H / 1350.0
im = Image.new("RGB", (W, H), cg.NAVY)   # plain navy + ghost arcs; kp card-grid reads as empty placeholders on a hero cover
cg.ghost_arcs(ImageDraw.Draw(im), W, H, dark=True)
d = ImageDraw.Draw(im)
ftop = cg.footer_bar(im, W, H)

x0 = int(80*sc)
y = int(76*sc)
x = cg.chip(d, x0, y, "LIVE WEBINAR", bg=cg.BLUE, fs=int(34*sc))
cg.chip(d, x + int(22*sc), y, "TICKETS $9.99 USD", bg=cg.RED, fs=int(34*sc))

# title block (left ~62%)
y += int(120*sc)
maxw = int(1150*sc)
f1, tl, s1 = cg.fit_lines(d, "LEADING PEOPLE THROUGH AI UNCERTAINTY", maxw, int(104*sc), int(70*sc), 2)
for l in tl:
    d.text((x0, y), l, font=f1, fill=cg.WHITE); y += int(s1*1.05)
y += int(16*sc)
d.text((x0, y), "and the role of the 16 Habits", font=cg.F(int(52*sc)), fill=cg.TXT_MID)
y += int(74*sc)
d.rounded_rectangle([x0, y, x0+int(220*sc), y+int(10*sc)], radius=int(5*sc), fill=cg.RED)
y += int(40*sc)
d.text((x0, y), "Thursday 7 January 2027   •   60 min   •   Live on Microsoft Teams",
       font=cg.F(int(38*sc), bold=False), fill=cg.TXT_SOFT); y += int(54*sc)
_tz = "21:00 CET (20:00 UTC)  ·  New York 15:00  ·  Mexico City 14:00  ·  São Paulo 17:00  ·  Dubai 00:00 (Fri)  ·  India 01:30 (Fri)"
_tzmax = int(1330*sc) - x0 - int(30*sc)          # stay clear of the host column
_tfs = 26*sc
while d.textlength(_tz, font=cg.F(int(_tfs), bold=False)) > _tzmax and _tfs > 16*sc:
    _tfs -= 1
d.text((x0, y), _tz, font=cg.F(int(_tfs), bold=False), fill=cg.TXT_SOFT)


# lower-left: framing lines, distributed down the left zone
y += int(100*sc)
d.text((x0, y), "A 60-minute session on keeping thinking, decisions and",
       font=cg.F(int(40*sc), bold=False), fill=cg.LIGHT); y += int(58*sc)
d.text((x0, y), "responsibility with your people while AI does the rest.",
       font=cg.F(int(40*sc), bold=False), fill=cg.LIGHT); y += int(80*sc)
d.text((x0, y), "Recording sent to every registrant",
       font=cg.F(int(34*sc)), fill=cg.TXT_MID); y += int(62*sc)
d.text((x0, y), "From Genba Ikigai and Kaizen Academy",
       font=cg.F(int(32*sc), bold=False), fill=cg.TXT_SOFT)

# bottom-band anchor line, centred in the gap between mascot and QR panel
anchor = "Teams registration link emailed after checkout"
qr_left = W - x0 - (int(280*sc) + int(int(280*sc)*0.10)*2)
aw = d.textlength(anchor, font=cg.F(int(30*sc), bold=False))
d.text(((int(340*sc) + qr_left) / 2 - aw / 2, int(1050*sc)), anchor,
       font=cg.F(int(30*sc), bold=False), fill=cg.TXT_SOFT)

# hosts (right column)
hx = int(1330*sc)
diam = int(330*sc)
gap = int(40*sc)
hcy = int(480*sc)
d.text((hx, hcy - diam//2 - int(56*sc)), "YOUR HOSTS", font=cg.F(int(30*sc)), fill=cg.TXT_MID)
mark = Image.open("D:/junctions/genba-ikigai/public/course/webinar/author-mark-forkun-portrait.jpg")
port = Image.open("D:/junctions/windsurf/kaizen academy/website/assets/images/originals/ahmed_portrait.jpg")
mcx, acx = hx, hx + diam + gap
circ(im, mark, mcx + diam//2, hcy, diam)
circ(im, port, acx + diam//2, hcy, diam)
nf, rf = cg.F(int(34*sc)), cg.F(int(26*sc), bold=False)
for cx, nm, rl in ((mcx, "Mark Forkun", "Author, Genba Ikigai"), (acx, "Ahmed Radwan", "Founder of Kaizen Academy")):
    w = d.textlength(nm, font=nf); d.text((cx + diam/2 - w/2, hcy + diam/2 + int(66*sc)), nm, font=nf, fill=cg.WHITE)
    w = d.textlength(rl, font=rf); d.text((cx + diam/2 - w/2, hcy + diam/2 + int(114*sc)), rl, font=rf, fill=cg.TXT_SOFT)

# QR panel anchored to the bottom-right margin, clear of the host column
_qs = int(280*sc); _pad = int(_qs*0.10); _pw = _qs + _pad*2
cg.qr_panel(im, W - x0 - _pw, int(830*sc), _qs,
            "https://genba.kaizenacademy.education/course/webinar/", caption="SCAN FOR TICKETS")

# mascot bottom-left of footer zone
cg.mascot(im, int(80*sc), ftop + int(6*sc), int(300*sc))

im.save("D:/junctions/genba-ikigai/promo/kme-webinar-event-cover-1920.png")
print("saved")
