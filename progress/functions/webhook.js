const functions = require('firebase-functions')
const admin = require('firebase-admin')
const { resolveCohort } = require('./cohort')

// Mirrors the map in nightlySync.js — kept in sync manually.
// Maps Teachable lecture ID → { module, section }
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
  // Module 4 – Culture Change
  66039606: { module: 'culture-change',  section: 'practice'  },
  66039607: { module: 'culture-change',  section: 'practice'  },
  66039608: { module: 'culture-change',  section: 'practice'  },
  66039609: { module: 'culture-change',  section: 'practice'  },
  66004270: { module: 'culture-change',  section: 'summary'   },
  66036217: { module: 'culture-change',  section: 'quiz'      },
}

const MODULE_ORDER = [
  'introduction', 'leading-self', 'leading-tribe', 'problem-solving', 'culture-change',
]
const PRACTICE_MAX = {
  introduction: 1, 'leading-self': 4, 'leading-tribe': 4, 'problem-solving': 4, 'culture-change': 4,
}
const GI_COURSE_ID = '2959484'

// Set via:
//   firebase functions:config:set teachable.webhook_secret="<<WEBHOOK_SECRET_TOKEN>>"
// Teachable does not sign its webhook payloads, so this shared-secret
// query param is the only protection against spoofed requests.
const WEBHOOK_SECRET =
  process.env.TEACHABLE_WEBHOOK_SECRET ||
  (functions.config().teachable && functions.config().teachable.webhook_secret) ||
  '<<WEBHOOK_SECRET_TOKEN>>'

exports.teachableWebhook = functions.https.onRequest(async (req, res) => {
  if (req.query.token !== WEBHOOK_SECRET) {
    return res.status(401).send('Unauthorized')
  }

  const db = admin.firestore()
  const events = Array.isArray(req.body) ? req.body : [req.body]

  for (const event of events) {
    try {
      await handleEvent(db, event)
    } catch (err) {
      console.error('Failed to process event', event && event.type, err)
    }
  }

  res.status(200).send('ok')
})

async function handleEvent(db, event) {
  const obj = event.object || {}
  const type = event.type

  // Always log the raw event for debugging / reprocessing.
  await db.collection('progressEvents').add({
    type,
    userId: obj.user_id ?? null,
    courseId: obj.course_id ?? null,
    lectureId: obj.lecture_id ?? null,
    timestamp: admin.firestore.FieldValue.serverTimestamp(),
    raw: event,
  })

  switch (type) {
    case 'Enrollment.created':
    case 'Enrollment.completed':
    case 'Enrollment.disabled':
      await upsertEnrollment(db, obj)
      break
    case 'LectureProgress.created':
    case 'Lecture.completed':
      await handleLectureProgress(db, obj)
      break
    case 'User.created':
    case 'User.updated':
      await handleUserEvent(db, obj)
      break
    default:
      console.log('Unhandled Teachable event type:', type)
  }
}

// User.created / User.updated carry the user's latest sign-in time
// (object.last_sign_in_at). Refresh "last active" on this user's GI enrollment.
async function handleUserEvent(db, obj) {
  const userId = obj.id ?? obj.user_id
  const raw    = obj.last_sign_in_at || obj.current_sign_in_at || null
  if (!userId || !raw) return

  const ts = admin.firestore.Timestamp.fromDate(new Date(raw))
  const snap = await db.collection('enrollments')
    .where('userId', '==', userId)
    .where('courseId', '==', GI_COURSE_ID)
    .get()

  if (snap.empty) return

  const batch = db.batch()
  snap.forEach(d => batch.set(
    d.ref,
    { teachableLastActiveAt: ts, lastEventAt: admin.firestore.FieldValue.serverTimestamp() },
    { merge: true }
  ))
  await batch.commit()
  console.log(`User event: refreshed lastActive for userId=${userId} (${snap.size} enrollment[s])`)
}

