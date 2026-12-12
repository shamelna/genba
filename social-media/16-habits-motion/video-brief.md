# Video brief: The 16 Habits — Genba Ikigai enrol promo

Status: CONFIRMED (2026-10-20) — parameters confirmed by user in-session
(format, voiceover, pacing depth, CTA). Re-run through video-studio pipeline.

| Item | Decision |
|---|---|
| Job | Sell (course enrolment via QR) |
| Success metric | QR scans / course-page visits |
| Goal (think/feel/do) | Feel the system is coherent and learnable; scan the code to enrol |
| Audience | Lean/CI-curious leaders on LinkedIn mobile feed |
| Call to action | Scan QR → genba.kaizenacademy.education/course |
| Brand guideline | Genba Ikigai (brand.json — workspace tailwind tokens, gi-deep/gi-gold/gi-teal) |
| Source material | genba-ikigai-brain/nodes/concepts/sixteen-habits.md (canonical list) |
| Mode | F (animated motion graphics) + L structure (problem → system → offer → CTA) |
| Platform & format | vertical 1080×1920, 30fps |
| Target length | ~135s — 24 VO beats at natural pace; essence-per-habit pacing chosen by user. Longer than promo norm, accepted: 16 named items can't compress without violating the natural-pace rule |
| Language / voice | EN · edge-tts en-AU-WilliamNeural, default rate (no compression) |
| Must-land message | "The tools do not deliver — the thinking does." |
| Hook options | "Most leaders know the tools. Few have the habits." (curiosity gap; kept from v1) |
| Proof allowed | None used — no testimonials/numbers invented |
| Caption fixes | Hansei, Mendoumi, Yokoten, Andon, Genba Ikigai (TTS + srt only, no whisper) |
| Never show / say | emoji icons, other brands, invented claims |
| Audio | synth bed (gen_music.py) + pad + blip/ding/tick kit · loudnorm -16 LUFS on final |
| End card | QR enrol card, held ~8s, gold pulse ring + URL |
| Draft or final | Final |
| Deliverables | master mp4 + wa mp4 (≤15MB) + .srt + thumb + gif + learnings.md |
| Learnings applied | none — first video-studio job in this workspace |

## Assumptions made
- "16 principles" = the canonical 16 Habits (four pillars).
- Course URL = the existing QR target (assets/qr/genba-qr-landing.png).
- Length deviation from promo norm (60s) is deliberate per user's pacing choice.

## Change log
- v2 (video-studio redo): hook text split to ≤7 words/line, persistent brand watermark, music ducked under CTA, loudnorm -16 LUFS, srt sidecar added.
