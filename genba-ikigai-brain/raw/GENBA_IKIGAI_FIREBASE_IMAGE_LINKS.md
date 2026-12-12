# Genba Ikigai — Firebase Image Link Reference
*v2 — Compiled 2 August 2026. Supersedes the earlier version; nearly every gap flagged then is now filled.*

Two hosting locations are in play:
- **`genba.kaizenacademy.education`** — companion app domain (Vercel-hosted, Firebase-backed), some filenames hashed by build
- **`firebasestorage.googleapis.com/.../image-upload-ka.firebasestorage.app`** — raw Storage bucket, `Genba/` folder unless noted — used for Gemini-generated illustrations and manually uploaded logos/portraits

Where a filename has **two different tokens** in the bucket (an original upload and a re-upload), both are listed with a note — treat as duplicates of the same image unless a visual check says otherwise.

---

## 1. Core Brand & Author Assets (Active — Memory Confirmed)

| Asset | URL | Used in |
|---|---|---|
| Mark Forkun portrait | `https://genba.kaizenacademy.education/assets/author-mark-forkun-portrait-5b5c9985.jpg` | Emails, intro embeds |
| Book 3D mockup | `https://genba.kaizenacademy.education/assets/book-3d-mockup-editorial-76bbc764.jpg` | Emails, hero cards |
| PDCA cycle diagram | `https://genba.kaizenacademy.education/assets/Images/PDCA.png` | PDCA integration embeds |
| App logo | `https://genba.kaizenacademy.education/app-logo.png` | All embeds directing to app |
| Ikigai cairn illustration | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FFlat_vector_illustration_of_cairn_202608080822.jpeg?alt=media&token=0ce29d7c-0941-4dfa-94d8-58da665ef1c7` | Intro embed, Intro PPTX — replaces retired four-circle Western Venn diagram |

---

## 2. Companion App — Vercel-Hosted Manifest
*Source: `image_assets` project file, 4 April 2026*

```
https://genba.kaizenacademy.education/author-mark-forkun-portrait-5b5c9985.jpg
https://genba.kaizenacademy.education/author-mark-forkun-genba-163b6595.jpg
https://genba.kaizenacademy.education/author-mark-forkun-coaching.jpg
https://genba.kaizenacademy.education/hero-book-floating-water-b5f617eb.jpg
https://genba.kaizenacademy.education/book-3d-mockup-editorial-76bbc764.jpg
https://genba.kaizenacademy.education/book-open-desk-ef1205d5.jpg
https://genba.kaizenacademy.education/book-spine-detail.jpg
https://genba.kaizenacademy.education/kenji.png            ⚠️ Teachable/case-study JS ONLY — never in presentations
https://genba.kaizenacademy.education/Sarah.png             ⚠️ Teachable/case-study JS ONLY — never in presentations
https://genba.kaizenacademy.education/red-bus-card-bbe6d9d0.jpg
https://genba.kaizenacademy.education/amber-bus-card-46ec7489.jpg
https://genba.kaizenacademy.education/green-bus-card-cc07aa74.jpg
https://genba.kaizenacademy.education/ikigai-compass-background-54acaa8d.jpg
https://genba.kaizenacademy.education/ikigai-map-illustration-789d8b3d.jpg
https://genba.kaizenacademy.education/single-stone-card-ecc7c317.jpg
https://genba.kaizenacademy.education/single-stone-icon.jpg
https://genba.kaizenacademy.education/habit-checkin-desk-bg-99e2399e.jpg
https://genba.kaizenacademy.education/case study background.png
https://genba.kaizenacademy.education/fav icon.png
https://genba.kaizenacademy.education/assets/Images/Genba Ikigai.png    ⚠️ RETIRED — Western Venn diagram, do not reuse. Replaced by cairn illustration in Section 1.
https://genba.kaizenacademy.education/assets/Images/PDCA.png
```

---

## 3. Brand Marks & Cairn Logo — Storage Bucket (now complete: all 4 variants)

| Variant | URL | Use |
|---|---|---|
| On-dark (white stones + amber capstone) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Flogo.png?alt=media&token=e6517a97-7236-4e1d-b6c7-663f6acac850` | Dark navy/slate backgrounds — landing header, Teachable card, app, social profile. Overwritten 2026-11-13 with canonical traced mark-on-dark (was old navy-stones mark — invisible on dark) |
| White version (amber capstone) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FWhite%20version.png?alt=media&token=9e3a7c90-ec5c-4711-b5a0-0c9eb7624bd3` | Slide decks, dark section backgrounds, video overlays, footer |
| All-white monochrome | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FAll-white%20monochrome.png?alt=media&token=f3677669-6f0c-4b81-8142-2f393d222556` | Nav bar, favicon source |
| Dark on light | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fdark%20on%20light.png?alt=media&token=dc5fcd80-39e2-41b4-bb43-f6a945da407e` | Email headers, print/PDF exports |
| Cairn illustration (dark) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FGenba%20Ikigai.png?alt=media&token=19be5c3f-85e4-47e7-abaf-cb249eb4475e` | Brand square — overwritten 2026-11-13 (was the retired four-circle Venn) |
| Cairn mark on-light (navy stones) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fikigai.png?alt=media&token=d5f2b581-1ce8-49bb-b889-c7c18e1de500` | Light grounds — overwritten 2026-11-13 (was the retired light-blue/red house diagram) |
| Kaizen Academy round logo | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Default%2Flogo_round.png?alt=media&token=5da7babb-b626-4f31-83b6-2075fa0be3bf` | Certificate top-left, partners bar |
| Lean Leadership Way Institute logo | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Flean%20leadership%20insititute%20logo.png?alt=media&token=2509daa5-c2ea-4b4f-910f-3cff95518090` | Certificate top-right (wide rectangle — never circular-cropped) |

---

## 4. Mark Forkun Portrait Variants (complete)

| Variant | URL | Status |
|---|---|---|
| Square | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FMark%20Forkun%20square.png?alt=media&token=1edc2e63-5658-44b7-a6ab-e31f0fc6f9c4` | Active — landing/PDF sidebar |
| Square — zoomed | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FMark%20Forkun%20square%20-%20zoomed.png?alt=media&token=6612dee0-9166-43c9-b194-477fa572b30f` | Active — quote card footer band |
| Full/original | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FMark%20Forkun.png?alt=media&token=32b0a3c8-7127-43f3-a8dc-870fe00accd7` | Source image |
| Portrait (Storage copy, unhashed) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fauthor-mark-forkun-portrait.jpg?alt=media&token=dc24830c-09fe-4b19-b91d-a92eee5d905b` | Backup of app-domain version |
| Earlier portrait | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F2%20MARK%20FORKUN%20PORTRAIT.jpeg?alt=media&token=7e69e9ca-0c75-4fea-8e6a-3658cfeab822` | Superseded by square version |

