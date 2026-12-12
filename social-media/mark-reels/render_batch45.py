"""Batch driver: render the Mark reels to the r08-v2 (70/30) recipe.

Pipeline per reel:
  cut -> auto_reframe (9:16 face track) -> word transcribe ->
  tighten (gaps >=0.4s -> 0.2s) -> crop top band to 1080x1350 ->
  punch-in (keyword windows) -> make_aids chips + make_captions ASS/SRT ->
  make_cards -> build_reel45 (canvas + chips + karaoke + bed 0.07 +
  loudnorm) -> sidecars (thumb+gif) -> engagement check.

Idempotent: skips steps whose outputs already exist.
"""
import json
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.join(ROOT, "work")
REELS_DIR = os.path.join(ROOT, "reels")
MARK = r"C:\Users\eng_a\Downloads\mark"
SKILL = r"C:\Users\eng_a\.agents\skills\video-studio"
VIDEO_PY = r"C:\Users\eng_a\Documents\Windsurf\tools\video-venv\Scripts\python.exe"
PY = sys.executable

GAP_MIN, GAP_KEEP = 0.4, 0.2
PUNCH_ZOOM = 1.22

FIXES = [
    "Gumba=Genba", "Ikibai=Ikigai", "Leading Surf=Leading to Serve",
    "Leading Soph=Leading to Serve", "Mindomi=Mendoumi", "Mendomi=Mendoumi",
    "mudha=muda", "mudda=muda", "Tohyotha=Toyota", "Fokken=Forkun",
    "Falcon=Forkun", "Sente=Sensei", "sente=Sensei",
    "Mana Zoruki=monozukuri", "Hota Zoruki=hitozukuri",
    "Kota Zoruki=kotozukuri", "behavior=behaviour",
    "gemba=Genba", "Gemba=Genba", "ikigai=Ikigai", "kaizen=Kaizen",
    "self -reliance=self-reliance", "self -assessment=self-assessment",
    "Mark -san=Mark-san",
]

