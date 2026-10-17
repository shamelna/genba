---
type: asset
title: Course landing pages (public/course/)
source: public/course/*.html; PROJECT_STRUCTURE_AND_DEPLOYMENT.md §3; firebase.json rewrites
status: current
updated: 2026-10-04
aliases: [course pages, landing page, enrolment page]
---

# Course landing pages (public/course/)

Static HTML pages served by Firebase Hosting alongside the app — not part of the React shell. Source of truth is `public/course/`, copied to `dist/course/` before deploy.

Pages: `index.html` (main enrolment landing, "Genba Ikigai Foundations | Enrol Now"), `about/` (programme page, "Leadership Transformation Through 16 Core Habits"), `feedback/` (programme feedback form → `submitFeedback` function), `thankyou/`, and `first-ground/` ("First Ground" landing for Module 1 — Leading Self). A programme overview PDF sits at `public/course/about/Genba Ikigai Programme Overview.pdf`.

Gotchas (all in the deployment doc): always delete `dist/course` before copying or you get a nested `dist/course/course/`; subfolder names must stay lowercase to match the `firebase.json` rewrites; `npm run build` alone does not reliably refresh them — use `npm run build:all`.

## Connects to
- This **is hosted on** [[firebase]]
- This **promotes** [[genba-ikigai-foundations-course]]
- This **posts to** [[resend]]
- This **is deployed via** [[deploy-genba-apps]]
- This **is documented in** [[project-structure-and-deployment-doc]]
