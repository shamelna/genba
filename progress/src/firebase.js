import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

// Reuses the same Firebase project as the companion app
// (genba.kaizenacademy.education). Populate via .env.local —
// see .env.example. If VITE_FIREBASE_PROJECT_ID is empty,
// the app runs entirely on mock data.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export let db = null

if (firebaseConfig.projectId) {
  try {
    const app = initializeApp(firebaseConfig)
    db = getFirestore(app)
    console.log('🔥 Firebase initialized successfully for dashboard')
    console.log('📊 Firestore instance ready')
  } catch (err) {
    console.warn('🔥 Firebase init failed, using mock data:', err)
  }
} else {
  console.log('🔥 Firebase not configured - using mock data')
}

// ─── Console helper: window.syncNow() ────────────────────────────────────────
// Call this from the browser DevTools console to trigger a manual Teachable sync
// and stream detailed logs about what happened.
//
//   Usage:
//     syncNow()           — full sync (enrollments + aggregation)
//     syncNow({ dry: true }) — future: add dry-run support to the function
//
const MANUAL_SYNC_URL =
  'https://us-central1-genba-d778a.cloudfunctions.net/manualSync'

window.syncNow = async function syncNow(opts = {}) {
  console.group('🔄 Manual Sync — started', new Date().toLocaleTimeString())
  console.log('Calling:', MANUAL_SYNC_URL)
  console.log('Options:', opts)

  const t0 = performance.now()

  let res, json
  try {
    res = await fetch(MANUAL_SYNC_URL, { method: 'POST' })
  } catch (networkErr) {
    console.error('❌ Network error — could not reach the function:', networkErr.message)
    console.groupEnd()
    return
  }

  const elapsed = ((performance.now() - t0) / 1000).toFixed(1)
  console.log(`Response: HTTP ${res.status} (${elapsed}s)`)

  try {
    json = await res.json()
  } catch {
    const text = await res.text().catch(() => '(unreadable body)')
    console.error('❌ Could not parse JSON response. Raw body:', text)
    console.groupEnd()
    return
  }

  if (!res.ok || json.success === false) {
    console.error('❌ Sync failed:', json.error || json)
    console.log('💡 Check Firebase Console → Functions → Logs for details:')
    console.log('   https://console.firebase.google.com/project/genba-d778a/functions/logs')
    console.groupEnd()
    return
  }

  // ── Success: print a digest ──────────────────────────────────────────────
  console.log('%c✅ Sync complete', 'color: #10B981; font-weight: bold')
  console.table({
    'Courses synced':     json.coursesSynced   ?? '—',
    'Enrollments synced': json.enrollmentCount ?? '—',
    'Duration (s)':       elapsed,
  })

  if (json.warnings?.length) {
    console.warn(`⚠️  ${json.warnings.length} warning(s):`)
    json.warnings.forEach(w => console.warn('  •', w))
  }

  console.log('')
  console.log('📋 Next steps:')
  console.log('  1. Refresh the Students page — new records should appear immediately.')
  console.log('  2. If a student is still missing, run:')
  console.log('       checkStudent("<userName or userId>")')
  console.log('  3. Check Function logs for per-enrollment details:')
  console.log('     https://console.firebase.google.com/project/genba-d778a/functions/logs')

  console.groupEnd()
  return json
}

