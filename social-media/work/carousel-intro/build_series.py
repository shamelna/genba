# Genba Ikigai — LinkedIn carousel series builder
# 4 pillar carousels + 16 habit carousels. Intro (carousel-01) is built
# separately by build_carousel.py.
# Run: python build_series.py

import os
from carousel_lib import (
    ASSETS, REPO_ASSETS, M, W, H, DEEP, SLATE, LIGHT, AMBER, GOLD, WHITE, GRAY, MUTED,
    GREEN, BLUE, PURPLE,
    new_page, anchors, cover_page, quote_page, cta_page, save_carousel,
    tracked, draw_wrapped, draw_centered, rrect, paste_rounded, author_row,
    wrap, tre, treb, geo, geob, geoi, chevron_right,
)

P = {"1": BLUE, "2": GREEN, "3": PURPLE, "4": AMBER}
ICON = {k: os.path.join(ASSETS, f"pillar{k}.jpg") for k in P}

# Cover photography per pillar — rotate through the list across each
# pillar's habit covers. (path, vertical anchor for cover-fit)
PHOTO = {
    "1": [(os.path.join(ASSETS, "cairn.jpg"), (0.5, 0.5)),
          (os.path.join(REPO_ASSETS, "ikigai-compass-background.jpg"), (0.5, 0.72))],
    "2": [(os.path.join(ASSETS, "leader-floor.jpg"), (0.5, 0.55)),
          (os.path.join(REPO_ASSETS, "author-mark-forkun-coaching.jpg"), (0.5, 0.35))],
    "3": [(os.path.join(REPO_ASSETS, "author-mark-forkun-genba.jpg"), (0.5, 0.3)),
          (os.path.join(REPO_ASSETS, "book-open-desk.jpg"), (0.5, 0.55))],
    "4": [(os.path.join(REPO_ASSETS, "ikigai-compass-background.jpg"), (0.5, 0.72)),
          (os.path.join(REPO_ASSETS, "book-3d-mockup-editorial.jpg"), (0.5, 0.5))],
}

# ------------------------------------------------------------------ data

