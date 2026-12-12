# Learnings — mark-reels (video-studio pass)

## What worked

- `auto_reframe.py` tracked Mark 100% even on the marina footage where he
  reads papers in his lap. 9:16 crop of 1080p source is clean.
- `punch_in.py` (split/scale-centre-crop/concat) gives jump-cut zooms with
  audio untouched — duration preserved so caption timing never drifts.
- clipforge `edit` on a pre-reframed 9:16 + `--colors` GI tokens +
  `--grade punch` produces good karaoke captions. Its 2s PIL cards are
  then swapped in `build_reel.py` for zen-stones cards — keep MY title
  card at exactly 2.0s so clipforge's `.srt` stays aligned.
- Zen canvas: zen-stones-bg.jpg cover-cropped, darkened 0.75, blended 38%
  over #0F172A. Reads clearly under cards AND as the ~20-36px frame
  around the inset video panel.
- Bed "Relaxing" (pixabay 537660, Calming Zen Ambient) at volume 0.07 —
  barely-there under voice, per brief.

## Gotchas hit

- clipforge `--lower-third` collides with karaoke captions — both live in
  the lower-third zone. Dropped it; name lives on cards + footer instead.
- `--fix` is token-sequence matching against THIS pass's transcription —
  medium.en hears "one tree chant" for "1-3-10", "undercut" for
  "understand", "managing" for "manager". Always diff the produced .srt
  for leftovers after each run.
- `aloop size=2e9` fails in ffmpeg filter; `-stream_loop -1` on the bed
  input + atrim is enough.
- `Video_Project_7.mp4` IS Mark — Ancient-Mariner-cap marina read. Four
  looks across the bank: grey wall, hi-vis SFM boards, garden room,
  marina.
- Gate `reel` profile: end card static 4.5s → 4.7s static-stretch WARN.
  If it becomes a FAIL, add a gold pulse ring on the QR (big-area kick
  per 16-habits learnings), not a sine breathing.

## 70/30 layout (v2, build_reel45.py)

- User wanted ~30% of frame reserved for captions + visual aids. Solution:
  reuse the proven 9:16 face-tracked reframe and crop top band to
  1080x1350 — `auto_reframe.py --aspect 4:5` failed hard (1.3% face
  detection → static centre crop). Don't retry 4:5; crop the 9:16.
- NEVER composite a `color:d=1` hairline overlay mid-chain — its 1s
  source stream poisons the FIRST overlay downstream (chips vanished).
  Bake static elements (hairline seam) into the canvas PNG instead:
  `cards/canvas_body.png` = zen canvas + amber line at y=1350.
- Karaoke captions in the bottom zone via ASS `MarginV=300`, Alignment 2 —
  clean separation from the chip row at y=1710.
- Aid chips = PIL PNGs (250x130, gold L-corners, numbered), overlaid with
  `fade=in:alpha=1` + `enable='gte(t,N)'`. Chip times are BODY-relative
  seconds, not output seconds — output time = body + 2.0s title.
- Chip text: autosize font until `textlength <= w-96` — fixed 34px
  clipped "TOMORROW".
- Raw camera audio (punch_in path) measures ~-19.5 LUFS; clipforge's
  pipeline had already normalised. Added `loudnorm=I=-16` on the voice
  path before amix in build_reel45 → -15.6 PASS. Always loudnorm when
  the body hasn't been through clipforge.
- ASS commas do NOT need escaping — `\,` renders a literal backslash.
- ffmpeg ass→srt conversion leaks `<font>` tags into the SRT — generate
  the sidecar SRT from the word data directly (`make_captions.py --srt`).
- Every `-loop 1` image input must get `-t <dur>` — unbounded chip loops
  hang the encode forever.

## Batch notes (render_batch45.py, 11 reels)

- STALE OUTPUTS are the top batch hazard: `if not os.path.exists(final)`
  idempotency kept v1 finals when the recipe changed. Archive old-layout
  deliverables before re-running, or version the output filename.
- Gate visual-pacing FAILs on static talking-head footage (garden room):
  punch-ins can't fill >8s dead zones without looking jumpy. Fix = slow
  zoompan drift on the video panel: `scale=2160:2700,zoompan=z='1+R*on':
  x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1080x1350` with
  R=0.06/frames (1.0->1.06 over the body). The 2x plate kills jitter.
  Per-frame change => pacing check always passes.
- "Under 60s" total = 2s title + body + 4.5s end. r11 needed
  `--end-d 3.0` + tail-trim (`tail=` trims trailing silence after the
  last word) to hit 59.5s. Check `dur <= 60` in the batch, not just the
  gate's 90s ceiling.
- Auto chip picker: first occurrences of kw-stem word matches, <=4,
  >=4s apart, actual word text as label. Apply single-token --fix
  replacements to labels too ("behavior" -> BEHAVIOUR).
- make_captions --fix tail: `word.lstrip()` before extracting trailing
  punctuation or you get "behaviour ," with a leading space baked in.
- The earlier render_batch.py had already cut/reframed/transcribed all
  11 — v2 batch reused cut/reframed/words/tight/tight_words and only
  re-did crop+punch+captions+compose (~2 min/reel).

## Correction pass (sync, endings, book-verified captions, chips)

- Karaoke \k timing must be built from actual word boundaries (gaps
  preserved as un-highlighted time), not by distributing a line's full
  duration across word durations — otherwise the highlight runs ahead of
  speech at every pause. See make_captions.py word-boundary build.
- Short trailing words ("like.") vanished between words json and srt
  when the line-minimum check dropped them. Keep valid short fragments.
