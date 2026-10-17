import React, { useState } from 'react';
import FinalExam from './FinalExam';
import { moduleSummaries } from '../data/moduleSummaries';

// ── Collapsible Card ────────────────────────────────────────────────────────
function Collapsible({ title, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ background: '#1C2B3A', border: '1px solid rgba(255,213,89,0.12)', borderRadius: 8, overflow: 'hidden', marginBottom: 12 }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%', padding: '14px 18px', display: 'flex', justifyContent: 'space-between',
          alignItems: 'center', background: open ? 'rgba(255,213,89,0.10)' : '#1C2B3A',
          borderBottom: open ? '2px solid #FFD559' : 'none', cursor: 'pointer',
          color: '#F4F7FA', fontSize: 14, fontWeight: 500, textAlign: 'left',
          transition: 'background 0.2s',
        }}
      >
        <span>{title}</span>
        <span style={{ color: '#FFD559', fontSize: 16, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.25s' }}>▼</span>
      </button>
      {open && (
        <div style={{ padding: '14px 18px', borderTop: '1px solid rgba(255,213,89,0.1)', color: '#CBD5E1', fontSize: 13, lineHeight: 1.8 }}>
          {children}
        </div>
      )}
    </div>
  );
}

// ── Shared sub-components ───────────────────────────────────────────────────
function SectionTitle({ children }) {
  return <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#FFD559', marginBottom: 10, paddingBottom: 6, borderBottom: '1px solid #2E4156' }}>{children}</p>;
}

function Quote({ children }) {
  return (
    <div style={{ borderLeft: '4px solid #FFD559', padding: '10px 14px', background: 'rgba(255,213,89,0.05)', borderRadius: '0 6px 6px 0', margin: '14px 0', fontStyle: 'italic', color: '#E2E8F0', fontSize: 14 }}>
      {children}
    </div>
  );
}

function AppCard({ label, children }) {
  return (
    <div style={{ background: 'rgba(74,179,160,0.08)', borderLeft: '4px solid #4AB3A0', borderRadius: '0 8px 8px 0', padding: '12px 16px', margin: '12px 0', fontSize: 13, color: '#6EE7B7' }}>
      <div style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', color: '#4AB3A0', marginBottom: 4, letterSpacing: '0.05em' }}>{label}</div>
      {children}
    </div>
  );
}

function Tip({ children }) {
  return (
    <div style={{ background: 'rgba(255,213,89,0.06)', borderLeft: '4px solid #FFD559', borderRadius: '0 6px 6px 0', padding: '10px 14px', fontSize: 12, color: '#FDE68A', margin: '12px 0' }}>
      {children}
    </div>
  );
}

function Checklist({ items }) {
  return (
    <ul style={{ listStyle: 'none', margin: '10px 0' }}>
      {items.map((item, i) => (
        <li key={i} style={{ paddingLeft: 24, position: 'relative', color: '#E2E8F0', fontSize: 13, paddingTop: 8, paddingBottom: 2 }}>
          <span style={{ position: 'absolute', left: 0, color: '#4AB3A0', fontWeight: 700 }}>✓</span>
          {item}
        </li>
      ))}
    </ul>
  );
}

function P({ children, style }) {
  return <p style={{ color: '#CBD5E1', marginBottom: 10, fontSize: 13, lineHeight: 1.8, ...style }}>{children}</p>;
}

// ── Tab content definitions ─────────────────────────────────────────────────
const TABS = [
  { id: 'key-terms',    label: 'Key Terms' },
  { id: 'serve',        label: 'Leading to Serve' },
  { id: 'habits',       label: '16 Habits' },
  { id: 'two-paths',    label: 'Two Paths' },
  { id: 'completion',   label: 'Completion' },
];

