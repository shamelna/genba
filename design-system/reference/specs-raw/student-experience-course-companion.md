# Student Experience — Course Companion App

How a student moves through the Genba Ikigai companion app: the per-module
assessment, case study, review, and reflection — described from both the user
experience and the technical implementation side.

Companion app = the React SPA in `src/` (Vite + React Router + Firebase Auth +
Firestore + Tailwind). It sits alongside the course content/quizzes hosted on
Teachable (genbaacademy.com), which the app links out to.

---

## 1. Course structure and navigation

The course is a fixed sequence defined by `MODULE_ORDER` in
`src/data/caseStudies.js`:

1. `introduction` — "The Diagnosis"
2. `leading-self` — "Leading Self"
3. `leading-tribe` — "Leading the Tribe"
4. `problem-solving` — "Leading Through Problem-Solving"
5. `culture-change` — "Leading Culture Change"
6. `final-exam` — "Final Exam"

**Student experience**

- Home (`/home`) greets the student, shows a "Current Module" card (first
  module that is started-but-not-completed) with a Continue/Review button, a
  "Coming Up" list of locked modules, quick stats, and the 16 Habits House.
- The left navigation panel ("Your Course Journey") lists all modules with a
  status (Locked / In Progress / Complete), a mini progress bar, and an
  `x/5 Modules Complete` counter.
- Modules unlock sequentially: a module is accessible only when the previous
  module's `completed` flag is set. The Final Exam additionally requires
  `culture-change.completed`.
- Each module page (`/module/:moduleId`, also reachable via
  `/case-study/:moduleId`) presents three numbered sections:
  **1. Practice & Reflection**, **2. Case Study**, **3. Module Summary**.
  Each has a status pill (◯ Not Started / ▶ In Progress / ◆ Complete).
- When all three sections are complete the module is marked complete, a
  "Module Complete!" card appears with a "Next Module" button, and the next
  module unlocks. A "Reset Module Progress" button (with confirmation) clears
  all section flags for that module.

**Technical setup**

- `LeftNavigationPanel.jsx` — module list, lock overlay, sequential
  `isModuleAccessible` check.
- `src/pages/ModulePage.jsx` — module hub; calls `markModuleStarted` on load;
  renders `PracticeSection`, `CaseStudySection`, `SummarySection`.
- `ProgressContext.jsx` — caches `users/{uid}/course/progress` in React state;
  `refreshProgress()` re-fetches after writes.
- `firestoreService.js` — `markModuleStarted`, `markSectionCompleted`,
  `markModuleCompleted`, `resetSection`, `resetAllSections`. All writes use
  dot-notation `updateDoc` so sibling fields are never clobbered.
  `markSectionCompleted` auto-sets `completed`/`completedAt` once
  `practiceCompleted && caseStudyCompleted && summaryCompleted` are all true.

---

## 2. The Assessment (Genba Ikigai Habits Assessment)

**Student experience**

- A 20-statement self-rating. Each statement is scored 1–5 ("Very Low" →
  "Very High") by tapping a number button. Questions are grouped under four
  colour-coded pillars: Leading Self (gold), Leading the Tribe (teal),
  Leading Through Problem-Solving (blue), Leading Culture Change (purple).
- A progress bar and "n/20 answered" counter track completion; the submit
  button stays disabled until all 20 are answered. The framing copy asks for
  honesty — "how you lead right now", not aspirationally.
- On submit, a results view shows: the overall score (big number +
  interpretation line), one card per pillar with a score and a mini bar for
  each of its 4 habits, a "What this tells you" insight paragraph, and
  Strongest / Growth Area call-outs. A "Retake Assessment" button is offered;
  copy encourages retaking every 30 days.
- Where it appears:
  - **Onboarding** (step 2) — the baseline assessment (`forceForm`).
  - **Every module** — embedded at the bottom of the Practice & Reflection
    section. For modules after the Introduction, the form is always shown
    (`forceForm`): a previous module's assessment does not count — the
    student must re-submit. For the Introduction, an existing (onboarding)
    assessment satisfies the gate.
  - **Dashboard** (`/dashboard`) — the latest assessment drives a radar/spider
    chart of pillar scores plus an "overall score over time" line and history.