REELS = [
    dict(id="r01", slug="why-lean-transformations-fail",
         src="Module 1 intro.mp4", s=75.0, e=118.8, trim=41.0,
         inset=True,
         title="Why Lean Transformations Fail",
         sub="The tools aren't the problem — behaviours are",
         kw=["fail", "behav", "tools", "transform"],
         graphs=[("THE TOOLS AREN'T THE PROBLEM",
                  "transformations fail on behaviours", "cross", "tool"),
                ("BEHAVIOUR DRIVES RESULTS",
                 "it's how leaders act daily", "check", "behav")],),
    dict(id="r02", slug="two-words-that-change-work",
         src="MF Mod 1 Intro CEO Kaizen.MP4", s=19.9, e=50.5, trim=24.9,
         title="Two Words That Change Work",
         sub="Gemba — where value is made",
         kw=["gemba", "place", "money", "kaizen"],
         graphs=[("GENBA", "where value is made - or lost",
                  "circle", "gemba"),
                ("KAIZEN", "change for the better", "arrow", "kaizen")],),
    dict(id="r03", slug="kaizen-yourself-first",
         src="Introduction by Mark Forkun.mp4", s=58.9, e=99.1, trim=36.0,
         title="Kaizen Yourself First",
         sub="The muda in my behaviour",
         kw=["kaizen", "muda", "behav", "myself"],
         graphs=[("KAIZEN YOURSELF FIRST",
                  "find the muda in your own behaviour", "arrow", "kaizen"),
                ("LEADING = SERVING",
                 "leading is by serving others", "check", "serv")],
         fixes=["Serving to leading=leading"]),
    dict(id="r04", slug="the-end-of-day-question",
         src="Module 1 intro.mp4", s=233.4, e=293.7,
         trim=54.3, end_d=3.0,
         inset=True,
         title="The End-of-Day Question",
         sub="Don't ask who — ask what could I learn",
         kw=["learn", "tough", "ask", "question"],
         graphs=[("WHO CAUSED THIS?",
                  "the blame question", "cross", "who"),
                ("WHAT COULD I LEARN?",
                 "the end-of-day question", "check", "learn")],
         fixes=["who calls this=who caused this",
                "an equitable=inequitable",
                "they the the management=they, the management,",
                "gem besides=Genba sensei",
                "Genbis insights=Genba sensei"]),
    dict(id="r05", slug="what-people-really-offer",
         src="Module 1 intro.mp4", s=430.3, e=475.1, trim=39.6,
         inset=True,
         title="What People Really Offer You",
         sub="Time, hands and head",
         kw=["time", "hands", "head", "offer"],
         graphs=[("TIME - HANDS - HEAD",
                  "what people really offer you", "circle", "time"),
                ("FREE UP THEIR HEADS",
                 "keep them safe, earn their thinking", "arrow", "head")],
         fixes=["they received=they receive",
                "the question is,=the question:"]),
    dict(id="r06", slug="the-commitment-you-postpone",
         src="Module 1 intro.mp4", s=531.1, e=571.8,
         inset=True,
         title="The Commitment You Keep Postponing",
         sub="Saying one thing, doing another",
         kw=["commit", "postpone", "promise", "say"],
         graphs=[("SAY vs DO",
                  "the commitment gap people watch", "cross", "commit"),
                ("WHAT ARE YOU POSTPONING?",
                 "they are watching and waiting", "arrow", "postpon")],
         fixes=["i'm any professions=in many professions"]),
    dict(id="r07", slug="dont-forget-to-celebrate",
         src="Video_Project_7.mp4", s=17.5, e=73.3, trim=29.55,
         title="Don't Forget to Celebrate",
         sub="At Toyota we celebrate each other",
         kw=["celebrat", "toyota", "each other"],
         graphs=[("HABIT 4 - CELEBRATE",
                  "at Toyota we celebrate each other", "check", "celebrat"),
                ("GRATITUDE IN PRACTICE",
                 "wins, losses, every day", "circle", "gratitud")],
         fixes=["celebration work of=celebration of work, of",
                "to say, that I'd like to have it.="
                "to take away from this particular habit.",
                "supervisor have any=supervisor or boss if you have any",
                "calibration and=celebration and",
                "Mendomi or Intertwine,=Mendoumi are all intertwined.",
                "Mendomi are all intertwined=Mendoumi are all intertwined"]),
    dict(id="r09", slug="the-warehouse-in-your-heart",
         src="M3_Intro_Draft.mp4", s=105.7, e=142.5,
         title="The Warehouse in Your Heart",
         sub="The inventory we carry inside",
         kw=["inventory", "heart", "warehouse", "reduce"], max_p=4,
         min_apart=5.0, drift=True,
         graphs=[("REDUCE THE INVENTORY",
                  "in the warehouse of your heart", "down", "inventor"),
                ("FEED THE GOOD WOLF",
                 "starve malevolence and mediocrity", "arrow", "wolf")],
         fixes=["the bad This=the bad wolf. This"]),
    dict(id="r10", slug="hearts-and-minds",
         src="M3_Intro_Draft.mp4", s=624.7, e=658.2,
         title="TPS Lives in Hearts and Minds",
         sub="Observe much, understand little",
         kw=["hearts", "minds", "observe", "understand", "competitor"],
         max_p=4, min_apart=5.0, drift=True,
         graphs=[("HEARTS + MINDS",
                  "where TPS actually lives", "circle", "heart"),
                ("OBSERVE vs UNDERSTAND",
                 "competitors watch but miss it", "cross", "understand")],
         fixes=["TPS effectively=TPS is"]),
    dict(id="r11", slug="chase-one-fox",
         src="M3_Intro_Draft.mp4", s=845.3, e=904.3,
         title="Chase One Fox at a Time",
         sub="The vital few, not the trivial many",
         kw=["fox", "minority", "majority", "causes", "vital"], max_p=5,
         min_apart=5.0, tail=54.35, end_d=3.0,
         graphs=[("THE VITAL FEW",
                  "minority of causes, majority of results", "down",
                  "majorit"),
                ("CHASE ONE FOX",
                  "not two rabbits at once", "arrow", "fox")],
         fixes=["on fact you=One fact you",
                "of you are suffering=Many of you are suffering",
                "The taking on=That's taking on"]),
    dict(id="r12", slug="a-course-that-tells-a-story",
         src="Introduction by Mark Forkun.mp4", s=172.1, e=210.6,
         title="A Course That Tells a Story",
         sub="Meet Sarah and Kenji",
         kw=["sarah", "kenji", "journey", "story", "coach"], max_p=3,
         min_apart=6.0, drift=True,
         punch_at=[(28.2, 30.0, 1.5), (33.0, 34.6, 1.5)],
         graphs=[("MEET SARAH + KENJI",
                  "a course that tells a story", "circle", "sarah"),
                 ("LEAD TO SERVE",
                  "develop skills, deliver results", "check", "serve")],
         fixes=["he'll be=she'll be"]),
]


