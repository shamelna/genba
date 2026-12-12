export const PILLARS = [
  {
    key: 'leading_self',
    name: 'Leading Self',
    code: 'LS',
    color: '#F59E0B',
    habits: [
      { id: 'LS1', name: 'Hansei' },
      { id: 'LS2', name: 'Humility' },
      { id: 'LS3', name: 'Integrity' },
      { id: 'LS4', name: 'Respect' },
    ],
  },
  {
    key: 'leading_others',
    name: 'Leading the Tribe',
    code: 'LT',
    color: '#10B981',
    habits: [
      { id: 'LT1', name: 'Listen and Understand' },
      { id: 'LT2', name: 'Coach and Develop' },
      { id: 'LT3', name: 'Delegate with Purpose' },
      { id: 'LT4', name: 'Create Psychological Safety' },
    ],
  },
  {
    key: 'leading_problem_solving',
    name: 'Leading Through Problem-Solving',
    code: 'LP',
    color: '#3B82F6',
    habits: [
      { id: 'LP1', name: 'See the Genba' },
      { id: 'LP2', name: 'Ask Why Five Times' },
      { id: 'LP3', name: 'Make Data Visible' },
      { id: 'LP4', name: 'Engage People in Solutions' },
    ],
  },
  {
    key: 'leading_culture_change',
    name: 'Leading Culture Change',
    code: 'LC',
    color: '#8B5CF6',
    habits: [
      { id: 'LC1', name: 'Establish Clear Direction' },
      { id: 'LC2', name: 'Build Continuous Improvement' },
      { id: 'LC3', name: 'Champion the Long View' },
      { id: 'LC4', name: 'Lead With Purpose and Meaning' },
    ],
  },
];

export const ASSESSMENT_QUESTIONS = [
  {
    id: 1,
    habitCode: 'LS1',
    pillarKey: 'leading_self',
    question: 'I regularly reflect on my own mistakes and blind spots, not to punish myself, but to understand what I can do differently.',
  },
  {
    id: 2,
    habitCode: 'LS2',
    pillarKey: 'leading_self',
    question: "I openly acknowledge what I don't know and ask for help without defensiveness.",
  },
  {
    id: 3,
    habitCode: 'LS3',
    pillarKey: 'leading_self',
    question: 'My actions align with my stated values, even when it costs me something.',
  },
  {
    id: 4,
    habitCode: 'LS4',
    pillarKey: 'leading_self',
    question: 'I treat all people on the Genba with equal dignity, regardless of rank or status.',
  },
  {
    id: 5,
    habitCode: 'LT1',
    pillarKey: 'leading_others',
    question: "I listen to understand my team's perspective, not just to respond or defend my own view.",
  },
  {
    id: 6,
    habitCode: 'LT2',
    pillarKey: 'leading_others',
    question: "I actively invest time in developing my team members' skills and confidence.",
  },
  {
    id: 7,
    habitCode: 'LT3',
    pillarKey: 'leading_others',
    question: 'I delegate meaningful work with clear purpose and trust my team to solve problems.',
  },
  {
    id: 8,
    habitCode: 'LT4',
    pillarKey: 'leading_others',
    question: 'My team feels safe speaking up, disagreeing with me, and admitting mistakes without fear.',
  },
  {
    id: 9,
    habitCode: 'LP1',
    pillarKey: 'leading_problem_solving',
    question: 'I spend time on the Genba regularly to see problems first-hand, not just hear about them.',
  },
  {
    id: 10,
    habitCode: 'LP2',
    pillarKey: 'leading_problem_solving',
    question: 'When facing a problem, I dig deeper by asking "Why?" multiple times to find the root cause.',
  },
  {
    id: 11,
    habitCode: 'LP3',
    pillarKey: 'leading_problem_solving',
    question: 'I make data and performance metrics visible to my team so we can see trends and act on them.',
  },
  {
    id: 12,
    habitCode: 'LP4',
    pillarKey: 'leading_problem_solving',
    question: 'I involve my team in finding solutions rather than simply imposing fixes from above.',
  },
  {
    id: 13,
    habitCode: 'LC1',
    pillarKey: 'leading_culture_change',
    question: 'I communicate a clear, compelling direction so my team understands where we are going and why.',
  },
  {
    id: 14,
    habitCode: 'LC2',
    pillarKey: 'leading_culture_change',
    question: 'I foster a culture where continuous improvement is expected and people are rewarded for Kaizen ideas.',
  },
  {
    id: 15,
    habitCode: 'LC3',
    pillarKey: 'leading_culture_change',
    question: 'I think and plan for the long-term future, not just immediate quarterly results.',
  },
  {
    id: 16,
    habitCode: 'LC4',
    pillarKey: 'leading_culture_change',
    question: "I connect the work we do to a larger purpose that gives meaning to people's effort.",
  },
  {
    id: 17,
    habitCode: 'LS1',
    pillarKey: 'leading_self',
    question: 'When something goes wrong, I examine my own role before pointing to external factors.',
  },
  {
    id: 18,
    habitCode: 'LT2',
    pillarKey: 'leading_others',
    question: "I give feedback that helps people improve, not feedback that diminishes their confidence.",
  },
  {
    id: 19,
    habitCode: 'LP1',
    pillarKey: 'leading_problem_solving',
    question: 'I walk the Genba with genuine curiosity, asking questions and learning from the team.',
  },
  {
    id: 20,
    habitCode: 'LC4',
    pillarKey: 'leading_culture_change',
    question: 'I inspire my organisation by living the values and behaviours I ask others to embody.',
  },
];

