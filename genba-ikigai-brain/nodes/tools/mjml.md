---
type: tool
title: MJML (compiled email)
source: Project memory notes (tools-and-technical-notes, ways-of-working)
status: current
updated: 2026-10-03
aliases: []
---

# MJML (compiled email)

Compile with the binary directly: `./node_modules/.bin/mjml in.mjml -o out.html --config.minify=true --config.validationLevel=strict` from /home/claude; `npx mjml` fails here due to npmrc conflicts. Set container width in both `mj-body` and `mj-attributes`. Emails use the dark-on-light logo ([[brand-and-image-assets]]).

## Connects to
- This **builds** [[write-marketing-post]]
