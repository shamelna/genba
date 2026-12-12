"""Batch driver: render remaining Mark reels to the r08 recipe.

Pipeline per reel:
  cut -> auto_reframe (9:16 face track) -> word transcribe ->
  tighten (gaps >=0.4s -> 0.2s) -> punch-in (keyword sentences) ->
  clipforge edit (karaoke, grade punch, watermark, progress, srt, thumb) ->
  make_cards (zen title/end) -> build_reel (canvas + bed 0.07) -> sidecars
  (srt copy, thumb+gif from final) -> engagement check.

Idempotent: skips steps whose outputs already exist.
"""
import json
import os
import re
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
WORK = os.path.join(ROOT, "work")
REELS_DIR = os.path.join(ROOT, "reels")
MARK = r"C:\Users\eng_a\Downloads\mark"
SKILL = r"C:\Users\eng_a\.agents\skills\video-studio"
VIDEO_PY = r"C:\Users\eng_a\Documents\Windsurf\tools\video-venv\Scripts\python.exe"
PY = sys.executable
CFG = os.path.join(ROOT, "..", "clipforge.json")
LOGO = os.path.join(ROOT, "..", "..", "assets", "remote",
                    "logo-white-amber-capstone.png")

GAP_MIN, GAP_KEEP = 0.4, 0.2
PUNCH_ZOOM = 1.22

FIXES = [
    "Gumba=Gemba", "Ikibai=Ikigai", "Leading Surf=Leading to Serve",
    "Leading Soph=Leading to Serve", "Mindomi=Mendoumi", "mudha=muda",
    "Tohyotha=Toyota", "Fokken=Forkun", "Falcon=Forkun", "Sente=sensei",
    "Mana Zoruki=monozukuri", "Hota Zoruki=hitozukuri",
    "Kota Zoruki=kotozukuri",
]