HABITS = [
    dict(n=1, pillar=1, name="Hansei — Self-Reflection", short="Hansei",
         subtitle="A personal journey of taking responsibility for yourself.",
         epigraph="Aim for the coach you could be, not the person you are.",
         desc="Rewind the film of your day, run Genchi Genbutsu on yourself, and ask what your motive was.",
         practices=["Practise at least once a day — replay the day and ask what your motive was: pride, anger, control?",
                    "Keep a written record — reflection you can see is reflection you can use",
                    "Hold hansei-kai even after success: what went well, what to improve, what changes"],
         takeaway="No Hansei, no Kaizen. When something goes wrong, the first cause to check is what you did, said — or failed to do."),
    dict(n=2, pillar=1, name="Humility — Inverted Pyramid", short="Humility",
         subtitle="Being modest without excessive pride.",
         epigraph="Improve the organisational culture by inverting the organisational pyramid.",
         desc="Being modest without excessive pride — and showing gratitude as a daily practice.",
         practices=["Say \u201cwe\u201d rather than \u201cI\u201d — and celebrate others\u2019 success",
                    "Give without expecting reward or thanks",
                    "Answer rejection with calm and listening, not retaliation"],
         takeaway="The higher you rise, the more you must support those below. That is the inverted pyramid."),
    dict(n=3, pillar=1, name="Integrity — Building Your Word", short="Integrity",
         subtitle="Build your authority through the quality of your actions.",
         epigraph="Build your authority by doing the right thing, even in the face of adversity.",
         desc="A position gives authority of title. Only your actions build authority by deed.",
         practices=["Speak the truth to yourself first, then to others",
                    "Keep every promise — even the small, unprompted ones",
                    "Treat every integrity moment as a Quality Touch Point"],
         takeaway="There are not two railway tracks — one for work and one for home. Your word is one."),
    dict(n=4, pillar=1, name="Respect — Mutual Trust", short="Respect",
         subtitle="The organisational culture will reflect what employees see in you.",
         epigraph="Working towards creating a continuously improving and sustainable organisation.",
         desc="Respect and trust, built horizontally and vertically — the culture mirrors what people see in you.",
         practices=["Treat the waiter and the special guest the same",
                    "Respect people\u2019s time — making someone wait is muda, and disrespect",
                    "Watch the words that add no value — the lonely mouth"],
         takeaway="Employees lend you their hands, heads and time. How you respond when they fail defines the culture."),
    dict(n=5, pillar=2, name="Visual Management", short="Visual Management",
         subtitle="Visual management supports employee engagement and performance.",
         epigraph="Delivering performance by developing others through clear, visually shared daily information.",
         desc="Results, problems, countermeasures and kaizen ideas — visible on a simple board, shared daily.",
         practices=["Facts are easier to discuss than opinions — at the board, not in a report",
                    "Never copy a board without understanding its purpose",
                    "The board never replaces going to the genba — Genchi Genbutsu first"],
         takeaway="If it is not on the board, it does not exist."),
    dict(n=6, pillar=2, name="Building and Leading the Tribe", short="Building the Tribe",
         subtitle="Making things, making people, making things happen.",
         epigraph="A team becomes a tribe through shared purpose — not by accident.",
         desc="Monozukuri, Hitozukuri, Kotozukuri — Toyota\u2019s philosophy of making things, making people, making things happen.",
         practices=["Ask weekly where the team sits: Forming, Storming, Norming, Performing",
                    "Open pre-shift meetings so they energise head, heart and hands",
                    "Remember the two wheels — business needs and people needs turn together"],
         takeaway="Miss the daily stand-up and the tribe slips back to Norming. The aim: 1 + 1 + 1 = 4."),
    dict(n=7, pillar=2, name="Mendoumi — Caring for Others", short="Mendoumi",
         subtitle="Increasing member self-worth by supporting them as they work and develop.",
         epigraph="Mendoumi — member care.",
         desc="Member care — the direct line leader supports each person from the moment they arrive until they leave.",
         practices=["Start at the morning brief — the first engagement of the day",
                    "Turn empathy into action, not sentiment",
                    "Raise self-worth — it opens the door to meaning and purpose"],
         takeaway="About 80% of people switch off empathy once they gain power over others. Mendoumi switches it back on."),
    dict(n=8, pillar=2, name="Celebrating", short="Celebrating",
         subtitle="Recognising and sharing success — a regular practice, not a once-a-year event.",
         epigraph="Learning to demonstrate gratitude in practice.",
         desc="Unconditional gratitude in practice — a pat on the back, a handshake, a shared cola.",
         practices=["Celebrate small and often — it is not buying loyalty",
                    "When something goes wrong: hansei first, coach to root cause, then a high five",
                    "Build an emotional bank account with small daily acts"],
         takeaway="Humans seek blame faster than gratitude. Celebration is the counterweight."),
    dict(n=9, pillar=3, name="Improving Flow", short="Improving Flow",
         subtitle="A continuous drive to eliminate ineffective use of all resources and behaviours.",
         epigraph="From process order to delivery, from employee onboarding to outplacement.",
         desc="A continuous drive to eliminate the ineffective use of all resources — including behaviours.",
         practices=["Watch for non-value-adding behaviours, not only process steps",
                    "Go see muda at the genba — \u201cthe scene of the crime\u201d",
                    "Frame improvement by SPQDC: Safety, People, Quality, Delivery, Cost — in that order"],
         takeaway="The waste of unused skills and ideas is the leader\u2019s responsibility."),
    dict(n=10, pillar=3, name="Being a Problem-Solving Coach", short="Problem-Solving Coach",
         subtitle="Every problem is an opportunity to develop yourself and others.",
         epigraph="Treat problems as opportunities to coach and develop others into becoming independent problem solvers.",
         desc="Every problem is an opportunity to develop yourself and others — coach the thinking, don\u2019t supply the answer.",
         practices=["Do not take the monkey off their shoulder — coach, don\u2019t solve",
                    "Ask afterwards: did I invest time, ask the right questions, leave a repeatable process?",
                    "Use the Daily Management Practice to structure the work"],
         takeaway="Mark Forkun coached thousands of problem-solving sessions without owning the technical answer."),
    dict(n=11, pillar=3, name="Knowing the Numbers", short="Knowing the Numbers",
         subtitle="If you can quantify it, you can manage it.",
         epigraph="Transparency through numbers.",
         desc="If you can quantify it, you can manage it — connect hand, brain, pen, board and eye at the genba.",
         practices=["People who write the numbers by hand own them",
                    "Connect the numbers to the genba, not only to screens",
                    "Let technology enrich the journey, not replace the connection"],
         takeaway="Visitors see the factory. What matters lives in people\u2019s hearts and minds — the numbers make it visible."),
    dict(n=12, pillar=3, name="Focusing on Facts and Foxes", short="Facts and Foxes",
         subtitle="Develop an ethos of making decisions based on facts.",
         epigraph="Leaders cannot have opinions.",
         desc="Decide on facts, not opinions — chase the Fox, not the rabbits.",
         practices=["Decide by policy first; if none exists, by expediency",
                    "The Fox is the critical issue — rabbits are only symptoms",
                    "Chase one fox at a time — the other rabbits can wait"],
         takeaway="Ask questions from the data and the genba, and take every target to root cause."),
    dict(n=13, pillar=4, name="Climbing the Mountain — PDCA", short="Climbing the Mountain",
         subtitle="Constantly review the current state and move toward the future possible state.",
         epigraph="The Four Stages of Business Development.",
         desc="Constantly review the current state and move incrementally toward the future possible state.",
         practices=["Check your baseline before you climb — know where you stand",
                    "Turn Deming\u2019s wheel — Plan, Do, Check, Act — then standardise the gain",
                    "At the summit, ask what was learned and which peak came into view"],
         takeaway="Ohno\u2019s warning: progress cannot be generated when we are satisfied with existing situations."),
    dict(n=14, pillar=4, name="Engaging Others", short="Engaging Others",
         subtitle="Creating opportunities for meaning and purpose at work.",
         epigraph="Member engagement through responsibility, development, and member care.",
         desc="You cannot give engagement or motivation — you create the environment for it.",
         practices=["Agree and delegate responsibility — don\u2019t give the task, agree it",
                    "Develop members through problem-solving and standard work",
                    "Commit in your diary to be at the genba at agreed times"],
         takeaway="Engagement is built on three things: responsibility, development, and member care — Mendoumi."),
    dict(n=15, pillar=4, name="Andon — Supporting Others", short="Andon",
         subtitle="A major culture change towards quality performance.",
         epigraph="Andon — a significant culture change tool in ensuring quality and delivery.",
         desc="An Andon call does not mean \u201cstop the line\u201d — it means \u201cI have an issue; can you come and support me?\u201d",
         practices=["Anyone can call it — not only operators",
                    "The process may continue unless the issue is critical",
                    "Treat every call as a chance to develop the caller — don\u2019t take the burden"],
         takeaway="People call only when they fear no criticism. Psychological safety is the real mechanism."),
    dict(n=16, pillar=4, name="Yokoten — Sharing Best Practice", short="Yokoten",
         subtitle="Go, see, understand, ask why, learn, share wisdom.",
         epigraph="Go, See, Understand, ask why, Learn, Share wisdom.",
         desc="Go, see, understand, ask why, learn — then share wisdom horizontally, peer to peer.",
         practices=["Hoarding knowledge undermines Lean — share it sideways",
                    "Quarterly 45-minute focus groups: five minutes each, then Q&A",
                    "See how another area did kaizen — then improve it locally"],
         takeaway="The ultimate measure is the capability you leave behind."),
]

