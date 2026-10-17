---
type: tool
title: Resend (transactional email)
source: functions/index.js (getResend, RESEND_API_KEY); functions/package.json
status: current
updated: 2026-10-04
aliases: [email service]
---

# Resend (transactional email)

Resend (`resend` npm package, `RESEND_API_KEY` in `functions/.env`) is the email sender inside the root Cloud Functions: assessment results (`sendAssessmentEmail`), exam-pass certificate notice (`sendExamPassEmail`), cohort lead notifications (`submitCohortLead`), and feedback confirmations (`submitFeedback`). Admin copies go to admin recipients inside those functions.

Distinct from the **Firebase Trigger Email extension**, which the companion app uses for signup notifications, admin→user messages, and tier-change notices (writing `admin/sentMessages` / mail collection; templates in `emailTemplates`). Earlier notes mention SendGrid — that is stale; the deployed code uses Resend ([[known-discrepancies]] #16).

## Connects to
- This **sends for** [[assessment-app]], [[companion-app]]
- This **runs inside** [[firebase]]
