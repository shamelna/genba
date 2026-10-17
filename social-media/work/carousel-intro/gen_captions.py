# Generate LinkedIn captions for carousels 02-21 and append to post-copy.md
import os
from build_series import HABITS, PILLARS, slug

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
MD = os.path.join(REPO, "social-media", "post-copy.md")

FOOT = ("\n\U0001f9ed https://genba.kaizenacademy.education/assessment/"
        "\n\U0001f4d6 https://mybook.to/MarkForkun-GenbaIkigai\n")
TAGS = "#GenbaIkigai #LeanLeadership #KaizenAcademy #16Habits #Leadership #ContinuousImprovement"


def pillar_caption(p):
    names = ", ".join(HABITS[h - 1]["name"] for h in p["habits"])
    pname = " ".join(p["name"])
    return (f"Pillar {p['n']} of the Genba Ikigai framework: {pname}.\n\n"
            f"{p['definition']}\n\n"
            f"{p['question']}\n\n"
            f"Its four habits: {names}.\n\n"
            f"From *Genba Ikigai — Leading to Serve* by Mark Forkun.")


def habit_caption(hb):
    pname = " ".join(PILLARS[hb["pillar"] - 1]["name"])
    return (f"Habit {hb['n']:02d} of sixteen: {hb['name']}.\n\n"
            f"{hb['subtitle']}\n\n"
            f"{hb['desc']}\n\n"
            f"{hb['takeaway']}\n\n"
            f"Pillar {hb['pillar']} — {pname}. From *Genba Ikigai — Leading to Serve* by Mark Forkun.")


blocks = []
for p in PILLARS:
    pname = " ".join(p["name"])
    folder = f"carousel-{p['part']:02d}-pillar-{p['n']}-{slug(pname)}"
    first = HABITS[p["habits"].start - 1]
    nxt = f"Next in the series: Habit {first['n']:02d} — {first['name']}."
    blocks.append(
        f"## Carousel {p['part']} — Pillar {p['n']}: {pname}\n\n"
        f"**File:** `out/{folder}/{folder}.pdf` (6 pages, upload as a LinkedIn document post).\n\n"
        f"**LinkedIn**\n\n{pillar_caption(p)}{FOOT}\n{nxt}\n\n{TAGS}")
    for hn in p["habits"]:
        hb = HABITS[hn - 1]
        part = hn + 1 + hb["pillar"]
        folder = f"carousel-{part:02d}-habit-{hn:02d}-{slug(hb['short'])}"
        if hn < 16:
            nxt_h = HABITS[hn]
            if nxt_h["pillar"] == hb["pillar"]:
                nxt = f"Next in the series: Habit {nxt_h['n']:02d} — {nxt_h['name']}."
            else:
                np_ = PILLARS[nxt_h["pillar"] - 1]
                nxt = f"Next in the series: Pillar {nxt_h['pillar']} — {' '.join(np_['name'])}."
        else:
            nxt = "That completes the sixteen habits."
        blocks.append(
            f"## Carousel {part} — Habit {hn:02d}: {hb['name']}\n\n"
            f"**File:** `out/{folder}/{folder}.pdf` (6 pages).\n\n"
            f"**LinkedIn**\n\n{habit_caption(hb)}{FOOT}\n{nxt}\n\n{TAGS}")

with open(MD, "a", encoding="utf-8") as f:
    f.write("\n\n" + "\n\n".join(blocks) + "\n")

print(f"appended {len(blocks)} captions to {MD}")
