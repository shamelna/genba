import subprocess, sys, json
import numpy as np
from faster_whisper import WhisperModel

SRC = r"C:\Users\eng_a\OneDrive - KAIZEN ACADEMY PTY LTD\Ahmed\Kaizen\Kaizen made Easy\Partnerships\Mark Forkun\Courses\Social Media"
OUT = r"C:\Users\eng_a\Documents\Genba Ikigai\social-media\work"

def decode_audio(path):
    cmd = ["ffmpeg", "-i", path, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"]
    raw = subprocess.run(cmd, capture_output=True).stdout
    return np.frombuffer(raw, np.float32)

model = WhisperModel("small", device="cpu", compute_type="int8")

files = [
    "WhatsApp Video 2026-10-01 at 9.35.57 PM.mp4",
    "WhatsApp Video 2026-10-01 at 9.36.00 PM.mp4",
    "WhatsApp Video 2026-10-01 at 9.36.02 PM.mp4",
]
for i, f in enumerate(files, 1):
    path = f"{SRC}\\{f}"
    audio = decode_audio(path)
    segs, _ = model.transcribe(audio, word_timestamps=False)
    lines = []
    for s in segs:
        lines.append(f"[{s.start:6.1f}-{s.end:6.1f}] {s.text.strip()}")
    txt = "\n".join(lines)
    with open(f"{OUT}\\clip{i}.txt", "w", encoding="utf-8") as fh:
        fh.write(txt)
    print(f"=== clip{i} ({f}) done, {len(lines)} segs ===")
    print(txt[:400])
    print("...")