**Technical setup**

- `src/data/assessmentData.js` — `PILLARS` (4 pillars × 4 habits, colour-coded,
  habit codes LS1–LC4), `ASSESSMENT_QUESTIONS` (20 items mapped to
  `habitCode`/`pillarKey`), `SCALE_LABELS`, `calculateAssessmentResults`
  (per-habit → per-pillar → overall averages, 1 decimal),
  `getScoreInterpretation`, `getInsightText`.
- `src/components/GIAssessment.jsx` — form + results views, `forceForm` prop,
  `onComplete` callback.
- Persistence: `saveAssessment` writes to
  `users/{uid}/assessments/assessment-{timestamp}` with `pillarScores`,
  `overall`, raw `responses`, `createdAt`. `getLatestAssessment` /
  `getAssessmentHistory` read it back (ordered by `createdAt`).
- Gating: `ModulePage.jsx` `PracticeSection` keeps `assessmentCompleted` in
  local state (deliberately not pre-loaded, except Introduction which reads
  `getLatestAssessment`). The practice section can only complete when both
  habit/intro content is saved AND the assessment was submitted this visit;
  a gold nudge banner ("Complete the assessment below to finish this
  section") appears when content is saved but the assessment is missing.
- Dashboard: `LearningDashboard.jsx` uses `recharts` `RadarChart` for pillar
  scores and a series of overall scores over time.

---

## 3. The Case Study

Each module's case study is a serialized story — Sarah Chen (production
manager) and Kenji Tanaka (Genba coach) — delivered as a sequence of "scenes"
divided into acts.

> **Two implementations exist in the codebase.** `CaseStudyModal` (rendered
> from `ModulePage`) is the current, routed experience — this is the one to
> use and extend. `CaseStudyPage` + `CaseStudyScene` is a **previous model
> that is no longer used**: it is only referenced by `MainContentArea.jsx`,
> which `App.jsx` does not mount, so no route reaches it. It is described in
> §3b for historical context only — do not build on it.

| Implementation | Status | Style |
|---|---|---|
| `CaseStudyModal` (inside `ModulePage`) | **Current** — routed via `/module/:moduleId` and `/case-study/:moduleId` | Act-by-act paged reader in a full-screen modal |
| `CaseStudyPage` + `CaseStudyScene` | **Deprecated** — previous model, not routed, unused | Immersive chat-thread reveal (bubble-by-bubble) |

### 3a. Case Study modal (current, live)

**Student experience**

- "Start Case Study" (later "Continue"/"Review Case Study") opens a
  full-screen modal. The story is split into acts; the student pages forward
  with "Next Act →" and backward with "← Previous". Act dots show position.
- Scenes render as coloured blocks: italic narrator cards, Sarah blocks
  (blue), Kenji blocks (amber).
- After the last act, "Reflect →" switches to the reflection questions (see
  §4). "Save & Return to Module" persists in-progress answers.
- Once completed, the module page shows the saved reflection inline under the
  section.

**Technical setup**

- `src/components/CaseStudyModal.jsx` — `splitIntoActs` groups `scenes` on
  `type: 'act'` dividers; `SceneBlock` renders `narrator | sarah | kenji`.
- Answers auto-save to `localStorage` key `gi-draft-cs-{uid}-{moduleId}` with
  a 1.5 s debounce and are restored on mount.
- Answers are stored as an object keyed by question index (`{0: "...", ...}`).
- `handleSave` → `saveCaseStudyReflection` + `saveJournalEntryWithReflection`
  (type `case-study-reflection`) + section completion.

### 3b. Previous model — immersive case study page (deprecated, unused)

> `CaseStudyPage.jsx` is the earlier implementation of the case study. It was
> superseded by `CaseStudyModal` and is **no longer routed or used** — its
> only importer, `MainContentArea.jsx`, is itself unmounted. Kept in the repo
> for reference; the description below is historical context, not current
> behaviour.

**Student experience (as built)**

