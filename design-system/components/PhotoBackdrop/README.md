# PhotoBackdrop

The brand's hero surface: the dusk cairn photograph (`assets/Photography/dusk-cairn-on-water.jpg`) full-bleed under a flat navy overlay.

- **Consumer provides:** the container size and the content that sits on it (eyebrow, headline, one line, one action).
- Markup: `<section class="gi-photo">` with `<img class="gi-photo__img">` as its first child. Add `gi-photo--scrim` for a darker wash.
- Overlays are flat fills, never gradients: `overlay-veil` (0.55) when the photo should lead, `overlay-scrim` (0.72) behind headline blocks, `overlay-panel` (0.8) behind body copy in `gray`.
- Crop with `object-position: 72% 72%` so the stones stay whole in the right third; text goes left, over calm water and sky.
- Text on the veil: `white` and `gold` at any size; `amber` at 24px+ only (small `amber` eyebrows need the scrim); `gray` needs a panel.
- Keep text in the left half of a landscape crop; the stones occupy roughly 55-90% of the width.
- Logo on the photo: the white-with-amber-capstone variant only.
- Don't: put text across the stones, crop the cairn, tint the photo amber, add a second photo to the same view.