function TabKeyTerms() {
  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <SectionTitle>Part 1</SectionTitle>
        <p style={{ fontSize: 18, fontWeight: 600, color: '#F4F7FA', marginBottom: 10 }}>Key Terms and Concepts</p>
        <P>Before anything else, two words. Every concept in this course flows from understanding these two words precisely.</P>
      </div>
      <Collapsible title={<><strong>Genba</strong> (現場)</>}>
        <P><strong style={{ color: '#fff' }}>Genba is a discipline.</strong> It means physically going to where work happens, not relying on reports, not managing by email. The Genba is where all truth lives.</P>
        <P><strong style={{ color: '#fff' }}>Genba is also personal.</strong> Your daily habits, how you respond under pressure, how you speak to your team — that is also your Genba.</P>
        <Quote>Go to the Genba first. All answers are there.</Quote>
      </Collapsible>
      <Collapsible title={<><strong>Ikigai</strong> (生き甲斐)</>}>
        <P><strong style={{ color: '#fff' }}>Ikigai is often misread</strong> as finding one grand life purpose. That is not what it is.</P>
        <P><strong style={{ color: '#fff' }}>Ikigai is woven into small, daily moments.</strong> The conversation that shifts something for a team member. The question that opens a door.</P>
        <img
          src="/images/ikigai-cairn-illustration.webp"
          alt="Genba Ikigai — stepping stones"
          style={{ width: '100%', maxWidth: 360, borderRadius: 8, marginTop: 14 }}
        />
      </Collapsible>
      <Tip>💡 These two concepts — Genba and Ikigai — form the foundation of every habit, every decision, and every lesson in this course.</Tip>
    </div>
  );
}

function TabServe() {
  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <SectionTitle>Part 2</SectionTitle>
        <p style={{ fontSize: 18, fontWeight: 600, color: '#F4F7FA', marginBottom: 10 }}>The Big Idea: Leading to Serve</p>
      </div>
      <Collapsible title={<><strong>Purpose Is Not Found. It Is Built.</strong></>}>
        <P>Most leadership programmes tell you to find your purpose. Genba Ikigai proposes something different: <strong style={{ color: '#fff' }}>purpose is built.</strong> It is constructed, daily, through acts of service and honest leadership at the actual place where work happens.</P>
        <Quote>Work is for man, not man for work. — Mark Forkun</Quote>
        <P style={{ marginTop: 14 }}>This sentence challenges most of what modern business culture tells us. Work is a space where we create products, services, relationships, wisdom, and experience. When leaders approach work this way, everything changes.</P>
      </Collapsible>
      <Collapsible title={<><strong>Three Core Implications of Leading to Serve</strong></>}>
        <P><strong style={{ color: '#fff' }}>1. You must lead yourself first.</strong> Your habits, your responses, your blind spots — these are the foundation.</P>
        <P><strong style={{ color: '#fff' }}>2. Presence precedes permission.</strong> You cannot lead people you do not spend time with. Genba leadership is physical and daily.</P>
        <P><strong style={{ color: '#fff' }}>3. Small acts compound.</strong> Culture change is not one dramatic transformation. It is the accumulated effect of thousands of daily habits.</P>
      </Collapsible>
      <AppCard label="App Connection">These concepts are woven through your 16 Habits baseline score in the app. You will see them again and again.</AppCard>
    </div>
  );
}

function TabHabits() {
  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <SectionTitle>Part 3</SectionTitle>
        <p style={{ fontSize: 18, fontWeight: 600, color: '#F4F7FA', marginBottom: 10 }}>The 16 Habits: Your Leadership Operating System</p>
        <P>The 16 Habits were forged at the Genba over more than thirty years and 140+ organisations. They are organised into four pillars, each building on the previous.</P>
      </div>
      <Collapsible title={<>Pillar 1 — <strong>Leading Self</strong> (Habits 1–4)</>}>
        <P>The foundation. Before you can lead anyone else, you must lead yourself.</P>
        <Checklist items={['Habit 1: Hansei — Reflection without ego', 'Habit 2: Humility — Strength through honesty', 'Habit 3: Integrity — Your word is your bond', 'Habit 4: Respect — For people and process']} />
      </Collapsible>
      <Collapsible title={<>Pillar 2 — <strong>Leading the Tribe</strong> (Habits 5–8)</>}>
        <P>A tribe is built deliberately through daily presence, genuine care, visual clarity, and celebrating small wins.</P>
        <Checklist items={['Habit 5: Visual Management — If it is not on the board, it does not exist', 'Habit 6: Building and Leading the Tribe — Teams do not become tribes by accident', 'Habit 7: Mendoumi — Genuine daily care through presence', 'Habit 8: Celebrating — Gratitude expressed publicly and specifically']} />
      </Collapsible>
      <Collapsible title={<>Pillar 3 — <strong>Leading Through Problem-Solving</strong> (Habits 9–12)</>}>
        <P>The leader's job is not to be the best problem-solver in the room. It is to make the room full of problem-solvers.</P>
        <Checklist items={['Habit 9: Improving Flow — Eliminating waste, waiting, and overburden', 'Habit 10: Being a Problem-Solving Coach — Developing both results and people', 'Habit 11: Knowing the Numbers — Data creates ownership', 'Habit 12: Focusing on Facts and Foxes — Critical issues, not symptoms']} />
      </Collapsible>
      <Collapsible title={<>Pillar 4 — <strong>Leading Culture Change</strong> (Habits 13–16)</>}>
        <P>Culture change is the accumulated effect of thousands of daily habits, practiced consistently, in the right direction.</P>
        <Checklist items={['Habit 13: Climbing the Mountain — PDCA as a permanent direction', 'Habit 14: Engaging Others — Meaning through responsibility and care', 'Habit 15: Andon — Supporting others to raise problems', 'Habit 16: Yokoten — Sharing best practice and building capability']} />
      </Collapsible>
    </div>
  );
}