// ─── Console helper: window.checkStudent(query) ──────────────────────────────
// Searches Firestore enrollments in-browser and prints matching docs.
// Useful for diagnosing missing or duplicate students.
//
//   Usage:
//     checkStudent("Mark")       — search by name substring
//     checkStudent(127739533)    — search by Teachable userId
//
window.checkStudent = async function checkStudent(query) {
  if (!db) {
    console.error('❌ Firestore not initialised. Is the app running against a real Firebase project?')
    return
  }

  const { collection, getDocs } = await import('firebase/firestore')
  console.group(`🔍 checkStudent("${query}")`)

  const snap = await getDocs(collection(db, 'enrollments'))
  const all  = snap.docs.map(d => ({ _docId: d.id, ...d.data() }))

  const q = String(query).toLowerCase()
  const matches = all.filter(e =>
    String(e.userId) === String(query) ||
    (e.userName || '').toLowerCase().includes(q) ||
    (e.email    || '').toLowerCase().includes(q)
  )

  if (matches.length === 0) {
    console.warn('No matching enrollment docs found.')
    console.log('Total enrollments in Firestore:', all.length)
    console.groupEnd()
    return
  }

  console.log(`Found ${matches.length} doc(s) — duplicates will have the same userId but different _docId:\n`)

  matches.forEach((e, i) => {
    console.group(`Doc ${i + 1}: ${e._docId}`)
    console.table({
      userId:          e.userId          ?? '(missing)',
      userName:        e.userName        ?? '(missing)',
      courseId:        e.courseId        ?? '(missing)',
      cohortId:        e.cohortId        ?? '(none)',
      percentComplete: e.percentComplete ?? 0,
      firebaseUid:     e.firebaseUid     ?? '(not linked)',
      lastSyncAt:      e.lastSyncAt?.toDate?.() ?? e.lastSyncAt ?? '(never)',
    })
    if (e.teachableProgress) {
      console.log('teachableProgress:', e.teachableProgress)
    } else {
      console.warn('⚠️  teachableProgress is missing — this doc was NOT written by the sync function')
    }
    console.groupEnd()
  })

  // Duplicate check
  const byUserId = {}
  matches.forEach(e => {
    const key = String(e.userId ?? e._docId)
    if (!byUserId[key]) byUserId[key] = []
    byUserId[key].push(e._docId)
  })
  const dupes = Object.entries(byUserId).filter(([, ids]) => ids.length > 1)
  if (dupes.length) {
    console.warn(`\n⚠️  DUPLICATE userId detected:`)
    dupes.forEach(([uid, ids]) => console.warn(`  userId ${uid} → docs: ${ids.join(', ')}`))
    console.warn('  Root cause: sync wrote a doc with a non-stable ID (e.g. add() instead of doc(stableId).set()).')
    console.warn('  Fix: delete the older doc manually in Firestore Console, then run syncNow().')
  } else {
    console.log('✅ No duplicates — each doc has a unique userId.')
  }

  console.groupEnd()
  return matches
}

// ─── Console helper: window.debugLectures(userId) ────────────────────────────
// Calls the debugLectures Firebase function to inspect raw Teachable lecture
// completions for a student — reveals why practicesCompleted stays 0 despite
// 100% Teachable completion.
//
//   Usage:
//     debugLectures(127739533)     — Mark's Teachable userId
//     debugLectures("127739533")   — string form also works
//
const DEBUG_LECTURES_URL =
  'https://us-central1-genba-d778a.cloudfunctions.net/debugLectures'

window.debugLectures = async function debugLectures(userId) {
  if (!userId) {
    console.error('Usage: debugLectures(<teachableUserId>)  e.g. debugLectures(127739533)')
    return
  }

  console.group(`🔬 debugLectures(${userId})`)
  console.log('Fetching raw lecture completions from Teachable via Cloud Function…')

  let res, json
  try {
    res  = await fetch(`${DEBUG_LECTURES_URL}?userId=${userId}`)
    json = await res.json()
  } catch (err) {
    console.error('❌ Request failed:', err.message)
    console.groupEnd()
    return
  }

  if (!res.ok) {
    console.error('❌ Function error:', json.error)
    console.groupEnd()
    return
  }

  // ── Teachable endpoint probe results ────────────────────────────────────
  if (json.endpointProbeResults) {
    console.group('🌐 Teachable API endpoint probe')
    Object.entries(json.endpointProbeResults).forEach(([key, val]) => {
      if (val.status === 'OK') {
        console.log(`%c✅ ${key}`, 'color:#10B981', `— ${val.recordCount} records`, val.url)
        if (val.sampleRecord) console.log('   Sample:', val.sampleRecord)
      } else {
        console.warn(`❌ ${key} — ${val.error}`)
      }
    })
    console.groupEnd()
  }

  // ── App user lookup results ──────────────────────────────────────────────
  const app = json.appUserLookup
  if (app) {
    console.group('\n👤 App user lookup (users collection)')
    if (app.found) {
      app.docs.forEach(u => {
        console.log(`%c✅ Found Firebase user: ${u.firebaseUid}`, 'color:#10B981;font-weight:bold')
        console.table({
          firebaseUid:      u.firebaseUid,
          matchedOnField:   u.matchedOnField,
          email:            u.email,
          displayName:      u.displayName,
          hasCourseProgress: u.hasCourseProgress,
        })
        if (u.hasCourseProgress) {
          console.log('course/progress:', u.courseProgress)
        } else {
          console.warn('⚠️  course/progress sub-doc is missing — student hasn\'t saved any app progress yet')
        }
        console.log('')
        console.log(`ℹ️  resolveFirebaseUid queries: users where teachableId == "${userId}"`)
        console.log(`   Actual field in Firestore: "${u.matchedOnField}" = ${u.fieldValue}`)
        if (u.matchedOnField !== 'teachableId') {
          console.warn(`⚠️  Field mismatch! Sync queries "teachableId" but the doc uses "${u.matchedOnField}".`)
          console.warn('   Fix: update resolveFirebaseUid() in nightlySync.js to query the correct field name.')
        } else {
          console.log('✅ Field name matches — run syncNow() to populate firebaseUid on the enrollment.')
        }
      })
    } else {
      console.warn('❌ No matching user doc found.')
      console.warn(app.note)
      if (app.teachableFieldsSeen && Object.keys(app.teachableFieldsSeen).length > 0) {
        console.log('Teachable-like fields seen in users collection:')
        console.table(app.teachableFieldsSeen)
      } else {
        console.warn('No teachable* fields found in any user doc at all.')
        console.warn('The companion app may not be saving the Teachable ID on sign-in.')
      }
      console.warn(`Total user docs checked: ${app.totalUserDocs}`)
    }
    console.groupEnd()
  }

  console.groupEnd()
  return json
}

