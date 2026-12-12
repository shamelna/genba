---
type: rule
title: Typography rules
source: design-system/tokens/tokens.json + brand-book/README.md (v2, 2026-11-13); FOUNDATION_SPECIFICATIONS_v2.md Typography; TEACHABLE_EMBED_SYSTEM; PI
status: current
updated: 2026-11-13
aliases: [fonts, Georgia, Trebuchet MS, DM Sans, Cairo]
---

# Typography rules

One typeface map per medium. Never Inter, Roboto, Arial, Calibri or Helvetica anywhere.

**Georgia (`display`)** — headlines, titles, pull quotes in every medium: `display-xl` 56px, `display` 32px, `title` 24px, `quote` 20px italic, `pdca-letter` 96px.

**Slides, video, print (`slides`)** — Trebuchet MS body: `slide-body` 19px (14pt), `slide-eyebrow` 12px bold uppercase 0.15em tracking in `accent-ink`, `slide-caption` 14px. Slide titles stay Georgia: `slide-title` 43px (32pt), `slide-section` 32px (24pt).

**Teachable embeds and every web app (`ui`)** — DM Sans from Google Fonts: `heading` 18px, `body` 16px, `body-sm` 14px, `label` 11px uppercase 0.12em in `accent-ink`, `button` 15px, `embed-card-heading` 13px, `embed-body` 12-13px. This covers the companion app, progress dashboard and assessment app — the companion app currently runs Inter and the dashboard Trebuchet MS; both are migration gaps ([[ops-design-system-v2-gaps]]).

**Arabic (`arabic`)** — Cairo for Arabic captions and video subtitles: `arabic-body` 17px.

Cross-medium bans: DM Sans never appears in slides. Trebuchet MS never appears in embeds or apps. Georgia appears in embeds only for quotes and large display (24-32px).

Eyebrows and labels are uppercase with wide tracking in `accent-ink`.

## Connects to
- This **is defined by** [[design-system-v2-package]] under [[decision-design-system-v2-gold-standard]]
- This **governs** [[build-a-slide-deck]], [[build-a-teachable-embed]]
- This **is paired with** [[rule-color-system]]
- This **is checked by** [[hard-rules-checklist]]
