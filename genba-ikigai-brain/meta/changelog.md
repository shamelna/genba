---
type: meta
title: Changelog
source: audit
status: current
---

# Changelog

- 2026-10-03: brain created from the Genba Ikigai Course project (13 project files, 3 books read or located, memory notes, project instructions). Not verified: completion status of Modules 1-4, live image tokens, current campaign pricing.
- 2026-10-04: imported from genba-ikigai-second-brain.zip into the Genba Ikigai workspace at genba-ikigai-brain/. Graph rebuilt, audit clean (122 nodes, 549 edges). Removed stale scripts/__pycache__.
- 2026-10-04: folded the workspace itself into the brain. New nodes: [[progress-dashboard]], [[assessment-app]], [[deepseek]], [[resend]], [[sensei-loop-leadership-challenges]], [[course-landing-pages]], [[ops-firestore-data-model]], [[project-app-implementation-status]], [[deploy-genba-apps]], [[decision-casestudy-modal-over-page]], sources for the student-experience doc, deployment doc, leadership-challenge content, biotech reference, practice guide and the archive. Updated companion-app, assessment product, firebase, teachable, notion, kit, ops-links-and-ids, case-study arc, module-build-status; new discrepancy rows 16-19 (Resend vs SendGrid, Firebase vs Vercel, Teachable domain, M4 case-study lecture). 13 originals copied to raw/. docs/TEST_USERS.md intentionally not copied (credentials). Flagged: dashboard Firestore collections are world-readable/writable "temporarily for testing".
- 2026-10-17: production incident — `genba.kaizenacademy.education/assessment/` returned the Firebase "Page Not Found" page. Root cause: a hosting deploy shipped a `dist/` built by `npm run build` alone, which empties `dist/` and therefore deleted `dist/assessment/` (`dist/course` survived because Vite auto-copies `public/`). Fixed by rebuilding all components and redeploying (verified 200), then adding a `predeploy: npm run build:all` hook in `firebase.json` so every hosting deploy rebuilds all three components first. Updated [[deploy-genba-apps]] and `PROJECT_STRUCTURE_AND_DEPLOYMENT.md` (now also in raw/ via its existing source node).