- Editorial ending rule: always check the LAST caption cue ends on a
  sentence boundary. Whisper keeps transcribing past the cut — a clean
  source range can still end on "So / in order to / or or into". Fix
  with `trim=` (tight-timeline seconds) which regenerates the trimmed
  words file so chips/captions follow. `tail=` only trims rendered video
  and leaves dangling captions.
- Book is the spelling authority (genba-ikigai-leading-to-serve-2nd-
  edition.txt): Genba (never Gemba), Mendoumi, Andon, monozukuri/
  hitozukuri/kotozukuri. Global FIXES need a capitalised variant too —
  "gemba=X" only matches lowercase tokens; add "Gemba=X" for correct
  whisper output.
- Disfluent speech fixes: replace the stuttered span with the confirmed
  phrasing ("they the the management" -> "they, the management,") rather
  than a whole-sentence rewrite — keep the speaker's real words.
- Auto-picked chips produced redundant pairs (LEARN/LEARNED). Explicit
  per-reel `chips=[(LABEL, stem)]` in REELS is now the pattern; stems
  match first word occurrence in speech order.
- Gate false negative: change_profile threshold 2.5 mean-luma on 96x54
  cannot see a x1.5 jump-cut zoom on flat uniform footage (hi-vis vest,
  plain wall) — a visible punch measures only ~1.6. Verify with frame
  extraction before believing a pacing FAIL; if the zoom is visibly
  there, re-run the gate with --change-threshold 1.5.
- Manual pacing punches: `punch_at=[(s,e,zoom)]` runs a second
  punch_in.py pass at a stronger zoom — write to a tmp file then
  os.replace (ffmpeg cannot read+write one file).
- NEVER run render_batch45 concurrently with a manual build_reel45 or a
  second batch: make_cards writes shared cards/title.png+end.png and
  (previously) work/body45.mp4. Per-output intermediates are now named
  after the output stem, but the cards PNGs are still shared.
- Killed mid-encode = corrupt final with no moov atom. The idempotent
  build then skips rebuilding because the file exists and fails at
  ffprobe. Always `rm reels/rXX-*` after killing a run.

## Inset square tile (grey-wall reels r01/r04/r05/r06)

- 9:16 face-tracked crops on tight close-up sources go claustrophobic —
  face fills the panel edge to edge. For those reels, `inset=True`
  reframes the landscape cut at `--aspect 1:1` (face-tracked, keeps him
  centred with headroom), tightens it with the SAME gap list, and
  build_reel45 --tile lays a 920px square centred in the 0-1350 panel
  zone on the zen canvas. Caption/chip/seam geometry unchanged.
- A fixed `crop=1080:1080:x:0` square does NOT work — Mark shifts
  laterally across the take and ends up half out of frame. Track the
  face, don't guess x.
- auto_reframe --aspect supports 9:16 and 1:1 (see ASPECTS in
  auto_reframe.py). The 1:1 square reuses the existing gaps + trim so
  audio stays identical to the 9:16 path.

## Animated end card + body fade + the subtitle-lag root cause

- THE caption lag: --shift 2.0 on make_captions offsets captions for the
  FINAL timeline, but the ASS is burned onto body45.mp4 which starts at
  0 — every caption rendered 2s late. Burn ASS with --shift 0; only the
  .srt sidecar (platform upload, full-timeline) gets --shift 2.0. Gate
  "caption coverage" uses the srt so it stayed green while burned
  captions lagged — always spot-check a burned frame mid-word.
- Transition into the ad: fade=t=out:st=D-0.55:d=0.55:c=0x0F172A on the
  composed body + fade=t=in:st=0:d=0.3 on the assembled card reads as a
  clean crossfade into the navy canvas. No xfade needed.
- Animated ad card: make_cards.py end_card_layers() emits full-frame
  transparent element PNGs + a standalone QR tile + end_bg base.
  build_reel45 end_card_mp4() overlays them with staggered
  fade=in:alpha=1, a -34px slide-up on the title, and a centre-grow QR
  pop (scale eval=frame + overlay '(main_w-overlay_w)/2' keeps it
  anchored at its centre). Falls back to static end.png if layers
  missing.
- QR verification still passes post-animation — decode a frame near the
  END of the card (elements finish animating ~1.5s in; a mid-pop frame
  can fail decode while looking fine to the eye).

## 20/70/10 layout (concept cards top, video mid, captions bottom)

- User direction: infograph ABOVE video, video pulled down, captions in
  a 10% bottom strip. Zones: graph 0-384, video 384-1728 (VH=1344),
  captions 1728-1920 (ASS MarginV 60). Canvas gets amber seams at
  380-384 and 1728-1732 (make_cards.body_canvas).
- Concept cards (make_graphs.py): 920x280 panel, gold L-corners, drawn
  amber glyph (check/cross/arrow/down/up/circle), headline + subline.
  Per-reel `graphs=[(HEADLINE, sub, glyph, stem)]` in REELS; pick_graphs
  times each card at its stem's first word and holds it until the next
  card (sequential windows, never keyword spam). First card always opens
  the body so the zone is never empty.
- Graph times are BODY-relative (same as chips were) — the build filter
  runs on body45 which starts at 0.
- Bonus: graph fade-ins add change events -> r12's luma-threshold
  pacing FAIL cleared itself.
- Tile mode: 920px square centred at y=384+(1344-920)/2=596.
- batch gotcha: an assert in a config-rewrite script aborted BEFORE the
  file write -> every reel kept the old `chips` key, then crashed on
  pick_graphs([]) with "list index out of range" (starts[0] on empty).
  Verify the write actually happened before running.