---

## 5. Landing Page — Four Pillars Icon Set (now complete)

| Asset | URL |
|---|---|
| Icon 1 — Leading Self | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FICON_1_Leading_Self_Symbol_202606012344.jpeg?alt=media&token=725adf5b-b451-43f6-995c-3d0c3fad9a4a` |
| Icon 2 — Leading the Tribe (silhouettes) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FTwo_silhouettes_connected_by_lines_202606012345.jpeg?alt=media&token=dd258668-955f-46bc-9ce7-257f48b1f011` |
| Icon 3 — Problem-Solving | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FLeading_Through_Problem-Solving_%E2%80%A6_202606012345.jpeg?alt=media&token=bf35dc91-d795-4461-8d86-6a5fea6e5f4a` (dup token: `1845b1c3-6cbf-4ac8-9c87-dac5c84887b2`) |
| Icon 4 — Culture Change (roots pyramid) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FSymbol_of_growth_roots_pyramid_202606012345.jpeg?alt=media&token=7159f6d6-7393-4aac-aff8-d94c52ea41ef` |
| Leader walking production floor | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FLeader_walking_production_floor_202606012344.jpeg?alt=media&token=a2b9725d-a1d8-4c26-9a4d-c0c518be2787` |
| Continuous improvement in action | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FContinuous_improvement_productio%E2%80%A6_202606012345.jpeg?alt=media&token=44e71d70-78cb-4079-9ae6-b81e0252abf4` |
| Four Pillars Illustration (.png) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F3%20THE%20FOUR%20PILLARS%20ILLUSTRATION.png?alt=media&token=da67fb73-decd-4fb9-9193-c7124a8b6a6e` |
| Four Pillars Illustration (.jpeg) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F3%20THE%20FOUR%20PILLARS%20ILLUSTRATION.jpeg?alt=media&token=1494def0-11e7-4e3a-84a8-401a970f5472` |

