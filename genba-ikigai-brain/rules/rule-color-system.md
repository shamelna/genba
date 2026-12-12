---
type: rule
title: Genba Ikigai colour system (tokens.json is source of truth)
source: design-system/tokens/tokens.json + design-system/brand-book/README.md (v2, 2026-11-13); supersedes colour guidance in older specs
status: current
updated: 2026-11-13
aliases: [hex codes, palette, brand colours, design tokens]
---

# Genba Ikigai colour system (tokens.json is source of truth)

Use token names, never raw hex in new work. `design-system/tokens/tokens.json` is the source of truth; `tokens.css` exposes them as CSS variables under `dusk` (default) and `paper` (email/print) themes. Dark-first: every surface starts on `deep`; `paper` exists only for email, print and documents.

Brand core:

| Token | Hex | Use |
|---|---|---|
| deep | #0F172A | main background (ink on paper) |
| slate | #1E293B | cards, panels, image placeholders |
| light | #334155 | hairline dividers only — never control borders or text |
| amber | #F59E0B | the one accent: top bar, eyebrows, primary buttons, focus ring |
| gold | #FCD34D | secondary highlight: corner accent, 100% complete, capstone glow |
| white | #FFFFFF | primary text on dark and on the photo |
| gray | #94A3B8 | secondary text, subtitles, footer credits |
| muted | #64748B | placeholders, disabled states, control borders only — not readable text |
| green | #10B981 | success / completed |
| blue | #3B82F6 | info; PDCA Plan |
| error | #EF4444 | errors, sparingly |
| purple | #8B5CF6 | marketing illustrations and charts only, never UI |

Semantic layer (theme-aware — prefer these in components): `surface`, `surface-raised`, `border`, `border-control`, `text`, `text-secondary`, `text-muted`, `accent`, `on-accent`, `accent-ink`, `focus-ring`, `success`, `info-text`, `danger-text`.

Hard rules:

- Text ON amber/gold/green fills is `deep` (`on-accent`). White on amber fails (2.15:1).
- Amber as text is `accent-ink`: `#F59E0B` on dusk, `#B45309` on paper (amber text fails on white).
- `blue` and `error` as text miss 4.5:1 on `slate` — use `info-text` and `danger-text` there.
- Status is never colour alone: pair `success` / `danger-text` with a word or icon.
- Callout fills: `callout-green-bg #0D2418` (text `#6EE7B7`), `callout-blue-bg #1A2744`, `callout-amber-bg #2A1A05` (text `#FDE68A`); header strips `header-green #065F46`, `header-blue #1E3A8A`, `header-amber #78350F` with white text.
- PDCA colours (`pdca-plan` blue, `pdca-do` green, `pdca-check` amber, `pdca-act` gold) only inside PDCA teaching — never habit or pillar coding.
- Flat everywhere. No gradients or shadows in slides, embeds or illustrations; `shadow-*` tokens are app-UI only. The only non-flat element is the dusk photograph under flat navy overlays (`overlay-veil` 0.55 / `overlay-scrim` 0.72 / `overlay-panel` 0.8).
- Retired names: `horizon` and `teal` no longer exist (were three different values across sources); `gi-*` palette names in the companion app are pre-v2.

Marketing posts default to standard Kaizen Academy style unless the Genba Ikigai style is requested ([[decision-marketing-default-style]]).

## Connects to
- This **is defined by** [[design-system-v2-package]] under [[decision-design-system-v2-gold-standard]]
- This **governs** [[build-a-slide-deck]], [[build-a-teachable-embed]], [[write-image-prompt]]
- This **is paired with** [[rule-typography]], [[rule-slide-design]]
- This **is checked by** [[hard-rules-checklist]]
- This **supersedes the colour parts of** [[color-system-file]], [[foundation-specifications-v2]]