export const SCALE_LABELS = ['Very Low', 'Low', 'Neutral', 'High', 'Very High'];

export function calculateAssessmentResults(responses) {
  const pillarScores = {};

  PILLARS.forEach(pillar => {
    const habitScores = {};

    pillar.habits.forEach(habit => {
      const relevantQs = ASSESSMENT_QUESTIONS.filter(q => q.habitCode === habit.id);
      const scores = relevantQs.map(q => responses[q.id]).filter(Boolean);
      const avg = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
      habitScores[habit.id] = { name: habit.name, score: Math.round(avg * 10) / 10 };
    });

    const pillarAvg = Object.values(habitScores).reduce((sum, h) => sum + h.score, 0) / pillar.habits.length;
    pillarScores[pillar.key] = {
      name: pillar.name,
      color: pillar.color,
      score: Math.round(pillarAvg * 10) / 10,
      habits: habitScores,
    };
  });

  const allScores = Object.values(responses);
  const overall = allScores.length > 0
    ? Math.round((allScores.reduce((a, b) => a + b, 0) / allScores.length) * 10) / 10
    : 0;

  return { pillarScores, overall };
}

export function getScoreInterpretation(score) {
  if (score >= 4.5) return 'Exceptional — You embody the 16 habits with consistency and depth.';
  if (score >= 3.8) return 'Strong — You demonstrate solid practice across the habits. Refinement ahead.';
  if (score >= 3.0) return 'Developing — You are building the habits. Intentional practice will accelerate growth.';
  if (score >= 2.0) return 'Emerging — You are beginning the habit journey. Focus and discipline are your next steps.';
  return 'Foundation — You are at the beginning. Start with one habit and build from there.';
}

export function getInsightText(score) {
  if (score >= 4.5) return 'You understand that leadership is fundamentally about serving people and solving problems. Your work now is to deepen your influence and mentor others to the same standard.';
  if (score >= 3.8) return 'You have built a solid foundation in the habits. The gap between where you are and where you can be is best closed through intentional, weekly practice on one habit at a time.';
  if (score >= 3.0) return 'You are in the learning phase. Commit to one habit each week. Practice it in your daily work. Ask your team for feedback. The transformation happens not in knowledge, but in consistent action.';
  return 'You are at the beginning of a significant transformation. Start with Hansei (Habit 1: Reflection). Spend one week simply reflecting on your current state without judgment.';
}
