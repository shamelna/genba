import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import {
  markModuleStarted,
  markSectionCompleted,
  resetAllSections,
  saveJournalEntryWithReflection,
  getCaseStudyReflection,
  getPracticeReflectionEntry,
  getLatestAssessment,
} from '../services/firestoreService';
import { MODULE_LABELS, MODULE_ORDER, caseStudies } from '../data/caseStudies';
import CaseStudyModal from '../components/CaseStudyModal';
import ModuleSummaryModal from '../components/ModuleSummaryModal';
import GIAssessment from '../components/GIAssessment';
import FinalExam from '../components/FinalExam';
import LeaderChallengeSection from '../components/LeaderChallengeSection';

// ── Section Status Badge ───────────────────────────────────────────────────
function SectionStatus({ completed, inProgress, onClick }) {
  let statusClass = 'bg-gi-slate/50 text-gi-mist';
  let statusText = '◯ Not Started';
  
  if (completed) {
    statusClass = 'bg-green-500/20 text-green-400 border border-green-500/30';
    statusText = '◆ Complete';
  } else if (inProgress) {
    statusClass = 'bg-gi-teal/20 text-gi-teal border border-gi-teal/30';
    statusText = '▶ In Progress';
  }
  
  return (
    <button 
      onClick={onClick}
      className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${statusClass}`}
    >
      {statusText}
    </button>
  );
}

const GENBA_MOMENT_PROMPTS = [
  'What were you doing?',
  'Who was involved?',
  'Why did it matter to you?',
  'What did you do that made a difference?',
  'What did you learn about yourself?',
];

// Baseline pillar sliders removed; the Introduction module uses the full GI Assessment instead.

// ── Leading Self habit data ──────────────────────────────────────────────────
const LEADING_SELF_HABITS = [
  {
    id: 'hansei',
    label: 'Habit 1: Hansei — Self-Reflection',
    essence: 'Daily honest self-examination. Not self-criticism — self-awareness with direction.',
    reflection: [
      'When you think about today, what is one thing you would do differently if you had the chance?',
      'Who did you interact with today where you reacted defensively instead of asking a genuine question?',
    ],
    practice: [
      'Pick one decision you made this week. What did you notice about how you made it? What assumptions did you make without checking first?',
      'Write down one pattern you have noticed in yourself over the last month. What triggered it? What did you do? What would you do differently now?',
    ],
  },
  {
    id: 'humility',
    label: 'Habit 2: Humility — Inverted Pyramid',
    essence: 'The higher you rise, the more you serve.',
    reflection: [
      'Where on your team do you still solve problems they could solve themselves?',
      'When was the last time you asked a question instead of providing an answer? What happened?',
    ],
    practice: [
      'Choose one decision coming up this week where you normally solve it. Plan one question you could ask instead. Write down what you expect to learn from their answer.',
      'Identify one person on your team you have been managing rather than developing. What one stretch would develop them? What support do they need from you?',
    ],
  },
  {
    id: 'integrity',
    label: 'Habit 3: Integrity — Building Your Word',
    essence: 'Alignment between values and actions. Built slowly. Lost quickly.',
    reflection: [
      'What is one commitment you have made to your team that your actions contradict?',
      'Think of a recent time you missed a commitment. Did you acknowledge it, or did you let it pass?',
    ],
    practice: [
      'Write down three explicit commitments you have made to your team: what you will do, when, and how. Now check: are your daily actions aligned with each one?',
      'Pick one commitment you have missed. Write down what you will say to your team about it, and what you will do differently.',
    ],
  },
  {
    id: 'respect',
    label: 'Habit 4: Respect — Mutual Trust',
    essence: 'Valuing people\'s time, ideas, and contributions. Without trust, only compliance.',
    reflection: [
      'Who on your team would speak up if something went wrong? Who would stay silent? What does that tell you?',
      'When did you last go to the Genba to understand — not to watch or check. What did you learn by being present?',
    ],
    practice: [
      'Plan one Genba walk this week. Before you go, write down what you want to understand. During the walk, ask three genuine questions. After, write what you learned that you would not have known from a report.',
      'Identify one person on your team whose perspective you have not asked for recently. Write down one question that shows you respect their thinking. Ask them this week.',
    ],
  },
];

// ── Leading the Tribe habit data ─────────────────────────────────────────────
const LEADING_TRIBE_HABITS = [
  {
    id: 'visual-management',
    label: 'Habit 5 — Visual Management',
    essence: 'If the board cannot tell the story without you, it is decoration.',
    reflection: [
      'Stand in front of your visual board for three minutes. Imagine someone who has never been on your floor walks in and looks at it. In 180 seconds, can they tell you: what happened here today, what goal the team is working toward, what the trend has been over the past two weeks, and what problem is currently being addressed? Answer honestly — not what the board is supposed to show, but what it actually shows right now.',
    ],
    practice: [
      'Who owns each column of your board — by name? Write each column and the person responsible for updating it. If any column does not have a clear owner, write that down too. That column belongs to nobody.',
      'At your last three daily huddles, was a problem raised at each one? Not a topic discussed — a specific problem named, with an owner and a date attached. If not, what do you think is stopping your team from surfacing problems publicly?',
      'This week, walk the floor for five minutes before the huddle — every day. Do not look at your phone. Look at the actual state of the work. After three days, write: what did you see on the floor that the board did not tell you?',
    ],
  },
  {
    id: 'building-tribe',
    label: 'Habit 6 — Building and Leading the Tribe',
    essence: 'A team is not a group of people who work together. It is a group of people who trust each other.',
    reflection: [
      'If you were not on the floor next week, and someone asked each of your team leaders individually: "Why does what you do here matter?" — what would each of them say? Write your honest prediction for each person. Not the answer you would give. What you think they would actually say. What does the range of those answers tell you about the shared purpose in your team?',
    ],
    practice: [
      'Name two people on your team who have worked in close proximity for more than a year but rarely collaborate. This week, create one moment — however small — where they work through something together. Write what happened.',
      'Ask three people on your team, individually and informally, one question this week: "What is the hardest part of your role right now?" Do not ask it in a meeting. Write down their actual words — not your interpretation.',
      'Identify one person who is capable of more than their current role asks of them. This week, give them one new challenge at the Genba — and tell them why you chose them. Write what you gave them, what you said, and what happened.',
    ],
  },
  {
    id: 'mendoumi',
    label: 'Habit 7 — Mendoumi',
    essence: 'Care is not soft. It is the hardest and most disciplined leadership skill there is.',
    reflection: [
      'Write down the names of each of your direct reports. Next to each name, write one specific non-operational thing you know about their current situation — not their performance, their situation. What they are carrying right now. If you cannot write something for any of them, that is your starting point.',
    ],
    practice: [
      'Choose one person whose energy or engagement has shifted recently. Find them on the floor, away from the group. Ask: "How are you finding things at the moment?" Then stop. Wait. Do not fill the silence. Write what happened.',
      'Think of feedback you have been withholding from someone — something honest and developmental you have been avoiding. This week, give it. Not in a formal meeting. At the right moment, directly, with care. Write what you said and what happened.',
      'This week, spend five minutes each day on the floor with no agenda — no clipboard, no phone, no task. Just be present and available. At the end of the week, write: what did you notice that you would not have noticed otherwise?',
    ],
  },
  {
    id: 'celebrating',
    label: 'Habit 8 — Celebrating',
    essence: 'What you name, you reinforce. What you ignore, you slowly eliminate.',
    reflection: [
      'Think back over the past two weeks. Write down three things that happened that genuinely deserved to be acknowledged. Did you name any of them publicly and specifically at the time? If not, write honestly: what stopped you?',
    ],
    practice: [
      'At your next daily huddle, name one person for one specific thing they did — using the formula: what they did, why it mattered, said in front of the team. Not "great work" — something specific enough that the person knows exactly what you saw. Write what you said and how the room responded.',
      'Run a small wins audit each evening this week. Ask yourself: what happened today that was genuinely good — that I did not name? Write it down each day. By the end of the week you will have a list showing exactly where your acknowledgment practice has gaps.',
      'Ask one trusted person on your team: "When do you feel most valued by my leadership?" Listen without justifying. Write their answer exactly as they gave it — then write what it tells you about what you are actually doing, versus what you intend.',
    ],
  },
];

// ── Problem Solving habit data ────────────────────────────────────────────────
const PROBLEM_SOLVING_HABITS = [
  {
    id: 'improving-flow',
    label: 'Habit 9 — Improving Flow',
    essence: 'Flow is not a factory concept. It is a leadership discipline.',
    reflection: [
      'Who on your team was waiting for you this week? What would have needed to be in place for them to act without you?',
      'Apply TIMWOOD to your own leadership behaviour. Which of the seven wastes did you personally create most — and what caused it?',
    ],
    practice: [
      'Walk the floor before your inbox one morning. Find one flow signal. Write what it tells you.',
      'Identify one decision that flows through you unnecessarily. Write what it would take to push it to the lowest capable level — then decide if you\'ll do it.',
    ],
  },
  {
    id: 'problem-solving-coach',
    label: 'Habit 10 — Being a Problem-Solving Coach',
    essence: 'Every problem you solve yourself is a development opportunity you just cancelled.',
    reflection: [
      'Name the last problem you solved yourself. What did the person watching learn? Who will they go to next time?',
      'Last five problems this week — which wheel did you turn? Results only, or both?',
    ],
    practice: [
      'Coach one problem this week using all four questions. Write exactly what the person said at each stage.',
      'Ask "What did you learn?" at the end of your next coaching conversation. Write the answer. If they can\'t articulate it — what would you ask differently next time?',
    ],
  },
  {
    id: 'knowing-numbers',
    label: 'Habit 11 — Knowing the Numbers',
    essence: 'Data without ownership is wallpaper. Data with ownership is direction.',
    reflection: [
      'For each number your team tracks: who created it, and who is it written for? How many genuinely belong to the team?',
      'Last time a bad number appeared — did your response invite honesty or discourage it?',
    ],
    practice: [
      'Five mornings: walk the board before the inbox. Ask one person each day: "Does this number reflect what actually happened?"',
      'Identify one metric that should move from a report to a team-owned board. Write down what\'s stopping it — and decide if you\'ll change it.',
    ],
  },
  {
    id: 'facts-and-foxes',
    label: 'Habit 12 — Focusing on Facts and Foxes',
    essence: 'The symptom is not the problem. The Fox is.',
    reflection: [
      'Last three recurring fixes — have any returned? Name one. What is the symptom you keep fixing, and what is the Fox underneath it?',
      'A recent decision made from description, not observation. Would you have decided the same thing had you gone to the floor first?',
    ],
    practice: [
      'Run a Five Whys on one recurring problem with the closest team member. Write the full chain. Stop only at the Fox.',
      'Next reported problem this week: go to the Genba before forming an opinion. Compare what you find to what you would have assumed.',
    ],
  },
];

// ── Culture Change habit data ───────────────────────────────────────────────────
const CULTURE_CHANGE_HABITS = [
  {
    id: 'pdca',
    label: 'Habit 13 — Climbing the Mountain (PDCA)',
    essence: 'PDCA is not a project with an end date. It is the rhythm a leader returns to, cycle after cycle, for as long as they lead.',
    reflection: [
      'Think about the last improvement effort you led. Did it have a Plan, a Do, a Check, and an Act? Which stage was skipped or rushed?',
      'Most leaders run Plan and Do well. Few run Check honestly. Fewer still complete the Act. Where does your pattern break down?',
    ],
    practice: [
      'Name your current cycle — Pick one improvement effort running right now. Write down, in one line each, its Plan, its Do, and what "Check" should look like.',
      'Run the honest Check — Compare the actual result against the original Plan, not against "did it get better." Write down the gap, even if it\'s uncomfortable.',
      'Write the new standard — Before starting anything new, document what worked well enough to keep. This is the Act. If nothing is written down, nothing has changed.',
      'Locate your stage — Reactive, Aware, Progressive, or Excellence: which describes your area today? Write one sentence on what moving to the next stage would look like.',
    ],
  },
  {
    id: 'engaging-others',
    label: 'Habit 14 — Engaging Others',
    essence: 'Engagement is not a survey score or a pizza lunch. It is the daily experience of being given real responsibility, genuine development, and consistent care.',
    reflection: [
      'Think about the last time you gave someone a new responsibility. Did you assign it or agree it? What was the difference in how they responded?',
      '"Agree" is collaborative — it accounts for someone\'s current readiness and what support they will need. "Assign" is one-directional.',
    ],
    practice: [
      'Map current responsibilities — For each team member, write down what they are responsible for, and whether they agreed to it or simply received it.',
      'Agree one new responsibility — This week, sit down with one person who is ready for a stretch. Agree — don\'t assign — one new piece of ownership.',
      'Identify a real Kaizen project — Find one small, genuine improvement a team member could own from start to finish, with your support.',
      'Choose your Mendoumi action — Pick one specific, practical act of care. Do it the same way, every day, for five working days.',
    ],
  },
  {
    id: 'andon',
    label: 'Habit 15 — Andon (Supporting Others)',
    essence: 'Andon is not a cord, a button, or a flashing light. It is a culture decision, made the moment someone raises their hand and you choose how to respond.',
    reflection: [
      'Think about the last time someone on your team raised a problem. How did you respond? What did that response teach the team about whether to raise the next one?',
      'The first response sets the culture for every response after it. How you react determines whether there is ever a second call.',
    ],
    practice: [
      'Audit your signal — How does your team currently raise a problem? Is it visible? Is it ever actually used?',
      'Learn the response script — "Thank you for raising this. Show me. What do you think we should do? Let\'s work on it together. What did we learn?" Practise it until it\'s automatic.',
      'Run the psychological safety test — Ask your team directly: "Do you feel safe stopping work if you see a problem? What stops you?" Write down what they say.',
      'Celebrate the next call — The next time someone raises a problem, any size, thank them specifically, in front of others.',
    ],
  },
  {
    id: 'yokoten',
    label: 'Habit 16 — Yokoten (Sharing Best Practice)',
    essence: 'Go. See. Understand. Ask why. Learn. Share. Yokoten is peer-to-peer — one team walking over to see what another team did, then adapting it to their own problem.',
    reflection: [
      'Think about a good improvement your team made recently. Did you share it with other teams? If not, what stopped you?',
      'Hoarded knowledge is a culture signal. When people keep what they\'ve learned to themselves, it tells you something about the culture.',
    ],
    practice: [
      'Find your hidden win — Identify one good thing your team does — a fix, a routine, a tool — that other teams probably don\'t know about.',
      'Find who else has the problem — Identify one other team, shift, or area facing the same or a similar issue.',
      'Go and show — don\'t send — Take it to them in person. Walk them through it. Let them ask questions and adapt it.',
      'Mark the moment — However small — a coffee, five minutes, a public acknowledgment — mark that the share happened. That is what makes it a habit, not an accident.',
    ],
  },
];

const MODULE_HABITS = {
  'leading-self': LEADING_SELF_HABITS,
  'leading-tribe': LEADING_TRIBE_HABITS,
  'problem-solving': PROBLEM_SOLVING_HABITS,
  'culture-change': CULTURE_CHANGE_HABITS,
};

// ── Single habit subsection ───────────────────────────────────────────────────
function HabitSubsection({ habit, moduleId, savedAnswers, onSave, isSaved, saving }) {
  const { currentUser } = useAuth();
  const [open, setOpen] = useState(false);
  // Prefer any unsaved localStorage draft over the Firestore copy.
  const [answers, setAnswers] = useState(() => {
    try {
      if (currentUser?.uid && moduleId) {
        const draft = localStorage.getItem(`gi-draft-habit-${currentUser.uid}-${moduleId}-${habit.id}`);
        if (draft) {
          const parsed = JSON.parse(draft);
          if (Object.values(parsed).some(v => v?.trim())) {
            return parsed;
          }
        }
      }
    } catch (e) {
      console.error('Error loading habit draft:', e);
    }
    return savedAnswers || {};
  });
  const [justSaved, setJustSaved] = useState(false);
  const firstSave = useRef(true);

  // Populate from Firestore once async load completes.
  // Only overwrite if the user hasn't typed anything locally yet.
  const [prevSavedAnswers, setPrevSavedAnswers] = useState(savedAnswers);
  if (savedAnswers !== prevSavedAnswers) {
    setPrevSavedAnswers(savedAnswers);
    if (savedAnswers && Object.keys(savedAnswers).length > 0) {
      setAnswers(prev => {
        const hasLocalContent = Object.values(prev).some(v => v?.trim());
        return hasLocalContent ? prev : savedAnswers;
      });
    }
  }

  // Auto-save answers to localStorage with a debounce
  useEffect(() => {
    if (!currentUser?.uid || !moduleId) return;
    if (firstSave.current) {
      firstSave.current = false;
      return;
    }
    const timer = setTimeout(() => {
      localStorage.setItem(`gi-draft-habit-${currentUser.uid}-${moduleId}-${habit.id}`, JSON.stringify(answers));
    }, 1500);
    return () => clearTimeout(timer);
  }, [currentUser, moduleId, habit.id, answers]);

  const hasContent = Object.values(answers).some(v => v?.trim());

  const handleSave = async () => {
    await onSave(habit.id, answers);
    localStorage.removeItem(`gi-draft-habit-${currentUser.uid}-${moduleId}-${habit.id}`);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  };

  const buttonLabel = () => {
    if (saving) return 'Saving…';
    if (justSaved) return '✓ Saved';
    return isSaved ? 'Update Entry' : 'Save This Habit';
  };

  return (
    <div className="border border-gi-slate rounded-lg overflow-hidden mb-3">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 bg-gi-deep/40 hover:bg-gi-slate/30 transition-all text-left"
      >
        <div className="flex items-center gap-3">
          {isSaved
            ? <span className="text-green-400 text-xs">◆</span>
            : <span className="text-gi-slate text-xs">◯</span>
          }
          <span className="text-gi-white text-sm font-medium">{habit.label}</span>
        </div>
        <span className="text-gi-gold text-xs">{open ? '▲' : '▼'}</span>
      </button>

      {/* Use CSS visibility so local state is preserved when collapsed */}
      <div className={open ? 'px-4 pb-4 pt-3 space-y-4 bg-gi-deep/20' : 'hidden'}>
        <p className="text-gi-gold text-xs italic border-l-2 border-gi-gold pl-3">{habit.essence}</p>

        <p className="text-gi-mist text-xs uppercase tracking-widest">Reflection</p>
        {habit.reflection.map((q, i) => (
          <div key={`r${i}`}>
            <p className="text-gi-white text-sm mb-1">{q}</p>
            <textarea
              value={answers[`r${i}`] || ''}
              onChange={e => setAnswers(prev => ({ ...prev, [`r${i}`]: e.target.value }))}
              placeholder="Write your reflection here..."
              rows={2}
              className="w-full bg-gi-deep/50 border border-gi-slate rounded-lg p-3 text-gi-white text-sm focus:border-gi-gold outline-none resize-none"
            />
          </div>
        ))}

        <p className="text-gi-mist text-xs uppercase tracking-widest">Practice</p>
        {habit.practice.map((q, i) => (
          <div key={`p${i}`}>
            <p className="text-gi-white text-sm mb-1">{q}</p>
            <textarea
              value={answers[`p${i}`] || ''}
              onChange={e => setAnswers(prev => ({ ...prev, [`p${i}`]: e.target.value }))}
              placeholder="Write your response here..."
              rows={2}
              className="w-full bg-gi-deep/50 border border-gi-slate rounded-lg p-3 text-gi-white text-sm focus:border-gi-gold outline-none resize-none"
            />
          </div>
        ))}

        <button
          onClick={handleSave}
          disabled={saving || !hasContent}
          className={`w-full py-2 rounded-lg font-medium text-sm mt-2 transition-colors ${
            justSaved
              ? 'bg-green-500 text-white'
              : 'bg-gi-gold text-gi-deep disabled:opacity-40'
          }`}
        >
          {buttonLabel()}
        </button>
      </div>
    </div>
  );
}

// ── Practice Section ──────────────────────────────────────────────────────────
function PracticeSection({ moduleId, moduleLabel, progress, onComplete }) {
  const { currentUser } = useAuth();
  const [expanded, setExpanded] = useState(false);
  const [loading, setLoading] = useState(false);

  const isCompleted = progress?.practiceCompleted;

  // ── Assessment gate ───────────────────────────────────────────────────────
  // The section cannot be marked complete until the student has taken (or
  // retaken) the Genba Ikigai Assessment during THIS module visit.
  // Intentionally NOT pre-loaded from Firestore — a prior assessment from a
  // previous module does not count. They must submit the assessment again.
  const [assessmentCompleted, setAssessmentCompleted] = useState(false);

  // ── Introduction module state ─────────────────────────────────────────────
  const [momentAnswers, setMomentAnswers] = useState({});
  const [loadingAnswers, setLoadingAnswers] = useState(false);
  const introFirstSave = useRef(true);

  // If the student already completed the full GI Assessment during onboarding,
  // the Introduction module can mark the assessment gate as satisfied.
  useEffect(() => {
    if (moduleId !== 'introduction' || !currentUser) return;
    getLatestAssessment(currentUser.uid)
      .then(assessment => {
        if (assessment) setAssessmentCompleted(true);
      });
  }, [currentUser, moduleId]);

  useEffect(() => {
    if (moduleId !== 'introduction' || !currentUser) return;
    setLoadingAnswers(true);
    getPracticeReflectionEntry(currentUser.uid, moduleId)
      .then(entry => {
        if (entry?.genbaMoment) setMomentAnswers(entry.genbaMoment);
      })
      .finally(() => setLoadingAnswers(false));
  }, [currentUser, moduleId]);

  // Load any unsaved local draft for the introduction
  useEffect(() => {
    if (moduleId !== 'introduction' || !currentUser) return;
    try {
      const draft = localStorage.getItem(`gi-draft-intro-${currentUser.uid}-${moduleId}`);
      if (draft) {
        const parsed = JSON.parse(draft);
        if (parsed.momentAnswers) setMomentAnswers(parsed.momentAnswers);
      }
    } catch (e) {
      console.error('Error loading intro draft:', e);
    }
  }, [currentUser, moduleId]);

  // Auto-save introduction answers to localStorage with a debounce
  useEffect(() => {
    if (moduleId !== 'introduction' || !currentUser) return;
    if (introFirstSave.current) {
      introFirstSave.current = false;
      return;
    }
    const timer = setTimeout(() => {
      localStorage.setItem(`gi-draft-intro-${currentUser.uid}-${moduleId}`, JSON.stringify({ momentAnswers }));
    }, 1500);
    return () => clearTimeout(timer);
  }, [currentUser, moduleId, momentAnswers]);

  // ── Habit-based modules state ─────────────────────────────────────────────
  const moduleHabits = MODULE_HABITS[moduleId] || null;
  const [habitAnswers, setHabitAnswers] = useState({});
  const [habitSaving, setHabitSaving] = useState(null);
  const [savedHabits, setSavedHabits] = useState({});

  useEffect(() => {
    if (!moduleHabits || !currentUser) return;
    moduleHabits.forEach(habit => {
      getPracticeReflectionEntry(currentUser.uid, `${moduleId}-${habit.id}`)
        .then(entry => {
          if (entry?.habitAnswers) {
            setSavedHabits(prev => ({ ...prev, [habit.id]: true }));
            setHabitAnswers(prev => ({ ...prev, [habit.id]: entry.habitAnswers }));
          }
        });
    });
  }, [currentUser, moduleId]);

  // Called when GIAssessment is submitted or an existing one is confirmed.
  // If the student has already saved habit content / intro content, completing
  // the assessment is the final step that marks the section done.
  const handleAssessmentComplete = async () => {
    setAssessmentCompleted(true);
    if (isCompleted) return;
    if (moduleHabits) {
      const hasSaved = Object.values(savedHabits).some(Boolean);
      if (hasSaved) await onComplete();
    } else {
      const hasContent = Object.values(momentAnswers).some(v => v?.trim());
      if (hasContent) await onComplete();
    }
  };

  const handleHabitSave = async (habitId, answers) => {
    setHabitSaving(habitId);
    try {
      const habit = moduleHabits.find(h => h.id === habitId);
      await saveJournalEntryWithReflection(currentUser.uid, `${moduleId}-${habitId}`, {
        title: `${moduleLabel} — ${habit.label}`,
        type: 'daily-practice',
        moduleId,
        moduleLabel,
        habitId,
        habitAnswers: answers,
      });
      setSavedHabits(prev => ({ ...prev, [habitId]: true }));
      setHabitAnswers(prev => ({ ...prev, [habitId]: answers }));
      // Only mark the section complete if the assessment has also been done
      if (!isCompleted && assessmentCompleted) await onComplete();
    } catch (err) {
      console.error('Error saving habit entry:', err);
    } finally {
      setHabitSaving(null);
    }
  };

  // ── Introduction save ─────────────────────────────────────────────────────
  const hasIntroContent = Object.values(momentAnswers).some(v => v?.trim());

  const handleIntroSave = async () => {
    if (!hasIntroContent) return;
    setLoading(true);
    try {
      await saveJournalEntryWithReflection(currentUser.uid, moduleId, {
        title: `${moduleLabel} — Practice & Reflection`,
        type: 'daily-practice',
        moduleId,
        moduleLabel,
        genbaMoment: momentAnswers,
      });
      localStorage.removeItem(`gi-draft-intro-${currentUser.uid}-${moduleId}`);
      // Only mark complete if the assessment has also been done
      if (!isCompleted && assessmentCompleted) await onComplete();
      setExpanded(false);
    } catch (err) {
      console.error('Error saving entry:', err);
    } finally {
      setLoading(false);
    }
  };

  const savedCount = Object.values(savedHabits).filter(Boolean).length;
  const totalHabits = moduleHabits?.length || 0;
  // Section is "in progress" if there's content saved but it's not yet complete
  const inProgress = moduleHabits
    ? savedCount > 0 && !isCompleted
    : hasIntroContent && !isCompleted;

  // Hint shown when content is saved but assessment is still blocking completion
  const showAssessmentNudge = !isCompleted && !assessmentCompleted && inProgress;

  return (
    <div className="gi-card p-6 mb-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-light text-gi-white">1. Practice & Reflection</h3>
          <p className="text-gi-horizon text-sm mt-1">
            {moduleHabits
              ? `${totalHabits} habits · ${savedCount}/${totalHabits} saved`
              : 'Your Genba Ikigai Moment'
            }
          </p>
        </div>
        <SectionStatus completed={isCompleted} inProgress={inProgress} label="Practice" />
      </div>

      {/* ── Habit-based modules ── */}
      {moduleHabits ? (
        <div className="space-y-1">
          {moduleHabits.map(habit => (
            <HabitSubsection
              key={habit.id}
              habit={habit}
              moduleId={moduleId}
              savedAnswers={habitAnswers[habit.id]}
              onSave={handleHabitSave}
              isSaved={!!savedHabits[habit.id]}
              saving={habitSaving === habit.id}
            />
          ))}
          <div className="mt-4 pt-4 border-t border-gi-slate">
            <p className="text-gi-gold text-xs uppercase tracking-widest mb-1">Genba Ikigai Assessment</p>
            <p className="text-gi-horizon text-xs mb-4 leading-relaxed">
              Rate yourself honestly across the 16 leadership habits. This assessment feeds your dashboard spider diagram and tracks your growth over the course.
            </p>
            {showAssessmentNudge && (
              <div className="mb-4 px-4 py-3 rounded-lg border border-gi-gold/30 bg-gi-gold/10 text-gi-gold text-xs">
                ◆ Complete the assessment below to finish this section.
              </div>
            )}
            <GIAssessment onComplete={handleAssessmentComplete} forceForm />
          </div>
        </div>
      ) : (
        /* ── Introduction (and other modules without habits): Genba Moment ── */
        !expanded ? (
          <button
            onClick={() => setExpanded(true)}
            disabled={loadingAnswers}
            className="w-full py-3 bg-gi-slate hover:bg-gi-slate/80 text-gi-white rounded-lg transition-all text-sm disabled:opacity-50"
          >
            {loadingAnswers ? 'Loading…' : isCompleted ? 'Review Your Reflections' : 'Start Practice & Reflection'}
          </button>
        ) : (
          <div className="space-y-6 mt-2">
            <div>
              <p className="text-gi-gold text-xs uppercase tracking-widest mb-1">Your Genba Ikigai Moment</p>
              <p className="text-gi-horizon text-xs mb-4 leading-relaxed">
                Think of a specific moment in the last month at work when you felt fully alive and engaged. Time flew. It felt right. It mattered.
              </p>
              <div className="space-y-4">
                {GENBA_MOMENT_PROMPTS.map((q, i) => (
                  <div key={i}>
                    <p className="text-gi-white text-sm mb-1">{q}</p>
                    <textarea
                      value={momentAnswers[i] || ''}
                      onChange={e => setMomentAnswers(prev => ({ ...prev, [i]: e.target.value }))}
                      placeholder="Write your response here..."
                      rows={2}
                      className="w-full bg-gi-deep/50 border border-gi-slate rounded-lg p-3 text-gi-white text-sm focus:border-gi-gold outline-none resize-none"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-gi-gold text-xs uppercase tracking-widest mb-1">Genba Ikigai Assessment</p>
              <p className="text-gi-horizon text-xs mb-4 leading-relaxed">
                Rate yourself honestly across the 16 leadership habits. This assessment feeds your dashboard spider diagram and tracks your growth over the course.
              </p>
              {showAssessmentNudge && (
                <div className="mb-4 px-4 py-3 rounded-lg border border-gi-gold/30 bg-gi-gold/10 text-gi-gold text-xs">
                  ◆ Complete the assessment below to finish this section.
                </div>
              )}
              <GIAssessment onComplete={handleAssessmentComplete} />
            </div>

            <div className="flex gap-2 pt-2">
              <button onClick={() => setExpanded(false)} className="flex-1 py-2 text-gi-horizon text-sm">Close</button>
              <button
                onClick={handleIntroSave}
                disabled={loading || !hasIntroContent || (!isCompleted && !assessmentCompleted)}
                className="flex-1 bg-gi-gold text-gi-deep py-2 rounded-lg font-medium text-sm disabled:opacity-40"
                title={!assessmentCompleted ? 'Complete the Genba Ikigai Assessment first' : ''}
              >
                {loading ? 'Saving...' : isCompleted ? 'Save Changes' : 'Save & Complete'}
              </button>
            </div>
            {!isCompleted && !assessmentCompleted && hasIntroContent && (
              <p className="text-gi-gold text-xs text-center -mt-2">
                Complete the assessment above to enable saving.
              </p>
            )}
          </div>
        )
      )}
    </div>
  );
}

// ── Case Study Section ─────────────────────────────────────────────────────
function CaseStudySection({ study, moduleId, progress, onComplete, showModal, onOpen, onClose }) {
  const { currentUser } = useAuth();
  const [savedReflection, setSavedReflection] = useState(null);
  const isCompleted = progress?.caseStudyCompleted;

  useEffect(() => {
    if (currentUser) {
      getCaseStudyReflection(currentUser.uid, moduleId).then(setSavedReflection);
    }
  }, [currentUser, moduleId]);

  if (!study) return null;

  const answers = savedReflection?.reflectionAnswers || {};
  const hasAnswers = Object.keys(answers).length > 0;
  const inProgress = !isCompleted && hasAnswers;

  return (
    <div className="gi-card p-6 mb-4">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-light text-gi-white">2. Case Study</h3>
          <p className="text-gi-horizon text-sm mt-1">{study.title}</p>
        </div>
        <SectionStatus completed={isCompleted} inProgress={inProgress} label="Case Study" />
      </div>
      <button 
        onClick={onOpen}
        className="w-full py-3 bg-gi-slate hover:bg-gi-slate/80 text-gi-white rounded-lg transition-all"
      >
        {isCompleted ? 'Review Case Study' : inProgress ? 'Continue Case Study' : 'Start Case Study'}
      </button>

      {/* Previous reflection answers summary */}
      {isCompleted && hasAnswers && (
        <div className="mt-4 space-y-3 border-t border-gi-slate pt-4">
          <p className="text-gi-horizon text-xs uppercase tracking-widest">Your Reflection</p>
          {study.reflectionQuestions?.map((q, idx) => (
            answers[idx] ? (
              <div key={idx}>
                <p className="text-gi-mist text-xs mb-1">{q}</p>
                <p className="text-gi-white text-sm leading-relaxed">{answers[idx]}</p>
              </div>
            ) : null
          ))}
        </div>
      )}

      {showModal && (
        <CaseStudyModal 
          study={study}
          moduleId={moduleId}
          onClose={onClose}
          onComplete={onComplete}
          savedAnswers={answers}
        />
      )}
    </div>
  );
}

// ── Summary Section ────────────────────────────────────────
function SummarySection({ moduleId, moduleLabel, progress, onComplete }) {
  const isCompleted = progress?.summaryCompleted;
  const [showModal, setShowModal] = useState(false);

  const handleComplete = () => {
    onComplete();
    setShowModal(false);
  };

  return (
    <div className="gi-card p-6 mb-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-light text-gi-white">3. Module Summary</h3>
          <p className="text-gi-horizon text-sm mt-1">Review key takeaways</p>
        </div>
        <SectionStatus completed={isCompleted} label="Summary" />
      </div>
      <button
        onClick={() => setShowModal(true)}
        className="w-full bg-gi-gold text-gi-deep py-3 rounded-lg font-medium hover:bg-gi-gold/80 transition-colors"
      >
        {isCompleted ? 'Review Summary' : 'Read Summary & Complete'}
      </button>

      {showModal && (
        <ModuleSummaryModal
          moduleLabel={moduleLabel}
          onClose={() => setShowModal(false)}
          onComplete={handleComplete}
          isCompleted={isCompleted}
          moduleId={moduleId}
        />
      )}
    </div>
  );
}

// ── Main ModulePage ─────────────────────────────────────────────────────────
export default function ModulePage() {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();
  const { progress, refreshProgress } = useProgress();
  
  const [loading, setLoading] = useState(true);
  const [study, setStudy] = useState(null);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showCaseStudyModal, setShowCaseStudyModal] = useState(false);

  useEffect(() => {
    if (location.state?.closeCaseStudyModal) {
      setShowCaseStudyModal(false);
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location, navigate]);
  
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        setStudy(caseStudies[moduleId]);
        if (currentUser) {
          await markModuleStarted(currentUser.uid, moduleId);
        }
      } catch (err) {
        console.error('Error loading module:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [currentUser, moduleId]);
  
  const handleSectionComplete = async (section) => {
    await markSectionCompleted(currentUser.uid, moduleId, section);
    await refreshProgress(); // Re-fetch so the UI reflects the completion immediately
  };

  const confirmResetAll = async () => {
    await resetAllSections(currentUser.uid, moduleId);
    await refreshProgress(); // Re-fetch so reset is reflected immediately
    setShowResetModal(false);
  };

  const moduleLabel = MODULE_LABELS[moduleId] || moduleId;

  // Check if all sections are completed
  const moduleProgress = progress[moduleId] || {};
  const allSectionsComplete = moduleProgress.practiceCompleted && 
                                moduleProgress.caseStudyCompleted && 
                                moduleProgress.summaryCompleted;

  // Find next module in sequence
  const currentModuleIndex = MODULE_ORDER.indexOf(moduleId);
  const nextModuleId = currentModuleIndex !== -1 && currentModuleIndex < MODULE_ORDER.length - 1 
    ? MODULE_ORDER[currentModuleIndex + 1] 
    : null;
  
  // Special case: final-exam requires culture-change to be completed
  const canAccessNextModule = nextModuleId === 'final-exam' 
    ? (progress['culture-change']?.summaryCompleted || false)
    : true;

  if (loading) return <div className="p-20 text-center text-gi-mist">Loading...</div>;

  // Special handling for final-exam module - show FinalExam component instead of standard sections
  if (moduleId === 'final-exam') {
    return (
      <div className="min-h-screen bg-transparent max-w-3xl mx-auto px-4 py-6">
        <button onClick={() => navigate('/home')} className="text-gi-horizon mb-6 flex items-center gap-2">
          <span>← Back to Home</span>
        </button>
        <FinalExam currentUser={currentUser} progress={progress} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-transparent max-w-3xl mx-auto px-4 py-6">
      <button onClick={() => navigate('/home')} className="text-gi-horizon mb-6 flex items-center gap-2">
        <span>← Back to Home</span>
      </button>

      <h1 className="text-3xl font-light text-gi-white mb-8">{moduleLabel}</h1>

      <PracticeSection 
        moduleId={moduleId} 
        moduleLabel={moduleLabel}
        progress={progress[moduleId]} 
        onComplete={() => handleSectionComplete('practice')}
      />

      <CaseStudySection 
        study={study} 
        moduleId={moduleId} 
        progress={progress[moduleId]} 
        onComplete={() => handleSectionComplete('caseStudy')}
        showModal={showCaseStudyModal}
        onOpen={() => setShowCaseStudyModal(true)}
        onClose={() => setShowCaseStudyModal(false)}
      />

      <SummarySection 
        moduleId={moduleId} 
        moduleLabel={moduleLabel} 
        progress={progress[moduleId]} 
        onComplete={() => handleSectionComplete('summary')}
      />

      {/* Optional 4th section — renders only for modules with a challenge entry.
          Deliberately outside the module-complete check and Reset. */}
      <LeaderChallengeSection
        moduleId={moduleId}
        caseStudyCompleted={!!moduleProgress.caseStudyCompleted}
      />

      <div className="mt-12 text-center">
        <button onClick={() => setShowResetModal(true)} className="text-xs text-gi-horizon border border-gi-slate px-4 py-2 rounded-lg">
          Reset Module Progress
        </button>
      </div>

      {/* Navigation buttons when all sections are complete */}
      {allSectionsComplete && (
        <div className="mt-8 p-6 gi-card">
          <h3 className="text-xl font-light text-gi-white mb-2">Module Complete!</h3>
          <p className="text-gi-horizon text-sm mb-6">You've completed all sections of this module.</p>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/home')}
              className="flex-1 py-3 bg-gi-slate hover:bg-gi-slate/80 text-gi-white rounded-lg transition-all"
            >
              Return to Home
            </button>
            {nextModuleId && canAccessNextModule && (
              <button
                onClick={() => navigate(`/module/${nextModuleId}`)}
                className="flex-1 py-3 bg-gi-gold text-gi-deep rounded-lg font-medium hover:bg-gi-gold/80 transition-all"
              >
                Next Module: {MODULE_LABELS[nextModuleId]}
              </button>
            )}
            {nextModuleId === 'final-exam' && !canAccessNextModule && (
              <div className="flex-1 py-3 bg-gi-slate/50 text-gi-mist rounded-lg text-sm flex items-center justify-center">
                Complete Culture Change to unlock Final Exam
              </div>
            )}
          </div>
        </div>
      )}

      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="gi-card p-6 max-w-sm w-full">
            <h3 className="text-gi-white mb-2">Reset Progress?</h3>
            <p className="text-gi-horizon text-sm mb-6">This will clear all records for this module.</p>
            <div className="flex gap-3">
              <button onClick={() => setShowResetModal(false)} className="flex-1 py-2 text-gi-mist">Cancel</button>
              <button onClick={confirmResetAll} className="flex-1 py-2 bg-red-500 text-white rounded-lg">Reset</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}