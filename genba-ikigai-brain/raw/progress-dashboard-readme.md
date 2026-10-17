# Genba Ikigai — Progress Dashboard

Standalone admin app (Ahmed / Mark only) for tracking student progress per
course and per cohort, backed by the same Firebase project as the
companion app. See `GENBA_PROGRESS_DASHBOARD_DEPLOY.md` for the full
deployment walkthrough — this README covers running it locally.

## Structure

```
src/
  theme.js          design tokens (Genba Ikigai colour system)
  mockData.js       demo data for both screens
  firebase.js       Firebase init (no-op if env vars are empty)
  hooks/
    useCollection.js  live Firestore read, falls back to mock data
  components/
    Sidebar.jsx, Header.jsx, StatCard.jsx
  pages/
    Overview.jsx    stat cards, completion distribution, pillar radar,
                     at-risk table, recent completions
    Cohorts.jsx     active cohorts table, unmapped enrollments,
                     add/edit cohort form

functions/
  index.js          exports both functions
  webhook.js         Teachable webhook receiver (shared-secret auth)
  nightlySync.js     nightly REST reconciliation (pagination + backoff)
  cohort.js          shared coupon -> cohort resolver

firestore.rules      admin-only access to the new collections
firebase.json        hosting target "progress" + functions + rules
.firebaserc.example  project/target alias placeholders
```

## Run locally (mock data, no Firebase needed)

```bash
cd progress
npm install
npm run dev
```

Opens with both screens fully populated from `src/mockData.js` — useful
for reviewing layout/design before Firebase is wired up.

## Connect to Firebase

1. Copy `.env.example` to `.env.local` and fill in the companion app's
   Firebase config values.
2. Copy `.firebaserc.example` to `.firebaserc` and fill in the project ID.
3. Once `cohorts` / `enrollments` documents exist in Firestore,
   `useCollection` automatically switches from mock data to live data —
   no code changes needed.

## Build & deploy

From the `progress` folder:

```bash
npm run build
firebase deploy --only hosting:progress
firebase deploy --only functions:teachableWebhook,functions:nightlyTeachableSync
firebase deploy --only firestore
```

Or use `deploy_now.bat` in the `progress` folder to build and deploy everything
at once.

Full checklist (coupons, webhook registration, admin claims, etc.) is in
`GENBA_PROGRESS_DASHBOARD_DEPLOY.md`.

## What's still a placeholder

- `overviewStats`, `completionDistribution`, `pillarProgress`,
  `atRiskStudents`, `recentCompletions` are read as Firestore collections
  by `useCollection` but aren't written by any function yet — these are
  aggregates that need either a scheduled aggregation function or
  client-side computation from `enrollments`. Until then, the Overview
  screen shows mock data.
- The cohort/module selectors on the Overview screen are not yet wired
  to filter the queries (marked with `TODO` in `Overview.jsx`).
- "New Cohort" button in the header is a no-op pointer to the form below
  it — the form's `saveCohort` has a `TODO` for the Firestore write.
