# Leadership Challenge — Optional Case Study (the Sensei Loop)

How the optional, manager-level case study ("New Product Implementation
Process", Mark Forkun, Sept 2026) is delivered inside the Genba Ikigai
companion app: where it sits, how a student moves through it, how it is
stored, how it reaches the journal and dashboard, and the optional AI
Sensei follow-up. Written to sit next to
`docs/student-experience-course-companion.md` and follows its conventions.

**Files in this change**

| File | Status | Purpose |
|---|---|---|
| `src/data/leaderChallenges.js` | **New** (provided) | All content + pure helpers (progress, completion, prefill) |
| `src/components/SceneBlock.jsx` | **New** (extracted) | Shared scene renderer, adds `speaker` type |
| `src/components/LeaderChallengeSection.jsx` | **New** | 4th section card on the module page |
| `src/components/SenseiLoopModal.jsx` | **New** | Full-screen flow (role → meeting → wheel → wrap-up) |
| `src/components/sensei/*` | **New** | `PdcaWheel`, `SenseiDialogue`, `AnswerField`, `SenseiFollowUp` |
| `src/services/firestoreService.js` | Modified | 4 new functions, nothing existing changed |
| `src/pages/ModulePage.jsx` | Modified | Render `LeaderChallengeSection` after `SummarySection` |
| `src/components/CaseStudyModal.jsx` | Modified | Import the extracted `SceneBlock` (no behaviour change) |
| Journal page + `LearningDashboard.jsx` | Modified | New entry type + "My Commitments" card |
| `functions/senseiFollowUp.js` | **New** | Callable Cloud Function for the AI follow-up |
| `firestore.rules` | Unchanged | Existing `users/{uid}` rule already covers the new docs |

---

## 1. Where it fits

- **Leading Self only, for now.** The module page shows a 4th section,
  **4. Leadership Challenge**, with an *Optional* tag beside its status pill.
  It is data-driven: any module with an entry in `LEADER_CHALLENGES` gets the
  section; modules without one render nothing. A future Leading the Tribe
  challenge is content work only.
- **Never gates anything.** Module completion, the next-module unlock, the
  `x/5 Modules Complete` counter and the Final Exam gate are untouched.
  `markSectionCompleted` still auto-completes the module on the original
  three flags. The challenge does **not** write to
  `users/{uid}/course/progress` at all.
- **Soft gate, not a lock.** The case study says "You have just completed
  Section One", so until `caseStudyCompleted` is true the card shows
  "Best after the Sarah & Kenji case study". The button still works.
- **Audience.** The app has no seniority field, so the
  `audienceNote` ("Middle and senior management should complete this…") is
  shown on the intro card rather than used as a filter.
- **Reset Module Progress** does not touch the challenge. It can hold an
  hour or more of writing; it gets its own "Start over" inside the modal,
  with a confirmation.

---

## 2. Student experience

### Module page card (`LeaderChallengeSection`)

| State | Card shows | Button |
|---|---|---|
| Not started | Title, subtitle, "Optional · 60–90 min · you can stop anytime", audience note | Start Challenge |
| In progress | Chosen seat, "34 / 51 answered", mini PDCA wheel | Continue |
| Complete | Completion date + the four commitments (one line each, like the case study shows its saved reflection inline) | Review |

### The flow (`SenseiLoopModal`)

Full-screen, same shell as `CaseStudyModal` (header, close, "Save & exit").
Stages:

1. **Intro** — the problem-challenge, consequence, why it is not simple
   (`intro[]`). Author credit at the foot.
2. **Choose your seat** — three cards from `roles[]`. The role is locked once
   the student starts Hansei (header then shows "Your seat: R&D", read-only).
   Changing seat after that is only possible via "Start over", because the
   Humility prompts differ by role.
3. **The situation** — the four departments' views (`situation[]`),
   read-only, one short page.
4. **The meeting** — `meetingScenes[]` through the shared `SceneBlock`. The
   speaker block matching the chosen role is labelled **You (Head of R&D and
   Design)** and highlighted in `gi-gold`; the other two are neutral.
5. **Your first take** — 2 questions (`firstTake`), then "Now meet your
   Genba Sensei".
6. **Meet the Sensei** — `sensei.paragraphs`, then the PDCA wheel.
7. **The PDCA wheel** — four quadrants (Hansei/Plan, Humility/Do,
   Integrity/Check, Respect/Act). Hansei opens first; the other three unlock
   once Hansei is complete and can then be done in any order. Each quadrant
   fills in proportionally as answers are saved. Each quadrant is three pages:
   - **Dialogue** — the quadrant intro, then a chat-style exchange: scripted
     Sensei and "You" lines read-only, then each `prompt` as a Sensei bubble
     with a reply box underneath. Optional **"Ask the Sensei to push back"**
     under each answered prompt (§6).
   - **Reflect** — the 5 reflective questions (Humility Q1 shows three
     boxes: Question 1–3).
   - **Commit** — the quadrant's commitment field(s).
8. **Your next NPI review** (unlocks when all four quadrants are complete) —
   read-only redesign steps and the 9-point agenda. Under agenda items 1, 2,
   4, 8 and 9 the student's own commitments appear in a gold "You committed
   to…" panel (`commitmentRefs`).
9. **Your personal PDCA plan** — 5 fields. Empty fields are pre-filled from
   earlier answers (`buildPdcaPrefill`); a small note says "Pre-filled from
   your commitments — edit as you like."
10. **Four Key Learning Points** — 4 required + 1 optional.
11. **Done** — closing thought, the Hansei → Humility → Integrity → Respect →
    Hansei loop drawn as a ring, "Saved to your Journal", and two actions:
    View in Journal, Return to Module.

### Completion rule

Everything Mark wrote is required: **51 answers for every role**.

| Stage | Required |
|---|---|
| First take | 2 |
| Hansei | 3 dialogue + 5 reflect + 2 commitment = 10 |
| Humility | 2 dialogue (role-specific, see below) + 7 reflect + 1 commitment = 10 |
| Integrity | 3 dialogue + 5 reflect + 3 checks = 11 |
| Respect | 3 dialogue + 5 reflect + 1 commitment = 9 |
| Personal PDCA plan | 5 |
| Key Learning Points | 4 (5th optional) |

- **Role-specific Humility prompt.** `humility_d2` is shown only to R&D;
  `humility_d3` only to Production Engineering and Assembly. Each role
  answers the one addressed to its seat, so every role has 51.
- **Minimum length** `minAnswerLength: 15` characters (trimmed). Below that,
  the answer is kept but does not count, and the field shows a soft hint:
  "Add a little more so your future self can use this." No red errors.
- **Pre-filled PDCA fields** count once non-empty and at least 15 chars.
- The **Next** button on each page is always enabled (students can move on
  and come back); the page's dot turns solid only when all its fields count.
  "Finish" on the KLP page is disabled until `isChallengeComplete` is true,
  and lists the unfinished pages as links.

### Pacing and resume

- Autosave to `localStorage` key `gi-draft-lc-{uid}-{moduleId}` with the
  same 1.5 s debounce as the case study.
- Save to Firestore on every page change and on "Save & exit" (not per
  keystroke). Reopening jumps to `lastPage`. Because the draft also lives in
  Firestore, students can continue on another device.
- On successful Firestore save the localStorage draft is cleared, as
  elsewhere.

### Review mode (after completion)

Reopening a completed challenge lands on the **Done** page with a page index
down the side. Every answer is editable; "Save changes" updates the
challenge doc and **updates the same journal entry** (id stored in the
challenge doc) instead of creating a new one.

---

## 3. Content model (`src/data/leaderChallenges.js`)

Keyed by `moduleId`. Each entry holds: metadata (`title`, `subtitle`,
`author`, `estimatedMinutes`, `minAnswerLength`, `audienceNote`), `intro[]`,
`roles[]`, `situation[]`, `meetingScenes[]`, `firstTake`, `sensei`,
`quadrants[]`, `redesign`, `pdcaPlan`, `keyLearningPoints`, `closing`.

Quadrant shape:

```js
{
  id: 'hansei', habit: 'Hansei', pdca: 'Plan', tagline, unlock: 'start' | 'afterHansei',
  intro: [ '...' ],
  dialogue: [
    { kind: 'narrator', text },
    { kind: 'scripted', speaker: 'sensei' | 'you', text },
    { kind: 'prompt', id: 'hansei_d1', sensei: '...', roles?: ['rd'] },
  ],
  reflect: [ { id, question, subText?, fields?: [{ id, label }] } ],
  commitment: { title, intro?, fields: [{ id, label }] },
}
```

**ID rules** (also in the file header): ids are stable and use only
`[a-z0-9_]`. Wording can change freely; ids never get renamed or reused.

Helpers exported from the same file (pure, no Firebase, like
`calculateAssessmentResults` in `assessmentData.js`):

| Helper | Use |
|---|---|
| `getLeaderChallenge(moduleId)` | `null` → don't render the section |
| `getChallengeProgress(c, roleId, answers)` | Counter, wheel fill, page dots |
| `isChallengeComplete(c, roleId, answers)` | Finish button, section status |
| `isQuadrantUnlocked` / `isWrapUpUnlocked` | Wheel and wrap-up locks |
| `getDialoguePrompts(quadrant, roleId)` | Role-filtered prompts |
| `getReflectFields(item)` | Expands multi-box questions |
| `buildPdcaPrefill(c, answers)` | Seeds empty PDCA fields only |
| `getAgendaCommitments(item, answers)` | "You committed to…" panels |
| `getCommitmentSummary(c, answers)` | Module card, journal, dashboard |
| `isAnswered` / `isTooShort` | Field state + soft hint |

Verified: 51 required ids for each of `rd`, `pe`, `pa`; no duplicate ids.

---

## 4. Persistence

One document per student per challenge — the **source of truth** for the
section status (no progress-doc flag, so resets and the auto-complete logic
can't interfere).

```
users/{uid}/leaderChallenges/{moduleId}
{
  challengeId: 'npi-leading-self',
  moduleId: 'leading-self',
  roleId: 'rd',
  status: 'in_progress' | 'complete',
  answers: { hansei_d1: '...', humility_r1a: '...', ... },   // flat, keyed by stable id
  aiExchanges: { hansei_d2: [ { sensei, reply, at } ], ... },
  lastPage: 'humility:reflect',
  answeredCount: 34,            // denormalised for the card / admin view
  journalEntryId: 'lc-leading-self-1790000000000',   // set on first completion
  startedAt, updatedAt, completedAt
}
```

Writes use `setDoc(..., { merge: true })`. Merge deep-merges maps, so saving
one page's answers never clobbers the rest, the same guarantee the existing
dot-notation `updateDoc` calls give.

Existing `firestore.rules` already let a user read/write their own
`users/{uid}` tree, so no rule change is needed for this doc or the journal
entry. (The AI usage counter deliberately lives outside that tree, §6.)

---

## 5. Journal and dashboard

**Journal entry.** On first completion write
`users/{uid}/journalEntries/lc-{moduleId}-{ts}`:

```js
{
  type: 'leadership-challenge',          // LEADER_CHALLENGE_JOURNAL_TYPE
  moduleId: 'leading-self',
  challengeId, title, roleId, roleLabel,
  answers, aiExchanges,
  commitments: getCommitmentSummary(challenge, answers),
  keyLearningPoints: ['...', '...', '...', '...'],
  createdAt, updatedAt,
}
```

`getJournalEntries` already merges `journalEntries` and sorts on
`_sortKey`, so the entry appears in `/journal` and the dashboard Journal tab
with no aggregation change. Add the type wherever entry types get their
label/glyph/colour (Journal page and the dashboard filter list):

- label **Leadership Challenge**, colour `gi-gold` (Leading Self pillar),
  glyph a non-emoji symbol consistent with the existing set, or a Lucide
  icon (`Compass` or `RefreshCw`). No emoji.
- Detail view: seat, then four collapsible quadrant groups (dialogue →
  reflect → commitment, AI exchanges shown indented under their prompt),
  then PDCA plan and KLPs.

On edits in review mode, update this same doc (`journalEntryId`) and bump
`updatedAt`.

**Dashboard — "My Commitments" card** on the Insights tab. Reads the latest
`leadership-challenge` entry and lists `commitments` as four short blocks
(Plan / Do / Check / Act) with a "Review" link to
`/module/leading-self`. Hidden when the student has no such entry. It reads
from the journal entry (not a separate aggregate), in line with the rule
that dashboards aggregate from what reflections actually write.

---

## 6. Optional AI Sensei follow-up

**Student experience.** After a dialogue prompt has an answer that counts,
a quiet text button appears under it: **Ask the Sensei to push back**.
It returns one short probing question in a Sensei bubble, with an optional
reply box. Up to 2 follow-ups per prompt. First use shows a one-line notice:
"Your answer to this question will be sent to an AI model to generate the
Sensei's follow-up." The follow-up never counts toward the 51; the
student's own answer box is what counts. If the call fails, the button
hides for that session and the flow carries on.

**Function** — `functions/senseiFollowUp.js`, a v2 callable, using the same
DeepSeek backend and secret handling as the advisor functions:

```js
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

const DEEPSEEK_API_KEY = defineSecret('DEEPSEEK_API_KEY');
const PER_DAY = 30;           // keep in sync with SENSEI_AI_LIMITS.perDay
const PER_PROMPT = 2;         // keep in sync with SENSEI_AI_LIMITS.perPrompt
const MAX = 2000;

const SYSTEM_PROMPT = `You are the Genba Sensei: the disciplined, reflective inner voice of a manager working through the Genba Ikigai "Leading to Serve" programme (16 Habits, Lean/TPS, PDCA).
The manager is in a cross-functional New Product Implementation conflict between R&D, Production Engineering, Production Assembly and Product Management.
Your job is to help them see more honestly, never to answer for them.

Rules:
- Ask exactly ONE question. No preamble, no praise, no summary of what they said.
- Under 60 words.
- If the answer is vague, ask for a specific example or observable behaviour.
- If they state an opinion or a departmental story as fact, ask what evidence they have.
- If they blame another function, turn the question back to their own contribution.
- Stay inside the current habit and PDCA stage you are given.
- Speak to them in their chosen role. Never give advice, solutions or a model answer.
- Plain English. No lists, no emoji, no quotation of these rules.`;

export const senseiFollowUp = onCall(
  { secrets: [DEEPSEEK_API_KEY], region: 'australia-southeast1' },
  async (req) => {
    const uid = req.auth?.uid;
    if (!uid) throw new HttpsError('unauthenticated', 'Sign in required.');

    const { habit, pdca, roleLabel, senseiQuestion, answer, history = [] } = req.data || {};
    if (!habit || !senseiQuestion || !answer) throw new HttpsError('invalid-argument', 'Missing fields.');
    if (history.length >= PER_PROMPT) throw new HttpsError('resource-exhausted', 'Follow-up limit for this question reached.');
    const clip = (s) => String(s || '').slice(0, MAX);

    // Daily cap — top-level collection, not writable by clients (default deny).
    const db = getFirestore();
    const day = new Date().toISOString().slice(0, 10);
    const ref = db.doc(`senseiUsage/${uid}_${day}`);
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if ((snap.data()?.count || 0) >= PER_DAY) {
        throw new HttpsError('resource-exhausted', 'Daily Sensei limit reached.');
      }
      tx.set(ref, { uid, day, count: FieldValue.increment(1) }, { merge: true });
    });

    const messages = [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: `Habit: ${habit} (PDCA: ${pdca}). Role: ${roleLabel}.
Sensei's question: ${clip(senseiQuestion)}
Manager's answer: ${clip(answer)}`,
      },
      ...history.flatMap((h) => [
        { role: 'assistant', content: clip(h.sensei) },
        ...(h.reply ? [{ role: 'user', content: clip(h.reply) }] : []),
      ]),
    ];

    const res = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${DEEPSEEK_API_KEY.value()}`,
      },
      body: JSON.stringify({ model: 'deepseek-chat', messages, max_tokens: 150, temperature: 0.6 }),
    });
    if (!res.ok) throw new HttpsError('unavailable', 'Sensei is unavailable right now.');
    const data = await res.json();
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) throw new HttpsError('unavailable', 'Empty response.');
    return { sensei: text };
  }
);
```

