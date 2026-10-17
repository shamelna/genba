const functions = require('firebase-functions')
const admin = require('firebase-admin')

const MODULE_ORDER = [
  'introduction', 'leading-self', 'leading-tribe', 'problem-solving', 'culture-change',
]

const GI_COURSE_ID = '2959484'

/**
 * Firestore trigger: updates enrollment document when app progress changes.
 * Triggered on users/{uid}/course/progress document writes.
 */
exports.onAppProgressUpdate = functions.firestore
  .document('users/{uid}/course/progress')
  .onWrite(async (change, context) => {
    const { uid } = context.params
    const db = admin.firestore()

    // Get the new progress data (or null if deleted)
    const newData = change.after.exists ? change.after.data() : null

    // Find enrollment document for this user (by firebaseUid)
    const snap = await db.collection('enrollments')
      .where('firebaseUid', '==', uid)
      .where('courseId', '==', GI_COURSE_ID)
      .limit(1)
      .get()

    if (snap.empty) {
      console.log(`onAppProgressUpdate: no enrollment found for firebaseUid=${uid} courseId=${GI_COURSE_ID}`)
      return null
    }

    const enrollmentRef = snap.docs[0].ref

    // Calculate appModulesCompleted from progress data
    let appModulesCompleted = 0
    let appLastActivityAt = null

    if (newData) {
      for (const moduleId of MODULE_ORDER) {
        const m = newData[moduleId]
        if (m && m.completed) {
          appModulesCompleted++
        }
        // Find most recent timestamp across all section fields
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
    }

    // Fetch journal entries for this user
    let journalEntryCount = 0
    let journalEntries = null
    try {
      const journalSnap = await db
        .collection(`users/${uid}/journalEntries`)
        .orderBy('createdAt', 'desc')
        .limit(50)
        .get()
      journalEntryCount = journalSnap.size
      journalEntries = journalSnap.docs.map(d => ({ id: d.id, ...d.data() }))
    } catch (err) {
      console.warn(`onAppProgressUpdate[${uid}] journal: ${err.message}`)
    }

    // Update enrollment document with app progress and journal entries
    await enrollmentRef.set({
      appProgress: newData,
      appModulesCompleted,
      appLastActivityAt: appLastActivityAt
        ? admin.firestore.Timestamp.fromDate(appLastActivityAt)
        : null,
      journalEntryCount,
      journalEntries,
      appSyncedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true })

    console.log(`onAppProgressUpdate: updated enrollment for firebaseUid=${uid}, modulesCompleted=${appModulesCompleted}`)
    return null
  })