def run(cmd, log, **kw):
    log.write("$ " + " ".join(str(c) for c in cmd) + "\n")
    log.flush()
    p = subprocess.run([str(c) for c in cmd], capture_output=True,
                       text=True, **kw)
    log.write(p.stdout[-4000:] + "\n" + p.stderr[-4000:] + "\n")
    log.flush()
    if p.returncode:
        raise RuntimeError(f"failed ({p.returncode}): {cmd[0]}")
    return p


def dur(path):
    p = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", path], capture_output=True, text=True, check=True)
    return float(p.stdout.strip())


def workfile(rid, name):
    return os.path.join(WORK, f"{rid}_{name}")


def tighten(src, dst, gaps, log):
    """Cut inter-word gaps >= GAP_MIN down to GAP_KEEP via keep-segments."""
    total = dur(src)
    segs, cur = [], 0.0
    for s, e in gaps:
        s, e = max(s, 0.0), min(e, total)
        if s > cur:
            segs.append((cur, s + GAP_KEEP))
            cur = e
    if cur < total:
        segs.append((cur, total))
    parts, labels = [], []
    for i, (s, e) in enumerate(segs):
        parts.append(f"[0:v]trim={s:.3f}:{e:.3f},setpts=PTS-STARTPTS[v{i}]")
        parts.append(f"[0:a]atrim={s:.3f}:{e:.3f},asetpts=PTS-STARTPTS[a{i}]")
        labels.append(f"[v{i}][a{i}]")
    fc = ";".join(parts) + ";" + "".join(labels) + \
        f"concat=n={len(segs)}:v=1:a=1[v][a]"
    run(["ffmpeg", "-y", "-v", "error", "-i", src, "-filter_complex", fc,
         "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "18",
         "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
         "-movflags", "+faststart", dst], log)
    return sum(max(0.0, e - s - GAP_KEEP) for s, e in gaps)


def remap_words(words, gaps):
    """Shift word timestamps into tightened timeline; drop removed words."""
    def shift(t):
        for s, e in gaps:
            if t > s:
                t -= min(t, e) - min(t, s + GAP_KEEP)
        return t
    out = []
    for w in words:
        if any(s + GAP_KEEP < w["s"] < e for s, e in gaps):
            continue
        out.append({"w": w["w"], "s": round(shift(w["s"]), 3),
                    "e": round(shift(w["e"]), 3)})
    return out


def pick_punches(words, dur_s, kw, max_p=2, min_apart=8.0):
    cands = []
    for w in words:
        if any(k in w["w"].lower() for k in kw):
            s = max(2.5, w["s"] - 0.4)
            e = min(dur_s - 1.5, w["e"] + 2.2)
            if e - s >= 1.2:
                score = sum(1 for x in words if s <= x["s"] <= e
                            and any(k in x["w"].lower() for k in kw))
                cands.append((score, s, e))
    cands.sort(key=lambda c: (-c[0], c[1]))
    picks = []
    for sc, s, e in cands:
        if all(abs(s - p[0]) >= min_apart for p in picks):
            picks.append((s, e))
        if len(picks) == max_p:
            break
    if not picks:
        for frac in (0.3, 0.65):
            t = dur_s * frac
            hit = next((w for w in words if w["s"] <= t <= w["e"]), None)
            s0 = hit["s"] if hit else t
            picks.append((max(2.5, s0 - 0.3), min(dur_s - 1.5, s0 + 2.5)))
    return picks


