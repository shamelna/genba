---
type: tool
title: Notion
source: Project memory notes (tools-and-technical-notes, ways-of-working); Project instructions (user statement), Oct 2026
status: current
updated: 2026-10-03
aliases: []
---

# Notion

Project management, meeting records, action tracking, social tasks, asset library. Rules: fetch the database first to confirm schema; omit `template_id` entirely rather than null; dates need `date:Field:start` and `is_datetime: 0`; checkboxes use `__YES__`/`__NO__`; percentages are decimals. Database IDs are in [[ops-links-and-ids]] — including "Assessment Takers" (`3b0f9314-d1f7-80e9-855d-eafc17587571`, created 2026-08-02), which receives [[assessment-app]] leads via the root functions and `scripts/backfill-notion.js`.

## Connects to
- This **stores** [[process-meeting-transcript]]
- This **is driven by** [[rule-notion-task-routing]]
- This **is automated by** [[n8n]]
