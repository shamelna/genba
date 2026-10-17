import { 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  collection, 
  query, 
  where, 
  orderBy, 
  limit, 
  updateDoc,
  deleteDoc,
  Timestamp,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from '../firebase';
import { getCommitmentSummary } from '../data/leaderChallenges';

// User Services
export const getUserDoc = (uid) => doc(db, 'users', uid);

export const updateUserDoc = async (uid, data) => {
  return await updateDoc(getUserDoc(uid), data);
};

export const updateUserProfile = async (uid, data) => {
  return await updateDoc(getUserDoc(uid), data);
};

export const createUserDoc = async (uid, data) => {
  return await setDoc(getUserDoc(uid), data);
};

// Habit Check-in Services
export const saveHabitCheckin = async (uid, checkinData) => {
  const today = new Date().toISOString().split('T')[0];
  const checkinRef = doc(db, 'users', uid, 'checkins', today);
  
  return await setDoc(checkinRef, {
    ...checkinData,
    timestamp: Timestamp.now(),
    date: today
  });
};

export const getHabitCheckins = async (uid, days = 30) => {
  const checkinsRef = collection(db, 'users', uid, 'checkins');
  const q = query(
    checkinsRef,
    orderBy('date', 'desc'),
    limit(days)
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

export const getHabitCheckinByDate = async (uid, date) => {
  const checkinRef = doc(db, 'users', uid, 'checkins', date);
  const snapshot = await getDoc(checkinRef);
  
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
};

// Bus Check-in Services
export const saveBusCheckin = async (uid, busData) => {
  const today = new Date().toISOString().split('T')[0];
  const busRef = doc(db, 'users', uid, 'bus', today);
  
  return await setDoc(busRef, {
    ...busData,
    timestamp: Timestamp.now(),
    date: today
  });
};

export const getBusCheckins = async (uid, limitCount = 10) => {
  const busRef = collection(db, 'users', uid, 'bus');
  const q = query(
    busRef,
    orderBy('date', 'desc'),
    limit(limitCount)
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// Ikigai Services
export const saveIkigaiMap = async (uid, ikigaiData) => {
  const ikigaiRef = doc(db, 'users', uid, 'ikigai', 'map');
  
  return await setDoc(ikigaiRef, {
    ...ikigaiData,
    updatedAt: Timestamp.now()
  });
};

export const getIkigaiMap = async (uid) => {
  const ikigaiRef = doc(db, 'users', uid, 'ikigai', 'map');
  const snapshot = await getDoc(ikigaiRef);
  
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
};

// Weekly Intentions Services
export const saveWeeklyIntention = async (uid, intentionData) => {
  const weekNumber = getWeekNumber(new Date());
  const year = new Date().getFullYear();
  const weekKey = `${year}-${weekNumber.toString().padStart(2, '0')}`;
  
  const intentionRef = doc(db, 'users', uid, 'intentions', weekKey);
  
  return await setDoc(intentionRef, {
    ...intentionData,
    weekKey,
    year,
    weekNumber,
    createdAt: Timestamp.now()
  });
};

export const getWeeklyIntentions = async (uid, limitCount = 12) => {
  const intentionsRef = collection(db, 'users', uid, 'intentions');
  const q = query(
    intentionsRef,
    orderBy('weekKey', 'desc'),
    limit(limitCount)
  );
  
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// Admin Services
export const getAllUsers = async () => {
  const usersRef = collection(db, 'users');
  const snapshot = await getDocs(usersRef);
  
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// Get course progress for a specific user (admin function)
export const getUserCourseProgress = async (uid) => {
  const progressRef = doc(db, 'users', uid, 'course', 'progress');
  const snapshot = await getDoc(progressRef);
  return snapshot.exists() ? snapshot.data() : null;
};

// Get exam score for a specific user (admin function)
export const getUserExamScore = async (uid) => {
  const examRef = doc(db, 'examScores', uid);
  const snapshot = await getDoc(examRef);
  return snapshot.exists() ? snapshot.data() : null;
};

export const sendAdminMessage = async (uid, messageData) => {
  const messageId = Date.now().toString();
  const messageRef = doc(db, 'admin', 'sentMessages', messageId);
  
  // Save to admin log
  await setDoc(messageRef, messageData);
  
  // Update user notification
  await updateUserDoc(uid, {
    notificationMessage: {
      text: messageData.message,
      sentAt: Timestamp.now(),
      read: false
    }
  });
  
  return messageId;
};

// Journal Services
export const getJournalEntries = async (uid, limitCount = 50) => {
  const entries = [];

  // Get habit checkins
  const habitCheckins = await getHabitCheckins(uid, limitCount).catch(() => []);
  entries.push(...habitCheckins.map(entry => ({
    ...entry,
    type: 'habit',
    displayName: `Habit: ${entry.habitName || 'Check-in'}`,
    _sortKey: entry.date || (entry.timestamp && entry.timestamp.toDate ? entry.timestamp.toDate().toISOString() : ''),
  })));

  // Get bus checkins
  const busCheckins = await getBusCheckins(uid, limitCount).catch(() => []);
  entries.push(...busCheckins.map(entry => ({
    ...entry,
    type: 'bus',
    displayName: `Bus Check-in: ${entry.busColour || 'Check-in'}`,
    _sortKey: entry.date || (entry.timestamp && entry.timestamp.toDate ? entry.timestamp.toDate().toISOString() : ''),
  })));

  // Get ikigai map (if exists)
  const ikigaiMap = await getIkigaiMap(uid).catch(() => null);
  if (ikigaiMap) {
    const dateStr = (ikigaiMap.updatedAt && ikigaiMap.updatedAt.toDate) ? ikigaiMap.updatedAt.toDate().toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
    entries.push({
      ...ikigaiMap,
      type: 'ikigai',
      displayName: 'Ikigai Map Updated',
      date: dateStr,
      _sortKey: dateStr,
    });
  }

  // Get weekly intentions
  const intentions = await getWeeklyIntentions(uid, limitCount).catch(() => []);
  entries.push(...intentions.map(entry => ({
    ...entry,
    type: 'intention',
    displayName: `Weekly Intention: ${entry.weekKey}`,
    _sortKey: (entry.createdAt && entry.createdAt.toDate) ? entry.createdAt.toDate().toISOString() : entry.weekKey || '',
  })));

  // Get journalEntries subcollection (case study reflections, genba moments,
  // stop-and-think reflections, baseline entries)
  const journalEntriesRef = collection(db, 'users', uid, 'journalEntries');
  const jq = query(journalEntriesRef, orderBy('createdAt', 'desc'), limit(limitCount));
  const jSnapshot = await getDocs(jq).catch((e) => {
    console.error('getJournalEntries: journalEntries read failed', e);
    return null;
  });
  if (jSnapshot) {
    jSnapshot.docs.forEach(d => {
      const data = d.data();
      entries.push({
        id: d.id,
        ...data,
        _sortKey: (data.createdAt && data.createdAt.toDate) ? data.createdAt.toDate().toISOString() : '',
      });
    });
  }

  // Sort by _sortKey descending (most recent first)
  return entries.sort((a, b) => {
    const aKey = a._sortKey || '';
    const bKey = b._sortKey || '';
    return bKey.localeCompare(aKey);
  });
};

// Utility Functions
function getWeekNumber(date) {
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
  const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
}

export const calculateStreak = async (uid) => {
  const checkins = await getHabitCheckins(uid, 365);
  if (checkins.length === 0) return 0;
  
  let streak = 0;
  let currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);
  
  for (const checkin of checkins) {
    const checkinDate = new Date(checkin.date);
    checkinDate.setHours(0, 0, 0, 0);
    
    const diffDays = Math.floor((currentDate - checkinDate) / (1000 * 60 * 60 * 24));
    
    if (diffDays === streak) {
      streak++;
    } else {
      break;
    }
  }
  
  return streak;
};

// ─── Course Companion Services ────────────────────────────────────────────────

// Save onboarding baseline data and mark onboarding complete
export const saveOnboardingBaseline = async (uid, baselineData) => {
  const userRef = doc(db, 'users', uid);
  return await setDoc(userRef, {
    onboarding: {
      completed: true,
      completedAt: Timestamp.now(),
      baseline: baselineData,
      currentModule: 'introduction',
    },
    onboardingComplete: true,
  }, { merge: true });
};

// Get course progress for a user
export const getCourseProgress = async (uid) => {
  const progressRef = doc(db, 'users', uid, 'course', 'progress');
  const snapshot = await getDoc(progressRef);
  return snapshot.exists() ? snapshot.data() : {};
};

// Mark a module as started
// Uses dot-notation with updateDoc so it only touches the `started` fields
// and never overwrites section-completion flags set by markSectionCompleted.
export const markModuleStarted = async (uid, moduleId) => {
  const progressRef = doc(db, 'users', uid, 'course', 'progress');
  const snapshot = await getDoc(progressRef);
  if (snapshot.exists()) {
    // Document already exists — update only the started flags, leave everything else intact
    return await updateDoc(progressRef, {
      [`${moduleId}.started`]: true,
      [`${moduleId}.startedAt`]: Timestamp.now(),
    });
  } else {
    // First time — create the document
    return await setDoc(progressRef, {
      [moduleId]: { started: true, startedAt: Timestamp.now() },
    });
  }
};

// Mark a module as completed
// For the five core modules, also mark the required sections as completed.
// This keeps the dashboard's per-section progress rows consistent with the
// module completion count (the dashboard reads practice/caseStudy/summary
// flags from the same course/progress document).
export const markModuleCompleted = async (uid, moduleId) => {
  const progressRef = doc(db, 'users', uid, 'course', 'progress');

  const updates = {
    [`${moduleId}.started`]: true,
    [`${moduleId}.completed`]: true,
    [`${moduleId}.completedAt`]: Timestamp.now(),
  };

  // Core modules have practice/caseStudy/summary sections. final-exam is
  // tracked differently and not shown in the dashboard MODULE_ORDER.
  if (moduleId !== 'final-exam') {
    updates[`${moduleId}.practiceCompleted`] = true;
    updates[`${moduleId}.caseStudyCompleted`] = true;
    updates[`${moduleId}.summaryCompleted`] = true;
    updates[`${moduleId}.practiceCompletedAt`] = Timestamp.now();
    updates[`${moduleId}.caseStudyCompletedAt`] = Timestamp.now();
    updates[`${moduleId}.summaryCompletedAt`] = Timestamp.now();
  }

  return await updateDoc(progressRef, updates);
};

// ── Section Completion Tracking ──────────────────────────────────────────────

// Each field is written with dot-notation so sibling fields (other sections,
// `started`, etc.) are never touched or erased.
export const markSectionCompleted = async (uid, moduleId, section) => {
  const progressRef = doc(db, 'users', uid, 'course', 'progress');

  const updates = {
    [`${moduleId}.${section}Completed`]: true,
    [`${moduleId}.${section}CompletedAt`]: Timestamp.now(),
  };

  // Check if all sections are now complete and auto-complete the module
  const progress = await getCourseProgress(uid);
  const moduleProgress = progress?.[moduleId] || {};
  const practiceDone = section === 'practice' ? true : moduleProgress.practiceCompleted;
  const caseStudyDone = section === 'caseStudy' ? true : moduleProgress.caseStudyCompleted;
  const summaryDone = section === 'summary' ? true : moduleProgress.summaryCompleted;

  if (practiceDone && caseStudyDone && summaryDone) {
    updates[`${moduleId}.completed`] = true;
    updates[`${moduleId}.completedAt`] = Timestamp.now();
  }

  return await updateDoc(progressRef, updates);
};

export const resetSection = async (uid, moduleId, section) => {
  const progressRef = doc(db, 'users', uid, 'course', 'progress');
  return await updateDoc(progressRef, {
    [`${moduleId}.${section}Completed`]: false,
    [`${moduleId}.${section}CompletedAt`]: null,
    [`${moduleId}.completed`]: false,
    [`${moduleId}.completedAt`]: null,
  });
};

export const resetAllSections = async (uid, moduleId) => {
  const progressRef = doc(db, 'users', uid, 'course', 'progress');
  return await updateDoc(progressRef, {
    [`${moduleId}.practiceCompleted`]: false,
    [`${moduleId}.practiceCompletedAt`]: null,
    [`${moduleId}.caseStudyCompleted`]: false,
    [`${moduleId}.caseStudyCompletedAt`]: null,
    [`${moduleId}.summaryCompleted`]: false,
    [`${moduleId}.summaryCompletedAt`]: null,
    [`${moduleId}.completed`]: false,
    [`${moduleId}.completedAt`]: null,
  });
};

// Save the reflection answers from end of a case study chapter
export const saveCaseStudyReflection = async (uid, moduleId, reflectionAnswers) => {
  const reflectionId = `${moduleId}-${Date.now()}`;
  const reflectionRef = doc(db, 'users', uid, 'reflections', reflectionId);
  return await setDoc(reflectionRef, {
    moduleId,
    reflectionAnswers,
    createdAt: Timestamp.now(),
  });
};

// Get the latest reflection answers for a specific module
export const getCaseStudyReflection = async (uid, moduleId) => {
  const reflectionsRef = collection(db, 'users', uid, 'reflections');
  const q = query(reflectionsRef, where('moduleId', '==', moduleId));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  
  // Find the most recent reflection by sorting manually
  const reflections = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  return reflections.reduce((latest, current) => {
    const latestTime = latest.createdAt?.toMillis ? latest.createdAt.toMillis() : 0;
    const currentTime = current.createdAt?.toMillis ? current.createdAt.toMillis() : 0;
    return currentTime > latestTime ? current : latest;
  }, reflections[0]);
};

// Save a full journal entry with case study reflection data
export const saveJournalEntryWithReflection = async (uid, moduleId, entryData) => {
  const entryId = `cs-${moduleId}-${Date.now()}`;
  const entryRef = doc(db, 'users', uid, 'journalEntries', entryId);
  // moduleId is placed AFTER the spread so it can never be overridden by
  // entryData that carries a different (shorter) moduleId value.
  return await setDoc(entryRef, {
    userId: uid,
    createdAt: Timestamp.now(),
    ...entryData,
    moduleId,
  });
};

// Get the most recent practice & reflection entry for a module
export const getPracticeReflectionEntry = async (uid, moduleId) => {
  const entriesRef = collection(db, 'users', uid, 'journalEntries');
  const q = query(entriesRef, where('moduleId', '==', moduleId), where('type', '==', 'daily-practice'), orderBy('createdAt', 'desc'), limit(1));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
};

// Get case study journal entries for a user
export const getCaseStudyJournalEntries = async (uid) => {
  const entriesRef = collection(db, 'users', uid, 'journalEntries');
  const q = query(entriesRef, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
};

// Get all journal entries for a user, grouped by module
export const getUserEntriesByModule = async (uid) => {
  const entriesRef = collection(db, 'users', uid, 'journalEntries');
  const q = query(entriesRef, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  const entries = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  
  // Group by moduleId
  const grouped = {};
  entries.forEach(entry => {
    const moduleId = entry.moduleId || 'unknown';
    if (!grouped[moduleId]) {
      grouped[moduleId] = [];
    }
    grouped[moduleId].push(entry);
  });
  
  return grouped;
};

// Get all reflections for a user, grouped by module
export const getUserReflectionsByModule = async (uid) => {
  const reflectionsRef = collection(db, 'users', uid, 'reflections');
  const q = query(reflectionsRef, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  const reflections = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  
  // Group by moduleId
  const grouped = {};
  reflections.forEach(reflection => {
    const moduleId = reflection.moduleId || 'unknown';
    if (!grouped[moduleId]) {
      grouped[moduleId] = [];
    }
    grouped[moduleId].push(reflection);
  });
  
  return grouped;
};

// Save a Genba Ikigai Moment journal entry
export const saveGenbaMoment = async (uid, data) => {
  const entryId = `genba-moment-${Date.now()}`;
  const entryRef = doc(db, 'users', uid, 'journalEntries', entryId);
  return await setDoc(entryRef, {
    type: 'genba-moment',
    userId: uid,
    createdAt: Timestamp.now(),
    ...data,
  });
};

// Save a Stop and Think reflection entry
export const saveStopAndThinkReflection = async (uid, data) => {
  const entryId = `stop-and-think-${Date.now()}`;
  const entryRef = doc(db, 'users', uid, 'journalEntries', entryId);
  return await setDoc(entryRef, {
    type: 'stop-and-think',
    userId: uid,
    createdAt: Timestamp.now(),
    ...data,
  });
};

// Save a Baseline assessment entry
export const saveBaselineEntry = async (uid, data) => {
  const entryId = `baseline-${Date.now()}`;
  const entryRef = doc(db, 'users', uid, 'journalEntries', entryId);
  return await setDoc(entryRef, {
    type: 'baseline',
    userId: uid,
    createdAt: Timestamp.now(),
    ...data,
  });
};

// Get baseline history: onboarding baseline + all baseline journal entries, sorted oldest first
export const getBaselineHistory = async (uid) => {
  const results = [];

  // Fetch onboarding baseline from the user doc
  const userRef = doc(db, 'users', uid);
  const userSnap = await getDoc(userRef);
  if (userSnap.exists()) {
    const userData = userSnap.data();
    if (userData?.onboarding?.baseline) {
      results.push({
        id: 'onboarding',
        type: 'baseline',
        label: 'Onboarding Baseline',
        isOnboarding: true,
        createdAt: userData.onboarding.completedAt || null,
        ...userData.onboarding.baseline,
      });
    }
  }

  // Fetch all baseline journal entries
  const entriesRef = collection(db, 'users', uid, 'journalEntries');
  const q = query(entriesRef, orderBy('createdAt', 'asc'));
  const snapshot = await getDocs(q);
  snapshot.docs.forEach(d => {
    const data = d.data();
    if (data.type === 'baseline') {
      results.push({ id: d.id, ...data });
    }
  });

  return results;
};

// ─── Per-Act Reflection Services ──────────────────────────────────────────────

// Save a per-act reflection (shown between acts in a case study)
export const saveActReflection = async (uid, moduleId, actNumber, actTitle, habitFocus, reflectionAnswers) => {
  const reflectionId = `${moduleId}-act${actNumber}`;
  const reflectionRef = doc(db, 'users', uid, 'reflections', reflectionId);
  await setDoc(reflectionRef, {
    moduleId,
    actNumber,
    actTitle,
    habitFocus,
    reflectionAnswers,
    createdAt: Timestamp.now(),
  }, { merge: true });

  // Also auto-create a journal entry
  const entryId = `cs-${moduleId}-act${actNumber}-${Date.now()}`;
  const entryRef = doc(db, 'users', uid, 'journalEntries', entryId);
  const title = `Act ${actNumber} Reflection: ${actTitle} (${habitFocus})`;
  const content = reflectionAnswers
    .filter(a => a.answer && a.answer.trim())
    .map((a, i) => `Q${i + 1}: ${a.question}\n\nA${i + 1}: ${a.answer}`)
    .join('\n\n');
  await setDoc(entryRef, {
    type: 'case-study-reflection',
    moduleId,
    actNumber,
    actTitle,
    habitFocus,
    title,
    content,
    reflectionAnswers,
    userId: uid,
    createdAt: Timestamp.now(),
  });

  return reflectionId;
};

// Get all per-act reflections for a module
export const getActReflections = async (uid, moduleId) => {
  const reflectionsRef = collection(db, 'users', uid, 'reflections');
  const q = query(reflectionsRef, where('moduleId', '==', moduleId));
  const snapshot = await getDocs(q);
  const result = {};
  snapshot.docs.forEach(d => {
    const data = d.data();
    if (data.actNumber) {
      result[data.actNumber] = { id: d.id, ...data };
    }
  });
  return result; // { 1: reflection, 2: reflection, ... }
};

// ─── Daily Practice Services ───────────────────────────────────────────────────

// Get user's current practice index (0-based)
export const getCurrentPracticeIndex = async (uid) => {
  const summaryRef = doc(db, 'users', uid, 'practiceLog', 'summary');
  const snapshot = await getDoc(summaryRef);
  if (!snapshot.exists()) return 0;
  return snapshot.data().currentPracticeIndex || 0;
};

// Mark a daily practice as complete and advance to next
export const markPracticeComplete = async (uid, practiceData, journalEntryId = null) => {
  const today = new Date().toISOString().split('T')[0];
  const logRef = doc(db, 'users', uid, 'practiceLog', today);
  await setDoc(logRef, {
    date: today,
    practiceId: practiceData.id,
    practiceIndex: practiceData._index || 0,
    habitId: practiceData.habitId,
    habitName: practiceData.habitName,
    prompt: practiceData.prompt,
    completed: true,
    completedAt: Timestamp.now(),
    journalEntryId: journalEntryId || null,
  }, { merge: true });

  // Update summary
  const summaryRef = doc(db, 'users', uid, 'practiceLog', 'summary');
  const summarySnap = await getDoc(summaryRef);
  const existing = summarySnap.exists() ? summarySnap.data() : {};
  const currentIndex = existing.currentPracticeIndex || 0;
  const totalCompleted = (existing.totalCompleted || 0) + 1;

  await setDoc(summaryRef, {
    currentPracticeIndex: currentIndex + 1,
    totalCompleted,
    lastCompletedAt: Timestamp.now(),
    lastCompletedDate: today,
  }, { merge: true });

  return today;
};

// Save a daily practice journal entry (Stop & Think type, tagged as practice)
export const saveDailyPracticeEntry = async (uid, practiceData, reflectionText) => {
  const entryId = `daily-practice-${practiceData.id}-${Date.now()}`;
  const entryRef = doc(db, 'users', uid, 'journalEntries', entryId);
  const entry = {
    type: 'daily-practice',
    practiceId: practiceData.id,
    habitId: practiceData.habitId,
    habitName: practiceData.habitName,
    title: `Daily Practice: ${practiceData.habitName}`,
    prompt: practiceData.prompt,
    content: reflectionText.trim(),
    userId: uid,
    createdAt: Timestamp.now(),
  };
  await setDoc(entryRef, entry);
  return entryId;
};

// Get daily practice log (last N days)
export const getDailyPracticeLog = async (uid, days = 30) => {
  const logRef = collection(db, 'users', uid, 'practiceLog');
  const q = query(logRef, orderBy('date', 'desc'), limit(days));
  const snapshot = await getDocs(q);
  return snapshot.docs
    .filter(d => d.id !== 'summary')
    .map(d => ({ id: d.id, ...d.data() }));
};

// Get practice summary stats
export const getPracticeSummary = async (uid) => {
  const summaryRef = doc(db, 'users', uid, 'practiceLog', 'summary');
  const snapshot = await getDoc(summaryRef);
  if (!snapshot.exists()) return { currentPracticeIndex: 0, totalCompleted: 0, lastCompletedDate: null };
  return snapshot.data();
};

// ─── Habit Insight Services ────────────────────────────────────────────────────

// Save a Habit Insight journal entry
export const saveHabitInsightEntry = async (uid, habitId, habitName, entryTitle, promptAnswers) => {
  const entryId = `habit-insight-${habitId}-${Date.now()}`;
  const entryRef = doc(db, 'users', uid, 'journalEntries', entryId);
  await setDoc(entryRef, {
    type: 'habit-insight',
    habitId,
    habitName,
    title: entryTitle,
    promptAnswers,
    userId: uid,
    createdAt: Timestamp.now(),
  });
  return entryId;
};

// Get habit insight entries (optionally filter by habit)
export const getHabitInsights = async (uid, habitId = null, limitCount = 20) => {
  const entriesRef = collection(db, 'users', uid, 'journalEntries');
  const q = query(entriesRef, orderBy('createdAt', 'desc'), limit(limitCount));
  const snapshot = await getDocs(q);
  return snapshot.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .filter(e => e.type === 'habit-insight' && (!habitId || e.habitId === habitId));
};

// ─────────────────────────────────────────────────────────────────────────────

export const calculateHabitAverages = async (uid, days = 30) => {
  const checkins = await getHabitCheckins(uid, days);
  const habitScores = {};
  
  checkins.forEach(checkin => {
    if (!habitScores[checkin.habitIndex]) {
      habitScores[checkin.habitIndex] = {
        habitName: checkin.habitName,
        scores: []
      };
    }
    habitScores[checkin.habitIndex].scores.push(checkin.score);
  });
  
  // Import habitsData to get all 16 habits
  const { habitsData } = await import('../data/habitsData.js');
  
  const averages = {};
  // Initialize all 16 habits with 0 average
  habitsData.forEach(habit => {
    averages[habit.id] = {
      habitName: habit.name,
      average: 0,
      count: 0
    };
  });
  
  // Update with actual check-in data
  Object.keys(habitScores).forEach(habitIndex => {
    const scores = habitScores[habitIndex].scores;
    const average = scores.reduce((a, b) => a + b, 0) / scores.length;
    averages[habitIndex] = {
      habitName: habitScores[habitIndex].habitName,
      average: Math.round(average * 10) / 10,
      count: scores.length
    };
  });
  
  return averages;
};

// ─── Genba Ikigai Assessment Services ────────────────────────────────────────

export const saveAssessment = async (uid, results) => {
  const assessmentId = `assessment-${Date.now()}`;
  const assessmentRef = doc(db, 'users', uid, 'assessments', assessmentId);
  return await setDoc(assessmentRef, {
    ...results,
    createdAt: Timestamp.now(),
  });
};

export const getLatestAssessment = async (uid) => {
  const ref = collection(db, 'users', uid, 'assessments');
  const q = query(ref, orderBy('createdAt', 'desc'), limit(1));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  return { id: snapshot.docs[0].id, ...snapshot.docs[0].data() };
};

export const getAssessmentHistory = async (uid) => {
  const ref = collection(db, 'users', uid, 'assessments');
  const q = query(ref, orderBy('createdAt', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
};

// ─── Leadership Challenge Services ───────────────────────────────────────────
// One doc per student per challenge: users/{uid}/leaderChallenges/{challengeId}
// (e.g. 'npi-leading-self', 'biotech-leading-self' — a student may complete
// more than one series' case for the same module). This doc is the source of
// truth for the section — it deliberately does NOT write to course/progress,
// so resets and auto-complete can't interfere.

const lcRef = (uid, challengeId) => doc(db, 'users', uid, 'leaderChallenges', challengeId);

export const getLeaderChallengeState = async (uid, challengeId) => {
  const snap = await getDoc(lcRef(uid, challengeId));
  if (snap.exists()) return snap.data();
  // Legacy fallback: originally docs were keyed by moduleId ('leading-self').
  // Migrate-on-read so existing npi progress isn't lost.
  if (challengeId === 'npi-leading-self') {
    const legacy = await getDoc(lcRef(uid, 'leading-self'));
    if (legacy.exists()) return legacy.data();
  }
  return null;
};

// patch: { roleId?, answers?: {id: text}, feedback?, lastPage?, answeredCount?, status? }
// isFirstSave: true only on the call that records the chosen role.
// Callers may include `challenge` in the patch so moduleId/seriesId get
// stamped on the doc (helps future queries); it's stripped before write.
export const saveLeaderChallengeState = async (uid, challengeId, patch, { isFirstSave = false } = {}) => {
  const { challenge, ...rest } = patch;
  await setDoc(
    lcRef(uid, challengeId),
    {
      ...rest,
      challengeId,
      ...(challenge ? { moduleId: challenge.moduleId, seriesId: challenge.seriesId || null } : {}),
      updatedAt: serverTimestamp(),
      ...(isFirstSave ? { status: 'in_progress', startedAt: serverTimestamp() } : {}),
    },
    { merge: true }
  );
};

// Writes/updates the journal entry and marks the challenge complete.
export const completeLeaderChallenge = async (uid, challengeId, { challenge, state }) => {
  const id = state.journalEntryId || `lc-${challengeId}-${Date.now()}`;
  const role = challenge.roles.find((r) => r.id === state.roleId);
  await setDoc(
    doc(db, 'users', uid, 'journalEntries', id),
    {
      type: 'leadership-challenge',
      moduleId: challenge.moduleId,
      seriesId: challenge.seriesId || null,
      challengeId: challenge.id,
      title: challenge.title,
      roleId: state.roleId,
      roleLabel: role?.label || '',
      answers: state.answers,
      feedback: state.feedback || {},
      commitments: getCommitmentSummary(challenge, state.answers),
      keyLearningPoints: challenge.keyLearningPoints.fields
        .map((f) => (state.answers[f.id] || '').trim())
        .filter(Boolean),
      userId: uid,
      ...(state.journalEntryId ? {} : { createdAt: serverTimestamp() }),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
  await setDoc(
    lcRef(uid, challengeId),
    {
      status: 'complete',
      challengeId,
      moduleId: challenge.moduleId,
      seriesId: challenge.seriesId || null,
      journalEntryId: id,
      ...(state.completedAt ? {} : { completedAt: serverTimestamp() }),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
  return id;
};

export const resetLeaderChallenge = async (uid, challengeId) => {
  await deleteDoc(lcRef(uid, challengeId)); // journal entry is kept
};

/**
 * Optional case study series choice (users/{uid}.optionalCaseStudySeries).
 * Picked on the first module where a choice exists; stays prominent on later
 * module pages. The student can switch via "set as my default".
 */
export const getCaseStudySeriesChoice = async (uid) => {
  const snap = await getDoc(doc(db, 'users', uid));
  const saved = snap.exists() ? snap.data().optionalCaseStudySeries : null;
  if (saved) return saved;
  // Fallback for accounts that started before the picker existed: infer the
  // series from any challenge state doc they already have (a legacy
  // 'leading-self' doc counts as the generic series).
  const lcs = await getDocs(collection(db, 'users', uid, 'leaderChallenges'));
  const doc0 = lcs.docs[0];
  if (!doc0) return null;
  return doc0.data().seriesId || 'generic';
};

export const saveCaseStudySeriesChoice = async (uid, seriesId) => {
  await setDoc(doc(db, 'users', uid), { optionalCaseStudySeries: seriesId }, { merge: true });
};
