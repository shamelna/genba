# Genba Ikigai Progress Dashboard — Context for New Chat

## What This Is

A React + Vite SPA deployed to Firebase Hosting that gives facilitators a live view of student progress across Teachable (the LMS) and the Genba Ikigai companion mobile app. Data is synced nightly (and on-demand) via a Firebase Cloud Function that pulls from the Teachable API and writes to Firestore.

**Live URL:** `https://genba-d778a.web.app` (Firebase project: `genba-d778a`)

---

## Tech Stack

- **Frontend:** React + Vite, Recharts, React Router, Firebase JS SDK (Firestore `onSnapshot`)
- **Backend:** Firebase Cloud Functions (Node 20) — `nightlySync`, `manualSync`, `webhook`
- **Database:** Firestore
- **Two deployment directories on the same Firebase project:**
  - `C:\Users\eng_a\Documents\Genba Ikigai\dashboard\` — Progress Dashboard (hosting + dashboard functions)
  - `C:\Users\eng_a\Documents\Genba Ikigai\` — Companion App (separate function set: `teachableCallback`, `saveAssessment`, `sendAssessmentEmail`)
  - **CRITICAL:** Always answer **No** when Firebase asks to delete functions from the other directory. Never `firebase deploy --force`.

---

## Firestore Collections

| Collection | Purpose |
|---|---|
| `enrollments` | One doc per student×course. Stores Teachable progress, app progress, cohortId, firebaseUid |
| `courses` | One doc per course, built by `aggregateCourseData` from enrollment data |
| `cohorts` | Manually created cohort records (name, startDate, couponCode) |
| `cohortStats/{cohortId}` | Pre-aggregated stats per cohort, written after each sync |
| `cohortStats/all` | Aggregate across all cohorts |
| `journalEntries` | Written by companion app |
| `assessments` | GI Assessment results from companion app |

---

## Pages Built

### Overview (`/`)
- Cohort filter dropdown populated from `cohorts` Firestore collection
- Subscribes to `cohortStats/{selectedCohort}` via `onSnapshot(doc(...))`
- Shows: Enrolled count, Avg Teachable %, Fully Complete, At Risk
- Module funnel bar chart + Pillar radar chart
- Falls back to mock data when cohortStat is null (no real cohorts added yet)

### Cohorts (`/cohorts`)
- Table of cohorts; clicking a row expands a 3-column detail panel
- Detail panel: snapshot stats + dual progress bars | module funnel BarChart | pillar RadarChart
- "Students →" link navigates to `/students?cohort={id}` (pre-selects cohort filter)
- Add Cohort form writes to Firestore; Assign to Cohort form updates `enrollments` docs
- Uses `<Fragment key={c.id}>` pattern for multi-row table map

### Courses (`/courses`)
- Lists all courses with enrollment count and avg completion

### Students (`/students`) — NEW
- Cohort filter (pre-selectable via `?cohort=` URL param)
- Course filter dropdown
- Name search
- Sortable table: Name | Status | Teachable % | App Modules | Last Activity | Cohort
- Clicking a row opens a `StudentDetail` drawer:
  - Side-by-side Teachable vs App progress per module
  - GI Assessment radar chart (if `latestAssessment.pillarScores` present)
  - Journal entry count
- Status logic: `completed` / `at-risk` (no activity 14d+ AND <50%) / `in-progress` / `not-started` / `not-linked`

---

## Key Files

```
dashboard/
├── src/
│   ├── App.jsx                  — Routes: /, /cohorts, /courses, /students
│   ├── components/
│   │   ├── Sidebar.jsx          — Nav items (Students added)
│   │   └── Header.jsx
│   ├── pages/
│   │   ├── Overview.jsx         — onSnapshot(doc(db, 'cohortStats', selectedCohort))
│   │   ├── Cohorts.jsx          — Expandable rows + Firestore writes
│   │   ├── Courses.jsx
│   │   └── Students.jsx         — New page with course filter + student drawer
│   ├── hooks/
│   │   └── useCollection.js     — onSnapshot wrapper with mock fallback
│   └── mockData.js
├── functions/
│   └── nightlySync.js           — Main sync logic (see below)
├── firestore.rules
├── firestore.indexes.json       — Composite index: cohortId+userName
└── firebase.json
```

---

## nightlySync.js Key Logic

- **`LECTURE_SECTION_MAP`** — maps Teachable lecture IDs → `{ module, section }`
- **`KNOWN_COURSE_NAMES`** — fallback for courses with null names from API: `{ '2959484': 'Genba Ikigai Foundations' }`
- **`reconcileEnrollment`** — upserts one enrollment doc per student×course
- **`aggregateCourseData`** — builds `courses` collection from enrollment data (uses `KNOWN_COURSE_NAMES` fallback for existing null-name docs)
- **`aggregateCohortStats`** — writes `cohortStats/{cohortId}` after each sync
- **`manualSync`** — HTTP-triggered function: `POST https://us-central1-genba-d778a.cloudfunctions.net/manualSync`

