---
type: concept
title: Sensei Loop — optional Leadership Challenge case studies
source: leadership-challenge-sensei-loop.md; student-experience-course-companion.md §6; src/data/leaderChallenges.js
status: current
updated: 2026-10-04
aliases: [leadership challenge, optional case study, sensei loop]
---

# Sensei Loop — optional Leadership Challenge case studies

Optional, manager-level case studies in the [[companion-app]] that sit **outside** the three required module sections. A module page shows a 4th card ("Leadership Challenge" / "Optional Case Study", gold accent, "For Middle & Senior Management") only when `LEADER_CHALLENGES` has an entry for it. It never gates module completion, the next-module unlock, or the Final Exam, and Reset Module Progress leaves it alone; until the main case study is done it shows a soft "Best after the Sarah & Kenji case study" hint.

**Series.** `LEADER_CHALLENGE_SERIES` + `LEADER_CHALLENGES` keyed by challengeId in `src/data/leaderChallenges.js`. A series picker ("choose the case study closest to your industry") saves to `users/{uid}.optionalCaseStudySeries`; other series stay under a collapsed list. Today: `generic` — the NPI (New Product Implementation) case by Mark Forkun (Sept 2026), 3 seats, 51 required answers, Leading Self only; and `biotech` — the NVX-214 technology-transfer case, a planned four-module arc with the same stakeholders, 5 seats, ~68 answers, adding a stakeholder table, a "What the Genba knows" bridge page and a role-to-role agreements stage.

**Mechanic.** The student picks a seat (role), reads situation → meeting → first take → meets the Sensei → works a PDCA wheel of four quadrants (Hansei/Plan, Humility/Do, Integrity/Check, Respect/Act; Hansei opens first, the rest unlock after it). Each quadrant: scripted dialogue + prompts → reflect → commit → optional AI Sensei feedback ([[deepseek]]). Wrap-up: redesigned next-meeting agenda quoting the student's own commitments, personal PDCA plan (pre-filled), 4+1 key learning points. Answers need 15+ chars to count.

**Persistence.** `users/{uid}/leaderChallenges/{challengeId}` is the source of truth (`setDoc merge`; never writes `course/progress`); localStorage draft `gi-draft-lc-*`; first completion writes journal entry `lc-{challengeId}-{ts}` of type `leadership-challenge` (compass icon, gold, "Challenges" filter) and drives the dashboard "My Commitments" card. Answer ids are stable `[a-z0-9_]` — never rename or reuse (see [[leadership-challenge-content]]).

## Connects to
- This **is hosted in** [[companion-app]]
- This **is powered by** [[deepseek]]
- This **is based on** [[pdca]], [[habit-01-hansei]], [[habit-02-humility]], [[habit-03-integrity]], [[habit-04-respect]]
- This **is written by** [[mark-forkun]]
- This **is documented in** [[leadership-challenge-content]], [[biotech-series-student-reference-doc]]
- This **follows** [[decision-casestudy-modal-over-page]]
