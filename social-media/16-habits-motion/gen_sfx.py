#!/usr/bin/env python3
"""gen_sfx.py — subtle digital UI SFX kit for the 16 Habits video.
blip  0.16s  gentle sine ping ~1180Hz (card lands)
ding  0.60s  two-tone soft bell (pillar header / QR reveal)
tick  0.08s  2kHz soft tick (grid fill)
pad   130s   detuned sine pad bed, slow LFO, fade in/out
No whooshes, risers or hits — sparse digital only.
"""
import math
import os
import struct
import wave

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "public", "sfx")
os.makedirs(OUT, exist_ok=True)


def write(name, samples, sr=SR):
    peak = max(1e-9, max(abs(s) for s in samples))
    g = 0.85 / peak
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(b"".join(
            struct.pack("<h", int(max(-1, min(1, s * g)) * 32767))
            for s in samples))
    print("wrote", name, "%.2fs" % (len(samples) / sr))


# ---- blip -------------------------------------------------------------------
n = int(0.16 * SR)
blip = [
    (math.sin(2 * math.pi * 1180 * i / SR)
     + 0.25 * math.sin(2 * math.pi * 2360 * i / SR))
    * math.exp(-26 * i / SR) * 0.4
    for i in range(n)]
write("blip.wav", blip)

# ---- ding -------------------------------------------------------------------
n = int(0.6 * SR)
ding = [0.0] * n
for f0, amp, dec, dt in [(1568, 0.30, 6.5, 0), (2093, 0.18, 7.5, 0.11)]:
    off = int(dt * SR)
    for i in range(off, n):
        seg = (i - off) / SR
        ding[i] += math.sin(2 * math.pi * f0 * seg) * math.exp(-seg * dec) * amp
write("ding.wav", ding)

# ---- tick -------------------------------------------------------------------
n = int(0.08 * SR)
tick = [math.sin(2 * math.pi * 2100 * i / SR) * math.exp(-40 * i / SR) * 0.5
        for i in range(n)]
write("tick.wav", tick)

# ---- pad bed (130s, quiet) ---------------------------------------------------
SR2 = 22050
DUR = 130.0
n = int(DUR * SR2)
freqs = [(55.0, 0.9), (82.4, 0.5), (110.0, 0.7), (164.8, 0.28), (220.0, 0.14)]
pad = []
for i in range(n):
    t = i / SR2
    lfo = 0.75 + 0.25 * math.sin(2 * math.pi * 0.05 * t)
    fade = min(1.0, t / 3.0) * min(1.0, (DUR - t) / 4.0)
    s = sum(a * math.sin(2 * math.pi * f * t + f) for f, a in freqs)
    pad.append(s * lfo * fade * 0.28)
write("pad.wav", pad, sr=SR2)
