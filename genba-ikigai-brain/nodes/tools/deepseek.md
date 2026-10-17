---
type: tool
title: DeepSeek API (Sensei AI)
source: functions/senseiFeedback.js; docs/student-experience-course-companion.md §6; leadership-challenge-sensei-loop.md §6
status: current
updated: 2026-10-04
aliases: [Sensei AI, AI Sensei]
---

# DeepSeek API (Sensei AI)

`deepseek-chat` at api.deepseek.com powers the AI Sensei inside the [[sensei-loop-leadership-challenges]]. Key held as `DEEPSEEK_API_KEY` in `functions/.env` (the never-committed secret; the proposed per-prompt follow-up also lists it as a functions secret).

Live function: `senseiFeedback` (v2 callable, default region us-central1) with two modes — `section` (one quadrant's Q→A transcript → strict JSON `{clear, sharpen, sitWith}`, or `{insufficient, message}` when the writing is too thin) and `closing` (whole case → `{pattern, strongestHabit, growthEdge, closingChallenge}`). Prompts are written in Mark's voice; section calls inject a per-habit `HABIT_LENS`. Feedback is stored on the challenge doc with an `answerHash` (edits mark it stale) and `attempts` (max 3 regenerations per section). Daily cap: `senseiUsage/{uid}_{day}` transaction, 30/day.

Designed but flagged as a follow-up step in the spec: `senseiFollowUp` (per-prompt "push back", max 2 per prompt). Verify which is actually deployed before citing.

## Connects to
- This **powers** [[sensei-loop-leadership-challenges]]
- This **is called from** [[firebase]], [[companion-app]]
