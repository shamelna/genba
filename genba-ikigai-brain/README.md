# Genba Ikigai Foundations Second Brain

A graph-structured second brain for Ahmed's Genba Ikigai Foundations course project (Mark Forkun's book and the Kaizen Academy course built on it). **Nouns are nodes, verbs are edges, one idea per markdown file, and every file links to what it connects to.**

## Start here
Open `00_MAP.md`. Everything is reachable from it.

## Layout
| Folder | Holds |
|---|---|
| `nodes/` | Nouns: people, orgs, concepts, sources, tools, products, assets, series, events |
| `workflows/` | Verbs written down: repeatable processes |
| `rules/` | Standards and constraints, plus a checklist |
| `projects/` | Live work with status and next steps |
| `decisions/` | Choices made, with reasons |
| `ops/` | IDs, endpoints, gotchas (internal; excluded with `--exclude-ops`) |
| `graph/` | Generated edge list and Mermaid overview |
| `meta/` | Known discrepancies, changelog, version history, templates |
| `raw/` | Verbatim originals. They outrank every digest here |

## Source of truth
If a node and an original in `raw/` disagree, the original wins. Fix the node and log it in `meta/known-discrepancies.md`.

## Keeping it alive
New fact: edit the node. New relationship: add a `- This **verb** [[target]]` line under "Connects to". New process: new file in `workflows/`. Then run `python scripts/build_graph.py .` to refresh the map and audit.

Created 2026-10-03.


## Notes on the originals
- `raw/` holds the book (2nd edition), the two PDCA reference books, and every project reference file. Three books and a few others were stored as `.pdf` but are plain text, so they are saved as `.txt`.
- **Confidential:** `raw/` includes private pilot feedback in the testimonials file. Keep the zip internal.
- `ops/` holds Notion IDs, URLs and endpoints. No passwords or keys are stored.
- Not verified: which modules are live, current campaign pricing, and which duplicate Firebase image token is live.
