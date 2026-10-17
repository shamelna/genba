// Resolves a Teachable coupon code to a cohortId by checking
// cohorts/{id}.couponCodes (array) for a match. Returns null for
// no coupon or no matching cohort — these show up as "Unmapped
// Enrollments" in the Cohorts screen.
async function resolveCohort(db, coupon) {
  if (!coupon) return null
  const snap = await db
    .collection('cohorts')
    .where('couponCodes', 'array-contains', coupon)
    .limit(1)
    .get()
  return snap.empty ? null : snap.docs[0].id
}

module.exports = { resolveCohort }
