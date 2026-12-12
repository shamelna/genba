---
type: rule
title: Slide design standards (brand anchors and patterns)
source: design-system/components/BrandFrame + brand-book/README.md (v2, 2026-11-13); FOUNDATION_SPECIFICATIONS_v2.md Slide Design Standards; PI Slide Design section
status: current
updated: 2026-11-13
aliases: [amber bar, corner accent, eyebrow label]
---

# Slide design standards (brand anchors and patterns)

Every slide carries three brand anchors, no exceptions:
1. Amber top bar: x 0, y 0, w 10, h 0.08 inch, #F59E0B.
2. Gold corner accent, top-right: bar x 8.8, y 0, w 1.2, h 0.07 plus bar x 9.93, y 0, w 0.07, h 1.1, both #FCD34D.
3. Eyebrow label: x 0.5, y 0.18, w 9, h 0.28; 9pt Trebuchet MS bold amber uppercase, charSpacing 4, text "MODULE NAME — LESSON TOPIC".

Never: gradients, 3D effects, drop shadows on text, stock-style clipart, people or faces in illustration.

Layout patterns: A title (left amber bar, Georgia title y 0.95), B content with header (title y 0.55, content from y 1.9), C two-column cards (x 0.4 and 5.3, w 4.3), D 2x2 grid (rows y 1.65 and 3.35), E pull quote (amber left bar), F left-bar PDCA style (bar w 0.5, big letter), G metric slide.

Image placeholders: a rectangle filled #1E293B with amber 1.5pt border and the label "[IMAGE PLACEHOLDER — see Gemini prompt below]", followed immediately by a labelled image prompt ([[write-image-prompt]]) with placement x, y, w, h.

Use generated images for cycles, metaphors, flows, structures. Build in code: tables, comparisons, habit cards, quote blocks, progress indicators.

The canonical implementation of these anchors is the `BrandFrame` component in `design-system/components/` ([[design-system-v2-package]]); measurements above and BrandFrame agree.

## Connects to
- This **is defined by** [[design-system-v2-package]] under [[decision-design-system-v2-gold-standard]]
- This **governs** [[build-a-slide-deck]]
- This **is paired with** [[rule-color-system]], [[rule-typography]]
- This **is checked by** [[hard-rules-checklist]]
