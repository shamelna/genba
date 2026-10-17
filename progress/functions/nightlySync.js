const functions = require('firebase-functions')
const admin = require('firebase-admin')
const { resolveCohort } = require('./cohort')

// Set via:
//   firebase functions:config:set teachable.api_key="<<TEACHABLE_API_KEY>>"
const TEACHABLE_API_KEY =
  (functions.config().teachable && functions.config().teachable.api_key) ||
  '<<TEACHABLE_API_KEY>>'

const BASE_URL = 'https://developers.teachable.com/v1'

// Only sync Genba Ikigai Foundations — the dashboard is GI-only.
const GI_COURSE_ID = '2959484'

// ─── Lecture → section mapping ────────────────────────────────────────────────
// Maps Teachable lecture IDs to { module, section }.
// section: 'practice' | 'caseStudy' | 'summary' | 'quiz'
// NOTE: Module 4 (culture-change) has no Case Study lecture on Teachable.
//       The companion app DOES track caseStudyCompleted for culture-change.

const LECTURE_SECTION_MAP = {
  // Introduction
  65229813: { module: 'introduction',    section: 'practice'  },
  65223233: { module: 'introduction',    section: 'caseStudy' },
  65223231: { module: 'introduction',    section: 'summary'   },
  66036221: { module: 'introduction',    section: 'quiz'      },
  // Module 1 – Leading Self
  65490874: { module: 'leading-self',    section: 'practice'  },
  65491187: { module: 'leading-self',    section: 'practice'  },
  65491188: { module: 'leading-self',    section: 'practice'  },
  65491190: { module: 'leading-self',    section: 'practice'  },
  65490848: { module: 'leading-self',    section: 'caseStudy' },
  65487652: { module: 'leading-self',    section: 'summary'   },
  66036222: { module: 'leading-self',    section: 'quiz'      },
  // Module 2 – Leading the Tribe
  65838116: { module: 'leading-tribe',   section: 'practice'  },
  65838117: { module: 'leading-tribe',   section: 'practice'  },
  65838119: { module: 'leading-tribe',   section: 'practice'  },
  65838120: { module: 'leading-tribe',   section: 'practice'  },
  66084650: { module: 'leading-tribe',   section: 'caseStudy' },
  65676772: { module: 'leading-tribe',   section: 'summary'   },
  66036101: { module: 'leading-tribe',   section: 'quiz'      },
  // Module 3 – Problem-Solving
  65838126: { module: 'problem-solving', section: 'practice'  },
  65838127: { module: 'problem-solving', section: 'practice'  },
  65838128: { module: 'problem-solving', section: 'practice'  },
  65838129: { module: 'problem-solving', section: 'practice'  },
  66084652: { module: 'problem-solving', section: 'caseStudy' },
  65825376: { module: 'problem-solving', section: 'summary'   },
  66036196: { module: 'problem-solving', section: 'quiz'      },
  // Module 4 – Culture Change  (no Case Study lecture on Teachable)
  66039606: { module: 'culture-change',  section: 'practice'  },
  66039607: { module: 'culture-change',  section: 'practice'  },
  66039608: { module: 'culture-change',  section: 'practice'  },
  66039609: { module: 'culture-change',  section: 'practice'  },
  66004270: { module: 'culture-change',  section: 'summary'   },
  66036217: { module: 'culture-change',  section: 'quiz'      },
}

// Maximum number of practice lectures per module
const PRACTICE_MAX = {
  introduction:     1,
  'leading-self':   4,
  'leading-tribe':  4,
  'problem-solving':4,
  'culture-change': 4,
}

const MODULE_ORDER = [
  'introduction',
  'leading-self',
  'leading-tribe',
  'problem-solving',
  'culture-change',
]

// Fallback names for courses where the Teachable API returns a null/empty name
const KNOWN_COURSE_NAMES = {
  '2959484': 'Genba Ikigai Foundations',
}

const MODULE_LABELS = {
  introduction:     'Introduction',
  'leading-self':   'Leading Self',
  'leading-tribe':  'Leading the Tribe',
  'problem-solving':'Problem-Solving',
  'culture-change': 'Culture Change',
}

// ─── Pure helpers ─────────────────────────────────────────────────────────────

/**
 * Derives per-module Teachable section completion from a set of completed lecture IDs.
 * @param {Set|Array} completedIds  – lecture IDs (numbers or strings)
 * @returns {Object}  teachableProgress keyed by moduleId
 */
function deriveTeachableProgress(completedIds) {
  const progress = {}
  for (const moduleId of MODULE_ORDER) {
    progress[moduleId] = {
      practicesCompleted: 0,
      practiceMax:        PRACTICE_MAX[moduleId],
      caseStudyDone:      false,
      caseStudyNA:        moduleId === 'culture-change',
      summaryDone:        false,
      quizDone:           false,
    }
  }

  for (const rawId of completedIds) {
    const entry = LECTURE_SECTION_MAP[Number(rawId)] || LECTURE_SECTION_MAP[String(rawId)]
    if (!entry) continue
    const { module, section } = entry
    if (!progress[module]) continue
    if (section === 'practice')  progress[module].practicesCompleted++
    if (section === 'caseStudy') progress[module].caseStudyDone = true
    if (section === 'summary')   progress[module].summaryDone    = true
    if (section === 'quiz')      progress[module].quizDone       = true
  }

  return progress
}

function isTeachableProgressEmpty(p) {
  if (!p) return true
  for (const moduleId of MODULE_ORDER) {
    const m = p[moduleId]
    if (!m) continue
    if ((m.practicesCompleted || 0) > 0) return false
    if (m.caseStudyDone) return false
    if (m.summaryDone) return false
    if (m.quizDone) return false
  }
  return true
}

function makeCompleteTeachableProgress() {
  const progress = {}
  for (const moduleId of MODULE_ORDER) {
    progress[moduleId] = {
      practicesCompleted: PRACTICE_MAX[moduleId],
      practiceMax:        PRACTICE_MAX[moduleId],
      caseStudyDone:      moduleId !== 'culture-change',
      caseStudyNA:        moduleId === 'culture-change',
      summaryDone:        true,
      quizDone:           true,
    }
  }
  return progress
}

function mergeTeachableProgress(existing, derived) {
  const progress = {}
  for (const moduleId of MODULE_ORDER) {
    const e = existing[moduleId] || {}
    const d = derived[moduleId] || {}
    progress[moduleId] = {
      practicesCompleted: Math.max(e.practicesCompleted || 0, d.practicesCompleted || 0),
      practiceMax:        PRACTICE_MAX[moduleId],
      caseStudyDone:      !!(e.caseStudyDone || d.caseStudyDone),
      caseStudyNA:        moduleId === 'culture-change',
      summaryDone:        !!(e.summaryDone || d.summaryDone),
      quizDone:           !!(e.quizDone || d.quizDone),
    }
  }
  return progress
}

