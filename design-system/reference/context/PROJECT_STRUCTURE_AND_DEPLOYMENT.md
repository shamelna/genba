# Genba Ikigai — Project Structure & Deployment Guide

This repository contains **four separate but related codebases** that share the same Firebase project (`genba-d778a`). This file is the single source of truth for how they are built, assembled into `dist/`, and deployed.

## The Four Components

| # | Component | Source | Build Output | Purpose |
|---|---|---|---|---|
| 1 | Main Companion App | `src/`, `index.html`, `package.json` | `dist/index.html` + `dist/assets/` | React/Vite SPA for daily habit coaching, journal, compass, learning dashboard |
| 2 | Assessment App | `assessment-app/` | `dist/assessment/` | Standalone React assessment with ConvertKit / Resend backend |
| 3 | Course Landing Pages | `public/course/` | `dist/course/` | Static HTML landing page + about / feedback / thankyou pages |
| 4 | Progress Dashboard | `progress/` | `progress/dist/` | Separate admin dashboard for Teachable + app progress tracking |

Shared resources:
- Firebase project: `genba-d778a`
- Default hosting URL: `https://genba-d778a.web.app`
- Custom domain: `genba.kaizenacademy.education` (CNAME → `genba-d778a.web.app`)
- Firestore database (dashboard reads `enrollments`, `cohorts`, `assessments`, etc.)
- Root `functions/` and `progress/functions/` are both in the same Firebase project but are separate codebases

---

## 1. Main Companion App

```bash
# From repo root
npm install      # if needed
npm run build
```

- Vite config is `vite.config.js` at the repo root.
- Build output goes to `dist/`.
- `public/` is Vite's default `publicDir`; `npm run build` copies `public/` files into `dist/`.
- This is **not** enough on its own to publish the latest course or assessment pages — those must be built/copied separately (see below).
- Deploy: `firebase deploy --only hosting` from the repo root.

---

## 2. Assessment App

```bash
cd assessment-app
npm install      # if needed
npm run build
```

- **Critical:** `assessment-app/vite.config.js` sets `outDir` to `../dist/assessment`.
- The build output is in **`dist/assessment/` at repo root**, not `assessment-app/dist/`.
- After building, verify:
  ```powershell
  Test-Path "dist/assessment/index.html"  # should return True
  ```
- Deploy: `firebase deploy --only hosting` from the repo root. The rewrite `/assessment/**` → `/assessment/index.html` handles client-side routing.

---

## 3. Course Landing Pages

Source of truth is the static folder `public/course/`.

```text
public/course/
├── index.html      # main landing page
├── about/index.html
├── feedback/index.html
└── thankyou/index.html
```

`firebase.json` rewrites:
- `/course/**` → `/course/index.html`
- `/course/about/**` → `/course/about/index.html`
- `/course/feedback/**` → `/course/feedback/index.html`
- `/course/thankyou/**` → `/course/thankyou/index.html`

### Copy `public/course` to `dist/course` before deploy

Because `public/course` is a static subfolder, it may be copied by Vite but can be stale or accidentally nested. Before any deploy, run:

```powershell
# From repo root
Remove-Item dist\course -Recurse -Force
Copy-Item public\course dist\course -Recurse
```

Then verify the live file is the latest:
```powershell
Select-String -Path "dist\course\index.html" -Pattern "course-promos"
```

**Common `Copy-Item` mistake:** If `dist\course` already exists, `Copy-Item public\course dist\course -Recurse -Force` will create `dist\course\course\` instead of replacing `dist\course\index.html`. Always remove `dist\course` first or copy the contents (`public\course\*` to `dist\course`) instead.

### Case-sensitivity note

`firebase.json` uses lowercase `/course/about/**`, `/course/feedback/**`, and `/course/thankyou/**`. The folders inside `public/course` and `dist/course` must be lowercase (`about`, `feedback`, `thankyou`) to match the rewrite rules. If the folder is `About`, rename it to `about`.

---

## 4. Progress Dashboard

Located in `progress/`. This is a separate Vite app with its own `firebase.json` and functions.

```bash
cd progress
npm install      # if needed
npm run build
```

- Build output goes to `progress/dist/`.
- Deploy:
  ```bash
  firebase deploy --only hosting:progress
  firebase deploy --only functions
  firebase deploy --only firestore
  ```
- Or run `progress\deploy_now.bat` to build, deploy functions, deploy hosting, and trigger a manual sync in one step.

**Critical cross-codebase rule:** The root repo and `progress/` each have a `functions/` directory in the same Firebase project. When Firebase asks whether to delete functions from the *other* codebase, always answer **No**. Never run `firebase deploy --force` from either directory, or you can wipe the other functions.

---

## Final `dist/` Before Hosting Deploy

After building the main app, assessment app, and copying course pages, `dist/` should look like:

```text
dist/
├── index.html              # Main companion app
├── assets/                 # Main companion app assets
├── assessment/             # Assessment app build
├── course/                 # Course landing pages (from public/course)
│   ├── index.html
│   ├── about/
│   ├── feedback/
│   └── thankyou/
└── (other public files: favicons, icons, images, etc.)
```

Verify all three components are present and fresh before `firebase deploy --only hosting`.

### `predeploy` safety net (added 2026-10-17)

`firebase.json` hosting config runs `npm run build:all` automatically before **every** `firebase deploy --only hosting`. This was added after `/assessment/` 404'd in production because a deploy went out from a `dist/` built by `npm run build` alone (which wipes `dist/`, so `dist/assessment/` was missing). You can now run `firebase deploy --only hosting` directly — the full multi-component build always runs first. `npm run deploy:hosting` is just an alias for the deploy.

---

## Firebase Functions — Two Codebases

| Codebase | Source | Key Functions |
|---|---|---|
| Main / Companion | `functions/` | `teachableCallback`, `saveAssessment`, `sendAssessmentEmail`, `getAssessmentResults`, `submitCohortLead`, `sendExamPassEmail`, `submitFeedback` |
| Progress Dashboard | `progress/functions/` | `nightlySync` / `manualSync`, `teachableWebhook`, `appProgressSync`, `syncExistingAppProgress`, `cohort` helpers |

Deploy root functions from the repo root. Deploy dashboard functions from `progress/`. Do **not** mix the two `firebase deploy --only functions` commands without reading the prompts carefully.

---

## Common Deployment Mistakes to Avoid

1. **Nested `dist/course/course/`:** Always remove `dist/course` before copying `public/course`.
2. **Assessment app built to wrong location:** Verify `dist/assessment/index.html`, not `assessment-app/dist/index.html`.
3. **Forgetting to copy course pages before deploy:** `npm run build` at root may not refresh `dist/course` with the latest edits.
4. **`firebase deploy --force` from `progress/`:** This can delete the root `functions/` codebase. Always answer **No** when prompted.
5. **Mismatched case on course subfolders:** Use lowercase `about`, `feedback`, `thankyou` in `public/course` and `dist/course` to match `firebase.json`.
6. **Deploying a `dist/` built by `npm run build` alone:** `npm run build` empties `dist/` and only rebuilds the main app — `dist/assessment/` disappears and `/assessment/` 404s. Mitigated by the `predeploy` hook (see above), but worth knowing if the hook is ever removed.

---

## Archive

Old and outdated files have been moved to `archive/`. See `archive/ARCHIVE_INDEX.md` for the full list and original locations. Anything moved there is still retrievable and not deleted.