- The story renders like a messaging thread inside a centred "phone" column:
  Kenji bubbles left-aligned, Sarah right-aligned, narrator lines as centred
  italic "Scene" dividers, act dividers as gold rules. Tapping "Continue →"
  reveals the next beat with a slide/fade animation and auto-scroll; a thin
  gold progress bar and scene dots track position.
- **Per-act reflections**: in modules that define them (Leading Self), when
  Continue would cross into the next act, an `ActReflectionModal` slides up
  with 3 guided questions (question + subText + placeholder) about the act
  just finished and its habit focus (e.g. "Act 2 — Stepping Back · Humility").
  All questions must be answered to continue; the modal can be dismissed back
  to the story.
- After the final scene a **PDCA card** ("Your Next Step") appears with four
  Plan/Do/Check/Act prompts, then the Continue button becomes "Reflect →".
- Saving the end-of-chapter reflection shows a **completion checklist** —
  onboarding done, case study + reflection done, "Record a Genba Ikigai
  Moment" (deep link into the journal), and the external knowledge-check quiz
  on genbaacademy.com — then routes the student to record the journal entry.

**Technical setup (as built — unused)**

- `src/pages/CaseStudyPage.jsx` + `src/components/CaseStudyScene.jsx`
  (avatars in `src/components/avatars/`). Not routed; sole importer
  `MainContentArea.jsx` is not mounted by `App.jsx`.
- `visibleCount` drives the reveal; act boundaries come from `actNumber` on
  `type: 'act'` scenes.
- `ActReflectionModal` drafts persist to
  `gi-draft-act-{uid}-{moduleId}-{actNumber}`.
- `handleReflectionSave` → `saveCaseStudyReflection` +
  `saveJournalEntryWithReflection` + `markModuleCompleted` (which also sets
  all three section flags), then the checklist view.
- Sequential gating via `isModuleAccessible` (previous module `completed`);
  `comingSoon` flag on a study renders a "chapter isn't available yet" screen.

### Content model (`src/data/caseStudies.js`)

Each module entry holds: `title`, `subtitle`, `moduleLabel`,
`journalEntryType`, `teaser`, optional `comingSoon`, `scenes[]`
(`{type: 'act'|'narrator'|'sarah'|'kenji', label?, text?, actNumber?}`),
optional `perActReflections[]` (`{actNumber, actTitle, habitFocus,
questions: [{question, subText, placeholder}]}` — only ever rendered by the
deprecated `CaseStudyPage`; the current modal does not use them),
`reflectionQuestions[]` (end-of-chapter), `stopAndThinkPrompts` (workbook
prompts for the journal flow), and `journalPrompt` (long-form journal prompt
shown in review).

---

## 4. The Reflection (per module)

Reflection happens at several depths:

**Student experience**

1. **Practice & Reflection (section 1)** — the personal application layer.
   - *Introduction*: "Your Genba Ikigai Moment" — five prompts about a moment
     of feeling fully alive at work (what you were doing, who was involved,
     why it mattered, what difference you made, what you learned).
   - *Habit modules*: one collapsible worksheet per habit (4 per module),
     each with the habit's essence, reflection prompts, and practice prompts,
     saved individually ("n/4 saved").
   - Both gated by the assessment (§2).
2. **Per-act reflections** — between acts of the case study, tied to the
   act's habit focus. *Note: only implemented by the deprecated
   `CaseStudyPage`/`ActReflectionModal`; the current `CaseStudyModal` flow
   does not show them.*
