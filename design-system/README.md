# Genba Ikigai design system

Version 2, 13 November 2026. Dark navy, one amber accent, the cairn, and the dusk cairn photograph.

## Start here

1. `brand-book/README.md` — the rules: colour, the photograph, type, spacing, anchors, voice.
2. `brand-book/logo-and-icon-system.md` — which logo, which icon, which file.
3. `brand-book/audit.md` — contradictions found across the old sources and how each was resolved.

## Folders

| Folder | Contents |
|---|---|
| `tokens/` | `tokens.json` (source of truth), `tokens.css` (CSS variables, `dusk` and `paper` themes, type classes), `tailwind.preset.js` |
| `components/` | `bundle.css` plus a guideline and HTML preview per component: Button, Card, Callout, BrandFrame, PullQuote, PdcaBadge, ProgressBar, PhotoBackdrop, ImagePlaceholder, Cover |
| `logo/svg/` | Vector mark, compact mark, horizontal and stacked lockups, wordmark, each in `on-dark`, `on-light`, `mono-white`, `mono-navy` |
| `logo/png/` | PNG exports of every SVG |
| `logo/png-source-masters/` | The original raster logos the vectors were traced from, plus the Kaizen Academy partner logo |
| `icons/` | 27 line icons: `svg/` (currentColor), `svg-amber/` (for `<img>`, Canva, PowerPoint), `gi-icons-sprite.svg` |
| `app-icons/` | favicon (svg, ico), Apple touch icon, PWA icons, `site.webmanifest` |
| `imagery/` | The dusk cairn photograph, approved illustrations, QR codes |
| `reference/` | The original rules, decisions, workflows, specs and code token files, unchanged |
| `_retired/` | Off-brand and superseded files, with reasons |
| `brand-sheet.html` | Open in a browser: every logo and icon on one page |

## Use in an app

```html
<link rel="stylesheet" href="tokens/tokens.css">
<link rel="stylesheet" href="components/bundle.css">
<html data-theme="dusk">   <!-- or "paper" for email/print views -->
```

Then use token names, never hex: `background: var(--surface); color: var(--text);`.
