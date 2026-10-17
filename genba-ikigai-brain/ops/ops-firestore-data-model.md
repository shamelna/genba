---
type: ops
title: Firestore data model, env vars and test access
source: student-experience-course-companion.md §8; firestore.rules; *.env key names; progress/README.md
status: current
updated: 2026-10-04
aliases: [data model, firestore schema]
---

# Firestore data model, env vars and test access

No credentials in this file. Rules snapshot in `raw/firestore-rules-2026-10-04.txt`.

**User-owned tree** (`users/{uid}`, users can read/write only their own; admins read all):
`course/progress` (per-module `started/completed/practiceCompleted/caseStudyCompleted/summaryCompleted` flags), `reflections/{moduleId}-{ts}` and `{moduleId}-act{n}` (deprecated path), `journalEntries` (types: `genba-moment`, `stop-and-think`, `baseline`, `case-study-reflection`, `daily-practice`, `habit-insight`, `leadership-challenge` + legacy `habit`/`bus`/`ikigai`/`intention`), `assessments/assessment-{ts}`, `practiceLog`, `checkins`, `bus`, `ikigai/map`, `intentions`, `leaderChallenges/{challengeId}`; field `optionalCaseStudySeries` on the user doc.

**Top-level:** `examScores/{uid}`, `admin/sentMessages`, `emailTemplates`, `meta` (seed flags), `senseiUsage/{uid}_{day}` (AI daily cap), `assessments` (standalone assessment-app leads), and the dashboard collections `cohorts`, `enrollments`, `progressEvents`, `courses`, `overviewStats`, `completionDistribution`, `pillarProgress`, `atRiskStudents`, `recentCompletions`, `unmappedEnrollments`, `cohortStats`, `dashboardUsers`.

**Security posture:** dashboard collections are `allow read, write: if true` — marked "temporarily open for testing" in firestore.rules. Treat as a known exposure to tighten before real student data matters. Admin allowlist in rules: `learn@continuousimprovement.education`, `admin@genbatest.com`.

**Test access:** three seeded users (admin / basic / premium tiers at `@genbatest.com`, seeded by `src/utils/seedTestUsers.js`). Credentials live in workspace `docs/TEST_USERS.md` — deliberately not copied into the brain.

**Env var names (values never stored here):** app `.env`: `VITE_FIREBASE_*` (6 keys) + `VITE_ADMIN_EMAILS`; `functions/.env`: `TEACHABLE_SCHOOL_ID/URL`, `TEACHABLE_API_KEY`, `TEACHABLE_CLIENT_ID/SECRET`, `TEACHABLE_REDIRECT_URI`, `RESEND_API_KEY`, `KIT_API_KEY`, `NOTION_TOKEN`, `NOTION_DATABASE_ID`, `DEEPSEEK_API_KEY`; `progress/.env.local`: `VITE_FIREBASE_*`.

## Connects to
- This **supports** [[companion-app]], [[progress-dashboard]], [[assessment-app]]
- This **is governed by** [[firebase]]
- This **is documented in** [[student-experience-course-companion-doc]]
