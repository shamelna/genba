---
type: source
title: PROJECT_STRUCTURE_AND_DEPLOYMENT.md (deployment bible)
source: PROJECT_STRUCTURE_AND_DEPLOYMENT.md (verbatim in raw/)
status: current
updated: 2026-10-04
aliases: [deployment guide, project structure doc]
---

# PROJECT_STRUCTURE_AND_DEPLOYMENT.md (deployment bible)

Single source of truth for how the four codebases in the Genba Ikigai workspace are built, assembled into `dist/`, and deployed to Firebase project genba-d778a:

1. Main [[companion-app]] (`src/` → `dist/`)
2. [[assessment-app]] (`assessment-app/` → `dist/assessment/`)
3. [[course-landing-pages]] (`public/course/` → `dist/course/`)
4. [[progress-dashboard]] (`progress/` → `progress/dist/`, own hosting site + functions codebase)

It catalogues the five classic deployment mistakes — nested `dist/course/course/`, assessment built to the wrong outDir, stale course pages, `firebase deploy --force` wiping the other functions codebase, and case-sensitive course subfolders — and supersedes `APP_DEVELOPMENT_SUMMARY.md` / `APP_STRUCTURE_SUMMARY.md` in the archive.

Original: workspace root `PROJECT_STRUCTURE_AND_DEPLOYMENT.md`; verbatim copy in `raw/`.

## Connects to
- This **is source for** [[deploy-genba-apps]], [[companion-app]], [[assessment-app]], [[course-landing-pages]], [[progress-dashboard]]
- This **supersedes** [[workspace-archive]]
