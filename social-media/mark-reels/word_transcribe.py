"""Word-level whisper transcript for a short clip -> JSON words list.

Usage: python word_transcribe.py CLIP.mp4 --out words.json [--start S --end E]
Writes [{"w": str, "s": float, "e": float}, ...] plus prints inter-word
gaps >= 0.25s (filler candidates) to stderr.
"""
import argparse
import json
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel


def decode_pcm(path, sr=16000):
    p = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1",
         "-ar", str(sr), "-"], capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("clip")
    ap.add_argument("--out", required=True)
    ap.add_argument("--start", type=float, default=0)
    ap.add_argument("--end", type=float, default=0)
    ap.add_argument("--model", default="medium.en")
    a = ap.parse_args()

    audio = decode_pcm(a.clip)
    model = WhisperModel(a.model, device="cpu", compute_type="int8")
    kw = {}
    if a.start or a.end:
        kw["clip_timestamps"] = f"{a.start},{a.end}" if a.end else f"{a.start}"
    segments, _ = model.transcribe(audio, language="en",
                                   word_timestamps=True, vad_filter=True)
    words = []
    for s in segments:
        for w in (s.words or []):
            words.append({"w": w.word, "s": round(w.start + a.start, 3),
                          "e": round(w.end + a.start, 3)})
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump(words, f, ensure_ascii=False, indent=1)
    # report inter-word gaps (filler hunt)
    for i in range(len(words) - 1):
        gap = words[i + 1]["s"] - words[i]["e"]
        if gap >= 0.25:
            print(f"gap {words[i]['e']:.2f}-{words[i+1]['s']:.2f} "
                  f"({gap:.2f}s) after '{words[i]['w']}'", file=sys.stderr)
    print(f"-> {a.out} ({len(words)} words)")


if __name__ == "__main__":
    main()
