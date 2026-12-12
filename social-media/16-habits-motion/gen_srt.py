#!/usr/bin/env python3
"""gen_srt.py — build the .srt sidecar from the same beat timing that
drives the composition (src/vo-data.ts). LinkedIn native captions."""
import json
import re
import os

from gen_voice import SCRIPT  # reuse the script lines


def read_vo():
    with open(os.path.join("src", "vo-data.ts"), encoding="utf-8",
              errors="replace") as f:
        txt = f.read()
    m = re.search(r"=\s*(\{.*\});", txt, re.S)
    return json.loads(m.group(1))


def ts(t):
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3600000)
    m_, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m_:02d}:{s:02d},{ms:03d}"


def main():
    vo = read_vo()
    beats, cues = vo["BEATS"], vo["CUES"]
    fps = 30.0
    lines = []
    for i, text in enumerate(SCRIPT):
        start = beats[i] / fps
        # caption ends just before the next beat starts (or at cue)
        end = (beats[i + 1] / fps if i + 1 < len(beats)
               else cues[i] / fps) - 0.08
        lines.append(f"{i + 1}\n{ts(start)} --> {ts(end)}\n{text}\n")
    out = os.path.join("out", "16-habits-enrol.srt")
    os.makedirs("out", exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print("wrote", out, len(lines), "cues")


if __name__ == "__main__":
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    main()