PILLARS = [
    dict(n=1, name=["Leading", "Self"], role="The foundation of the house",
         part=2, color=BLUE, rng="01–04", habits=range(1, 5),
         definition="Personal reflection and humility that build integrity and trust. To lead others, you start by leading yourself — through honest analysis of your own behaviour.",
         question="How can you lead a team if you struggle to lead yourself?",
         ideas=["Honest self-analysis — your behaviour as seen by yourself and by others",
                "Habits of the individual come before habits of the team",
                "The basic unit of an organisation is the individual"],
         quote="The basic unit of an organization is the individual."),
    dict(n=2, name=["Leading", "the Tribe"], role="The left pillar of the house",
         part=7, color=GREEN, rng="05–08", habits=range(5, 9),
         definition="Inspiring and developing others. A tribe is Mark Forkun\u2019s word for a team with a shared purpose.",
         question="Does your team share a purpose — or just a rota?",
         ideas=["A tribe needs shared purpose, not only shared tasks",
                "Daily rituals carry the culture — stand-ups, boards, celebrations",
                "Development happens at the genba, every single day"],
         quote="Work is for man, not man for work."),
    dict(n=3, name=["Leading Through", "Problem-Solving"], role="The right pillar of the house",
         part=12, color=PURPLE, rng="09–12", habits=range(9, 13),
         definition="Structured thinking to improve continuously. Leaders create the conditions for others to solve problems — instead of solving everything themselves.",
         question="Are you solving problems — or building problem solvers?",
         ideas=["Coach the thinking — don\u2019t supply the answers",
                "Facts over opinions: go and see, ask why, decide on data",
                "Two wheels, one axle — business needs and people needs turn together"],
         quote="Treat problems as opportunities to coach and develop others into becoming independent problem solvers."),
    dict(n=4, name=["Leading", "Organisational", "Culture Change"], role="The centre of the house — the pinwheel",
         part=17, color=AMBER, rng="13–16", habits=range(13, 17),
         definition="Culture changes one habit at a time, led by example from the top.",
         question="What does your culture look like when you are not in the room?",
         ideas=["Standardise each gain, then climb to the next peak",
                "Engagement is created, not given — environment first",
                "The measure of a leader is the capability they leave behind"],
         quote="Leading to Serve realizes the Ikigai concept through the sixteen habits — transitioning from a toxic environment to a trust-based culture of work."),
]


