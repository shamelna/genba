---
type: source
title: Leadership Challenge content + integration spec
source: "New case study/leaderChallenges.js" and "New case study/leadership-challenge.md" (verbatim in raw/)
status: current
updated: 2026-10-04
aliases: [leaderChallenges.js, NPI case study]
---

# Leadership Challenge content + integration spec

The content file and implementation spec behind the [[sensei-loop-leadership-challenges]].

`leaderChallenges.js` (workspace `src/data/`, verbatim in `raw/`): all content + pure helpers for the NPI "New Product Implementation Process" case (Mark Forkun, Sept 2026) and the biotech series. Header rules: answer ids are stable `[a-z0-9_]`, never renamed or reused once students have saved answers; wording can change freely; `SENSEI_AI_LIMITS` = 2 follow-ups per prompt, 30/day.

`leadership-challenge.md` (verbatim in `raw/` as `leadership-challenge-sensei-loop.md`): the original integration spec — file list, student experience, the 51-answer completion rule per role, persistence model, journal/dashboard wiring, the `senseiFollowUp` AI design, ordered integration steps, test checklist, and **five open content questions for Mark** (role-specific Humility prompts, scripted "You" lines reading as R&D, Integrity Sensei Q1 framing, "Section One" vs "Leading Self" wording, transcription clean-ups).

## Connects to
- This **is source for** [[sensei-loop-leadership-challenges]]
- This **is written by** [[mark-forkun]]
- This **is stored in** [[workspace-archive]]
