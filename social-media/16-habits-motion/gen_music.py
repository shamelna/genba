#!/usr/bin/env python3
"""gen_music.py — 132s understated ambient bed for the 16 Habits video.
Am -> F -> C -> G pads, soft 4-floor kick, offbeat hats, gentle pluck,
warm sub bass. Fades in/out, no clipping.
Output: public/sfx/music.wav (48 kHz, stereo, 16-bit)
"""
import math
import numpy as np
import wave
import os

SR = 48000
DUR = 132.0
N = int(SR * DUR)
BPM = 96.0
BEAT = 60.0 / BPM
BAR = BEAT * 4
STEP = BEAT / 4

rng = np.random.default_rng(7)


def note(m):
    return 440.0 * 2 ** ((m - 69) / 12)


PROG = [
    ([45, 48, 52, 57, 60], 2),   # Am
    ([41, 45, 48, 53, 57], 2),   # F
    ([36, 43, 48, 52, 55], 2),   # C
    ([43, 47, 50, 55, 59], 2),   # G
]
CYCLE = sum(b for _, b in PROG) * BAR


def adsr(t, a, d, s, r, dur):
    e = np.zeros_like(t)
    e += np.clip(t / max(a, 1e-9), 0, 1) * (t < a + d)
    seg = (t >= a + d) & (t < dur)
    e[seg] = 1 - (1 - s) * np.clip(
        (t[seg] - a - d) / max(dur - a - d, 1e-9), 0, 1)
    tail = t >= dur
    e[tail] = s * np.clip(1 - (t[tail] - dur) / max(r, 1e-9), 0, 1)
    return e


def add(L, R, start, length_s, fn):
    i0 = int(start * SR)
    i1 = min(N, int((start + length_s) * SR))
    if i0 >= N or i1 <= i0:
        return
    t = (np.arange(i0, i1) - i0) / SR
    l, r = fn(t)
    L[i0:i1] += l
    R[i0:i1] += r


def synth():
    L = np.zeros(N)
    R = np.zeros(N)
    ncyc = int(DUR / CYCLE) + 1

    # pads
    t0 = 0.0
    for chord, bars in PROG:
        cdur = bars * BAR
        for k, m in enumerate(chord):
            f = note(m)
            det = 1.0 + (0.0012 if k % 2 else -0.0012)
            pan = (k % 2) * 0.35 - 0.18
            amp = 0.055 if m >= 48 else 0.035
            for cyc in range(ncyc):
                start = cyc * CYCLE + t0
                if start > DUR:
                    break

                def mk(f=f, det=det, amp=amp, pan=pan, cdur=cdur):
                    def fn(t):
                        e = adsr(t, 0.9, 1.2, 0.75, 1.1, cdur)
                        vib = 1 + 0.0018 * np.sin(2 * np.pi * 5.1 * t)
                        s = np.sin(2 * np.pi * f * det * vib * t) \
                            + 0.35 * np.sin(2 * np.pi * f * 2.001 * t)
                        v = e * amp * s
                        return v * (1 - pan), v * (1 + pan)
                    return fn
                add(L, R, start, cdur + 1.2, mk())
        t0 += cdur

    # sub bass — root/2, soft 8ths
    t0 = 0.0
    for chord, bars in PROG:
        f = note(chord[0]) / 2
        for cyc in range(ncyc):
            for b in range(bars * 4):
                start = cyc * CYCLE + t0 + b * BEAT
                if start > DUR:
                    break

                def mk(f=f):
                    def fn(t):
                        e = adsr(t, 0.02, 0.08, 0.5, 0.12, BEAT * 0.5)
                        v = e * 0.16 * np.sin(2 * np.pi * f * t)
                        return v, v
                    return fn
                add(L, R, start, BEAT * 0.55, mk())
        t0 += bars * BAR

    # kick — 4 on the floor
    b = 0
    while b * BEAT < DUR:
        def fn(t):
            f = 150 * np.exp(-t * 28) + 46
            v = np.sin(2 * np.pi * f * t) * np.exp(-t * 32) * 0.5
            return v, v
        add(L, R, b * BEAT, 0.14, fn)
        b += 1

    # hats — offbeat 8ths
    s = 0
    while s * BEAT / 2 < DUR:
        if s % 2 == 1:
            def fn(t):
                v = (rng.random(len(t)) * 2 - 1) * np.exp(-t * 90) * 0.045
                return v, v
            add(L, R, s * BEAT / 2, 0.045, fn)
        s += 1

    # pluck arpeggio — 16ths, odd bars only
    t0 = 0.0
    for chord, bars in PROG:
        tones = [note(m + 12) for m in chord]
        for cyc in range(ncyc):
            base = cyc * CYCLE + t0
            for bar in range(bars):
                if bar % 2 == 0:
                    continue
                for s16 in range(16):
                    f = tones[s16 % len(tones)]
                    start = base + bar * BAR + s16 * STEP
                    if start > DUR:
                        break

                    def mk(f=f):
                        def fn(t):
                            e = np.exp(-t * 14)
                            v = (np.sin(2 * np.pi * f * t)
                                 + 0.3 * np.sin(2 * np.pi * f * 3 * t)) * e * 0.05
                            return v * 0.8, v * 0.8
                        return fn
                    add(L, R, start, STEP * 3.2, mk())
        t0 += bars * BAR

    # master
    peak = max(np.abs(L).max(), np.abs(R).max(), 1e-9)
    g = 0.82 / peak
    fade = np.clip(np.minimum(np.arange(N), N - np.arange(N))
                   / int(1.5 * SR), 0, 1)
    mix = np.stack([L, R], axis=1) * g * fade[:, None]
    mix = np.tanh(mix * 1.6) * 0.72
    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    with wave.open("public/sfx/music.wav", "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"music.wav written: {DUR}s stereo @48k")


if __name__ == "__main__":
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    synth()