def slug(s):
    return s.lower().replace("—", "").replace("&", "and").replace("  ", " ").replace(" ", "-").strip("-")


# ------------------------------------------------------------------ pillar template

def build_pillar(p):
    total = 6
    col = p["color"]
    pages = []

    # 1 cover
    ph, pa = PHOTO[str(p["n"])][0]
    pages.append(cover_page(
        f"Part {p['part']} — Pillar {p['n']}",
        p["name"],
        [f"Habits {p['rng']} of sixteen.", p["role"] + "."],
        accent=col, icon_path=ICON[str(p["n"])], total=total,
        photo_path=ph, photo_anchor=pa))

    # 2 the idea
    img = new_page()
    d = anchors(img, f"Pillar {p['n']} — the idea", 2, total, swipe=True)
    d.text((M, 108), "What it is.", font=geob(60), fill=WHITE)
    probe = wrap(d, p["definition"], geo(36), W - 2 * M - 110)
    card_h = 90 + len(probe) * 54 + 60
    rrect(d, [M, 260, W - M, 260 + card_h], 24, fill=SLATE, outline=LIGHT, width=2)
    d.rectangle([M, 260, M + 10, 260 + card_h], fill=col)
    yy = draw_wrapped(d, (M + 56, 310), p["definition"], geo(36), WHITE, W - 2 * M - 110, 54)
    tracked(d, (M + 56, yy + 12), p["role"].upper(), treb(20), col, tracking=4)
    # question card
    qy = 260 + card_h + 60
    qprobe = wrap(d, p["question"], geoi(38), W - 2 * M - 96)
    qh = 100 + len(qprobe) * 54 + 40
    rrect(d, [M, qy, W - M, qy + qh], 24, fill=DEEP, outline=col, width=2)
    tracked(d, (M + 48, qy + 50), "THE QUESTION IT ASKS", treb(20), col, tracking=4)
    draw_wrapped(d, (M + 48, qy + 100), p["question"], geoi(38), WHITE, W - 2 * M - 96, 54)
    draw_centered(d, qy + qh + 80, f"Pillar {p['n']} of four — habits {p['rng']} of sixteen.",
                  tre(24), MUTED)
    pages.append(img)

    # 3 the four habits
    img = new_page()
    d = anchors(img, f"Pillar {p['n']} — the habits", 3, total, swipe=True)
    d.text((M, 108), "Its four habits.", font=geob(60), fill=WHITE)
    y = 260
    for hn in p["habits"]:
        hb = HABITS[hn - 1]
        rrect(d, [M, y, W - M, y + 185], 24, fill=SLATE, outline=LIGHT, width=2)
        d.text((M + 40, y + 44), f"{hn:02d}", font=geob(48), fill=col)
        d.text((M + 150, y + 40), hb["name"], font=geob(34), fill=WHITE)
        draw_wrapped(d, (M + 150, y + 92), hb["subtitle"], tre(25), GRAY,
                     W - M - M - 150 - 40, 36)
        y += 215
    pages.append(img)

    # 4 why it matters
    img = new_page()
    d = anchors(img, f"Pillar {p['n']} — why it matters", 4, total, swipe=True)
    d.text((M, 108), "Why it matters.", font=geob(60), fill=WHITE)
    y = 260
    for i, idea in enumerate(p["ideas"]):
        rrect(d, [M, y, W - M, y + 210], 24, fill=SLATE, outline=LIGHT, width=2)
        d.text((M + 40, y + 50), f"0{i + 1}", font=geob(48), fill=col)
        draw_wrapped(d, (M + 150, y + 48), idea, tre(29), WHITE,
                     W - M - M - 150 - 48, 42)
        y += 240
    pages.append(img)

    # 5 quote
    pages.append(quote_page(f"Pillar {p['n']} — from the book", p["quote"],
                            "— Mark Forkun", 5, total, accent=col))

    # 6 cta
    first = HABITS[p["habits"].start - 1]
    pages.append(cta_page("Keep going", 6, total,
                          f"Next in the series: Habit {first['n']:02d} — {first['short']}.",
                          "Then each habit of this pillar, one at a time."))

    folder = f"carousel-{p['part']:02d}-pillar-{p['n']}-{slug(' '.join(p['name']))}"
    save_carousel(pages, folder, folder)
    return folder


