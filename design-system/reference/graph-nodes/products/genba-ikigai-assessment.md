---
type: product
title: Genba Ikigai free assessment (lead magnet)
source: GENBA_IKIGAI_MARKETING_RESOURCES.md §2; memory (tools)
status: current
updated: 2026-10-03
aliases: [assessment, lead magnet]
---

# Genba Ikigai free assessment (lead magnet)

Free assessment that maps a leader's current habits against the four pillars; results shown as a spider (radar) chart, delivered by email and PDF. A lead magnet for the course. Two implementations exist: the 20-statement in-app assessment embedded in the [[companion-app]] (onboarding baseline + per-module retakes), and the standalone lead-magnet app [[assessment-app]] at `/assessment/` which stores submissions in Firestore `assessments`, emails results via [[resend]] (not SendGrid — [[known-discrepancies]] #16), and pushes leads to [[kit]] tags and the [[notion]] "Assessment Takers" database.

## Connects to
- This **feeds** [[genba-ikigai-foundations-course]]
- This **runs on** [[companion-app]]
- This **is implemented by** [[assessment-app]]
- This **feeds** [[kit]], [[notion]]
