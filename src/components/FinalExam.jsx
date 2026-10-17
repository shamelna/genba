import React, { useState, useEffect, useRef } from 'react';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { useOptionalProgress } from '../contexts/ProgressContext';
import { markModuleCompleted } from '../services/firestoreService';

// Number of working days (Mon–Fri) within which the certificate is issued.
const CERTIFICATE_WORKING_DAYS = 3;

// Add N working days (skipping Sat/Sun) to a starting date.
function addWorkingDays(startDate, workingDays) {
  const date = new Date(startDate);
  let added = 0;
  while (added < workingDays) {
    date.setDate(date.getDate() + 1);
    const day = date.getDay(); // 0 = Sun, 6 = Sat
    if (day !== 0 && day !== 6) added += 1;
  }
  return date;
}

// Human-readable issuance date, e.g. "Monday 29 June 2026".
function certificateIssueDate(fromISO) {
  const start = fromISO ? new Date(fromISO) : new Date();
  return addWorkingDays(start, CERTIFICATE_WORKING_DAYS).toLocaleDateString('en-AU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

const QUESTION_BANK = [
  {
    type: "Knowledge",
    q: "Hansei is best described as:",
    options: [
      "A formal annual performance review",
      "Honest, regular self-reflection aimed at identifying what to improve",
      "A team meeting to assign blame after a failure",
      "A scorecard used to rank employees"
    ],
    correct: 1,
    exp: "Hansei is a personal, ongoing discipline of honest self-reflection — looking inward to find what to improve, not a formal review or a way to assign blame."
  },
  {
    type: "Knowledge",
    q: "Which of the following best distinguishes 'Respect' as a leadership habit from simple politeness?",
    options: [
      "Respect means avoiding all conflict with team members",
      "Respect means agreeing with whatever the team proposes",
      "Respect means engaging people's thinking, challenging them appropriately, and valuing their potential — not just being courteous",
      "Respect means treating senior staff differently from frontline staff"
    ],
    correct: 2,
    exp: "Respect goes beyond courtesy — it means genuinely engaging with people's thinking, including appropriate challenge, because you believe in their capability."
  },
  {
    type: "Situational — Medium (~1-2 min read)",
    q: "A plant manager has just taken over a new site. In her first week, she notices that frontline operators stop talking and look at the floor whenever she walks past. When she asks her shift supervisors why production numbers are down, they immediately offer explanations involving supplier delays and equipment issues — but none of them mention that two operators have raised the same recurring quality concern three times in the past month, and nothing has been done about it. The manager realizes she has unintentionally created an environment where problems are hidden rather than surfaced. Which combination of habits should this leader focus on first to begin reversing this dynamic?",
    options: [
      "Celebrating and Yokoten",
      "Humility and Visual Management",
      "Knowing the Numbers and Andon",
      "Mendoumi and Engaging Others"
    ],
    correct: 1,
    exp: "Humility opens the leader to hearing uncomfortable truths, and Visual Management creates a structured, low-stakes way for problems to surface — both directly address a culture where issues are currently hidden."
  },
  {
    type: "Knowledge",
    q: "Visual Management is primarily intended to:",
    options: [
      "Decorate the workplace to improve morale",
      "Make the current state of work, problems, and abnormalities immediately visible to anyone",
      "Replace the need for verbal communication between teams",
      "Track individual employee performance for appraisals"
    ],
    correct: 1,
    exp: "Visual Management works because anyone — at a glance — can tell what's normal and what isn't, without needing to ask or rely solely on verbal updates."
  },
  {
    type: "Knowledge",
    q: "'Mendoumi' is most closely associated with:",
    options: [
      "A formal mentoring program with scheduled sessions only",
      "A leader's ongoing sense of responsibility for the growth and wellbeing of their people",
      "A financial term for tracking labour costs",
      "A Japanese word meaning 'quality inspection'"
    ],
    correct: 1,
    exp: "Mendoumi is an ongoing, personal sense of responsibility for someone's growth and wellbeing — shown through consistent attention, not formal sessions alone."
  },
  {
    type: "Situational — Short",
    q: "A team leader celebrates only when a major project is fully completed, ignoring smaller milestones along the way. Team morale during long projects is low. Which habit addresses this gap most directly?",
    options: [
      "Building and Leading the Tribe",
      "Celebrating",
      "Improving Flow",
      "Facts and Foxes"
    ],
    correct: 1,
    exp: "Celebrating means recognising effort and progress along the way, not just final outcomes — its absence here is what's driving low morale during long projects."
  },
  {
    type: "Knowledge",
    q: "'Improving Flow' as a leadership habit focuses on:",
    options: [
      "Increasing the speed of individual workers regardless of bottlenecks",
      "Identifying and removing the obstacles that prevent work and information from moving smoothly",
      "Adding more inventory buffers between process steps",
      "Reducing the number of process steps without analysis"
    ],
    correct: 1,
    exp: "Improving Flow is about removing what interrupts smooth movement of work and information — not pushing individuals harder or adding buffers."
  },
  {
    type: "Situational — Medium (~1-2 min read)",
    q: "A department head reviews her team's weekly report and sees that on-time delivery has dropped from 95% to 82% over the past month. Rather than asking her team to 'try harder,' she gathers her supervisors and walks the production floor with them, observing the actual sequence of work, timing key steps, and asking operators what slows them down. During the walk, she notices that one workstation is frequently waiting for parts from another area, and operators have been quietly adjusting their own sequence to compensate — without telling anyone. This leader's behaviour during the floor walk is a clear example of which combination of habits?",
    options: [
      "Knowing the Numbers alone, since she started from the report",
      "Problem-Solving Coach alone, since she asked questions",
      "Knowing the Numbers and Improving Flow working together — using the data as a starting point, then directly observing what's interrupting flow",
      "Celebrating and Mendoumi, since she involved her supervisors"
    ],
    correct: 2,
    exp: "She used the metric to direct her attention (Knowing the Numbers) and then went to observe what was actually disrupting the flow of work (Improving Flow) — the two habits working together."
  },
  {
    type: "Knowledge",
    q: "The role of a 'Problem-Solving Coach' leader is primarily to:",
    options: [
      "Solve problems quickly on behalf of the team to save time",
      "Ask questions that help the team think through and solve problems themselves",
      "Document all problems for quarterly review only",
      "Assign blame so the same mistake isn't repeated"
    ],
    correct: 1,
    exp: "Coaching means guiding someone's thinking with questions so they build their own problem-solving capability, rather than depending on the leader for answers."
  },
  {
    type: "Knowledge",
    q: "'Facts and Foxes' refers to the leadership discipline of:",
    options: [
      "Tracking competitor activity in the market",
      "Distinguishing between verified facts (genba-based evidence) and assumptions, opinions, or convenient stories ('foxes')",
      "A storytelling technique used in team meetings",
      "A scoring system for employee reliability"
    ],
    correct: 1,
    exp: "The habit's core distinction is between what has actually been observed and verified, versus stories, assumptions, or opinions that feel plausible but aren't checked."
  },
  {
    type: "Situational — Medium (~1-2 min read)",
    q: "A leader has been told that customer complaints about a particular product line have increased. In the team meeting, one experienced supervisor confidently states the cause is 'definitely the new operator on line 3 — she's not following the standard.' No data has been reviewed yet, and no one has gone to look at the actual product or process. The leader feels the pressure to act quickly and is tempted to address the new operator directly. What should this leader do, based on the 'Facts and Foxes' habit?",
    options: [
      "Trust the supervisor's experience and speak to the new operator immediately",
      "Pause, go to the genba, and verify what is actually happening before drawing conclusions",
      "Wait until the end-of-month report to see if the trend continues",
      "Ask HR to review the new operator's onboarding records"
    ],
    correct: 1,
    exp: "Facts and Foxes is exactly this discipline: verify what's really happening at the genba before accepting a convenient explanation and acting on it."
  },
  {
    type: "Knowledge",
    q: "PDCA stands for:",
    options: [
      "Plan, Do, Check, Act",
      "Process, Design, Control, Adjust",
      "Prepare, Deliver, Confirm, Action",
      "Plan, Develop, Coordinate, Achieve"
    ],
    correct: 0,
    exp: "PDCA — Plan, Do, Check, Act — is the core repeating cycle behind continuous improvement at every level."
  },
  {
    type: "Situational — Short",
    q: "A leader implements a change on the production floor without first defining what success would look like or how it would be measured. Three weeks later, no one can say whether the change worked. Which step of PDCA was skipped?",
    options: [
      "Do",
      "Check",
      "Plan",
      "Act"
    ],
    correct: 2,
    exp: "Without a clear target condition and measure defined up front (Plan), there's nothing to Check against later — the gap traces back to the planning stage."
  },
  {
    type: "Knowledge",
    q: "'Climbing the Mountain' (PDCA at an organisational level) emphasizes that culture change is:",
    options: [
      "A single large initiative completed once",
      "An ongoing cycle of small, deliberate steps repeated over time",
      "Best driven entirely from senior leadership with no frontline input",
      "Something that happens automatically once visual management is installed"
    ],
    correct: 1,
    exp: "Culture change is sustained through repeated, deliberate PDCA cycles — not a one-time initiative or top-down announcement."
  },
  {
    type: "Knowledge",
    q: "'Andon' as a leadership habit is about:",
    options: [
      "Punishing teams that raise too many issues",
      "Creating a system and culture where problems can be signalled immediately and leaders respond",
      "A digital dashboard for executive reporting only",
      "A scheduling tool for shift rotations"
    ],
    correct: 1,
    exp: "Andon lives in behaviour, not just systems — immediate, fearless signalling paired with prompt, visible leader response."
  },
  {
    type: "Situational — Medium (~1-2 min read)",
    q: "A new improvement was successfully piloted on one production line, reducing changeover time by 40%. The plant manager is pleased and moves on to the next priority, assuming other lines will eventually adopt the same approach informally. Six months later, none of the other lines have changed their practices, and the original line has quietly reverted to its old method because the improvement was never standardized or shared. Which habit, if applied properly from the start, would most likely have prevented this outcome?",
    options: [
      "Celebrating",
      "Yokoten",
      "Building and Leading the Tribe",
      "Andon"
    ],
    correct: 1,
    exp: "Yokoten is the deliberate spreading and standardising of improvements — without it, gains stay isolated and even fade at their source."
  },
  {
    type: "Knowledge",
    q: "'Engaging Others' in the context of organisational culture change primarily means:",
    options: [
      "Informing people of decisions after they have been made",
      "Involving people early and meaningfully so they shape and own the change, not just receive it",
      "Limiting communication to avoid confusion",
      "Using incentives as the primary driver of participation"
    ],
    correct: 1,
    exp: "Engagement happens before and during the change, not after — people need a meaningful role in shaping it to feel ownership."
  },
  {
    type: "Situational — Long (~2 min read)",
    q: "A leadership team has spent six months rolling out a new standard work process across three departments. Department A adopted it fully and is seeing strong results. Department B has partially adopted it, with some supervisors quietly reverting to old habits when under pressure. Department C has barely started, citing 'different circumstances' as the reason. The senior leader reviewing this situation knows that simply mandating compliance has not worked in the past, but also knows that without consistency, the organisation cannot build on its gains. Considering the habits from Pillar 4, which approach best reflects an integrated application of Engaging Others, Yokoten, and PDCA together?",
    options: [
      "Issue a final compliance deadline to all three departments with consequences for non-adoption",
      "Visit each department to understand their specific context, share Department A's results and reasoning (not just the result) with B and C, and treat each department's adoption as its own PDCA cycle with tailored support",
      "Focus only on Department A since it is working, and revisit B and C next year",
      "Replace the supervisors in Department B who have reverted to old habits"
    ],
    correct: 1,
    exp: "This combines Engaging Others (understanding each department's context), Yokoten (sharing reasoning, not just results), and PDCA (treating each rollout as its own improvement cycle) — rather than mandating or abandoning."
  },
  {
    type: "Knowledge",
    q: "Which statement best captures why the 16 habits are organised into four pillars rather than presented as an unordered list?",
    options: [
      "The pillars are purely administrative groupings with no developmental logic",
      "Leadership development progresses from leading oneself, to leading others, to leading problem-solving, to leading culture change — each pillar builds the foundation for the next",
      "The pillars represent four separate certifications a leader can choose independently",
      "The order of pillars reflects seniority level only, not capability development"
    ],
    correct: 1,
    exp: "The four pillars follow a developmental logic — self-leadership underpins the ability to lead a team, which underpins effective problem-solving, which underpins organisational culture change."
  },
  {
    type: "Situational — Medium (~1-2 min read)",
    q: "A mid-level leader has completed this programme and now wants to apply what they've learned. In their first week back at work, they notice a recurring issue: every Monday, the team spends the first 30 minutes of the shift waiting for materials that should have arrived over the weekend. The leader feels the urge to fix this themselves immediately by personally chasing the supplier each week. Based on everything covered across the four pillars, what would be the most aligned first step?",
    options: [
      "Personally call the supplier every Monday going forward to ensure materials arrive on time",
      "Bring the issue to the team using visual management, ask coaching questions to understand the root cause together, and treat the fix as a small PDCA cycle the team owns",
      "Escalate the issue to senior management and wait for a directive",
      "Accept it as a normal part of the job since it only costs 30 minutes"
    ],
    correct: 1,
    exp: "This integrates Visual Management (surfacing the pattern), Problem-Solving Coach (the team works it through together), and PDCA (a small, owned improvement cycle) — rather than the leader solving it alone or escalating immediately."
  },
  {
    type: "Situational — Medium (~1-2 min read)",
    q: "A new shift leader inherits a team where attendance at briefings is poor and people tend to work in isolated pairs rather than as a unit. Nobody seems to know who to go to for help when something goes wrong, and informal cliques have formed based on tenure. He wants to start building a stronger sense of shared purpose without forcing artificial team-building events that people resent. Which habit should this leader focus on developing first, and why?",
    options: [
      "Celebrating, because morale events will quickly unite the group",
      "Building and Leading the Tribe, because it focuses on creating a genuine shared identity, clear roles, and mutual support within the team",
      "Visual Management, because better boards will automatically improve teamwork",
      "Mendoumi, because mentoring one person will fix the wider group dynamic"
    ],
    correct: 1,
    exp: "A fractured team needs deliberate work on shared identity and mutual support — Building and Leading the Tribe — before other habits can take hold."
  },
  {
    type: "Knowledge",
    q: "A common misapplication of Visual Management is:",
    options: [
      "Using boards to show abnormalities as well as normal status",
      "Updating visual displays in real time at the point of work",
      "Creating elaborate, data-dense dashboards that only managers understand and update monthly",
      "Using simple colour coding that anyone walking past can interpret"
    ],
    correct: 2,
    exp: "Visual Management fails when it becomes a management-only artefact, updated infrequently — the opposite of the at-a-glance, point-of-work visibility it's meant to provide."
  },
  {
    type: "Situational — Long (~2 min read)",
    q: "A leader has been mentoring a junior team member for several months under an informal Mendoumi approach. The junior team member has grown significantly more confident and capable. However, the leader notices that whenever a visible win happens — even one driven largely by the junior member's own initiative — the leader instinctively takes the credit in front of senior management, assuming this reflects well on their mentoring. The junior team member has started to seem less engaged in recent weeks. Which two habits, working together, would help this leader recognise and correct this pattern?",
    options: [
      "Visual Management and Improving Flow",
      "Mendoumi and Celebrating",
      "Andon and Yokoten",
      "Knowing the Numbers and Facts and Foxes"
    ],
    correct: 1,
    exp: "Genuine Mendoumi means the mentee's growth matters more than the mentor's image — and Celebrating means recognising the mentee's contribution publicly, not absorbing it."
  },
  {
    type: "Knowledge",
    q: "A leader who relies heavily on 'Knowing the Numbers' without also applying 'Facts and Foxes' risks:",
    options: [
      "Spending too much time on the production floor",
      "Drawing conclusions from data without verifying what is actually happening at the genba, leading to wrong actions",
      "Celebrating too frequently with the team",
      "Becoming too involved in day-to-day problem-solving"
    ],
    correct: 1,
    exp: "Numbers alone can point in the wrong direction if they aren't checked against what's actually happening — the two habits work together to avoid acting on a false signal."
  },
  {
    type: "Situational — Medium (~1-2 min read)",
    q: "A team has been told their daily target is 500 units, and for the past week they've consistently produced 480. The team leader is under pressure and considers pushing the team harder to close the gap. Before doing so, she decides to walk the line, check the actual numbers against what's happening in real time, ask the team what's getting in their way, and resist jumping to a conclusion based on the headline figure alone. Which combination of habits is this leader demonstrating?",
    options: [
      "Celebrating and Building and Leading the Tribe",
      "Knowing the Numbers, Improving Flow, and Facts and Foxes working together",
      "Visual Management and Mendoumi",
      "Problem-Solving Coach alone, with no need for data"
    ],
    correct: 1,
    exp: "She's using the number as a starting point (Knowing the Numbers), looking for what's interrupting flow (Improving Flow), and verifying the real situation before acting (Facts and Foxes) — all three together."
  },
  {
    type: "Knowledge",
    q: "Why is PDCA described as 'the core activity of management' rather than just a problem-solving tool?",
    options: [
      "Because it is only used when something goes seriously wrong",
      "Because it applies to all levels and types of work — daily tasks, problem-solving, and strategic planning alike — and is something managers should practise and teach continuously",
      "Because it replaces the need for any other leadership habit",
      "Because it is primarily a documentation requirement for audits"
    ],
    correct: 1,
    exp: "PDCA is meant to be a constant, everyday discipline — practised and taught by managers across every type of activity — not an occasional tool reserved for crises."
  },
  {
    type: "Situational — Medium (~1-2 min read)",
    q: "An operator notices a safety issue but has no clear way to signal it immediately, so it isn't addressed until the next day's meeting — by which point a near-miss has occurred. Separately, a senior leader announces a major new initiative to the entire organisation via email, with a clear timeline and expectations; three months later, adoption is patchy because people were informed rather than involved. What does this pair of situations illustrate about Pillar 4?",
    options: [
      "Both situations show the same habit failing — Yokoten",
      "The first shows a gap in Andon (no immediate way to surface a problem); the second shows a gap in Engaging Others (no genuine involvement in shaping the change) — both are needed for culture change to take hold",
      "Neither situation relates to Pillar 4 — both are individual performance issues",
      "The first situation is more serious because it involves safety, so it should be prioritised over the second in all cases"
    ],
    correct: 1,
    exp: "The two situations illustrate different but complementary gaps within Pillar 4 — immediate problem-signalling (Andon) and genuine involvement in change (Engaging Others) — both essential to a culture that surfaces and acts on issues."
  },
  {
    type: "Situational — Medium (~1-2 min read)",
    q: "A leader manages a team where one experienced member quietly helps newer colleagues, shares useful shortcuts, and steps in during busy periods without being asked — but this is never acknowledged because 'it's just part of the job.' Meanwhile, the leader notices that newer team members increasingly turn to this person rather than to the leader for guidance, and the leader isn't sure whether to see this as a problem or an asset. What is the most aligned response, drawing on Building and Leading the Tribe and Celebrating together?",
    options: [
      "Discourage the newer members from relying on a peer and redirect all questions to the leader",
      "Recognise this person's contribution openly, support and formalise their informal mentoring role, and use it to strengthen the team's shared culture",
      "Ignore it, since informal dynamics shouldn't be managed",
      "Quietly move this experienced person to a different team to reduce dependency"
    ],
    correct: 1,
    exp: "Acknowledging and formalising a natural strength builds both the tribe's culture and the individual's sense of value — turning an informal asset into a recognised one."
  },
  {
    type: "Knowledge",
    q: "Which of the following is the clearest example of Mendoumi in practice?",
    options: [
      "A manager schedules an annual review to discuss career goals",
      "A leader notices a struggling team member and quietly checks in regularly, offers support, and follows through over time",
      "A supervisor sends a company-wide email about available training courses",
      "A manager assigns a mentor on paper but never follows up"
    ],
    correct: 1,
    exp: "Mendoumi is an ongoing, personal sense of responsibility for someone's growth — shown through consistent attention and follow-through, not one-off gestures."
  },
  {
    type: "Situational — Long (~2 min read)",
    q: "A plant has been struggling with a bottleneck at one workstation for months. Various fixes have been tried — adding a second operator, changing the shift schedule, offering overtime — but the bottleneck persists and output targets are still missed. A new leader joins the team and, instead of trying another quick fix, spends a full day at the workstation observing the actual sequence of work, timing each step, and asking the operators what slows them down. She discovers that operators are frequently interrupted to search for a specific tool that is stored in a different area, and this interruption — not staffing — is the real constraint. Which combination of habits did this leader apply to find the real cause, and what should guide her next step?",
    options: [
      "Celebrating and Mendoumi — she should now publicly recognise the operators for their patience",
      "Improving Flow and Facts and Foxes — having found the real constraint through direct observation, her next step should be a focused PDCA cycle to address the tool-access issue",
      "Knowing the Numbers alone — she should report this finding to senior management and wait for instructions",
      "Problem-Solving Coach only — she should ask the operators to solve the staffing issue themselves"
    ],
    correct: 1,
    exp: "Direct observation revealed the real flow constraint (Improving Flow) by verifying facts rather than assumptions (Facts and Foxes) — the natural next step is a targeted PDCA cycle on the tool-access issue."
  },
  {
    type: "Knowledge",
    q: "'Yokoten' is best described as:",
    options: [
      "A reward given to the best-performing team each quarter",
      "The deliberate spreading and adaptation of an improvement and its underlying reasoning to other areas",
      "A formal audit process conducted annually",
      "A type of visual management board"
    ],
    correct: 1,
    exp: "Yokoten focuses on sharing both the improvement and the thinking behind it, so other areas can adapt it to their own context rather than copy it blindly."
  }
];

const MAX_ATTEMPTS = 3;

export default function FinalExam({ currentUser: propCurrentUser }) {
  const { currentUser: authCurrentUser } = useAuth();
  const currentUser = propCurrentUser || authCurrentUser;
  const progressCtx = useOptionalProgress();
  const refreshProgress = progressCtx?.refreshProgress ?? null;
  const [screen, setScreen] = useState('start'); // start, quiz, result
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [shuffledOptions, setShuffledOptions] = useState([]);
  const [attempts, setAttempts] = useState(0);
  const [loading, setLoading] = useState(true);
  const [examData, setExamData] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    loadExamData();
  }, [currentUser]);

  const loadExamData = async () => {
    if (!currentUser) return;
    
    try {
      const examDoc = await getDoc(doc(db, 'examScores', currentUser.uid));
      if (examDoc.exists()) {
        const data = examDoc.data();
        setExamData(data);
        setAttempts(data.attempts || 0);
        // If the user has already passed (or used all their attempts), show the
        // result screen with their score + certificate date — not the start screen.
        if (data.passed || (data.attempts || 0) >= MAX_ATTEMPTS) {
          setScreen('result');
        }
      }
    } catch (error) {
      console.error('Error loading exam data:', error);
    } finally {
      setLoading(false);
    }
  };

  const shuffleArray = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const startExam = () => {
    if (attempts >= MAX_ATTEMPTS) return;
    
    const newAttempts = attempts + 1;
    setAttempts(newAttempts);
    
    // Shuffle question indices and pick 20
    const questionIndices = shuffleArray(Array.from({ length: QUESTION_BANK.length }, (_, i) => i));
    const selectedQuestions = questionIndices.slice(0, 20).map(idx => QUESTION_BANK[idx]);
    setQuestions(selectedQuestions);
    
    setCurrentQuestion(0);
    setAnswers(new Array(20).fill(null));
    setShuffledOptions([]);
    setScreen('quiz');
  };

  const selectAnswer = (answerIndex) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = answerIndex;
    setAnswers(newAnswers);
  };

  const nextQuestion = () => {
    if (currentQuestion < 19) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      finishExam();
    }
  };

  const prevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const finishExam = async () => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    let score = 0;
    const reviewItems = [];
    
    for (let i = 0; i < 20; i++) {
      const q = questions[i];
      const userAnswer = answers[i];
      const isCorrect = userAnswer === q.correct;
      if (isCorrect) score++;
      
      reviewItems.push({
        question: q.q,
        userAnswer: q.options[userAnswer],
        correctAnswer: q.options[q.correct],
        isCorrect,
        explanation: q.exp
      });
    }
    
    const percentage = Math.round((score / 20) * 100);
    const passed = percentage >= 80;
    
    // Save to Firestore
    try {
      const examDocRef = doc(db, 'examScores', currentUser.uid);
      const existingData = examData || {};
      
      await setDoc(examDocRef, {
        attempts: attempts,
        latestScore: score,
        latestPercentage: percentage,
        passed,
        completedAt: new Date().toISOString(),
        previousScores: existingData.previousScores || [],
        latestReview: reviewItems
      }, { merge: true });
      
      setExamData({
        ...existingData,
        attempts,
        latestScore: score,
        latestPercentage: percentage,
        passed,
        completedAt: new Date().toISOString(),
        previousScores: [...(existingData.previousScores || []), { score, percentage, date: new Date().toISOString() }],
        latestReview: reviewItems
      });

      setScreen('result');
      setIsSubmitting(false);
      submittingRef.current = false;
    } catch (error) {
      console.error('Error saving exam results:', error);
      setIsSubmitting(false);
      submittingRef.current = false;
      return;
    }

    // On pass, mark the Final Exam module complete and send the pass email in
    // the background so the user sees the result screen immediately.
    if (passed) {
      markModuleCompleted(currentUser.uid, 'final-exam')
        .then(() => { if (refreshProgress) refreshProgress(); })
        .catch(e => console.error('Error marking final-exam complete:', e));

      fetch('https://us-central1-genba-d778a.cloudfunctions.net/sendExamPassEmail', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: currentUser.email,
          displayName: currentUser.displayName || 'Student',
          score: score,
          percentage: percentage,
          uid: currentUser.uid
        }),
      })
        .then(() => console.log('Exam pass email sent successfully'))
        .catch(e => console.error('Error sending exam pass email:', e));
    }
  };

  const getShuffledOptions = (questionIndex) => {
    if (shuffledOptions[questionIndex]) {
      return shuffledOptions[questionIndex];
    }
    
    const q = questions[questionIndex];
    const optionIndices = shuffleArray(Array.from({ length: q.options.length }, (_, i) => i));
    const newShuffledOptions = [...shuffledOptions];
    newShuffledOptions[questionIndex] = optionIndices;
    setShuffledOptions(newShuffledOptions);
    return optionIndices;
  };

  if (loading) {
    return <div className="p-8 text-center text-gi-white">Loading...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto p-6" style={{ fontFamily: "'DM Sans', sans-serif", background: '#0F172A', color: '#fff', borderRadius: '10px' }}>
      {/* Header */}
      <div style={{ borderBottom: '3px solid #F59E0B', paddingBottom: '20px', marginBottom: '28px' }}>
        <div style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '.14em', textTransform: 'uppercase', color: '#F59E0B', marginBottom: '8px' }}>
          FINAL ASSESSMENT — GENBA IKIGAI FOUNDATIONS
        </div>
        <div style={{ fontSize: '26px', fontWeight: 600, color: '#fff', lineHeight: 1.2, marginBottom: '6px' }}>
          End of Course Exam
        </div>
        <p style={{ fontSize: '13px', color: '#94A3B8', lineHeight: 1.6 }}>
          All 16 habits across the four pillars, working together as a system.
        </p>
      </div>

      {/* Start Screen */}
      {screen === 'start' && (
        <div style={{ background: '#1E293B', borderRadius: '8px', padding: '24px', textAlign: 'center' }}>
          <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'center' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{ width: '36px', height: '36px' }}>
              <rect x="5" y="3" width="14" height="18" rx="2"/>
              <path d="M9 3v2a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1V3"/>
              <path d="M9 11h6"/>
              <path d="M9 15h6"/>
              <path d="M9 19h3"/>
            </svg>
          </div>
          <div style={{ fontSize: '18px', fontWeight: 600, color: '#fff', marginBottom: '8px' }}>
            Final Exam — Ready when you are
          </div>
          <p style={{ fontSize: '13px', color: '#94A3B8', lineHeight: 1.6, marginBottom: '20px' }}>
            Each attempt draws 20 questions at random from the full course question bank, in a new order. Take your time — some situational questions are longer and worth a careful read. You have up to 3 attempts to reach the 80% pass mark.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginBottom: '24px', flexWrap: 'wrap' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '20px', fontWeight: 700, color: '#F59E0B', fontFamily: 'Georgia, serif' }}>20</div>
              <div style={{ fontSize: '10px', color: '#64748B', textTransform: 'uppercase', letterSpacing: '.08em', marginTop: '2px' }}>Questions</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '20px', fontWeight: 700, color: '#F59E0B', fontFamily: 'Georgia, serif' }}>80%</div>
              <div style={{ fontSize: '10px', color: '#64748B', textTransform: 'uppercase', letterSpacing: '.08em', marginTop: '2px' }}>Pass Mark</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '20px', fontWeight: 700, color: '#F59E0B', fontFamily: 'Georgia, serif' }}>
                {Math.max(0, MAX_ATTEMPTS - attempts)}
              </div>
              <div style={{ fontSize: '10px', color: '#64748B', textTransform: 'uppercase', letterSpacing: '.08em', marginTop: '2px' }}>Attempts Left</div>
            </div>
          </div>
          {attempts < MAX_ATTEMPTS ? (
            <button
              onClick={startExam}
              style={{
                width: '100%',
                justifyContent: 'center',
                display: 'inline-flex',
                alignItems: 'center',
                background: '#F59E0B',
                color: '#0F172A',
                fontSize: '13px',
                fontWeight: 600,
                padding: '11px 24px',
                borderRadius: '6px',
                border: 'none',
                cursor: 'pointer',
                fontFamily: "'DM Sans', sans-serif"
              }}
            >
              Start Final Exam →
            </button>
          ) : (
            <p style={{ marginTop: '14px', marginBottom: '0', color: '#F59E0B' }}>
              You have used all 3 attempts for this exam. Please contact your course administrator to request a reset.
            </p>
          )}
        </div>
      )}

      {/* Quiz Screen */}
      {screen === 'quiz' && (
        <div>
          <div style={{ fontSize: '11px', color: '#94A3B8', marginBottom: '10px', letterSpacing: '.05em', textTransform: 'uppercase' }}>
            Question {currentQuestion + 1} of 20
          </div>
          <div style={{ height: '6px', background: '#1E293B', borderRadius: '3px', overflow: 'hidden', marginBottom: '28px' }}>
            <div
              style={{
                height: '100%',
                background: '#F59E0B',
                borderRadius: '3px',
                transition: 'width .3s ease',
                width: `${(currentQuestion / 20) * 100}%`
              }}
            />
          </div>

          <div style={{ background: '#1E293B', borderRadius: '8px', padding: '20px', marginBottom: '20px', borderLeft: '3px solid #F59E0B' }}>
            <div style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '.1em', textTransform: 'uppercase', color: '#F59E0B', marginBottom: '10px' }}>
              {questions[currentQuestion]?.type}
            </div>
            <div style={{ fontSize: '14px', color: '#fff', lineHeight: 1.65, marginBottom: '16px' }}>
              {questions[currentQuestion]?.q}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {getShuffledOptions(currentQuestion).map((optIdx, i) => {
                const q = questions[currentQuestion];
                const isSelected = answers[currentQuestion] === optIdx;
                return (
                  <div
                    key={i}
                    onClick={() => selectAnswer(optIdx)}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '10px',
                      background: isSelected ? 'rgba(245,158,11,.08)' : '#0F172A',
                      border: isSelected ? '1px solid #F59E0B' : '1px solid #334155',
                      borderRadius: '7px',
                      padding: '12px 14px',
                      cursor: 'pointer',
                      transition: 'border-color .15s, background .15s'
                    }}
                  >
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#F59E0B', minWidth: '18px' }}>
                      {String.fromCharCode(65 + i)}
                    </div>
                    <div style={{ fontSize: '13px', color: '#CBD5E1', lineHeight: 1.55 }}>
                      {q.options[optIdx]}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', marginTop: '24px' }}>
            <button
              onClick={prevQuestion}
              disabled={currentQuestion === 0}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'transparent',
                color: '#94A3B8',
                fontSize: '13px',
                fontWeight: 600,
                padding: '11px 24px',
                borderRadius: '6px',
                border: '1px solid #334155',
                cursor: currentQuestion === 0 ? 'not-allowed' : 'pointer',
                fontFamily: "'DM Sans', sans-serif",
                opacity: currentQuestion === 0 ? 0.35 : 1
              }}
            >
              ← Back
            </button>
            <button
              onClick={nextQuestion}
              disabled={answers[currentQuestion] === null || isSubmitting}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: '#F59E0B',
                color: '#0F172A',
                fontSize: '13px',
                fontWeight: 600,
                padding: '11px 24px',
                borderRadius: '6px',
                border: 'none',
                cursor: answers[currentQuestion] === null || isSubmitting ? 'not-allowed' : 'pointer',
                fontFamily: "'DM Sans', sans-serif",
                opacity: answers[currentQuestion] === null || isSubmitting ? 0.35 : 1
              }}
            >
              {isSubmitting ? 'Submitting…' : (currentQuestion === 19 ? 'See Results →' : 'Next →')}
            </button>
          </div>
        </div>
      )}

      {/* Result Screen */}
      {screen === 'result' && (
        <div>
          <div style={{ textAlign: 'center', padding: '8px 0' }}>
            <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'center' }}>
              {examData?.passed ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '40px', height: '40px' }}>
                  <circle cx="12" cy="12" r="9"/>
                  <path d="M8 12.5l2.5 2.5L16 9.5"/>
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '40px', height: '40px' }}>
                  <path d="M20 11A8 8 0 1 0 19.5 15"/>
                  <path d="M20 5v6h-6"/>
                </svg>
              )}
            </div>
            <div style={{ fontSize: '40px', fontWeight: 700, fontFamily: 'Georgia, serif', marginBottom: '4px', color: examData?.passed ? '#10B981' : '#F59E0B' }}>
              {examData?.latestScore || 0}/20
            </div>
            <div style={{ fontSize: '15px', fontWeight: 600, marginBottom: '6px', color: examData?.passed ? '#10B981' : '#F59E0B' }}>
              {examData?.passed ? `Passed (${examData?.latestPercentage}%)` : `Not yet — ${examData?.latestPercentage}%`}
            </div>
            <p style={{ fontSize: '13px', color: '#94A3B8', lineHeight: 1.6, marginBottom: examData?.passed ? '16px' : '24px' }}>
              {examData?.passed
                ? "You've shown a strong, integrated understanding of all 16 habits across the four pillars. Congratulations — you've completed Genba Ikigai Foundations."
                : attempts >= MAX_ATTEMPTS
                ? "You've used all 3 attempts and haven't reached the 80% pass mark yet. Please contact your course administrator to request a reset."
                : `You need 80% (16 out of 20) to pass the final exam. Review the explanations below, revisit any modules that feel less certain, then try again — questions and order will be different. You have ${MAX_ATTEMPTS - attempts} attempt${MAX_ATTEMPTS - attempts === 1 ? '' : 's'} remaining.`
              }
            </p>

            {examData?.passed && (
              <>
                <div
                  style={{
                    background: 'rgba(16, 185, 129, 0.08)',
                    border: '1px solid rgba(16, 185, 129, 0.35)',
                    borderRadius: '8px',
                    padding: '14px 16px',
                    marginBottom: '16px',
                    textAlign: 'left',
                    display: 'flex',
                    gap: '10px',
                    alignItems: 'flex-start',
                  }}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="#10B981" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ width: '20px', height: '20px', flexShrink: 0, marginTop: '1px' }}>
                    <circle cx="12" cy="8" r="5"/>
                    <path d="M8.5 12.5L7 21l5-2.5L17 21l-1.5-8.5"/>
                  </svg>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#10B981', marginBottom: '2px' }}>
                      Your certificate is on its way
                    </div>
                    <p style={{ fontSize: '12.5px', color: '#94A3B8', lineHeight: 1.6, margin: 0 }}>
                      Your Genba Ikigai Foundations certificate will be issued within {CERTIFICATE_WORKING_DAYS} working
                      days (by {certificateIssueDate(examData?.completedAt)}). We'll email it to you once it's ready.
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    background: 'rgba(245, 158, 11, 0.08)',
                    border: '1px solid rgba(245, 158, 11, 0.35)',
                    borderRadius: '8px',
                    padding: '14px 16px',
                    marginBottom: '24px',
                    textAlign: 'left',
                  }}
                >
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#F59E0B', marginBottom: '8px' }}>
                    Share Your Feedback
                  </div>
                  <p style={{ fontSize: '12.5px', color: '#94A3B8', lineHeight: 1.6, margin: '0 0 12px 0' }}>
                    We'd love to hear about your experience with the Genba Ikigai Foundations programme.
                  </p>
                  <a
                    href="https://genba.kaizenacademy.education/course/feedback"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'inline-block',
                      background: '#F59E0B',
                      color: '#0F172A',
                      fontSize: '12px',
                      fontWeight: 600,
                      padding: '8px 16px',
                      borderRadius: '5px',
                      textDecoration: 'none',
                    }}
                  >
                    Share Your Feedback
                  </a>
                </div>
              </>
            )}
            {attempts < MAX_ATTEMPTS && !examData?.passed && (
              <button
                onClick={startExam}
                style={{
                  width: '100%',
                  justifyContent: 'center',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: '#F59E0B',
                  color: '#0F172A',
                  fontSize: '13px',
                  fontWeight: 600,
                  padding: '11px 24px',
                  borderRadius: '6px',
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: "'DM Sans', sans-serif"
                }}
              >
                Retake Final Exam ({MAX_ATTEMPTS - attempts} left) →
              </button>
            )}
          </div>

          {/* Review Section */}
          <div style={{ marginTop: '24px' }}>
            <div style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '.1em', textTransform: 'uppercase', color: '#F59E0B', marginBottom: '14px', paddingBottom: '6px', borderBottom: '1px solid #1E293B', textAlign: 'left' }}>
              Review & Explanations
            </div>
            <div>
              {examData?.latestReview?.map((item, i) => (
                <div
                  key={i}
                  style={{
                    background: '#1E293B',
                    borderRadius: '7px',
                    padding: '14px 16px',
                    marginBottom: '10px',
                    textAlign: 'left',
                    borderLeft: `3px solid ${item.isCorrect ? '#10B981' : '#EF4444'}`
                  }}
                >
                  <span style={{
                    display: 'inline-block',
                    fontSize: '10px',
                    fontWeight: 700,
                    letterSpacing: '.08em',
                    textTransform: 'uppercase',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    marginBottom: '8px',
                    background: item.isCorrect ? 'rgba(16,185,129,.15)' : 'rgba(239,68,68,.15)',
                    color: item.isCorrect ? '#10B981' : '#EF4444'
                  }}>
                    {item.isCorrect ? 'Correct' : 'Review'}
                  </span>
                  <div style={{ fontSize: '12px', color: '#fff', fontWeight: 600, marginBottom: '8px', lineHeight: 1.5 }}>
                    {i + 1}. {item.question}
                  </div>
                  <div style={{ fontSize: '12px', color: '#94A3B8', lineHeight: 1.6, marginBottom: '4px' }}>
                    Your answer: <strong>{item.userAnswer}</strong>
                  </div>
                  {!item.isCorrect && (
                    <div style={{ fontSize: '12px', color: '#94A3B8', lineHeight: 1.6, marginBottom: '4px' }}>
                      Correct answer: <strong>{item.correctAnswer}</strong>
                    </div>
                  )}
                  <div style={{ fontSize: '12px', color: '#94A3B8', lineHeight: 1.6, marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #334155' }}>
                    <strong>Why: </strong>{item.explanation}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div style={{ borderTop: '1px solid #1E293B', paddingTop: '20px', marginTop: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ fontSize: '11px', color: '#64748B' }}>
              Genba Ikigai — Leading to Serve &nbsp;|&nbsp; Mark Forkun
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