# ------------------------------------------------------------------ habit template

def build_habit(hb, part):
    total = 6
    n = hb["n"]
    col = P[str(hb["pillar"])]
    pname = " ".join(PILLARS[hb["pillar"] - 1]["name"])
    pages = []

    # 1 cover — name split at the em-dash for accent
    if " — " in hb["name"]:
        main, sub = hb["name"].split(" — ", 1)
        title_lines = [main, sub]
    else:
        title_lines = [hb["name"]]
    pset = PHOTO[str(hb["pillar"])]
    ph, pa = pset[n % len(pset)]
    pages.append(cover_page(
        f"Part {part} — Habit {n:02d}",
        title_lines,
        [f"Pillar {hb['pillar']} — {pname}.", hb["subtitle"]],
        accent=col, big_num=f"{n:02d}", icon_path=ICON[str(hb["pillar"])],
        photo_path=ph, photo_anchor=pa, total=total))

    # 2 what it is
    img = new_page()
    d = anchors(img, f"Habit {n:02d} — what it is", 2, total, swipe=True)
    d.text((M, 108), "What it is.", font=geob(60), fill=WHITE)
    probe = wrap(d, hb["desc"], geo(36), W - 2 * M - 110)
    card_h = 110 + len(probe) * 54 + 50
    rrect(d, [M, 260, W - M, 260 + card_h], 24, fill=SLATE, outline=LIGHT, width=2)
    d.rectangle([M, 260, M + 10, 260 + card_h], fill=col)
    yy = draw_wrapped(d, (M + 56, 320), hb["desc"], geo(36), WHITE, W - 2 * M - 110, 54)
    tracked(d, (M + 56, yy + 14), f"PILLAR {hb['pillar']} — {pname.upper()}",
            treb(19), col, tracking=3)
    # chapter line
    cy = 260 + card_h + 60
    cprobe = wrap(d, hb["subtitle"], geoi(32), W - 2 * M - 96)
    ch = 100 + len(cprobe) * 46 + 40
    rrect(d, [M, cy, W - M, cy + ch], 24, fill=DEEP, outline=col, width=2)
    tracked(d, (M + 48, cy + 50), "FROM THE BOOK", treb(19), col, tracking=4)
    draw_wrapped(d, (M + 48, cy + 94), hb["subtitle"], geoi(32), WHITE, W - 2 * M - 96, 46)
    draw_centered(d, cy + ch + 70, f"Habit {n:02d} of sixteen — part {part:02d} of the series.",
                  tre(24), MUTED)
    pages.append(img)

    # 3 in practice
    img = new_page()
    d = anchors(img, f"Habit {n:02d} — in practice", 3, total, swipe=True)
    d.text((M, 108), "In practice.", font=geob(60), fill=WHITE)
    y = 260
    for i, pr in enumerate(hb["practices"]):
        rrect(d, [M, y, W - M, y + 230], 24, fill=SLATE, outline=LIGHT, width=2)
        d.text((M + 40, y + 54), f"0{i + 1}", font=geob(48), fill=col)
        draw_wrapped(d, (M + 150, y + 50), pr, tre(29), WHITE,
                     W - M - M - 150 - 48, 42)
        y += 260
    pages.append(img)

    # 4 quote
    pages.append(quote_page(f"Habit {n:02d} — the epigraph", hb["epigraph"],
                            "— Mark Forkun", 4, total, accent=col))

    # 5 the takeaway
    img = new_page()
    d = anchors(img, f"Habit {n:02d} — remember this", 5, total, swipe=True)
    d.text((M, 108), "Remember this.", font=geob(60), fill=WHITE)
    d.rectangle([M, 300, M + 10, 780], fill=col)
    yy = draw_wrapped(d, (M + 60, 330), hb["takeaway"], geo(42), WHITE,
                      W - M - M - 100, 62)
    pages.append(img)

    # 6 cta
    if n < 16:
        nxt = HABITS[n]  # index n is habit n+1
        if nxt["pillar"] == hb["pillar"]:
            next_line = f"Next in the series: Habit {nxt['n']:02d} — {nxt['short']}."
            sub = "Each habit, one at a time."
        else:
            np_ = PILLARS[nxt["pillar"] - 1]
            next_line = f"Next in the series: Pillar {nxt['pillar']} — {' '.join(np_['name'])}."
            sub = "The pillar, then each of its habits."
    else:
        next_line = "That completes the sixteen habits."
        sub = "Now take them to the genba — one at a time."
    pages.append(cta_page("Keep going", 6, total, next_line, sub))

    folder = f"carousel-{part:02d}-habit-{n:02d}-{slug(hb['short'])}"
    save_carousel(pages, folder, folder)
    return folder


# ------------------------------------------------------------------ run

if __name__ == "__main__":
    for p in PILLARS:
        build_pillar(p)
    for hb in HABITS:
        part = hb["n"] + 2 + sum(1 for p in PILLARS if p["n"] <= hb["pillar"])
        # part numbers: intro=1; pillars sit at 2,7,12,17
        part = hb["n"] + 1 + hb["pillar"]  # h1->3 ... h16->21
        build_habit(hb, part)
