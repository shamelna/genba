# Audit and recommendations

Review of the design-system package (rules, specs, six code token files, brand assets) and the second-brain zip, 13 Nov 2026. Each contradiction lists what this system now treats as canonical. Items marked **Action** need a change outside this system.

## Contradictions found

| # | Topic | Conflict | Resolved here as | Action |
|---|---|---|---|---|
| 1 | Two different palettes | The companion web app (`web/tailwind.config.js`, `index.css`) uses a separate palette: `gi-deep #1C2B3A`, `gi-slate #2E4156`, `gi-gold #FFD559`, `gi-teal #4AB3A0`, `gi-ember #C0392B`. Every other source (colour rule, progress app, motion theme, brand.json files) uses `#0F172A` / `#1E293B` / `#F59E0B` / `#FCD34D`. | The majority palette is canonical. | **Action:** migrate the companion app's Tailwind colours to these tokens; it is the only surface off-brand. |
| 2 | One name, three values | `horizon` is amber `#F59E0B` in the colour file, `#7A9BB0` in the companion app, and `#94A3B8` in the motion theme. `gold` is `#FCD34D` in the rule, `#FFD559` in the app, and `#F59E0B` (amber) in the motion theme; `teal` is `#4AB3A0` in the app and `#10B981` in motion. | `horizon` and `teal` are retired as names. `amber`, `gold`, `green` mean one value each. | **Action:** rename keys in `16-habits-motion/theme.ts` (`gold`→`amber`, `gold2`→`gold`, `teal`→`green`, `horizon`→`gray`). |
| 3 | Banned font in production | Rules ban Inter; the companion app's body font is Inter. The progress app sets Trebuchet MS for body. Embeds use DM Sans. | Web apps and embeds: DM Sans + Georgia. Slides, video, print: Trebuchet MS + Georgia. | **Action:** swap Inter for DM Sans in the companion app; switch the progress app body to DM Sans. |
| 4 | Button text fails contrast | `color-system.txt` sets white text on amber buttons and nav (2.15:1, fails WCAG AA). The companion app already uses navy on gold. | `on-accent` (= `deep`) on amber, 8.3:1. | **Action:** fix `.gi-button-primary` and `.nav-active` wherever the colour-file CSS was copied. |
| 5 | "All text meets WCAG AA" | The colour file claims this, but `muted #64748B` (3.75:1 on deep, 3.1:1 on slate) is specified for footer credits, and `blue` / `error` miss 4.5:1 on slate. | `muted` limited to placeholders, disabled states and borders; credits use `gray`; added `info-text` and `danger-text`. | Update the rule page and footer embeds. |
| 6 | Success colour | Colour file: gold = "success states" and amber = warning; the rule and apps use green for success and amber as the primary accent. | Success = `green`; gold = highlight / 100% complete; warning shares amber, so always add an icon and word. | Update `color-system.txt`. |
| 7 | Radius | Colour file cards `8px`; companion app `rounded-gi 12px`. | `radius-md 8px` for cards and buttons; `radius-lg 12px` for sheets and modals only. | |
| 8 | White | `#FFFFFF` in rules and apps; `#F8FAFC` in the motion and brand.json files; `#F4F7FA` in the companion app. | `white` = `#FFFFFF`. | Align the motion `text` value. |
| 9 | Gradients | Rules ban gradients; the companion app ships `gi-gradient`, `gi-slider`, and gradient-filled CSS icons; the colour file lists gradients as "brand extensions". | Flat everywhere. The only texture is the photograph under flat overlays. | **Action:** remove `gi-gradient` and the gradient CSS icons. |
| 10 | Mislabelled logo | `remote/genba-ikigai-icon-mark.png` is the retired four-circle Ikigai Venn, not an icon mark. `remote/ikigai-symbol.png` is a light-blue and red house diagram that matches neither palette. | Neither is in this system. | **Action:** rename or delete both in Firebase Storage so nobody picks the Venn by name. |
| 11 | Off-brand app icons | `public/app-logo.svg` and `favicon.svg` draw turquoise, terracotta and grey blocks; `App Logo.png` is grey 3D stones. None match the cairn logo. | Use `logo-all-white-monochrome.png` (dark grounds) for favicon and app icon. | **Action:** regenerate favicon and PWA icons from the cairn logo. |
| 12 | Foreign files in the package | `public/ks-lockup-light.svg` is a Kaizen Solves lockup (red kanji tile); `public/icons.svg` is a Vite starter sprite (Bluesky, GitHub, Discord). | Excluded. | Remove from the Genba repos. |
| 13 | Font files for video | Motion and reels brand.json point `ttf` at `C:/Windows/Fonts/arial.ttf` while banning Arial in the same brand. | Arial excluded. | **Action:** point the renderer at Trebuchet MS / Georgia files, or DM Sans TTFs from Google Fonts. |
| 14 | Duplicate logo files | `16-habits-motion-brand/logo.png` is the same mark as `logo-white-amber-capstone.png`; `Genba Ikigai.png` and `PDCA.png` exist in both `public/` and `assets/Images/`. | One copy each here. | Deduplicate the repo. |
| 15 | Assessment app | Ships with an empty Tailwind theme and no brand tokens. | Should consume these tokens. | **Action:** add the token CSS to the assessment app. |
| 16 | Logo for dark grounds | Asset notes call the full-colour PNG (navy stones) the logo "for dark backgrounds"; its navy stones measure about 1.3:1 on `deep` and disappear. | `on-dark` (white stones) on dark; navy stones only on light. | Correct the asset notes in Firebase and the second brain. |
| 17 | Logo variants drift | The four PNG variants differ: the amber band and stone highlight appear in only two; the dot is gold, white or navy; the capstone amber varies (`#E4912A` to `#F59E0B`). | One traced SVG geometry with four fixed colourways (`logo-and-icon-system`). | Replace PNG logos in apps and templates with the SVGs. |

