"""Composite pass for GI reels: replace clipforge cards with zen-stone cards,
inset the captioned body on the zen canvas, add bed at fixed level.

Input : clipforge edit output  = title(2s) + body + end(2s), 1080x1920
Output: title(2s mine) + framed body + end(4.5s mine), music bed @ 0.07

Usage:
  python build_reel.py clipforge.mp4 --title-png cards/title.png \
      --end-png cards/end.png --bed relaxing-537660.mp3 --out reel.mp4
"""
import argparse
import os
import subprocess

ROOT = os.path.dirname(os.path.abspath(__file__))
W, H = 1080, 1920
PW, PH = 1040, 1848          # inset panel
PX, PY = (W - PW) // 2, (H - PH) // 2   # 20, 36
TITLE_D, END_D = 2.0, 4.5
BED_VOL = 0.07


def probe_dur(path):
    p = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", path], capture_output=True, text=True, check=True)
    return float(p.stdout.strip())


def card_to_mp4(png, dur, out):
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-loop", "1", "-t", str(dur), "-i", png,
         "-f", "lavfi", "-t", str(dur), "-i", "anullsrc=r=48000:cl=stereo",
         "-vf", "setsar=1", "-c:v", "libx264", "-crf", "18",
         "-pix_fmt", "yuv420p", "-r", "25", "-c:a", "aac", "-shortest",
         out], check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("--title-png", default=os.path.join(ROOT, "cards", "title.png"))
    ap.add_argument("--end-png", default=os.path.join(ROOT, "cards", "end.png"))
    ap.add_argument("--canvas", default=os.path.join(ROOT, "cards", "canvas.png"))
    ap.add_argument("--bed", default=os.path.join(ROOT, "relaxing-537660.mp3"))
    ap.add_argument("--bed-vol", type=float, default=BED_VOL)
    ap.add_argument("--workdir", default=os.path.join(ROOT, "work"))
    ap.add_argument("--out", required=True)
    a = ap.parse_args()

    os.makedirs(a.workdir, exist_ok=True)
    dur = probe_dur(a.src)
    body_end = dur - 2.0                    # drop clipforge's 2s end card

    # framed body on canvas
    body = os.path.join(a.workdir, "body.mp4")
    fc = (
        f"[1:v]trim=2.0:{body_end:.3f},setpts=PTS-STARTPTS[bt];"
        f"[bt]scale={PW}:{PH}[p];"
        f"[0:v][p]overlay={PX}:{PY}:shortest=1[v];"
        f"[1:a]atrim=2.0:{body_end:.3f},asetpts=PTS-STARTPTS[a]"
    )
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error",
         "-loop", "1", "-i", a.canvas, "-i", a.src,
         "-filter_complex", fc, "-map", "[v]", "-map", "[a]",
         "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-r", "25",
         "-c:a", "aac", "-b:a", "192k", body], check=True)

    t_mp4 = os.path.join(a.workdir, "title_c.mp4")
    e_mp4 = os.path.join(a.workdir, "end_c.mp4")
    card_to_mp4(a.title_png, TITLE_D, t_mp4)
    card_to_mp4(a.end_png, END_D, e_mp4)

    body_dur = probe_dur(body)
    total = TITLE_D + body_dur + END_D

    # concat + bed
    fc2 = (
        "[0:v][0:a][1:v][1:a][2:v][2:a]concat=n=3:v=1:a=1[v][vo];"
        f"[3:a]atrim=0:{total:.3f},asetpts=PTS-STARTPTS,volume={a.bed_vol},"
        f"afade=t=in:st=0:d=1.2,afade=t=out:st={total-1.5:.3f}:d=1.5[bed];"
        "[vo][bed]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]"
    )
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error",
         "-i", t_mp4, "-i", body, "-i", e_mp4,
         "-stream_loop", "-1", "-i", a.bed,
         "-filter_complex", fc2, "-map", "[v]", "-map", "[a]",
         "-c:v", "libx264", "-crf", "19", "-pix_fmt", "yuv420p", "-r", "25",
         "-c:a", "aac", "-b:a", "160k", "-ar", "48000",
         "-movflags", "+faststart", a.out], check=True)
    print(f"-> {a.out} ({total:.1f}s total = 2s title + {body_dur:.1f}s body + "
          f"4.5s end)")


if __name__ == "__main__":
    main()