REELS = [
    dict(id="r01", slug="why-lean-transformations-fail",
         src="Module 1 intro.mp4", s=75.0, e=118.8,
         title="Why Lean Transformations Fail",
         sub="The tools aren't the problem — behaviours are",
         kw=["fail", "behav", "tools", "transform"]),
    dict(id="r02", slug="two-words-that-change-work",
         src="MF Mod 1 Intro CEO Kaizen.MP4", s=19.9, e=50.5,
         title="Two Words That Change Work",
         sub="Gemba — where value is made",
         kw=["gemba", "place", "money", "kaizen"]),
    dict(id="r03", slug="kaizen-yourself-first",
         src="Introduction by Mark Forkun.mp4", s=58.9, e=99.1,
         title="Kaizen Yourself First",
         sub="The muda in my behaviour",
         kw=["kaizen", "muda", "behav", "myself"]),
    dict(id="r04", slug="the-end-of-day-question",
         src="Module 1 intro.mp4", s=233.4, e=289.3,
         title="The End-of-Day Question",
         sub="Don't ask who — ask what could I learn",
         kw=["learn", "tough", "ask", "question"]),
    dict(id="r05", slug="what-people-really-offer",
         src="Module 1 intro.mp4", s=430.3, e=475.1,
         title="What People Really Offer You",
         sub="Time, hands and head",
         kw=["time", "hands", "head", "offer"]),
    dict(id="r06", slug="the-commitment-you-postpone",
         src="Module 1 intro.mp4", s=531.1, e=571.8,
         title="The Commitment You Keep Postponing",
         sub="Saying one thing, doing another",
         kw=["commit", "postpone", "promise", "say"]),
    dict(id="r07", slug="dont-forget-to-celebrate",
         src="Video_Project_7.mp4", s=18.9, e=74.2,
         title="Don't Forget to Celebrate",
         sub="At Toyota we celebrate each other",
         kw=["celebrat", "toyota", "each other"]),
    dict(id="r09", slug="the-warehouse-in-your-heart",
         src="M3_Intro_Draft.mp4", s=105.7, e=142.5,
         title="The Warehouse in Your Heart",
         sub="The inventory we carry inside",
         kw=["inventory", "heart", "warehouse", "reduce"]),
    dict(id="r10", slug="hearts-and-minds",
         src="M3_Intro_Draft.mp4", s=624.7, e=658.2,
         title="TPS Lives in Hearts and Minds",
         sub="Observe much, understand little",
         kw=["hearts", "minds", "observe", "understand", "competitor"]),
    dict(id="r11", slug="chase-one-fox",
         src="M3_Intro_Draft.mp4", s=845.3, e=904.3,
         title="Chase One Fox at a Time",
         sub="The vital few, not the trivial many",
         kw=["fox", "minority", "majority", "causes", "vital"]),
    dict(id="r12", slug="a-course-that-tells-a-story",
         src="Introduction by Mark Forkun.mp4", s=172.1, e=210.6,
         title="A Course That Tells a Story",
         sub="Meet Sarah and Kenji",
         kw=["sarah", "kenji", "journey", "story", "coach"]),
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
    segs = []          # keep ranges
    cur = 0.0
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
    removed = sum(max(0.0, e - s - GAP_KEEP) for s, e in gaps)
    return removed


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
            continue                      # word inside a removed pause
        out.append({"w": w["w"], "s": round(shift(w["s"]), 3),
                    "e": round(shift(w["e"]), 3)})
    return out


def pick_punches(words, dur_s, kw):
    """Up to 2 keyword-anchored windows (~2.5s), >=8s apart, in [2.5, dur-1.5].
    Anchoring on the keyword word itself handles long sentences — the zoom
    lands on the money phrase, not the whole sentence."""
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
        if all(abs(s - p[0]) >= 8.0 for p in picks):
            picks.append((s, e))
        if len(picks) == 2:
            break
    if not picks:                          # no keywords: 30% and 65% windows
        for frac in (0.3, 0.65):
            t = dur_s * frac
            hit = next((w for w in words if w["s"] <= t <= w["e"]), None)
            s0 = hit["s"] if hit else t
            picks.append((max(2.5, s0 - 0.3), min(dur_s - 1.5, s0 + 2.5)))
    return picks


def process(r, log):
    rid, slug = r["id"], r["slug"]
    src = os.path.join(MARK, r["src"])
    cut = workfile(rid, "cut.mp4")
    refr = workfile(rid, "reframed.mp4")
    words_j = workfile(rid, "words.json")
    tight = workfile(rid, "tight.mp4")
    tight_words_j = workfile(rid, "tight_words.json")
    punched = workfile(rid, "punched.mp4")
    cf = workfile(rid, "cf.mp4")
    cfdir = workfile(rid, "punched_cf")
    builddir = workfile(rid, "build")
    final = os.path.join(REELS_DIR, f"{rid}-{slug}.mp4")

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
        with open(workfile(rid, "gaps.txt"), "w") as f:
            f.write(p.stderr)
        if p.returncode:
            raise RuntimeError("word_transcribe failed")

    words = json.load(open(words_j, encoding="utf-8"))
    gaps = [(words[i]["e"], words[i + 1]["s"]) for i in range(len(words) - 1)
            if words[i + 1]["s"] - words[i]["e"] >= GAP_MIN]

    if not os.path.exists(tight):
        log.write(f"[{rid}] tighten ({len(gaps)} gaps)\n")
        removed = tighten(refr, tight, gaps, log)
        log.write(f"[{rid}] removed {removed:.2f}s of pauses\n")
    else:
        gaps = []

    if not os.path.exists(tight_words_j):
        twords = remap_words(words, gaps) if gaps else words
        with open(tight_words_j, "w", encoding="utf-8") as f:
            json.dump(twords, f, ensure_ascii=False, indent=1)
    twords = json.load(open(tight_words_j, encoding="utf-8"))

    if not os.path.exists(punched):
        punches = pick_punches(twords, dur(tight), r["kw"])
        log.write(f"[{rid}] punches {punches}\n")
        cmd = [PY, os.path.join(ROOT, "punch_in.py"), tight,
               "--zoom", PUNCH_ZOOM, "--out", punched]
        for s, e in punches:
            cmd += ["--punch", f"{s:.2f}-{e:.2f}"]
        run(cmd, log)

    if not os.path.exists(cf):
        log.write(f"[{rid}] clipforge\n")
        cmd = [PY, os.path.join(SKILL, "scripts", "clipforge.py"), "edit",
               punched, "--format", "vertical", "--config", CFG,
               "--grade", "punch", "--watermark", LOGO,
               "--title", r["title"], "--subtitle", r["sub"],
               "--end-title", "Genba Ikigai — Leading to Serve",
               "--end-sub", "genba.kaizenacademy.education/course",
               "--progress", "--srt", "--thumb",
               "--workdir", cfdir, "--out", cf]
        for fx in FIXES:
            cmd += ["--fix", fx]
        run(cmd, log)

    if not os.path.exists(final):
        log.write(f"[{rid}] cards + build\n")
        run([PY, os.path.join(ROOT, "make_cards.py"), r["title"], r["sub"]],
            log)
        os.makedirs(builddir, exist_ok=True)
        run([PY, os.path.join(ROOT, "build_reel.py"), cf,
             "--workdir", builddir, "--out", final], log)

    # sidecars from the FINAL composite
    srt_src = cf[:-4] + ".srt"
    srt_dst = final[:-4] + ".srt"
    if os.path.exists(srt_src) and not os.path.exists(srt_dst):
        shutil.copy(srt_src, srt_dst)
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
    with open(os.path.join(WORK, "batch.log"), "a", encoding="utf-8") as log:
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
    with open(os.path.join(WORK, "batch_done.flag"), "w") as f:
        f.write("done\n")


if __name__ == "__main__":
    main()
