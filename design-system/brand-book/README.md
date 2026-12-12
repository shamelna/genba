Genba Ikigai is the visual and verbal system for Mark Forkun's book *Genba Ikigai — Leading to Serve* and the Genba Ikigai Foundations course (16 habits across four pillars), delivered with Kaizen Academy. It is dark-first: deep navy ground, one amber accent, a gold highlight, and the dusk cairn photograph as the hero surface.

## Principles

- **Dusk, not daylight.** Every surface starts on `deep`. Light grounds (`paper` theme) exist only for email, print and documents.
- **One accent.** `amber` marks the single most important thing: the top bar, the primary action, the eyebrow. `gold` is its quieter partner for highlights and completion. Never more than these two warm colours in a view.
- **Flat.** No gradients, 3D or text shadows in slides, Teachable embeds or illustrations. The photograph is the only non-flat element, and its overlays are flat navy fills. Shadows (`shadow-soft`, `shadow-card`, `shadow-gold`) are for app UI only.
- **The cairn is the symbol.** Small stones placed daily: the habits. The four-circle Ikigai Venn diagram is retired (8 Aug 2026) and never used.

## Colour

Use the brand core tokens by name: `deep`, `slate`, `light`, `amber`, `gold`, `white`, `gray`, `muted`, `green`, `blue`, `error`, `purple`. In components prefer the semantic layer, which adapts to the `paper` theme: `surface`, `surface-raised`, `border`, `border-control`, `text`, `text-secondary`, `text-muted`, `accent`, `on-accent`, `accent-ink`, `focus-ring`, `success`, `info-text`, `danger-text`.

- Text on `amber`, `gold` and `green` fills is `deep` (`on-accent`). White on amber fails (2.15:1).
- Amber as text: `accent-ink` (amber on dusk, `#B45309` on paper).
- `muted` is for placeholders, disabled states and control borders only; credits and captions use `gray`.
- On `slate`, `blue` and `error` text miss 4.5:1: use `info-text` and `danger-text`.
- Callouts use the dark fills `callout-green-bg`, `callout-blue-bg`, `callout-amber-bg` with header strips `header-green`, `header-blue`, `header-amber`.
- PDCA colours (`pdca-plan` blue, `pdca-do` green, `pdca-check` amber, `pdca-act` gold) appear only inside PDCA teaching, never as habit or pillar coding.
- `purple` belongs to marketing illustrations and charts, not UI.
- Status is never colour alone: pair `success` and `danger-text` with a word or icon.

## The photograph

`assets/Photography/dusk-cairn-on-water.jpg` is the brand's hero surface: a stone cairn on still water at dusk. Use it through `PhotoBackdrop`.

- Lay a flat navy overlay over it, always: `overlay-veil` (0.55) when the photo should lead, `overlay-scrim` (0.72) behind a headline block, `overlay-panel` (0.8) behind body copy.
- Keep the stones whole in the right third; set text on the left over sky and water. Never put text across the stones.
- On the veil: `white` and `gold` text at any size, `amber` at 24px+. `gray` needs `overlay-panel`.
- Logo on the photo: `logo-white-amber-capstone.png` only.
- One photograph per view. Don't tint it amber, flip it, or place it on `paper` grounds; on paper it sits inside a `deep` block.

## Typography

- **Georgia** (`display`) for headlines, titles and pull quotes: `display-xl`, `display`, `title`, `quote`, `pdca-letter`.
- **Trebuchet MS** (`slides`) for slide, video and print body: `slide-body`, `slide-eyebrow`, `slide-caption`; slide titles stay Georgia (`slide-title`, `slide-section`).
- **DM Sans** (`ui`, Google Fonts) for Teachable embeds and every web app: `heading`, `body`, `body-sm`, `label`, `button`, `embed-card-heading`, `embed-body`.
- **Cairo** (`arabic`) for Arabic captions and subtitles: `arabic-body`.
- DM Sans never appears in slides. Trebuchet MS never appears in embeds or apps. Georgia appears in embeds only for quotes and large display.
- Never Inter, Roboto, Arial, Calibri or Helvetica.
- Eyebrows and labels are uppercase with wide tracking (`slide-eyebrow` 0.15em, `label` 0.12em) in `accent-ink`.

