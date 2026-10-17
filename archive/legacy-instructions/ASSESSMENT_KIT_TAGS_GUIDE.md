# Assessment Content & Kit Tag Integration Guide

## 1. What this system does

A Lean / Operational Excellence **readiness assessment** captures two layers of data from a user:

1. **Scored quiz** — 15 multiple-choice questions randomly drawn from a bank of 50. The result is a percentage and a readiness level.
2. **Ungraded profiling** — 6 questions about the user's current reality, role, desired outcome, obstacles, preferred solution, and free-text notes.

The result is used to:

- Generate an on-screen PDF-ready report.
- Save the submission to **Firestore** (`assessments` collection).
- Send a transactional email via **Resend**.
- Upsert the user into **Kit (ConvertKit)** with tags and custom fields.
- Trigger a follow-up sequence via **Kit Visual Automations**, routed by `preferred_solution` and personalized by `readiness_level`.

## 2. Assessment flow

```
User starts assessment
    ↓
15 scored questions (random from lib/questions.ts)
    ↓
6 profiling questions (lib/profiling-questions.ts)
    ↓
User form (name, email, password, company, role, country)
    ↓
Save to Firestore (assessments collection)
    ↓
Results page
    ↓
POST /api/send-results (Cloud Function: sendResults)
    ↓
Resend: transactional PDF email to user
    ↓
Kit sync: upsert subscriber + apply tags + set custom fields
    ↓
Kit Visual Automation triggers sequence
```

## 3. Scored quiz

### Question model

```ts
export interface Question {
  id: number
  question: string
  options: { label: string; text: string }[]
  correctAnswer: string
  explanation: string
  category: string
}
```

### Categories

The 50-question bank is grouped into:

- **Lean Principles, Philosophy, and Waste**
- **Core Tools and Systems**
- **Advanced Problem Solving and Application**
- **Gemba, Standardization, and Waste**
- **Problem Solving, Data Analysis, and Improvement**

### Scoring thresholds

| Percentage | Readiness Level |
|------------|-----------------|
| 80%+       | Advanced        |
| 60–79%     | Intermediate    |
| 40–59%     | Developing      |
| < 40%      | Beginner        |

The threshold logic is duplicated in:

- `app/assessment/page.tsx`
- `app/report/page.tsx`
- `lib/unified-pdf-generator.ts`

All must stay in sync.

## 4. Profiling questions

These are ungraded and live in `lib/profiling-questions.ts`. They are the segmentation engine.

| ID                   | Type     | Question                                                    | Purpose                    |
|----------------------|----------|-------------------------------------------------------------|----------------------------|
| `current_reality`    | single   | Where is your org with operational excellence right now?    | Starting maturity          |
| `job_role`           | single   | What is your current role?                                  | Tailor proof / case study  |
| `desired_outcome`    | single   | Which outcome matters most over the next 12 months?         | Personalize hook / opening |
| `obstacles`          | multi    | What have you tried that hasn't delivered lasting results?  | Address objections         |
| `preferred_solution` | single   | Who are you training?                                       | **Main routing fork**      |
| `anything_else`      | text     | Anything else you'd like us to know? (optional)             | Manual follow-up signal    |

### Option values

**`current_reality`**
- `starting` — Just getting started, no formal Lean program yet
- `inconsistent` — Some tools in use, but not applied consistently
- `established` — An established program, looking to go deeper
- `mature` — A mature system, focused on sustaining and scaling

**`job_role`**
- `team_leader`
- `manager`
- `executive`
- `consultant`
- `engineer`
- `contributor`
- `other`

**`desired_outcome`**
- `cost` — Cut waste and reduce operating cost
- `quality` — Improve quality and reduce defects
- `speed` — Speed up lead times and flow
- `culture` — Build a continuous improvement culture that lasts
- `certification` — Earn a recognised Lean qualification

**`obstacles`** (multi-select)
- `training_no_change` — Training that didn't change day-to-day behaviour
- `tools_no_system` — Tools applied without a supporting system
- `faded` — Improvements that faded once attention moved on
- `leadership` — Limited leadership buy-in
- `time_resources` — Not enough time or resources
- `consultant` — A past consultant or program that didn't stick

**`preferred_solution`** — the structural fork
- `individual` — For myself
- `corporate` — For my team or organisation
- `not_sure` — Not sure yet, show me the options

## 5. Recommendation engine

`lib/recommendations.ts` provides the single source of truth for offers.

### Routing logic

```ts
getRoutedCourses(readinessLevel, preferredSolution)
```

- `preferred_solution === 'corporate'` → corporate demo + seat packages
- `individual` / `not_sure` / default → individual courses by readiness level

### Individual courses by level

| Readiness | Offer |
|-----------|-------|
| Advanced | Certified Lean Practitioner Program — $398 (was $995) |
| Intermediate | Value Stream Mapping / Scientific Problem Solving / BPM |
| Developing | Value Stream Mapping Program — $36 (was $89) |
| Beginner | TPS & Lean Fundamentals — $40 (was $99) |

