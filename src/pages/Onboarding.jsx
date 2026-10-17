import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import SarahAvatar from '../components/avatars/SarahAvatar';
import KenjiAvatar from '../components/avatars/KenjiAvatar';
import GIAssessment from '../components/GIAssessment';

const TOTAL_STEPS = 6;

// ─── Step progress dots ───────────────────────────────────────────────────────
function StepDots({ current, total }) {
  return (
    <div className="flex justify-center gap-2 mb-8">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`rounded-full transition-all duration-300 ${
            i + 1 === current
              ? 'w-6 h-2 bg-gi-gold'
              : i + 1 < current
              ? 'w-2 h-2 bg-gi-gold opacity-50'
              : 'w-2 h-2 bg-gi-mist opacity-40'
          }`}
        />
      ))}
    </div>
  );
}

// ─── Slider ───────────────────────────────────────────────────────────────────
function LabelledSlider({ label, value, onChange }) {
  return (
    <div className="mb-6">
      <div className="flex justify-between items-start mb-3">
        <p className="text-gi-white text-sm leading-relaxed flex-1 pr-4">{label}</p>
        <span className="text-gi-gold font-light text-2xl w-8 text-right flex-shrink-0">{value}</span>
      </div>
      <input
        type="range"
        min={1}
        max={10}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-1 appearance-none rounded-full cursor-pointer"
        style={{
          background: `linear-gradient(to right, #FFD559 0%, #FFD559 ${(value - 1) / 9 * 100}%, #4A6478 ${(value - 1) / 9 * 100}%, #4A6478 100%)`,
          outline: 'none',
        }}
      />
      <div className="flex justify-between text-gi-mist text-xs mt-1">
        <span>Not at all</span>
        <span>Completely</span>
      </div>
    </div>
  );
}

// ─── SVG Icons ────────────────────────────────────────────────────────────────
const PracticeIcon = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="16" cy="13" r="7" stroke="#FFD559" strokeWidth="1.5" fill="none"/>
    <path d="M12 13c0-2.2 1.8-4 4-4" stroke="#FFD559" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M14 20v3M18 20v3" stroke="#FFD559" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M13 23h6" stroke="#FFD559" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

const CaseStudyIcon = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="6" y="8" width="12" height="9" rx="2" stroke="#FFD559" strokeWidth="1.5" fill="none"/>
    <path d="M9 11h6M9 14h4" stroke="#FFD559" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M18 11h2" stroke="#4A6478" strokeWidth="1.5" strokeLinecap="round"/>
    <rect x="14" y="15" width="12" height="9" rx="2" stroke="#7A9BB0" strokeWidth="1.5" fill="none"/>
    <path d="M17 18h6M17 21h4" stroke="#7A9BB0" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

const SummaryIcon = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="7" y="6" width="18" height="20" rx="2" stroke="#FFD559" strokeWidth="1.5" fill="none"/>
    <path d="M11 12h10M11 16h10M11 20h6" stroke="#FFD559" strokeWidth="1.5" strokeLinecap="round"/>
    <circle cx="24" cy="24" r="5" fill="#1C2B3A" stroke="#FFD559" strokeWidth="1.5"/>
    <path d="M22 24l1.5 1.5L26 22" stroke="#FFD559" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const JournalIcon = () => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="8" y="6" width="24" height="28" rx="3" stroke="#FFD559" strokeWidth="1.5" fill="none"/>
    <path d="M8 12h4M8 20h4M8 28h4" stroke="#FFD559" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M15 13h13M15 17h13M15 21h10M15 25h8" stroke="#7A9BB0" strokeWidth="1.5" strokeLinecap="round"/>
  </svg>
);

const AssessmentIcon = () => (
  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="24" cy="24" r="18" stroke="#FFD559" strokeWidth="1.5" fill="none" opacity="0.3"/>
    <circle cx="24" cy="24" r="12" stroke="#FFD559" strokeWidth="1.5" fill="none" opacity="0.5"/>
    <circle cx="24" cy="24" r="6" stroke="#FFD559" strokeWidth="1.5" fill="none"/>
    <circle cx="24" cy="24" r="2" fill="#FFD559"/>
    <path d="M24 6v4M24 38v4M6 24h4M38 24h4" stroke="#FFD559" strokeWidth="1.5" strokeLinecap="round" opacity="0.4"/>
  </svg>
);