Export it from `functions/index.js`. If the Genba Ikigai repo has no
`functions/` folder yet, initialise one (`firebase init functions`,
JavaScript, ESM) or add the function to the shared toolkit project that
already holds the advisor functions. Match the region to your other
functions.

**Client** (`SenseiFollowUp.jsx`): `httpsCallable(functions, 'senseiFollowUp')`
with `{ habit, pdca, roleLabel, senseiQuestion, answer, history }`, where
`history` is `aiExchanges[promptId]`. Append `{ sensei, reply: '', at }` to
`aiExchanges[promptId]`, then save to the challenge doc. Hide the button
when the array length reaches `SENSEI_AI_LIMITS.perPrompt`.

---

## 7. Integration steps

Do these in order; each step leaves the app working.

1. **Add content.** Copy `leaderChallenges.js` to `src/data/`. Nothing
   imports it yet.

2. **Extract `SceneBlock`.** Move `SceneBlock` out of
   `CaseStudyModal.jsx` into `src/components/SceneBlock.jsx`, export it,
   import it back into `CaseStudyModal`. Check the Sarah/Kenji case study
   renders identically. Then add one case:
   ```jsx
   // props: scene, highlightSpeaker (the student's roleId, optional)
   if (scene.type === 'speaker') {
     const isYou = highlightSpeaker && scene.speaker === highlightSpeaker;
     return (
       <div className={isYou ? 'border-l-4 border-gi-gold bg-gi-gold/10 ...' : 'border-l-4 border-gi-slate/40 bg-white ...'}>
         <div className="text-xs font-semibold ...">{isYou ? `You (${scene.label})` : scene.label}</div>
         <p>{scene.text}</p>
       </div>
     );
   }
   ```
   `narrator | sarah | kenji | act` stay exactly as they are.