def pick_chips(words, dur_s, specs, max_chips=4):
    """Explicit (LABEL, stem) specs -> first word occurrence each, in
    speech order, >=4s apart. Stem '=x' means exact-word match."""
    chips, pos, wi = [], 0.0, 0
    for label, stem in specs:
        exact = stem.startswith("=")
        st = stem[1:] if exact else stem
        for i in range(wi, len(words)):
            w = words[i]
            if w["s"] < pos or not (2.0 <= w["s"] <= dur_s - 2.0):
                continue
            txt = w["w"].lower().strip(" ,.?!'\"")
            hit = txt == st if exact else st in w["w"].lower()
            if hit:
                chips.append((label, round(w["s"], 2)))
                pos = w["s"] + 4.0
                wi = i + 1
                break
    return chips[:max_chips]


def pick_graphs(words, dur_s, specs):
    """(HEADLINE, sub, glyph, stem) specs -> sequential graph windows.
    Each graph shows from its stem's first word to the next graph's
    start; the last holds to the body end. First graph always opens the
    body so the top zone is never empty."""
    starts = []
    wi = 0
    for idx, spec in enumerate(specs):
        stem = spec[3]
        t = None
        for i in range(wi, len(words)):
            if stem in words[i]["w"].lower():
                t = words[i]["s"]
                wi = i + 1
                break
        if t is None:                      # stem not spoken: even slot
            t = 2.0 + idx * (dur_s - 4.0) / max(1, len(specs))
        starts.append(t)
    starts[0] = min(starts[0], 1.0) if len(starts) > 1 else starts[0]
    return [(s, e) for s, e in
            zip(starts, starts[1:] + [dur_s - 0.4])]


