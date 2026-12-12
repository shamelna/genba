# Logo and icon system

One traced vector geometry drives every logo file; one grid and stroke drive every icon. Nothing is redrawn per file, so all variants match.

## The mark

The cairn: an amber capstone on three stones, an amber band on the third stone, a gold dot and a ground line. Traced from the master PNG `logo-genba-ikigai-color.png` into seven shapes (`stone1` capstone, `stone2`, `highlight`, `stone3`, `band`, `stone4` with ground line, `dot`). Every variant below reuses those exact paths and only swaps fills.

| Variant | Stones | Highlight | Capstone + band | Dot | Use on |
|---|---|---|---|---|---|
| `on-dark` | `#FFFFFF` | `#E2E8F0` | `#F59E0B` | `#FCD34D` | `deep`, `slate`, the photograph, video, decks |
| `on-light` | `#1E293B` | `#334155` | `#F59E0B` | `#F59E0B` | `paper`, white, email, print |
| `mono-white` | `#FFFFFF` | — | `#FFFFFF` (no band) | `#FFFFFF` | single-ink on dark, embossing, watermarks |
| `mono-navy` | `#0F172A` | — | `#0F172A` (no band) | `#0F172A` | single-ink print, stamps, fax-grade output |

The dot is amber on light grounds because gold on white is near invisible (1.6:1).

## Files (`logo/svg/`)

- `genba-ikigai-mark-<variant>.svg` — the full mark. Use at 48 px tall and above.
- `genba-ikigai-mark-compact-<variant>.svg` — capstone and three stones only (no band, highlight, dot or ground line). Use below 48 px: favicons, app bars, avatars.
- `genba-ikigai-lockup-horizontal-<variant>.svg` — mark + "Genba Ikigai" + "LEADING TO SERVE". Default for headers, email signatures, slide footers.
- `genba-ikigai-lockup-stacked-<variant>.svg` — the same, centred. For square tiles, certificates, title slides.
- `genba-ikigai-wordmark-<variant>.svg` — the name alone, when the mark is already on the page.

The wordmark is outlined from Gelasio Bold (an open-licence face metric-compatible with Georgia) and the tagline from DM Sans Medium, tracked. Outlined text renders identically everywhere, with no font install. PNG exports of every SVG are in `logo/png/`; the original raster masters are in `logo/png-source-masters/`.

## Rules

- Clear space: at least the capstone's height on every side. Minimum size: full mark 48 px tall, compact mark 16 px.
- Never recolour beyond the four variants, stretch, rotate, outline, add shadows or place the full-colour mark on a busy area of the photograph (use `on-dark` over `overlay-veil`).
- Kaizen Academy's round logo sits beside the lockup as a partner mark, smaller, separated by clear space, never inside the lockup.

## App icons (`app-icons/`)

`favicon.svg` (32 grid, compact mark on a `deep` rounded tile), `favicon.ico` (16/32/48), `apple-touch-icon.png` (180), `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (mark inside the 80% safe zone), `app-icon.svg`, and `site.webmanifest`. Drop the folder into each app's `public/` and replace the old turquoise/terracotta `app-logo.svg` and `favicon.svg`.

```html
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="theme-color" content="#0F172A">
```

## Icons (`icons/`)

27 line icons, one spec:

- 24 × 24 viewBox, live area 2-22 (2 px keyline), stroke 1.75, round caps and joins, no fills, `stroke="currentColor"`.
- Size at 16, 20, 24 or 32 px; keep the 1.75 stroke (`vector-effect` not needed at these sizes).
- Colour by context: `text` for navigation, `accent-ink` for active and links, `success` / `danger-text` for states, always with a word.

| Set | Icons |
|---|---|
| From the companion app (kept as drawn) | home, dashboard, journal, settings, admin |
| Added to cover the course apps | cairn, lesson, complete, lock, arrow-right, arrow-left, close, menu, info, alert, user, certificate, calendar, advisor, reflect, pdca, target, book, search, download, external, tribe |

Formats:

- `icons/svg/gi-<name>.svg` — `currentColor`, for inline use and React (`svgr`).
- `icons/svg-amber/gi-<name>.svg` — the same in `#F59E0B`, for `<img>` tags, Canva, PowerPoint and Notion, where `currentColor` can't be inherited.
- `icons/gi-icons-sprite.svg` — every icon as a `<symbol id="gi-<name>">`:

```html
<svg width="24" height="24" style="color: var(--accent-ink)"><use href="/gi-icons-sprite.svg#gi-lesson"/></svg>
```

No emoji as icons. No other icon libraries mixed in; if a new icon is needed, draw it on the same grid and stroke and add it to all three formats.
