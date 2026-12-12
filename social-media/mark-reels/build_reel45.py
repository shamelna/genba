"""Compose the 70/30 reel layout: 1080x1350 video top, bottom zone on the
zen canvas carries karaoke captions (ASS) + timed aid chips.

Usage:
  python build_reel45.py body.mp4 --ass cap.ass \
      --chip "aids/chip_1.png@38.0" --chip "aids/chip_2.png@40.0" ... \
      --title-png cards/title.png --end-png cards/end.png --out reel.mp4

Chip times are OUTPUT seconds (title card adds 2.0s before the body).
"""
import argparse
import os
import subprocess

ROOT = os.path.dirname(os.path.abspath(__file__))
W, H = 1080, 1920
VW, VH, VY = 1080, 1344, 384        # video zone 384-1728 (70%)
GRAPH_W, GRAPH_H, GRAPH_Y = 920, 280, 52
TITLE_D, END_D = 2.0, 4.5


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


def end_card_mp4(cards_dir, dur, out):
    """Animated end card: layers fade/slide in, QR pops in at centre.
    Falls back to the static end.png if layer PNGs are absent."""
    names = ["end_bg", "el_eyebrow", "el_title", "el_qr",
             "el_cta", "el_url", "el_footer"]
    layers = [os.path.join(cards_dir, n + ".png") for n in names]
    if not all(os.path.exists(p) for p in layers):
        card_to_mp4(os.path.join(cards_dir, "end.png"), dur, out)
        return
    ins = []
    for p in layers:
        ins += ["-loop", "1", "-t", f"{dur:.3f}", "-i", p]
    fc = (
        "[1:v]format=rgba,fade=t=in:st=0.15:d=0.4:alpha=1[e1];"
        "[2:v]format=rgba,fade=t=in:st=0.30:d=0.4:alpha=1[e2];"
        "[3:v]format=rgba,scale=w='iw*clip((t-0.55)/0.4,0,1)':"
        "h='ih*clip((t-0.55)/0.4,0,1)':eval=frame[e3];"
        "[4:v]format=rgba,fade=t=in:st=0.95:d=0.35:alpha=1[e4];"
        "[5:v]format=rgba,fade=t=in:st=1.10:d=0.35:alpha=1[e5];"
        "[6:v]format=rgba,fade=t=in:st=0.05:d=0.4:alpha=1[e6];"
        "[0:v][e1]overlay=0:0[c1];"
        "[c1][e2]overlay=0:'-34*(1-clip((t-0.30)/0.4,0,1))'[c2];"
        "[c2][e3]overlay=x='(main_w-overlay_w)/2':"
        "y='560+(640-overlay_h)/2'[c3];"
        "[c3][e4]overlay=0:0[c4];"
        "[c4][e5]overlay=0:0[c5];"
        "[c5][e6]overlay=0:0,fade=t=in:st=0:d=0.3:c=0x0F172A[v]"
    )
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", *ins,
         "-f", "lavfi", "-t", str(dur), "-i", "anullsrc=r=48000:cl=stereo",
         "-filter_complex", fc, "-map", "[v]", "-map", "7:a",
         "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-r", "25",
         "-c:a", "aac", "-shortest", out], check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")                      # punched 1080x1350 body
    ap.add_argument("--ass", required=True)
    ap.add_argument("--graph", action="append", default=[],
                    help="PNG@start@end seconds, repeatable")
    ap.add_argument("--canvas", default=os.path.join(ROOT, "cards", "canvas_body.png"))
    ap.add_argument("--title-png", default=os.path.join(ROOT, "cards", "title.png"))
    ap.add_argument("--end-png", default=os.path.join(ROOT, "cards", "end.png"))
    ap.add_argument("--bed", default=os.path.join(ROOT, "relaxing-537660.mp3"))
    ap.add_argument("--bed-vol", type=float, default=0.07)
    ap.add_argument("--drift", action="store_true",
                    help="slow centre push (zoompan) on the video panel")
    ap.add_argument("--tile", action="store_true",
                    help="inset square tile (920px) centred in the panel zone")
    ap.add_argument("--end-d", type=float, default=END_D)
    ap.add_argument("--workdir", default=os.path.join(ROOT, "work"))
    ap.add_argument("--out", required=True)
    a = ap.parse_args()

    os.makedirs(a.workdir, exist_ok=True)
    graphs = []
    for c in a.graph:
        png, ts, te = c.rsplit("@", 2)
        graphs.append((png, float(ts), float(te)))
    n_ch = len(graphs)

    # ---- pass 1: body = canvas + video + hairline + chips + captions
    stem = os.path.splitext(os.path.basename(a.out))[0]
    body = os.path.join(a.workdir, f"body45_{stem}.mp4")
    src_dur = probe_dur(a.src)
    ins = ["-loop", "1", "-t", f"{src_dur:.3f}", "-i", a.canvas,
           "-i", a.src]
    if a.tile:
        # 920px square centred in the video zone
        ts, tx, ty = 920, (W - 920) // 2, VY + (VH - 920) // 2
        fc = [
            "[1:v]scale=%d:%d,setsar=1[p]" % (ts, ts),
            "[0:v][p]overlay=%d:%d:shortest=1[v1]" % (tx, ty),
        ]
    elif a.drift:
        # slow push: zoom 1.0 -> ~1.06 across the body on a 2x plate
        frames = max(1, int(src_dur * 25))
        rate = 0.06 / frames
        fc = [
            "[1:v]scale=2160:2688,"
            "zoompan=z='1+%.7f*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':"
            "d=1:s=%dx%d:fps=25[p]" % (rate, VW, VH),
            "[0:v][p]overlay=0:%d:shortest=1[v1]" % VY,
        ]
    else:
        fc = [
            "[1:v]scale=%d:%d,setsar=1[p]" % (VW, VH),
            "[0:v][p]overlay=0:%d:shortest=1[v1]" % VY,
        ]
    gx = (W - GRAPH_W) // 2
    for i, (png, ts, te) in enumerate(graphs):
        ins += ["-loop", "1", "-t", f"{te + 0.5:.3f}", "-i", png]
        fc.append(
            f"[{2+i}:v]format=rgba,fade=t=in:st={ts}:d=0.3:alpha=1,"
            f"fade=t=out:st={te - 0.3}:d=0.3:alpha=1[c{i}]")
        fc.append(
            f"[v{i+1}][c{i}]overlay={gx}:{GRAPH_Y}:"
            f"enable='between(t,{ts},{te})'[v{i+2}]")
    ass_path = a.ass.replace("\\", "/").replace(":", "\\:")
    fc.append(f"[v{n_ch+1}]subtitles='{ass_path}',"
              f"fade=t=out:st={max(0.0, src_dur - 0.55):.3f}:d=0.55:"
              f"c=0x0F172A[vout]")
    ins_i = ["ffmpeg", "-y", "-v", "error", *ins, "-filter_complex",
             ";".join(fc), "-map", "[vout]", "-map", "1:a",
             "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p",
             "-r", "25", "-c:a", "aac", "-b:a", "192k", body]
    subprocess.run(ins_i, check=True)

    # ---- pass 2: cards + body + bed
    t_mp4 = os.path.join(a.workdir, f"title_{stem}.mp4")
    e_mp4 = os.path.join(a.workdir, f"end_{stem}.mp4")
    card_to_mp4(a.title_png, TITLE_D, t_mp4)
    end_card_mp4(os.path.dirname(a.end_png), a.end_d, e_mp4)

    body_dur = probe_dur(body)
    total = TITLE_D + body_dur + a.end_d
    fc2 = (
        "[0:v][0:a][1:v][1:a][2:v][2:a]concat=n=3:v=1:a=1[v][voc];"
        "[voc]loudnorm=I=-16:TP=-1.5:LRA=11[vo];"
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
    print(f"-> {a.out} ({total:.1f}s = 2s title + {body_dur:.1f}s body + "
          f"4.5s end)")


if __name__ == "__main__":
    main()
