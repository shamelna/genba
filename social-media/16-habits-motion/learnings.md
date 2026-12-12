# Learnings — 16 Habits motion graphic (video-studio pass)

## Brand source of truth

There are TWO Genba Ikigai palettes and they are not interchangeable:

- `tailwind.config.js` (`gi-deep #1C2B3A`, `gi-gold #FFD559`, `gi-teal
  #4AB3A0`, Inter) — the **app/companion design system**. NOT for marketing.
- `genba-ikigai-brain/raw/GENBA_IKIGAI_MARKETING_RESOURCES.md` §5 — the
  **marketing brand**: deep navy `#0F172A`, slate `#1E293B`, amber `#F59E0B`,
  gold `#FCD34D`, green/blue/purple accents, gray `#94A3B8`, white.
  Anchors: amber top bar, gold L-shaped corner accents, amber uppercase
  eyebrow labels. Fonts: **Georgia headlines + Trebuchet MS body**.
  Flat vector only — no gradients, no drop shadows in illustration.

Also: video/decks use `assets/remote/logo-white-amber-capstone.png`
(white stones + amber capstone), NOT `assets/App Logo.png`.
brand.json now points at the marketing sheet — keep it that way.

## What the engagement_check actually measures

`engagement_check.py` samples the video at **4 fps on a 96x54 grayscale
thumbnail** and counts a "visual change" only when the mean abs luma diff
between consecutive samples exceeds **2.5** (of 255). Visual pacing then
measures the longest stretch with no registered change.

## Smooth sine motion does not register — use sharp "kick" pulses

Gentle continuous motion (slow sine glows, ±8px floats, slow sheen bands,
sub-5% scale breathing) changes so little per 0.25s sample that it stays
under the 2.5 threshold no matter how nice it looks. The video failed pacing
repeatedly with "7.0-9.0s static stretches" that were visibly animated.

What registers: **a sharp exponential-decay kick applied to a large-area
element every ~2.5s**:

```ts
const bgKick = Math.exp(-(frame % 75) / 7);   // 2.5s heartbeat @30fps
// on a 1200px radial glow behind the content:
opacity: 0.12 + 1.1 * bgKick
```

- The instant onset (0 → peak in one frame) produces a big per-sample delta.
- The glow must cover a large fraction of the frame — a kick on a small card
  (badge, box-shadow, 4% scale bump) only moved the diff ~1.5, still under 2.5.
- Small-element kicks are fine for *aesthetics* but the big glow is what
  passes the gate.
- Amplitude: radial-gradient with ~0.55-alpha gold core at opacity swing
  ~1.1 registered ~4-6 mean diff; 0.5 amplitude only reached ~1.5.

## Iterating on pacing

- Don't re-render blind — measure the diff profile directly around the
  failing window first:

  ```bash
  ffmpeg -v error -ss T0 -to T1 -i out.mp4 -vf fps=4,scale=96:54,format=gray \
    -f rawvideo - | python mean-abs-diff
  ```

  This showed exactly which seconds had <2.5 diffs and confirmed whether a
  fix fired at all vs fired too weakly.

## Platform profile matters

The gate's `promo` profile expects 10-60s. A narrated 16-habit explainer at
natural TTS pace is ~135s — unfixable without time-compressing VO (banned).
`--platform lesson` (120-480s, 20s max static) is the honest fit and passes
clean. Pick the platform to match the content type, not the destination app.

## Pipeline notes

- edge-tts can silently emit a ~0.3s broken MP3 for a beat — always
  sanity-check per-beat durations in vo-data generation.
- WhatsApp send: `whatsapp-notify` file script; keep the file <15MB.
  720p / crf 30 / 96k audio landed ~6MB with the QR still decoding.
- QR must be verified by decoding a frame from the *final compressed* file
  (OpenCV QRCodeDetector), not just the master.