## Layout, spacing, radius

- Spacing runs on a 4px base: `space-1` 4 · `space-2` 8 · `space-3` 12 · `space-4` 16 · `space-6` 24 · `space-8` 32 · `space-12` 48 · `space-16` 64. Cards pad `space-6`; embed cards `space-4`.
- Radii: `radius-md` (8px) for cards, buttons, inputs and callouts; `radius-sm` for chips and bars; `radius-lg` for app sheets and modals; `radius-pill` for status pills. Slides and image placeholders are square.
- Focus: 2px solid `focus-ring`, 2px offset, on every interactive element.

## Brand anchors (slides, video, Genba Ikigai social tiles)

Every slide carries all three (`BrandFrame`): the amber top bar (0.08 in), the gold L corner top-right, and the eyebrow `MODULE NAME — LESSON TOPIC` in `slide-eyebrow`. Slides run 10 to 15 per deck. Layout patterns A-G: title, content with header, two-column cards, 2x2 grid, pull quote, PDCA left bar, metric. Image placeholders use `ImagePlaceholder` followed by its labelled image prompt.

## Imagery and illustration

- Flat vector illustrations on `deep`, brand palette only, no people or faces, no clipart.
- Generate images for cycles, metaphors, flows and structures. Build tables, comparisons, habit cards, quotes and progress in code.
- Approved illustrations live in `assets/Illustrations/`. The cairn illustration replaces every Ikigai Venn.

## Iconography

27 line icons on one spec: 24 × 24, 2 px keyline, 1.75 stroke, round caps and joins, no fills, `currentColor` (`assets/Icons/` holds the amber-inked copies). Five come from the companion app (home, dashboard, journal, settings, admin); the rest extend the same grid: cairn, lesson, complete, lock, arrow-right, arrow-left, close, menu, info, alert, user, certificate, calendar, advisor, reflect, pdca, target, book, search, download, external, tribe.

- Inline the SVG or use the sprite (`<use href="gi-icons-sprite.svg#gi-lesson">`) so the icon takes `text` or `accent-ink`.
- In `<img>`, Canva, PowerPoint or Notion, use the amber copies.
- Status icons (`complete`, `alert`, `info`) always sit beside a word.
- No emoji as icons and no second icon library. A new icon is drawn on the same grid and stroke.

## Logos

One traced vector geometry, four colour variants. Use the SVGs in `assets/Logos/`.

- `genba-ikigai-mark-on-dark.svg`: white stones, amber capstone and band, gold dot. For `deep`, `slate`, the photograph, decks and video.
- `genba-ikigai-mark-on-light.svg`: navy stones, amber capstone, band and dot. For `paper`, email and print.
- `mono-white` and `mono-navy`: single-ink versions with no band.
- Below 48 px, use the compact mark (capstone and three stones only). The favicon and app icon are the compact mark on a `deep` tile.
- Lockups: `lockup-horizontal` for headers, email signatures and slide footers; `lockup-stacked` for square tiles, certificates and title slides. The wordmark is outlined, so no font is needed.
- Clear space is the capstone's height on every side. Never stretch, recolour outside the four variants, outline or add effects.
- `kaizen-academy-logo-round.png` is the partner mark: beside the lockup, smaller, never inside it or recoloured.

## Voice

- Mark Forkun is always third person: "Mark Forkun wrote…", "his book…". Spell it Forkun.
- Short declarative anchors close sections ("No Hansei, no Kaizen."). Genba and Sensei are capitalised. Say "habit", not "behaviour pattern".
- Never: leverage, synergies, scalable, "best practice" (except the Habit 16 title), "drive results", "unpack", "In today's fast-changing world".
- Quotes come only from the book's approved list, e.g. "When we work, we do not just make, we become."
- Footer credit is only "Genba Ikigai — Leading to Serve | Mark Forkun" or "Genba Ikigai Foundations | Mark Forkun". No AI, tool, platform or Yokoten Publications mentions; no prices in evergreen content.
- Sarah and Kenji appear only in Teachable embeds, case study files and the app, never in presentations or marketing.
- Marketing posts default to Kaizen Academy branding; apply this system to course-specific creative on request.