// ─── Main Onboarding ──────────────────────────────────────────────────────────
export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [, setSkipped] = useState(false);

  const { currentUser, updateUserProfile } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser?.onboardingComplete) {
      navigate('/home');
    }
  }, [currentUser, navigate]);

  const handleSkipBaseline = () => {
    setSkipped(true);
    setStep(3);
  };

  const handleFinish = async () => {
    setSaving(true);
    try {
      await updateUserProfile(currentUser.uid, { onboardingComplete: true });
    } catch (err) {
      console.error('Error completing onboarding:', err);
    } finally {
      setSaving(false);
      navigate('/home?firstVisit=true');
    }
  };

  // ── Step 1: Welcome ───────────────────────────────────────────────────────
  const renderStep1 = () => (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center">
      <StepDots current={1} total={TOTAL_STEPS} />

      <div className="mb-10">
        <div className="w-16 h-px bg-gi-gold mx-auto mb-8 opacity-60" />
        <h1 className="text-4xl font-light text-gi-white tracking-wide leading-tight mb-4">
          Welcome to your<br />Genba Ikigai journey.
        </h1>
        <div className="w-16 h-px bg-gi-gold mx-auto mt-8 mb-8 opacity-60" />
        <p className="text-gi-horizon text-lg leading-relaxed max-w-xs mx-auto">
          You've just watched the Introduction.<br />Now we go deeper.
        </p>
      </div>

      <button
        onClick={() => setStep(2)}
        className="bg-gi-gold text-gi-deep font-semibold px-10 py-4 rounded-gi hover:opacity-90 transition-opacity"
      >
        Let's begin
      </button>
    </div>
  );

  // ── Step 2: Baseline assessment — full 20-question Habits Assessment ───────
  const renderStep2 = () => (
    <div className="flex flex-col min-h-screen px-6 py-10">
      <StepDots current={2} total={TOTAL_STEPS} />

      <div className="flex items-start gap-4 mb-8">
        <div className="flex-shrink-0 mt-1">
          <AssessmentIcon />
        </div>
        <div>
          <h2 className="text-2xl font-light text-gi-white tracking-wide mb-2">
            Before you begin — your baseline assessment.
          </h2>
          <p className="text-gi-horizon text-sm leading-relaxed">
            Rate yourself across the 16 habits and four pillars. We'll save this as your
            baseline and revisit it at the end of the programme.
          </p>
        </div>
      </div>

      <div className="flex-1">
        {/* Full Genba Ikigai Habits Assessment (20 questions). On submit it
            saves to Firestore and advances to the next onboarding step. */}
        <GIAssessment forceForm onComplete={() => setStep(3)} />
      </div>

      <div className="pt-4">
        <button
          onClick={handleSkipBaseline}
          className="w-full text-gi-horizon text-sm py-3 hover:text-gi-white transition-colors"
        >
          Skip for now
        </button>
      </div>
    </div>
  );

  // ── Step 3: How each module works (3 parts) ───────────────────────────────
  const renderStep3 = () => (
    <div className="flex flex-col min-h-screen px-6 py-10">
      <StepDots current={3} total={TOTAL_STEPS} />

      <div className="mb-8">
        <h2 className="text-2xl font-light text-gi-white tracking-wide mb-2">
          How each module works.
        </h2>
        <p className="text-gi-horizon text-sm">Every module has three parts — in this order.</p>
      </div>

      <div className="flex-1 flex flex-col gap-4">
        {/* Part 1 */}
        <div className="gi-card p-6">
          <div className="flex items-center gap-4 mb-3">
            <div className="w-8 h-8 rounded-full bg-gi-mist/20 flex items-center justify-center flex-shrink-0">
              <span className="text-gi-gold text-xs font-semibold">01</span>
            </div>
            <PracticeIcon />
            <div>
              <p className="text-gi-white font-medium">Reflection &amp; Practice</p>
              <p className="text-gi-horizon text-xs">Habit prompts and daily exercises</p>
            </div>
          </div>
          <p className="text-gi-horizon text-sm leading-relaxed pl-[calc(2rem+2rem+1rem)]">
            Short prompts connect the module's habit to your real work. You reflect, rate yourself, and log a daily practice.
          </p>
        </div>

        {/* Part 2 */}
        <div className="gi-card p-6">
          <div className="flex items-center gap-4 mb-3">
            <div className="w-8 h-8 rounded-full bg-gi-mist/20 flex items-center justify-center flex-shrink-0">
              <span className="text-gi-gold text-xs font-semibold">02</span>
            </div>
            <CaseStudyIcon />
            <div>
              <p className="text-gi-white font-medium">Case Study</p>
              <p className="text-gi-horizon text-xs">Follow Sarah &amp; Kenji across each chapter</p>
            </div>
          </div>
          <p className="text-gi-horizon text-sm leading-relaxed pl-[calc(2rem+2rem+1rem)]">
            An unfolding story in three acts. Stop-and-think moments invite you to reflect before reading on.
          </p>
        </div>

        {/* Part 3 */}
        <div className="gi-card p-6">
          <div className="flex items-center gap-4 mb-3">
            <div className="w-8 h-8 rounded-full bg-gi-mist/20 flex items-center justify-center flex-shrink-0">
              <span className="text-gi-gold text-xs font-semibold">03</span>
            </div>
            <SummaryIcon />
            <div>
              <p className="text-gi-white font-medium">Module Summary</p>
              <p className="text-gi-horizon text-xs">Key takeaways and your next step</p>
            </div>
          </div>
          <p className="text-gi-horizon text-sm leading-relaxed pl-[calc(2rem+2rem+1rem)]">
            Consolidates what you learned and marks the module complete, unlocking the next one.
          </p>
        </div>
      </div>

      <div className="pt-8">
        <button
          onClick={() => setStep(4)}
          className="w-full bg-gi-gold text-gi-deep font-semibold py-4 rounded-gi hover:opacity-90 transition-opacity"
        >
          Got it
        </button>
      </div>
    </div>
  );

  // ── Step 4: Journal as your hub ───────────────────────────────────────────
  const renderStep4 = () => (
    <div className="flex flex-col min-h-screen px-6 py-10">
      <StepDots current={4} total={TOTAL_STEPS} />

      <div className="mb-8">
        <h2 className="text-2xl font-light text-gi-white tracking-wide mb-2">
          All your entries, one place.
        </h2>
        <p className="text-gi-horizon text-sm">Everything you write is saved to your Journal.</p>
      </div>

      <div className="flex-1 flex flex-col gap-5">
        {/* Journal card */}
        <div className="gi-card p-6 border border-gi-gold/20">
          <div className="flex items-center gap-4 mb-5">
            <JournalIcon />
            <div>
              <p className="text-gi-white font-semibold text-lg">Your Journal</p>
              <p className="text-gi-horizon text-sm">Your personal record of the whole journey</p>
            </div>
          </div>

          <div className="space-y-3">
            {[
              { label: 'Reflection & Practice answers', color: 'bg-gi-gold' },
              { label: 'Case study stop-and-think moments', color: 'bg-gi-horizon' },
              { label: 'Genba Ikigai moments from your work', color: 'bg-gi-mist' },
              { label: 'Baseline & reassessment snapshots', color: 'bg-gi-horizon' },
            ].map(({ label, color }) => (
              <div key={label} className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${color}`} />
                <p className="text-gi-white text-sm">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-gi-horizon text-sm leading-relaxed text-center px-4">
          The Journal tab is always accessible from the bottom nav. Your writing is private and stays with you.
        </p>
      </div>

      <div className="pt-8">
        <button
          onClick={() => setStep(5)}
          className="w-full bg-gi-gold text-gi-deep font-semibold py-4 rounded-gi hover:opacity-90 transition-opacity"
        >
          Got it
        </button>
      </div>
    </div>
  );

  // ── Step 5: Meet the characters ────────────────────────────────────────────
  const renderStep5 = () => (
    <div className="flex flex-col min-h-screen px-6 py-10">
      <StepDots current={5} total={TOTAL_STEPS} />

      <div className="mb-8">
        <h2 className="text-2xl font-light text-gi-white tracking-wide mb-2">
          Meet the characters.
        </h2>
        <p className="text-gi-horizon text-sm">
          You'll follow them across all five modules.
        </p>
      </div>

      <div className="flex-1 flex flex-col gap-5">
        <div className="gi-card p-6">
          <div className="flex items-center gap-5 mb-4">
            <SarahAvatar size={64} />
            <div>
              <p className="text-gi-white font-semibold text-xl">Sarah Chen</p>
              <p className="text-gi-horizon text-sm italic">Production Manager</p>
            </div>
          </div>
          <p className="text-gi-horizon text-sm leading-relaxed">
            Eight years in production management. Highly competent, deeply trusted, and quietly exhausted.
            She has built a team that depends on her for everything — and she is only now beginning to
            see what that cost.
          </p>
        </div>

        <div className="gi-card p-6">
          <div className="flex items-center gap-5 mb-4">
            <KenjiAvatar size={64} />
            <div>
              <p className="text-gi-white font-semibold text-xl">Kenji Tanaka</p>
              <p className="text-gi-horizon text-sm italic">Genba Coach</p>
            </div>
          </div>
          <p className="text-gi-horizon text-sm leading-relaxed">
            An external Genba coach with decades of experience walking production floors.
            He carries no slides and asks more than he answers. His questions surface what
            leaders already know — but haven't yet been willing to see.
          </p>
        </div>
      </div>

      <div className="pt-8">
        <button
          onClick={() => setStep(6)}
          className="w-full bg-gi-gold text-gi-deep font-semibold py-4 rounded-gi hover:opacity-90 transition-opacity"
        >
          Start Chapter 1
        </button>
      </div>
    </div>
  );

  // ── Step 6: Module path confirmation ──────────────────────────────────────
  const MODULES = [
    { id: 'introduction', label: 'Intro' },
    { id: 'leading-self', label: 'Self' },
    { id: 'leading-tribe', label: 'Tribe' },
    { id: 'problem-solving', label: 'Problem' },
    { id: 'culture-change', label: 'Culture' },
  ];

  const renderStep6 = () => (
    <div className="flex flex-col min-h-screen px-6 py-10">
      <StepDots current={6} total={TOTAL_STEPS} />

      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <p className="text-gi-horizon text-sm uppercase tracking-widest mb-6">You're starting with</p>
        <h2 className="text-3xl font-light text-gi-white tracking-wide mb-2">
          The Introduction Module
        </h2>
        <div className="w-12 h-px bg-gi-gold mx-auto my-6 opacity-60" />

        <div className="flex gap-2 mb-8 flex-wrap justify-center">
          {MODULES.map((m, i) => (
            <div
              key={m.id}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                i === 0
                  ? 'bg-gi-gold text-gi-deep'
                  : 'bg-gi-slate text-gi-mist border border-gi-mist/30'
              }`}
            >
              {i === 0 ? '→ ' : ''}{m.label}
            </div>
          ))}
        </div>

        {/* Module 3 parts reminder */}
        <div className="w-full gi-card p-5 text-left mb-6">
          <p className="text-gi-horizon text-xs uppercase tracking-widest mb-4 text-center">Each module contains</p>
          <div className="flex justify-around">
            <div className="flex flex-col items-center gap-2">
              <PracticeIcon />
              <p className="text-gi-white text-xs text-center leading-tight">Reflection<br />&amp; Practice</p>
            </div>
            <div className="flex items-center text-gi-mist text-lg">→</div>
            <div className="flex flex-col items-center gap-2">
              <CaseStudyIcon />
              <p className="text-gi-white text-xs text-center leading-tight">Case<br />Study</p>
            </div>
            <div className="flex items-center text-gi-mist text-lg">→</div>
            <div className="flex flex-col items-center gap-2">
              <SummaryIcon />
              <p className="text-gi-white text-xs text-center leading-tight">Module<br />Summary</p>
            </div>
          </div>
        </div>

        <p className="text-gi-horizon text-sm leading-relaxed max-w-xs">
          Complete each module to unlock the next chapter. Take your time.
        </p>
      </div>

      <div className="pt-4">
        <button
          onClick={handleFinish}
          disabled={saving}
          className="w-full bg-gi-gold text-gi-deep font-semibold py-4 rounded-gi hover:opacity-90 transition-opacity disabled:opacity-60"
        >
          {saving ? 'Setting up…' : 'Enter the app'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gi-deep">
      {step === 1 && renderStep1()}
      {step === 2 && renderStep2()}
      {step === 3 && renderStep3()}
      {step === 4 && renderStep4()}
      {step === 5 && renderStep5()}
      {step === 6 && renderStep6()}
    </div>
  );
}