function TabTwoPaths() {
  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <SectionTitle>Part 4</SectionTitle>
        <p style={{ fontSize: 18, fontWeight: 600, color: '#F4F7FA', marginBottom: 10 }}>The Two Paths</p>
        <P>Every day, every leader faces a choice. Not in one dramatic moment, but in dozens of small ones.</P>
      </div>
      <Collapsible title={<><strong>Path A vs. Path B</strong></>}>
        <P><strong style={{ color: '#fff' }}>Path A:</strong> Reactive. Defensive. Control. When a problem surfaces, you solve it yourself. Speed now, cost later.</P>
        <P><strong style={{ color: '#fff' }}>Path B:</strong> Deliberate. Curious. Coach. When a problem surfaces, you ask: what can we learn? Foundation now, capability forever.</P>
        <P>Genba Ikigai is a guide for Path B. It does not pretend Path A does not exist. It simply refuses to accept it as the destination.</P>
        <Quote>The first path is a statement. The second is a question, a challenge, a problem, and an opportunity that encourages positive thinking about making meaningful changes.</Quote>
      </Collapsible>
      <Tip>🎯 This course teaches you how to choose Path B, consistently, in the small moments where it matters most.</Tip>
    </div>
  );
}

function TabReflection() {
  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <SectionTitle>Part 5</SectionTitle>
        <p style={{ fontSize: 18, fontWeight: 600, color: '#F4F7FA', marginBottom: 10 }}>Your First Personal Reflection</p>
        <P><strong style={{ color: '#fff' }}>This is the most important section.</strong> Everything before this was preparation. This is where you begin your own journey.</P>
      </div>
      <Collapsible title={<><strong>Your Genba Ikigai Moment</strong></>}>
        <P>Think of a specific moment in the last month at work when you felt fully alive and engaged. Time flew. It felt right. It mattered.</P>
        <P><strong style={{ color: '#fff' }}>Use these prompts to guide your thinking:</strong></P>
        <Checklist items={['What were you doing?', 'Who was involved?', 'Why did it matter to you?', 'What did you do that made a difference?', 'What did you learn about yourself?']} />
        <AppCard label="Next Step">Record your response in the app: <strong>Journal → New Entry → Genba Ikigai Moment</strong></AppCard>
        <P style={{ marginTop: 14, fontStyle: 'italic' }}>This moment proves you already have moments of purpose at work. The habits in this course are about making those moments more frequent, more intentional, and more widely felt by the people around you.</P>
      </Collapsible>
      <Collapsible title={<><strong>Your Baseline — Four Honest Scores</strong></>}>
        <P>Rate yourself as you are today — not as you would like to be, as you are. Use 1 to 10. Record your scores in the app.</P>
        <P><strong style={{ color: '#fff' }}>You will revisit these at the end of Module 4.</strong></P>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, margin: '16px 0' }}>
          {['Leading Self', 'Leading the Tribe', 'Leading Through Problem-Solving', 'Leading Culture Change'].map(label => (
            <div key={label} style={{ background: '#2E4156', border: '1px solid rgba(255,213,89,0.12)', borderRadius: 8, padding: 14, textAlign: 'center' }}>
              <div style={{ fontSize: 12, color: '#7A9BB0', marginBottom: 8 }}>{label}</div>
              <input type="number" min="1" max="10" placeholder="1–10"
                style={{ width: '100%', background: '#1C2B3A', border: '2px solid #FFD559', color: '#fff', padding: '6px', borderRadius: 4, fontSize: 14, fontWeight: 600, textAlign: 'center' }} />
            </div>
          ))}
        </div>
        <Tip>💡 <strong>Remember to record these in the app:</strong> Baseline → Fill out all four pillar scores.</Tip>
      </Collapsible>
    </div>
  );
}