All individual links carry the `kaizen60` coupon (60% off).

### Corporate offers

- **Book a Free Corporate Demo** (`https://calendly.com/.../book-a-demo-corporate`)
- **Corporate Seat Packages** — Starter 12 seats / Growth 24 seats / Enterprise 48 seats

## 6. Firestore data model

Collection: `assessments`

```ts
export interface AssessmentSubmission {
  id?: string
  userId: string
  name: string
  email: string
  company?: string
  role?: string
  country: string
  score: number
  total_questions: number
  percentage: number
  answers: Record<string, string>
  readiness_level: string
  questions?: any[]
  profiling?: AssessmentProfiling
  recommendations?: RecommendationSnapshot
  isNewUser?: boolean
  created_at?: any
}
```

### `AssessmentProfiling`

```ts
export interface AssessmentProfiling {
  current_reality: string
  job_role: string
  desired_outcome: string
  obstacles: string[]
  preferred_solution: string
  anything_else: string
}
```

### `RecommendationSnapshot`

```ts
export interface RecommendationSnapshot {
  readinessLevel: string
  preferredSolution: string
  offerIntro: string
  courses: CourseOffer[]
  nextSteps: string[]
  learningPath: LearningPathStep[]
}
```

This snapshot is stored at submission time so the report never drifts from what was actually shown.

## 7. Kit (ConvertKit) integration

### Tags

| Tag Key                 | Kit Tag ID | Purpose                            |
|-------------------------|------------|------------------------------------|
| `assessment-completed`  | 21254884   | Entry marker — triggers a sequence |
| `assessment:individual` | 21254885   | Routes to Individual follow-up     |
| `assessment:corporate`  | 21254886   | Routes to Corporate follow-up      |

### Custom fields

| Field Key            | Source Field                   |
|----------------------|--------------------------------|
| `readiness_level`    | `readiness_level`              |
| `preferred_solution` | `profiling.preferred_solution` |
| `company`            | `company`                      |
| `desired_outcome`    | `profiling.desired_outcome`    |
| `job_role`           | `profiling.job_role`           |
| `country`            | `country` (already existed)    |

### Sync code (`functions/index.js`)

