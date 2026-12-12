---
type: source
title: Genba Ikigai design system v2 (design-system/ package)
source: genba-ikigai-design-system-v2.zip, installed at workspace root design-system/, 2026-11-13
status: current
updated: 2026-11-13
aliases: [design system v2, gold standard, tokens.json, brand book]
---

# Genba Ikigai design system v2 (design-system/ package)

The gold standard for everything Genba Ikigai visual: the single source that resolves every prior colour, font, logo and icon contradiction. Lives at `design-system/` in the workspace root, kept intact exactly as delivered.

Entry points, in order:

1. `design-system/brand-book/README.md` — the rules: colour, the dusk photograph, type, spacing, brand anchors, voice.
2. `design-system/brand-book/logo-and-icon-system.md` — which logo file and which icon, where.
3. `design-system/brand-book/audit.md` — the 17 contradictions found across old sources and how each was resolved.
4. `design-system/tokens/tokens.json` — machine-readable source of truth. `tokens.css` (CSS variables, `dusk` and `paper` themes) and `tailwind.preset.js` are generated from it.

Key folders: `tokens/` (design tokens), `components/` (`bundle.css` + guideline and preview per component: Button, Card, Callout, BrandFrame, PullQuote, PdcaBadge, ProgressBar, PhotoBackdrop, ImagePlaceholder, Cover), `logo/svg` + `logo/png` (traced vector mark, compact mark, lockups, wordmark in four colourways), `logo/png-source-masters/` (original raster logos), `icons/` (27 line icons: currentColor SVG, amber copies, sprite), `app-icons/` (favicon, Apple touch, PWA icons, manifest), `imagery/` (dusk cairn photograph, approved illustrations, QR codes), `brand-sheet.html` (all marks on one page).

`design-system/reference/` holds the original rules, decisions, workflows, specs and code token files unchanged — superseded by the top level where they disagree. `design-system/_retired/` keeps off-brand and superseded files with reasons.

Rule of use: token names, never hex. `background: var(--surface); color: var(--text);`. Web pages load `tokens/tokens.css` + `components/bundle.css` with `<html data-theme="dusk">` (or `paper` for email/print).

Where this conflicts with [[color-system-file]], [[foundation-specifications-v2]], [[marketing-resources-sheet]] or any app stylesheet, this package wins. Open migration work is tracked in [[ops-design-system-v2-gaps]].

## Connects to
- This **supersedes** [[color-system-file]], the design sections of [[foundation-specifications-v2]]
- This **is governed by** [[decision-design-system-v2-gold-standard]]
- This **governs** [[rule-color-system]], [[rule-typography]], [[rule-slide-design]], [[brand-and-image-assets]], [[cairn-brand-symbol]]
- This **tracks gaps in** [[ops-design-system-v2-gaps]]
- This **is applied by** [[companion-app]], [[progress-dashboard]], [[assessment-app]], [[course-landing-pages]], [[teachable]], [[pptxgenjs]]