async function upsertEnrollment(db, obj) {
  const cohortId = await resolveCohort(db, obj.coupon)

  // Real "last active" from the embedded user's sign-in time, when present.
  const signInRaw = obj.user?.current_sign_in_at || obj.user?.last_sign_in_at || null
  const teachableLastActiveAt = signInRaw
    ? admin.firestore.Timestamp.fromDate(new Date(signInRaw))
    : null

  const payload = {
    userId: obj.user_id ?? null,
    userName: obj.user?.sanitized_name ?? obj.user?.name ?? null,
    // Store courseId as String to match the sync writer and the lookup queries.
    courseId: obj.course_id != null ? String(obj.course_id) : null,
    cohortId,
    couponUsed: obj.coupon ?? null,
    enrolledAt: obj.enrolled_at ?? null,
    percentComplete: obj.percent_complete ?? 0,
    completedAt: obj.percent_complete === 100 ? admin.firestore.FieldValue.serverTimestamp() : null,
    isActive: obj.is_active ?? true,
    lastEventAt: admin.firestore.FieldValue.serverTimestamp(),
  }
  if (teachableLastActiveAt) payload.teachableLastActiveAt = teachableLastActiveAt

  await db.collection('enrollments').doc(String(obj.id)).set(payload, { merge: true })
}

// LectureProgress.created — real-time per-lecture completion handler.
// Updates teachableProgress on the enrollment doc immediately when a
// student completes a lecture, no nightly sync needed.
async function handleLectureProgress(db, obj) {
  // Only process Genba Ikigai Foundations
  if (String(obj.course_id) !== GI_COURSE_ID) return
  if (!obj.is_completed) return

  const userId   = obj.user?.id ?? obj.user_id
  const lectureId = obj.lecture_id ?? obj.lecture?.id
  if (!userId || !lectureId) {
    console.warn('LectureProgress.created missing userId or lectureId', obj)
    return
  }

  // Find the enrollment doc for this user+course
  const snap = await db.collection('enrollments')
    .where('userId', '==', userId)
    .where('courseId', '==', GI_COURSE_ID)
    .limit(1)
    .get()

  if (snap.empty) {
    console.warn(`LectureProgress: no enrollment found for userId=${userId} courseId=${GI_COURSE_ID}`)
    return
  }

  const enrollmentRef  = snap.docs[0].ref
  const enrollmentData = snap.docs[0].data()

  // Merge this lecture into the existing teachableProgress
  const existing = enrollmentData.teachableProgress || {}

  // Build a fresh progress map seeded from existing data
  const progress = {}
  for (const moduleId of MODULE_ORDER) {
    progress[moduleId] = {
      practicesCompleted: existing[moduleId]?.practicesCompleted ?? 0,
      practiceMax:        PRACTICE_MAX[moduleId],
      caseStudyDone:      existing[moduleId]?.caseStudyDone      ?? false,
      caseStudyNA:        moduleId === 'culture-change',
      summaryDone:        existing[moduleId]?.summaryDone        ?? false,
      quizDone:           existing[moduleId]?.quizDone           ?? false,
    }
  }

  // Apply this lecture
  const entry = LECTURE_SECTION_MAP[Number(lectureId)] || LECTURE_SECTION_MAP[String(lectureId)]
  if (!entry) {
    console.warn(`LectureProgress: lecture ${lectureId} not in LECTURE_SECTION_MAP — ignored`)
    return
  }

  const { module, section } = entry
  if (section === 'practice')  progress[module].practicesCompleted = Math.min(
    (progress[module].practicesCompleted || 0) + 1,
    PRACTICE_MAX[module]
  )
  if (section === 'caseStudy') progress[module].caseStudyDone = true
  if (section === 'summary')   progress[module].summaryDone   = true
  if (section === 'quiz')      progress[module].quizDone      = true

  await enrollmentRef.set(
    {
      teachableProgress: progress,
      percentComplete:   obj.percent_complete ?? enrollmentData.percentComplete ?? 0,
      lastEventAt:       admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  )

  console.log(`LectureProgress updated: userId=${userId} lecture=${lectureId} → ${module}/${section}`)
}
