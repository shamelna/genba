---
type: rule
title: Teachable HTML embed technical rules
source: TEACHABLE_EMBED_SYSTEM (project file Teachable_Embed); PI Teachable section; FOUNDATION_SPECIFICATIONS_v2.md Embed Standards
status: current
updated: 2026-10-03
aliases: [Custom Code block rules, embed rules]
---

# Teachable HTML embed technical rules

Every embed pasted into a Teachable Custom Code block:
- No DOCTYPE, html, head or body tags. Output one Google Fonts link (DM Sans 300/400/500/600), then one style block, then one root div with the namespace class.
- Namespaced CSS (.pd-, .qs- and so on) so several embeds on one page do not clash. Add new prefixes to the table in [[teachable-embed-namespaces]].
- Fully self-contained. No external CSS, no JS frameworks, no JavaScript unless essential. Colours as hex literals, no CSS variables.
- Root div: max-width 720px, margin 0 auto, border-radius 10px, background #0F172A, padding 32px 20px 48px.
- Mobile: @media(max-width:480px); maximum two grid columns, one column below 480px.
- Never white or light backgrounds, gradients, or fonts beyond DM Sans and Georgia.
- Footer credit only "Genba Ikigai — Leading to Serve | Mark Forkun" or "Genba Ikigai Foundations | Mark Forkun". No Yokoten Publications, no platform names, no tool or AI mentions.
- Sarah and Kenji may appear here (embeds are an allowed place), but only here and in the app ([[rule-no-sarah-kenji-in-presentations]]).

## Connects to
- This **governs** [[build-a-teachable-embed]]
- This **is paired with** [[rule-color-system]], [[rule-typography]]
- This **is checked by** [[hard-rules-checklist]]
