import importlib.util, os, sys
from PIL import Image, ImageDraw

SKILLS = r"C:\Users\eng_a\.agents\skills"
spec = importlib.util.spec_from_file_location(
    "cg", os.path.join(SKILLS, "kme-collection-podcasts", "collection_graphics.py"))
cg = importlib.util.module_from_spec(spec); spec.loader.exec_module(cg)


def circ(base, img, cx, cy, diam):
    """Square-crop to circle with explicit mask + single edge ring."""
    t = cg.cover_crop(img, diam, diam).convert("RGBA")
    m = Image.new("L", (diam, diam), 0)
    ImageDraw.Draw(m).ellipse([0, 0, diam, diam], fill=255)
    base.paste(t, (int(cx - diam/2), int(cy - diam/2)), m)
    dd = ImageDraw.Draw(base)
    dd.ellipse([cx - diam/2 - 5, cy - diam/2 - 5, cx + diam/2 + 5, cy + diam/2 + 5],
               outline=cg.EDGE, width=6)

W, H = 1080, 1080
sc = H / 1350.0
im = cg.navy_bg(W, H)
d = ImageDraw.Draw(im)
ftop = cg.footer_bar(im, W, H)

x0 = int(72*sc)
y = int(80*sc)
x = cg.chip(d, x0, y, "LIVE WEBINAR", bg=cg.BLUE, fs=int(30*sc))
cg.chip(d, x + int(20*sc), y, "TICKETS $9.99 USD", bg=cg.RED, fs=int(30*sc))

y += int(120*sc)
f1, lines, s1 = cg.fit_lines(d, "LEADING PEOPLE THROUGH AI UNCERTAINTY",
                             W - int(144*sc), int(92*sc), int(50*sc), 3)
for l in lines:
    d.text((x0, y), l, font=f1, fill=cg.WHITE); y += int(s1*1.06)
d.text((x0, y), "and the role of the 16 Habits",
       font=cg.F(int(52*sc)), fill=cg.TXT_MID); y += int(66*sc)
d.rounded_rectangle([x0, y, x0+int(220*sc), y+int(10*sc)], radius=int(5*sc), fill=cg.RED)
y += int(48*sc)

d.text((x0, y), "Thu 7 Jan 2027  •  9:00 PM Warsaw  •  60 min",
       font=cg.F(int(38*sc), bold=False), fill=cg.TXT_SOFT); y += int(60*sc)
d.text((x0, y), "From Genba Ikigai and Kaizen Academy",
       font=cg.F(int(34*sc), bold=False), fill=cg.TXT_SOFT); y += int(96*sc)

# hosts rows (stacked)
port = Image.open("D:/junctions/genba-ikigai/public/course/webinar/author-mark-forkun-portrait.jpg")
diam = int(140*sc)
circ(im, port, x0 + diam//2, y + diam//2, diam)
d.text((x0 + diam + int(26*sc), y + int(6*sc)), "Mark Forkun",
       font=cg.F(int(40*sc)), fill=cg.WHITE)
d.text((x0 + diam + int(26*sc), y + int(60*sc)), "Co-host  •  LLW Institute",
       font=cg.F(int(30*sc), bold=False), fill=cg.TXT_SOFT)

y += diam + int(28*sc)
x2 = x0
aport = Image.open("D:/junctions/windsurf/kaizen academy/website/assets/images/originals/ahmed_portrait.jpg")
circ(im, aport, x2 + diam//2, y + diam//2, diam)
d.text((x2 + diam + int(26*sc), y + int(6*sc)), "Ahmed Radwan",
       font=cg.F(int(40*sc)), fill=cg.WHITE)
d.text((x2 + diam + int(26*sc), y + int(60*sc)), "Co-host  •  Kaizen Academy",
       font=cg.F(int(30*sc), bold=False), fill=cg.TXT_SOFT)

cg.mascot(im, W - int(300*sc), ftop + int(6*sc), int(320*sc))
out = "D:/junctions/genba-ikigai/promo/kme-webinar-event-1080.png"
im.save(out)
print("saved", out)
