---
type: tool
title: Genba Ikigai Companion app
source: FOUNDATION_SPECIFICATIONS_v2.md Companion App; Project memory notes (tools-and-technical-notes, ways-of-working)
status: current
updated: 2026-10-03
aliases: [app, companion]
---

# Genba Ikigai Companion app

Web app at https://genba.kaizenacademy.education (Firebase Hosting site `genba-d778a.web.app`; a `vercel.json` exists but Firebase is the documented deploy — see [[known-discrepancies]] #17). React 18, Vite, Firebase Auth and Firestore, Tailwind (`gi-*` palette), Recharts, React Router. Source lives at the workspace root (`src/`); full student-flow and data-model detail is in [[student-experience-course-companion-doc]].

Course flow: `MODULE_ORDER` = introduction → leading-self → leading-tribe → problem-solving → culture-change → final-exam. Modules unlock sequentially; each module page has three gated sections (Practice & Reflection, Case Study, Module Summary) plus an optional 4th — [[sensei-loop-leadership-challenges]]. Tiers: Basic (Habits coach, journal, case studies), Premium (adds Compass: BUS check-in + Ikigai Map — do not touch), Admin. Sign-in is gated to Teachable enrolment (course 2959484) via `teachableCallback` OAuth plus email/Google auth.

Journal types: Genba Ikigai Moment, Stop and Think, Baseline, case-study-reflection, daily-practice, habit-insight, leadership-challenge. Full schema in [[ops-firestore-data-model]].
Paths used in course copy: Case Study → [Module]; Journal → New Entry → [Entry Type]; My Journey → Baseline; Home → Daily Practice; Progress (bottom nav). Case study chapters are scene-by-scene with a video background behind dialogue cards. Deprecated code paths are listed in [[decision-casestudy-modal-over-page]] — do not build on them. Repo-level changes ship via [[deploy-genba-apps]]; content-driven changes go through [[request-a-windsurf-prompt]].

## Connects to
- This **hosts** [[case-study-arc-sarah-and-kenji]], [[genba-ikigai-assessment]], [[sensei-loop-leadership-challenges]]
- This **runs on** [[firebase]]
- This **is changed through** [[request-a-windsurf-prompt]]
- This **is deployed via** [[deploy-genba-apps]]
- This **is accompanied by** [[genba-ikigai-foundations-course]]
- This **is tracked by** [[progress-dashboard]]
- This **is documented in** [[student-experience-course-companion-doc]], [[project-structure-and-deployment-doc]], [[practice-reflection-guide-doc]]
- This **is governed by** [[decision-casestudy-modal-over-page]]