async function fetchProgressEventsByUser(db) {
  const byUser = {}
  try {
    const snap = await db.collection('progressEvents')
      .select('userId', 'courseId', 'lectureId', 'type')
      .get()
    const relevant = ['Lecture.completed', 'LectureProgress.created']
    for (const doc of snap.docs) {
      const d = doc.data()
      if (!relevant.includes(d.type)) continue
      if (String(d.courseId) !== GI_COURSE_ID) continue
      const lectureId = d.lectureId ?? d.raw?.lecture_id ?? d.raw?.object?.lecture_id
      if (!d.userId || !lectureId) continue
      const key = String(d.userId)
      if (!byUser[key]) byUser[key] = new Set()
      byUser[key].add(String(lectureId))
    }
    console.log(`fetchProgressEventsByUser: ${snap.size} events, ${Object.keys(byUser).length} users`)
  } catch (err) {
    console.warn('fetchProgressEventsByUser error:', err.message)
  }
  return byUser
}

// ─── Async helpers ────────────────────────────────────────────────────────────

/**
 * Fetches a single Teachable user's most recent sign-in timestamp.
 * The bulk /users list only returns { id, email, name }, so we hit
 * /users/{id} per enrollee to get sign-in recency. GI enrollments are few,
 * so the extra calls are cheap. Field names vary across Teachable payloads,
 * so we read the first present of several candidates.
 * Returns a Firestore Timestamp or null. Fails gracefully.
 */
async function fetchUserSignInAt(userId) {
  try {
    const data = await fetchWithRetry(`${BASE_URL}/users/${userId}`)
    const u = data.user || data || {}
    const raw =
      u.last_sign_in_at || u.current_sign_in_at || u.last_active_at || null
    return raw ? admin.firestore.Timestamp.fromDate(new Date(raw)) : null
  } catch (err) {
    console.warn(`fetchUserSignInAt(${userId}): ${err.message}`)
    return null
  }
}

/**
 * Resolves a Teachable userId to the Firebase UID stored in users/{uid}.teachableId.
 * Returns null if the student has never signed into the companion app.
 */
async function resolveFirebaseUid(db, teachableUserId) {
  try {
    // Try string match first (normal case — teachableCallback stores as String)
    let snap = await db.collection('users')
      .where('teachableId', '==', String(teachableUserId))
      .limit(1)
      .get()
    if (!snap.empty) {
      console.log(`resolveFirebaseUid(${teachableUserId}): found via string match → ${snap.docs[0].id}`)
      return snap.docs[0].id
    }

    // Fallback: try number match (Firestore Console saves numbers as int by default)
    snap = await db.collection('users')
      .where('teachableId', '==', Number(teachableUserId))
      .limit(1)
      .get()
    if (!snap.empty) {
      console.log(`resolveFirebaseUid(${teachableUserId}): found via number match → ${snap.docs[0].id}`)
      return snap.docs[0].id
    }

    console.log(`resolveFirebaseUid(${teachableUserId}): no user doc found`)
    return null
  } catch (err) {
    console.warn(`resolveFirebaseUid(${teachableUserId}): ${err.message}`)
    return null
  }
}

/**
 * Reads app progress, latest assessment, and journal entries for a Firebase user.
 */
async function fetchAppProgress(db, firebaseUid) {
  const result = {
    appProgress:        null,
    appModulesCompleted:0,
    appLastActivityAt:  null,
    latestAssessment:   null,
    journalEntryCount:  0,
    journalEntries:     null,
  }

  // Module progress (single document at users/{uid}/course/progress)
  try {
    const snap = await db.doc(`users/${firebaseUid}/course/progress`).get()
    if (snap.exists) {
      const data = snap.data()
      result.appProgress = data

      let completed = 0
      let lastTs = null

      for (const moduleId of MODULE_ORDER) {
        const m = data[moduleId]
        if (!m) continue
        if (m.completed) completed++
        // Find most recent timestamp across all section fields
        const candidates = [
          m.completedAt, m.summaryCompletedAt, m.caseStudyCompletedAt,
          m.practiceCompletedAt, m.startedAt,
        ]
        for (const ts of candidates) {
          if (!ts) continue
          const d = ts.toDate ? ts.toDate() : new Date(ts)
          if (!lastTs || d > lastTs) lastTs = d
        }
      }
      result.appModulesCompleted = completed
      result.appLastActivityAt   = lastTs
        ? admin.firestore.Timestamp.fromDate(lastTs)
        : null
    }
  } catch (err) {
    console.warn(`fetchAppProgress[${firebaseUid}] progress: ${err.message}`)
  }

  // Latest GI Assessment from companion app subcollection
  try {
    const snap = await db
      .collection(`users/${firebaseUid}/assessments`)
      .orderBy('createdAt', 'desc')
      .limit(1)
      .get()
    if (!snap.empty) {
      const a = snap.docs[0].data()
      result.latestAssessment = {
        overall:      a.overallScore ?? a.overall ?? null,
        pillarScores: a.pillarScores ?? null,
        takenAt:      a.createdAt    ?? null,
      }
    }
  } catch (err) {
    console.warn(`fetchAppProgress[${firebaseUid}] assessment: ${err.message}`)
  }

  // Journal entries (fetch actual data for display in dashboard)
  try {
    const snap = await db
      .collection(`users/${firebaseUid}/journalEntries`)
      .orderBy('createdAt', 'desc')
      .limit(50)
      .get()
    result.journalEntryCount = snap.size
    result.journalEntries = snap.docs.map(d => ({
      id: d.id,
      ...d.data()
    }))
  } catch (err) {
    console.warn(`fetchAppProgress[${firebaseUid}] journal: ${err.message}`)
  }

  return result
}

// ─── Core sync ────────────────────────────────────────────────────────────────

async function runSync(db) {
  console.log('Starting Teachable sync...')
  console.log('TEACHABLE_API_KEY configured:', TEACHABLE_API_KEY !== '<<TEACHABLE_API_KEY>>')

  // Build userId → user object map for display names
  const users = await fetchAllPages('/users', 'users')
  console.log(`Fetched ${users.length} users from Teachable API.`)

  const userMap = {}
  if (users.length > 0) {
    console.log('Sample Teachable user object:', JSON.stringify(users[0]))
    users.forEach(u => { userMap[String(u.id)] = u })
    const mapKeys = Object.keys(userMap)
    console.log(`userMap has ${mapKeys.length} entries.`)
    console.log('userMap keys sample:', mapKeys.slice(0, 5))
    const testId = 128371535
    console.log(`Testing direct map lookup for ${testId} (Number):`, !!userMap[testId])
    console.log(`Testing direct map lookup for "${testId}" (String):`, !!userMap[String(testId)])
  } else {
    console.warn('WARNING: No users were returned from the Teachable API.')
  }

  // Only sync Genba Ikigai Foundations — skip all other courses.
  // The dashboard is GI-only, so processing other courses wastes time and causes timeouts.
  const giCourse = {
    id: GI_COURSE_ID,
    name: KNOWN_COURSE_NAMES[GI_COURSE_ID],
  }
  console.log(`Syncing only Genba Ikigai course (${GI_COURSE_ID})`)

  // NOTE: Lecture-level progress is NOT fetched here. Teachable has no
  // /courses/{id}/lecture_completions REST endpoint (returns 404). Per-lecture
  // Teachable progress is owned entirely by the LectureProgress.created webhook.

  const enrollments = await fetchAllPages(`/courses/${GI_COURSE_ID}/enrollments`, 'enrollments')
  console.log(`  Found ${enrollments.length} enrollments for course ${GI_COURSE_ID}`)

  const progressEventsByUser = await fetchProgressEventsByUser(db)

  for (const enrollment of enrollments) {
    await reconcileEnrollment(db, giCourse, enrollment, userMap, progressEventsByUser)
  }

  console.log(`Sync complete: 1 course, ${enrollments.length} enrollments`)
  return 1
}