## Enhancements made in this system

- **The dusk photograph as the hero surface**, with three flat navy overlay tokens tested against the brightest pixel of the image (`overlay-veil`, `overlay-scrim`, `overlay-panel`) and a `PhotoBackdrop` component with crop and text-placement rules.
- **A semantic token layer** (`surface`, `text`, `accent`, `on-accent`, `accent-ink`, `focus-ring`…) on top of the brand core, so apps stop hard-coding hex.
- **A `paper` theme** for email and print, where amber text darkens to `#B45309` to stay readable and the dark-on-light logo applies.
- **One type map per medium**, closing the Inter / Trebuchet / DM Sans overlap.
- **A defined focus ring** and contrast notes on every text token.
- A single logo geometry (traced SVG) in four colourways, plus compact mark, lockups, favicon and app icons.
- A 27-icon line set on the companion app's grid and stroke, as SVG, amber copies and a sprite.

## Recommended next steps

1. **Photograph resolution.** The supplied photo is 844 × 1172 px (48 KB). That works for mobile, story tiles and the book's portrait formats, but it will look soft as a full-bleed desktop hero. Source the original at 2400 px+ on the long edge, and commission a 16:9 extension (same scene, wider water and sky to the left) so landscape heroes and slides can keep the stones whole.
2. **A photo licence record.** Note where the photograph came from and its licence beside the asset before it goes into paid ads.
3. **Vector logos.** Done: the cairn is traced to SVG, with a compact mark, lockups, favicon and app icons. Check the trace against the original artwork file if one exists, and keep that as the master.
4. **Clear space and minimum size** were not defined in any source. This system proposes capstone height and 48 px (full mark) / 16 px (compact); confirm with Mark.
5. **Case study card colours** (Kenji vs Sarah) disagree between two sources; confirm against the live `CaseStudyModal` before any embed rebuild.
6. **Colour-blind safety.** Success `green` and error red differ mostly by hue. Every status here already carries a word or icon; keep that rule in the companion app.
7. **Font licensing for video.** Georgia and Trebuchet MS are Microsoft system fonts; check the licence covers embedding in rendered video and PDFs, or standardise video on DM Sans.