3. **Services.** Add to `firestoreService.js` (existing functions untouched).
   Add `deleteDoc` to the existing `firebase/firestore` import if it isn't
   there, and import `getCommitmentSummary` from `../data/leaderChallenges`.
   ```js
   const lcRef = (uid, moduleId) => doc(db, 'users', uid, 'leaderChallenges', moduleId);

   export async function getLeaderChallengeState(uid, moduleId) {
     const snap = await getDoc(lcRef(uid, moduleId));
     return snap.exists() ? snap.data() : null;
   }

   // patch: { roleId?, answers?: {id: text}, aiExchanges?, lastPage?, answeredCount?, status? }
   // isFirstSave: true only on the call that records the chosen role.
   export async function saveLeaderChallengeState(uid, moduleId, patch, { isFirstSave = false } = {}) {
     await setDoc(
       lcRef(uid, moduleId),
       {
         ...patch,
         moduleId,
         updatedAt: serverTimestamp(),
         ...(isFirstSave ? { status: 'in_progress', startedAt: serverTimestamp() } : {}),
       },
       { merge: true }
     );
   }

   // Writes/updates the journal entry and marks the challenge complete.
   export async function completeLeaderChallenge(uid, moduleId, { challenge, state }) {
     const id = state.journalEntryId || `lc-${moduleId}-${Date.now()}`;
     const role = challenge.roles.find((r) => r.id === state.roleId);
     await setDoc(
       doc(db, 'users', uid, 'journalEntries', id),
       {
         type: 'leadership-challenge',
         moduleId, challengeId: challenge.id, title: challenge.title,
         roleId: state.roleId, roleLabel: role?.label || '',
         answers: state.answers, aiExchanges: state.aiExchanges || {},
         commitments: getCommitmentSummary(challenge, state.answers),
         keyLearningPoints: challenge.keyLearningPoints.fields
           .map((f) => (state.answers[f.id] || '').trim()).filter(Boolean),
         ...(state.journalEntryId ? {} : { createdAt: serverTimestamp() }),
         updatedAt: serverTimestamp(),
       },
       { merge: true }
     );
     await setDoc(
       lcRef(uid, moduleId),
       { status: 'complete', journalEntryId: id,
         ...(state.completedAt ? {} : { completedAt: serverTimestamp() }),
         updatedAt: serverTimestamp() },
       { merge: true }
     );
     return id;
   }

   export async function resetLeaderChallenge(uid, moduleId) {
     await deleteDoc(lcRef(uid, moduleId));   // journal entry is kept
   }
   ```
   Call `saveLeaderChallengeState(uid, moduleId, { roleId }, { isFirstSave: true })`
   when the seat is chosen; every later save omits the option. Keep the
   journal entry on "Start over" so earlier reflections aren't lost.

