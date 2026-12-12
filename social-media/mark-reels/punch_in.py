"""Jump-cut punch-in zooms on a reframed vertical video.

Splits at punch timestamps, zooms the listed ranges by a factor around the
frame centre, and concat's everything back — duration unchanged, so audio
stays in sync.

Usage:
  python punch_in.py in.mp4 --punch 12.4-15.8 --punch 30.1-33.0 \
      --zoom 1.22 --out out.mp4
Ranges are clip-relative seconds. Punch segments get scale=W*z then a
centre crop back to the source size.
"""
import argparse
import subprocess


def probe_size(path):
    p = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0",
         "-show_entries", "stream=width,height,r_frame_rate",
         "-of", "csv=p=0", path], capture_output=True, text=True, check=True)
    w, h, fps = p.stdout.strip().split(",")
    return int(w), int(h), fps


def probe_dur(path):
    p = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration",
         "-of", "csv=p=0", path], capture_output=True, text=True, check=True)
    return float(p.stdout.strip())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("--punch", action="append", default=[],
                    help="START-END seconds, repeatable")
    ap.add_argument("--zoom", type=float, default=1.22)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()

    W, H, fps = probe_size(a.src)
    dur = probe_dur(a.src)
    punches = sorted(tuple(map(float, p.split("-"))) for p in a.punch)
    # clamp + drop overlaps
    spans, last = [], 0.0
    for s, e in punches:
        s, e = max(s, 0.0), min(e, dur)
        if s > last + 0.05:
            spans.append((s, e))
            last = e

    # build keep/zoom segment list
    segs = []          # (start, end, zoomed?)
    cur = 0.0
    for s, e in spans:
        if s > cur:
            segs.append((cur, s, False))
        segs.append((s, e, True))
        cur = e
    if cur < dur:
        segs.append((cur, dur, False))

    zw, zh = int(W * a.zoom) // 2 * 2, int(H * a.zoom) // 2 * 2
    fc_parts, labels = [], []
    for i, (s, e, z) in enumerate(segs):
        vf = (f"[0:v]trim={s:.3f}:{e:.3f},setpts=PTS-STARTPTS"
              + (f",scale={zw}:{zh},crop={W}:{H}" if z else "") + f"[v{i}]")
        af = (f"[0:a]atrim={s:.3f}:{e:.3f},asetpts=PTS-STARTPTS[a{i}]")
        fc_parts += [vf, af]
        labels.append(f"[v{i}][a{i}]")
    fc = ";".join(fc_parts) + ";" + "".join(labels) + \
        f"concat=n={len(segs)}:v=1:a=1[v][a]"

    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", a.src, "-filter_complex", fc,
         "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "18",
         "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k",
         "-movflags", "+faststart", a.out], check=True)
    print(f"-> {a.out} ({len(spans)} punch-ins @ x{a.zoom})")


if __name__ == "__main__":
    main()