```js
const KIT_TAGS = {
  completed: 21254884,
  individual: 21254885,
  corporate: 21254886,
};

async function syncToKit({ email, name, company, readinessLevel, preferredSolution, desiredOutcome, jobRole }) {
  const apiKey = process.env.KIT_API_KEY;
  if (!apiKey) { console.warn('KIT_API_KEY not configured'); return; }

  const headers = {
    'Content-Type': 'application/json',
    'X-Kit-Api-Key': apiKey,
  };

  const firstName = typeof name === 'string' ? name.trim().split(/\s+/)[0] : '';

  const fields = {};
  if (readinessLevel)    fields.readiness_level = String(readinessLevel);
  if (preferredSolution) fields.preferred_solution = String(preferredSolution);
  if (company)           fields.company = String(company);
  if (desiredOutcome)    fields.desired_outcome = String(desiredOutcome);
  if (jobRole)           fields.job_role = String(jobRole);

  // 1. Upsert subscriber
  const upsertRes = await fetch('https://api.kit.com/v4/subscribers', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      email_address: email,
      first_name: firstName || null,
      fields,
    }),
  });

  const upsertJson = await upsertRes.json().catch(() => ({}));
  const subscriberId = upsertJson?.subscriber?.id;

  // 2. Update fields for existing subscribers
  if (subscriberId && Object.keys(fields).length > 0) {
    await fetch(`https://api.kit.com/v4/subscribers/${subscriberId}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify({ email_address: email, fields }),
    });
  }

  // 3. Apply tags
  const routingTagId = preferredSolution === 'corporate' ? KIT_TAGS.corporate : KIT_TAGS.individual;
  const tagIds = [KIT_TAGS.completed, routingTagId];

  for (const tagId of tagIds) {
    await fetch(`https://api.kit.com/v4/tags/${tagId}/subscribers`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ email_address: email }),
    });
  }
}
```

### Why a two-step field update

Kit's `POST /subscribers` endpoint sets custom fields on **new** subscribers but ignores them on existing ones. The `PUT` update explicitly rewrites fields so returning users still get re-segmented.

## 8. Field mapping: assessment → Kit

| Assessment Field                 | Kit Custom Field       | Used for                         |
|----------------------------------|------------------------|----------------------------------|
| `name`                           | `first_name`           | Salutation                       |
| `email`                          | `email_address`        | Subscriber identity              |
| `company`                        | `company`              | Context / admin alerts           |
| `profiling.preferred_solution`   | `preferred_solution`   | **Sequence routing**             |
| `readiness_level`                | `readiness_level`      | Offer selection / course routing |
| `profiling.desired_outcome`      | `desired_outcome`      | Email opening line               |
| `profiling.job_role`             | `job_role`             | Case study / proof point         |
| `profiling.obstacles`            | Not stored by default  | Could be stored as joined string |
| `profiling.anything_else`        | Not stored by default  | Manual intervention signal       |

### Tag routing

- `preferred_solution === 'corporate'` → tag `assessment:corporate` → Corporate sequence
- `preferred_solution === 'individual'` or `'not_sure'` → tag `assessment:individual` → Individual sequence
- Everyone also gets `assessment-completed`

## 9. Email sequence structure

### Individual / not-sure track

- **Email 1 (day 0):** Deliver results, name the gap.
- **Email 2 (day 1–2):** Why effort alone fails — address `obstacles`.
- **Email 3 (day 3–4):** Quick win (10-minute waste walk).
- **Email 4 (day 5–6):** The method / Toyota Way.
- **Email 5 (day 6–8):** Offer matched to `readiness_level`.
- **Email 6 (day 6–8):** Urgency / deadline (coupon `kaizen60`).

### Corporate track

- Same first 4 emails, personalized by `desired_outcome`, `obstacles`, and `job_role`.
- **Email 5b:** Team rollout case study, demo offer, addresses `obstacles`.
- **Email 6b:** Personal "reply with your team size" nudge — no discount countdown.

### Liquid example (offer by level)

```liquid
{% if subscriber.readiness_level == "Advanced" %}
  Lean Practitioner Certification — $398 (was $995)
{% elsif subscriber.readiness_level == "Intermediate" %}
  Value Stream Mapping / Scientific Problem Solving / BPM
{% else %}
  TPS & Lean Fundamentals — $40 (was $99)
{% endif %}
```

## 10. How to reuse this concept in another project

The pattern is domain-agnostic. Replace the assessment topic and keep the architecture.

### Generic recipe

| Step | Action |
|------|--------|
| 1 | Define a scored quiz that yields a single tier or segment. |
| 2 | Add 4–6 profiling questions that capture **who** the user is and **what they want**. |
| 3 | Identify one **structural fork** question (e.g., `preferred_solution`, `budget`, `use_case`). This becomes your tag-routing dimension. |
| 4 | Map 1–3 fields as **personalization** dimensions (e.g., `desired_outcome`, `obstacles`, `job_role`). |
| 5 | Build a recommendation engine that maps the tier × fork to concrete offers. |
| 6 | Save a snapshot of the recommendations at submission time. |
| 7 | Create entry + routing tags in Kit (or any CRM/automation with tags). |
| 8 | Upsert the subscriber, set custom fields, and apply the routing tag. |
| 9 | Build one core sequence, then fork at the offer email using the structural fork. |
| 10 | Use Liquid or merge fields to swap copy within shared emails based on personalization dimensions. |

### Key design heuristics

- **Fork only when the buyer journey is genuinely different.** Do not create separate sequences for every profiling value.
- **Use tags for the fork, custom fields for the personalization.** Tags trigger automations; custom fields feed conditional copy.
- **Store a recommendation snapshot** so the report, PDF, and emails never drift.
- **Send transactional results through a reliable email provider** (Resend / Postmark / SendGrid), then sync to the marketing automation platform for nurture.
- **Never lose the free-text field.** It is the highest-signal source for manual follow-up.

## 11. Files involved

| File | Responsibility |
|------|----------------|
| `app/assessment/page.tsx` | Quiz, profiling, user form, submission to Firestore |
| `app/results/page.tsx` | Results display, PDF generation, calls `/api/send-results` |
| `app/report/page.tsx` | Re-display / re-send saved results (no profiling) |
| `lib/questions.ts` | 50-question bank |
| `lib/profiling-questions.ts` | 6 profiling questions + label map |
| `lib/recommendations.ts` | Offer routing and recommendation snapshot builder |
| `lib/firebase.ts` | Firestore save/get and `AssessmentSubmission` types |
| `lib/unified-pdf-generator.ts` | Client-side PDF report |
| `functions/index.js` | `sendResults` Cloud Function, Resend email, Kit sync |
| `firebase.json` | Rewrites `/api/send-results` → `sendResults` function |
| `KIT_INTEGRATION_SETUP.md` | Tag IDs, custom fields, Kit automation instructions |
| `email-templates/kit-sequence/` | 6 HTML email templates for Kit |

## 12. Environment variables

Add to `functions/.env` (or Cloud Functions secrets):

```bash
RESEND_API_KEY=...
ADMIN_EMAIL=...
KIT_API_KEY=...
```

`KIT_API_KEY` is a Kit V4 API key from Account Settings → Developer. If missing, the sync is skipped and only the transactional email is sent.

## 13. Known caveats

- The `report` page re-send path does **not** send `profiling` data, so Kit sync is skipped for those calls.
- Kit tag and custom-field IDs are account-specific; copy the concept, not the IDs, into another project.
- `profiling.obstacles` and `profiling.anything_else` are not currently sent to Kit as custom fields; they are used for email personalization in the Resend HTML or for manual inbox review.