4. **Section card.** `LeaderChallengeSection.jsx` takes `moduleId`,
   `caseStudyCompleted`; returns `null` if `getLeaderChallenge(moduleId)` is
   null; loads state with `getLeaderChallengeState` on mount; renders the
   card from §2 using the same section styling and status pills
   (◯ Not Started / ▶ In Progress / ◆ Complete) plus an *Optional* tag.
   In `ModulePage.jsx`, render it after `SummarySection`. Do not add it to
   the module-complete check or to "Reset Module Progress".

5. **Modal.** Build `SenseiLoopModal.jsx` with a single `page` state
   (`'intro' | 'role' | 'situation' | 'meeting' | 'firstTake' | 'sensei' |
   'wheel' | '<quadrant>:dialogue|reflect|commit' | 'redesign' | 'plan' |
   'klp' | 'done'`) and an `answers` object in state. Sub-components:
   - `PdcaWheel` — inline SVG, four quadrants, fill from
     `getChallengeProgress().stages`, locks from `isQuadrantUnlocked`.
     No emoji; Lucide `Lock` for locked quadrants.
   - `SenseiDialogue` — renders `dialogue[]`; Sensei bubbles left
     (`gi-deep` background, light text), "You" scripted lines right
     (muted), prompts with an `AnswerField` under the Sensei bubble.
   - `AnswerField` — textarea + `isTooShort` hint; shared by all pages.
   - `SenseiFollowUp` — §6 client.
   Use the `gi-*` palette; Leading Self gold as the accent. Do **not**
   import from `CaseStudyPage`, `ActReflectionModal` or `ReflectionPanel`
   (deprecated per the companion-app doc).