---

## Deployment Commands

```powershell
# Always from the dashboard directory:
cd "C:\Users\eng_a\Documents\Genba Ikigai\dashboard"

# Build + deploy:
npm run build
firebase deploy --only functions,firestore,hosting
# Answer NO to any prompt about deleting teachableCallback/saveAssessment/sendAssessmentEmail

# Trigger manual sync:
curl.exe -X POST -H "Content-Type: application/json" -d "{}" https://us-central1-genba-d778a.cloudfunctions.net/manualSync

# If functions show "No changes detected", force a redeploy:
Add-Content -Path "functions\nightlySync.js" -Value "`n// redeploy $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
```

---

## Current Status & Pending Issues

### ✅ Done
- Students page built with cohort filter, course filter, search, sortable table, student detail drawer
- Overview cohort filter wired to live Firestore `cohortStats` data
- Cohorts page expandable panels with per-cohort stats charts
- Cohorts page Firestore writes (Add Cohort + Assign to Cohort)
- `KNOWN_COURSE_NAMES` fallback added to `nightlySync.js` for course 2959484
- `firestore.indexes.json` fixed (composite index only — single-field index removed after Firebase 400 error)

### ❌ Pending: Deploy KNOWN_COURSE_NAMES fix
The last deploy errored on the Firestore index step (before functions deployed). The fix for "Genba Ikigai Foundations" showing as "Unknown Course" in the Students page course dropdown is **written in code but not yet live**.

**To complete:**
```powershell
cd "C:\Users\eng_a\Documents\Genba Ikigai\dashboard"
firebase deploy --only functions,firestore,hosting
# Answer NO to journalEntries index deletion prompt
# Answer NO to deleting root app functions
curl.exe -X POST -H "Content-Type: application/json" -d "{}" https://us-central1-genba-d778a.cloudfunctions.net/manualSync
# Then Ctrl+Shift+R hard refresh in browser
```
Expected result: "Genba Ikigai Foundations" appears in the course dropdown (currently shows "Unknown Course").

### ⚠️ Cohorts page shows mock data
No real cohorts have been added in Firestore yet. The Overview and Cohorts expandable panels fall back to mock data. To get real per-cohort stats:
1. Add cohorts via the Cohorts page form (need correct coupon codes matching what students used)
2. Run manualSync — it will populate `cohortStats/{cohortId}` docs

### ⚠️ Known Firestore index prompt
When deploying, Firebase will ask: *"The following indexes are defined in your project but are not in your indexes file: (journalEntries) — always answer **No** to preserve the index.*

---

## Gotchas / Lessons Learned

- `orderBy('userName')` with `where('cohortId', ...)` requires composite index — defined in `firestore.indexes.json`
- Single-field indexes (just `userName`) are auto-managed by Firebase — adding them to `indexes.json` causes a 400 error on deploy
- PowerShell `curl` alias sends no Content-Length → 411 error on manualSync. Always use `curl.exe`
- `Invoke-WebRequest` times out on manualSync (>30s). Use `curl.exe` only
- `firebase deploy --force` from `dashboard/` will DELETE the companion app functions — never use `--force`
- Courses in Firestore are derived from `enrollments.courseName` — not fetched directly from Teachable course list
- Teachable course IDs must be stored as strings (`String(course.id)`)
- Course 2959484 (Genba Ikigai Foundations) returns `name: null` from the Teachable API — hence `KNOWN_COURSE_NAMES`