// ─── Console helper: window.checkAppUser(teachableUserId) ────────────────────
// Searches the Firestore `users` collection for a document whose teachableId
// matches the given Teachable userId. This is what resolveFirebaseUid() does
// during sync — if it returns nothing, firebaseUid stays null and all app
// progress is invisible on the dashboard.
//
//   Usage:
//     checkAppUser(127739533)   — Mark's Teachable userId
//
window.checkAppUser = async function checkAppUser(teachableUserId) {
  if (!db) {
    console.error('❌ Firestore not initialised.')
    return
  }

  const { collection, getDocs, doc, getDoc } = await import('firebase/firestore')
  const uid = String(teachableUserId)
  console.group(`🔍 checkAppUser(${uid})`)

  const usersSnap = await getDocs(collection(db, 'users'))
  const allUsers  = usersSnap.docs.map(d => ({ _uid: d.id, ...d.data() }))

  console.log(`Total user docs in Firestore: ${allUsers.length}`)

  // Find by exact teachableId match (string or number)
  const exact = allUsers.filter(u =>
    String(u.teachableId) === uid ||
    String(u.teachable_id) === uid ||
    String(u.teachableID)  === uid
  )

  if (exact.length === 0) {
    console.warn(`⚠️  No user doc found with teachableId = "${uid}"`)
    console.warn('    This is why firebaseUid stays null and app progress is invisible.')
    console.warn('')
    console.warn('    Possible causes:')
    console.warn('    1. The app stores the Teachable ID under a different field name.')
    console.warn('    2. The Teachable OAuth callback didn\'t save the teachableId field.')
    console.warn('    3. The user signed in but the users doc was never created.')
    console.warn('')

    // Show what teachableId-like fields DO exist across all user docs
    const fieldNames = new Set()
    allUsers.forEach(u => Object.keys(u).forEach(k => {
      if (k.toLowerCase().includes('teachable') || k.toLowerCase().includes('lms')) {
        fieldNames.add(k)
      }
    }))
    if (fieldNames.size > 0) {
      console.log('Fields containing "teachable" found in users collection:', [...fieldNames])
      const sample = allUsers.find(u => [...fieldNames].some(f => u[f]))
      if (sample) {
        console.log('Sample user doc with those fields:')
        console.table({ uid: sample._uid, ...Object.fromEntries([...fieldNames].map(f => [f, sample[f]])) })
      }
    } else {
      console.warn('    No "teachable*" fields found in ANY user doc — the field name is something else entirely.')
      console.log('    Sample user doc fields:', Object.keys(allUsers[0] || {}).join(', '))
    }
    console.groupEnd()
    return null
  }

  console.log(`%c✅ Found ${exact.length} matching user doc(s)`, 'color:#10B981')
  for (const u of exact) {
    console.group(`Firebase UID: ${u._uid}`)
    console.table({
      teachableId:     u.teachableId    ?? u.teachable_id ?? '(missing)',
      email:           u.email          ?? '(missing)',
      displayName:     u.displayName    ?? u.name ?? '(missing)',
      createdAt:       u.createdAt      ?? '(missing)',
    })

    // Check for course progress sub-document
    try {
      const progressDoc = await getDoc(doc(db, `users/${u._uid}/course/progress`))
      if (progressDoc.exists()) {
        console.log('✅ course/progress sub-doc EXISTS:')
        console.log(progressDoc.data())
      } else {
        console.warn('⚠️  course/progress sub-doc does NOT exist — app modules not saved yet')
      }
    } catch (e) {
      console.warn('Could not read course/progress:', e.message)
    }

    console.groupEnd()
  }

  if (exact.length > 0) {
    console.log('')
    console.log('✅ User doc found. If firebaseUid is still null in the enrollment,')
    console.log('   run syncNow() — it will call resolveFirebaseUid() and populate it.')
    console.log(`   Expected firebaseUid to be stored: "${exact[0]._uid}"`)
  }

  console.groupEnd()
  return exact
}