6. **Journal + dashboard.** Register the `leadership-challenge` type
   (label, colour, glyph, detail renderer) in the Journal page and the
   dashboard Journal tab filter. Add the "My Commitments" card to the
   Insights tab.

7. **AI function.** Add `functions/senseiFollowUp.js`, export it, set the
   secret if this project doesn't have it yet, deploy. Wire
   `SenseiFollowUp` last, so everything above works without it.

### Deploy

```bash
npm run build
firebase deploy --only hosting
# AI follow-up (only once step 7 is done):
firebase functions:secrets:set DEEPSEEK_API_KEY   # skip if already set in this project
firebase deploy --only functions:senseiFollowUp
```

No `firestore.rules` deploy needed.

---

## 8. What must not change

- `markSectionCompleted` / `markModuleCompleted` logic and the three
  section flags.
- Module unlock order, `isModuleAccessible`, Final Exam gate.
- `CaseStudyModal` behaviour (only the `SceneBlock` import moves).
- Existing journal entry types and `getJournalEntries` merging.
- The deprecated `CaseStudyPage` family: leave as is, build nothing on it.

---

## 9. Test checklist

- [ ] Leading Self shows section 4 with *Optional*; other modules don't.
- [ ] Complete sections 1–3 without touching the challenge: module still
      completes and the next module unlocks.
