---
type: decision
title: CaseStudyModal is the case study renderer; CaseStudyPage family is deprecated
source: student-experience-course-companion.md §3b, §8
status: current
updated: 2026-10-04
aliases: []
---

# CaseStudyModal is the case study renderer; CaseStudyPage family is deprecated

Decided in code (before 2026-10-04): `ModulePage` + `CaseStudyModal` (act-by-act paged reader in a full-screen modal) is the live Sarah & Kenji case study experience, routed via `/module/:moduleId` and `/case-study/:moduleId`.

The earlier immersive chat-thread implementation — `CaseStudyPage.jsx`, `CaseStudyScene.jsx`, `ActReflectionModal`, `ReflectionPanel`, and `MainContentArea.jsx` — is **deprecated and unrouted**: `App.jsx` does not mount `MainContentArea`, the sole importer of `CaseStudyPage`. The `perActReflections` content model and `saveActReflection` / `getActReflections` services exist only to support the deprecated path.

Rule: do not build new features on the deprecated family; extend `CaseStudyModal` and `SceneBlock` (extracted, shared, adds `act` divider and `speaker` types). Answers stored by the modal use `{index: text}` while the deprecated page used `[{question, answer}]` — readers handle both.

## Connects to
- This **governs** [[companion-app]], [[case-study-arc-sarah-and-kenji]]
- This **is documented in** [[student-experience-course-companion-doc]]
- This **is followed by** [[sensei-loop-leadership-challenges]]
