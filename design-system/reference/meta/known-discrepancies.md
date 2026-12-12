---
type: meta
title: Known discrepancies
source: audit of all project files, 2026-10-03
status: current
---

# Known discrepancies

Where two sources disagree, the canonical answer wins. Newest project instruction beats older specification files; the book beats everything for content.

| # | Topic | Conflicting sources | Canonical answer | Why |
|---|---|---|---|---|
| 1 | Author's name | Instruction line says "Mark Fokun"; the book's own testimonials print "Forkan" once | **Mark Forkun** | Title page and every other file use Forkun |
| 2 | Sarah and Kenji | [[foundation-specifications-v2]] puts Kenji pull-quote slides (Pattern E, "Kenji's insight") in every habit deck and lists narrator voices for Kenji and Sarah | Never in presentations or marketing; allowed only in Teachable embeds, case study files and the app | Newest project instruction, [[rule-no-sarah-kenji-in-presentations]] |
| 3 | Slides per deck | [[generic-module-template-v2]] sketches an 8-slide habit lesson | **10 to 15 slides** | Newest instruction, [[rule-slide-count-and-narration]]; the Introduction deck was 10 slides |
| 4 | Ikigai visual | Foundation Specs list the ikigai map illustration and a four-circle "Genba Ikigai.png" | **Cairn illustration** | Four-circle Venn retired 8 Aug 2026 ([[decision-retire-four-circle-venn]]) |
| 5 | Gradients and shadows | Colour file lists gradient and shadow "brand extensions" | None in slides, embeds or illustrations | Foundation Specs and project instructions ban them; the extensions are for the app UI only |
| 6 | Habit names | Foundation: "Humility — Inverted Pyramid", "Integrity — Building Your Word", "Respect — Mutual Trust", "Visual Management", "Andon — Supporting Others". Marketing/book subtitles: "Humility & Gratitude", "Integrity", "Respect & Mutual Trust", "Visual Management/Genba", "Andon (Supporting Others)" | Course content uses the Foundation names; marketing may use the book chapter titles | [[rule-canonical-habit-names]], [[sixteen-habits]] |
| 7 | Pillar 2 order | Marketing pillar list: Visual Management, Mendoumi, Celebrating, Build and Develop the Tribe | 5 Visual Management, 6 Building and Leading the Tribe, 7 Mendoumi, 8 Celebrating | Book Contents and Foundation Specs |
| 8 | Notion database 1cd332c0... | Instruction: Ahmed's task logging database. Memory ways-of-working: "All Meeting Actions Tracker". Memory tools notes: tracker is de058652-79f1-4f66-85ce-274d242a1029 and 1cd332c0 is the task logging database | Write Ahmed's tasks to **1cd332c0ecfd4726a78bccd0bcb4df82** | Direct instruction; verify the schema by fetching the database before writing ([[rule-notion-task-routing]]) |
| 9 | Voice guide filename | Memory calls it MARK_FORKUN_VOICE_GUIDE.md; project file is Mark_Voice_Guide_v2__3rd_person | Same document; use [[mark-voice-guide]] | Naming only |
| 10 | "Best practice" | Voice guide bans the phrase; Habit 16 title and course name use "Sharing Best Practice" | Keep it only as the habit's name | Habit names are fixed |
| 11 | Book files named .pdf | The three books and several others are plain text, not PDF | Stored as .txt in raw/ | Verified by file inspection |
| 12 | Book endorsements vs approved testimonials | Book prints ten endorsements; the approved public list has three | Only the three approved; ask Ahmed before reusing a book endorsement | [[rule-testimonial-gatekeeping]] |
| 13 | Companion app image URLs | Some files give `/assets/...` paths, others root paths; filenames hashed per deploy | Verify against the live site before use | [[brand-and-image-assets]] |
| 14 | Webinar offer | Marketing sheet states $469 until 1 Sep 2026 | Treat as expired; ask Ahmed | Date has passed ([[project-webinar-launch-2026]]) |
| 15 | Embed prefixes | Foundation lists .lo- and .wb-; Teachable embed file does not; memory mentions .im-, .rp-, .qz0-.qzf- | Union recorded in [[teachable-embed-namespaces]] | Avoid prefix clashes |
| 16 | Email service | Memory/old docs say SendGrid; README says Firebase Trigger Email extension | **Resend** in root functions (`RESEND_API_KEY`, `resend` dep) for transactional mail; Trigger Email extension for app notifications | Deployed code, audited 2026-10-04 ([[resend]]) |
| 17 | Companion app hosting | Memory notes say Vercel; `vercel.json` exists in repo | **Firebase Hosting** (`genba-d778a.web.app` + genba.kaizenacademy.education) | PROJECT_STRUCTURE_AND_DEPLOYMENT.md + firebase.json; vercel.json may be a legacy/alternate config |
| 18 | Teachable domain | ops notes put Teachable under academy.continuousimprovement.education; app code links students to genbaacademy.com | Both appear live; verify which is canonical before publishing links | [[ops-links-and-ids]], student-experience doc §8 |
| 19 | Module 4 case study | App tracks `caseStudyCompleted` for culture-change; `LECTURE_SECTION_MAP` has no case-study lecture for it | Intentional asymmetry noted in code comments; app state is authoritative for gating | progress/functions/webhook.js comment |
| 20 | Module build status | `Update/genba_ikigai_full_curriculum.docx` table: Module 1 BUILDING, Modules 2-4 PLANNED, all presentations PENDING | The OneDrive production folder holds finished decks, rendered videos and image sets for all modules plus issued certificates — media-complete; Teachable publish state still unverified | [[foundation-slide-decks]], [[project-module-build-status]], [[course-completion-certificate]] |
| 21 | Case study card colours | [[case-study-arc-sarah-and-kenji]] note: Kenji green/teal border, Sarah dark blue/amber; Week-1 script docx: amber borders = Kenji, blue-dark = Sarah | Verify against the live `CaseStudyModal` component before changing embeds or decks | sarah_kenji_week1_script_MF_suggestions.docx vs earlier spec |
| 22 | Pilot roster names | Pilot List.xlsx: "Marko Raski", "Mohamed (Mo)"; certificate PDF: "Marko Roski"; testimonials file: "Mohamed Mousa" | Spellings unverified — confirm with Ahmed before publishing either | [[ops-pilot-list]], [[consent-pending-pilot-participants]] |
| 23 | IEDP vs IEDM naming | Enriched DB notes say "IEDM" (Integrated Employee Development Map); Outreach Plan step 0 lists naming as undecided (Plan vs Map) | Undecided — pending agreement with Mark (target 2026-11-10) | [[ops-industrial-associations-database]] |
