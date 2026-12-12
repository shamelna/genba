---
type: ops
title: Design system v2 — adoption gaps
source: design-system/brand-book/audit.md, verified against workspace code 2026-11-13; code migration executed 2026-11-13
status: current
updated: 2026-11-13
aliases: [design gaps, brand migration, v2 gaps]
---

# Design system v2 — adoption gaps

Where live code and storage diverged from the gold standard ([[design-system-v2-package]]) and what was done. Code migration ran 2026-11-13: companion app, progress dashboard, assessment app, 16-habits-motion and both brand.json files are now on canonical tokens. **Open** items need a human decision or manual console action.

## Code gaps — done 2026-11-13

| # | Surface | Was | Fix applied |
|---|---|---|---|
| 1 | Companion app | Divergent `gi-*` palette (#1C2B3A, #FFD559, teal/ember) | `tailwind.config.js` now loads `tailwind.preset.js`; all `gi-*`/`surface-*` utilities repointed to canonical hexes; 389 hex + 182 rgba() values swept across `src/` |
| 2 | Companion app | Body font Inter | DM Sans everywhere (`index.html` font link, `tailwind.config.js` sans stack, `src/index.css` body, `HabitsHouse.jsx`) |
| 3 | Progress dashboard | Body font Trebuchet MS | `theme.js` + `index.css` → DM Sans stack |
| 4 | Assessment app | Empty Tailwind theme, no tokens | Preset + `tokens.css` import + DM Sans/Georgia stacks + app-icons + manifest |
| 5 | 16-habits-motion | `gold`=amber, `teal`=green, `horizon`=gray, `text`=#F8FAFC | `theme.ts` rewritten with canonical keys; all 46 `C.*` usages renamed |
| 6 | Motion + reels | `fonts.ttf` → arial.ttf; `text` #F8FAFC | Both `brand.json` → trebuc.ttf/trebucbd.ttf, `text` #FFFFFF, guideline source → design-system v2 |
| 7 | Companion app | `gi-gradient`, `gi-slider`, gradient CSS icons, inline gradients | Gradient defs removed; all decorative gradients flattened (progress bars: completed=#FCD34D, in-progress=#F59E0B); hard-stop slider fills kept (flat technique) |
| 8 | Companion app | Gold focus ring; muted section labels | Focus ring → `var(--focus-ring)` amber; `.gi-label` → accent-ink; buttons amber + deep text (`on-accent`) |
| 9 | Companion app | CSS-drawn icons + PNG/JPG icon files | Icon classes rewritten as mask-image on `/icons/gi-*.svg` (27-icon set in `public/icons/`); `src/assets/icons/` deleted; `vite.svg`/`react.svg` starter files deleted |

## Asset gaps

| # | Surface | Gap | Status |
|---|---|---|---|
| 10 | `public/` | Off-brand favicons/app icons | **Done** — `app-icons/` deployed to `public/` and `assessment-app/public/`; `app-logo.png` overwritten with canonical compact mark (keeps live URL working); `index.html` + assessment `index.html` updated |
| 11 | `public/` | `ks-lockup-light.svg` (Kaizen Solves) + `icons.svg` (Vite sprite) | `icons.svg` deleted. **`ks-lockup-light.svg` kept — it is a deliberate "Brought to you by Kaizen Solves" partner credit on Login.jsx, not a stray file. Confirm with Ahmed whether that attribution stays** |
| 12 | Repo | Duplicate logo/image files | **Done** — motion `logo.png`, `public/app-logo.png` canonical; `public/Genba Ikigai.png` bytes swapped Venn → cairn illustration; `public/PDCA.png` verified already canonical |
| 13 | Firebase Storage (`image-upload-ka` bucket, `Genba/` folder) | `Genba/Genba Ikigai.png` was the retired Venn; `Genba/ikigai.png` the off-palette house; `Genba/Ikigai info graph square.png` a greyscale house variant | **Done 2026-11-13** — all three objects overwritten in place (Venn → cairn illustration, house → canonical mark on-light, infographic → cairn illustration). Same names + same download tokens, so all live URLs keep working |
| 14 | Firebase Storage + asset notes | `Genba/logo.png` was non-canonical navy-stones mark labelled "for dark backgrounds" (~1.3:1, invisible) | **Done** — object overwritten with canonical `mark-on-dark` (white stones + amber capstone), token preserved; brain notes corrected |
| 15 | All apps/templates | PNG logo variants drift | **Done in code** — apps now reference `design-system` SVG/PNG exports; any remaining embeds using old hosted PNGs inherit fix from #12/#13 |

## Spec / doc gaps — open

| # | Where | Gap | Fix |
|---|---|---|---|
| 16 | `color-system.txt` (raw spec) | White-on-amber (2.15:1), "all text AA" claim, muted credits, gold=success | Superseded — raw kept as reference; canonical in `tokens.json` + [[rule-color-system]] |
| 17 | Teachable embeds | `muted` footer credits (3.75:1); any white-on-amber buttons | On next embed rebuild: credits → `gray`, buttons → `accent` + `on-accent` |
| 18 | Photography | `dusk-cairn-on-water.jpg` is 844×1172 — soft as desktop hero; no 16:9 crop; licence unrecorded | Source 2400px+ original, commission 16:9 extension, record licence |
| 19 | Brand confirmations | Clear-space/min-size values proposed not confirmed; case-study card colours (Kenji vs Sarah) disagree between sources | Confirm with Mark; verify cards against live `CaseStudyModal` ([[known-discrepancies]] #21) |
| 20 | Video fonts | Georgia/Trebuchet are Microsoft system fonts — video/PDF embed licence unconfirmed | Check licence or standardise video on DM Sans |

## Connects to
- This **tracks adoption of** [[design-system-v2-package]], established by [[decision-design-system-v2-gold-standard]]
- This **affects** [[companion-app]], [[progress-dashboard]], [[assessment-app]], [[course-landing-pages]], [[firebase]], [[teachable]]
