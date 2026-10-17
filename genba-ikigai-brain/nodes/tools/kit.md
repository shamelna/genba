---
type: tool
title: Kit (ConvertKit) email platform
source: Project memory notes (tools-and-technical-notes, ways-of-working)
status: current
updated: 2026-10-03
aliases: [ConvertKit]
---

# Kit (ConvertKit) email platform

Email marketing and sequences for Kaizen Academy. Gotchas: rate limiting needs `batchSize: 1` together with `batchInterval: 600`; `POST /v4/tags/{id}/subscribers` with only an email address auto-creates subscribers even when an upsert failed. Compiled email design comes from [[mjml]]. n8n syncs registrants into it ([[n8n]]).

Assessment lead tags (used by `scripts/backfill-kit.js` and the live flow): `genba-assessment-completed`, `genba-individual`, `genba-corporate`. Historical tags guide is archived (`ASSESSMENT_KIT_TAGS_GUIDE.md` in [[workspace-archive]]). API key env var: `KIT_API_KEY` (functions/.env), base `https://api.kit.com`.

## Connects to
- This **receives** [[write-marketing-post]]
- This **is fed by** [[n8n]], [[assessment-app]]
- This **uses** [[mjml]]
