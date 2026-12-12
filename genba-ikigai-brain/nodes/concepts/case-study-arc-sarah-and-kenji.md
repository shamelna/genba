---
type: concept
title: Case study arc: Sarah and Kenji
source: FOUNDATION_SPECIFICATIONS_v2.md Sarah and Kenji section; GENERIC_MODULE_TEMPLATE_v2.md Step 5
status: current
updated: 2026-11-03
aliases: [Sarah, Kenji, case study, The Diagnosis, The Mirror]
---

# Case study arc: Sarah and Kenji

A fictional story used only inside Teachable embeds and the companion app (never in presentations or marketing, [[rule-no-sarah-kenji-in-presentations]]).
- **Sarah Chen:** production manager, 8 years in, 70-hour weeks, solves every problem herself.
- **Kenji Tanaka:** Lean-TPS Genba coach, 30+ years, trained under Toyota Sensei. Never gives answers; walks the floor first, then asks precise questions.

| Module | Chapter | Core event |
|---|---|---|
| Introduction | 1 The Diagnosis | Kenji asks: when you are not here, what happens? |
| 1 | 2 The Mirror | 3-day observation assignment; she breaks it in 4 hours; Hansei begins |
| 2 | 3 The Team She Never Built | Her senior operator stopped raising ideas 3 months ago |
| 3 | 4 Stop Solving, Start Coaching | Quality crisis; Kenji: do not touch it, ask a question |
| 4 | 5 The Long Game | Six months on a team member coaches a new operator; "It's spreading." "That is Yokoten." |

Each chapter: Act 1 situation, Act 2 Genba walk, Act 3 the one question, Act 4 the turn; then three reflection questions and a pre-loaded journal prompt. One integrated scenario per module, never one per habit. Scene cards: Kenji green border with teal label; Sarah dark blue with amber label; narrator centred italic gray.

App implementation: rendered by `CaseStudyModal` inside `ModulePage` (the live, routed experience); the earlier `CaseStudyPage` chat-thread implementation is deprecated and unrouted — [[decision-casestudy-modal-over-page]]. Optional manager-level cases sit alongside in [[sensei-loop-leadership-challenges]].

## Connects to
- This **is hosted in** [[companion-app]], [[teachable]]
- This **is scripted in** [[sarah-kenji-scripts-doc]]
- This **is restricted by** [[rule-no-sarah-kenji-in-presentations]]
- This **is taught in** [[introduction-module]], [[module-1-leading-self]], [[module-2-leading-the-tribe]], [[module-3-leading-through-problem-solving]], [[module-4-leading-culture-change]]
