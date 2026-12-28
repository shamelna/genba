---
type: workflow
title: Build a slide deck (PPTX)
source: Project instructions (user statement), Oct 2026 Slide Design; FOUNDATION_SPECIFICATIONS_v2.md
status: current
updated: 2026-10-03
aliases: [make a presentation, PPTX, slides]
---

# Build a slide deck (PPTX)

**Inputs:** lesson topic, habit or module, approved plan.
**Output:** a PPTX of 10-15 slides with full narration in notes, saved and presented. Image prompts delivered immediately after the slide code where a placeholder is used.

1. Read the plan and [[sixteen-habits]] node for exact names.
2. Choose layout patterns A-G ([[rule-slide-design]]). Title slide uses Pattern A; PDCA slides use Pattern F; the lesson skeleton is problem, habit defined, at the Genba, without the habit, daily practice, a pull quote, the one question. Do not exceed 15 slides.
3. Add the three brand anchors to every slide, exact hexes and fonts ([[rule-color-system]], [[rule-typography]]). Footer text only the approved credit.
4. Slide background (standing rule, set 28 Dec 2026): every slide sits on the dusk-cairn photo baked at 10% opacity over the deep navy #0F172A — source `design-system/imagery/photography/dusk-cairn-on-water-landscape.png` (landscape crop of `dusk-cairn-on-water.jpg`), baked once per deck (e.g. `promo/webinar-deck/_bake_bg.py`) to a 1920×1080 PNG placed full-bleed under all content. Never ship a flat navy background.
5. Where a concept is better as an image (cycle, metaphor, flow), first check `design-system/imagery/illustrations/` (inverted-pyramid, four-pillars, pdca-cycle, book-cover) and `design-system/icons/svg/` (27 gi-* icons — replace `currentColor` with a brand hex, embed as SVG or rasterise); only then place the #1E293B placeholder and follow with a prompt ([[write-image-prompt]]).
5. Write full spoken notes for every slide ([[write-narration-script]]).
6. Never name Sarah or Kenji, never mention the publisher, never mention tools. Pull quote attribution in third person.
7. Render to PDF and inspect each slide; run [[hard-rules-checklist]].

## Connects to
- This **follows** [[rule-slide-design]], [[rule-slide-count-and-narration]], [[rule-no-sarah-kenji-in-presentations]], [[rule-no-yokoten-publications]], [[rule-no-ai-or-tool-attribution]]
- This **uses** [[pptxgenjs]], [[write-image-prompt]], [[write-narration-script]]
- This **reads** [[sixteen-habits]], [[book-pull-quotes]]
