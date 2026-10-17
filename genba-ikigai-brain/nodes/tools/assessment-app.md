---
type: tool
title: Assessment app (assessment-app/ codebase)
source: assessment-app/ code; PROJECT_STRUCTURE_AND_DEPLOYMENT.md §2; scripts/backfill-kit.js, backfill-notion.js
status: current
updated: 2026-10-04
aliases: [standalone assessment]
---

# Assessment app (assessment-app/ codebase)

The standalone React/Vite implementation of [[genba-ikigai-assessment]], in `assessment-app/` at workspace root. Its `vite.config.js` sets `base: '/assessment/'` and `outDir: ../dist/assessment` — the build lands inside the main app's `dist/`, and the firebase.json rewrite `/assessment/**` → `/assessment/index.html` handles routing. Live at https://genba.kaizenacademy.education/assessment/.

It is not wired to Firebase client SDK directly; it calls the root Cloud Functions over HTTPS at `https://us-central1-genba-d778a.cloudfunctions.net` (`saveAssessment`, `sendAssessmentEmail`, `getAssessmentResults`, `submitCohortLead`). Results render as pillar radar (recharts) and downloadable PDF (jsPDF). Icons via lucide-react.

Lead flow: submissions are stored in the Firestore `assessments` collection (see `firestore-assessments-sample.json` in raw/), pushed to [[notion]] "Assessment Takers" database and tagged in [[kit]] (`genba-assessment-completed`, `genba-individual`, `genba-corporate`). `scripts/backfill-kit.js` and `scripts/backfill-notion.js` re-sync historical assessments using a `gcloud` access token — both need their API key env vars set.

## Connects to
- This **implements** [[genba-ikigai-assessment]]
- This **runs on** [[firebase]]
- This **feeds** [[kit]], [[notion]]
- This **is deployed via** [[deploy-genba-apps]]
- This **is documented in** [[project-structure-and-deployment-doc]]