exports.nightlyTeachableSync = functions
  .runWith({ timeoutSeconds: 540, memory: '1GB' })
  .pubsub
  .schedule('0 20 * * *') // 20:00 UTC = 06:00 AEST
  .timeZone('Australia/Sydney')
  .onRun(async () => {
    const db = admin.firestore()
    const courseCount = await runSync(db)
    // Wait for Firestore writes to propagate before aggregation
    await new Promise(resolve => setTimeout(resolve, 5000))
    await aggregateOverviewData(db)
    await aggregateCohortStats(db)
    console.log(`Nightly sync complete: ${courseCount} courses`)
  })

// HTTP trigger for manual sync — 9-minute timeout to handle full Teachable sync
exports.manualSync = functions
  .runWith({ timeoutSeconds: 540, memory: '1GB' })
  .https.onRequest(async (req, res) => {
  // Allow calls from the dashboard (and localhost for local dev)
  const allowed = [
    'https://genba-progress.web.app',
    'https://genba-d778a.web.app',
    'http://localhost:5173',
    'http://localhost:4173',
  ]
  const origin = req.headers.origin || ''
  res.set('Access-Control-Allow-Origin', allowed.includes(origin) ? origin : allowed[0])
  res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.set('Access-Control-Allow-Headers', 'Content-Type')

  // Respond to preflight immediately
  if (req.method === 'OPTIONS') {
    res.status(204).send('')
    return
  }

  try {
    const db = admin.firestore()
    const courseCount = await runSync(db)
    await new Promise(resolve => setTimeout(resolve, 5000))
    await aggregateOverviewData(db)
    await aggregateCohortStats(db)
    res.status(200).json({ success: true, coursesSynced: courseCount })
  } catch (error) {
    console.error('Manual sync failed:', error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── reconcileEnrollment ──────────────────────────────────────────────────────

async function reconcileEnrollment(db, course, enrollment, userMap, progressEventsByUser = {}) {
  const cohortId = await resolveCohort(db, enrollment.coupon)

  if (!enrollment.id) {
    console.log('Enrollment object keys:', Object.keys(enrollment))
    console.log('Enrollment sample:', JSON.stringify(enrollment).substring(0, 200))
  }

  const enrollmentId = enrollment.id || enrollment.enrollment_id || `${course.id}_${enrollment.user_id}`
  const userObj      = userMap[String(enrollment.user_id)]
  const userName     = userObj ? (userObj.name || userObj.sanitized_name || 'Unknown') : 'Unknown'

  if (userName === 'Unknown') {
    console.log(`No user name for user_id ${enrollment.user_id}`)
  }

  // ── Resolve Firebase UID (skip if already stored) ──
  const existingSnap = await db.collection('enrollments').doc(String(enrollmentId)).get()
  const existingData = existingSnap.exists ? existingSnap.data() : null
  let firebaseUid = existingData ? (existingData.firebaseUid ?? null) : null

  if (!firebaseUid) {
    firebaseUid = await resolveFirebaseUid(db, enrollment.user_id)
  }

  // Fallback: users who logged in before teachableCallback stored a valid teachableId
  // have a users/{uid} doc with an empty teachableId. Link them by email instead.
  if (!firebaseUid && userObj && userObj.email) {
    try {
      const authUser = await admin.auth().getUserByEmail(userObj.email)
      if (authUser && authUser.uid) {
        firebaseUid = authUser.uid
        console.log(`reconcileEnrollment(${enrollment.user_id}): linked by email ${userObj.email} -> ${firebaseUid}`)
        // Back-fill the users doc so future resolveFirebaseUid calls can find them by teachableId.
        await db.collection('users').doc(firebaseUid).set({
          teachableId: String(enrollment.user_id),
          email: userObj.email,
          displayName: userName,
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        }, { merge: true })
      }
    } catch (err) {
      console.warn(`reconcileEnrollment(${enrollment.user_id}): email lookup failed: ${err.message}`)
    }
  }

  // Fallback 2: if the user doc has no teachableId but the SSO stored a matching
  // displayName, link them and back-fill the teachableId for future syncs.
  if (!firebaseUid && userName) {
    try {
      const nameSnap = await db.collection('users').where('displayName', '==', userName).limit(1).get()
      if (!nameSnap.empty) {
        firebaseUid = nameSnap.docs[0].id
        console.log(`reconcileEnrollment(${enrollment.user_id}): linked by displayName "${userName}" -> ${firebaseUid}`)
        await db.collection('users').doc(firebaseUid).set({
          teachableId: String(enrollment.user_id),
          displayName: userName,
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        }, { merge: true })
      }
    } catch (err) {
      console.warn(`reconcileEnrollment(${enrollment.user_id}): displayName lookup failed: ${err.message}`)
    }
  }

  // ── Teachable sign-in recency → real "last active" ──
  const teachableLastActiveAt = await fetchUserSignInAt(enrollment.user_id)

  // ── Fetch companion app progress (if linked) ──
  let appFields = {}
  if (firebaseUid) {
    const ap = await fetchAppProgress(db, firebaseUid)
    appFields = {
      appProgress:         ap.appProgress,
      appModulesCompleted: ap.appModulesCompleted,
      appLastActivityAt:   ap.appLastActivityAt,
      latestAssessment:    ap.latestAssessment,
      journalEntryCount:   ap.journalEntryCount,
      journalEntries:      ap.journalEntries,
      appSyncedAt:         admin.firestore.FieldValue.serverTimestamp(),
    }
  }

  const payload = {
    // Teachable fields (unchanged)
    courseId:         String(course.id),
    courseName:       course.name || KNOWN_COURSE_NAMES[String(course.id)] || 'Unknown Course',
    userId:           enrollment.user_id,
    userName,
    percentComplete:  enrollment.percent_complete ?? 0,
    cohortId,
    couponUsed:       enrollment.coupon       ?? null,
    enrolledAt:       enrollment.enrolled_at  ?? null,
    completedAt:      enrollment.completed_at ?? null,
    certificateId:    enrollment.certificate_id ?? null,
    lastSyncAt:       admin.firestore.FieldValue.serverTimestamp(),
    // Firebase UID link
    firebaseUid,
    // Companion app fields (merged in if linked)
    ...appFields,
  }

  // Real "last active" from Teachable sign-in. Only overwrite when we actually
  // got a value — never wipe a recency captured by the webhook.
  if (teachableLastActiveAt) {
    payload.teachableLastActiveAt = teachableLastActiveAt
  }

  // Derive Teachable progress from stored webhook events, merge with any
  // existing progress already written by the live LectureProgress handlers,
  // and fall back to a complete map if Teachable reports the course as done
  // but no lecture-level events are on file.
  const existingProgress = existingData && existingData.teachableProgress
  const eventIds = progressEventsByUser[String(enrollment.user_id)] || new Set()
  const eventProgress = deriveTeachableProgress(eventIds)
  const mergedProgress = existingProgress
    ? mergeTeachableProgress(existingProgress, eventProgress)
    : eventProgress
  const courseIsComplete = enrollment.percent_complete === 100 || enrollment.completed_at
  if (isTeachableProgressEmpty(mergedProgress) && courseIsComplete) {
    payload.teachableProgress = makeCompleteTeachableProgress()
  } else {
    payload.teachableProgress = mergedProgress
  }

  await db.collection('enrollments').doc(String(enrollmentId)).set(payload, { merge: true })
}

// ─── Aggregation: overview ────────────────────────────────────────────────────

async function aggregateOverviewData(db) {
  try {
    const enrollmentsSnap = await db.collection('enrollments').get()
    const rawEnrollments = enrollmentsSnap.docs.map(d => ({ id: d.id, ...d.data() }))
    const enrollments = dedupeByUserId(rawEnrollments)

    // Genba Ikigai Foundations only (courseId 2959484) — used for at-risk, completions, pillars
    const giEnrollments = enrollments.filter(e => String(e.courseId) === '2959484')

    console.log(`Processing ${enrollments.length} enrollments (${giEnrollments.length} GI) for aggregation`)

    const totalEnrolled   = enrollments.length
    const avgCompletion   = totalEnrolled > 0
      ? enrollments.reduce((s, e) => s + (e.percentComplete || 0), 0) / totalEnrolled
      : 0
    const completedCount  = enrollments.filter(e => e.percentComplete === 100).length
    const completionRate  = totalEnrolled > 0 ? (completedCount / totalEnrolled * 100) : 0

    const statsArray = [
      { value: totalEnrolled.toString(),         label: 'TOTAL ENROLLED' },
      { value: `${Math.round(avgCompletion)}%`,  label: 'AVG. COMPLETION' },
      { value: `${Math.round(completionRate)}%`, label: 'COMPLETION RATE' },
      { value: '18d',                            label: 'AVG. TIME TO COMPLETE' },
    ]

    const existingStats = await db.collection('overviewStats').get()
    for (const doc of existingStats.docs) await doc.ref.delete()
    for (const [i, stat] of statsArray.entries()) {
      await db.collection('overviewStats').doc(`stat${i}`).set(stat)
    }

    // Completion distribution
    const distribution = [
      { label: '0–25%',  value: 0, color: '#64748b' },
      { label: '25–50%', value: 0, color: '#3b82f6' },
      { label: '50–75%', value: 0, color: '#10b981' },
      { label: '75–99%', value: 0, color: '#f59e0b' },
      { label: '100%',   value: 0, color: '#fcd34d' },
    ]
    enrollments.forEach(e => {
      const pct = e.percentComplete || 0
      if      (pct < 25)  distribution[0].value++
      else if (pct < 50)  distribution[1].value++
      else if (pct < 75)  distribution[2].value++
      else if (pct < 100) distribution[3].value++
      else                distribution[4].value++
    })
    distribution.forEach(d => {
      d.value = totalEnrolled > 0 ? Math.round(d.value / totalEnrolled * 100) : 0
    })

    const existingDist = await db.collection('completionDistribution').get()
    for (const doc of existingDist.docs) await doc.ref.delete()
    for (const [i, d] of distribution.entries()) {
      await db.collection('completionDistribution').doc(`dist${i}`).set(d)
    }

    // Recent completions — Genba Ikigai course only
    const recentCompletions = giEnrollments
      .filter(e => e.percentComplete === 100 && e.completedAt)
      .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
      .slice(0, 10)
      .map(e => ({
        name:        e.userName    || 'Unknown',
        course:      e.courseName  || 'Unknown Course',
        completedAt: e.completedAt,
      }))

    const existingCompletions = await db.collection('recentCompletions').get()
    for (const doc of existingCompletions.docs) await doc.ref.delete()
    for (const [i, c] of recentCompletions.entries()) {
      await db.collection('recentCompletions').doc(`comp${i}`).set(c)
    }

    // Pillar progress — use real assessment scores where available,
    // fall back to the old course-name proxy for students without one.
    const pillarKeys   = ['leading_self', 'leading_others', 'leading_problem_solving', 'leading_culture_change']
    const pillarLabels = ['Leading Self', 'Leading the Tribe', 'Problem-Solving', 'Culture Change']
    const pillarSums   = [0, 0, 0, 0]
    const pillarCounts = [0, 0, 0, 0]

    enrollments.forEach(e => {
      const ps = e.latestAssessment && e.latestAssessment.pillarScores
      if (ps) {
        pillarKeys.forEach((key, i) => {
          const score = ps[key]
          if (score != null) {
            // Scores are on a 0–5 scale; convert to 0–100 for the radar chart
            pillarSums[i]   += (score / 5) * 100
            pillarCounts[i] += 1
          }
        })
      } else {
        // Legacy fallback: use Teachable percentComplete as a rough proxy
        const courseName = (e.courseName || '').toLowerCase()
        const pct = e.percentComplete || 0
        if      (courseName.includes('self')    || courseName.includes('leading self'))   { pillarSums[0] += pct; pillarCounts[0]++ }
        else if (courseName.includes('tribe')   || courseName.includes('leading the'))    { pillarSums[1] += pct; pillarCounts[1]++ }
        else if (courseName.includes('problem') || courseName.includes('flow'))           { pillarSums[2] += pct; pillarCounts[2]++ }
        else if (courseName.includes('culture') || courseName.includes('change'))         { pillarSums[3] += pct; pillarCounts[3]++ }
      }
    })

    const pillarProgress = pillarLabels.map((label, i) => ({
      pillar: label,
      value:  pillarCounts[i] > 0 ? Math.round(pillarSums[i] / pillarCounts[i]) : 0,
    }))

    const existingPillars = await db.collection('pillarProgress').get()
    for (const doc of existingPillars.docs) await doc.ref.delete()
    for (const [i, p] of pillarProgress.entries()) {
      await db.collection('pillarProgress').doc(`pillar${i}`).set(p)
    }

    // At-risk students — Genba Ikigai course only (giEnrollments declared above)
    const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)

    function tsToDate(ts) {
      if (!ts) return null
      return new Date(ts._seconds ? ts._seconds * 1000 : ts)
    }
    function resolveLastActivity(e) {
      // Most recent of: webhook event, Teachable sign-in, app activity.
      const dates = [e.lastEventAt, e.teachableLastActiveAt, e.appLastActivityAt]
        .map(tsToDate)
        .filter(Boolean)
      if (dates.length) return new Date(Math.max(...dates.map(d => d.getTime())))
      if (e.enrolledAt) return new Date(e.enrolledAt)
      return null
    }

    const atRiskStudents = giEnrollments
      .filter(e => {
        const lastActivity = resolveLastActivity(e) || new Date(0)
        return lastActivity < fourteenDaysAgo && (e.percentComplete || 0) < 100
      })
      .sort((a, b) => {
        const la = resolveLastActivity(a) || new Date(0)
        const lb = resolveLastActivity(b) || new Date(0)
        return la - lb  // oldest first
      })
      .slice(0, 10)
      .map(e => {
        const lastActivity = resolveLastActivity(e)
        return {
          name:       e.userName   || 'Unknown',
          module:     e.courseName || 'Unknown',
          lastActive: lastActivity
            ? `${Math.floor((Date.now() - lastActivity) / (1000 * 60 * 60 * 24))} days ago`
            : 'No activity recorded',
          progress: e.percentComplete || 0,
        }
      })

    const existingAtRisk = await db.collection('atRiskStudents').get()
    for (const doc of existingAtRisk.docs) await doc.ref.delete()
    for (const [i, s] of atRiskStudents.entries()) {
      await db.collection('atRiskStudents').doc(`risk${i}`).set(s)
    }

    console.log('Overview data aggregated successfully')
    await aggregateCourseData(db)
  } catch (error) {
    console.error('Error in aggregateOverviewData:', error)
    throw error
  }
}

// ─── Helpers: deduplicate enrollment docs by userId ─────────────────────────────
function dedupeByUserId(arr) {
  const byUser = new Map()
  for (const e of arr) {
    const key = String(e.userId || e.id)
    const prev = byUser.get(key)
    if (!prev) { byUser.set(key, e); continue }
    const pctA = e.percentComplete || 0
    const pctB = prev.percentComplete || 0
    if (pctA > pctB) { byUser.set(key, e); continue }
    if (pctA === pctB && (e.firebaseUid || e.teachableProgress) && !prev.firebaseUid) {
      byUser.set(key, e)
    }
  }
  return Array.from(byUser.values())
}

// ─── Aggregation: cohort stats ────────────────────────────────────────────────

async function aggregateCohortStats(db) {
  try {
    const enrollmentsSnap = await db.collection('enrollments').get()
    const rawEnrollments = enrollmentsSnap.docs.map(d => ({ id: d.id, ...d.data() }))
    const enrollments = dedupeByUserId(rawEnrollments)

    const cohortsSnap = await db.collection('cohorts').get()
    const cohorts = cohortsSnap.docs.map(d => ({ id: d.id, ...d.data() }))

    const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000)

    // Build stats for a given set of enrollments
    function computeStats(subset, cohortId, cohortName) {
      const enrolledCount    = subset.length
      const linkedCount      = subset.filter(e => e.firebaseUid).length

      const avgTeachable = enrolledCount > 0
        ? Math.round(subset.reduce((s, e) => s + (e.percentComplete || 0), 0) / enrolledCount)
        : 0

      const avgApp = enrolledCount > 0
        ? Math.round(
            subset.reduce((s, e) => s + ((e.appModulesCompleted || 0) / 5 * 100), 0) / enrolledCount
          )
        : 0

      const assessmentStudents = subset.filter(e => e.latestAssessment && e.latestAssessment.overall != null)
      const avgAssessment = assessmentStudents.length > 0
        ? Math.round(
            assessmentStudents.reduce((s, e) => s + e.latestAssessment.overall, 0) /
            assessmentStudents.length * 10
          ) / 10
        : null

      const completedBothCount = subset.filter(
        e => e.percentComplete === 100 && (e.appModulesCompleted || 0) === 5
      ).length

      const atRiskCount = subset.filter(e => {
        if ((e.percentComplete || 0) >= 100) return false
        const lastActivity = e.lastEventAt
          ? new Date(e.lastEventAt._seconds ? e.lastEventAt._seconds * 1000 : e.lastEventAt)
          : new Date(e.enrolledAt || 0)
        return lastActivity < fourteenDaysAgo
      }).length

      // Per-module funnel (app-side)
      const moduleFunnel = MODULE_ORDER.map(moduleId => {
        const practiceCount    = subset.filter(e => e.appProgress && e.appProgress[moduleId] && e.appProgress[moduleId].practiceCompleted).length
        const caseStudyCount   = subset.filter(e => e.appProgress && e.appProgress[moduleId] && e.appProgress[moduleId].caseStudyCompleted).length
        const summaryCount     = subset.filter(e => e.appProgress && e.appProgress[moduleId] && e.appProgress[moduleId].summaryCompleted).length
        const completedCount   = subset.filter(e => e.appProgress && e.appProgress[moduleId] && e.appProgress[moduleId].completed).length
        const rate = n => enrolledCount > 0 ? Math.round(n / enrolledCount * 100) : 0
        return {
          moduleId,
          label:         MODULE_LABELS[moduleId],
          practiceRate:  rate(practiceCount),
          caseStudyRate: rate(caseStudyCount),
          summaryRate:   rate(summaryCount),
          completedRate: rate(completedCount),
          completedCount,
        }
      })

      // Pillar averages from assessments (0–5 scale)
      const pillarKeys = ['leading_self', 'leading_others', 'leading_problem_solving', 'leading_culture_change']
      const pillarSums = [0, 0, 0, 0]
      const pillarCnt  = [0, 0, 0, 0]
      assessmentStudents.forEach(e => {
        const ps = e.latestAssessment.pillarScores
        if (!ps) return
        pillarKeys.forEach((k, i) => {
          if (ps[k] != null) { pillarSums[i] += ps[k]; pillarCnt[i]++ }
        })
      })
      const pillarAverages = {
        leading_self:             pillarCnt[0] > 0 ? Math.round(pillarSums[0] / pillarCnt[0] * 10) / 10 : null,
        leading_others:           pillarCnt[1] > 0 ? Math.round(pillarSums[1] / pillarCnt[1] * 10) / 10 : null,
        leading_problem_solving:  pillarCnt[2] > 0 ? Math.round(pillarSums[2] / pillarCnt[2] * 10) / 10 : null,
        leading_culture_change:   pillarCnt[3] > 0 ? Math.round(pillarSums[3] / pillarCnt[3] * 10) / 10 : null,
      }

      return {
        cohortId,
        cohortName,
        enrolledCount,
        linkedToAppCount:     linkedCount,
        avgTeachableCompletion: avgTeachable,
        avgAppCompletion:       avgApp,
        avgAssessmentScore:     avgAssessment,
        assessmentTakenCount:   assessmentStudents.length,
        completedBothCount,
        atRiskCount,
        moduleFunnel,
        pillarAverages,
        lastUpdated: admin.firestore.FieldValue.serverTimestamp(),
      }
    }

    // Write one doc per cohort — Genba Ikigai course only
    for (const cohort of cohorts) {
      const subset = enrollments.filter(e => e.cohortId === cohort.id && String(e.courseId) === '2959484')
      if (subset.length === 0) continue
      const stats = computeStats(subset, cohort.id, cohort.name || cohort.id)
      await db.collection('cohortStats').doc(cohort.id).set(stats)
      console.log(`cohortStats/${cohort.id}: ${subset.length} enrollments`)
    }

    // Write 'all' aggregate — Genba Ikigai Foundations course only
    const giOnly = enrollments.filter(e => String(e.courseId) === '2959484')
    const allStats = computeStats(giOnly, 'all', 'All Cohorts')
    await db.collection('cohortStats').doc('all').set(allStats)

    console.log(`cohortStats aggregated: ${cohorts.length} cohorts + 'all'`)

    // Populate unmappedEnrollments — GI course students with no cohort assigned.
    // This is what the Cohorts page reads to show "Unmapped Enrollments".
    const unmapped = enrollments.filter(
      e => String(e.courseId) === '2959484' && !e.cohortId
    )
    const existingUnmapped = await db.collection('unmappedEnrollments').get()
    for (const d of existingUnmapped.docs) await d.ref.delete()
    for (const e of unmapped) {
      await db.collection('unmappedEnrollments').doc(e.id).set({
        name:     e.userName    || 'Unknown',
        course:   e.courseName  || 'Genba Ikigai Foundations',
        enrolled: e.enrolledAt  || null,
        userId:   e.userId      || null,
      })
    }
    console.log(`unmappedEnrollments: ${unmapped.length} records`)
  } catch (error) {
    console.error('Error in aggregateCohortStats:', error)
    throw error
  }
}

// ─── Aggregation: course data ─────────────────────────────────────────────────

async function aggregateCourseData(db) {
  try {
    const enrollmentsSnap = await db.collection('enrollments').get()
    const rawEnrollments = enrollmentsSnap.docs.map(d => ({ id: d.id, ...d.data() }))
    const enrollments = dedupeByUserId(rawEnrollments)

    console.log(`Processing ${enrollments.length} enrollments for course aggregation`)

    const courseMap = new Map()
    enrollments.forEach(e => {
      const courseIdStr = e.courseId ? String(e.courseId) : null
      if (!courseIdStr || courseIdStr.trim() === '') return

      if (!courseMap.has(courseIdStr)) {
        courseMap.set(courseIdStr, {
          id:             courseIdStr,
          name:           e.courseName || KNOWN_COURSE_NAMES[courseIdStr] || 'Unknown Course',
          enrolledCount:  0,
          totalCompletion:0,
          completedCount: 0,
        })
      }
      const course = courseMap.get(courseIdStr)
      course.enrolledCount++
      course.totalCompletion += (e.percentComplete || 0)
      if (e.percentComplete === 100) course.completedCount++
    })

    const courses = Array.from(courseMap.values()).map(c => ({
      ...c,
      avgCompletion:  c.enrolledCount > 0 ? Math.round(c.totalCompletion / c.enrolledCount) : 0,
      completionRate: c.enrolledCount > 0 ? Math.round((c.completedCount  / c.enrolledCount) * 100) : 0,
    }))

    const existingCourses = await db.collection('courses').get()
    for (const doc of existingCourses.docs) await doc.ref.delete()
    for (const course of courses) {
      if (course.id && typeof course.id === 'string' && course.id.trim() !== '') {
        await db.collection('courses').doc(course.id).set(course)
        console.log(`Created course document: ${course.id} - ${course.name}`)
      }
    }
    console.log(`Course data aggregated: ${courses.length} courses`)
  } catch (error) {
    console.error('Error in aggregateCourseData:', error)
    throw error
  }
}

// ─── Teachable API utilities ──────────────────────────────────────────────────

async function fetchAllPages(path, key) {
  let page    = 1
  let results = []

  while (true) {
    const sep  = path.includes('?') ? '&' : '?'
    const data = await fetchWithRetry(`${BASE_URL}${path}${sep}page=${page}`)
    results    = results.concat(data[key] || [])

    const meta = data.meta || {}
    if (!meta.page || !meta.number_of_pages || meta.page >= meta.number_of_pages) break
    page = meta.page + 1
  }

  return results
}

async function fetchWithRetry(url, attempt = 1) {
  const res = await fetch(url, {
    headers: { accept: 'application/json', apiKey: TEACHABLE_API_KEY },
  })

  if (res.status === 429 && attempt <= 5) {
    const waitMs = 2 ** attempt * 1000
    await new Promise(r => setTimeout(r, waitMs))
    return fetchWithRetry(url, attempt + 1)
  }

  if (!res.ok) {
    throw new Error(`Teachable API ${res.status} for ${url}`)
  }

  return res.json()
}

// ─── Debug endpoint: inspect raw lecture completions for one user ─────────────
// Usage: GET/POST https://us-central1-genba-d778a.cloudfunctions.net/debugLectures?userId=127739533
// Returns the raw lecture_completions from Teachable plus which IDs are/aren't
// in LECTURE_SECTION_MAP, so you can see exactly why practicesCompleted stays 0.
exports.debugLectures = functions
  .runWith({ timeoutSeconds: 120, memory: '256MB' })
  .https.onRequest(async (req, res) => {
  const allowed = [
    'https://genba-progress.web.app',
    'https://genba-d778a.web.app',
    'http://localhost:5173',
    'http://localhost:4173',
  ]
  const origin = req.headers.origin || ''
  res.set('Access-Control-Allow-Origin', allowed.includes(origin) ? origin : allowed[0])
  res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.set('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') { res.status(204).send(''); return }

  const userId   = req.query.userId || req.body?.userId
  const courseId = req.query.courseId || req.body?.courseId || '2959484'

  if (!userId) {
    res.status(400).json({ error: 'Pass ?userId=<teachable_user_id>' })
    return
  }

  try {
    const results = {}

    // Probe every candidate endpoint — we don't know which one Teachable exposes
    const candidates = [
      { key: 'course_lecture_completions',    path: `/courses/${courseId}/lecture_completions`,              listKey: 'lecture_completions' },
      { key: 'user_lecture_completions',      path: `/users/${userId}/lecture_completions`,                  listKey: 'lecture_completions' },
      { key: 'enrollment_completions',        path: `/courses/${courseId}/enrollments/${userId}/lecture_completions`, listKey: 'lecture_completions' },
      { key: 'user_course_progress',          path: `/users/${userId}/courses/${courseId}`,                  listKey: null },
    ]

    for (const { key, path, listKey } of candidates) {
      try {
        const url = `${BASE_URL}${path}?page=1`
        const data = await fetchWithRetry(url)
        results[key] = {
          status: 'OK',
          url,
          recordCount: listKey ? (data[listKey] || []).length : 'N/A (single object)',
          sampleRecord: listKey
            ? (data[listKey] || [])[0] ?? null
            : data,
        }
      } catch (err) {
        results[key] = { status: 'ERROR', error: err.message }
      }
    }

    // ── App user lookup (Admin SDK — bypasses Firestore rules) ──────────────
    const db = admin.firestore()
    const appUserResult = { found: false, docs: [] }

    const usersSnap = await db.collection('users').get()
    for (const d of usersSnap.docs) {
      const data = d.data()
      const fields = Object.keys(data)
      const teachableFields = fields.filter(k => k.toLowerCase().includes('teachable'))

      // Check if any field value matches the userId
      const matchingField = teachableFields.find(
        k => String(data[k]) === String(userId)
      )

      if (matchingField) {
        appUserResult.found = true

        // Check course/progress sub-doc
        let courseProgress = null
        try {
          const progressSnap = await db.doc(`users/${d.id}/course/progress`).get()
          courseProgress = progressSnap.exists ? progressSnap.data() : null
        } catch { /* ignore */ }

        appUserResult.docs.push({
          firebaseUid:      d.id,
          matchedOnField:   matchingField,
          fieldValue:       data[matchingField],
          email:            data.email            ?? null,
          displayName:      data.displayName      ?? data.name ?? null,
          allTeachableFields: Object.fromEntries(teachableFields.map(k => [k, data[k]])),
          hasCourseProgress: courseProgress !== null,
          courseProgress,
        })
      }
    }

    if (!appUserResult.found) {
      // Show what teachable-like fields exist across all user docs so we know what to look for
      const fieldSample = {}
      for (const d of usersSnap.docs) {
        const data = d.data()
        Object.keys(data)
          .filter(k => k.toLowerCase().includes('teachable') || k.toLowerCase().includes('lms'))
          .forEach(k => { fieldSample[k] = data[k] })
      }
      appUserResult.teachableFieldsSeen = fieldSample
      appUserResult.totalUserDocs = usersSnap.size
      appUserResult.note = `No user doc found with any teachable* field = "${userId}". ` +
        `Check teachableFieldsSeen to see what field names/values are actually stored.`
    }

    res.status(200).json({
      userId,
      courseId,
      endpointProbeResults: results,
      appUserLookup: appUserResult,
    })
  } catch (err) {
    console.error('debugLectures error:', err)
    res.status(500).json({ error: err.message })
  }
})

// redeploy 2026-06-19 GI-only sync

// HTTP trigger to refresh dashboard aggregations without a full Teachable sync
exports.refreshDashboardStats = functions
  .runWith({ timeoutSeconds: 120, memory: '512MB' })
  .https.onRequest(async (req, res) => {
  const allowed = [
    'https://genba-progress.web.app',
    'https://genba-d778a.web.app',
    'http://localhost:5173',
    'http://localhost:4173',
  ]
  const origin = req.headers.origin || ''
  res.set('Access-Control-Allow-Origin', allowed.includes(origin) ? origin : allowed[0])
  res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') { res.status(204).send(''); return }

  const secret = functions.config().refresh?.secret
  if (secret) {
    const auth = req.headers.authorization || ''
    const token = auth.startsWith('Bearer ') ? auth.split(' ')[1] : ''
    if (token !== secret) {
      console.warn('refreshDashboardStats: unauthorized attempt')
      res.status(403).json({ success: false, error: 'Forbidden' })
      return
    }
  } else {
    console.warn('refreshDashboardStats: REFRESH_SECRET not configured; allowing unauthenticated call')
  }

  try {
    const db = admin.firestore()
    await aggregateOverviewData(db)
    await aggregateCohortStats(db)
    res.status(200).json({ success: true, message: 'Dashboard stats refreshed' })
  } catch (error) {
    console.error('refreshDashboardStats error:', error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// HTTP trigger to diagnose one student's enrollment and app linkage
exports.diagnoseStudent = functions
  .runWith({ timeoutSeconds: 60, memory: '256MB' })
  .https.onRequest(async (req, res) => {
  const allowed = [
    'https://genba-progress.web.app',
    'https://genba-d778a.web.app',
    'http://localhost:5173',
    'http://localhost:4173',
  ]
  const origin = req.headers.origin || ''
  res.set('Access-Control-Allow-Origin', allowed.includes(origin) ? origin : allowed[0])
  res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') { res.status(204).send(''); return }

  const secret = functions.config().refresh?.secret
  if (secret) {
    const auth = req.headers.authorization || ''
    const token = auth.startsWith('Bearer ') ? auth.split(' ')[1] : ''
    if (token !== secret) {
      console.warn('diagnoseStudent: unauthorized attempt')
      res.status(403).json({ success: false, error: 'Forbidden' })
      return
    }
  }

  const userId = req.body?.userId ?? req.query?.userId
  if (!userId) {
    res.status(400).json({ success: false, error: 'userId required' })
    return
  }

  try {
    const db = admin.firestore()

    // Enrollment docs (string and number because Firestore may store it either way)
    const [idStringSnap, idNumberSnap] = await Promise.all([
      db.collection('enrollments').where('userId', '==', String(userId)).get(),
      db.collection('enrollments').where('userId', '==', Number(userId)).get(),
    ])
    const enrollmentDocs = new Map()
    ;[...idStringSnap.docs, ...idNumberSnap.docs].forEach(d => { enrollmentDocs.set(d.id, { id: d.id, ...d.data() }) })
    const enrollments = Array.from(enrollmentDocs.values())

    // App user docs by teachableId
    const [teachStringSnap, teachNumberSnap] = await Promise.all([
      db.collection('users').where('teachableId', '==', String(userId)).get(),
      db.collection('users').where('teachableId', '==', Number(userId)).get(),
    ])
    const userDocs = new Map()
    ;[...teachStringSnap.docs, ...teachNumberSnap.docs].forEach(d => { userDocs.set(d.id, { id: d.id, ...d.data() }) })
    const users = Array.from(userDocs.values())

    // Read app data for each matched user
    const appData = []
    for (const u of users) {
      const uid = u.id
      const [progress, assessments, journal] = await Promise.all([
        db.doc(`users/${uid}/course/progress`).get().catch(() => ({ exists: false })),
        db.collection(`users/${uid}/assessments`).orderBy('createdAt', 'desc').limit(1).get().catch(() => ({ empty: true, size: 0 })),
        db.collection(`users/${uid}/journalEntries`).orderBy('createdAt', 'desc').limit(5).get().catch(() => ({ empty: true, size: 0 })),
      ])
      appData.push({
        firebaseUid: uid,
        userFields: Object.keys(u).filter(k => k.toLowerCase().includes('teachable') || k.toLowerCase().includes('email')),
        progressFound: progress.exists,
        progressData: progress.exists ? progress.data() : null,
        assessmentCount: assessments.size || 0,
        latestAssessment: assessments.empty ? null : assessments.docs[0].data(),
        journalCount: journal.size || 0,
      })
    }

    res.status(200).json({
      success: true,
      userId,
      enrollmentCount: enrollments.length,
      enrollments,
      appUserCount: users.length,
      users,
      appData,
    })
  } catch (error) {
    console.error('diagnoseStudent error:', error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// HTTP trigger to back-fill missing teachableId / firebaseUid links and copy app data
exports.repairAllUserLinks = functions
  .runWith({ timeoutSeconds: 300, memory: '512MB' })
  .https.onRequest(async (req, res) => {
  const allowed = [
    'https://genba-progress.web.app',
    'https://genba-d778a.web.app',
    'http://localhost:5173',
    'http://localhost:4173',
  ]
  const origin = req.headers.origin || ''
  res.set('Access-Control-Allow-Origin', allowed.includes(origin) ? origin : allowed[0])
  res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') { res.status(204).send(''); return }

  const secret = functions.config().refresh?.secret
  if (secret) {
    const auth = req.headers.authorization || ''
    const token = auth.startsWith('Bearer ') ? auth.split(' ')[1] : ''
    if (token !== secret) {
      console.warn('repairAllUserLinks: unauthorized attempt')
      res.status(403).json({ success: false, error: 'Forbidden' })
      return
    }
  }

  try {
    const db = admin.firestore()
    const [usersSnap, enrollmentsSnap] = await Promise.all([
      db.collection('users').get(),
      db.collection('enrollments').get(),
    ])

    const allEnrollments = enrollmentsSnap.docs.map(d => ({ id: d.id, ...d.data(), ref: d.ref }))
    const giEnrollments = allEnrollments.filter(e => String(e.courseId) === '2959484')

    // Build lookup indexes for Genba Ikigai enrollments
    const byName = new Map()
    const byUserId = new Map()
    for (const e of giEnrollments) {
      const name = (e.userName || '').toLowerCase().trim()
      if (name) {
        if (!byName.has(name)) byName.set(name, [])
        byName.get(name).push(e)
      }
      const uid = String(e.userId || e.id)
      if (!byUserId.has(uid)) byUserId.set(uid, e)
    }

    const results = { updated: 0, skipped: 0, noMatch: 0, errors: 0, details: [] }

    for (const userDoc of usersSnap.docs) {
      const uid = userDoc.id
      const userData = userDoc.data()
      let teachableId = userData.teachableId
      let matched = null

      if (teachableId) {
        matched = byUserId.get(String(teachableId)) || null
      } else {
        const displayName = (userData.displayName || '').toLowerCase().trim()
        const email = (userData.email || '').toLowerCase().trim()
        const candidates = []

        if (displayName) {
          const nameMatches = byName.get(displayName) || []
          candidates.push(...nameMatches)
        }

        if (email) {
          const local = email.split('@')[0].toLowerCase().trim()
          const emailMatches = byName.get(local) || []
          candidates.push(...emailMatches)
        }

        // Deduplicate candidates by doc id
        const seen = new Set()
        const unique = candidates.filter(e => { if (seen.has(e.id)) return false; seen.add(e.id); return true })

        if (unique.length > 0) {
          // Prefer the enrollment with the highest percentComplete
          matched = unique.sort((a, b) => (b.percentComplete || 0) - (a.percentComplete || 0))[0]
          teachableId = matched.userId
        }
      }

      if (!matched) {
        results.noMatch++
        continue
      }

      try {
        // Make sure the users doc has a teachableId
        if (!userData.teachableId) {
          await db.collection('users').doc(uid).set({
            teachableId: String(teachableId),
            displayName: matched.userName || userData.displayName,
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
          }, { merge: true })
        }

        // Pull app progress, assessment and journal entries from the companion app
        const appData = await fetchAppProgress(db, uid)
        await matched.ref.set({
          firebaseUid: uid,
          appProgress: appData.appProgress,
          appModulesCompleted: appData.appModulesCompleted,
          appLastActivityAt: appData.appLastActivityAt,
          latestAssessment: appData.latestAssessment,
          journalEntryCount: appData.journalEntryCount,
          journalEntries: appData.journalEntries,
          appSyncedAt: admin.firestore.FieldValue.serverTimestamp(),
        }, { merge: true })

        results.updated++
        results.details.push({
          firebaseUid: uid,
          teachableId: String(teachableId),
          enrollmentId: matched.id,
          userName: matched.userName || userData.displayName,
          appModulesCompleted: appData.appModulesCompleted,
          hasAssessment: !!appData.latestAssessment,
        })
      } catch (err) {
        console.error(`repairAllUserLinks(${uid}):`, err.message)
        results.errors++
        results.details.push({ firebaseUid: uid, error: err.message })
      }
    }

    res.status(200).json({ success: true, results })
  } catch (error) {
    console.error('repairAllUserLinks error:', error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// HTTP trigger to list every assessment record in users/{uid}/assessments
exports.listAssessments = functions
  .runWith({ timeoutSeconds: 120, memory: '512MB' })
  .https.onRequest(async (req, res) => {
  const allowed = [
    'https://genba-progress.web.app',
    'https://genba-d778a.web.app',
    'http://localhost:5173',
    'http://localhost:4173',
  ]
  const origin = req.headers.origin || ''
  res.set('Access-Control-Allow-Origin', allowed.includes(origin) ? origin : allowed[0])
  res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') { res.status(204).send(''); return }

  const secret = functions.config().refresh?.secret
  if (secret) {
    const auth = req.headers.authorization || ''
    const token = auth.startsWith('Bearer ') ? auth.split(' ')[1] : ''
    if (token !== secret) {
      console.warn('listAssessments: unauthorized attempt')
      res.status(403).json({ success: false, error: 'Forbidden' })
      return
    }
  }

  try {
    const db = admin.firestore()

    // Find all assessment subcollection docs across every user
    const snap = await db.collectionGroup('assessments').get()

    const results = []
    const userCache = new Map()
    const enrollmentCache = new Map()

    for (const d of snap.docs) {
      const uid = d.ref.parent && d.ref.parent.parent ? d.ref.parent.parent.id : null
      if (!uid) continue

      // Look up the user doc once per uid
      let user = userCache.get(uid)
      if (user === undefined) {
        const u = await db.collection('users').doc(uid).get()
        user = u.exists ? { id: u.id, ...u.data() } : null
        userCache.set(uid, user)
      }

      // Look up the enrollment by teachableId if we have one
      const teachableId = user?.teachableId
      let enrollmentName = null
      if (teachableId) {
        enrollmentName = enrollmentCache.get(String(teachableId))
        if (enrollmentName === undefined) {
          const [idStringSnap, idNumberSnap] = await Promise.all([
            db.collection('enrollments').where('userId', '==', String(teachableId)).limit(1).get(),
            db.collection('enrollments').where('userId', '==', Number(teachableId)).limit(1).get(),
          ])
          const hit = idStringSnap.docs[0] || idNumberSnap.docs[0]
          enrollmentName = hit ? hit.data().userName || hit.data().name : null
          enrollmentCache.set(String(teachableId), enrollmentName)
        }
      }

      const data = d.data()
      results.push({
        firebaseUid: uid,
        teachableId: teachableId || null,
        userName: enrollmentName || user?.displayName || user?.name || user?.email || null,
        email: user?.email || null,
        assessmentId: d.id,
        createdAt: data.createdAt || null,
        overallScore: data.overallScore ?? data.overall ?? null,
        pillarScores: data.pillarScores || null,
      })
    }

    // Sort newest first
    results.sort((a, b) => {
      const ta = a.createdAt ? (a.createdAt._seconds ? a.createdAt._seconds : new Date(a.createdAt).getTime() / 1000) : 0
      const tb = b.createdAt ? (b.createdAt._seconds ? b.createdAt._seconds : new Date(b.createdAt).getTime() / 1000) : 0
      return tb - ta
    })

    res.status(200).json({ success: true, count: results.length, results })
  } catch (error) {
    console.error('listAssessments error:', error)
    res.status(500).json({ success: false, error: error.message })
  }
})
