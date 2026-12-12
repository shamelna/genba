# Genba Ikigai — project notes

## Deployment

- Functions: `firebase deploy --only functions` from repo root (firebase.json → `functions/`).
- Hosting: `public/` is built into `dist/` via `npm run build:all` (firebase predeploy hook).
- Runtime: Node.js 22 (set in `functions/package.json` engines). Upgraded 2026-10-19 ahead of Node 20 decommission (2026-10-30).
- Env/secrets live in `functions/.env` (loaded automatically at deploy). Code uses `process.env` only — `functions.config()` is NOT used, so the March 2027 Runtime Config shutdown is a non-issue.

## Pending upgrades (merge into a future deployment, not mid-task)

- `firebase-functions` SDK is pinned at 4.9.0 (`^4.7.0`). CLI suggests `firebase-functions@latest` (>=5.1.0). It's a major bump with breaking changes — do it deliberately with a test pass, not opportunistically.
- `npm audit` reports vulnerabilities in `functions/` — review separately if touching dependencies.

## Email (Resend)

- All outbound mail sends from `learn@kaizenacademy.com.au` (verified domain).
- Cohort form (`public/course/index.html` → `submitCohortLead`): confirmation email uses the personal follow-up template with MS Forms link (https://forms.cloud.microsoft/r/wvsKDaErx1), cc's `learn@kaizenacademy.com.au`, admin notify to same. Sender name: "Kaizen Academy & Mark Forkun".
- Leads stored in Firestore `cohortLeads` collection.
- Email HTML must be table-based with `bgcolor` fallbacks — Outlook Classic (Word engine) ignores divs, border-radius, max-width.

## Gotchas

- `firestore.rules` admin allowlist still references `learn@continuousimprovement.education` + `admin@genbatest.com` — Firebase Auth login check, NOT email routing. If that Google account is retired, admin access breaks — migrate deliberately.
- Local Firestore reads: use `gcloud auth print-access-token` + Firestore REST API (see `scripts/backfill-notion.js` for the pattern).
- `Foundation/` at repo root is a directory junction to the OneDrive course-production corpus (`...\Mark Forkun\Courses\Foundation`, ~20 GB) — NOT repo content. It's in `.gitignore` because Git for Windows treats junctions as real directories. Text digests live in `genba-ikigai-brain/raw/foundation-onedrive/`; extraction script: `scripts/extract_foundation_brain.py`.