function TabCompletion() {
  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <SectionTitle>Part 6</SectionTitle>
        <p style={{ fontSize: 18, fontWeight: 600, color: '#F4F7FA', marginBottom: 10 }}>Before You Move On</p>
        <P>Complete all four of the following before you start Module 1. These are the completion criteria for the Introduction Module.</P>
      </div>
      <Collapsible title={<><strong>✓ Completion Checklist</strong></>}>
        <Checklist items={[
          'Watch the "What is Genba Ikigai?" presentation (10 minutes)',
          'Work through this summary — read, think, take notes',
          'Record your Genba Ikigai Moment in the app (Journal → New Entry → Genba Ikigai Moment)',
          'Complete your four baseline scores (Baseline → All four pillars)',
        ]} />
        <AppCard label="Final Step">Complete the "Test Your Knowledge!" quiz on the Teachable platform (5–7 questions, 80% to pass).</AppCard>
      </Collapsible>
      <Quote style={{ textAlign: 'center', marginTop: 28 }}>Kaizen yourself first. Enjoy the journey.</Quote>
    </div>
  );
}

const TAB_CONTENT = {
  'key-terms':  <TabKeyTerms />,
  'serve':      <TabServe />,
  'habits':     <TabHabits />,
  'two-paths':  <TabTwoPaths />,
  'completion': <TabCompletion />,
};

