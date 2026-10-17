---
type: tool
title: Progress dashboard (progress/ app)
source: progress/README.md; progress/functions/*.js; PROJECT_STRUCTURE_AND_DEPLOYMENT.md §4
status: current
updated: 2026-10-04
aliases: [admin dashboard, genba-progress]
---

# Progress dashboard (progress/ app)

Standalone admin app for Ahmed and Mark that tracks student progress per course and cohort, in `progress/` in the workspace. React + Vite; pages: Overview (stat cards, completion distribution, pillar radar, at-risk table, recent completions), Cohorts (coupon→cohort mapping, unmapped enrollments), Courses, Students. Reads Firestore collections (`enrollments`, `cohorts`, `progressEvents`, aggregates) via `useCollection`, which falls back to `src/mockData.js` until live data exists.

Runs on the same Firebase project genba-d778a but is a **separate hosting site** (`genba-progress`, hosting target `progress`) and a **separate functions codebase** (`codebase: progress` in progress/firebase.json): `teachableWebhook` (Teachable→Firestore, protected only by a shared-secret query param — Teachable does not sign payloads), `nightlyTeachableSync`/`manualSync` (REST reconciliation with pagination + backoff, lecture→section map `LECTURE_SECTION_MAP`), `refreshDashboardStats`, `diagnoseStudent`, `repairAllUserLinks`, `listAssessments`, `debugLectures`, `onAppProgressUpdate` (Firestore trigger mirroring app progress), `syncExistingAppProgress`, `cohort.js` coupon resolver.

Known placeholders (per its README): overview aggregates aren't written by any function yet so Overview shows mock data; cohort/module selectors unwired; `saveCohort` TODO.

## Connects to
- This **reads from** [[teachable]]
- This **runs on** [[firebase]]
- This **tracks** [[companion-app]], [[genba-ikigai-assessment]]
- This **is deployed via** [[deploy-genba-apps]]
- This **is documented in** [[project-structure-and-deployment-doc]]