3. **End-of-chapter reflection** — 3 questions after the story ("When you are
   not present — what actually happens…?", etc.). All must be answered. In
   the deprecated `CaseStudyPage`, `ReflectionPanel` also caps answers at
   500 chars with a live counter.
4. **Stop-and-Think prompts** — per-module workbook prompt sets used by the
   journal's "Stop and Think" entry type.
5. **Journal prompt** — each module carries a long-form `journalPrompt`
   surfaced when reviewing a completed module, nudging a Genba Moment entry.
6. **Daily practice & habit insights** — outside the module page: a daily
   practice loop (`dailyPractices.js`, `practiceLog` collection) and habit
   insight prompts (`habitInsightPrompts.js`) also write journal entries.

**Technical setup**

- End-of-chapter: `saveCaseStudyReflection` →
  `users/{uid}/reflections/{moduleId}-{timestamp}` `{moduleId,
  reflectionAnswers, createdAt}`; plus a mirrored `journalEntries` doc
  (`cs-{moduleId}-{ts}`, type `case-study-reflection`) so it appears in the
  Journal and dashboard. `getCaseStudyReflection` returns the latest for the
  module.
- Per-act (deprecated implementation only): `saveActReflection` →
  `reflections/{moduleId}-act{n}` (merged, so re-answering overwrites) + a
  `journalEntries` doc per act. `getActReflections` returns
  `{actNumber: reflection}`.
- Practice worksheets: `saveJournalEntryWithReflection` with
  `type: 'daily-practice'`, `habitId`, `habitAnswers`; looked up via
  `getPracticeReflectionEntry(uid, "{moduleId}-{habitId}")`.
- Genba Moment (intro): same call with `genbaMoment` answers object.
- Drafts: `gi-draft-intro-*`, `gi-draft-cs-*`, `gi-draft-act-*` localStorage
  keys, debounced autosave, cleared on successful save.
- Note: the current modal stores answers as `{index: text}` while the
  deprecated page stored `[{question, answer}]` — readers handle both shapes.

---

## 5. The Review experience

"Review" exists at three levels — per section, per completed module, and
across the course.

**Student experience**

- **Module Summary (section 3)** is the in-module review: "Read Summary &
  Complete" (later "Review Summary") opens a modal of distilled content —
  key terms, the Leading to Serve idea, the 16 habits, the Two Paths, and a
  completion checklist for the Introduction; rich finalized HTML summary
  widgets for modules 1–4.
- **Completed module review**: section buttons flip to "Review …" labels.
  The case study section shows the saved reflection inline; the practice
  section reopens saved answers for editing ("Save Changes").
- **Review mode in the deprecated implementation** (`CaseStudyPage`, unused):
  a completed module opened on a summary screen — completion badge + date,
  each act reflection marked "✓ Reflected"/"Skipped" with saved answers, the
  module reflection quoted, the journal prompt card — with actions: Re-read
  the Story (all scenes shown at once under a "COMPLETED / Review Mode"
  header with Story / Reflection / View Journal pills), Redo Reflection, and
  View in Journal. *Not part of the current experience.*
- **Course-level review**: the Learning Dashboard (`/dashboard`) has Progress
  (radar + score history + retake), Journal (all entries filterable by
  module/type), and Insights tabs. The Journal page (`/journal`) aggregates
  every entry type with per-type glyphs/colours and module labels.

**Technical setup**

- `ModuleSummaryModal.jsx` — Introduction renders React tab components
  (`TabKeyTerms`, `TabServe`, `TabHabits`, `TabTwoPaths`, `TabCompletion`);
  modules 1–4 render `moduleSummaries[moduleId]` (self-contained HTML in
  `src/data/moduleSummaries.js`) inside a sandboxed `<iframe srcDoc
  sandbox="allow-scripts">`; `final-exam` renders `FinalExam`.
- Review mode state in `CaseStudyPage`: `isReviewMode` (from
  `progress[moduleId].completed`), `completedView` ('summary' | 'story'),
  `savedReflection`, `savedActReflections`.
- Journal aggregation: `getJournalEntries` merges `checkins`, `bus`,
  `ikigai/map`, `intentions`, and `journalEntries`, normalised with
  `_sortKey` and sorted desc. Entry types: `genba-moment`, `stop-and-think`,
  `baseline`, `case-study-reflection`, `daily-practice`, `habit-insight`,
  plus `habit`/`bus`/`ikigai`/`intention` legacy types.

---

## 6. Optional Case Studies — industry series (the Sensei Loop)

Optional, manager-level case studies that sit **outside** the three
required module sections. They are grouped by **industry series**
(`LEADER_CHALLENGE_SERIES` + `LEADER_CHALLENGES` keyed by challengeId in
`src/data/leaderChallenges.js`): today `generic` (the NPI case) and
`biotech` (NVX-214 technology transfer). A series can hold one challenge
per module — biotech is written as a four-module arc (the same
stakeholders move to Leading the Tribe next). A module with no entries
renders nothing.

**Series choice**

- The first module offering a choice shows a **series picker** ("choose
  the case study closest to your industry"). The pick is saved to
  `users/{uid}.optionalCaseStudySeries` and shown as the prominent card
  on later module pages; other series stay reachable under a collapsed
  "Other case studies" list with a "Set as my default series" switch.
- If the chosen series has no case for a module yet, the card says
  "coming soon" and alternatives stay under the secondary list.

**Student experience**

- A 4th section card, **4. Optional Case Study** (gold accent,
  "For Middle & Senior Management"), with "Best after the main case
  study · ~75–105 min · you can stop anytime". It never gates module
  completion, the next-module unlock, or the Final Exam — and Reset
  Module Progress doesn't touch it.
- The student picks a seat (3 roles in the NPI case, 5 in biotech —
  locked once reflection begins), reads the situation, the stakeholder
  table (biotech: measured on / story they tell / blind spot per role)
  and the review meeting where their own role's speech is highlighted
  as "You". Biotech adds a read-only "What the Genba knows" page — the
  night-shift team leader's message — between meeting and first take.
- The core is a **PDCA wheel** of four quadrants — Hansei/Plan,
  Humility/Do, Integrity/Check, Respect/Act. Hansei opens first; the
  rest unlock when it completes. Each quadrant = dialogue (general +
  role-lens Sensei prompts) → reflect → commit → Sensei feedback. Every
  page is gated per screen: Next stays disabled until each field on the
  page counts (15+ chars).
- Wrap-up: a redesigned next-meeting agenda that quotes the student's
  own commitments under the relevant items; biotech adds a **role-to-
  role agreements** stage (need/offer per counterpart, ~10 fields); a
  personal PDCA plan pre-filled from earlier answers; 4 required + 1
  optional key learning points; a Done page. Answer totals vary per
  case (51 in the NPI case, ~68 in biotech).
- **AI feedback per quadrant, not per question.** Each quadrant's 4th
  page ("Sensei feedback") has one button — "Get feedback from your
  Sensei" — that sends everything written in that section and returns a
  fixed 3-part card: *What's clear / Worth sharpening / Sit with this*
  (strict JSON). If the writing is too thin, the Sensei says plainly it
  can't comment and names what needs more. Never a gate — Next always
  works. Editing answers afterwards marks feedback stale ("Feedback is
  out of date — get it again"), regenerable up to 3× per section
  (`hashSectionAnswers` / `isSectionFeedbackStale`).
- **Closing feedback** fires automatically on the Done page (no button):
  reads all four quadrants + the PDCA plan + KLPs and returns a pattern
  observation, strongest habit, growth edge, and one concrete line tied
  to their real next review. A failed call simply doesn't show the
  card — it never blocks completion.
- Review mode: completed challenges reopen on the Done page with a page
  index; every answer stays editable and saving updates the same
  journal entry.
- Wrap-up: a redesigned next-meeting agenda that quotes the student's own
  commitments under the relevant items, a personal PDCA plan pre-filled
  from earlier answers, 4 required + 1 optional key learning points, and a
  Done page showing the Hansei→Humility→Integrity→Respect→Hansei loop.
- **AI feedback per quadrant, not per question.** Each quadrant's 4th
  page ("Sensei feedback") has one button — "Get feedback from your
  Sensei" — that sends everything written in that section and returns a
  fixed 3-part card: *What's clear / Worth sharpening / Sit with this*
  (strict JSON). If the writing is too thin, the Sensei says plainly it
  can't comment and names what needs more. Never a gate — Next always
  works. Editing answers afterwards marks feedback stale ("Feedback is
  out of date — get it again"), regenerable up to 3× per section
  (`hashSectionAnswers` / `isSectionFeedbackStale`).
- **Closing feedback** fires automatically on the Done page (no button):
  reads all four quadrants + the PDCA plan + KLPs and returns a pattern
  observation, strongest habit, growth edge, and one concrete line tied
  to their real next NPI review. A failed call simply doesn't show the
  card — it never blocks completion.
- Review mode: completed challenges reopen on the Done page with a page
  index; every answer stays editable and saving updates the same journal
  entry.

**Technical setup**

- `SenseiLoopModal.jsx` — single `page` state machine over a
  **data-driven pipeline**: `intro → role → situation? → stakeholders? →
  meeting → genbaBridge? → firstTake → sensei → wheel →
  {quadrant}:{dialogue|reflect|commit|feedback} → redesign →
  agreements? → plan → klp → done` (stages included only when the
  challenge defines them). localStorage draft
  `gi-draft-lc-{uid}-{challengeId}` (1.5 s debounce); Firestore save on
  every page change; resumes at `lastPage`.
- `src/components/sensei/` — `PdcaWheel` (inline SVG, fills per quadrant,
  `Glyph name="lock"` on locked), `SenseiDialogue` (writing only — no
  AI), `AnswerField`, `SectionFeedback` (per-quadrant AI page).
- `SceneBlock.jsx` — shared scene renderer extracted from `CaseStudyModal`
  (adds `act` divider and `speaker` types; `highlightSpeaker` marks the
  student's seat as "You").
- Persistence: `users/{uid}/leaderChallenges/{challengeId}` — own source
  of truth, `setDoc merge`; never writes to `course/progress`. Legacy
  fallback: the original `{moduleId}` doc is still read for
  `npi-leading-self`. Series choice lives at
  `users/{uid}.optionalCaseStudySeries`. First completion writes
  `journalEntries/lc-{challengeId}-{ts}` with `type:
  'leadership-challenge'` + `seriesId` (compass icon, gold accent,
  "Challenges" filter in Journal and the dashboard Journal tab);
  review-mode edits update the same doc via `journalEntryId`.
- Services: `getLeaderChallengeState`, `saveLeaderChallengeState`,
  `completeLeaderChallenge`, `resetLeaderChallenge` (challenge doc
  deleted, journal entry kept), `getCaseStudySeriesChoice`,
  `saveCaseStudySeriesChoice`.
- AI: `functions/senseiFeedback.js` callable (DeepSeek `deepseek-chat`,
  `response_format: json_object`). Two modes: `section` (one quadrant's
  Q→A transcript → `{clear, sharpen, sitWith}` or `{insufficient,
  message}`) and `closing` (whole case study → `{pattern,
  strongestHabit, growthEdge, closingChallenge}`). Both prompts carry
  Mark's voice; section calls also inject a `HABIT_LENS` per habit
  (distilled from `moduleSummaries.js`). Feedback is stored on the
  challenge doc (`feedback.{quadrantId|closing}`) with an `answerHash`
  for staleness + `attempts` for the 3-per-section regen cap; daily cap
  via `senseiUsage/{uid}_{day}` transaction. Reads `DEEPSEEK_API_KEY`
  from `functions/.env`. Client: `httpsCallable(functions,
  'senseiFeedback')`.

---

## 7. Final Exam

- Unlocked only when `culture-change` is completed (nav) / its summary
  section completed (module page gate).
- `FinalExam.jsx` — a `QUESTION_BANK` of multiple-choice questions typed
  "Knowledge" or "Situational" (short/medium scenarios), each with `options`,
  `correct` index, and an `exp` explanation. Results write to
  `examScores/{uid}`; `markModuleCompleted('final-exam')` skips the section
  flags. The confirmation tells the student their certificate is issued
  within 3 working days (computed skipping weekends).

---

## 8. Technical reference

### Stack

React 18 + Vite, React Router, Firebase Auth + Firestore, Tailwind (custom
`gi-*` palette: `gi-deep`, `gi-slate`, `gi-gold`, `gi-teal`, `gi-horizon`,
`gi-mist`), recharts for the dashboard radar.

### Routing (`App.jsx`)

| Route | Component |
|---|---|
| `/login`, `/auth/teachable/callback` | `Login`, `TeachableCallback` |
| `/onboarding` | `Onboarding` (baseline GIAssessment) |
| `/home` | `Home` |
| `/module/:moduleId`, `/case-study/:moduleId` | `ModulePage` |
| `/dashboard` | `LearningDashboard` |
| `/journal`, `/checkin`, `/progress`, `/compass`, `/settings`, `/admin` | respective pages |

All app routes sit behind `ProtectedRoute` (Firebase Auth); `/compass`
requires premium, `/admin` requires admin.

### Firestore data model

```
users/{uid}                            profile, onboarding.baseline, notificationMessage
users/{uid}/course/progress            { [moduleId]: { started, startedAt, completed,
                                        completedAt, practiceCompleted(At),
                                        caseStudyCompleted(At), summaryCompleted(At) } }
users/{uid}/reflections/{id}           {moduleId}-{ts} end-of-chapter;
                                       {moduleId}-act{n} per-act (merged)
users/{uid}/journalEntries/{id}        cs-*, genba-moment-*, stop-and-think-*,
                                       baseline-*, daily-practice-*, habit-insight-*
users/{uid}/assessments/{id}           assessment-{ts}: {responses, pillarScores, overall}
users/{uid}/practiceLog/{date|summary} daily practice log + currentPracticeIndex
users/{uid}/checkins/{date}            habit check-ins
users/{uid}/bus/{date}                 bus check-ins
users/{uid}/ikigai/map                 ikigai map
users/{uid}/intentions/{weekKey}       weekly intentions
examScores/{uid}                       final exam result
admin/sentMessages                     admin → student messages
```

Rules (`firestore.rules`): a user can read/write only their own `users/{uid}`
tree and `examScores/{uid}`; two admin emails can read all user docs;
`/admin` is admin-only; dashboard aggregate collections are currently
open (marked temporary for testing); everything else denied.

### Key services (`src/services/firestoreService.js`)

Progress: `getCourseProgress`, `markModuleStarted`, `markSectionCompleted`
(auto-completes module), `markModuleCompleted`, `resetSection(s)`.
Reflections: `saveCaseStudyReflection`, `getCaseStudyReflection`,
`saveActReflection`, `getActReflections`.
Journal: `saveJournalEntryWithReflection`, `saveGenbaMoment`,
`saveStopAndThinkReflection`, `saveBaselineEntry`, `saveDailyPracticeEntry`,
`saveHabitInsightEntry`, `getJournalEntries`, `getUserEntriesByModule`,
`getUserReflectionsByModule`.
Assessment: `saveAssessment`, `getLatestAssessment`,
`getAssessmentHistory`. Admin: `getAllUsers`, `getUserCourseProgress`,
`getUserExamScore`, `sendAdminMessage`.

### Local state & drafts

- `ProgressContext` holds the progress doc; `refreshProgress()` after writes.
- `localStorage` drafts (`gi-draft-intro-*`, `gi-draft-cs-*`,
  `gi-draft-act-*`) debounce-save every ~1.5 s so in-progress writing
  survives navigation.

### External touchpoints

- Teachable/genbaacademy.com hosts course media and the per-module
  knowledge-check quiz — the completion checklist links out to it
  (`window.open('https://genbaacademy.com/quiz')`); `TeachableCallback`
  handles the auth callback.
- `public/course/index.html` is a separate static marketing/enrolment page
  served by Firebase Hosting, not part of the app shell.

### Deprecated case study implementation

`CaseStudyPage.jsx` (the immersive chat-style experience with per-act
reflections, PDCA card, checklist, and review mode) is a **previous model
that is no longer used**. `App.jsx` routes both `/module/:id` and
`/case-study/:id` to `ModulePage` (which uses `CaseStudyModal`);
`CaseStudyPage` is only referenced by `MainContentArea.jsx`, which nothing
mounts. Treat `CaseStudyPage`, `CaseStudyScene`, `ActReflectionModal`,
`ReflectionPanel`, and `MainContentArea` as legacy code — along with the
`perActReflections` data and `saveActReflection`/`getActReflections` services
that exist solely to support it — and do not build new features on them.