---

## 6. Early App / Landing Asset Set (numbered 1, 3, 5, 6, 7, 8)
*Earlier-generation assets, purpose not fully re-confirmed — likely superseded by Section 5 but kept for reference*

| # | Asset | URL |
|---|---|---|
| 1 | Hero background | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F1%20HERO%20BACKGROUND.jpeg?alt=media&token=06d7a952-1723-44ca-8751-5bd04b33c338` |
| 3 | Assessment in progress | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F3%20Assessment%20in%20progress.jpeg?alt=media&token=ca34e498-9b1f-4f09-b0d6-99cec7e53f56` |
| 5 | Results | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F5%20-%20results.jpeg?alt=media&token=bfd3c0d0-06ba-407e-8dcb-bb28b29edb9f` |
| 6 | Leader in Genba | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F6%20leader%20in%20genba.jpeg?alt=media&token=3ed23f40-47f7-47cf-a7fc-bade5b9a06cd` |
| 7 | Book cover (3:4 portrait) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F7%20BOOK%20COVER%203-4%20portrait.jpg?alt=media&token=7b521a93-dd29-4167-acaa-38af4f482413` |
| 8 | Achievement icon set | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F8%20ACHIEVEMENT%20ICON%20SET.jpeg?alt=media&token=3d404d2e-4f6e-4668-8338-629ef1f8a16d` |

---