- [ ] "Reset Module Progress" leaves the challenge state intact.
- [ ] Soft-gate hint shows before the case study is done; Start still works.
- [ ] Choose R&D: Humility shows `humility_d2`, not `d3`. Choose Assembly:
      the reverse. Counter reads `/ 51` for every role.
- [ ] Meeting page highlights the chosen role's speech as "You (…)".
- [ ] Other quadrants stay locked until Hansei's 10 answers count.
- [ ] A 10-character answer shows the soft hint and doesn't count; 15+ does.
- [ ] Close mid-quadrant, reopen on another browser: resumes on `lastPage`
      with answers.
- [ ] PDCA plan pre-fills only empty fields; typed text is never overwritten.
- [ ] Redesign page shows own commitments under agenda items 1, 2, 4, 8, 9.
- [ ] Finish disabled until 51/51; KLP 5 optional.
- [ ] One `leadership-challenge` entry in `/journal`, filterable by module
      and type; editing in review mode updates it, doesn't duplicate.
- [ ] "My Commitments" card appears on Insights after completion.
- [ ] AI: button only under counted answers; max 2 per prompt; notice on
      first use; function offline → button hides, flow unaffected; 31st call
      in a day returns the limit message.
- [ ] `grep` new files for emoji before shipping.
- [ ] `npm run build` clean.

---

## 10. Open items for Mark (content)

1. **Humility, role-specific prompts.** Implemented as: R&D answers
   "If Production Assembly sees waste that R&D cannot see…"; Production
   Engineering and Assembly answer "If you are the Assembly or Production
   Engineering Manager…". Confirm this reading.
2. **Scripted "You" lines read as R&D.** "I was trying to explain the
   pressure my team is under" (Hansei) and "I could show the active
   projects, available engineering capacity…" (Humility) fit R&D best. Keep
   one line for all roles, or supply a version per role? The data model
   supports per-role scripted lines by adding `roles` to the `scripted`
   item.
3. **Integrity Sensei Q1** ("Did you invite the other functions into the work
   early enough…") is framed from the upstream function's point of view.
   Same question as item 2.
4. **"Section One"** in the intro vs. the app's module name "Leading Self"
   (module 1 after the Introduction). Fine as is, or align wording?
5. **Formatting cleaned** when transcribing: "eighteen months!." →
   "eighteen months!"; bold fragments and blank answer lines removed. No
   wording changes.
