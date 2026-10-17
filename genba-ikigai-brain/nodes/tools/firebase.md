---
type: tool
title: Firebase (project genba-d778a)
source: Project memory notes (tools-and-technical-notes, ways-of-working)
status: current
updated: 2026-10-03
aliases: []
---

# Firebase (project genba-d778a)

Firestore, Cloud Storage bucket image-upload-ka.firebasestorage.app (Genba/ folder holds the images), Cloud Functions, Hosting. IDs and endpoints in [[ops-links-and-ids]]; data model in [[ops-firestore-data-model]]. Storage image URLs carry download tokens; duplicates exist ([[brand-and-image-assets]]).

Hosts four components on one project: main app + assessment + course pages on the default site (`genba-d778a.web.app`, custom domain genba.kaizenacademy.education) and [[progress-dashboard]] on site `genba-progress`. **Two functions codebases share the project:** root `functions/` (teachableCallback, saveAssessment, sendAssessmentEmail, getAssessmentResults, submitCohortLead, sendExamPassEmail, submitFeedback, senseiFeedback) and `progress/functions/` (codebase `progress`: teachableWebhook, nightlyTeachableSync, manualSync, refreshDashboardStats, diagnoseStudent, repairAllUserLinks, listAssessments, debugLectures, onAppProgressUpdate, syncExistingAppProgress). Never force-deploy functions — see [[deploy-genba-apps]].

## Connects to
- This **stores** [[brand-and-image-assets]]
- This **supports** [[companion-app]], [[assessment-app]], [[progress-dashboard]], [[course-landing-pages]]
- This **is deployed via** [[deploy-genba-apps]]