// ── Main Modal ──────────────────────────────────────────────────────────────
export default function ModuleSummaryModal({ moduleLabel, onClose, onComplete, isCompleted, moduleId }) {
  const [activeTab, setActiveTab] = useState('key-terms');

  // Render Final Exam component for final-exam module
  if (moduleId === 'final-exam') {
    return (
      /* Backdrop */
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, zIndex: 99999,
          background: 'rgba(0,0,0,0.75)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '20px 16px',
        }}
      >
        {/* Modal panel — stop clicks from closing */}
        <div
          onClick={e => e.stopPropagation()}
          style={{
            background: '#1C2B3A',
            border: '1px solid rgba(255,213,89,0.15)',
            borderRadius: 12,
            width: '100%',
            maxWidth: 900,
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
          }}
        >
          {/* Header */}
          <div style={{ padding: '18px 24px', borderBottom: '1px solid rgba(255,213,89,0.15)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 600, color: '#FFD559', marginBottom: 2 }}>Genba Ikigai — {moduleLabel}</h2>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Final Assessment</p>
            </div>
            <button onClick={onClose} style={{ color: 'rgba(255,255,255,0.6)', fontSize: 24, background: 'none', border: 'none', cursor: 'pointer', lineHeight: 1 }}>&times;</button>
          </div>

          {/* Scrollable Content */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '0', minHeight: 0 }}>
            <FinalExam />
          </div>
        </div>
      </div>
    );
  }

  // Modules 1–4: render the finalized HTML widget (self-contained styles +
  // scripts) inside a sandboxed iframe. The Introduction keeps the React tabs below.
  const htmlSummary =
    moduleId &&
    moduleId !== 'introduction' &&
    moduleSummaries[moduleId] &&
    moduleSummaries[moduleId] !== 'USE_REACT_COMPONENT'
      ? moduleSummaries[moduleId]
      : null;

  if (htmlSummary) {
    return (
      /* Backdrop */
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, zIndex: 99999,
          background: 'rgba(0,0,0,0.75)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '20px 16px',
        }}
      >
        {/* Modal panel — stop clicks from closing */}
        <div
          onClick={e => e.stopPropagation()}
          style={{
            background: '#0F172A',
            border: '1px solid rgba(255,213,89,0.15)',
            borderRadius: 12,
            width: '100%',
            maxWidth: 780,
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
          }}
        >
          {/* Header */}
          <div style={{ padding: '18px 24px', borderBottom: '1px solid rgba(255,213,89,0.15)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 600, color: '#FFD559', marginBottom: 2 }}>Genba Ikigai — {moduleLabel}</h2>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Module Summary</p>
            </div>
            <button onClick={onClose} style={{ color: 'rgba(255,255,255,0.6)', fontSize: 24, background: 'none', border: 'none', cursor: 'pointer', lineHeight: 1 }}>&times;</button>
          </div>

          {/* Summary widget (sandboxed) */}
          <div style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
            <iframe
              title={`${moduleLabel} summary`}
              srcDoc={htmlSummary}
              sandbox="allow-scripts"
              style={{ width: '100%', height: '100%', minHeight: '60vh', border: 'none', display: 'block', background: '#0F172A' }}
            />
          </div>

          {/* Footer */}
          <div style={{ padding: '14px 24px', borderTop: '1px solid rgba(255,213,89,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
            <p style={{ fontSize: 11, color: '#4A6478', letterSpacing: '0.05em' }}>Genba Ikigai — Leading to Serve  |  Mark Forkun</p>
            {!isCompleted ? (
              <button
                onClick={onComplete}
                style={{ background: '#FFD559', color: '#1C2B3A', padding: '9px 22px', borderRadius: 8, fontWeight: 700, fontSize: 13, border: 'none', cursor: 'pointer' }}
              >
                Mark as Complete ✓
              </button>
            ) : (
              <span style={{ fontSize: 13, color: '#4AB3A0', fontWeight: 500 }}>◆ Complete</span>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Default tabbed interface for the Introduction module
  return (
    /* Backdrop */
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 99999,
        background: 'rgba(0,0,0,0.75)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '20px 16px',
      }}
    >
      {/* Modal panel — stop clicks from closing */}
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#1C2B3A',
          border: '1px solid rgba(255,213,89,0.15)',
          borderRadius: 12,
          width: '100%',
          maxWidth: 760,
          maxHeight: '88vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
        }}
      >
        {/* Header */}
        <div style={{ padding: '18px 24px', borderBottom: '1px solid rgba(255,213,89,0.15)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 600, color: '#FFD559', marginBottom: 2 }}>Genba Ikigai — {moduleLabel}</h2>
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Module Summary</p>
          </div>
          <button onClick={onClose} style={{ color: 'rgba(255,255,255,0.6)', fontSize: 24, background: 'none', border: 'none', cursor: 'pointer', lineHeight: 1 }}>&times;</button>
        </div>

        {/* Tab Bar */}
        <div style={{ display: 'flex', overflowX: 'auto', borderBottom: '2px solid #2E4156', flexShrink: 0 }}>
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                background: 'transparent', border: 'none', cursor: 'pointer',
                padding: '12px 16px', fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap',
                color: activeTab === tab.id ? '#FFD559' : '#7A9BB0',
                borderBottom: activeTab === tab.id ? '3px solid #FFD559' : '3px solid transparent',
                transition: 'all 0.2s',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Scrollable Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px', minHeight: 0 }}>
          {TAB_CONTENT[activeTab]}
        </div>

        {/* Footer */}
        <div style={{ padding: '14px 24px', borderTop: '1px solid rgba(255,213,89,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
          <p style={{ fontSize: 11, color: '#4A6478', letterSpacing: '0.05em' }}>Genba Ikigai — Leading to Serve  |  Mark Forkun</p>
          {!isCompleted ? (
            <button
              onClick={onComplete}
              style={{ background: '#FFD559', color: '#1C2B3A', padding: '9px 22px', borderRadius: 8, fontWeight: 700, fontSize: 13, border: 'none', cursor: 'pointer' }}
            >
              Mark as Complete ✓
            </button>
          ) : (
            <span style={{ fontSize: 13, color: '#4AB3A0', fontWeight: 500 }}>◆ Complete</span>
          )}
        </div>
      </div>
    </div>
  );
}
