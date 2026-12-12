---
type: asset
title: Brand and image assets (summary)
source: design-system/ package (v2, 2026-11-13); GENBA_IKIGAI_MARKETING_RESOURCES.md §4; FIREBASE_IMAGE_LINKS.md
status: current
updated: 2026-11-13
aliases: [logos, images, Firebase image links]
---

# Brand and image assets (summary)

Canonical assets now live in the v2 package ([[design-system-v2-package]]) at `design-system/`:

- **Logos** — `logo/svg/`: one traced cairn geometry in four colourways (`on-dark` white stones for dark grounds/decks/video, `on-light` navy stones for paper/email/print, `mono-white`, `mono-navy`), as full mark (48px+), compact mark (below 48px), horizontal and stacked lockups, and wordmark. PNG exports in `logo/png/`; raster masters in `logo/png-source-masters/`. Below 48px use the compact mark; clear space = capstone height.
- **Icons** — `icons/`: 27 line icons on one grid (24px, 2px keyline, 1.75 stroke, round caps, currentColor) in `svg/`, amber copies in `svg-amber/` for img/Canva/PowerPoint/Notion, and `gi-icons-sprite.svg`.
- **App icons** — `app-icons/`: favicon.svg/.ico, apple-touch-icon, PWA icons, maskable, site.webmanifest — compact mark on `deep` tile.
- **Imagery** — `imagery/photography/dusk-cairn-on-water.jpg` (hero photo, always under flat navy overlay tokens), `imagery/illustrations/` (cairn illustration, four pillars, inverted pyramid, PDCA cycle, book cover), `imagery/qr/`.
- **Kaizen Academy round logo** — partner mark only: beside the lockup, smaller, never inside it or recoloured.

Still hosted (unchanged): companion app domain and Firebase Storage Genba/ folder hold the photography and per-module image sets — Mark Forkun portrait variants, book mockups, hero images, leader-walking-floor, per-module illustration sets. Exact URLs in [[firebase-image-links]]; hashed app filenames change with each deploy.

Retired (see `design-system/_retired/`): the four-circle Venn (incl. the mislabelled `genba-ikigai-icon-mark.png` in Storage), the light-blue/red house diagram (`ikigai-symbol.png`), the turquoise/terracotta `app-logo.svg`/`favicon.svg`, the grey 3D-stones `App Logo.png`/`fav icon.png`, the Kaizen Solves lockup, and the Vite starter sprite. `kenji.png` and `Sarah.png` only in Teachable and case study code, never presentations.

## Connects to
- This **is hosted on** [[firebase]], [[companion-app]]
- This **is superseded-in-part by** [[design-system-v2-package]] for logos, icons and app icons
- This **includes** [[cairn-brand-symbol]]
- This **is restricted by** [[rule-no-sarah-kenji-in-presentations]]
- This **is listed in** [[firebase-image-links]]
- This **is indexed in** [[foundation-onedrive-library]]