## 7. Module 1 — Leading Self (Habits 1–4: Hansei, Humility, Integrity, Respect)
*NEW — Naming convention appears to be [Habit#][Image#]*

| Habit | Asset | URL |
|---|---|---|
| 1 — Hansei | Hansei cycle (image 3) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F13%20Hansei%20cycle.png?alt=media&token=b0a3762c-fbfe-4589-a4ff-c49b1d0670cd` |
| 2 — Humility | Ego and service (image 2) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F22%20ego%20and%20service.png?alt=media&token=996cb4a6-7c98-494a-9394-0fddaff04b57` |
| 2 — Humility | Humility process (image 3) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F23%20humility%20process.png?alt=media&token=85449c19-4fd3-4aa9-aca3-30cbd1f52af2` |
| 3 — Integrity | Actions vs words (image 1) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F31%20actions%20vs%20words.png?alt=media&token=9af88169-cb0d-47e9-9bff-a9402e059992` |
| 3 — Integrity | Alignment (image 2) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F32%20alignment.png?alt=media&token=74c95835-4964-4acd-84fe-22260c2a3247` |
| 3 — Integrity | Accountability cycle (image 3) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F33%20accountability%20cycle.png?alt=media&token=4e6a9a25-c899-4721-abf7-4a95864dd3d3` |
| 4 — Respect | Respect symbol (image 1) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F41%20respect%20symbol.png?alt=media&token=d33efe48-965e-458f-96f5-01c5d28982b3` |
| 4 — Respect | With and without respect (image 2) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F42%20with%20and%20without%20respect.png?alt=media&token=12c8414f-f348-4bb0-b06a-e72f535af7a3` |
| 4 — Respect | Respect through consistent action (image 3) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F43%20respect%20through%20consistent%20action.png?alt=media&token=9b929348-4992-4bc2-8186-e771b719413d` |

> Habit 1 (Hansei) only shows image "13" in this set — images "11" and "12" may correspond to the unlabelled `01.png` / `11.png` / `12.png` files in Section 13. Unconfirmed — verify against the Habit 1 embed/deck before reuse.

---

## 8. Module 2 — Leading the Tribe (Habits 5–8)
*NEW*

| Habit | Asset | URL |
|---|---|---|
| Hero | Hero image — 16:9 landscape | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F2Hero%20Image%20%E2%80%94%20169%20Landscape.PNG?alt=media&token=f8ce7ca2-8dfb-430f-92ff-4454113c9f39` |
| 5 — Visual Management | Habit 5 image — 16:9 landscape | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F2Habit%205%20Image%20%E2%80%94%20169%20Landscape.PNG?alt=media&token=70142919-e79a-47f9-a94d-9f534ec3cf4d` |
| 5 — Visual Management | Embed hero board (16:9) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh5_embed_hero_board_16x9.png.png?alt=media&token=e4ce6886-abf0-47c4-91c4-b97e41e4d242` |
| 5 — Visual Management | Huddle semicircle | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh5_s5_huddle_semicircle.png.png?alt=media&token=16e6076e-1b44-4a7a-8621-f1196fe7c57c` |
| 6 — Building & Leading the Tribe | Habit 6 image — 1:1 square | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F2Habit%206%20Image%20%E2%80%94%2011%20Square.PNG?alt=media&token=8f72ddf9-c979-4bba-b0af-c2ea6b11db45` |
| 6 — Building & Leading the Tribe | H6 S4 slide image | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FH6_S4_~1.PNG?alt=media&token=e86e9eda-2f73-4d7b-8919-145790afd22c` |
| 7 — Mendoumi | Habit 7 image | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F2Habit%207%20Image.PNG?alt=media&token=1f1aec0b-edeb-43a3-90e6-a315a42a710d` |
| 7 — Mendoumi | Embed conversation banner | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh7_embed_conversation_banner.png.png?alt=media&token=89822887-b1df-4d48-9421-6ddd1e781d66` |
| 8 — Celebrating | Embed celebration banner | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh8_embed_celebration_banner.png.png?alt=media&token=7d77d3f8-c12a-4a91-9d3d-58da2fe4ed2e` |

### Module 2 PDCA Integration embed
| Asset | URL |
|---|---|
| Hero banner | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fpdca_embed_hero_banner.png?alt=media&token=59f4a0ed-46ec-41ca-bf38-fb52108a8b97` |
| Closing orbit | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fpdca_embed_closing_orbit.png?alt=media&token=6cb7d20d-e5ac-40ef-b1a2-66152eac38e3` |
| Slide — cycle/four habits (portrait) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fpdca_s1_cycle_four_habits_portrait.png?alt=media&token=9fecbe95-99e3-446c-85b9-9790407fbcad` |
| Slide — habits orbit (portrait) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fpdca_s10_habits_orbit_portrait.png?alt=media&token=ae43911d-a993-4b93-b3f1-4d8142f7e3a9` |

---

## 9. Module 3 — Leading Through Problem-Solving (Habits 9–12) — now complete

### Intro / PDCA / Summary
| File | URL |
|---|---|
| `m3_intro_s05_four_habits_system.png` | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fm3_intro_s05_four_habits_system.png?alt=media&token=7e4bf4df-55c8-46ed-9160-d6f5137cb0ef` |
| `m3_intro_s05_four_habits_system.jpeg` (alt) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fm3_intro_s05_four_habits_system.jpeg?alt=media&token=8fc136bd-3533-4c0a-9db2-0212a3f451e1` |
| `m3_intro_s08_two_wheel_concept.png` | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fm3_intro_s08_two_wheel_concept.png?alt=media&token=3391dabf-aa00-4126-9e96-99e9371b615b` |
| `m3_intro_embed_hero.png` | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fm3_intro_embed_hero.png?alt=media&token=d97e5c27-8e15-423f-b994-5ecb7e32f6bc` |
| `m3_pdca_s03_habits_on_wheel.png` | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fm3_pdca_s03_habits_on_wheel.png?alt=media&token=20004274-e41b-44bf-8860-4e32492c7672` |
| `m3_pdca_s07_standardise_spread.png` | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fm3_pdca_s07_standardise_spread.png?alt=media&token=e080b6fe-93c3-4b2b-9010-8eacf3855330` |
| `m3_pdca_embed_wheel.png` | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fm3_pdca_embed_wheel.png?alt=media&token=be559535-eb93-434e-8534-005f5bd49eda` |
| `m3_sum_s03_four_habits_integrated.png` | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fm3_sum_s03_four_habits_integrated.png?alt=media&token=dc495dc1-1526-47a4-84da-9b57ac32fb90` |
| `m3_sum_s08_module3_house_pillar.png` | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fm3_sum_s08_module3_house_pillar.png?alt=media&token=4d5f5662-354b-4053-a9d1-cd84d16c8dc4` |
| `m3_sum_embed_hero.png` | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fm3_sum_embed_hero.png?alt=media&token=7d96f842-0a43-4dff-9c28-ec29fda0130c` |
| `m3_ws_embed_baseline.png` | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fm3_ws_embed_baseline.png?alt=media&token=abefeeb0-b8e8-4d51-8442-f5087b837d3f` |
| `m3_rf_embed_reflection.png` | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fm3_rf_embed_reflection.png?alt=media&token=544c3aac-7a22-4b61-add9-c6a92ff8ebb6` |

**Still missing:** `m3_cs_embed_crisis_scene.png` (Case Study embed) — not found in either data pull.

### Habit 9 — Improving Flow *(duplicate uploads exist for every file — both tokens kept)*
| File | Token A | Token B (dup) |
|---|---|---|
| `h9_s03_flow_river_rocks.png` | [`d6e53752...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh9_s03_flow_river_rocks(1).png?alt=media&token=d6e53752-4201-4f1f-a06d-eed18fd91f0c) | [`d252f2b3...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh9_s03_flow_river_rocks.png?alt=media&token=d252f2b3-55cb-4e85-bd7e-1b8ca15f9bd8) |
| `h9_s06_leader_waste_mirror.png` | [`bddb4a46...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh9_s06_leader_waste_mirror(1).png?alt=media&token=bddb4a46-e9fd-4453-bb59-3b72e8a1defa) | [`1b00baf4...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh9_s06_leader_waste_mirror.png?alt=media&token=1b00baf4-4e9f-4242-8883-04b49bf4e2e2) |
| `h9_s09_flow_restored.png` | [`7e373bd3...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh9_s09_flow_restored(1).png?alt=media&token=7e373bd3-554f-466a-9c8d-675d9c2733eb) | [`71c578c4...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh9_s09_flow_restored.png?alt=media&token=71c578c4-2f18-4461-bac4-d5c6a8fd1510) |
| `h9_embed_flow_illustration.png` | [`d1be11f3...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh9_embed_flow_illustration(1).png?alt=media&token=d1be11f3-ed85-4aba-9bd2-1e4e6aa46f74) | [`95da1686...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh9_embed_flow_illustration.png?alt=media&token=95da1686-77a5-4938-9072-c127eafd2c8e) |

### Habit 10 — Being a Problem-Solving Coach *(duplicates for every file)*
| File | Token A | Token B (dup) |
|---|---|---|
| `h10_s03_two_wheel_full.png` | [`09dff597...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh10_s03_two_wheel_full(1).png?alt=media&token=09dff597-0f53-4475-bc05-9cfbc30afdeb) | [`a23149f2...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh10_s03_two_wheel_full.png?alt=media&token=a23149f2-701d-4189-adc4-ec2964b03193) |
| `h10_s05_question_vs_answer.png` | [`2740fb45...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh10_s05_question_vs_answer.png?alt=media&token=2740fb45-c35e-4251-a2fa-bb092bd18dbe) | [`3d8bac10...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh10_s05_question_vs_answer(1).png?alt=media&token=3d8bac10-7860-4eaa-a7b5-8cd8b3965139) |
| `h10_s08_coaching_moment.png` | [`90486924...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh10_s08_coaching_moment.png?alt=media&token=90486924-c5f4-411b-bf75-c2a6b6b50604) | [`ae9a2b67...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh10_s08_coaching_moment(1).png?alt=media&token=ae9a2b67-4774-4a06-ae99-54448065992d) |
| `h10_embed_coaching_wheel.png` | [`fef1c9b0...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh10_embed_coaching_wheel(1).png?alt=media&token=fef1c9b0-95b9-4403-bce6-51376e4ffbba) | [`fa9a139a...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh10_embed_coaching_wheel.png?alt=media&token=fa9a139a-47c4-4cfa-94cf-50159e1101f7) |

### Habit 11 — Knowing the Numbers *(duplicates for every file)*
| File | Token A | Token B (dup) |
|---|---|---|
| `h11_s03_board_owned_numbers.png` | [`03230243...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh11_s03_board_owned_numbers.png?alt=media&token=03230243-900f-4c9a-aa45-05db8ede5311) | [`79b8ee27...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh11_s03_board_owned_numbers(1).png?alt=media&token=79b8ee27-2259-4697-a2c0-e3382b5bcd5a) |
| `h11_s06_report_vs_board.png` | [`4ebec63d...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh11_s06_report_vs_board.png?alt=media&token=4ebec63d-8ac7-47a6-9be8-64ea7e150f4c) | [`83f6296a...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh11_s06_report_vs_board(1).png?alt=media&token=83f6296a-0d7a-404e-a159-76e5f77830bd) |
| `h11_s09_numbers_on_genba.png` | [`fcdfe9c2...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh11_s09_numbers_on_genba.png?alt=media&token=fcdfe9c2-ae15-474f-9fc0-121bb9215119) | [`c0baca3b...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh11_s09_numbers_on_genba(1).png?alt=media&token=c0baca3b-d61c-4eb6-afc5-6a3479d80dbc) |
| `h11_embed_numbers_board.png` | [`d1f7b40c...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh11_embed_numbers_board.png?alt=media&token=d1f7b40c-5851-419c-b074-d1fe095e89a8) | [`5f76ae96...`](https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh11_embed_numbers_board(1).png?alt=media&token=5f76ae96-61a5-45a8-925a-4672d4a3bc1e) |

### Habit 12 — Focusing on Facts and Foxes *(single upload each)*
| File | URL |
|---|---|
| `h12_s03_fox_and_rabbits.png` | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh12_s03_fox_and_rabbits.png?alt=media&token=36621603-1de7-41dc-966a-a6e65c11bc94` |
| `h12_s05_genba_facts.png` | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh12_s05_genba_facts.png?alt=media&token=985807d2-def4-4a7e-842c-9ebdb7b55f9d` |
| `h12_s08_a3_thinking.png` | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh12_s08_a3_thinking.png?alt=media&token=9ce74eb6-5317-48c9-a625-6698781d601c` |
| `h12_embed_fox_rabbits.png` | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fh12_embed_fox_rabbits.png?alt=media&token=72814ef1-98f9-434c-84c9-eb7cecb27417` |

---

## 10. Module 4 — Leading Organisational Culture Change (Habits 13–16) — NEW, complete

| Code | Habit / Section | Asset | URL |
|---|---|---|---|
| M4-01 | 13 — Climbing the Mountain (PDCA) | Mountain climb | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FM4-01-m4-habit13-mountain-climb.jpeg?alt=media&token=b262f844-4cb8-496b-9f7d-7d3abb595c45` |
| M4-02 | 13 — Climbing the Mountain (PDCA) | Four stages | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FM4-02-m4-habit13-four-stages.jpeg?alt=media&token=fe39c8a6-f706-490a-90d1-18ba3f35cd14` |
| M4-03 | 14 — Engaging Others | Engagement environment | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FM4-03-m4-habit14-engagement-environment.jpeg?alt=media&token=a06ce561-904b-425b-9139-8738101e6f8c` |
| M4-04 | 15 — Andon | Andon signal | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FM4-04-m4-habit15-andon-signal.jpeg?alt=media&token=62ee1fe9-e6f1-4de0-8085-252b81326b70` |
| M4-05 | 16 — Yokoten | Yokoten sharing | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FM4-05-m4-habit16-yokoten-sharing.jpeg?alt=media&token=1953e2c4-d7c1-4367-b36c-ec9aef924e4f` |
| M4-06 | PDCA Integration | PDCA culture loop | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FM4-06-m4-pdca-culture-loop.jpeg?alt=media&token=d2b131a4-76c4-4672-8b82-b0568914deab` |
| M4-07 | Intro | Long game banner | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FM4-07-m4-intro-long-game-banner.jpeg?alt=media&token=f632baf4-d69a-43c2-9bd7-33bcab6b187d` |
| M4-08 | Case Study | Long game scene | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FM4-08-m4-case-study-long-game-scene.jpeg?alt=media&token=ce18c77b-5ada-467c-a2d2-5f8638477b17` |
| M4-09 | Summary | 16-habits arc | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FM4-09-m4-summary-16habits-arc.jpeg?alt=media&token=931b48aa-2df1-4110-92cb-942c36d9e3f6` |
| M4-10 | Supplementary | Bamboo grove parable | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FM4-10-m4-bamboo-grove-parable.jpeg?alt=media&token=2d7ad480-7321-4a09-9f10-ee5f1e492f64` |
| M4-11 | Workspace | Baseline comparison visual | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FM4-11-m4-baseline-comparison-visual.jpeg?alt=media&token=62c49896-a6e6-42d8-ae4f-df52e67df76e` |

---

## 11. Case Study / Embed Category Cover

| Asset | URL |
|---|---|
| Case Study – Learner Workspace – Reflection Embeds (category cover) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2FCase%20Study%20-%20Learner%20Workspace%20-%20Reflection%20Embeds.jpeg?alt=media&token=a11dc48d-e2dd-47fd-9fc0-205869b94679` |

---

## 12. Ikigai Compass / Map & Related — Storage Bucket Copies (unhashed)

| Asset | URL |
|---|---|
| Ikigai compass background | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fikigai-compass-background.jpg?alt=media&token=e0b1bac4-f749-4598-be3e-ec4cc6cdc693` |
| Ikigai map illustration | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fikigai-map-illustration.jpg?alt=media&token=117e7d2f-499f-4724-bcd2-982a67a46cfb` |
| Inverted pyramid | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Finverted%20pyramid.png?alt=media&token=a3dd182a-622e-481a-8a80-e0238d863d7f` |
| Inverted pyramid (dup) | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Finverted%20pyramid(1).png?alt=media&token=c22f139c-0e27-40e4-ade8-a98245131d0f` |

---

## 13. Book & Author — Storage Bucket Copies (unhashed, mirrors Section 2)

| Asset | URL |
|---|---|
| Book open on desk | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fbook-open-desk.jpg?alt=media&token=c6f89529-389d-4b57-b8fa-d61e0ecd8b07` |
| Book spine detail | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fbook-spine-detail.jpg?alt=media&token=c7b6a48f-0f3f-4275-b4d4-8de6db0cdd40` |
| Habit check-in desk background | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fhabit-checkin-desk-bg.jpg?alt=media&token=bc570ff9-ccb2-4d28-89c0-b0ff69ddb539` |
| Hero — book floating on water | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fhero-book-floating-water.jpg?alt=media&token=4640f142-b816-4729-a8db-ff7db74a9204` |
| Book 3D mockup editorial | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2Fbook-3d-mockup-editorial.jpg?alt=media&token=3e69f1ae-cf24-4049-8e2f-a89261e31231` |

---

## 14. Unlabelled — Purpose Unconfirmed

| File | URL | Note |
|---|---|---|
| `01.png` | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F01.png?alt=media&token=e86e4f3a-3038-4d6b-bc84-80a274e59906` | Possibly Module 1 Habit 1 (Hansei) image 1 — see Section 7 note |
| `11.png` | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F11.png?alt=media&token=f1752e83-079c-4b59-ae6b-98bf9345725f` | Possibly Habit 1 image 1 (alt naming) |
| `12.png` | `https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/Genba%2F12.png?alt=media&token=0eeb77f9-c804-4214-adae-f50bdbb26f5a` | Possibly Habit 1 image 2 |

---

## 15. Non-Image Reference

| Item | Value |
|---|---|
| Firebase project ID | `genba-d778a` |
| Feedback Cloud Function endpoint | `https://us-central1-genba-d778a.cloudfunctions.net/submitFeedback` |
| Feedback app (Firebase Hosting) | `https://genba.kaizenacademy.education/course/feedback/` |
| Book purchase link | `https://mybook.to/MarkForkun-GenbaIkigai` |

---

## Retired assets
- `Genba Ikigai.png` (four-circle Western Ikigai Venn diagram) — retired 8 August 2026. Not referenced in the book; replaced with the cairn illustration (Section 1) across the Intro embed and Intro PPTX.

## What's still genuinely missing
- Module 3: `m3_cs_embed_crisis_scene.png` (Case Study embed hero)
- No confirmation on which token is "live" where duplicates exist (Section 9) — a visual diff would settle it if it ever matters

*This file is a point-in-time compilation, not a live query against Firebase Storage.*
