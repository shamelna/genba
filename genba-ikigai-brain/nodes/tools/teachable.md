---
type: tool
title: Teachable (course platform)
source: Project memory notes (tools-and-technical-notes, ways-of-working); FOUNDATION_SPECIFICATIONS_v2.md
status: current
updated: 2026-10-03
aliases: [Teachable platform]
---

# Teachable (course platform)

Hosts the course lessons: Video, Text & Images, Custom code (HTML embeds), Embed (narrated presentations, podcast), PDF, and native quizzes (80% pass unlocks the next module). Never name the platform in learner-facing credits. Embed scripts: `document.currentScript` is null when Teachable re-parses script tags, so use a `data-ic-ready` attribute guard with a `getRoot()` fallback. A Teachable API plus Firestore feeds the progress dashboard. Seat purchase page and course URL are in [[ops-links-and-ids]]; the app's completion checklist links out to genbaacademy.com for quizzes ([[known-discrepancies]] #18).

App integration (root functions): `teachableCallback` handles SSO OAuth sign-in — only users enrolled in course **2959484** may enter the companion app. Gotcha in code comments: the SSO token endpoint is `sso.teachable.com/.../oauth_provider/token`; `developers.teachable.com` is a separate OAuth system and mismatched codes fail there. Progress tracking: `teachableWebhook` (shared-secret query param — Teachable payloads are unsigned) and `nightlyTeachableSync` map lecture IDs to module sections via `LECTURE_SECTION_MAP`. Note: Module 4 (culture-change) has **no case-study lecture** on Teachable, though the app tracks `caseStudyCompleted` for it.

## Connects to
- This **hosts** [[genba-ikigai-foundations-course]], [[standard-module-structure]]
- This **receives** [[build-a-teachable-embed]]
- This **feeds** [[firebase]], [[progress-dashboard]]
- This **gates** [[companion-app]]
