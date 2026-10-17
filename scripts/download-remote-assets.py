# Download all remote-only image assets from genba.kaizenacademy.education
# (Vercel) and the image-upload-ka Firebase Storage bucket, saved with clean
# descriptive filenames under assets/remote/.
# Source list: genba-ikigai-brain/raw/GENBA_IKIGAI_FIREBASE_IMAGE_LINKS.md (v2)
#            genba-ikigai-brain/raw/GENBA_IKIGAI_TESTIMONIALS_REFERENCE.md
# Run: python scripts/download-remote-assets.py

import os
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DEST = os.path.join(ROOT, "assets", "remote")
MIRRORS = os.path.join(DEST, "storage-copies")  # bucket copies of files already in assets/
os.makedirs(MIRRORS, exist_ok=True)

FS = "https://firebasestorage.googleapis.com/v0/b/image-upload-ka.firebasestorage.app/o/"

# (destination-relative path, url)
FILES = [
    # -- Section 1: core illustrations
    ("ikigai-cairn-illustration.jpeg", FS + "Genba%2FFlat_vector_illustration_of_cairn_202608080822.jpeg?alt=media&token=0ce29d7c-0941-4dfa-94d8-58da665ef1c7"),

    # -- Section 3: logos & brand marks
    ("logo-genba-ikigai-color.png", FS + "Genba%2Flogo.png?alt=media&token=e6517a97-7236-4e1d-b6c7-663f6acac850"),
    ("logo-white-amber-capstone.png", FS + "Genba%2FWhite%20version.png?alt=media&token=9e3a7c90-ec5c-4711-b5a0-0c9eb7624bd3"),
    ("logo-all-white-monochrome.png", FS + "Genba%2FAll-white%20monochrome.png?alt=media&token=f3677669-6f0c-4b81-8142-2f393d222556"),
    ("logo-dark-on-light.png", FS + "Genba%2Fdark%20on%20light.png?alt=media&token=dc5fcd80-39e2-41b4-bb43-f6a945da407e"),
    ("genba-ikigai-icon-mark.png", FS + "Genba%2FGenba%20Ikigai.png?alt=media&token=19be5c3f-85e4-47e7-abaf-cb249eb4475e"),
    ("ikigai-symbol.png", FS + "Genba%2Fikigai.png?alt=media&token=d5f2b581-1ce8-49bb-b889-c7c18e1de500"),
    ("kaizen-academy-logo-round.png", FS + "Default%2Flogo_round.png?alt=media&token=5da7babb-b626-4f31-83b6-2075fa0be3bf"),
    ("lean-leadership-institute-logo.png", FS + "Genba%2Flean%20leadership%20insititute%20logo.png?alt=media&token=2509daa5-c2ea-4b4f-910f-3cff95518090"),

    # -- Section 4: Mark Forkun portrait variants
    ("mark-forkun-square.png", FS + "Genba%2FMark%20Forkun%20square.png?alt=media&token=1edc2e63-5658-44b7-a6ab-e31f0fc6f9c4"),
    ("mark-forkun-square-zoomed.png", FS + "Genba%2FMark%20Forkun%20square%20-%20zoomed.png?alt=media&token=6612dee0-9166-43c9-b194-477fa572b30f"),
    ("mark-forkun-full.png", FS + "Genba%2FMark%20Forkun.png?alt=media&token=32b0a3c8-7127-43f3-a8dc-870fe00accd7"),
    ("mark-forkun-portrait-earlier.jpeg", FS + "Genba%2F2%20MARK%20FORKUN%20PORTRAIT.jpeg?alt=media&token=7e69e9ca-0c75-4fea-8e6a-3658cfeab822"),

    # -- Section 5: four-pillar icon set & landing assets
    ("pillar-icon-leading-self.jpeg", FS + "Genba%2FICON_1_Leading_Self_Symbol_202606012344.jpeg?alt=media&token=725adf5b-b451-43f6-995c-3d0c3fad9a4a"),
    ("pillar-icon-leading-the-tribe.jpeg", FS + "Genba%2FTwo_silhouettes_connected_by_lines_202606012345.jpeg?alt=media&token=dd258668-955f-46bc-9ce7-257f48b1f011"),
    ("pillar-icon-problem-solving.jpeg", FS + "Genba%2FLeading_Through_Problem-Solving_%E2%80%A6_202606012345.jpeg?alt=media&token=bf35dc91-d795-4461-8d86-6a5fea6e5f4a"),
    ("pillar-icon-culture-change.jpeg", FS + "Genba%2FSymbol_of_growth_roots_pyramid_202606012345.jpeg?alt=media&token=7159f6d6-7393-4aac-aff8-d94c52ea41ef"),
    ("leader-walking-production-floor.jpeg", FS + "Genba%2FLeader_walking_production_floor_202606012344.jpeg?alt=media&token=a2b9725d-a1d8-4c26-9a4d-c0c518be2787"),
    ("continuous-improvement-in-action.jpeg", FS + "Genba%2FContinuous_improvement_productio%E2%80%A6_202606012345.jpeg?alt=media&token=44e71d70-78cb-4079-9ae6-b81e0252abf4"),
    ("four-pillars-illustration.png", FS + "Genba%2F3%20THE%20FOUR%20PILLARS%20ILLUSTRATION.png?alt=media&token=da67fb73-decd-4fb9-9193-c7124a8b6a6e"),
    ("four-pillars-illustration.jpeg", FS + "Genba%2F3%20THE%20FOUR%20PILLARS%20ILLUSTRATION.jpeg?alt=media&token=1494def0-11e7-4e3a-84a8-401a970f5472"),

    # -- Section 6: early app/landing assets
    ("hero-background.jpeg", FS + "Genba%2F1%20HERO%20BACKGROUND.jpeg?alt=media&token=06d7a952-1723-44ca-8751-5bd04b33c338"),
    ("assessment-in-progress.jpeg", FS + "Genba%2F3%20Assessment%20in%20progress.jpeg?alt=media&token=ca34e498-9b1f-4f09-b0d6-99cec7e53f56"),
    ("assessment-results.jpeg", FS + "Genba%2F5%20-%20results.jpeg?alt=media&token=bfd3c0d0-06ba-407e-8dcb-bb28b29edb9f"),
    ("leader-in-genba.jpeg", FS + "Genba%2F6%20leader%20in%20genba.jpeg?alt=media&token=3ed23f40-47f7-47cf-a7fc-bade5b9a06cd"),
    ("book-cover-3x4-portrait.jpg", FS + "Genba%2F7%20BOOK%20COVER%203-4%20portrait.jpg?alt=media&token=7b521a93-dd29-4167-acaa-38af4f482413"),
    ("achievement-icon-set.jpeg", FS + "Genba%2F8%20ACHIEVEMENT%20ICON%20SET.jpeg?alt=media&token=3d404d2e-4f6e-4668-8338-629ef1f8a16d"),

    # -- Section 7: Module 1 — Leading Self
    ("m1-h1-hansei-cycle.png", FS + "Genba%2F13%20Hansei%20cycle.png?alt=media&token=b0a3762c-fbfe-4589-a4ff-c49b1d0670cd"),
    ("m1-h2-ego-and-service.png", FS + "Genba%2F22%20ego%20and%20service.png?alt=media&token=996cb4a6-7c98-494a-9394-0fddaff04b57"),
    ("m1-h2-humility-process.png", FS + "Genba%2F23%20humility%20process.png?alt=media&token=85449c19-4fd3-4aa9-aca3-30cbd1f52af2"),
    ("m1-h3-actions-vs-words.png", FS + "Genba%2F31%20actions%20vs%20words.png?alt=media&token=9af88169-cb0d-47e9-9bff-a9402e059992"),
    ("m1-h3-alignment.png", FS + "Genba%2F32%20alignment.png?alt=media&token=74c95835-4964-4acd-84fe-22260c2a3247"),
    ("m1-h3-accountability-cycle.png", FS + "Genba%2F33%20accountability%20cycle.png?alt=media&token=4e6a9a25-c899-4721-abf7-4a95864dd3d3"),
    ("m1-h4-respect-symbol.png", FS + "Genba%2F41%20respect%20symbol.png?alt=media&token=d33efe48-965e-458f-96f5-01c5d28982b3"),
    ("m1-h4-with-and-without-respect.png", FS + "Genba%2F42%20with%20and%20without%20respect.png?alt=media&token=12c8414f-f348-4bb0-b06a-e72f535af7a3"),
    ("m1-h4-respect-through-consistent-action.png", FS + "Genba%2F43%20respect%20through%20consistent%20action.png?alt=media&token=9b929348-4992-4bc2-8186-e771b719413d"),

    # -- Section 8: Module 2 — Leading the Tribe (+ PDCA embed)
    ("m2-hero-16x9.png", FS + "Genba%2F2Hero%20Image%20%E2%80%94%20169%20Landscape.PNG?alt=media&token=f8ce7ca2-8dfb-430f-92ff-4454113c9f39"),
    ("m2-h5-visual-management-16x9.png", FS + "Genba%2F2Habit%205%20Image%20%E2%80%94%20169%20Landscape.PNG?alt=media&token=70142919-e79a-47f9-a94d-9f534ec3cf4d"),
    ("m2-h5-embed-hero-board.png", FS + "Genba%2Fh5_embed_hero_board_16x9.png.png?alt=media&token=e4ce6886-abf0-47c4-91c4-b97e41e4d242"),
    ("m2-h5-huddle-semicircle.png", FS + "Genba%2Fh5_s5_huddle_semicircle.png.png?alt=media&token=16e6076e-1b44-4a7a-8621-f1196fe7c57c"),
    ("m2-h6-square.png", FS + "Genba%2F2Habit%206%20Image%20%E2%80%94%2011%20Square.PNG?alt=media&token=8f72ddf9-c979-4bba-b0af-c2ea6b11db45"),
    ("m2-h6-slide-4.png", FS + "Genba%2FH6_S4_~1.PNG?alt=media&token=e86e9eda-2f73-4d7b-8919-145790afd22c"),
    ("m2-h7-mendoumi.png", FS + "Genba%2F2Habit%207%20Image.PNG?alt=media&token=1f1aec0b-edeb-43a3-90e6-a315a42a710d"),
    ("m2-h7-embed-conversation-banner.png", FS + "Genba%2Fh7_embed_conversation_banner.png.png?alt=media&token=89822887-b1df-4d48-9421-6ddd1e781d66"),
    ("m2-h8-embed-celebration-banner.png", FS + "Genba%2Fh8_embed_celebration_banner.png.png?alt=media&token=7d77d3f8-c12a-4a91-9d3d-58da2fe4ed2e"),
    ("m2-pdca-embed-hero-banner.png", FS + "Genba%2Fpdca_embed_hero_banner.png?alt=media&token=59f4a0ed-46ec-41ca-bf38-fb52108a8b97"),
    ("m2-pdca-embed-closing-orbit.png", FS + "Genba%2Fpdca_embed_closing_orbit.png?alt=media&token=6cb7d20d-e5ac-40ef-b1a2-66152eac38e3"),
    ("m2-pdca-cycle-four-habits-portrait.png", FS + "Genba%2Fpdca_s1_cycle_four_habits_portrait.png?alt=media&token=9fecbe95-99e3-446c-85b9-9790407fbcad"),
    ("m2-pdca-habits-orbit-portrait.png", FS + "Genba%2Fpdca_s10_habits_orbit_portrait.png?alt=media&token=ae43911d-a993-4b93-b3f1-4d8142f7e3a9"),

    # -- Section 9: Module 3 — Problem-Solving (canonical token per duplicate pair)
    ("m3-intro-s05-four-habits-system.png", FS + "Genba%2Fm3_intro_s05_four_habits_system.png?alt=media&token=7e4bf4df-55c8-46ed-9160-d6f5137cb0ef"),
    ("m3-intro-s05-four-habits-system.jpeg", FS + "Genba%2Fm3_intro_s05_four_habits_system.jpeg?alt=media&token=8fc136bd-3533-4c0a-9db2-0212a3f451e1"),
    ("m3-intro-s08-two-wheel-concept.png", FS + "Genba%2Fm3_intro_s08_two_wheel_concept.png?alt=media&token=3391dabf-aa00-4126-9e96-99e9371b615b"),
    ("m3-intro-embed-hero.png", FS + "Genba%2Fm3_intro_embed_hero.png?alt=media&token=d97e5c27-8e15-423f-b994-5ecb7e32f6bc"),
    ("m3-pdca-s03-habits-on-wheel.png", FS + "Genba%2Fm3_pdca_s03_habits_on_wheel.png?alt=media&token=20004274-e41b-44bf-8860-4e32492c7672"),
    ("m3-pdca-s07-standardise-spread.png", FS + "Genba%2Fm3_pdca_s07_standardise_spread.png?alt=media&token=e080b6fe-93c3-4b2b-9010-8eacf3855330"),
    ("m3-pdca-embed-wheel.png", FS + "Genba%2Fm3_pdca_embed_wheel.png?alt=media&token=be559535-eb93-434e-8534-005f5bd49eda"),
    ("m3-sum-s03-four-habits-integrated.png", FS + "Genba%2Fm3_sum_s03_four_habits_integrated.png?alt=media&token=dc495dc1-1526-47a4-84da-9b57ac32fb90"),
    ("m3-sum-s08-house-pillar.png", FS + "Genba%2Fm3_sum_s08_module3_house_pillar.png?alt=media&token=4d5f5662-354b-4053-a9d1-cd84d16c8dc4"),
    ("m3-sum-embed-hero.png", FS + "Genba%2Fm3_sum_embed_hero.png?alt=media&token=7d96f842-0a43-4dff-9c28-ec29fda0130c"),
    ("m3-ws-embed-baseline.png", FS + "Genba%2Fm3_ws_embed_baseline.png?alt=media&token=abefeeb0-b8e8-4d51-8442-f5087b837d3f"),
    ("m3-rf-embed-reflection.png", FS + "Genba%2Fm3_rf_embed_reflection.png?alt=media&token=544c3aac-7a22-4b61-add9-c6a92ff8ebb6"),
    ("m3-h9-s03-flow-river-rocks.png", FS + "Genba%2Fh9_s03_flow_river_rocks.png?alt=media&token=d252f2b3-55cb-4e85-bd7e-1b8ca15f9bd8"),
    ("m3-h9-s06-leader-waste-mirror.png", FS + "Genba%2Fh9_s06_leader_waste_mirror.png?alt=media&token=1b00baf4-4e9f-4242-8883-04b49bf4e2e2"),
    ("m3-h9-s09-flow-restored.png", FS + "Genba%2Fh9_s09_flow_restored.png?alt=media&token=71c578c4-2f18-4461-bac4-d5c6a8fd1510"),
    ("m3-h9-embed-flow-illustration.png", FS + "Genba%2Fh9_embed_flow_illustration.png?alt=media&token=95da1686-77a5-4938-9072-c127eafd2c8e"),
    ("m3-h10-s03-two-wheel-full.png", FS + "Genba%2Fh10_s03_two_wheel_full.png?alt=media&token=a23149f2-701d-4189-adc4-ec2964b03193"),
    ("m3-h10-s05-question-vs-answer.png", FS + "Genba%2Fh10_s05_question_vs_answer.png?alt=media&token=2740fb45-c35e-4251-a2fa-bb092bd18dbe"),
    ("m3-h10-s08-coaching-moment.png", FS + "Genba%2Fh10_s08_coaching_moment.png?alt=media&token=90486924-c5f4-411b-bf75-c2a6b6b50604"),
    ("m3-h10-embed-coaching-wheel.png", FS + "Genba%2Fh10_embed_coaching_wheel.png?alt=media&token=fa9a139a-47c4-4cfa-94cf-50159e1101f7"),
    ("m3-h11-s03-board-owned-numbers.png", FS + "Genba%2Fh11_s03_board_owned_numbers.png?alt=media&token=03230243-900f-4c9a-aa45-05db8ede5311"),
    ("m3-h11-s06-report-vs-board.png", FS + "Genba%2Fh11_s06_report_vs_board.png?alt=media&token=4ebec63d-8ac7-47a6-9be8-64ea7e150f4c"),
    ("m3-h11-s09-numbers-on-genba.png", FS + "Genba%2Fh11_s09_numbers_on_genba.png?alt=media&token=fcdfe9c2-ae15-474f-9fc0-121bb9215119"),
    ("m3-h11-embed-numbers-board.png", FS + "Genba%2Fh11_embed_numbers_board.png?alt=media&token=d1f7b40c-5851-419c-b074-d1fe095e89a8"),
    ("m3-h12-s03-fox-and-rabbits.png", FS + "Genba%2Fh12_s03_fox_and_rabbits.png?alt=media&token=36621603-1de7-41dc-966a-a6e65c11bc94"),
    ("m3-h12-s05-genba-facts.png", FS + "Genba%2Fh12_s05_genba_facts.png?alt=media&token=985807d2-def4-4a7e-842c-9ebdb7b55f9d"),
    ("m3-h12-s08-a3-thinking.png", FS + "Genba%2Fh12_s08_a3_thinking.png?alt=media&token=9ce74eb6-5317-48c9-a625-6698781d601c"),
    ("m3-h12-embed-fox-rabbits.png", FS + "Genba%2Fh12_embed_fox_rabbits.png?alt=media&token=72814ef1-98f9-434c-84c9-eb7cecb27417"),

    # -- Section 10: Module 4 — Culture Change
    ("m4-habit13-mountain-climb.jpeg", FS + "Genba%2FM4-01-m4-habit13-mountain-climb.jpeg?alt=media&token=b262f844-4cb8-496b-9f7d-7d3abb595c45"),
    ("m4-habit13-four-stages.jpeg", FS + "Genba%2FM4-02-m4-habit13-four-stages.jpeg?alt=media&token=fe39c8a6-f706-490a-90d1-18ba3f35cd14"),
    ("m4-habit14-engagement-environment.jpeg", FS + "Genba%2FM4-03-m4-habit14-engagement-environment.jpeg?alt=media&token=a06ce561-904b-425b-9139-8738101e6f8c"),
    ("m4-habit15-andon-signal.jpeg", FS + "Genba%2FM4-04-m4-habit15-andon-signal.jpeg?alt=media&token=62ee1fe9-e6f1-4de0-8085-252b81326b70"),
    ("m4-habit16-yokoten-sharing.jpeg", FS + "Genba%2FM4-05-m4-habit16-yokoten-sharing.jpeg?alt=media&token=1953e2c4-d7c1-4367-b36c-ec9aef924e4f"),
    ("m4-pdca-culture-loop.jpeg", FS + "Genba%2FM4-06-m4-pdca-culture-loop.jpeg?alt=media&token=d2b131a4-76c4-4672-8b82-b0568914deab"),
    ("m4-intro-long-game-banner.jpeg", FS + "Genba%2FM4-07-m4-intro-long-game-banner.jpeg?alt=media&token=f632baf4-d69a-43c2-9bd7-33bcab6b187d"),
    ("m4-case-study-long-game-scene.jpeg", FS + "Genba%2FM4-08-m4-case-study-long-game-scene.jpeg?alt=media&token=ce18c77b-5ada-467c-a2d2-5f8638477b17"),
    ("m4-summary-16habits-arc.jpeg", FS + "Genba%2FM4-09-m4-summary-16habits-arc.jpeg?alt=media&token=931b48aa-2df1-4110-92cb-942c36d9e3f6"),
    ("m4-bamboo-grove-parable.jpeg", FS + "Genba%2FM4-10-m4-bamboo-grove-parable.jpeg?alt=media&token=2d7ad480-7321-4a09-9f10-ee5f1e492f64"),
    ("m4-baseline-comparison-visual.jpeg", FS + "Genba%2FM4-11-m4-baseline-comparison-visual.jpeg?alt=media&token=62c49896-a6e6-42d8-ae4f-df52e67df76e"),

    # -- Sections 11, 12, 14
    ("case-study-reflection-embeds-cover.jpeg", FS + "Genba%2FCase%20Study%20-%20Learner%20Workspace%20-%20Reflection%20Embeds.jpeg?alt=media&token=a11dc48d-e2dd-47fd-9fc0-205869b94679"),
    ("inverted-pyramid.png", FS + "Genba%2Finverted%20pyramid.png?alt=media&token=a3dd182a-622e-481a-8a80-e0238d863d7f"),
    ("unlabelled-01.png", FS + "Genba%2F01.png?alt=media&token=e86e4f3a-3038-4d6b-bc84-80a274e59906"),
    ("unlabelled-11.png", FS + "Genba%2F11.png?alt=media&token=f1752e83-079c-4b59-ae6b-98bf9345725f"),
    ("unlabelled-12.png", FS + "Genba%2F12.png?alt=media&token=0eeb77f9-c804-4214-adae-f50bdbb26f5a"),

    # -- Testimonial photos (from GENBA_IKIGAI_TESTIMONIALS_REFERENCE.md)
    ("testimonial-mark-rogovi.jpeg", FS + "Genba%2FMark%20Rogovi.jpeg?alt=media&token=ef3cbbb1-d25e-46b1-a0ff-9d1264033e4d"),
    ("testimonial-sergio.jpeg", FS + "Genba%2FSergio.jpeg?alt=media&token=976f7fcf-2600-46f4-88e2-29cf6262b34b"),
    ("testimonial-jason-neal.jpeg", FS + "Genba%2FJason%20Neal.jpeg?alt=media&token=c43f5fb3-07d2-4b36-a75e-7f79e41b38ec"),

    # -- storage-copies/: bucket mirrors of files already present in assets/
    ("storage-copies/author-mark-forkun-portrait.jpg", FS + "Genba%2Fauthor-mark-forkun-portrait.jpg?alt=media&token=dc24830c-09fe-4b19-b91d-a92eee5d905b"),
    ("storage-copies/ikigai-compass-background.jpg", FS + "Genba%2Fikigai-compass-background.jpg?alt=media&token=e0b1bac4-f749-4598-be3e-ec4cc6cdc693"),
    ("storage-copies/ikigai-map-illustration.jpg", FS + "Genba%2Fikigai-map-illustration.jpg?alt=media&token=117e7d2f-499f-4724-bcd2-982a67a46cfb"),
    ("storage-copies/book-open-desk.jpg", FS + "Genba%2Fbook-open-desk.jpg?alt=media&token=c6f89529-389d-4b57-b8fa-d61e0ecd8b07"),
    ("storage-copies/book-spine-detail.jpg", FS + "Genba%2Fbook-spine-detail.jpg?alt=media&token=c7b6a48f-0f3f-4275-b4d4-8de6db0cdd40"),
    ("storage-copies/habit-checkin-desk-bg.jpg", FS + "Genba%2Fhabit-checkin-desk-bg.jpg?alt=media&token=bc570ff9-ccb2-4d28-89c0-b0ff69ddb539"),
    ("storage-copies/hero-book-floating-water.jpg", FS + "Genba%2Fhero-book-floating-water.jpg?alt=media&token=4640f142-b816-4729-a8db-ff7db74a9204"),
    ("storage-copies/book-3d-mockup-editorial.jpg", FS + "Genba%2Fbook-3d-mockup-editorial.jpg?alt=media&token=3e69f1ae-cf24-4049-8e2f-a89261e31231"),
]

HEADERS = {"User-Agent": "Mozilla/5.0 (asset download)"}
ok, fail = 0, []
for name, url in FILES:
    out = os.path.join(DEST, name)
    if os.path.exists(out) and os.path.getsize(out) > 0:
        print("skip  ", name)
        ok += 1
        continue
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=60) as r:
            data = r.read()
        with open(out, "wb") as f:
            f.write(data)
        print(f"ok    {name} ({len(data)//1024} KB)")
        ok += 1
    except Exception as e:
        print("FAIL  ", name, "-", e)
        fail.append(name)

print(f"\n{ok} ok, {len(fail)} failed")
if fail:
    print("failed:", *fail, sep="\n  ")
