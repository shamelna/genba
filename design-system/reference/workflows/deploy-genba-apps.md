---
type: workflow
title: Deploy the Genba apps (hosting + functions)
source: PROJECT_STRUCTURE_AND_DEPLOYMENT.md; package.json scripts; progress/README.md
status: current
updated: 2026-10-17
aliases: [deploy, firebase deploy]
---

# Deploy the Genba apps (hosting + functions)

All components deploy to Firebase project `genba-d778a` from the workspace root (`C:\Users\eng_a\Documents\Genba Ikigai`).

## Main deploy (companion app + assessment + course pages)

```bash
firebase deploy --only hosting
# or: npm run deploy:hosting  (same thing)
```

Since 2026-10-17, `firebase.json` has a `predeploy` hook that runs `npm run build:all` automatically before every hosting deploy — it rebuilds `src/`, builds `assessment-app` into `dist/assessment`, and re-copies `public/course` into `dist/course`. A plain `npm run build` followed by `firebase deploy` can no longer ship a partial `dist/`.

If the hook is ever removed, `build:all` must be run manually first — `npm run build` alone empties `dist/` and deletes `dist/assessment/`, which is exactly how `/assessment/` 404'd in production on 2026-10-17 (fixed same day by redeploying after adding the hook). Verify `dist/` contains `index.html` + `assets/`, `assessment/index.html`, and `course/` (with lowercase `about`, `feedback`, `thankyou`, `first-ground`) before deploying.

## Progress dashboard

```bash
cd progress
npm run build
firebase deploy --only hosting:progress      # site: genba-progress
firebase deploy --only functions             # codebase "progress"
firebase deploy --only firestore
# or: deploy_now.bat does build + functions + hosting + manual sync
```

## Functions (root codebase)

```bash
firebase deploy --only functions             # from repo root
firebase deploy --only functions:senseiFeedback   # single function
firebase deploy --only firestore:rules
```

## Never do

1. `firebase deploy --force` from either directory — and always answer **No** when asked to delete functions from the other codebase. Root `functions/` and `progress/functions/` are separate codebases in one project; a force deploy can wipe the other.
2. `Copy-Item public\course dist\course` without deleting `dist\course` first — creates `dist/course/course/`.
3. Assume `assessment-app/dist/` is the output — it builds to root `dist/assessment/`.
4. Rename course subfolders to uppercase — rewrites match lowercase only.
5. Deploy hosting before confirming all three components are fresh in `dist/`.

## Connects to
- This **deploys** [[companion-app]], [[assessment-app]], [[course-landing-pages]], [[progress-dashboard]]
- This **targets** [[firebase]]
- This **is documented in** [[project-structure-and-deployment-doc]]
