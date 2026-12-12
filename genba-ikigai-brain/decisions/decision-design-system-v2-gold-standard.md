---
type: decision
title: Design system v2 is the gold standard for Genba Ikigai
source: Ahmed, 2026-11-13 (genba-ikigai-design-system-v2.zip)
status: current
updated: 2026-11-13
---

# Design system v2 is the gold standard for Genba Ikigai

The v2 package at `design-system/` ([[design-system-v2-package]]) is the canonical authority for every Genba Ikigai surface: slides, Teachable embeds, companion app, progress dashboard, assessment app, landing pages, video, social tiles, email and print.

Precedence:

1. `design-system/brand-book/` + `design-system/tokens/tokens.json` — canonical.
2. Brain rules ([[rule-color-system]], [[rule-typography]], [[rule-slide-design]]) — kept in sync with it.
3. Everything older (`design-system/reference/`, `genba-ikigai-brain/raw/` specs, archive docs, app stylesheets) — reference only where it does not conflict.

Resolution rule where older sources disagree with v2: v2 wins, per `design-system/brand-book/audit.md`, which documents all 17 resolved contradictions. The four-circle Venn stays retired ([[decision-retire-four-circle-venn]]).

Pending app/storage changes the audit flagged are in [[ops-design-system-v2-gaps]] — they are adoption gaps, not new decisions.

## Connects to
- This **establishes** [[design-system-v2-package]] as canonical
- This **resolves** discrepancies in [[known-discrepancies]] rows 24-31
- This **supersedes** conflicting colour, font, logo and icon guidance in older sources
