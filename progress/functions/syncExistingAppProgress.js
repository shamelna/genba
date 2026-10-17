const functions = require('firebase-functions')
const admin = require('firebase-admin')

const MODULE_ORDER = [
  'introduction', 'leading-self', 'leading-tribe', 'problem-solving', 'culture-change',
]

const GI_COURSE_ID = '2959484'

/**
 * One-time sync: reads all users from Firebase, backfills missing section
 * completion flags on users/{uid}/course/progress, and syncs the resulting
 * app progress to enrollment documents.
 *
 * Backfill: if a module is marked completed but the practice/caseStudy/summary
 * flags are missing, this sets them to true. This fixes the dashboard mismatch
 * where module completion was recorded by journal/case-study flows but the
 * per-section rows showed all sections incomplete.
 */
exports.syncExistingAppProgress = functions.https.onRequest(async (req, res) => {
  const db = admin.firestore()

  console.log('Starting one-time app progress sync...')

  // Get all users from Firebase
  const usersSnap = await db.collection('users').get()
  console.log(`Found ${usersSnap.size} users in Firebase`)

  let updatedCount = 0
  let notFoundCount = 0
  let noProgressCount = 0

  for (const userDoc of usersSnap.docs) {
    const uid = userDoc.id
    const userData = userDoc.data()

    console.log(`Processing user ${uid}, teachableId: ${userData.teachableId}`)

    // Check if user has teachableId (only sync users who are linked to Teachable)
    if (!userData.teachableId) {
      console.log(`  Skipping: no teachableId`)
      continue
    }

    // Read app progress
    const progressRef = db.doc(`users/${uid}/course/progress`)
    const progressSnap = await progressRef.get()
    if (!progressSnap.exists) {
      noProgressCount++
      continue
    }

    let progressData = progressSnap.data()

    // Backfill: if a module is marked completed but missing section flags,
    // set them to true. This mirrors the new markModuleCompleted behavior.
    const backfillUpdates = {}
    for (const moduleId of MODULE_ORDER) {
      const m = progressData[moduleId]
      if (m && m.completed) {
        if (!m.practiceCompleted) {
          backfillUpdates[`${moduleId}.practiceCompleted`] = true
          backfillUpdates[`${moduleId}.practiceCompletedAt`] = m.completedAt || admin.firestore.FieldValue.serverTimestamp()
        }
        if (!m.caseStudyCompleted) {
          backfillUpdates[`${moduleId}.caseStudyCompleted`] = true
          backfillUpdates[`${moduleId}.caseStudyCompletedAt`] = m.completedAt || admin.firestore.FieldValue.serverTimestamp()
        }
        if (!m.summaryCompleted) {
          backfillUpdates[`${moduleId}.summaryCompleted`] = true
          backfillUpdates[`${moduleId}.summaryCompletedAt`] = m.completedAt || admin.firestore.FieldValue.serverTimestamp()
        }
      }
    }

    if (Object.keys(backfillUpdates).length > 0) {
      await progressRef.update(backfillUpdates)
      // Re-read the updated progress so the enrollment copy includes the fix.
      const refreshedSnap = await progressRef.get()
      progressData = refreshedSnap.data()
      console.log(`  Backfilled section flags for user ${uid}`)
    }

    // Calculate appModulesCompleted
    let appModulesCompleted = 0
    let appLastActivityAt = null

    for (const moduleId of MODULE_ORDER) {
      const m = progressData[moduleId]
      if (m && m.completed) {
        appModulesCompleted++
      }
      // Find most recent timestamp
      const candidates = [
        m?.completedAt, m?.summaryCompletedAt, m?.caseStudyCompletedAt,
        m?.practiceCompletedAt, m?.startedAt,
      ]
      for (const ts of candidates) {
        if (!ts) continue
        const d = ts.toDate ? ts.toDate() : new Date(ts)
        if (!appLastActivityAt || d > appLastActivityAt) appLastActivityAt = d
      }
    }

    // Find enrollment document by firebaseUid first
    let enrollmentSnap = await db.collection('enrollments')
      .where('firebaseUid', '==', uid)
      .where('courseId', '==', GI_COURSE_ID)
      .limit(1)
      .get()

    // If not found by firebaseUid, try by teachableId
    if (enrollmentSnap.empty && userData.teachableId) {
      enrollmentSnap = await db.collection('enrollments')
        .where('userId', '==', String(userData.teachableId))
        .where('courseId', '==', GI_COURSE_ID)
        .limit(1)
        .get()
      
      if (!enrollmentSnap.empty) {
        // Update enrollment document with firebaseUid for future lookups
        await enrollmentSnap.docs[0].ref.update({ firebaseUid: uid })
        console.log(`Updated enrollment with firebaseUid=${uid} for teachableId=${userData.teachableId}`)
      }
    }

    if (enrollmentSnap.empty) {
      console.log(`No enrollment found for firebaseUid=${uid}, teachableId=${userData.teachableId}`)
      notFoundCount++
      continue
    }

    const enrollmentRef = enrollmentSnap.docs[0].ref

    // Update enrollment document
    await enrollmentRef.set({
      appProgress: progressData,
      appModulesCompleted,
      appLastActivityAt: appLastActivityAt
        ? admin.firestore.Timestamp.fromDate(appLastActivityAt)
        : null,
      appSyncedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true })

    updatedCount++
    console.log(`Updated enrollment for firebaseUid=${uid}, modulesCompleted=${appModulesCompleted}`)
  }

  console.log(`Sync complete: ${updatedCount} updated, ${notFoundCount} no enrollment, ${noProgressCount} no progress`)

  res.status(200).json({
    success: true,
    updated: updatedCount,
    notFound: notFoundCount,
    noProgress: noProgressCount,
  })
})