def process(r, log):
    rid, slug = r["id"], r["slug"]
    src = os.path.join(MARK, r["src"])
    cut = workfile(rid, "cut.mp4")
    refr = workfile(rid, "reframed.mp4")
    words_j = workfile(rid, "words.json")
    tight = workfile(rid, "tight.mp4")
    tight_words_j = workfile(rid, "tight_words.json")
    r45 = workfile(rid, "r45.mp4")
    p45 = workfile(rid, "p45.mp4")
    ass = workfile(rid, "cap.ass")
    aids_dir = os.path.join(ROOT, "aids", rid)
    final = os.path.join(REELS_DIR, f"{rid}-{slug}.mp4")
    srt_dst = final[:-4] + ".srt"

    if not os.path.exists(cut):
        log.write(f"[{rid}] cut {r['s']}-{r['e']}\n")
        run(["ffmpeg", "-y", "-v", "error", "-ss", r["s"], "-to", r["e"],
             "-i", src, "-c:v", "libx264", "-crf", "18",
             "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", cut], log)

    if not os.path.exists(refr):
        log.write(f"[{rid}] reframe\n")
        run([VIDEO_PY, os.path.join(SKILL, "scripts", "auto_reframe.py"),
             cut, "--aspect", "9:16", "--out", refr], log)

    if not os.path.exists(words_j):
        log.write(f"[{rid}] transcribe\n")
        p = subprocess.run(
            [PY, os.path.join(ROOT, "word_transcribe.py"), refr,
             "--out", words_j], capture_output=True, text=True)
        log.write(p.stderr[-3000:] + "\n")
        if p.returncode:
            raise RuntimeError("word_transcribe failed")

    words = json.load(open(words_j, encoding="utf-8"))
    gaps = [(words[i]["e"], words[i + 1]["s"]) for i in range(len(words) - 1)
            if words[i + 1]["s"] - words[i]["e"] >= GAP_MIN]

    if not os.path.exists(tight):
        log.write(f"[{rid}] tighten ({len(gaps)} gaps)\n")
        removed = tighten(refr, tight, gaps, log)
        log.write(f"[{rid}] removed {removed:.2f}s of pauses\n")

    if not os.path.exists(tight_words_j):
        twords = remap_words(words, gaps) if gaps else words
        with open(tight_words_j, "w", encoding="utf-8") as f:
            json.dump(twords, f, ensure_ascii=False, indent=1)

    # optional trim-back to a clean sentence end (tight-timeline seconds)
    tight_use, tw_file = tight, tight_words_j
    if r.get("trim"):
        tight_use = workfile(rid, "tight_t.mp4")
        tw_file = workfile(rid, "tight_t_words.json")
        if not os.path.exists(tight_use):
            run(["ffmpeg", "-y", "-v", "error", "-i", tight,
                 "-t", str(r["trim"]), "-c:v", "libx264", "-crf", "18",
                 "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
                 tight_use], log)
        if not os.path.exists(tw_file):
            t = r["trim"]
            trimmed = [dict(w) for w in
                       json.load(open(tight_words_j, encoding="utf-8"))
                       if w["s"] < t - 0.05]
            for w in trimmed:
                w["e"] = min(w["e"], t)
            with open(tw_file, "w", encoding="utf-8") as f:
                json.dump(trimmed, f, ensure_ascii=False, indent=1)

    twords = json.load(open(tw_file, encoding="utf-8"))
    tight_dur = dur(tight_use)
    all_fixes = FIXES + r.get("fixes", [])

    if r.get("inset"):
        # face-tracked 1:1 square from the landscape source, same gaps+trim
        refr_sq = workfile(rid, "reframed_sq.mp4")
        if not os.path.exists(refr_sq):
            log.write(f"[{rid}] reframe 1:1\n")
            run([VIDEO_PY, os.path.join(SKILL, "scripts", "auto_reframe.py"),
                 cut, "--aspect", "1:1", "--out", refr_sq], log)
        tsq = workfile(rid, "tsq.mp4")
        if not os.path.exists(tsq):
            log.write(f"[{rid}] tighten square ({len(gaps)} gaps)\n")
            tighten(refr_sq, tsq, gaps, log)
        r45_src = tsq
        if r.get("trim"):
            r45_src = workfile(rid, "tsq_t.mp4")
            if not os.path.exists(r45_src):
                run(["ffmpeg", "-y", "-v", "error", "-i", tsq,
                     "-t", str(r["trim"]), "-c:v", "libx264", "-crf", "18",
                     "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
                     r45_src], log)
        if not os.path.exists(r45):
            run(["ffmpeg", "-y", "-v", "error", "-i", r45_src,
                 "-c:v", "libx264", "-crf", "18",
                 "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
                 r45], log)
    elif not os.path.exists(r45):
        log.write(f"[{rid}] crop to 1080x1350\n")
        run(["ffmpeg", "-y", "-v", "error", "-i", tight_use,
             "-vf", "crop=1080:1350:0:0", "-c:v", "libx264", "-crf", "18",
             "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", r45], log)

    if not os.path.exists(p45):
        max_p = r.get("max_p", 3 if tight_dur > 45 else 2)
        punches = pick_punches(twords, tight_dur, r["kw"], max_p,
                               r.get("min_apart", 8.0))
        manual = [tuple(p) for p in r.get("punch_at", [])]
        punches += [p[:2] for p in manual if len(p) == 2]
        punches.sort()
        log.write(f"[{rid}] punches {punches} manual {manual}\n")
        cmd = [PY, os.path.join(ROOT, "punch_in.py"), r45,
               "--zoom", PUNCH_ZOOM, "--out", p45]
        for s, e in punches:
            cmd += ["--punch", f"{s:.2f}-{e:.2f}"]
        run(cmd, log)
        strong = [p for p in manual if len(p) == 3]
        if strong:
            tmp = p45.replace(".mp4", "_tmp.mp4")
            cmd = [PY, os.path.join(ROOT, "punch_in.py"), p45,
                   "--zoom", str(strong[0][2]), "--out", tmp]
            for s, e, _ in strong:
                cmd += ["--punch", f"{s:.2f}-{e:.2f}"]
            run(cmd, log)
            os.replace(tmp, p45)

    gspecs = r.get("graphs", [])
    gtimes = pick_graphs(twords, tight_dur, gspecs)
    log.write(f"[{rid}] graphs {gtimes}\n")
    if not os.path.exists(ass):
        os.makedirs(aids_dir, exist_ok=True)
        if gspecs:
            cmd = [PY, os.path.join(ROOT, "make_graphs.py")]
            for head, sub, gl, _ in gspecs:
                cmd += ["--graph", f"{head}|{sub}|{gl}"]
            cmd += ["--outdir", aids_dir]
            run(cmd, log)
        cmd = [PY, os.path.join(ROOT, "make_captions.py"), tw_file,
               "--shift", "0", "--out", ass]
        for fx in all_fixes:
            cmd += ["--fix", fx]
        run(cmd, log)

    if not os.path.exists(srt_dst):           # srt is final-timeline (+2s title)
        cmd = [PY, os.path.join(ROOT, "make_captions.py"), tw_file,
               "--shift", "2.0", "--out", workfile(rid, "cap_srt.ass"),
               "--srt", srt_dst]
        for fx in all_fixes:
            cmd += ["--fix", fx]
        run(cmd, log)

    if not os.path.exists(final):
        run([PY, os.path.join(ROOT, "make_cards.py"), r["title"], r["sub"]],
            log)
        body_in = p45
        if r.get("tail"):                    # trim trailing silence
            body_in = workfile(rid, "p45t.mp4")
            if not os.path.exists(body_in):
                run(["ffmpeg", "-y", "-v", "error", "-i", p45,
                     "-t", str(r["tail"]), "-c:v", "libx264", "-crf", "18",
                     "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
                     body_in], log)
        cmd = [PY, os.path.join(ROOT, "build_reel45.py"), body_in,
               "--ass", ass, "--out", final,
               "--end-d", str(r.get("end_d", 4.5))]
        if r.get("drift"):
            cmd += ["--drift"]
        if r.get("inset"):
            cmd += ["--tile"]
        for i, (gs, ge) in enumerate(gtimes):
            cmd += ["--graph",
                    os.path.join(aids_dir, f"graph_{i+1}.png") +
                    f"@{gs:.2f}@{ge:.2f}"]
        run(cmd, log)

    # sidecars from the FINAL composite
    thumb_dst = final[:-4] + "_thumb.jpg"
    if not os.path.exists(thumb_dst):
        run(["ffmpeg", "-y", "-v", "error", "-ss", f"{dur(final)/3:.2f}",
             "-i", final, "-frames:v", "1", "-q:v", "3", thumb_dst], log)
    gif_dst = final[:-4] + ".gif"
    if not os.path.exists(gif_dst):
        run(["ffmpeg", "-y", "-v", "error", "-ss", f"{dur(final)/3:.2f}",
             "-t", "8", "-i", final, "-vf",
             "fps=12,scale=540:-1:flags=lanczos,split[s0][s1];"
             "[s0]palettegen=stats_mode=diff[p];"
             "[s1][p]paletteuse=dither=bayer",
             "-loop", "0", gif_dst], log)

    # engagement gate
    log.write(f"[{rid}] engagement check\n")
    p = subprocess.run(
        [PY, os.path.join(SKILL, "scripts", "engagement_check.py"), final,
         "--platform", "reel", "--srt", srt_dst],
        capture_output=True, text=True)
    log.write(p.stdout + p.stderr + "\n")
    log.flush()
    return final


def main():
    os.makedirs(WORK, exist_ok=True)
    os.makedirs(REELS_DIR, exist_ok=True)
    ids = sys.argv[1:] or [r["id"] for r in REELS]
    with open(os.path.join(WORK, "batch45.log"), "a", encoding="utf-8") as log:
        for r in REELS:
            if r["id"] not in ids:
                continue
            log.write(f"\n===== {r['id']} {r['slug']} =====\n")
            log.flush()
            try:
                out = process(r, log)
                log.write(f"[{r['id']}] DONE -> {out}\n")
            except Exception as ex:
                log.write(f"[{r['id']}] ERROR {ex}\n")
            log.flush()
    with open(os.path.join(WORK, "batch45_done.flag"), "w") as f:
        f.write("done\n")


if __name__ == "__main__":
    main()
