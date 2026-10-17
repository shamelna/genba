---
type: project
title: App implementation status (workspace repo state)
source: workspace code audit 2026-10-04; student-experience-course-companion.md; progress/README.md
status: unverified
updated: 2026-10-04
aliases: [app status]
---

# App implementation status (workspace repo state)

What the code in this workspace actually contains, as audited 2026-10-04. Pair with [[project-module-build-status]] (Teachable content status) — the app being coded does not prove a module is published.

**Built and live-capable:** companion app with all six steps of `MODULE_ORDER` (introduction → final-exam), sequential gating, three-section module pages, per-module assessment retakes, [[sensei-loop-leadership-challenges]] (generic NPI case on leading-self + biotech series), Final Exam with `examScores`, journal aggregation, admin panel, tier gating (Basic/Premium/Admin), onboarding baseline; [[assessment-app]] at `/assessment/`; [[course-landing-pages]]; [[progress-dashboard]] at site `genba-progress`; root + progress Cloud Functions (incl. `senseiFeedback` on [[deepseek]]).

**Present but deprecated:** `CaseStudyPage` family — unrouted, do not extend ([[decision-casestudy-modal-over-page]]).

**Known gaps:** dashboard Overview aggregates unwritten (mock data shown); cohort/module selectors unwired; `saveCohort` TODO; dashboard Firestore collections world-readable/writable (temporary, see [[ops-firestore-data-model]]); `senseiFollowUp` per-prompt follow-up is specified but confirm deployment.

**Not verified:** which components are currently deployed vs merely built; whether `progress/` functions are deployed; whether the biotech content is final.

## Connects to
- This **tracks** [[companion-app]], [[assessment-app]], [[progress-dashboard]], [[course-landing-pages]]
- This **is documented in** [[project-structure-and-deployment-doc]], [[student-experience-course-companion-doc]]
