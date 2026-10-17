---
type: tool
title: pptxgenjs (slide deck generation)
source: Project memory notes (tools-and-technical-notes, ways-of-working); FOUNDATION_SPECIFICATIONS_v2.md
status: current
updated: 2026-10-03
aliases: []
---

# pptxgenjs (slide deck generation)

Used to build the branded PPTX decks (code samples for the brand anchors are in [[rule-slide-design]]). QA: convert PPTX to PDF with LibreOffice and inspect. See [[build-a-slide-deck]]. Slide size is 10 by 5.625 inches (the brand anchor coordinates assume that canvas). Fonts must be Georgia and Trebuchet MS only, and speaker notes carry the narration. Install through npm; inspect each rendered slide image before delivery.

## Connects to
- This **builds** [[build-a-slide-deck]]
