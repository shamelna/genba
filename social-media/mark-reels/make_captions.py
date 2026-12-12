"""Word-level JSON -> karaoke ASS for the bottom caption zone.

Usage:
  python make_captions.py words.json --drop 14.55-16.3 --drop 35.34-36.64 \
      --shift 2.0 --out cap.ass

--drop S-E marks ranges removed from the cut (times map into the tight
timeline). --shift N adds N seconds (title-card offset in the final).
Groups ~4 words per line, karaoke \\k per word, amber sung word on white.
"""
import argparse
import json

STYLE = (
    "Style: Cap,Trebuchet MS,64,&H00F8FAFC,&H000B9EF5,&H00F8FAFC,"
    "&H9612170F,-1,0,0,0,100,100,0,0,1,3,0,2,30,30,60,1"
)
#  Primary=&H00F8FAFC white  Secondary=&H000B9EF5 amber(BGR)  Outline navy80
#  Alignment 2 (bottom-centre), MarginV=300 -> block bottom edge ~y1620


def map_time(t, drops):
    for s, e in drops:
        if t >= e:
            t -= e - s
        elif t > s:
            t = s
    return t


def fmt(t):
    h = int(t // 3600)
    m = int(t % 3600 // 60)
    s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("words")
    ap.add_argument("--drop", action="append", default=[])
    ap.add_argument("--shift", type=float, default=0.0)
    ap.add_argument("--wpl", type=int, default=4, help="words per line")
    ap.add_argument("--fix", action="append", default=[],
                    help='"wrong phrase=right phrase" applied to word text')
    ap.add_argument("--out", required=True)
    ap.add_argument("--srt", default=None, help="also write a clean SRT")
    a = ap.parse_args()

    drops = [tuple(map(float, d.split("-"))) for d in a.drop]
    words = json.load(open(a.words, encoding="utf-8"))

    # drop words fully inside a removed range; clamp edge overlaps
    kept = []
    for w in words:
        s, e = w["s"], w["e"]
        inside = any(ds <= s and e <= de for ds, de in drops)
        if inside:
            continue
        for ds, de in drops:
            if s < ds < e:
                e = ds
            elif s < de < e:
                s = de
        kept.append({"w": w["w"], "s": s, "e": e})
    words = kept

    # phrase fixes over the word list (whitespace-insensitive token match)
    for spec in a.fix:
        old, new = spec.split("=", 1)
        ot, nt = old.split(), new.split()
        i = 0
        while i <= len(words) - len(ot):
            if [w["w"].strip().strip(",.'’\"") for w in
                    words[i:i + len(ot)]] == \
               [t.strip(",.'’\"") for t in ot]:
                tail = "".join(c for c in words[i]["w"].lstrip()
                               if not c.isalnum() and c not in "'’")
                words[i]["w"] = nt[0] + tail
                end_t = words[i + len(ot) - 1]["e"]
                del words[i + 1:i + len(ot)]
                for k, extra in enumerate(nt[1:], 1):
                    words.insert(i + k, {"w": " " + extra,
                                         "s": end_t, "e": end_t})
                words[i]["e"] = end_t
                i += len(nt)
            else:
                i += 1

    # group words into lines
    lines, cur = [], []
    for w in words:
        cur.append(w)
        if len(cur) >= a.wpl or w["w"].rstrip().endswith((".", "?", "!")):
            lines.append(cur)
            cur = []
    if cur:
        lines.append(cur)

    # merge too-short lines into the previous line instead of dropping words
    out_lines = []
    for ln in lines:
        dur = map_time(ln[-1]["e"], drops) - map_time(ln[0]["s"], drops)
        if dur < 0.3 and out_lines:
            out_lines[-1] = out_lines[-1] + ln
        else:
            out_lines.append(ln)
    lines = out_lines

    ass = [
        "[Script Info]",
        "ScriptType: v4.00+",
        "PlayResX: 1080",
        "PlayResY: 1920",
        "ScaledBorderAndShadow: yes",
        "",
        "[V4+ Styles]",
        "Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,"
        "TertiaryColour,BackColour,Bold,Italic,Underline,StrikeOut,"
        "ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,"
        "Alignment,MarginL,MarginR,MarginV,Encoding",
        STYLE,
        "",
        "[Events]",
        "Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,"
        "Effect,Text",
    ]
    for ln in lines:
        s = map_time(ln[0]["s"], drops) + a.shift
        e = map_time(ln[-1]["e"], drops) + a.shift
        parts = []
        for k, w in enumerate(ln):
            ws = map_time(w["s"], drops)
            if k + 1 < len(ln):            # absorb pause: hold till next word
                dur_cs = map_time(ln[k + 1]["s"], drops) - ws
            else:
                dur_cs = map_time(w["e"], drops) - ws
            cs = max(1, round(dur_cs * 100))
            parts.append(f"{{\\k{cs}}}{w['w'].strip()}")
        text = " ".join(parts)
        ass.append(
            f"Dialogue: 0,{fmt(s)},{fmt(e)},Cap,,0,0,0,,{text}"
        )
    with open(a.out, "w", encoding="utf-8") as f:
        f.write("\n".join(ass) + "\n")

    if a.srt:
        def srt_t(t):
            h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
            return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s % 1) * 1000)):03d}"
        idx = 0
        out = []
        for ln in lines:
            s = map_time(ln[0]["s"], drops) + a.shift
            e = map_time(ln[-1]["e"], drops) + a.shift
            idx += 1
            text = " ".join(w["w"].strip() for w in ln)
            out += [str(idx), f"{srt_t(s)} --> {srt_t(e)}", text, ""]
        with open(a.srt, "w", encoding="utf-8") as f:
            f.write("\n".join(out))

    print(f"-> {a.out} ({sum(1 for l in lines if l)} lines)")


if __name__ == "__main__":
    main()
