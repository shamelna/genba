---
type: tool
title: n8n automation
source: Project memory notes (tools-and-technical-notes, ways-of-working); memory (n8n-automation)
status: current
updated: 2026-10-03
aliases: [n8n]
---

# n8n automation

Self-hosted via Docker. Pipelines: MS Teams webinar registrants to Kit and Notion; meeting transcript processing. Gotcha: in a Run Once for All Items Code node that drops items, downstream `.item` lookups break unless `pairedItem` is set explicitly.

## Connects to
- This **feeds** [[kit]], [[notion]]
