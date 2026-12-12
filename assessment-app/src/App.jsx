import React, { useState, useEffect } from 'react';
import { ChevronDown, ArrowRight, Download, Mail, Share2, Zap, Users, TrendingUp, Award, CheckCircle, AlertCircle, Play } from 'lucide-react';
import { BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// ==================== FIREBASE CONFIG ====================
// Initialize Firebase (replace with your config)
// import { initializeApp } from 'firebase/app';
// import { getFirestore } from 'firebase/firestore';
// import { getAuth } from 'firebase/auth';
// 
// const firebaseConfig = { /* your config */ };
// const app = initializeApp(firebaseConfig);
// export const db = getFirestore(app);
// export const auth = getAuth(app);

// Cloud Functions API endpoints
const API_BASE = 'https://us-central1-genba-d778a.cloudfunctions.net';

const api = {
  saveAssessment: async (data) => {
    const response = await fetch(`${API_BASE}/saveAssessment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to save assessment');
    return response.json();
  },
  sendAssessmentEmail: async (data) => {
    const response = await fetch(`${API_BASE}/sendAssessmentEmail`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!response.ok) throw new Error('Failed to send email');
    return response.json();
  },
  getAssessmentResults: async ({ assessmentId, email }) => {
    const response = await fetch(`${API_BASE}/getAssessmentResults`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assessmentId, email })
    });
    if (!response.ok) throw new Error('Failed to load results');
    return response.json();
  }
};

// ==================== IMAGE URLS ====================
const IMAGES = {
  HERO_BACKGROUND: '/assessment/images/hero-background.webp',
  MARK_PORTRAIT: '/assessment/images/mark-forkun-portrait-earlier.webp',
  ASSESSMENT_IN_PROGRESS: '/assessment/images/assessment-in-progress.webp',
  FOUR_PILLARS: '/assessment/images/four-pillars-illustration.webp',
  RESULTS_DASHBOARD: '/assessment/images/assessment-results.webp',
  GENBA_WALK: '/assessment/images/leader-in-genba.webp',
  BOOK_COVER: '/assessment/images/book-cover-3x4-portrait.webp',
  ICON_SET: '/assessment/images/achievement-icon-set.webp'
};

const MARK_VIDEO_URL = 'https://www.youtube-nocookie.com/embed/49dsRSN_77Y';
const MARK_VIDEO_WATCH_URL = 'https://www.youtube.com/watch?v=49dsRSN_77Y';

// ==================== DATA & CONSTANTS ====================

const HABITS_DATA = {
  leading_self: {
    pillarName: 'Leading Self',
    color: '#3B82F6',
    habits: [
      { id: 1, name: 'Hansei' },
      { id: 2, name: 'Humility' },
      { id: 3, name: 'Integrity' },
      { id: 4, name: 'Respect' }
    ]
  },
  leading_others: {
    pillarName: 'Leading the Tribe',
    color: '#10B981',
    habits: [
      { id: 5, name: 'Listen & Understand' },
      { id: 6, name: 'Coach & Develop' },
      { id: 7, name: 'Delegate with Purpose' },
      { id: 8, name: 'Psychological Safety' }
    ]
  },
  leading_problem_solving: {
    pillarName: 'Leading Through Problem-Solving',
    color: '#8B5CF6',
    habits: [
      { id: 9, name: 'See the Genba' },
      { id: 10, name: 'Ask Why Five Times' },
      { id: 11, name: 'Make Data Visible' },
      { id: 12, name: 'Engage People in Solutions' }
    ]
  },
  leading_culture_change: {
    pillarName: 'Leading Organisational Culture Change',
    color: '#F59E0B',
    habits: [
      { id: 13, name: 'Establish Clear Direction' },
      { id: 14, name: 'Culture of Continuous Improvement' },
      { id: 15, name: 'Champion the Long View' },
      { id: 16, name: 'Lead With Purpose & Meaning' }
    ]
  }
};

const ASSESSMENT_QUESTIONS = [
  {
    id: 1,
    habit: 1,
    pillar: 'leading_self',
    text: 'I regularly reflect on my own mistakes and blind spots, not to punish myself, but to understand what I can do differently.'
  },
  {
    id: 2,
    habit: 2,
    pillar: 'leading_self',
    text: 'I openly acknowledge what I don\'t know and ask for help without defensiveness.'
  },
  {
    id: 3,
    habit: 3,
    pillar: 'leading_self',
    text: 'My actions align with my stated values, even when it costs me something.'
  },
  {
    id: 4,
    habit: 4,
    pillar: 'leading_self',
    text: 'I treat all people on the Genba with equal dignity, regardless of rank or status.'
  },
  {
    id: 5,
    habit: 5,
    pillar: 'leading_others',
    text: 'I listen to understand my team\'s perspective, not just to respond or defend my own view.'
  },
  {
    id: 6,
    habit: 6,
    pillar: 'leading_others',
    text: 'I actively invest time in developing my team members\' skills and confidence.'
  },
  {
    id: 7,
    habit: 7,
    pillar: 'leading_others',
    text: 'I delegate meaningful work with clear purpose and trust my team to solve problems.'
  },
  {
    id: 8,
    habit: 8,
    pillar: 'leading_others',
    text: 'My team feels safe speaking up, disagreeing with me, and admitting mistakes without fear.'
  },
  {
    id: 9,
    habit: 9,
    pillar: 'leading_problem_solving',
    text: 'I spend time on the Genba regularly to see problems first-hand, not just hear about them.'
  },
  {
    id: 10,
    habit: 10,
    pillar: 'leading_problem_solving',
    text: 'When facing a problem, I dig deeper by asking "Why?" multiple times to find the root cause.'
  },
  {
    id: 11,
    habit: 11,
    pillar: 'leading_problem_solving',
    text: 'I make data and performance metrics visible to my team so we can see trends and act on them.'
  },
  {
    id: 12,
    habit: 12,
    pillar: 'leading_problem_solving',
    text: 'I involve my team in finding solutions rather than simply imposing fixes from above.'
  },
  {
    id: 13,
    habit: 13,
    pillar: 'leading_culture_change',
    text: 'I communicate a clear, compelling direction so my team understands where we are going and why.'
  },
  {
    id: 14,
    habit: 14,
    pillar: 'leading_culture_change',
    text: 'I foster a culture where continuous improvement is expected and people are rewarded for Kaizen ideas.'
  },
  {
    id: 15,
    habit: 15,
    pillar: 'leading_culture_change',
    text: 'I think and plan for the long-term future, not just immediate quarterly results.'
  },
  {
    id: 16,
    habit: 16,
    pillar: 'leading_culture_change',
    text: 'I connect the work we do to a larger purpose that gives meaning to people\'s effort.'
  },
  {
    id: 17,
    habit: 1,
    pillar: 'leading_self',
    text: 'When something goes wrong, I examine my own role before pointing to external factors.'
  },
  {
    id: 18,
    habit: 6,
    pillar: 'leading_others',
    text: 'I give feedback that helps people improve, not feedback that diminishes their confidence.'
  },
  {
    id: 19,
    habit: 9,
    pillar: 'leading_problem_solving',
    text: 'I walk the Genba with genuine curiosity, asking questions and learning from the team.'
  },
  {
    id: 20,
    habit: 16,
    pillar: 'leading_culture_change',
    text: 'I inspire my organisation by living the values and behaviours I ask others to embody.'
  }
];

// ==================== UTILITY FUNCTIONS ====================

const calculateScores = (responses) => {
  const habitScores = {};
  const pillarScores = {};

  Object.entries(HABITS_DATA).forEach(([pillarKey, pillarData]) => {
    let pillarTotal = 0;
    let pillarCount = 0;

    pillarData.habits.forEach(habit => {
      const habitResponses = ASSESSMENT_QUESTIONS
        .filter(q => q.habit === habit.id)
        .map(q => responses[q.id] || 0);

      if (habitResponses.length > 0) {
        const habitScore = habitResponses.reduce((a, b) => a + b, 0) / habitResponses.length;
        habitScores[habit.id] = parseFloat(habitScore.toFixed(1));
        pillarTotal += habitScore;
        pillarCount += 1;
      }
    });

    const pillarScore = pillarCount > 0 ? pillarTotal / pillarCount : 0;
    pillarScores[pillarKey] = parseFloat(pillarScore.toFixed(1));
  });

  const overallScore = Object.values(habitScores).length > 0
    ? parseFloat((Object.values(habitScores).reduce((a, b) => a + b, 0) / Object.values(habitScores).length).toFixed(1))
    : 0;

  return { habitScores, pillarScores, overallScore };
};

const getScoreInterpretation = (score) => {
  if (score >= 4.5) return { color: '#10B981', advice: 'You embody the 16 habits with consistency. Your work now is to mentor others.' };
  if (score >= 3.8) return { color: '#3B82F6', advice: 'You show solid practice. Refine one pillar with intentional focus.' };
  if (score >= 3.0) return { color: '#F59E0B', advice: 'You\'re building the habits. Focused effort will accelerate growth.' };
  if (score >= 2.0) return { color: '#F59E0B', advice: 'You\'re beginning the journey. Discipline and consistency are your foundation.' };
  return { color: '#EF4444', advice: 'You\'re at the start. Begin with Hansei and build from there.' };
};

// ==================== COMPONENTS ====================

// Landing Page
const LandingPage = ({ onStartAssessment }) => {
  return (
    <div className="w-full">
      {/* Hero Section */}
      <section 
        className="min-h-screen bg-cover bg-center relative flex items-center justify-center px-4 py-20"
        style={{ backgroundImage: `url('${IMAGES.HERO_BACKGROUND}')` }}
      >
        <div className="absolute inset-0 bg-black bg-opacity-50"></div>
        <div className="max-w-4xl mx-auto text-center space-y-8 animate-fadeIn relative z-10">
          <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl font-bold font-serif leading-tight text-white">
              Know Your Genba Ikigai Habits
            </h1>
            <p className="text-xl md:text-2xl text-gray-200 font-light">
              Discover where you stand as a leader. Get personalized insights on your 16 core leadership habits.
            </p>
          </div>
          <button
            onClick={onStartAssessment}
            className="inline-flex items-center gap-2 px-8 py-4 bg-[#F59E0B] text-[#0F172A] font-bold text-lg rounded-lg hover:bg-[#FCD34D] transition-all transform hover:scale-105 shadow-lg"
          >
            Start Your Assessment
            <ArrowRight size={20} />
          </button>
          <p className="text-sm text-gray-300">Takes 5-7 minutes • Free • Instant Results</p>
        </div>
      </section>

      {/* Mark Forkun & Video Section */}
      <section className="py-20 px-4 bg-[#0F172A]">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Portrait */}
            <div className="rounded-lg overflow-hidden shadow-2xl border-4 border-[#F59E0B]">
              <img src={IMAGES.MARK_PORTRAIT} alt="Mark Forkun" className="w-full h-auto" />
            </div>
            <div className="space-y-6">
              <h2 className="text-4xl font-bold font-serif text-white">About Mark Forkun</h2>
              <p className="text-lg text-gray-300 leading-relaxed">
                Mark Forkun is a Lean Sensei with 45 years of combined Genba experience. He has walked production floors across more than 140 organisations across Europe, transforming leaders and teams through practical, evidence-based habit development.
              </p>
              <p className="text-lg text-gray-300 leading-relaxed">
                His approach is grounded in the Toyota Way and the philosophy that true leadership transformation begins with personal habits—the small daily choices that compound into organisational change.
              </p>
              <div className="space-y-3 pt-4">
                <div className="flex items-center gap-3">
                  <Award className="text-[#F59E0B]" size={24} />
                  <span className="text-white">45 years Genba experience</span>
                </div>
                <div className="flex items-center gap-3">
                  <Users className="text-[#10B981]" size={24} />
                  <span className="text-white">140+ organisations transformed</span>
                </div>
                <div className="flex items-center gap-3">
                  <Zap className="text-[#F59E0B]" size={24} />
                  <span className="text-white">16 core leadership habits</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mark Forkun Video */}
      <section className="py-20 px-4 bg-gradient-to-br from-[#1E293B] to-[#0F172A]">
        <div className="max-w-5xl mx-auto space-y-8">
          <h2 className="text-4xl font-bold font-serif text-white text-center">
            Introduction to Genba Ikigai
          </h2>
          <p className="text-center text-gray-300 max-w-2xl mx-auto">
            Hear directly from Mark Forkun about the philosophy, the 16 habits, and why leadership transformation begins with knowing yourself.
          </p>
          <div className="relative w-full aspect-video bg-[#0F172A] rounded-lg overflow-hidden shadow-2xl border-4 border-[#F59E0B]">
            <iframe
              className="w-full h-full"
              src={MARK_VIDEO_URL}
              title="Mark Forkun - Introduction to Genba Ikigai"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
          <p className="text-center text-xs text-gray-400">
            Video not playing?{' '}
            <a href={MARK_VIDEO_WATCH_URL} target="_blank" rel="noopener noreferrer" className="text-[#F59E0B] font-semibold hover:underline">
              Watch it directly on YouTube
            </a>
          </p>
        </div>
      </section>

      {/* What is Genba Ikigai */}
      <section className="py-20 px-4 bg-[#0F172A]">
        <div className="max-w-5xl mx-auto space-y-12">
          <h2 className="text-4xl font-bold font-serif text-white text-center">What is Genba Ikigai?</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <p className="text-lg text-gray-300 leading-relaxed">
                <span className="font-bold text-[#F59E0B]">Genba</span> — The place of action. The production floor. The real work.
              </p>
              <p className="text-lg text-gray-300 leading-relaxed">
                <span className="font-bold text-[#F59E0B]">Ikigai</span> — The reason for being. The purpose that drives meaningful work.
              </p>
              <p className="text-lg text-gray-300 leading-relaxed">
                <span className="font-bold text-[#10B981]">Together</span>, they represent a leadership philosophy: leaders who understand their purpose, walk the Genba regularly, and build teams through habits of reflection, humility, integrity, and respect.
              </p>
            </div>
            {/* Pillar visual */}
            <div className="rounded-lg overflow-hidden shadow-xl border-2 border-[#F59E0B] border-opacity-30">
              <img src={IMAGES.FOUR_PILLARS} alt="Four Pillars of Genba Ikigai" className="w-full h-auto" />
            </div>
          </div>
        </div>
      </section>

      {/* The 16 Habits */}
      <section className="py-20 px-4 bg-gradient-to-br from-[#1E293B] to-[#0F172A]">
        <div className="max-w-6xl mx-auto space-y-12">
          <h2 className="text-4xl font-bold font-serif text-white text-center">The 16 Leadership Habits</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Object.entries(HABITS_DATA).map(([key, pillar]) => (
              <div key={key} className="bg-[#1E293B] p-6 rounded-lg border-l-4" style={{ borderColor: pillar.color }}>
                <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: pillar.color }}></div>
                  {pillar.pillarName}
                </h3>
                <ul className="space-y-2">
                  {pillar.habits.map(habit => (
                    <li key={habit.id} className="text-sm text-gray-400">
                      {habit.id}. {habit.name}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For Whom */}
      <section className="py-20 px-4 bg-[#0F172A]">
        <div className="max-w-5xl mx-auto space-y-12">
          <h2 className="text-4xl font-bold font-serif text-white text-center">For Whom is This Assessment?</h2>
          <div className="grid md:grid-cols-2 gap-8">
            {[
              { role: 'Operations Managers', desc: 'Who lead manufacturing or supply chain teams.' },
              { role: 'Team Leaders', desc: 'Who want to understand their leadership impact.' },
              { role: 'Senior Leaders', desc: 'Who are building organisational culture change.' },
              { role: 'Lean Practitioners', desc: 'Who want to deepen habit-based leadership.' },
              { role: 'HR & Development Professionals', desc: 'Who are designing leadership programmes.' },
              { role: 'Anyone Seeking Growth', desc: 'Who knows leadership starts with self-awareness.' }
            ].map((item, idx) => (
              <div key={idx} className="flex gap-4">
                <CheckCircle className="text-[#10B981] flex-shrink-0 mt-1" size={24} />
                <div>
                  <h4 className="font-bold text-white mb-1">{item.role}</h4>
                  <p className="text-gray-400 text-sm">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why This Assessment */}
      <section className="py-20 px-4 bg-gradient-to-br from-[#1E293B] to-[#0F172A]">
        <div className="max-w-5xl mx-auto space-y-12">
          <h2 className="text-4xl font-bold font-serif text-white text-center">Why Take This Assessment?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: TrendingUp, title: 'Know Your Baseline', desc: 'See exactly where you stand on all 16 habits.' },
              { icon: Zap, title: 'Get Insights', desc: 'Understand your strengths and growth opportunities.' },
              { icon: Award, title: 'Get Direction', desc: 'Receive a personalized 30-day action plan.' }
            ].map((item, idx) => (
              <div key={idx} className="bg-[#1E293B] p-8 rounded-lg border-t-4 border-[#F59E0B] text-center">
                <item.icon className="mx-auto text-[#F59E0B] mb-4" size={32} />
                <h3 className="font-bold text-white mb-2 text-lg">{item.title}</h3>
                <p className="text-gray-400 text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Book */}
      <section className="py-20 px-4 bg-[#0F172A]">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="rounded-lg overflow-hidden shadow-2xl border-4 border-[#F59E0B]">
              <img src={IMAGES.BOOK_COVER} alt="Genba Ikigai: Leading to Serve" className="w-full h-auto" />
            </div>
            <div className="space-y-6">
              <h2 className="text-4xl font-bold font-serif text-white">Genba Ikigai — Leading to Serve</h2>
              <p className="text-lg text-gray-300 leading-relaxed">
                Mark Forkun's definitive guide to transforming leadership through the 16 core habits that drive organisational change.
              </p>
              <p className="text-lg text-gray-300 leading-relaxed">
                Drawing on 45 years of Genba experience, this book provides frameworks, case studies, and practical exercises for leaders who want to move beyond theory into daily practice.
              </p>
              <a
                href="https://mybook.to/MarkForkun-GenbaIkigai"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#F59E0B] text-[#0F172A] font-bold rounded-lg hover:bg-[#FCD34D] transition-all"
              >
                Get the Book
                <ArrowRight size={18} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Course Coming Soon */}
      <section className="py-20 px-4 bg-gradient-to-br from-[#1E293B] to-[#0F172A]">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="bg-gradient-to-r from-[#F59E0B] to-[#FCD34D] rounded-lg p-12 text-center space-y-6">
            <h2 className="text-4xl font-bold font-serif text-[#0F172A]">Genba Ikigai Foundations</h2>
            <p className="text-lg font-semibold text-[#0F172A]">The Complete Online Course</p>
            <p className="text-[#0F172A] max-w-2xl mx-auto">
              Master the 16 habits through 4 modules. Video lessons, interactive case studies, and a companion app for daily practice.
            </p>
            {/* ConvertKit Form */}
            <div className="max-w-xl mx-auto">
              <script src="https://f.convertkit.com/ckjs/ck.5.js"></script>
              <form action="https://app.kit.com/forms/9423114/subscriptions" className="seva-form formkit-form" method="post" data-sv-form="9423114" data-uid="16d45c5700" data-format="inline" data-version="5" data-options='{"settings":{"after_subscribe":{"action":"redirect","success_message":"Success! Now check your email to confirm your subscription.","redirect_url":"https://genba.kaizenacademy.education/course/thankyou/"},"analytics":{"google":null,"fathom":null,"facebook":null,"segment":null,"pinterest":null,"sparkloop":null,"googletagmanager":null},"modal":{"trigger":"timer","scroll_percentage":null,"timer":5,"devices":"all","show_once_every":15},"powered_by":{"show":false},"recaptcha":{"enabled":false},"return_visitor":{"action":"show","custom_content":""},"slide_in":{"display_in":"bottom_right","trigger":"timer","scroll_percentage":null,"timer":5,"devices":"all","show_once_every":15},"sticky_bar":{"display_in":"top","trigger":"timer","scroll_percentage":null,"timer":5,"devices":"all","show_once_every":15}},"version":"5"}'>
                <div data-style="full" className="bg-[#0F172A] rounded-lg p-6">
                  <div data-element="column" className="formkit-column">
                    <div className="formkit-header mb-4">
                      <h3 className="text-xl font-bold text-white">Join the Waitlist</h3>
                    </div>
                    <input className="formkit-input w-full px-4 py-3 rounded-lg mb-3 bg-[#1E293B] text-white border border-[#F59E0B]/30 focus:border-[#F59E0B] focus:outline-none" name="email_address" aria-label="Email Address" placeholder="Enter your email" required type="email" />
                    <button data-element="submit" className="formkit-submit w-full px-6 py-3 bg-[#F59E0B] text-[#0F172A] font-bold rounded-lg hover:bg-[#FCD34D] transition-all">
                      <span>Join Waitlist</span>
                    </button>
                    <p className="formkit-disclaimer text-xs text-gray-400 mt-3">Be first to know when enrollment opens.</p>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section className="py-16 px-4 bg-[#0F172A] border-t border-[#F59E0B] border-opacity-20 text-center">
        <h2 className="text-3xl font-bold font-serif text-white mb-6">Ready to Know Your Habits?</h2>
        <button
          onClick={onStartAssessment}
          className="inline-flex items-center gap-2 px-8 py-4 bg-[#F59E0B] text-[#0F172A] font-bold text-lg rounded-lg hover:bg-[#FCD34D] transition-all transform hover:scale-105 shadow-lg"
        >
          Start Your Assessment
          <ArrowRight size={20} />
        </button>
      </section>
    </div>
  );
};

// Assessment Page
const AssessmentPage = ({ onComplete }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [responses, setResponses] = useState({});
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [preferredSolution, setPreferredSolution] = useState('');
  const [company, setCompany] = useState('');
  const [country, setCountry] = useState('');
  const [teamSize, setTeamSize] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleResponse = (score) => {
    setResponses({
      ...responses,
      [ASSESSMENT_QUESTIONS[currentQuestion].id]: score
    });

    if (currentQuestion < ASSESSMENT_QUESTIONS.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      setShowForm(true);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !preferredSolution) return;
    if (preferredSolution === 'corporate' && (!company || !country || !teamSize)) return;

    setSubmitting(true);
    try {
      const { habitScores, pillarScores, overallScore } = calculateScores(responses);
      const profiling = {
        preferredSolution,
        company: preferredSolution === 'corporate' ? company : '',
        country: preferredSolution === 'corporate' ? country : '',
        teamSize: preferredSolution === 'corporate' ? teamSize : ''
      };

      // Save assessment to Firestore
      const saveResult = await api.saveAssessment({
        name,
        email,
        responses,
        habitScores,
        pillarScores,
        overallScore,
        profiling
      });

      // Send results email
      await api.sendAssessmentEmail({
        name,
        email,
        overallScore,
        habitScores,
        pillarScores,
        profiling,
        assessmentId: saveResult.assessmentId
      });

      onComplete({ habitScores, pillarScores, overallScore, name, email, profiling, assessmentId: saveResult.assessmentId });
    } catch (error) {
      console.error('Error submitting assessment:', error);
      alert('There was an error saving your assessment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const progress = ((currentQuestion + 1) / ASSESSMENT_QUESTIONS.length) * 100;
  const question = ASSESSMENT_QUESTIONS[currentQuestion];

  if (showForm) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0F172A] to-[#1E293B] px-4 py-20 flex items-center justify-center">
        <div className="w-full max-w-md space-y-8 animate-fadeIn">
          <div className="text-center space-y-4">
            <CheckCircle className="mx-auto text-[#10B981]" size={48} />
            <h2 className="text-3xl font-bold font-serif text-white">One More Step</h2>
            <p className="text-gray-400">Provide your details to receive your personalized report.</p>
          </div>

          <form onSubmit={handleSubmit} className="bg-[#1E293B] p-8 rounded-lg space-y-6">
            <div>
              <label className="block text-white font-semibold mb-3">Are you interested in this for yourself or for your organisation? *</label>
              <div className="space-y-2">
                <label className="flex items-center gap-3 p-3 rounded-lg bg-[#0F172A] border border-[#334155] cursor-pointer hover:border-[#F59E0B] transition-colors">
                  <input
                    type="radio"
                    name="preferredSolution"
                    value="individual"
                    checked={preferredSolution === 'individual'}
                    onChange={(e) => setPreferredSolution(e.target.value)}
                    className="w-4 h-4 text-[#F59E0B] focus:ring-[#F59E0B]"
                    required
                  />
                  <span className="text-white">For myself — I want to train and grow my own leadership</span>
                </label>
                <label className="flex items-center gap-3 p-3 rounded-lg bg-[#0F172A] border border-[#334155] cursor-pointer hover:border-[#F59E0B] transition-colors">
                  <input
                    type="radio"
                    name="preferredSolution"
                    value="corporate"
                    checked={preferredSolution === 'corporate'}
                    onChange={(e) => setPreferredSolution(e.target.value)}
                    className="w-4 h-4 text-[#F59E0B] focus:ring-[#F59E0B]"
                    required
                  />
                  <span className="text-white">For my organisation — I want to train or guide my team</span>
                </label>
              </div>
            </div>

            {preferredSolution === 'corporate' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-white font-semibold mb-2">Company *</label>
                  <input
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg bg-[#0F172A] text-white border border-[#334155] focus:border-[#F59E0B] focus:outline-none transition-colors"
                    placeholder="Your organisation"
                    required
                  />
                </div>
                <div>
                  <label className="block text-white font-semibold mb-2">Country *</label>
                  <input
                    type="text"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg bg-[#0F172A] text-white border border-[#334155] focus:border-[#F59E0B] focus:outline-none transition-colors"
                    placeholder="Country"
                    required
                  />
                </div>
                <div>
                  <label className="block text-white font-semibold mb-2">Team size to be trained *</label>
                  <select
                    value={teamSize}
                    onChange={(e) => setTeamSize(e.target.value)}
                    className="w-full px-4 py-3 rounded-lg bg-[#0F172A] text-white border border-[#334155] focus:border-[#F59E0B] focus:outline-none transition-colors"
                    required
                  >
                    <option value="">Select a range</option>
                    <option value="1-10">1–10</option>
                    <option value="10-20">10–20</option>
                    <option value="20+">20+</option>
                  </select>
                </div>
              </div>
            )}

            <div>
              <label className="block text-white font-semibold mb-2">Full Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-[#0F172A] text-white border border-[#334155] focus:border-[#F59E0B] focus:outline-none transition-colors"
                placeholder="Your name"
                required
              />
            </div>

            <div>
              <label className="block text-white font-semibold mb-2">Email Address *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg bg-[#0F172A] text-white border border-[#334155] focus:border-[#F59E0B] focus:outline-none transition-colors"
                placeholder="your@email.com"
                required
              />
            </div>

            <p className="text-xs text-gray-500">
              Your results will be emailed to you and accessible via this form. We respect your privacy.
            </p>

            <button
              type="submit"
              disabled={submitting}
              className="w-full px-6 py-3 bg-[#F59E0B] text-[#0F172A] font-bold rounded-lg hover:bg-[#FCD34D] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {submitting ? 'Processing...' : 'Get My Results'}
              <ArrowRight size={18} />
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F172A] to-[#1E293B] px-4 py-20">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-gray-400 text-sm">
            <span>Question {currentQuestion + 1} of {ASSESSMENT_QUESTIONS.length}</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="w-full bg-[#334155] rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-[#F59E0B] to-[#FCD34D] h-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-[#1E293B] p-8 md:p-12 rounded-lg space-y-8 animate-fadeIn border border-[#334155]">
          <div>
            <p className="text-sm font-semibold text-[#F59E0B] mb-2">HABIT {question.id}</p>
            <h2 className="text-2xl md:text-3xl font-bold font-serif text-white leading-relaxed">
              {question.text}
            </h2>
          </div>

          {/* Scale */}
          <div className="space-y-4">
            <p className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Rate Yourself (1-5)</p>
            <div className="grid grid-cols-5 gap-3">
              {[1, 2, 3, 4, 5].map((score) => (
                <button
                  key={score}
                  onClick={() => handleResponse(score)}
                  className={`py-4 px-3 rounded-lg font-bold transition-all transform hover:scale-105 ${
                    responses[question.id] === score
                      ? 'bg-[#F59E0B] text-[#0F172A] shadow-lg'
                      : 'bg-[#0F172A] text-gray-400 border border-[#334155] hover:border-[#F59E0B]'
                  }`}
                >
                  {score}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-5 gap-3 text-center text-xs text-gray-500">
              <span>Very Low</span>
              <span></span>
              <span>Neutral</span>
              <span></span>
              <span>Very High</span>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex gap-4">
          <button
            onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
            disabled={currentQuestion === 0}
            className="flex-1 px-6 py-3 bg-[#334155] text-white font-semibold rounded-lg hover:bg-[#475569] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <button
            onClick={() => handleResponse(responses[question.id])}
            disabled={!responses[question.id]}
            className="flex-1 px-6 py-3 bg-[#F59E0B] text-[#0F172A] font-semibold rounded-lg hover:bg-[#FCD34D] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

// Results Page
const ResultsPage = ({ results, onRetake, onDownload }) => {
  const { habitScores, pillarScores, overallScore, name, profiling } = results;
  const interpretation = getScoreInterpretation(overallScore);
  const [emailStatus, setEmailStatus] = useState(null);

  const radarData = Object.entries(HABITS_DATA).map(([key, pillar]) => {
    const shortNames = {
      leading_self: 'Self',
      leading_others: 'Others',
      leading_problem_solving: 'Problem',
      leading_culture_change: 'Culture'
    };
    return {
      name: shortNames[key] || pillar.pillarName.split(' ')[0],
      value: pillarScores[key] || 0,
      fullName: pillar.pillarName
    };
  });

  const pillars = Object.entries(pillarScores).map(([key, score]) => ({
    key,
    name: HABITS_DATA[key].pillarName,
    score
  }));
  const strongestPillar = pillars.reduce((a, b) => a.score > b.score ? a : b);
  const growthPillar = pillars.reduce((a, b) => a.score < b.score ? a : b);

  const handleEmailResults = async () => {
    setEmailStatus({ type: 'loading' });
    try {
      await api.sendAssessmentEmail({
        name: results.name,
        email: results.email,
        overallScore: results.overallScore,
        habitScores: results.habitScores,
        pillarScores: results.pillarScores,
        profiling: results.profiling,
        assessmentId: results.assessmentId
      });
      setEmailStatus({ type: 'success' });
    } catch (error) {
      console.error('Email results error:', error);
      setEmailStatus({ type: 'error' });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F172A] to-[#1E293B] px-4 py-20">
      <div className="max-w-6xl mx-auto space-y-12 animate-fadeIn">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold font-serif text-white">
            Your Genba Ikigai Profile
          </h1>
          <p className="text-xl text-gray-400">
            {name}, here's what your assessment reveals about your leadership habits.
          </p>
        </div>

        {/* Overall Score */}
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-[#1E293B] p-8 rounded-lg border-l-4" style={{ borderColor: interpretation.color }}>
            <p className="text-gray-400 text-sm uppercase tracking-widest mb-2">Overall Genba Ikigai Score</p>
            <div className="flex items-end gap-4 mb-6">
              <h2 className="text-6xl font-bold font-serif text-white">{overallScore}</h2>
              <p className="text-2xl font-bold text-gray-400 mb-2">/5.0</p>
            </div>
            <div>
              <p className="text-gray-300 text-sm leading-relaxed">
                {interpretation.advice}
              </p>
            </div>
          </div>

          {/* Spider Chart */}
          <div className="bg-[#1E293B] p-8 rounded-lg flex items-center justify-center">
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={radarData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                <PolarRadiusAxis angle={90} domain={[0, 5]} tick={{ fill: '#64748B', fontSize: 11 }} />
                <Radar name="Score" dataKey="value" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.5} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pillar Breakdown */}
        <div>
          <h3 className="text-2xl font-bold font-serif text-white mb-6">Your Four Pillars</h3>
          <div className="grid md:grid-cols-2 gap-6">
            {pillars.map(pillar => (
              <div key={pillar.key} className="bg-[#1E293B] p-6 rounded-lg border-t-4" style={{ borderColor: HABITS_DATA[pillar.key].color }}>
                <h4 className="font-bold text-white mb-3">{pillar.name}</h4>
                <div className="flex items-end gap-3 mb-4">
                  <span className="text-4xl font-bold text-white">{pillar.score}</span>
                  <span className="text-gray-400">/5.0</span>
                </div>
                <div className="space-y-2">
                  {HABITS_DATA[pillar.key].habits.map(habit => (
                    <div key={habit.id} className="flex justify-between items-center text-sm">
                      <span className="text-gray-400">{habit.name}</span>
                      <span className="font-semibold text-white">{habitScores[habit.id] || 0}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Strengths & Growth */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-[#065F46] to-[#0D2418] p-8 rounded-lg border-l-4 border-[#10B981]">
            <h3 className="font-bold text-[#6EE7B7] uppercase tracking-widest text-sm mb-3">Your Strength</h3>
            <p className="text-lg font-semibold text-white mb-2">{strongestPillar.name}</p>
            <p className="text-[#6EE7B7] text-sm leading-relaxed">
              You've demonstrated solid practice here. Build on this foundation by helping others master these habits.
            </p>
          </div>

          <div className="bg-gradient-to-br from-[#1E3A8A] to-[#1a2744] p-8 rounded-lg border-l-4 border-[#3B82F6]">
            <h3 className="font-bold text-[#60A5FA] uppercase tracking-widest text-sm mb-3">Your Opportunity</h3>
            <p className="text-lg font-semibold text-white mb-2">{growthPillar.name}</p>
            <p className="text-[#60A5FA] text-sm leading-relaxed">
              This is your biggest growth opportunity. Commit 30 days of focused practice and you'll see transformation.
            </p>
          </div>
        </div>

        {/* 30-Day Action Plan */}
        <div className="bg-[#1E293B] p-8 rounded-lg space-y-6 border border-[#F59E0B] border-opacity-20">
          <h3 className="text-2xl font-bold font-serif text-white">Your 30-Day Action Plan</h3>
          <div className="grid md:grid-cols-4 gap-4">
            {['Week 1: Understand', 'Week 2: Observe', 'Week 3: Practice', 'Week 4: Reflect'].map((week, idx) => (
              <div key={idx} className="bg-[#0F172A] p-4 rounded-lg border-l-4 border-[#F59E0B]">
                <p className="font-bold text-[#F59E0B] text-sm mb-2">{week.split(':')[0]}</p>
                <p className="text-gray-400 text-sm">{week.split(': ')[1]} your chosen habit.</p>
              </div>
            ))}
          </div>
        </div>

        {/* Mark's Quote */}
        <div className="bg-gradient-to-r from-[#F59E0B] to-[#FCD34D] rounded-lg p-8 text-center">
          <p className="text-lg font-serif text-[#0F172A] italic">
            "Habit is not born of knowledge. It is born of repetition and truth. You cannot think your way to a new habit. You must walk your way to it."
          </p>
          <p className="text-sm font-semibold text-[#0F172A] mt-4">— Mark Forkun</p>
        </div>

        {(profiling?.preferredSolution || 'individual') === 'individual' ? (
          <div className="bg-[#1E293B] p-8 rounded-lg border border-[#F59E0B] border-opacity-30 text-center space-y-4">
            <h3 className="text-2xl font-bold font-serif text-white">Ready for the Full Journey?</h3>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Take Genba Ikigai Foundations and master all 16 habits through video lessons, interactive case studies, and daily practice.
            </p>
            <a
              href="https://genba.kaizenacademy.education/course/"
              className="inline-flex items-center gap-2 px-8 py-3 bg-[#F59E0B] text-[#0F172A] font-bold rounded-lg hover:bg-[#FCD34D] transition-all"
            >
              Enrol in the Course
              <ArrowRight size={18} />
            </a>
          </div>
        ) : (
          <div className="bg-[#1E293B] p-8 rounded-lg border border-[#F59E0B] border-opacity-30 text-center space-y-4">
            <h3 className="text-2xl font-bold font-serif text-white">We Will Reach Out to You</h3>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Thank you for your interest in bringing Genba Ikigai to your organisation. We will contact you shortly to discuss your team.
            </p>
          </div>
        )}

        {/* Download & Share */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <button
            onClick={onDownload}
            className="flex items-center gap-2 px-6 py-3 bg-[#10B981] text-white font-bold rounded-lg hover:bg-emerald-600 transition-all"
          >
            <Download size={18} />
            Download PDF
          </button>
          <button
            onClick={handleEmailResults}
            disabled={emailStatus?.type === 'loading'}
            className={`flex items-center gap-2 px-6 py-3 text-white font-bold rounded-lg transition-all ${
              emailStatus?.type === 'loading'
                ? 'bg-blue-400 cursor-not-allowed'
                : 'bg-[#3B82F6] hover:bg-blue-600'
            }`}
          >
            <Mail size={18} />
            {emailStatus?.type === 'loading' ? 'Sending...' : 'Email Results'}
          </button>
          <button className="flex items-center gap-2 px-6 py-3 border-2 border-[#F59E0B] text-[#F59E0B] font-bold rounded-lg hover:bg-[#F59E0B] hover:text-[#0F172A] transition-all">
            <Share2 size={18} />
            Share
          </button>
        </div>

        {emailStatus && (
          <div className="text-center">
            {emailStatus.type === 'success' && (
              <p className="text-emerald-400 font-medium">Your results have been emailed to you. Please check your inbox.</p>
            )}
            {emailStatus.type === 'error' && (
              <p className="text-red-400 font-medium">We couldn't send your results right now. Please try again in a moment.</p>
            )}
          </div>
        )}

        {/* Retake */}
        <div className="text-center">
          <button
            onClick={onRetake}
            className="text-[#F59E0B] font-semibold hover:text-[#FCD34D] transition-colors"
          >
            ← Take Assessment Again
          </button>
          <p className="text-sm text-gray-500 mt-2">Retake every 30 days to track your growth.</p>
        </div>
      </div>
    </div>
  );
};

// ==================== MAIN APP ====================

export default function App() {
  const [currentPage, setCurrentPage] = useState('landing');
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const view = params.get('view');
    const assessmentId = params.get('assessmentId');
    const email = params.get('email');

    if (view === 'results' && assessmentId && email) {
      api.getAssessmentResults({ assessmentId, email })
        .then((res) => {
          setResults({ ...res.data, assessmentId, email });
          setCurrentPage('results');
        })
        .catch((err) => {
          console.error('Failed to load saved results:', err);
          setCurrentPage('landing');
        })
        .finally(() => setIsLoading(false));
    } else {
      setIsLoading(false);
    }
  }, []);

  const handleStartAssessment = () => {
    setCurrentPage('assessment');
  };

  const handleAssessmentComplete = (data) => {
    setResults(data);
    setCurrentPage('results');
  };

  const handleRetake = () => {
    setCurrentPage('assessment');
    setResults(null);
  };

  const handleDownload = async () => {
    if (!results) return;
    
    const { jsPDF } = await import('jspdf');
    const doc = new jsPDF();
    
    // Header
    doc.setFillColor(245, 158, 11);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(15, 23, 42);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('Genba Ikigai Assessment', 105, 25, { align: 'center' });
    
    // User info
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'normal');
    doc.text(`Name: ${results.name || 'N/A'}`, 20, 55);
    doc.text(`Email: ${results.email || 'N/A'}`, 20, 65);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 75);
    const pathLabel = results.profiling?.preferredSolution === 'corporate' ? 'For my organisation' : 'For myself';
    doc.text(`Path: ${pathLabel}`, 20, 83);
    if (results.profiling?.preferredSolution === 'corporate') {
      doc.text(`Company: ${results.profiling.company || 'N/A'}`, 20, 91);
      doc.text(`Country: ${results.profiling.country || 'N/A'}`, 20, 99);
      doc.text(`Team size: ${results.profiling.teamSize || 'N/A'}`, 20, 107);
    }

    // Overall Score
    doc.setFillColor(240, 240, 240);
    doc.roundedRect(20, 120, 170, 40, 5, 5, 'F');
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text('OVERALL SCORE', 105, 135, { align: 'center' });
    doc.setFontSize(32);
    doc.setTextColor(245, 158, 11);
    doc.setFont('helvetica', 'bold');
    doc.text(`${results.overallScore}/5.0`, 105, 150, { align: 'center' });
    
    // Pillar Scores
    doc.setFontSize(16);
    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.text('Pillar Scores', 20, 175);

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(0, 0, 0);

    let y = 190;
    Object.entries(results.pillarScores || {}).forEach(([key, score]) => {
      const pillarName = HABITS_DATA[key]?.pillarName || key;
      doc.text(`${pillarName}:`, 25, y);
      doc.text(`${score}/5.0`, 180, y, { align: 'right' });
      y += 12;
    });
    
    // Quote
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.setFont('helvetica', 'italic');
    doc.text('"Habit is not born of knowledge. It is born of repetition and truth."', 105, 270, { align: 'center' });
    doc.text('— Mark Forkun', 105, 280, { align: 'center' });
    
    doc.save(`genba-ikigai-assessment-${results.name || 'results'}.pdf`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center">
        <div className="text-[#F59E0B] font-bold animate-pulse">Loading your results...</div>
      </div>
    );
  }

  return (
    <div className="w-full bg-[#0F172A] text-white font-sans">
      {currentPage === 'landing' && <LandingPage onStartAssessment={handleStartAssessment} />}
      {currentPage === 'assessment' && <AssessmentPage onComplete={handleAssessmentComplete} />}
      {currentPage === 'results' && results && (
        <ResultsPage results={results} onRetake={handleRetake} onDownload={handleDownload} />
      )}
    </div>
  );
}

/* Tailwind CSS Animation Utilities (add to tailwind config)
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fadeIn {
  animation: fadeIn 0.6s ease-out;
}
*/
