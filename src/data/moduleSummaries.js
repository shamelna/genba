// Module Summary HTML Content - FULL CONTENT
// Modules 1-4 hold the finalized HTML widgets, rendered via sandboxed iframe in ModuleSummaryModal.
// The Introduction is rendered by the React tabbed modal (not this string).

export const moduleSummaries = {
  // Introduction Module Summary (rendered by React modal, not this value)
  introduction: `<div class="p-8 text-center"><p class="text-gi-mist">Introduction module summary content will be displayed here</p></div>`,

  // Module 1 - Leading Self
  'leading-self': `<link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;1,300&family=Playfair+Display:ital,wght@0,700;1,600&display=swap" rel="stylesheet">

<style>
.m1app *{box-sizing:border-box;margin:0;padding:0}
.m1app{
  font-family:'DM Sans',sans-serif;
  background:#0F172A;
  color:#fff;
  max-width:720px;
  margin:0 auto;
  border-radius:12px;
  overflow:hidden;
  position:relative;
}

/* Progress bar */
.m1app-topbar{height:3px;background:#1E293B}
.m1app-topbar-fill{
  height:100%;
  background:linear-gradient(90deg,#F59E0B,#FCD34D);
  transition:width .5s cubic-bezier(.4,0,.2,1);
  width:0%;
}

/* Screens */
.m1app-screen{display:none;animation:m1fade .32s ease}
.m1app-screen.active{display:block}
@keyframes m1fade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}

/* ── HOME ── */
.m1home{padding:40px 32px 32px;min-height:460px;display:flex;flex-direction:column;justify-content:center}
.m1home-pill{
  display:inline-block;
  background:rgba(245,158,11,.12);
  border:1px solid rgba(245,158,11,.25);
  color:#F59E0B;
  font-size:10px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;
  padding:5px 12px;border-radius:99px;margin-bottom:20px;
}
.m1home h1{
  font-family:'Playfair Display',serif;
  font-size:clamp(26px,5vw,36px);font-weight:700;line-height:1.2;
  color:#fff;margin-bottom:12px;
}
.m1home h1 em{font-style:italic;color:#FCD34D}
.m1home-sub{font-size:14px;color:#94A3B8;line-height:1.7;max-width:460px;margin-bottom:32px;font-weight:300}
.m1home-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:32px}
.m1home-card{
  background:#1E293B;border-radius:10px;padding:14px 10px;text-align:center;
  border-top:2px solid #F59E0B;cursor:pointer;
  transition:background .2s,transform .15s;
}
.m1home-card:hover{background:#334155;transform:translateY(-2px)}
.m1home-card-num{
  font-family:'Playfair Display',serif;font-size:20px;font-weight:700;
  color:#F59E0B;line-height:1;margin-bottom:5px;
}
.m1home-card-name{font-size:10px;color:#64748B;font-weight:500;line-height:1.3}
.m1home-btn{
  display:inline-flex;align-items:center;gap:10px;
  background:#F59E0B;color:#0F172A;font-weight:600;font-size:14px;
  padding:12px 26px;border-radius:8px;border:none;cursor:pointer;
  font-family:'DM Sans',sans-serif;
  transition:background .2s,transform .15s;align-self:flex-start;
}
.m1home-btn:hover{background:#D97706;transform:translateY(-1px)}

/* ── HABIT SCREEN ── */
.m1habit-wrap{min-height:500px}
.m1habit-header{padding:24px 32px 0}
.m1habit-top{display:flex;align-items:center;gap:10px;margin-bottom:18px}
.m1habit-num{
  font-family:'Playfair Display',serif;font-size:38px;font-weight:700;
  color:#F59E0B;line-height:1;min-width:40px;
}
.m1habit-tag{
  font-size:10px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;
  color:#64748B;padding:4px 10px;border:1px solid #334155;border-radius:99px;
}
.m1habit-header h2{
  font-family:'Playfair Display',serif;
  font-size:clamp(20px,3.5vw,26px);font-weight:700;color:#fff;line-height:1.25;margin-bottom:6px;
}
.m1habit-essence{
  font-size:13px;font-style:italic;color:#FCD34D;margin-bottom:20px;font-weight:300;
}
.m1habit-img{
  width:100%;display:block;
  max-height:190px;object-fit:cover;
  margin-bottom:0;
}
.m1habit-img.contain{object-fit:contain;background:#1E293B}
.m1habit-content{padding:20px 32px 24px}

/* PDCA badge */
.m1habit-pdca{
  display:inline-flex;align-items:center;gap:8px;
  padding:8px 14px;border-radius:8px;margin-bottom:20px;font-size:12px;
}
.m1habit-pdca-l{
  font-family:'Playfair Display',serif;font-size:18px;font-weight:700;line-height:1;
}

/* Key points */
.m1keys{display:flex;flex-direction:column;gap:8px}
.m1key{
  display:flex;gap:12px;align-items:flex-start;
  background:#1E293B;border-radius:8px;padding:12px 14px;
}
.m1key-dot{width:6px;height:6px;border-radius:50%;background:#F59E0B;flex-shrink:0;margin-top:7px}
.m1key-text{font-size:13px;color:#fff;line-height:1.55}

/* ── PDCA SCREEN ── */
.m1pdca-wrap{padding:28px 32px 24px;min-height:460px}
.m1pdca-wrap h2{
  font-family:'Playfair Display',serif;font-size:22px;font-weight:700;
  color:#fff;margin-bottom:6px;
}
.m1pdca-wrap .sub{font-size:13px;color:#64748B;margin-bottom:24px;font-weight:300}
.m1pdca-row{
  display:flex;gap:10px;align-items:stretch;margin-bottom:8px;
}
.m1pdca-letter{
  width:42px;flex-shrink:0;border-radius:8px;
  display:flex;align-items:center;justify-content:center;
  font-family:'Playfair Display',serif;font-size:20px;font-weight:700;
}
.m1pdca-body{flex:1;background:#1E293B;border-radius:8px;padding:13px 15px}
.m1pdca-stage{font-size:10px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;opacity:.65;margin-bottom:2px}
.m1pdca-name{font-size:14px;font-weight:600;color:#fff;margin-bottom:3px}
.m1pdca-desc{font-size:12px;color:#94A3B8;line-height:1.5;font-weight:300}
.m1pdca-quote{
  background:#1A2744;border-left:3px solid #F59E0B;
  border-radius:0 8px 8px 0;padding:14px 16px;margin-top:18px;
  font-size:13px;font-style:italic;color:#FCD34D;
  line-height:1.6;font-family:'Playfair Display',serif;
}

/* ── CLOSING SCREEN ── */
.m1close{
  padding:48px 32px;min-height:400px;
  display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;
}
.m1close-label{
  font-size:10px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;
  color:#64748B;margin-bottom:18px;
}
.m1close-q{
  font-family:'Playfair Display',serif;
  font-size:clamp(17px,3.2vw,22px);font-style:italic;color:#FCD34D;
  line-height:1.65;max-width:500px;margin-bottom:28px;
}
.m1close-note{font-size:13px;color:#64748B;line-height:1.65;max-width:380px;font-weight:300}

/* ── NAV ── */
.m1nav{
  display:flex;align-items:center;justify-content:space-between;
  padding:14px 20px;background:#0D1526;border-top:1px solid #1E293B;gap:10px;
}
.m1nav-dots{display:flex;gap:5px;flex:1;justify-content:center}
.m1nav-dot{
  width:6px;height:6px;border-radius:50%;background:#334155;
  transition:all .3s;cursor:pointer;
}
.m1nav-dot.active{width:18px;border-radius:3px;background:#F59E0B}
.m1nav-dot.visited{background:#78350F}
.m1btn{
  background:#1E293B;color:#94A3B8;border:1px solid #334155;
  border-radius:7px;padding:9px 15px;font-size:12px;font-weight:600;
  font-family:'DM Sans',sans-serif;cursor:pointer;
  transition:all .2s;display:flex;align-items:center;gap:5px;white-space:nowrap;
}
.m1btn:hover{background:#334155;color:#fff}
.m1btn.primary{background:#F59E0B;color:#0F172A;border-color:#F59E0B}
.m1btn.primary:hover{background:#D97706;border-color:#D97706}
.m1btn.done{background:#10B981;color:#fff;border-color:#10B981}
.m1btn:disabled{opacity:.3;cursor:not-allowed;pointer-events:none}

/* ── SECTION LABEL ── */
.m1slabel{
  display:flex;align-items:center;gap:8px;padding:16px 32px 0;
  font-size:10px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#F59E0B;
}
.m1slabel-line{flex:1;height:1px;background:#1E293B}

/* Body text paragraph in habit screens */
.m1habit-body-text{
  font-size:13.5px;color:#CBD5E1;line-height:1.78;font-weight:300;
  margin-bottom:18px;
}

/* Reflect box */
.m1habit-reflect{
  background:rgba(245,158,11,.08);
  border:1px solid rgba(245,158,11,.2);
  border-radius:8px;
  padding:14px 16px;
  margin-top:16px;
}
.m1habit-reflect-label{
  font-size:9px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;
  color:#F59E0B;margin-bottom:6px;
}
.m1habit-reflect p{
  font-size:13px;color:#FCD34D;line-height:1.6;
  font-style:italic;font-weight:300;font-family:'Playfair Display',serif;
}

/* Closing — next module teaser */
.m1close-module-next{
  margin-top:32px;
  background:#1E293B;
  border-radius:10px;
  padding:18px 22px;
  text-align:center;
  border-top:2px solid #F59E0B;
  max-width:360px;
}
.m1close-next-label{
  font-size:9px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;
  color:#64748B;margin-bottom:6px;
}
.m1close-next-title{
  font-family:'Playfair Display',serif;
  font-size:16px;font-weight:700;color:#fff;margin-bottom:4px;
}
.m1close-next-sub{font-size:12px;color:#64748B;font-weight:300}

/* Closing note spacing */
.m1close-note + .m1close-note{margin-top:14px}

/* Mobile */
@media(max-width:480px){
  .m1home,.m1habit-header,.m1habit-content,.m1pdca-wrap,.m1close{padding-left:18px;padding-right:18px}
  .m1home-grid{grid-template-columns:1fr 1fr}
  .m1slabel{padding-left:18px;padding-right:18px}
  .m1nav{padding:12px 14px}
}
</style>

<div class="m1app" id="m1app">
  <div class="m1app-topbar"><div class="m1app-topbar-fill" id="m1fill"></div></div>

  <!-- 0: HOME -->
  <div class="m1app-screen active" id="m1s0">
    <div class="m1home">
      <div class="m1home-pill">Module 1 &nbsp;·&nbsp; Leading Self</div>
      <h1>Four Habits.<br><em>One Mirror.</em></h1>
      <p class="m1home-sub">A quick walkthrough of everything you covered — the four habits that lead to self-development, how they connect to PDCA, and the uncomfortable question they leave you with.</p>
      <div class="m1home-grid">
        <div class="m1home-card" onclick="m1Go(1)">
          <div class="m1home-card-num">1</div>
          <div class="m1home-card-name">Hansei</div>
        </div>
        <div class="m1home-card" onclick="m1Go(2)">
          <div class="m1home-card-num">2</div>
          <div class="m1home-card-name">Humility</div>
        </div>
        <div class="m1home-card" onclick="m1Go(3)">
          <div class="m1home-card-num">3</div>
          <div class="m1home-card-name">Integrity</div>
        </div>
        <div class="m1home-card" onclick="m1Go(4)">
          <div class="m1home-card-num">4</div>
          <div class="m1home-card-name">Respect</div>
        </div>
      </div>
      <button class="m1home-btn" onclick="m1Go(1)">Begin review →</button>
    </div>
  </div>

  <!-- 1: HABIT 1 — HANSEI -->
  <div class="m1app-screen" id="m1s1">
    <div class="m1slabel">Habit 1 <div class="m1slabel-line"></div></div>
    <div class="m1habit-wrap">
      <div class="m1habit-header">
        <div class="m1habit-top">
          <div class="m1habit-num">1</div>
          <div class="m1habit-tag">Self-Reflection</div>
        </div>
        <h2>Daily honest self-examination.</h2>
        <p class="m1habit-essence">"Not self-criticism. Self-awareness with direction."</p>
      </div>
      <img class="m1habit-img contain"
        src="/images/m1-h1-hansei-cycle.webp"
        alt="Hansei Cycle" />
      <div class="m1habit-content">
        <div class="m1habit-pdca" style="background:rgba(245,158,11,.12);border:1px solid rgba(245,158,11,.25)">
          <span class="m1habit-pdca-l" style="color:#FCD34D">C</span>
          <span style="color:#FCD34D;font-size:11px">CHECK — The habit of honest observation without defensiveness</span>
        </div>
        <p class="m1habit-body-text">Hansei is not self-flagellation. It is the daily discipline of asking: What did I do today? What did not work? What will I do differently tomorrow? Without Hansei, you repeat the same mistakes. With it, every day is a step forward — small, but forward. Leaders who practice Hansei teach their teams that failure is information, not judgment.</p>
        <div class="m1keys">
          <div class="m1key"><div class="m1key-dot"></div><div class="m1key-text"><strong>Observation, not judgment.</strong> Hansei answers: What did I notice? Not: What does this say about me as a person?</div></div>
          <div class="m1key"><div class="m1key-dot"></div><div class="m1key-text"><strong>Daily rhythm matters.</strong> A single moment of Hansei at year-end changes nothing. A two-minute reflection every evening compounds into transformed leadership.</div></div>
          <div class="m1key"><div class="m1key-dot"></div><div class="m1key-text"><strong>It must be specific.</strong> "I was too controlling in the meeting" is Hansei. "I'm a bad leader" is not. One leads to change; the other leads to resignation.</div></div>
          <div class="m1key"><div class="m1key-dot"></div><div class="m1key-text"><strong>Share it carefully.</strong> Hansei is deeply personal. A leader who occasionally admits what they got wrong — and what they learned — builds a culture of honesty. One who confesses constantly confuses people.</div></div>
        </div>
        <div class="m1habit-reflect">
          <div class="m1habit-reflect-label">Reflect</div>
          <p>When you think about today, what is one thing you would do differently if you had the chance?</p>
        </div>
      </div>
    </div>
  </div>

  <!-- 2: HABIT 2 — HUMILITY -->
  <div class="m1app-screen" id="m1s2">
    <div class="m1slabel">Habit 2 <div class="m1slabel-line"></div></div>
    <div class="m1habit-wrap">
      <div class="m1habit-header">
        <div class="m1habit-top">
          <div class="m1habit-num">2</div>
          <div class="m1habit-tag">Inverted Pyramid</div>
        </div>
        <h2>The higher you rise, the more you serve.</h2>
        <p class="m1habit-essence">"Not weakness. Not false modesty. Clarity of role."</p>
      </div>
      <img class="m1habit-img contain"
        src="/images/m1-h2-humility-process.webp"
        alt="Humility Process" />
      <div class="m1habit-content">
        <div class="m1habit-pdca" style="background:rgba(16,185,129,.12);border:1px solid rgba(16,185,129,.25)">
          <span class="m1habit-pdca-l" style="color:#6EE7B7">D</span>
          <span style="color:#6EE7B7;font-size:11px">DO — You are not the main actor. Your team is.</span>
        </div>
        <p class="m1habit-body-text">Humility is the inversion of the pyramid. The operator solves the problem. The supervisor supports the operator. The manager develops the supervisor. The director ensures the system works for everyone. The higher the title, the further from the problem you are — and therefore the more you must serve those who are close to it.</p>
        <div class="m1keys">
          <div class="m1key"><div class="m1key-dot" style="background:#10B981"></div><div class="m1key-text"><strong>Your job is to develop others, not to be the best.</strong> The moment you stop trying to solve every problem, your team discovers they can.</div></div>
          <div class="m1key"><div class="m1key-dot" style="background:#10B981"></div><div class="m1key-text"><strong>Listen before you speak.</strong> Humility asks: What do they already know? What are they already trying? What do they need from me?</div></div>
          <div class="m1key"><div class="m1key-dot" style="background:#10B981"></div><div class="m1key-text"><strong>Be specific about where you need help.</strong> A leader who says "I don't have all the answers" without clarity is abdicated. One who says "Here's what I need from you" is leading.</div></div>
          <div class="m1key"><div class="m1key-dot" style="background:#10B981"></div><div class="m1key-text"><strong>Step back intentionally.</strong> Humility is not accident. It is a daily choice: Do I solve this now, or do I ask a question and let them solve it?</div></div>
        </div>
        <div class="m1habit-reflect">
          <div class="m1habit-reflect-label">Reflect</div>
          <p>Where on your team do you still solve problems they could solve themselves?</p>
        </div>
      </div>
    </div>
  </div>

  <!-- 3: HABIT 3 — INTEGRITY -->
  <div class="m1app-screen" id="m1s3">
    <div class="m1slabel">Habit 3 <div class="m1slabel-line"></div></div>
    <div class="m1habit-wrap">
      <div class="m1habit-header">
        <div class="m1habit-top">
          <div class="m1habit-num">3</div>
          <div class="m1habit-tag">Building Your Word</div>
        </div>
        <h2>Alignment between values and actions.</h2>
        <p class="m1habit-essence">"Built slowly. Lost quickly. Rebuilt never."</p>
      </div>
      <img class="m1habit-img contain"
        src="/images/m1-h3-alignment.webp"
        alt="Commitment Alignment" />
      <div class="m1habit-content">
        <div class="m1habit-pdca" style="background:rgba(245,158,11,.12);border:1px solid rgba(245,158,11,.25)">
          <span class="m1habit-pdca-l" style="color:#FCD34D">P</span>
          <span style="color:#FCD34D;font-size:11px">PLAN — Make the commitments visible and real</span>
        </div>
        <p class="m1habit-body-text">Integrity is the alignment between what you say and what you do. You say you respect your team's time, then you call a meeting without notice. You say you believe in safety, then you rush through inspection. You say you care about development, then you never delegate. Your team does not believe your words — they believe your patterns.</p>
        <div class="m1keys">
          <div class="m1key"><div class="m1key-dot" style="background:#FCD34D"></div><div class="m1key-text"><strong>State your commitments explicitly.</strong> Not as company values or mission statements. As specific personal commitments to the people in front of you: "Here is what I promise you."</div></div>
          <div class="m1key"><div class="m1key-dot" style="background:#FCD34D"></div><div class="m1key-text"><strong>Check yourself daily.</strong> Do my actions today align with what I said yesterday? If not, why? What will I do differently?</div></div>
          <div class="m1key"><div class="m1key-dot" style="background:#FCD34D"></div><div class="m1key-text"><strong>Acknowledge the gap without excuse.</strong> When you miss a commitment, say it: "I said I would be available, and I was not. Here is what I will do." Not: "I meant to, but..."</div></div>
          <div class="m1key"><div class="m1key-dot" style="background:#FCD34D"></div><div class="m1key-text"><strong>Consistency > Perfection.</strong> You will fail at your commitments sometimes. What matters is whether you fail consistently or inconsistently. Consistency builds trust even after failure.</div></div>
        </div>
        <div class="m1habit-reflect">
          <div class="m1habit-reflect-label">Reflect</div>
          <p>What is one commitment you have made to your team that your actions contradict?</p>
        </div>
      </div>
    </div>
  </div>

  <!-- 4: HABIT 4 — RESPECT -->
  <div class="m1app-screen" id="m1s4">
    <div class="m1slabel">Habit 4 <div class="m1slabel-line"></div></div>
    <div class="m1habit-wrap">
      <div class="m1habit-header">
        <div class="m1habit-top">
          <div class="m1habit-num">4</div>
          <div class="m1habit-tag">Mutual Trust</div>
        </div>
        <h2>Valuing people's time, ideas, and contributions.</h2>
        <p class="m1habit-essence">"Without trust, only compliance."</p>
      </div>
      <img class="m1habit-img contain"
        src="/images/psychological-safety-chain.webp"
        alt="Psychological Safety Chain" />
      <div class="m1habit-content">
        <div class="m1habit-pdca" style="background:rgba(59,130,246,.12);border:1px solid rgba(59,130,246,.25)">
          <span class="m1habit-pdca-l" style="color:#93C5FD">A</span>
          <span style="color:#93C5FD;font-size:11px">ACT — The foundation of all sustainable improvement</span>
        </div>
        <p class="m1habit-body-text">Respect is not liking people or being nice. It is demonstrating through consistent action that you value their time, their thinking, and their effort to improve. When people feel respected, they speak up. When they don't, they withdraw — and the problems stay hidden. Every significant improvement begins with someone raising a problem. Every hidden problem begins with someone not trusting that it is safe to speak.</p>
        <div class="m1keys">
          <div class="m1key"><div class="m1key-dot" style="background:#93C5FD"></div><div class="m1key-text"><strong>Go to the Genba to understand.</strong> A leader who respects their team shows up where the work happens. Not to watch. To understand. To ask. To listen.</div></div>
          <div class="m1key"><div class="m1key-dot" style="background:#93C5FD"></div><div class="m1key-text"><strong>Ask before you decide.</strong> When you make decisions about their work without asking their perspective first, you signal that their thinking does not matter.</div></div>
          <div class="m1key"><div class="m1key-dot" style="background:#93C5FD"></div><div class="m1key-text"><strong>Respond to problems with curiosity, not judgment.</strong> The first person to raise a problem should feel the most respected, not the most scrutinized.</div></div>
          <div class="m1key"><div class="m1key-dot" style="background:#93C5FD"></div><div class="m1key-text"><strong>Protect their time.</strong> Respect is visible in how you guard the hours they have. A meeting they did not need, a task that does not serve them — these are disrespect dressed as efficiency.</div></div>
        </div>
        <div class="m1habit-reflect">
          <div class="m1habit-reflect-label">Reflect</div>
          <p>Who on your team would speak up if something went wrong? Who would stay silent? What does that tell you?</p>
        </div>
      </div>
    </div>
  </div>

  <!-- 5: PDCA CONNECTION -->
  <div class="m1app-screen" id="m1s5">
    <div class="m1slabel">The Connection <div class="m1slabel-line"></div></div>
    <div class="m1pdca-wrap">
      <h2>Four Habits. One Leadership Cycle.</h2>
      <p class="sub">These habits do not exist separately. They work together in every PDCA cycle — and in every day.</p>
      <div class="m1pdca-row">
        <div class="m1pdca-letter" style="background:#78350F;color:#FCD34D">C</div>
        <div class="m1pdca-body">
          <div class="m1pdca-stage" style="color:#FCD34D">Check</div>
          <div class="m1pdca-name">Hansei</div>
          <div class="m1pdca-desc">What did I notice today? What did not work? Honest observation without defense. This is how you learn from every cycle, not just big failures.</div>
        </div>
      </div>
      <div class="m1pdca-row">
        <div class="m1pdca-letter" style="background:#065F46;color:#6EE7B7">D</div>
        <div class="m1pdca-body">
          <div class="m1pdca-stage" style="color:#6EE7B7">Do</div>
          <div class="m1pdca-name">Humility</div>
          <div class="m1pdca-desc">You are not the main actor — your team is. Execution comes through enabling them to decide and act, not through your direction alone. Humility is what prevents you from becoming a bottleneck.</div>
        </div>
      </div>
      <div class="m1pdca-row">
        <div class="m1pdca-letter" style="background:#78350F;color:#FCD34D">P</div>
        <div class="m1pdca-body">
          <div class="m1pdca-stage" style="color:#FCD34D">Plan</div>
          <div class="m1pdca-name">Integrity</div>
          <div class="m1pdca-desc">When you plan, you make commitments — about what will happen, when, and how. Integrity is aligning those commitments with your actions. No plan survives without it.</div>
        </div>
      </div>
      <div class="m1pdca-row">
        <div class="m1pdca-letter" style="background:#1e3a8a;color:#93C5FD">A</div>
        <div class="m1pdca-body">
          <div class="m1pdca-stage" style="color:#93C5FD">Act</div>
          <div class="m1pdca-name">Respect</div>
          <div class="m1pdca-desc">Act is where you close the loop — and open the next one. It is where people see whether you valued their work, their time, their ideas. Respect makes them willing to begin again.</div>
        </div>
      </div>
      <div class="m1pdca-quote">"Master yourself first. That is the only way you can ever master a system — or lead a team."</div>
    </div>
  </div>

  <!-- 6: CLOSING -->
  <div class="m1app-screen" id="m1s6">
    <div class="m1close">
      <div class="m1close-label">The Question This Module Leaves You With</div>
      <p class="m1close-q">"When your team thinks of leadership, do they think of you — or do they think of what happens when you are not in the room?"</p>
      <p class="m1close-note">That answer comes from your habits. Not your intentions. Not what you said. What you did, consistently, when no one was watching and when everyone was.</p>
        <p class="m1close-note" style="margin-top:14px">This module asked you to look in the mirror. What did you see?</p>
        <div class="m1close-module-next">
          <div class="m1close-next-label">Coming next</div>
          <div class="m1close-next-title">Module 2 — Leading the Tribe</div>
          <div class="m1close-next-sub">Four habits. A different kind of responsibility.</div>
        </div>
    </div>
  </div>

  <!-- NAV -->
  <div class="m1nav">
    <button class="m1btn" id="m1back" onclick="m1Back()" disabled>← Back</button>
    <div class="m1nav-dots" id="m1dots"></div>
    <button class="m1btn primary" id="m1next" onclick="m1Next()">Next →</button>
  </div>
</div>

<script>
(function(){
  var N=7, cur=0, seen=new Set([0]);
  function go(i){
    if(i<0||i>=N)return;
    cur=i; seen.add(i);
    document.querySelectorAll('.m1app-screen').forEach(function(el,j){
      el.classList.toggle('active',j===cur);
    });
    var pct=cur===0?0:Math.round((cur/(N-1))*100);
    document.getElementById('m1fill').style.width=pct+'%';
    var dots=document.getElementById('m1dots');
    dots.innerHTML='';
    for(var j=0;j<N;j++){
      var d=document.createElement('div');
      d.className='m1nav-dot'+(j===cur?' active':seen.has(j)?' visited':'');
      (function(k){d.onclick=function(){go(k);};})(j);
      dots.appendChild(d);
    }
    document.getElementById('m1back').disabled=cur===0;
    var nb=document.getElementById('m1next');
    if(cur===N-1){nb.textContent='✓ Done';nb.className='m1btn done';}
    else{nb.textContent='Next →';nb.className='m1btn primary';}
    document.getElementById('m1app').scrollIntoView({behavior:'smooth',block:'start'});
  }
  window.m1Go=function(i){go(i);};
  window.m1Next=function(){if(cur<N-1)go(cur+1);};
  window.m1Back=function(){if(cur>0)go(cur-1);};
  go(0);
})();
</script>`,

  // Module 2 - Leading the Tribe
  'leading-tribe': `<link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;1,300&family=Playfair+Display:ital,wght@0,700;1,600&display=swap" rel="stylesheet">

<style>
.m2app *{box-sizing:border-box;margin:0;padding:0}
.m2app{
  font-family:'DM Sans',sans-serif;
  background:#0F172A;
  color:#fff;
  max-width:720px;
  margin:0 auto;
  border-radius:12px;
  overflow:hidden;
  position:relative;
}

/* Progress bar */
.m2app-topbar{height:3px;background:#1E293B}
.m2app-topbar-fill{
  height:100%;
  background:linear-gradient(90deg,#F59E0B,#FCD34D);
  transition:width .5s cubic-bezier(.4,0,.2,1);
  width:0%;
}

/* Screens */
.m2app-screen{display:none;animation:m2fade .32s ease}
.m2app-screen.active{display:block}
@keyframes m2fade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}

/* ── HOME ── */
.m2home{padding:40px 32px 32px;min-height:460px;display:flex;flex-direction:column;justify-content:center}
.m2home-pill{
  display:inline-block;
  background:rgba(245,158,11,.12);
  border:1px solid rgba(245,158,11,.25);
  color:#F59E0B;
  font-size:10px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;
  padding:5px 12px;border-radius:99px;margin-bottom:20px;
}
.m2home h1{
  font-family:'Playfair Display',serif;
  font-size:clamp(26px,5vw,36px);font-weight:700;line-height:1.2;
  color:#fff;margin-bottom:12px;
}
.m2home h1 em{font-style:italic;color:#FCD34D}
.m2home-sub{font-size:14px;color:#94A3B8;line-height:1.7;max-width:460px;margin-bottom:32px;font-weight:300}
.m2home-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:32px}
.m2home-card{
  background:#1E293B;border-radius:10px;padding:14px 10px;text-align:center;
  border-top:2px solid #F59E0B;cursor:pointer;
  transition:background .2s,transform .15s;
}
.m2home-card:hover{background:#334155;transform:translateY(-2px)}
.m2home-card-num{
  font-family:'Playfair Display',serif;font-size:20px;font-weight:700;
  color:#F59E0B;line-height:1;margin-bottom:5px;
}
.m2home-card-name{font-size:10px;color:#64748B;font-weight:500;line-height:1.3}
.m2home-btn{
  display:inline-flex;align-items:center;gap:10px;
  background:#F59E0B;color:#0F172A;font-weight:600;font-size:14px;
  padding:12px 26px;border-radius:8px;border:none;cursor:pointer;
  font-family:'DM Sans',sans-serif;
  transition:background .2s,transform .15s;align-self:flex-start;
}
.m2home-btn:hover{background:#D97706;transform:translateY(-1px)}

/* ── HABIT SCREEN ── */
.m2habit-wrap{min-height:500px}
.m2habit-header{padding:24px 32px 0}
.m2habit-top{display:flex;align-items:center;gap:10px;margin-bottom:18px}
.m2habit-num{
  font-family:'Playfair Display',serif;font-size:38px;font-weight:700;
  color:#F59E0B;line-height:1;min-width:40px;
}
.m2habit-tag{
  font-size:10px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;
  color:#64748B;padding:4px 10px;border:1px solid #334155;border-radius:99px;
}
.m2habit-header h2{
  font-family:'Playfair Display',serif;
  font-size:clamp(20px,3.5vw,26px);font-weight:700;color:#fff;line-height:1.25;margin-bottom:6px;
}
.m2habit-essence{
  font-size:13px;font-style:italic;color:#FCD34D;margin-bottom:20px;font-weight:300;
}
.m2habit-img{
  width:100%;display:block;
  max-height:190px;object-fit:cover;
  margin-bottom:0;
}
.m2habit-img.contain{object-fit:contain;background:#1E293B}
.m2habit-content{padding:20px 32px 24px}

/* PDCA badge */
.m2habit-pdca{
  display:inline-flex;align-items:center;gap:8px;
  padding:8px 14px;border-radius:8px;margin-bottom:20px;font-size:12px;
}
.m2habit-pdca-l{
  font-family:'Playfair Display',serif;font-size:18px;font-weight:700;line-height:1;
}

/* Key points */
.m2keys{display:flex;flex-direction:column;gap:8px}
.m2key{
  display:flex;gap:12px;align-items:flex-start;
  background:#1E293B;border-radius:8px;padding:12px 14px;
}
.m2key-dot{width:6px;height:6px;border-radius:50%;background:#F59E0B;flex-shrink:0;margin-top:7px}
.m2key-text{font-size:13px;color:#fff;line-height:1.55}

/* ── PDCA SCREEN ── */
.m2pdca-wrap{padding:28px 32px 24px;min-height:460px}
.m2pdca-wrap h2{
  font-family:'Playfair Display',serif;font-size:22px;font-weight:700;
  color:#fff;margin-bottom:6px;
}
.m2pdca-wrap .sub{font-size:13px;color:#64748B;margin-bottom:24px;font-weight:300}
.m2pdca-row{
  display:flex;gap:10px;align-items:stretch;margin-bottom:8px;
}
.m2pdca-letter{
  width:42px;flex-shrink:0;border-radius:8px;
  display:flex;align-items:center;justify-content:center;
  font-family:'Playfair Display',serif;font-size:20px;font-weight:700;
}
.m2pdca-body{flex:1;background:#1E293B;border-radius:8px;padding:13px 15px}
.m2pdca-stage{font-size:10px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;opacity:.65;margin-bottom:2px}
.m2pdca-name{font-size:14px;font-weight:600;color:#fff;margin-bottom:3px}
.m2pdca-desc{font-size:12px;color:#94A3B8;line-height:1.5;font-weight:300}
.m2pdca-quote{
  background:#1A2744;border-left:3px solid #F59E0B;
  border-radius:0 8px 8px 0;padding:14px 16px;margin-top:18px;
  font-size:13px;font-style:italic;color:#FCD34D;
  line-height:1.6;font-family:'Playfair Display',serif;
}

/* ── CLOSING SCREEN ── */
.m2close{
  padding:48px 32px;min-height:400px;
  display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;
}
.m2close-label{
  font-size:10px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;
  color:#64748B;margin-bottom:18px;
}
.m2close-q{
  font-family:'Playfair Display',serif;
  font-size:clamp(17px,3.2vw,22px);font-style:italic;color:#FCD34D;
  line-height:1.65;max-width:500px;margin-bottom:28px;
}
.m2close-note{font-size:13px;color:#64748B;line-height:1.65;max-width:380px;font-weight:300}

/* ── NAV ── */
.m2nav{
  display:flex;align-items:center;justify-content:space-between;
  padding:14px 20px;background:#0D1526;border-top:1px solid #1E293B;gap:10px;
}
.m2nav-dots{display:flex;gap:5px;flex:1;justify-content:center}
.m2nav-dot{
  width:6px;height:6px;border-radius:50%;background:#334155;
  transition:all .3s;cursor:pointer;
}
.m2nav-dot.active{width:18px;border-radius:3px;background:#F59E0B}
.m2nav-dot.visited{background:#78350F}
.m2btn{
  background:#1E293B;color:#94A3B8;border:1px solid #334155;
  border-radius:7px;padding:9px 15px;font-size:12px;font-weight:600;
  font-family:'DM Sans',sans-serif;cursor:pointer;
  transition:all .2s;display:flex;align-items:center;gap:5px;white-space:nowrap;
}
.m2btn:hover{background:#334155;color:#fff}
.m2btn.primary{background:#F59E0B;color:#0F172A;border-color:#F59E0B}
.m2btn.primary:hover{background:#D97706;border-color:#D97706}
.m2btn.done{background:#10B981;color:#fff;border-color:#10B981}
.m2btn:disabled{opacity:.3;cursor:not-allowed;pointer-events:none}

/* ── SECTION LABEL ── */
.m2slabel{
  display:flex;align-items:center;gap:8px;padding:16px 32px 0;
  font-size:10px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#F59E0B;
}
.m2slabel-line{flex:1;height:1px;background:#1E293B}

/* Body text paragraph in habit screens */
.m2habit-body-text{
  font-size:13.5px;color:#CBD5E1;line-height:1.78;font-weight:300;
  margin-bottom:18px;
}

/* Reflect box */
.m2habit-reflect{
  background:rgba(245,158,11,.08);
  border:1px solid rgba(245,158,11,.2);
  border-radius:8px;
  padding:14px 16px;
  margin-top:16px;
}
.m2habit-reflect-label{
  font-size:9px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;
  color:#F59E0B;margin-bottom:6px;
}
.m2habit-reflect p{
  font-size:13px;color:#FCD34D;line-height:1.6;
  font-style:italic;font-weight:300;font-family:'Playfair Display',serif;
}

/* Closing — next module teaser */
.m2close-module-next{
  margin-top:32px;
  background:#1E293B;
  border-radius:10px;
  padding:18px 22px;
  text-align:center;
  border-top:2px solid #F59E0B;
  max-width:360px;
}
.m2close-next-label{
  font-size:9px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;
  color:#64748B;margin-bottom:6px;
}
.m2close-next-title{
  font-family:'Playfair Display',serif;
  font-size:16px;font-weight:700;color:#fff;margin-bottom:4px;
}
.m2close-next-sub{font-size:12px;color:#64748B;font-weight:300}

/* Closing note spacing */
.m2close-note + .m2close-note{margin-top:14px}

/* Mobile */
@media(max-width:480px){
  .m2home,.m2habit-header,.m2habit-content,.m2pdca-wrap,.m2close{padding-left:18px;padding-right:18px}
  .m2home-grid{grid-template-columns:1fr 1fr}
  .m2slabel{padding-left:18px;padding-right:18px}
  .m2nav{padding:12px 14px}
}
</style>

<div class="m2app" id="m2app">
  <div class="m2app-topbar"><div class="m2app-topbar-fill" id="m2fill"></div></div>

  <!-- 0: HOME -->
  <div class="m2app-screen active" id="m2s0">
    <div class="m2home">
      <div class="m2home-pill">Module 2 &nbsp;·&nbsp; Leading the Tribe</div>
      <h1>Four Habits.<br><em>One Tribe.</em></h1>
      <p class="m2home-sub">A quick walkthrough of everything you covered — the four habits, how they connect to PDCA, and the question they leave you with.</p>
      <div class="m2home-grid">
        <div class="m2home-card" onclick="m2Go(1)">
          <div class="m2home-card-num">5</div>
          <div class="m2home-card-name">Visual Management</div>
        </div>
        <div class="m2home-card" onclick="m2Go(2)">
          <div class="m2home-card-num" style="color:#10B981">6</div>
          <div class="m2home-card-name">The Tribe</div>
        </div>
        <div class="m2home-card" onclick="m2Go(3)">
          <div class="m2home-card-num" style="color:#3B82F6">7</div>
          <div class="m2home-card-name">Mendoumi</div>
        </div>
        <div class="m2home-card" onclick="m2Go(4)">
          <div class="m2home-card-num" style="color:#FCD34D">8</div>
          <div class="m2home-card-name">Celebrating</div>
        </div>
      </div>
      <button class="m2home-btn" onclick="m2Go(1)">Begin review →</button>
    </div>
  </div>

  <!-- 1: HABIT 5 -->
  <div class="m2app-screen" id="m2s1">
    <div class="m2slabel">Habit 5 <div class="m2slabel-line"></div></div>
    <div class="m2habit-wrap">
      <div class="m2habit-header">
        <div class="m2habit-top">
          <div class="m2habit-num">5</div>
          <div class="m2habit-tag">Visual Management</div>
        </div>
        <h2>If it is not on the board, it does not exist.</h2>
        <p class="m2habit-essence">"The board is not a report. It is the shared plan made visible."</p>
      </div>
      <img class="m2habit-img"
        src="/images/m2-h5-embed-hero-board.webp"
        alt="Visual Management" />
      <div class="m2habit-content">
        <div class="m2habit-pdca" style="background:rgba(59,130,246,.12);border:1px solid rgba(59,130,246,.25)">
          <span class="m2habit-pdca-l" style="color:#93C5FD">P</span>
          <span style="color:#93C5FD;font-size:11px">PLAN — The board makes the plan visible to everyone, every day</span>
        </div>
        <p class="m2habit-body-text">Visual Management is often misunderstood as a whiteboard with numbers on it. That is the form, not the habit. The habit is the daily discipline of making your team's real situation visible — not the comfortable version, the actual one — so that every morning begins with an honest conversation about what is happening, what needs attention, and who owns the next step.</p>
        <div class="m2keys">
          <div class="m2key"><div class="m2key-dot"></div><div class="m2key-text"><strong>The board is a conversation tool.</strong> If the daily huddle ends with everyone nodding and returning to their station — no problem raised, no question asked, no number challenged — the board has not done its job. It is decorative.</div></div>
          <div class="m2key"><div class="m2key-dot"></div><div class="m2key-text"><strong>Everyone owns it — or no one does.</strong> When the manager prepares the board before the team arrives, it becomes their report. When the team owns each column — updates it, challenges it, presents it — it becomes a leadership tool.</div></div>
          <div class="m2key"><div class="m2key-dot"></div><div class="m2key-text"><strong>Go to the Genba before the huddle.</strong> Numbers are a pointer. The floor is the explanation. A leader who reads the board in the meeting room and decides what it means — without walking the work — is managing a story, not a situation.</div></div>
          <div class="m2key"><div class="m2key-dot"></div><div class="m2key-text"><strong>Ask the uncomfortable question.</strong> If five minutes pass without a problem raised, say it: "What are we not saying?" Then wait. That pause is where the real board meeting begins.</div></div>
        </div>
        <div class="m2habit-reflect">
          <div class="m2habit-reflect-label">Reflect</div>
          <p>Who, on your team, owns each column of your board — by name? If you cannot answer that, the board belongs to nobody.</p>
        </div>
      </div>
    </div>
  </div>

  <!-- 2: HABIT 6 -->
  <div class="m2app-screen" id="m2s2">
    <div class="m2slabel">Habit 6 <div class="m2slabel-line"></div></div>
    <div class="m2habit-wrap">
      <div class="m2habit-header">
        <div class="m2habit-top">
          <div class="m2habit-num" style="color:#10B981">6</div>
          <div class="m2habit-tag">Building the Tribe</div>
        </div>
        <h2>Teams do not become tribes by accident.</h2>
        <p class="m2habit-essence">"Shared purpose. Daily presence. Genuine attention to individuals."</p>
      </div>
      <img class="m2habit-img contain"
        src="/images/m2-h6-square.webp"
        alt="Building the Tribe" />
      <div class="m2habit-content">
        <div class="m2habit-pdca" style="background:rgba(16,185,129,.12);border:1px solid rgba(16,185,129,.25)">
          <span class="m2habit-pdca-l" style="color:#6EE7B7">D</span>
          <span style="color:#6EE7B7;font-size:11px">DO — Execution happens through the tribe, not individuals waiting for direction</span>
        </div>
        <p class="m2habit-body-text">Teams are assigned. Tribes are built — through shared purpose, daily presence, and genuine attention to individuals. The difference between the two is not the people. It is the leader. A tribe is not built through team-building events or away-days. It is formed through hundreds of unremarkable daily moments that accumulate into trust, shared identity, and the willingness to act for each other rather than alongside each other.</p>
        <div class="m2keys">
          <div class="m2key"><div class="m2key-dot" style="background:#10B981"></div><div class="m2key-text"><strong style="color:#10B981">Monozukuri</strong> — The craft of making things. Not just completing tasks — doing the work with pride, skill, and the continuous desire to improve. A tribe where Monozukuri is alive cares about quality, not just output.</div></div>
          <div class="m2key"><div class="m2key-dot" style="background:#10B981"></div><div class="m2key-text"><strong style="color:#10B981">Hitozukuri</strong> — The craft of developing people. This is not HR's responsibility. It is the leader's daily work at the Genba — noticing what each person is capable of, and creating the conditions for them to reach it.</div></div>
          <div class="m2key"><div class="m2key-dot" style="background:#10B981"></div><div class="m2key-text"><strong style="color:#10B981">Kotozukuri</strong> — The craft of creating meaning. Why does the work matter? A tribe needs a shared answer to that question — not the corporate poster version, the honest one that people actually feel.</div></div>
          <div class="m2key"><div class="m2key-dot" style="background:#10B981"></div><div class="m2key-text"><strong>Tribes raise problems because it is safe to.</strong> In a team, problems are concealed until they escalate. In a tribe, they surface daily — because the leader has built the conditions for honesty.</div></div>
        </div>
        <div class="m2habit-reflect">
          <div class="m2habit-reflect-label">Reflect</div>
          <p>Could your team describe their shared purpose in one sentence — without looking at any poster or document? Their answer tells you where the tribe currently is.</p>
        </div>
      </div>
    </div>
  </div>

  <!-- 3: HABIT 7 -->
  <div class="m2app-screen" id="m2s3">
    <div class="m2slabel">Habit 7 <div class="m2slabel-line"></div></div>
    <div class="m2habit-wrap">
      <div class="m2habit-header">
        <div class="m2habit-top">
          <div class="m2habit-num" style="color:#3B82F6">7</div>
          <div class="m2habit-tag">Mendoumi</div>
        </div>
        <h2>Wise, responsible care that develops people.</h2>
        <p class="m2habit-essence">"Not indulgence. Not distance. A daily leadership discipline."</p>
      </div>
      <img class="m2habit-img contain"
        src="/images/m2-h7-mendoumi.webp"
        alt="Mendoumi" />
      <div class="m2habit-content">
        <div class="m2habit-pdca" style="background:rgba(245,158,11,.12);border:1px solid rgba(245,158,11,.25)">
          <span class="m2habit-pdca-l" style="color:#FCD34D">C</span>
          <span style="color:#FCD34D;font-size:11px">CHECK — The human check alongside the operational one</span>
        </div>
        <p class="m2habit-body-text">Mendoumi is wise, responsible care — the active daily practice of knowing and serving the people in your charge. Not pastoral care. Not friendship. Not managing feelings. The discipline of noticing your people specifically — their situations, not just their numbers — responding to small problems quickly before they become large ones, teaching through your own example, and developing independence rather than dependence.</p>
        <div class="m2keys">
          <div class="m2key"><div class="m2key-dot" style="background:#3B82F6"></div><div class="m2key-text"><strong>Language matters.</strong> A team member — not a resource, not a subordinate. A person who sees problems, risks, inefficiencies, and opportunities for improvement every single day. The word you use signals what you believe about the people in your charge.</div></div>
          <div class="m2key"><div class="m2key-dot" style="background:#3B82F6"></div><div class="m2key-text"><strong>What you notice matters as much as what you ask.</strong> A leader who walks past someone and notices they seem quieter than usual today — and checks — is practising Mendoumi before a single word is spoken.</div></div>
          <div class="m2key"><div class="m2key-dot" style="background:#3B82F6"></div><div class="m2key-text"><strong>The Andon signal is a test.</strong> When a team member raises a problem, they are performing an act of responsibility. How the leader responds determines whether the next problem gets raised — or stays hidden.</div></div>
          <div class="m2key"><div class="m2key-dot" style="background:#3B82F6"></div><div class="m2key-text"><strong>Know your limits.</strong> A leader observes, listens, and responds — but does not diagnose. Responsible care includes knowing when to refer: to HR, to health and safety, to occupational health, or to someone with the right expertise.</div></div>
        </div>
        <div class="m2habit-reflect">
          <div class="m2habit-reflect-label">Reflect</div>
          <p>Can you name, right now, one specific non-operational challenge that each of your direct reports is currently navigating? What you cannot answer tells you where your attention needs to go.</p>
        </div>
      </div>
    </div>
  </div>

  <!-- 4: HABIT 8 -->
  <div class="m2app-screen" id="m2s4">
    <div class="m2slabel">Habit 8 <div class="m2slabel-line"></div></div>
    <div class="m2habit-wrap">
      <div class="m2habit-header">
        <div class="m2habit-top">
          <div class="m2habit-num" style="color:#FCD34D">8</div>
          <div class="m2habit-tag">Celebrating</div>
        </div>
        <h2>Gratitude expressed publicly and specifically.</h2>
        <p class="m2habit-essence">"A leadership duty. Not a personality trait. Not an event."</p>
      </div>
      <img class="m2habit-img"
        src="/images/m2-h8-image.webp"
        alt="Celebrating" />
      <div class="m2habit-content">
        <div class="m2habit-pdca" style="background:rgba(252,211,77,.1);border:1px solid rgba(252,211,77,.2)">
          <span class="m2habit-pdca-l" style="color:#FDE68A">A</span>
          <span style="color:#FDE68A;font-size:11px">ACT — Closes the loop. Reinforces the standard. Fuels the next cycle.</span>
        </div>
        <p class="m2habit-body-text">Most leaders celebrate too rarely, too generically, and too privately. They wait for the significant milestone. They say "great job." They tell the person in a quiet moment. Celebrating — as a leadership habit — flips all three of those patterns. It asks you to be specific, consistent, and public. Not because it is nice to receive recognition, but because the tribe learns what the leader values by watching what they choose to name and acknowledge in front of everyone.</p>
        <div class="m2keys">
          <div class="m2key"><div class="m2key-dot" style="background:#FCD34D"></div><div class="m2key-text"><strong>The three-element formula.</strong> <span style="color:#FCD34D">What</span> you saw — the specific action, not the category. <span style="color:#FCD34D">Why</span> it mattered — connect it to the standard or the tribe. <span style="color:#FCD34D">When</span> — right now, not at the end of the week. All three, every time.</div></div>
          <div class="m2key"><div class="m2key-dot" style="background:#FCD34D"></div><div class="m2key-text"><strong>Do not wait for the big win.</strong> PDCA runs in small cycles — daily, per shift, weekly. Each one deserves its own Act moment. A specific acknowledgment at the morning huddle is an Act step. Thirty seconds. It closes one loop and opens the next.</div></div>
          <div class="m2key"><div class="m2key-dot" style="background:#FCD34D"></div><div class="m2key-text"><strong>Say it publicly.</strong> Private recognition reaches one person. Public recognition tells the whole tribe what the leader values — and models the standard for everyone watching.</div></div>
          <div class="m2key"><div class="m2key-dot" style="background:#FCD34D"></div><div class="m2key-text"><strong>What goes unacknowledged teaches the tribe it does not matter.</strong> Every time a genuine moment of effort or improvement passes unnamed, the tribe receives a signal — even if none was intended.</div></div>
        </div>
        <div class="m2habit-reflect">
          <div class="m2habit-reflect-label">Reflect</div>
          <p>When did you last name a specific person for a specific action, publicly, in front of your team? If you cannot remember — the Act step has been silent. The tribe has felt it.</p>
        </div>
      </div>
    </div>
  </div>

  <!-- 5: PDCA -->
  <div class="m2app-screen" id="m2s5">
    <div class="m2slabel">The Connection <div class="m2slabel-line"></div></div>
    <div class="m2pdca-wrap">
      <h2>Four Habits. One PDCA Cycle.</h2>
      <p class="sub">PDCA without these habits produces data. With them, it produces people who own the improvement.</p>
      <div class="m2pdca-row">
        <div class="m2pdca-letter" style="background:#1e3a8a;color:#93C5FD">P</div>
        <div class="m2pdca-body">
          <div class="m2pdca-stage" style="color:#93C5FD">Plan</div>
          <div class="m2pdca-name">Visual Management</div>
          <div class="m2pdca-desc">The board makes the plan visible — creating the shared reality the tribe needs to operate from. Without it, every person is working from a different version of the truth, and the plan belongs only to the leader's head.</div>
        </div>
      </div>
      <div class="m2pdca-row">
        <div class="m2pdca-letter" style="background:#065F46;color:#6EE7B7">D</div>
        <div class="m2pdca-body">
          <div class="m2pdca-stage" style="color:#6EE7B7">Do</div>
          <div class="m2pdca-name">Building the Tribe</div>
          <div class="m2pdca-desc">Execution is collective — not individually assigned and silently managed. A team executes plans. A tribe executes them together, raises problems during Do rather than after, and does not require the leader to hold everything together.</div>
        </div>
      </div>
      <div class="m2pdca-row">
        <div class="m2pdca-letter" style="background:#78350F;color:#FCD34D">C</div>
        <div class="m2pdca-body">
          <div class="m2pdca-stage" style="color:#FCD34D">Check</div>
          <div class="m2pdca-name">Mendoumi</div>
          <div class="m2pdca-desc">Check is not only operational. The human element of the tribe must also be checked. Mendoumi — walking the Genba with genuine attention — catches problems upstream of the data. That is a faster and often more accurate Check than any dashboard.</div>
        </div>
      </div>
      <div class="m2pdca-row">
        <div class="m2pdca-letter" style="background:#713F12;color:#FDE68A">A</div>
        <div class="m2pdca-body">
          <div class="m2pdca-stage" style="color:#FDE68A">Act</div>
          <div class="m2pdca-name">Celebrating</div>
          <div class="m2pdca-desc">Act closes the loop and opens the next one. Celebrating what worked — specifically, publicly, immediately — reinforces the standard, signals what to keep, and gives the tribe the energy to begin again. Without it, the cycle completes in silence and the team's investment in improvement gradually diminishes.</div>
        </div>
      </div>
      <div class="m2pdca-quote">"Remove any one of these habits and the cycle weakens. They work together — or they do not truly work."</div>
    </div>
  </div>

  <!-- 6: CLOSING -->
  <div class="m2app-screen" id="m2s6">
    <div class="m2close">
      <div class="m2close-label">The Question This Module Leaves You With</div>
      <p class="m2close-q">"If your team had to describe your leadership in three words — would those words reflect who you actually are, or who you wish you were?"</p>
      <p class="m2close-note">Take that question to the floor. Not as a thought experiment — as a genuine Genba observation this week. Watch how your team interacts with the board. Notice who raises problems and who does not. See who you know specifically and who you have been managing at a distance. Observe what you choose to acknowledge — and what you let pass.</p>
        <p class="m2close-note" style="margin-top:14px">The answer to that question is already visible. You just have to look for it honestly.</p>
        <div class="m2close-module-next">
          <div class="m2close-next-label">Coming next</div>
          <div class="m2close-next-title">Module 3 — Leading Through Problem-Solving</div>
          <div class="m2close-next-sub">Four habits. A different kind of leadership challenge.</div>
        </div>
    </div>
  </div>

  <!-- NAV -->
  <div class="m2nav">
    <button class="m2btn" id="m2back" onclick="m2Back()" disabled>← Back</button>
    <div class="m2nav-dots" id="m2dots"></div>
    <button class="m2btn primary" id="m2next" onclick="m2Next()">Next →</button>
  </div>
</div>

<script>
(function(){
  var N=7, cur=0, seen=new Set([0]);
  function go(i){
    if(i<0||i>=N)return;
    cur=i; seen.add(i);
    document.querySelectorAll('.m2app-screen').forEach(function(el,j){
      el.classList.toggle('active',j===cur);
    });
    var pct=cur===0?0:Math.round((cur/(N-1))*100);
    document.getElementById('m2fill').style.width=pct+'%';
    var dots=document.getElementById('m2dots');
    dots.innerHTML='';
    for(var j=0;j<N;j++){
      var d=document.createElement('div');
      d.className='m2nav-dot'+(j===cur?' active':seen.has(j)?' visited':'');
      (function(k){d.onclick=function(){go(k);};})(j);
      dots.appendChild(d);
    }
    document.getElementById('m2back').disabled=cur===0;
    var nb=document.getElementById('m2next');
    if(cur===N-1){nb.textContent='✓ Done';nb.className='m2btn done';}
    else{nb.textContent='Next →';nb.className='m2btn primary';}
    document.getElementById('m2app').scrollIntoView({behavior:'smooth',block:'start'});
  }
  window.m2Go=function(i){go(i);};
  window.m2Next=function(){if(cur<N-1)go(cur+1);};
  window.m2Back=function(){if(cur>0)go(cur-1);};
  go(0);
})();
</script>`,

  // Module 3 - Leading Through Problem-Solving
  'problem-solving': `<link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap" rel="stylesheet">

<style>
/* ─── RESET & BASE ─────────────────────────────────────────────────────────── */
.ms3 *{box-sizing:border-box;margin:0;padding:0}
.ms3{font-family:'DM Sans',sans-serif;background:#0F172A;color:#fff;max-width:720px;margin:0 auto;padding:0 0 48px;border-radius:12px;overflow:hidden}

/* ─── VIDEO ──────────────────────────────────────────────────────────────────*/
.ms3-video-wrap{position:relative;width:100%;padding-top:56.25%;background:#000}
.ms3-video-wrap iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.ms3-video-caption{font-size:11px;color:#64748B;padding:6px 20px 0;font-style:italic}

/* ─── HEADER ─────────────────────────────────────────────────────────────────*/
.ms3-header{padding:28px 24px 0}
.ms3-eyebrow{font-size:10px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#F59E0B;margin-bottom:6px}
.ms3-h1{font-size:26px;font-weight:700;color:#fff;line-height:1.18;margin-bottom:8px}
.ms3-tagline{font-size:13px;color:#94A3B8;line-height:1.6;max-width:560px;margin-bottom:24px}
.ms3-divider{height:2px;background:linear-gradient(90deg,#F59E0B 0%,rgba(245,158,11,0.1) 100%);border-radius:2px;margin-bottom:28px}

/* ─── PILLAR SUMMARY ─────────────────────────────────────────────────────────*/
.ms3-pillar{background:#1E293B;border-radius:10px;padding:16px 18px;margin:0 24px 28px;display:flex;align-items:center;gap:14px;border-left:4px solid #F59E0B}
.ms3-pillar-icon{font-size:28px;flex-shrink:0}
.ms3-pillar-text{}
.ms3-pillar-label{font-size:10px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#F59E0B;margin-bottom:3px}
.ms3-pillar-title{font-size:15px;font-weight:600;color:#fff}
.ms3-pillar-sub{font-size:12px;color:#64748B;margin-top:2px}

/* ─── HABIT NAV TABS ─────────────────────────────────────────────────────────*/
.ms3-nav{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:0 24px;margin-bottom:20px}
.ms3-tab{background:#1E293B;border:2px solid transparent;border-radius:8px;padding:10px 6px;cursor:pointer;text-align:center;transition:all .2s ease;position:relative;overflow:hidden}
.ms3-tab::before{content:'';position:absolute;inset:0;opacity:0;transition:opacity .2s}
.ms3-tab:hover{transform:translateY(-1px)}
.ms3-tab.active{border-color:var(--hc)}
.ms3-tab.active::before{opacity:.08;background:var(--hc)}
.ms3-tab-num{font-size:9px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--hc);margin-bottom:4px}
.ms3-tab-name{font-size:11px;font-weight:600;color:#fff;line-height:1.3}
.ms3-tab-dot{width:6px;height:6px;border-radius:50%;background:var(--hc);margin:6px auto 0;opacity:0;transition:opacity .2s}
.ms3-tab.active .ms3-tab-dot{opacity:1}

/* ─── HABIT PANEL ────────────────────────────────────────────────────────────*/
.ms3-panel{display:none;padding:0 24px;animation:ms3fadein .25s ease}
.ms3-panel.active{display:block}
@keyframes ms3fadein{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}

.ms3-panel-header{border-radius:10px;padding:18px 20px;margin-bottom:16px;border-left:5px solid var(--hc)}
.ms3-panel-tag{font-size:10px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--hc);margin-bottom:5px}
.ms3-panel-title{font-size:20px;font-weight:700;color:#fff;line-height:1.2;margin-bottom:6px}
.ms3-panel-essence{font-size:13px;color:#CBD5E1;line-height:1.6;font-style:italic}

/* ─── HABIT IMAGE ────────────────────────────────────────────────────────────*/
.ms3-habit-img{width:100%;border-radius:8px;display:block;margin-bottom:16px}

/* ─── KEY POINTS ─────────────────────────────────────────────────────────────*/
.ms3-points-title{font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#64748B;margin-bottom:10px}
.ms3-points{display:flex;flex-direction:column;gap:8px;margin-bottom:20px}
.ms3-point{background:#1E293B;border-radius:8px;padding:13px 15px;display:flex;align-items:flex-start;gap:12px}
.ms3-point-bar{width:3px;min-width:3px;border-radius:2px;background:var(--hc);align-self:stretch;margin-top:1px}
.ms3-point-body{}
.ms3-point-label{font-size:12px;font-weight:600;color:#fff;margin-bottom:3px}
.ms3-point-text{font-size:11px;color:#94A3B8;line-height:1.5}

/* ─── PDCA BADGE ─────────────────────────────────────────────────────────────*/
.ms3-pdca-row{display:flex;gap:8px;margin-bottom:20px;flex-wrap:wrap}
.ms3-pdca-badge{display:flex;align-items:center;gap:6px;background:#1E293B;border-radius:6px;padding:7px 11px}
.ms3-pdca-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0}
.ms3-pdca-text{font-size:11px;color:#94A3B8}
.ms3-pdca-text strong{color:#fff;font-weight:600}

/* ─── REFLECT BOX ────────────────────────────────────────────────────────────*/
.ms3-reflect{background:#0D2418;border:1px solid rgba(16,185,129,.25);border-radius:8px;padding:14px 16px;margin-bottom:6px}
.ms3-reflect-label{font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#10B981;margin-bottom:8px}
.ms3-reflect-q{font-size:12px;color:#CBD5E1;line-height:1.65;font-style:italic}

/* ─── PDCA INTEGRATION PANEL ────────────────────────────────────────────────*/
.ms3-integration{padding:0 24px;display:none;animation:ms3fadein .25s ease}
.ms3-integration.active{display:block}
.ms3-int-title{font-size:18px;font-weight:700;color:#fff;margin-bottom:6px}
.ms3-int-sub{font-size:13px;color:#94A3B8;line-height:1.6;margin-bottom:18px}
.ms3-pdca-cards{display:flex;flex-direction:column;gap:8px;margin-bottom:20px}
.ms3-pdca-card{border-radius:8px;overflow:hidden;display:flex;align-items:stretch}
.ms3-pdca-card-phase{min-width:72px;width:72px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;letter-spacing:.1em;color:#0F172A;text-transform:uppercase}
.ms3-pdca-card-body{padding:12px 14px;flex:1;background:#1E293B}
.ms3-pdca-card-habit{font-size:11px;font-weight:600;margin-bottom:3px}
.ms3-pdca-card-desc{font-size:11px;color:#94A3B8;line-height:1.5}

/* ─── COMPLETION SECTION ─────────────────────────────────────────────────────*/
.ms3-complete{padding:0 24px;display:none;animation:ms3fadein .25s ease}
.ms3-complete.active{display:block}
.ms3-complete-box{background:#1E293B;border-radius:10px;padding:24px;text-align:center;border-top:3px solid #F59E0B;margin-bottom:20px}
.ms3-complete-icon{font-size:40px;margin-bottom:12px}
.ms3-complete-title{font-size:20px;font-weight:700;color:#fff;margin-bottom:8px}
.ms3-complete-sub{font-size:13px;color:#94A3B8;line-height:1.65;margin-bottom:20px;max-width:480px;margin-left:auto;margin-right:auto}
.ms3-checklist{text-align:left;display:flex;flex-direction:column;gap:7px;margin-bottom:20px}
.ms3-check-item{display:flex;align-items:center;gap:10px;background:#0F172A;border-radius:7px;padding:10px 14px}
.ms3-check-color{width:10px;height:10px;border-radius:50%;flex-shrink:0}
.ms3-check-text{font-size:12px;color:#CBD5E1}
.ms3-quote-box{background:#2A1505;border-left:4px solid #F59E0B;border-radius:0 8px 8px 0;padding:14px 18px;margin-bottom:8px}
.ms3-quote-text{font-family:'DM Sans',sans-serif;font-style:italic;font-size:14px;color:#fff;line-height:1.6;margin-bottom:6px}
.ms3-quote-attr{font-size:11px;color:#94A3B8}

/* ─── APP PATHS ──────────────────────────────────────────────────────────────*/
.ms3-app-paths{display:flex;flex-direction:column;gap:8px;margin-bottom:4px}
.ms3-app{background:#0D2418;border-left:4px solid #10B981;border-radius:0 8px 8px 0;padding:12px 15px}
.ms3-app-icon{font-size:11px;font-weight:600;color:#10B981;margin-bottom:4px}
.ms3-app-path{font-size:12px;color:#94A3B8;margin-bottom:3px}
.ms3-app-path strong{color:#F59E0B}
.ms3-app-note{font-size:11px;color:#64748B;font-style:italic}

/* ─── SECTION NAV ────────────────────────────────────────────────────────────*/
.ms3-section-nav{display:flex;gap:6px;padding:0 24px;margin-bottom:24px;flex-wrap:wrap}
.ms3-snav-btn{background:#1E293B;border:1.5px solid #334155;border-radius:6px;padding:7px 14px;font-size:11px;font-weight:600;color:#94A3B8;cursor:pointer;transition:all .18s;font-family:'DM Sans',sans-serif}
.ms3-snav-btn:hover{border-color:#F59E0B;color:#F59E0B}
.ms3-snav-btn.active{background:#F59E0B;border-color:#F59E0B;color:#0F172A}

/* ─── PROGRESS BAR ───────────────────────────────────────────────────────────*/
.ms3-progress-wrap{padding:0 24px;margin-bottom:6px}
.ms3-progress-label{font-size:10px;color:#64748B;margin-bottom:5px;display:flex;justify-content:space-between}
.ms3-progress-track{height:3px;background:#1E293B;border-radius:2px;overflow:hidden}
.ms3-progress-fill{height:100%;background:#F59E0B;border-radius:2px;transition:width .4s ease}

/* ─── FOOTER ─────────────────────────────────────────────────────────────────*/
.ms3-footer{padding:20px 24px 0;border-top:1px solid #1E293B;margin-top:32px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px}
.ms3-footer-credit{font-size:11px;color:#334155}
.ms3-footer-tag{font-size:10px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:#1E293B}

/* ─── MOBILE ─────────────────────────────────────────────────────────────────*/
@media(max-width:480px){
  .ms3-nav{grid-template-columns:repeat(2,1fr)}
  .ms3-h1{font-size:22px}
  .ms3-section-nav{gap:4px}
  .ms3-snav-btn{font-size:10px;padding:6px 10px}
}
</style>

<div class="ms3">

  <!-- VIDEO -->
  <div class="ms3-video-wrap">
    <iframe
      src="https://www.youtube-nocookie.com/embed/eW2dbynlAV0?rel=0&modestbranding=1&color=white"
      title="Module 3 Summary — Leading Through Problem-Solving | Genba Ikigai Foundations"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowfullscreen loading="lazy">
    </iframe>
  </div>
  <p class="ms3-video-caption">Module 3 Summary — Leading Through Problem-Solving · Mark Forkun · Genba Ikigai Foundations</p>
  <p style="font-size:11px;color:#94A3B8;text-align:center;margin:4px 0 10px">Video not playing? <a href="https://www.youtube.com/watch?v=eW2dbynlAV0" target="_blank" rel="noopener" style="color:#F59E0B;font-weight:600">Watch it directly on YouTube</a></p>

  <!-- HEADER -->
  <div class="ms3-header">
    <div class="ms3-eyebrow">Module 3 · Summary</div>
    <div class="ms3-h1">Leading Through<br>Problem-Solving</div>
    <p class="ms3-tagline">Four habits. One integrated system. The leader's job is not to be the best problem-solver in the room — it is to make the room full of problem-solvers.</p>
    <div class="ms3-divider"></div>
  </div>

  <!-- PILLAR -->
  <div class="ms3-pillar">
    <div class="ms3-pillar-icon">⚙️</div>
    <div class="ms3-pillar-text">
      <div class="ms3-pillar-label">Pillar 3 · Habits 9 – 12</div>
      <div class="ms3-pillar-title">Leading Through Problem-Solving</div>
      <div class="ms3-pillar-sub">Builds on Leading Self (M1) and Leading the Tribe (M2)</div>
    </div>
  </div>

  <!-- PROGRESS -->
  <div class="ms3-progress-wrap">
    <div class="ms3-progress-label">
      <span id="ms3-prog-label">Explore the habits below</span>
      <span id="ms3-prog-pct">0%</span>
    </div>
    <div class="ms3-progress-track">
      <div class="ms3-progress-fill" id="ms3-progress" style="width:0%"></div>
    </div>
  </div>

  <!-- SECTION NAV -->
  <div class="ms3-section-nav" style="margin-top:14px">
    <button class="ms3-snav-btn active" onclick="ms3Section('habits')">The Four Habits</button>
    <button class="ms3-snav-btn" onclick="ms3Section('integration')">PDCA Integration</button>
    <button class="ms3-snav-btn" onclick="ms3Section('complete')">Completion</button>
  </div>

  <!-- ═══ HABITS SECTION ═══════════════════════════════════════════════════════ -->
  <div id="ms3-habits">

    <!-- Habit Tabs -->
    <div class="ms3-nav">
      <div class="ms3-tab active" style="--hc:#10B981" onclick="ms3Tab(9)" id="ms3-tab-9">
        <div class="ms3-tab-num">Habit 9</div>
        <div class="ms3-tab-name">Improving Flow</div>
        <div class="ms3-tab-dot"></div>
      </div>
      <div class="ms3-tab" style="--hc:#3B82F6" onclick="ms3Tab(10)" id="ms3-tab-10">
        <div class="ms3-tab-num">Habit 10</div>
        <div class="ms3-tab-name">Problem-Solving Coach</div>
        <div class="ms3-tab-dot"></div>
      </div>
      <div class="ms3-tab" style="--hc:#F59E0B" onclick="ms3Tab(11)" id="ms3-tab-11">
        <div class="ms3-tab-num">Habit 11</div>
        <div class="ms3-tab-name">Knowing the Numbers</div>
        <div class="ms3-tab-dot"></div>
      </div>
      <div class="ms3-tab" style="--hc:#FCD34D" onclick="ms3Tab(12)" id="ms3-tab-12">
        <div class="ms3-tab-num">Habit 12</div>
        <div class="ms3-tab-name">Facts and Foxes</div>
        <div class="ms3-tab-dot"></div>
      </div>
    </div>

    <!-- Habit 9 Panel -->
    <div class="ms3-panel active" id="ms3-panel-9">
      <div class="ms3-panel-header" style="--hc:#10B981;background:#0D2418">
        <div class="ms3-panel-tag">Habit 9</div>
        <div class="ms3-panel-title">Improving Flow</div>
        <div class="ms3-panel-essence">The leader is often the biggest source of waste on their own floor — and the last person to know it.</div>
      </div>
      <img class="ms3-habit-img" src="/images/m3-h9-s03-flow-river-rocks.webp" alt="Improving Flow — TIMWOOD river" loading="lazy">
      <div class="ms3-points-title">Four Key Points</div>
      <div class="ms3-points" style="--hc:#10B981">
        <div class="ms3-point">
          <div class="ms3-point-bar"></div>
          <div class="ms3-point-body">
            <div class="ms3-point-label">Flow is a leadership responsibility</div>
            <div class="ms3-point-text">Flow is not just what happens between machines — it is what happens between people. Physical, information, and people flow are all the leader's responsibility.</div>
          </div>
        </div>
        <div class="ms3-point">
          <div class="ms3-point-bar"></div>
          <div class="ms3-point-body">
            <div class="ms3-point-label">TIMWOOD applied to leadership behaviour</div>
            <div class="ms3-point-text">Transport, Inventory, Motion, Waiting, Overproduction, Overprocessing, Defects — each waste can be created by the leader. Apply TIMWOOD to your own behaviour, not just the production line.</div>
          </div>
        </div>
        <div class="ms3-point">
          <div class="ms3-point-bar"></div>
          <div class="ms3-point-body">
            <div class="ms3-point-label">Walk the floor before the inbox</div>
            <div class="ms3-point-text">The board always tells the truth. The report tells yesterday's version of it. Read the floor first — look for people waiting, piles building, or work moving backwards.</div>
          </div>
        </div>
        <div class="ms3-point">
          <div class="ms3-point-bar"></div>
          <div class="ms3-point-body">
            <div class="ms3-point-label">Push decisions to the lowest capable level</div>
            <div class="ms3-point-text">Every decision the leader centralises is a flow bottleneck. Build the standard, then let the team act on it without asking.</div>
          </div>
        </div>
      </div>
      <div class="ms3-pdca-row">
        <div class="ms3-pdca-badge"><div class="ms3-pdca-dot" style="background:#10B981"></div><div class="ms3-pdca-text"><strong>DO phase</strong> — executes the countermeasure without creating new disruption</div></div>
      </div>
      <div class="ms3-reflect">
        <div class="ms3-reflect-label">Reflect</div>
        <div class="ms3-reflect-q">"Which of the seven wastes did you personally create this week — not your team's, not the process's, but yours? Name one and decide what you will do differently."</div>
      </div>
    </div>

    <!-- Habit 10 Panel -->
    <div class="ms3-panel" id="ms3-panel-10">
      <div class="ms3-panel-header" style="--hc:#3B82F6;background:#0D1A3A">
        <div class="ms3-panel-tag">Habit 10</div>
        <div class="ms3-panel-title">Being a Problem-Solving Coach</div>
        <div class="ms3-panel-essence">A question develops capability. An answer prevents it. The Two-Wheel Concept: results and people — always both.</div>
      </div>
      <img class="ms3-habit-img" src="/images/m3-intro-s08-two-wheel-concept.webp" alt="The Two-Wheel Concept" loading="lazy">
      <div class="ms3-points-title">Four Key Points</div>
      <div class="ms3-points" style="--hc:#3B82F6">
        <div class="ms3-point">
          <div class="ms3-point-bar"></div>
          <div class="ms3-point-body">
            <div class="ms3-point-label">The Two-Wheel Concept</div>
            <div class="ms3-point-text">One wheel is results, the other is people development. Both must turn simultaneously. Most managers drive only one — they get somewhere, but they get there alone.</div>
          </div>
        </div>
        <div class="ms3-point">
          <div class="ms3-point-bar"></div>
          <div class="ms3-point-body">
            <div class="ms3-point-label">The Four Coaching Questions</div>
            <div class="ms3-point-text">Observe: "What do you see?" → Analyse: "What do you think caused it?" → Propose: "What would you try?" → Reflect: "What did you learn?" Use these in sequence, every time.</div>
          </div>
        </div>
        <div class="ms3-point">
          <div class="ms3-point-bar"></div>
          <div class="ms3-point-body">
            <div class="ms3-point-label">The restraint discipline</div>
            <div class="ms3-point-text">"Do not touch it. Ask a question instead." Sitting on your hands when you could solve it in 30 seconds is the hardest — and most important — leadership skill in lean.</div>
          </div>
        </div>
        <div class="ms3-point">
          <div class="ms3-point-bar"></div>
          <div class="ms3-point-body">
            <div class="ms3-point-label">Coaching is Mendoumi in practice</div>
            <div class="ms3-point-text">Being a Problem-Solving Coach is Mendoumi — genuine care — expressed through method. Choosing to coach rather than solve is choosing the deeper form of caring for the person.</div>
          </div>
        </div>
      </div>
      <div class="ms3-pdca-row">
        <div class="ms3-pdca-badge"><div class="ms3-pdca-dot" style="background:#3B82F6"></div><div class="ms3-pdca-text"><strong>PLAN phase</strong> — facilitates diagnosis before any countermeasure is proposed</div></div>
      </div>
      <div class="ms3-reflect">
        <div class="ms3-reflect-label">Reflect</div>
        <div class="ms3-reflect-q">"Think of the last time a problem appeared on your floor. Which wheel did you turn — results only, or both? What would coaching have looked like instead of solving?"</div>
      </div>
    </div>

    <!-- Habit 11 Panel -->
    <div class="ms3-panel" id="ms3-panel-11">
      <div class="ms3-panel-header" style="--hc:#F59E0B;background:#2A1505">
        <div class="ms3-panel-tag">Habit 11</div>
        <div class="ms3-panel-title">Knowing the Numbers</div>
        <div class="ms3-panel-essence">Data created by the team creates ownership. Data gathered by management creates compliance. These are not the same thing.</div>
      </div>
      <img class="ms3-habit-img" src="/images/m3-h11-s03-board-owned-numbers.webp" alt="The team's board — Our Numbers" loading="lazy">
      <div class="ms3-points-title">Four Key Points</div>
      <div class="ms3-points" style="--hc:#F59E0B">
        <div class="ms3-point">
          <div class="ms3-point-bar"></div>
          <div class="ms3-point-body">
            <div class="ms3-point-label">Ownership vs Compliance</div>
            <div class="ms3-point-text">The same metric, the same floor, the same team — two completely different outcomes depending on who creates the data. Team-created data improves the work. Management-gathered data improves the number.</div>
          </div>
        </div>
        <div class="ms3-point">
          <div class="ms3-point-bar"></div>
          <div class="ms3-point-body">
            <div class="ms3-point-label">The five board principles</div>
            <div class="ms3-point-text">Team-created · Lives at the Genba · Updated in real time · Shows trend, not just status · Honest — especially when bad. A board that only shows green numbers is more dangerous than no board.</div>
          </div>
        </div>
        <div class="ms3-point">
          <div class="ms3-point-bar"></div>
          <div class="ms3-point-body">
            <div class="ms3-point-label">Respond to bad data with curiosity</div>
            <div class="ms3-point-text">The moment a leader responds to bad numbers with blame, the team learns to hide them. "What do you think caused that?" — not disappointment, not pressure — is the only response that keeps the data honest.</div>
          </div>
        </div>
        <div class="ms3-point">
          <div class="ms3-point-bar"></div>
          <div class="ms3-point-body">
            <div class="ms3-point-label">Habit 11 enables Habit 10</div>
            <div class="ms3-point-text">A Problem-Solving Coach without honest, current data is guessing. The board that Habit 11 builds is the foundation that makes Habit 10 coaching precise rather than approximate.</div>
          </div>
        </div>
      </div>
      <div class="ms3-pdca-row">
        <div class="ms3-pdca-badge"><div class="ms3-pdca-dot" style="background:#F59E0B"></div><div class="ms3-pdca-text"><strong>CHECK phase</strong> — Level 1: did the numbers honestly improve?</div></div>
      </div>
      <div class="ms3-reflect">
        <div class="ms3-reflect-label">Reflect</div>
        <div class="ms3-reflect-q">"Look at every number your team currently tracks. For each one: who created it — the team or management? Is it honest when bad? Identify one metric that should move from a report to a team-owned board."</div>
      </div>
    </div>

    <!-- Habit 12 Panel -->
    <div class="ms3-panel" id="ms3-panel-12">
      <div class="ms3-panel-header" style="--hc:#FCD34D;background:#2A1505">
        <div class="ms3-panel-tag">Habit 12</div>
        <div class="ms3-panel-title">Focusing on Facts and Foxes</div>
        <div class="ms3-panel-essence">The Fox is the root cause. The Rabbits are the symptoms. Most leaders spend their careers hunting Rabbits — and never find the Fox.</div>
      </div>
      <img class="ms3-habit-img" src="/images/m3-h12-s03-fox-and-rabbits.webp" alt="The Fox and the Rabbits" loading="lazy">
      <div class="ms3-points-title">Four Key Points</div>
      <div class="ms3-points" style="--hc:#FCD34D">
        <div class="ms3-point">
          <div class="ms3-point-bar"></div>
          <div class="ms3-point-body">
            <div class="ms3-point-label">The Fox vs the Rabbits</div>
            <div class="ms3-point-text">The Fox is the single root cause that, if addressed, prevents all the symptoms from recurring. Fix a Rabbit without finding the Fox — the same Rabbit returns next month.</div>
          </div>
        </div>
        <div class="ms3-point">
          <div class="ms3-point-bar"></div>
          <div class="ms3-point-body">
            <div class="ms3-point-label">Facts from the Genba — not opinions from the meeting room</div>
            <div class="ms3-point-text">Go and see. Observe, measure, sequence, verify. A fact gathered at the Genba is worth ten opinions formed without going to the floor. The Fox is almost always found at the point of occurrence.</div>
          </div>
        </div>
        <div class="ms3-point">
          <div class="ms3-point-bar"></div>
          <div class="ms3-point-body">
            <div class="ms3-point-label">The Five Whys — keep asking</div>
            <div class="ms3-point-text">The first answer is almost never the Fox. Most leaders stop at Why 2 or Why 3. The Fox lives at Why 4 or Why 5. The discipline is to keep going when every instinct says to stop.</div>
          </div>
        </div>
        <div class="ms3-point">
          <div class="ms3-point-bar"></div>
          <div class="ms3-point-body">
            <div class="ms3-point-label">The Fox often requires Hansei to face</div>
            <div class="ms3-point-text">Root causes frequently point at a management decision or a long-standing condition nobody questioned. Finding the Fox sometimes means the investigation points back at the leader. Hansei makes that possible.</div>
          </div>
        </div>
      </div>
      <div class="ms3-pdca-row">
        <div class="ms3-pdca-badge"><div class="ms3-pdca-dot" style="background:#FCD34D"></div><div class="ms3-pdca-text"><strong>CHECK phase</strong> — Level 2: was the Fox actually eliminated?</div></div>
      </div>
      <div class="ms3-reflect">
        <div class="ms3-reflect-label">Reflect</div>
        <div class="ms3-reflect-q">"Think of one recurring problem on your floor. Apply the Five Whys — ask honestly, stop only when you reach a cause that would prevent recurrence. Write down where the chain ends. That is the Fox. What will you do about it?"</div>
      </div>
    </div>

  </div><!-- end habits section -->

  <!-- ═══ PDCA INTEGRATION SECTION ════════════════════════════════════════════ -->
  <div class="ms3-integration" id="ms3-integration">
    <div class="ms3-int-title">How the Habits Map to PDCA</div>
    <div class="ms3-int-sub">The four habits are not independent tools — they are the leadership behaviours that make each phase of the PDCA cycle function. Together they form one integrated system.</div>

    <img style="width:100%;border-radius:8px;margin-bottom:16px" src="/images/m3-pdca-s03-habits-on-wheel.webp" alt="Habits on the PDCA Wheel" loading="lazy">

    <div class="ms3-pdca-cards">
      <div class="ms3-pdca-card">
        <div class="ms3-pdca-card-phase" style="background:#3B82F6">PLAN</div>
        <div class="ms3-pdca-card-body">
          <div class="ms3-pdca-card-habit" style="color:#3B82F6">Habit 10 — Being a Problem-Solving Coach</div>
          <div class="ms3-pdca-card-desc">Understand deeply before acting. The coach facilitates the diagnosis — coaching the team through the Four Questions before any countermeasure is proposed. You cannot plan effectively what you have not yet understood.</div>
        </div>
      </div>
      <div class="ms3-pdca-card">
        <div class="ms3-pdca-card-phase" style="background:#10B981">DO</div>
        <div class="ms3-pdca-card-body">
          <div class="ms3-pdca-card-habit" style="color:#10B981">Habit 9 — Improving Flow</div>
          <div class="ms3-pdca-card-desc">Execute the countermeasure without creating new disruption. Improving Flow provides the discipline to implement cleanly — removing identified waste, applying the standard, monitoring the flow impact.</div>
        </div>
      </div>
      <div class="ms3-pdca-card">
        <div class="ms3-pdca-card-phase" style="background:#F59E0B;font-size:10px">CHECK</div>
        <div class="ms3-pdca-card-body">
          <div class="ms3-pdca-card-habit" style="color:#F59E0B">Habits 11 + 12 — Numbers and Facts</div>
          <div class="ms3-pdca-card-desc">Two levels of verification. Level 1 (H11): did the honest, team-created numbers improve? Level 2 (H12): was the Fox actually eliminated — or just the Rabbits? Both levels are required.</div>
        </div>
      </div>
      <div class="ms3-pdca-card">
        <div class="ms3-pdca-card-phase" style="background:#FCD34D;color:#1a1000;font-size:10px">ACT</div>
        <div class="ms3-pdca-card-body">
          <div class="ms3-pdca-card-habit" style="color:#FCD34D">All Four Habits — Standardise and Spread</div>
          <div class="ms3-pdca-card-desc">Lock in the improvement. Coach the team through the new standard (H10). Protect flow during rollout (H9). Confirm the standard holds in the numbers (H11). Check whether the Fox exists elsewhere (H12).</div>
        </div>
      </div>
    </div>

    <div class="ms3-quote-box">
      <div class="ms3-quote-text">"A leader who improves flow but cannot coach teaches nothing. A leader who coaches but ignores the numbers loses the Genba. A leader who has the numbers but chases symptoms solves the wrong problem."</div>
      <div class="ms3-quote-attr">— Mark Forkun, Genba Ikigai — Leading to Serve</div>
    </div>
  </div>

  <!-- ═══ COMPLETION SECTION ═══════════════════════════════════════════════════ -->
  <div class="ms3-complete" id="ms3-complete">
    <div class="ms3-complete-box">
      <div class="ms3-complete-icon">🏭</div>
      <div class="ms3-complete-title">Module 3 Complete</div>
      <div class="ms3-complete-sub">You have worked through all four habits of Pillar 3. Before you move on, confirm you have completed the actions below — and carry the closing question onto your floor this week.</div>

      <div class="ms3-checklist">
        <div class="ms3-check-item"><div class="ms3-check-color" style="background:#10B981"></div><div class="ms3-check-text">Ran the TIMWOOD self-audit on my own leadership behaviour (Habit 9)</div></div>
        <div class="ms3-check-item"><div class="ms3-check-color" style="background:#3B82F6"></div><div class="ms3-check-text">Found one problem to coach rather than solve, and used the Four Questions (Habit 10)</div></div>
        <div class="ms3-check-item"><div class="ms3-check-color" style="background:#F59E0B"></div><div class="ms3-check-text">Identified one metric the team should own — and moved it toward the board (Habit 11)</div></div>
        <div class="ms3-check-item"><div class="ms3-check-color" style="background:#FCD34D"></div><div class="ms3-check-text">Applied the Five Whys to a recurring problem and named the Fox (Habit 12)</div></div>
        <div class="ms3-check-item"><div class="ms3-check-color" style="background:#F59E0B"></div><div class="ms3-check-text">Completed Module 3 baseline self-assessment in the companion app</div></div>
        <div class="ms3-check-item"><div class="ms3-check-color" style="background:#10B981"></div><div class="ms3-check-text">Written a journal entry answering the module reflection prompt</div></div>
      </div>
    </div>

    <div class="ms3-quote-box" style="margin-bottom:20px">
      <div class="ms3-quote-text">"The next time a problem appears on your floor — will you solve it, or will you coach someone to solve it? And if you are honest with yourself: which one are you actually capable of doing right now?"</div>
      <div class="ms3-quote-attr">— The closing question of Module 3</div>
    </div>

    <div class="ms3-app-paths">
      <div class="ms3-app">
        <div class="ms3-app-icon">📱 Genba Ikigai Companion</div>
        <div class="ms3-app-path">Go to <strong>My Journey → Baseline → Module 3</strong></div>
        <div class="ms3-app-note">Complete your four habit self-assessments (1–10) before proceeding to Module 4.</div>
      </div>
      <div class="ms3-app">
        <div class="ms3-app-icon">📱 Genba Ikigai Companion</div>
        <div class="ms3-app-path">Go to <strong>Journal → New Entry → Genba Ikigai Moment</strong></div>
        <div class="ms3-app-note">Record your honest answer to the closing question. This becomes your Module 3 reflection entry.</div>
      </div>
    </div>

    <div style="background:#1E293B;border-radius:8px;padding:14px 16px;margin-top:8px;text-align:center">
      <div style="font-size:13px;font-weight:600;color:#F59E0B;margin-bottom:4px">Kaizen yourself first. Enjoy the journey.</div>
      <div style="font-size:11px;color:#64748B">— Mark Forkun</div>
    </div>
  </div>

  <!-- FOOTER -->
  <div class="ms3-footer">
    <div class="ms3-footer-credit">Genba Ikigai Foundations &nbsp;|&nbsp; Mark Forkun</div>
    <div class="ms3-footer-tag">Module 3 · Summary</div>
  </div>

</div>

<script>
// ─── STATE ────────────────────────────────────────────────────────────────────
var ms3Visited = {};
var ms3CurrentSection = 'habits';

// ─── SECTION NAVIGATION ───────────────────────────────────────────────────────
function ms3Section(sec) {
  ms3CurrentSection = sec;
  // Hide all sections
  document.getElementById('ms3-habits').style.display = 'none';
  document.getElementById('ms3-integration').classList.remove('active');
  document.getElementById('ms3-complete').classList.remove('active');

  // Update nav buttons
  document.querySelectorAll('.ms3-snav-btn').forEach(function(b){ b.classList.remove('active'); });
  event.target.classList.add('active');

  if (sec === 'habits') {
    document.getElementById('ms3-habits').style.display = 'block';
  } else if (sec === 'integration') {
    document.getElementById('ms3-integration').classList.add('active');
    ms3Visited['integration'] = true;
  } else if (sec === 'complete') {
    document.getElementById('ms3-complete').classList.add('active');
    ms3Visited['complete'] = true;
  }
  ms3UpdateProgress();
}

// ─── HABIT TAB NAVIGATION ─────────────────────────────────────────────────────
function ms3Tab(n) {
  // Update tabs
  [9,10,11,12].forEach(function(h){
    var tab = document.getElementById('ms3-tab-'+h);
    var panel = document.getElementById('ms3-panel-'+h);
    if (h === n) {
      tab.classList.add('active');
      panel.classList.add('active');
    } else {
      tab.classList.remove('active');
      panel.classList.remove('active');
    }
  });
  ms3Visited['h'+n] = true;
  ms3UpdateProgress();
}

// ─── PROGRESS ─────────────────────────────────────────────────────────────────
function ms3UpdateProgress() {
  var total = 6; // h9,h10,h11,h12,integration,complete
  var visited = Object.keys(ms3Visited).length;
  var pct = Math.round((visited / total) * 100);
  document.getElementById('ms3-progress').style.width = pct + '%';
  document.getElementById('ms3-prog-pct').textContent = pct + '%';
  if (pct === 100) {
    document.getElementById('ms3-prog-label').textContent = '✓ All sections explored';
    document.getElementById('ms3-prog-label').style.color = '#10B981';
  } else if (pct > 0) {
    document.getElementById('ms3-prog-label').textContent = visited + ' of ' + total + ' sections explored';
  }
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
ms3Visited['h9'] = true; // Habit 9 is shown by default
ms3UpdateProgress();
</script>`,

  // Module 4 - Leading Culture Change
  'culture-change': `<link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap" rel="stylesheet">

<style>
/* ─── RESET & BASE ─────────────────────────────────────────────────────────── */
.ms4 *{box-sizing:border-box;margin:0;padding:0}
.ms4{font-family:'DM Sans',sans-serif;background:#0F172A;color:#fff;max-width:720px;margin:0 auto;padding:0 0 48px;border-radius:12px;overflow:hidden}

/* ─── VIDEO ──────────────────────────────────────────────────────────────────*/
.ms4-video-wrap{position:relative;width:100%;padding-top:56.25%;background:#000}
.ms4-video-wrap iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.ms4-video-caption{font-size:11px;color:#64748B;padding:6px 20px 0;font-style:italic}

/* ─── HEADER ─────────────────────────────────────────────────────────────────*/
.ms4-header{padding:28px 24px 0}
.ms4-eyebrow{font-size:10px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#F59E0B;margin-bottom:6px}
.ms4-h1{font-size:26px;font-weight:700;color:#fff;line-height:1.18;margin-bottom:8px}
.ms4-tagline{font-size:13px;color:#94A3B8;line-height:1.6;max-width:560px;margin-bottom:24px}
.ms4-divider{height:2px;background:linear-gradient(90deg,#F59E0B 0%,rgba(245,158,11,0.1) 100%);border-radius:2px;margin-bottom:28px}

/* ─── PILLAR SUMMARY ─────────────────────────────────────────────────────────*/
.ms4-pillar{background:#1E293B;border-radius:10px;padding:16px 18px;margin:0 24px 28px;display:flex;align-items:center;gap:14px;border-left:4px solid #F59E0B}
.ms4-pillar-icon{font-size:28px;flex-shrink:0}
.ms4-pillar-text{}
.ms4-pillar-label{font-size:10px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#F59E0B;margin-bottom:3px}
.ms4-pillar-title{font-size:15px;font-weight:600;color:#fff}
.ms4-pillar-sub{font-size:12px;color:#64748B;margin-top:2px}

/* ─── HABIT NAV TABS ─────────────────────────────────────────────────────────*/
.ms4-nav{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:0 24px;margin-bottom:20px}
.ms4-tab{background:#1E293B;border:2px solid transparent;border-radius:8px;padding:10px 6px;cursor:pointer;text-align:center;transition:all .2s ease;position:relative;overflow:hidden}
.ms4-tab::before{content:'';position:absolute;inset:0;opacity:0;transition:opacity .2s}
.ms4-tab:hover{transform:translateY(-1px)}
.ms4-tab.active{border-color:var(--hc)}
.ms4-tab.active::before{opacity:.08;background:var(--hc)}
.ms4-tab-num{font-size:9px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--hc);margin-bottom:4px}
.ms4-tab-name{font-size:11px;font-weight:600;color:#fff;line-height:1.3}
.ms4-tab-dot{width:6px;height:6px;border-radius:50%;background:var(--hc);margin:6px auto 0;opacity:0;transition:opacity .2s}
.ms4-tab.active .ms4-tab-dot{opacity:1}

/* ─── HABIT PANEL ────────────────────────────────────────────────────────────*/
.ms4-panel{display:none;padding:0 24px;animation:ms4fadein .25s ease}
.ms4-panel.active{display:block}
@keyframes ms4fadein{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}

.ms4-panel-header{border-radius:10px;padding:18px 20px;margin-bottom:16px;border-left:5px solid var(--hc)}
.ms4-panel-tag{font-size:10px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--hc);margin-bottom:5px}
.ms4-panel-title{font-size:20px;font-weight:700;color:#fff;line-height:1.2;margin-bottom:6px}
.ms4-panel-essence{font-size:13px;color:#CBD5E1;line-height:1.6;font-style:italic}

/* ─── HABIT IMAGE ────────────────────────────────────────────────────────────*/
.ms4-habit-img{width:100%;border-radius:8px;display:block;margin-bottom:16px;max-height:200px;object-fit:cover}

/* ─── KEY POINTS ─────────────────────────────────────────────────────────────*/
.ms4-points-title{font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#64748B;margin-bottom:10px}
.ms4-points{display:flex;flex-direction:column;gap:8px;margin-bottom:20px}
.ms4-point{background:#1E293B;border-radius:8px;padding:13px 15px;display:flex;align-items:flex-start;gap:12px}
.ms4-point-bar{width:3px;min-width:3px;border-radius:2px;background:var(--hc);align-self:stretch;margin-top:1px}
.ms4-point-body{}
.ms4-point-label{font-size:12px;font-weight:600;color:#fff;margin-bottom:3px}
.ms4-point-text{font-size:11px;color:#94A3B8;line-height:1.5}

/* ─── PDCA BADGE ─────────────────────────────────────────────────────────────*/
.ms4-pdca-row{display:flex;gap:8px;margin-bottom:20px;flex-wrap:wrap}
.ms4-pdca-badge{display:flex;align-items:center;gap:6px;background:#1E293B;border-radius:6px;padding:7px 11px}
.ms4-pdca-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0}
.ms4-pdca-text{font-size:11px;color:#94A3B8}
.ms4-pdca-text strong{color:#fff;font-weight:600}

/* ─── REFLECT BOX ────────────────────────────────────────────────────────────*/
.ms4-reflect{background:#2A1A05;border:1px solid rgba(245,158,11,.2);border-radius:8px;padding:14px 16px;margin-bottom:6px}
.ms4-reflect-label{font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#F59E0B;margin-bottom:8px}
.ms4-reflect-q{font-size:12px;color:#CBD5E1;line-height:1.65;font-style:italic}

/* ─── PDCA INTEGRATION PANEL ────────────────────────────────────────────────*/
.ms4-integration{padding:0 24px;display:none;animation:ms4fadein .25s ease}
.ms4-integration.active{display:block}
.ms4-int-title{font-size:18px;font-weight:700;color:#fff;margin-bottom:6px}
.ms4-int-sub{font-size:13px;color:#94A3B8;line-height:1.6;margin-bottom:18px}
.ms4-pdca-cards{display:flex;flex-direction:column;gap:8px;margin-bottom:20px}
.ms4-pdca-card{border-radius:8px;overflow:hidden;display:flex;align-items:stretch}
.ms4-pdca-card-phase{min-width:72px;width:72px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;letter-spacing:.1em;color:#0F172A;text-transform:uppercase}
.ms4-pdca-card-body{padding:12px 14px;flex:1;background:#1E293B}
.ms4-pdca-card-habit{font-size:11px;font-weight:600;margin-bottom:3px}
.ms4-pdca-card-desc{font-size:11px;color:#94A3B8;line-height:1.5}

/* ─── COMPLETION SECTION ─────────────────────────────────────────────────────*/
.ms4-complete{padding:0 24px;display:none;animation:ms4fadein .25s ease}
.ms4-complete.active{display:block}
.ms4-complete-box{background:#1E293B;border-radius:10px;padding:24px;text-align:center;border-top:3px solid #F59E0B;margin-bottom:20px}
.ms4-complete-icon{font-size:40px;margin-bottom:12px}
.ms4-complete-title{font-size:20px;font-weight:700;color:#fff;margin-bottom:8px}
.ms4-complete-sub{font-size:13px;color:#94A3B8;line-height:1.65;margin-bottom:20px;max-width:480px;margin-left:auto;margin-right:auto}
.ms4-checklist{text-align:left;display:flex;flex-direction:column;gap:7px;margin-bottom:20px}
.ms4-check-item{display:flex;align-items:center;gap:10px;background:#0F172A;border-radius:7px;padding:10px 14px}
.ms4-check-color{width:10px;height:10px;border-radius:50%;flex-shrink:0}
.ms4-check-text{font-size:12px;color:#CBD5E1}
.ms4-quote-box{background:#2A1505;border-left:4px solid #F59E0B;border-radius:0 8px 8px 0;padding:14px 18px;margin-bottom:8px}
.ms4-quote-text{font-family:'DM Sans',sans-serif;font-style:italic;font-size:14px;color:#fff;line-height:1.6;margin-bottom:6px}
.ms4-quote-attr{font-size:11px;color:#94A3B8}

/* ─── APP PATHS ──────────────────────────────────────────────────────────────*/
.ms4-app-paths{display:flex;flex-direction:column;gap:8px;margin-bottom:4px}
.ms4-app{background:#0D2418;border-left:4px solid #10B981;border-radius:0 8px 8px 0;padding:12px 15px}
.ms4-app-icon{font-size:11px;font-weight:600;color:#10B981;margin-bottom:4px}
.ms4-app-path{font-size:12px;color:#94A3B8;margin-bottom:3px}
.ms4-app-path strong{color:#F59E0B}
.ms4-app-note{font-size:11px;color:#64748B;font-style:italic}

/* ─── SECTION NAV ────────────────────────────────────────────────────────────*/
.ms4-section-nav{display:flex;gap:6px;padding:0 24px;margin-bottom:24px;flex-wrap:wrap}
.ms4-snav-btn{background:#1E293B;border:1.5px solid #334155;border-radius:6px;padding:7px 14px;font-size:11px;font-weight:600;color:#94A3B8;cursor:pointer;transition:all .18s;font-family:'DM Sans',sans-serif}
.ms4-snav-btn:hover{border-color:#F59E0B;color:#F59E0B}
.ms4-snav-btn.active{background:#F59E0B;border-color:#F59E0B;color:#0F172A}

/* ─── PROGRESS BAR ───────────────────────────────────────────────────────────*/
.ms4-progress-wrap{padding:0 24px;margin-bottom:6px}
.ms4-progress-label{font-size:10px;color:#64748B;margin-bottom:5px;display:flex;justify-content:space-between}
.ms4-progress-track{height:3px;background:#1E293B;border-radius:2px;overflow:hidden}
.ms4-progress-fill{height:100%;background:#F59E0B;border-radius:2px;transition:width .4s ease}

/* ─── COURSE COMPLETE BANNER ─────────────────────────────────────────────────*/
.ms4-course-banner{background:linear-gradient(135deg,#1E293B 0%,#2A1A05 100%);border:1px solid rgba(252,211,77,.3);border-radius:10px;padding:20px;margin-bottom:20px;text-align:center}
.ms4-course-banner-title{font-size:16px;font-weight:700;color:#FCD34D;margin-bottom:6px}
.ms4-course-banner-sub{font-size:12px;color:#94A3B8;line-height:1.6}

/* ─── FOOTER ─────────────────────────────────────────────────────────────────*/
.ms4-footer{padding:20px 24px 0;border-top:1px solid #1E293B;margin-top:32px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px}
.ms4-footer-credit{font-size:11px;color:#334155}
.ms4-footer-tag{font-size:10px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:#1E293B}

/* ─── MOBILE ─────────────────────────────────────────────────────────────────*/
@media(max-width:480px){
  .ms4-nav{grid-template-columns:repeat(2,1fr)}
  .ms4-h1{font-size:22px}
  .ms4-section-nav{gap:4px}
  .ms4-snav-btn{font-size:10px;padding:6px 10px}
}
</style>

<div class="ms4">

  <!-- VIDEO -->
  <div class="ms4-video-wrap">
    <iframe
      src="https://www.youtube-nocookie.com/embed/gnZWLbIH76w?rel=0&modestbranding=1&color=white"
      title="Module 4 Summary — Leading Organisational Culture Change | Genba Ikigai Foundations"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowfullscreen loading="lazy">
    </iframe>
  </div>
  <p class="ms4-video-caption">Module 4 Summary — Leading Organisational Culture Change · Mark Forkun · Genba Ikigai Foundations</p>
  <p style="font-size:11px;color:#94A3B8;text-align:center;margin:4px 0 10px">Video not playing? <a href="https://www.youtube.com/watch?v=gnZWLbIH76w" target="_blank" rel="noopener" style="color:#F59E0B;font-weight:600">Watch it directly on YouTube</a></p>

  <!-- HEADER -->
  <div class="ms4-header">
    <div class="ms4-eyebrow">Module 4 · Summary</div>
    <div class="ms4-h1">Leading Organisational<br>Culture Change</div>
    <p class="ms4-tagline">Four habits. One continuous loop. Culture is not changed by programs — it is changed by habits, yours, repeated every day, on the Genba.</p>
    <div class="ms4-divider"></div>
  </div>

  <!-- PILLAR -->
  <div class="ms4-pillar">
    <div class="ms4-pillar-icon">🏔️</div>
    <div class="ms4-pillar-text">
      <div class="ms4-pillar-label">Pillar 4 · Habits 13 – 16</div>
      <div class="ms4-pillar-title">Leading Organisational Culture Change</div>
      <div class="ms4-pillar-sub">Completes the system built across Modules 1, 2, and 3</div>
    </div>
  </div>

  <!-- PROGRESS -->
  <div class="ms4-progress-wrap">
    <div class="ms4-progress-label">
      <span id="ms4-prog-label">Explore the habits below</span>
      <span id="ms4-prog-pct">0%</span>
    </div>
    <div class="ms4-progress-track">
      <div class="ms4-progress-fill" id="ms4-progress" style="width:0%"></div>
    </div>
  </div>

  <!-- SECTION NAV -->
  <div class="ms4-section-nav" style="margin-top:14px">
    <button class="ms4-snav-btn active" onclick="ms4Section('habits',event)">The Four Habits</button>
    <button class="ms4-snav-btn" onclick="ms4Section('integration',event)">PDCA Integration</button>
    <button class="ms4-snav-btn" onclick="ms4Section('complete',event)">Completion</button>
  </div>

  <!-- ═══ HABITS SECTION ═══════════════════════════════════════════════════════ -->
  <div id="ms4-habits">

    <!-- Habit Tabs -->
    <div class="ms4-nav">
      <div class="ms4-tab active" style="--hc:#3B82F6" onclick="ms4Tab(13)" id="ms4-tab-13">
        <div class="ms4-tab-num">Habit 13</div>
        <div class="ms4-tab-name">Climbing the Mountain</div>
        <div class="ms4-tab-dot"></div>
      </div>
      <div class="ms4-tab" style="--hc:#10B981" onclick="ms4Tab(14)" id="ms4-tab-14">
        <div class="ms4-tab-num">Habit 14</div>
        <div class="ms4-tab-name">Engaging Others</div>
        <div class="ms4-tab-dot"></div>
      </div>
      <div class="ms4-tab" style="--hc:#F59E0B" onclick="ms4Tab(15)" id="ms4-tab-15">
        <div class="ms4-tab-num">Habit 15</div>
        <div class="ms4-tab-name">Andon</div>
        <div class="ms4-tab-dot"></div>
      </div>
      <div class="ms4-tab" style="--hc:#FCD34D" onclick="ms4Tab(16)" id="ms4-tab-16">
        <div class="ms4-tab-num">Habit 16</div>
        <div class="ms4-tab-name">Yokoten</div>
        <div class="ms4-tab-dot"></div>
      </div>
    </div>

    <!-- Habit 13 Panel -->
    <div class="ms4-panel active" id="ms4-panel-13">
      <div class="ms4-panel-header" style="--hc:#3B82F6;background:#1a2744">
        <div class="ms4-panel-tag">Habit 13</div>
        <div class="ms4-panel-title">Climbing the Mountain — PDCA</div>
        <div class="ms4-panel-essence">The summit you reach today reveals the next summit. That is not a burden — it is the definition of an organisation that is alive.</div>
      </div>
      <img class="ms4-habit-img"
        src="/images/m4-habit13-mountain-climb.webp"
        alt="Habit 13 — Climbing the Mountain" loading="lazy">
      <div class="ms4-points-title">Four Key Points</div>
      <div class="ms4-points" style="--hc:#3B82F6">
        <div class="ms4-point">
          <div class="ms4-point-bar"></div>
          <div class="ms4-point-body">
            <div class="ms4-point-label">PDCA is a leadership mindset, not a project tool</div>
            <div class="ms4-point-text">The best lean leaders practise PDCA continuously — every floor walk, every problem, every day. It is not a form to fill in when an initiative begins. It is a permanent way of seeing.</div>
          </div>
        </div>
        <div class="ms4-point">
          <div class="ms4-point-bar"></div>
          <div class="ms4-point-body">
            <div class="ms4-point-label">The Four Stages of Organisational Development</div>
            <div class="ms4-point-text">Reactive → Stabilising → Proactive → Excellence. Most organisations significantly overestimate their stage. The map only works if you locate yourself on it honestly — from evidence on the floor, not from aspiration.</div>
          </div>
        </div>
        <div class="ms4-point">
          <div class="ms4-point-bar"></div>
          <div class="ms4-point-body">
            <div class="ms4-point-label">Act does not mean finished</div>
            <div class="ms4-point-text">The most common misunderstanding of PDCA. Act means: standardise what worked, share it through Yokoten, then raise the eye to the next peak. The loop restarts — always from a higher baseline.</div>
          </div>
        </div>
        <div class="ms4-point">
          <div class="ms4-point-bar"></div>
          <div class="ms4-point-body">
            <div class="ms4-point-label">Patience is the hidden requirement</div>
            <div class="ms4-point-text">Results lag behind behaviour. The habits change first. The culture follows. The results come after. The leader who trusts the method through the slow period is the leader who reaches Stage 4.</div>
          </div>
        </div>
      </div>
      <div class="ms4-pdca-row">
        <div class="ms4-pdca-badge"><div class="ms4-pdca-dot" style="background:#3B82F6"></div><div class="ms4-pdca-text"><strong>PLAN phase</strong> — sets the honest baseline and the next achievable peak</div></div>
      </div>
      <div class="ms4-reflect">
        <div class="ms4-reflect-label">Reflect</div>
        <div class="ms4-reflect-q">"Which of the Four Stages does the evidence on your floor actually support — not the stage you would like to be at? Name one specific habit that would move you to the next stage. What will you do about it this week?"</div>
      </div>
    </div>

    <!-- Habit 14 Panel -->
    <div class="ms4-panel" id="ms4-panel-14">
      <div class="ms4-panel-header" style="--hc:#10B981;background:#0D2418">
        <div class="ms4-panel-tag">Habit 14</div>
        <div class="ms4-panel-title">Engaging Others</div>
        <div class="ms4-panel-essence">Engagement is not what you give people. It is what they feel when you lead well — when responsibility is real, development is genuine, and care is daily.</div>
      </div>
      <img class="ms4-habit-img"
        src="/images/m4-habit14-engagement-environment.webp"
        alt="Habit 14 — Engaging Others" loading="lazy">
      <div class="ms4-points-title">Four Key Points</div>
      <div class="ms4-points" style="--hc:#10B981">
        <div class="ms4-point">
          <div class="ms4-point-bar"></div>
          <div class="ms4-point-body">
            <div class="ms4-point-label">Engagement is not motivation</div>
            <div class="ms4-point-text">Motivation is external — what you give people to make them act. Engagement is internal — what people feel when the environment is right. Most engagement programs are motivation programs. They produce compliance, not investment.</div>
          </div>
        </div>
        <div class="ms4-point">
          <div class="ms4-point-bar"></div>
          <div class="ms4-point-body">
            <div class="ms4-point-label">The three pillars: Responsibility, Development, Care</div>
            <div class="ms4-point-text">Responsibility means delegating outcomes, not tasks — with genuine trust. Development means coaching on the Genba, not training rooms. Care is Mendoumi at organisational scale. All three must be present.</div>
          </div>
        </div>
        <div class="ms4-point">
          <div class="ms4-point-bar"></div>
          <div class="ms4-point-body">
            <div class="ms4-point-label">The diary test</div>
            <div class="ms4-point-text">A leader's calendar is a declaration of their values. How much time was spent on the floor versus in meetings? Were one-to-ones protected or cancelled? The team reads these signals continuously and calibrates their investment accordingly.</div>
          </div>
        </div>
        <div class="ms4-point">
          <div class="ms4-point-bar"></div>
          <div class="ms4-point-body">
            <div class="ms4-point-label">Disengagement is visible before any survey</div>
            <div class="ms4-point-text">Problems not raised. Ideas stopping from the floor. The same people carrying everything. Performance improving only when watched. These signals appear months before turnover data. The Genba tells the truth before the survey does.</div>
          </div>
        </div>
      </div>
      <div class="ms4-pdca-row">
        <div class="ms4-pdca-badge"><div class="ms4-pdca-dot" style="background:#10B981"></div><div class="ms4-pdca-text"><strong>DO phase</strong> — the conditions that make action meaningful, not just compliant</div></div>
      </div>
      <div class="ms4-reflect">
        <div class="ms4-reflect-label">Reflect</div>
        <div class="ms4-reflect-q">"Look at your diary for last week. Which of the three pillars — Responsibility, Development, or Care — received the least of your deliberate attention? What is one specific action you will take this week to address that?"</div>
      </div>
    </div>

    <!-- Habit 15 Panel -->
    <div class="ms4-panel" id="ms4-panel-15">
      <div class="ms4-panel-header" style="--hc:#F59E0B;background:#2A1A05">
        <div class="ms4-panel-tag">Habit 15</div>
        <div class="ms4-panel-title">Andon — Supporting Others</div>
        <div class="ms4-panel-essence">The healthiest organisations are not problem-free. They are the ones where problems surface quickly and are resolved well.</div>
      </div>
      <img class="ms4-habit-img"
        src="/images/m4-habit15-andon-signal.webp"
        alt="Habit 15 — Andon" loading="lazy">
      <div class="ms4-points-title">Four Key Points</div>
      <div class="ms4-points" style="--hc:#F59E0B">
        <div class="ms4-point">
          <div class="ms4-point-bar"></div>
          <div class="ms4-point-body">
            <div class="ms4-point-label">Andon is a cultural permission system</div>
            <div class="ms4-point-text">Beyond the cord or button — the cultural Andon signals: raising a problem here is expected and safe. That permission is not granted by policy. It is granted by the leader's response to every Andon call, every time.</div>
          </div>
        </div>
        <div class="ms4-point">
          <div class="ms4-point-bar"></div>
          <div class="ms4-point-body">
            <div class="ms4-point-label">What the Andon call is really saying</div>
            <div class="ms4-point-text">Three simultaneous signals: I see a problem (attention). I trust this culture (safety). I am taking responsibility (ownership). The leader's response must confirm all three — or it destroys all three.</div>
          </div>
        </div>
        <div class="ms4-point">
          <div class="ms4-point-bar"></div>
          <div class="ms4-point-body">
            <div class="ms4-point-label">The ego response vs the humble response</div>
            <div class="ms4-point-text">The ego response: arrive, solve, leave. The team is impressed. The leader feels useful. The capability is unchanged. The humble response: arrive, acknowledge, ask. The problem takes longer. The team member owns the solution. Next time, the leader is not needed.</div>
          </div>
        </div>
        <div class="ms4-point">
          <div class="ms4-point-bar"></div>
          <div class="ms4-point-body">
            <div class="ms4-point-label">One bad response undoes months of good ones</div>
            <div class="ms4-point-text">The Andon culture is built on the pattern of responses, not on any single incident. Trust is built slowly and lost quickly. A single public blame response can silence a floor for weeks. Consistency is not optional — it is the foundation.</div>
          </div>
        </div>
      </div>
      <div class="ms4-pdca-row">
        <div class="ms4-pdca-badge"><div class="ms4-pdca-dot" style="background:#F59E0B"></div><div class="ms4-pdca-text"><strong>CHECK phase</strong> — honest signals only reach the surface when the culture is safe</div></div>
      </div>
      <div class="ms4-reflect">
        <div class="ms4-reflect-label">Reflect</div>
        <div class="ms4-reflect-q">"Think of the last time someone raised a problem with you. Did you respond with the ego response or the humble response? What would a genuinely humble response have looked like — and what would the person have learned from it?"</div>
      </div>
    </div>

    <!-- Habit 16 Panel -->
    <div class="ms4-panel" id="ms4-panel-16">
      <div class="ms4-panel-header" style="--hc:#FCD34D;background:#1E293B">
        <div class="ms4-panel-tag">Habit 16</div>
        <div class="ms4-panel-title">Yokoten — Sharing Best Practice</div>
        <div class="ms4-panel-essence">The ultimate measure of a leader is the capability they leave behind when they walk away. Not what they achieved — what they grew in others.</div>
      </div>
      <img class="ms4-habit-img"
        src="/images/m4-bamboo-grove-parable.webp"
        alt="Habit 16 — Yokoten — The Bamboo Grove" loading="lazy">
      <div class="ms4-points-title">Four Key Points</div>
      <div class="ms4-points" style="--hc:#FCD34D">
        <div class="ms4-point">
          <div class="ms4-point-bar"></div>
          <div class="ms4-point-body">
            <div class="ms4-point-label">Yokoten is not a presentation or an email</div>
            <div class="ms4-point-text">Go. See. Understand. Ask why. Learn. Share wisdom. All six steps are required. Yokoten that skips Go is not Yokoten — it is the appearance of knowledge sharing without the substance. The practice must be observed before it can be shared.</div>
          </div>
        </div>
        <div class="ms4-point">
          <div class="ms4-point-bar"></div>
          <div class="ms4-point-body">
            <div class="ms4-point-label">Standardise before you share</div>
            <div class="ms4-point-text">Test → Prove → Standardise → Yokoten. Most organisations share too early — before the practice is proven. Spreading an unproven practice spreads noise, not knowledge. The standard is the vessel that holds the learning.</div>
          </div>
        </div>
        <div class="ms4-point">
          <div class="ms4-point-bar"></div>
          <div class="ms4-point-body">
            <div class="ms4-point-label">Hoarding knowledge is cultural damage</div>
            <div class="ms4-point-text">When knowledge is kept within one team, the message sent is: my team's position matters more than the organisation's capability. That value spreads. The organisation fragments. An organisation that hoards cannot reach Stage 4.</div>
          </div>
        </div>
        <div class="ms4-point">
          <div class="ms4-point-bar"></div>
          <div class="ms4-point-body">
            <div class="ms4-point-label">The bamboo grove — the leader as root system</div>
            <div class="ms4-point-text">In a bamboo grove, the root system is shared. What nourishes one nourishes all. The leader who practises Yokoten is not the tallest stalk — they are the root system. Their impact is measured in what the whole grove becomes.</div>
          </div>
        </div>
      </div>
      <div class="ms4-pdca-row">
        <div class="ms4-pdca-badge"><div class="ms4-pdca-dot" style="background:#FCD34D"></div><div class="ms4-pdca-text"><strong>ACT phase</strong> — standardise, share, seed the next team's Plan phase</div></div>
      </div>
      <div class="ms4-reflect">
        <div class="ms4-reflect-label">Reflect</div>
        <div class="ms4-reflect-q">"Name one practice you have developed or witnessed that others in your organisation do not yet know about. Who specifically should know it? How will you share it — not present it, but share it through Go, See, Understand?"</div>
      </div>
    </div>

  </div><!-- end habits section -->

  <!-- ═══ PDCA INTEGRATION SECTION ════════════════════════════════════════════ -->
  <div class="ms4-integration" id="ms4-integration">
    <div class="ms4-int-title">How the Habits Map to PDCA</div>
    <div class="ms4-int-sub">The four habits are not independent practices — they are the leadership behaviours that make each phase of the PDCA culture loop function. Remove any one and the loop fails at that phase.</div>

    <img style="width:100%;border-radius:8px;margin-bottom:16px;object-fit:cover;max-height:200px"
      src="/images/m4-pdca-culture-loop.webp"
      alt="The PDCA Culture Loop — Module 4" loading="lazy">

    <div class="ms4-pdca-cards">
      <div class="ms4-pdca-card">
        <div class="ms4-pdca-card-phase" style="background:#3B82F6">PLAN</div>
        <div class="ms4-pdca-card-body">
          <div class="ms4-pdca-card-habit" style="color:#3B82F6">Habit 13 — Climbing the Mountain</div>
          <div class="ms4-pdca-card-desc">Define the current state honestly. Locate the organisation on the Four Stages map. Set the next achievable peak — not the summit. Without an honest baseline, the entire cycle runs on false assumptions.</div>
        </div>
      </div>
      <div class="ms4-pdca-card">
        <div class="ms4-pdca-card-phase" style="background:#10B981">DO</div>
        <div class="ms4-pdca-card-body">
          <div class="ms4-pdca-card-habit" style="color:#10B981">Habit 14 — Engaging Others</div>
          <div class="ms4-pdca-card-desc">The Do phase is only as powerful as the engagement of the people executing it. Genuine responsibility, real development, daily care — these are what transform the Do phase from activity into organisational growth.</div>
        </div>
      </div>
      <div class="ms4-pdca-card">
        <div class="ms4-pdca-card-phase" style="background:#F59E0B;font-size:10px">CHECK</div>
        <div class="ms4-pdca-card-body">
          <div class="ms4-pdca-card-habit" style="color:#F59E0B">Habit 15 — Andon</div>
          <div class="ms4-pdca-card-desc">The Check phase is only as honest as the culture beneath it. If problems are punished when raised, the Check phase receives false information — and the whole cycle adjusts based on a picture of reality that does not match the floor.</div>
        </div>
      </div>
      <div class="ms4-pdca-card">
        <div class="ms4-pdca-card-phase" style="background:#FCD34D;color:#1a1000;font-size:10px">ACT</div>
        <div class="ms4-pdca-card-body">
          <div class="ms4-pdca-card-habit" style="color:#FCD34D">Habit 16 — Yokoten</div>
          <div class="ms4-pdca-card-desc">Act is not finished — it is shared. Yokoten turns one team's improvement into every team's new baseline. Without it, the organisation re-learns the same things repeatedly and never accumulates its own capability.</div>
        </div>
      </div>
    </div>

    <div class="ms4-quote-box">
      <div class="ms4-quote-text">"Culture is not changed by programs. It is changed by habits — yours, repeated every day, on the Genba. When you leave this role, what will remain because of how you led?"</div>
      <div class="ms4-quote-attr">— Mark Forkun, Genba Ikigai — Leading to Serve</div>
    </div>
  </div>

  <!-- ═══ COMPLETION SECTION ═══════════════════════════════════════════════════ -->
  <div class="ms4-complete" id="ms4-complete">

    <!-- Course completion banner -->
    <div class="ms4-course-banner">
      <div class="ms4-course-banner-title">🎓 Genba Ikigai Foundations — Complete</div>
      <div class="ms4-course-banner-sub">All four pillars. All sixteen habits. The system is now yours to practise — on the Genba, every day.</div>
    </div>

    <div class="ms4-complete-box">
      <div class="ms4-complete-icon">🏔️</div>
      <div class="ms4-complete-title">Module 4 Complete</div>
      <div class="ms4-complete-sub">You have worked through all four habits of Pillar 4. Before moving to the quiz, confirm the actions below — and carry the closing question onto your floor.</div>

      <div class="ms4-checklist">
        <div class="ms4-check-item"><div class="ms4-check-color" style="background:#3B82F6"></div><div class="ms4-check-text">Located my organisation honestly on the Four Stages map — from evidence, not aspiration (Habit 13)</div></div>
        <div class="ms4-check-item"><div class="ms4-check-color" style="background:#10B981"></div><div class="ms4-check-text">Identified which of the three engagement pillars needs most attention in my leadership (Habit 14)</div></div>
        <div class="ms4-check-item"><div class="ms4-check-color" style="background:#F59E0B"></div><div class="ms4-check-text">Reflected honestly on my last Andon response — ego or humble? (Habit 15)</div></div>
        <div class="ms4-check-item"><div class="ms4-check-color" style="background:#FCD34D"></div><div class="ms4-check-text">Named one practice worth sharing and written a Yokoten plan for it (Habit 16)</div></div>
        <div class="ms4-check-item"><div class="ms4-check-color" style="background:#F59E0B"></div><div class="ms4-check-text">Completed Module 4 baseline self-assessment in the companion app — and compared against Module 1</div></div>
        <div class="ms4-check-item"><div class="ms4-check-color" style="background:#10B981"></div><div class="ms4-check-text">Written a Genba Ikigai Moment journal entry answering the module reflection prompt</div></div>
      </div>
    </div>

    <div class="ms4-quote-box" style="margin-bottom:20px">
      <div class="ms4-quote-text">"When you leave this role, this team, or this organisation — what will remain because of how you led? Not the results. The capability. The standards. The culture. That is the question this module — and this course — prepares you to answer."</div>
      <div class="ms4-quote-attr">— The closing question of Module 4</div>
    </div>

    <div class="ms4-app-paths">
      <div class="ms4-app">
        <div class="ms4-app-icon">📱 Genba Ikigai Companion</div>
        <div class="ms4-app-path">Go to <strong>My Journey → Baseline → Module 4</strong></div>
        <div class="ms4-app-note">Complete your four habit self-assessments and compare your scores against your Module 1 baseline — your full development arc across the course.</div>
      </div>
      <div class="ms4-app">
        <div class="ms4-app-icon">📱 Genba Ikigai Companion</div>
        <div class="ms4-app-path">Go to <strong>Journal → New Entry → Genba Ikigai Moment</strong></div>
        <div class="ms4-app-note">Record your honest answer to the closing question. This is your Module 4 — and course — reflection entry.</div>
      </div>
      <div class="ms4-app">
        <div class="ms4-app-icon">📱 Genba Ikigai Companion</div>
        <div class="ms4-app-path">Go to <strong>My Journey → Yokoten Log</strong></div>
        <div class="ms4-app-note">Record the best practice you identified and your plan to share it. This is your personal Yokoten commitment.</div>
      </div>
    </div>

    <div style="background:#1E293B;border-radius:8px;padding:14px 16px;margin-top:8px;text-align:center">
      <div style="font-size:13px;font-weight:600;color:#F59E0B;margin-bottom:4px">Kaizen yourself first. Enjoy the journey.</div>
      <div style="font-size:11px;color:#64748B">— Mark Forkun</div>
    </div>
  </div>

  <!-- FOOTER -->
  <div class="ms4-footer">
    <div class="ms4-footer-credit">Genba Ikigai Foundations &nbsp;|&nbsp; Mark Forkun</div>
    <div class="ms4-footer-tag">Module 4 · Summary</div>
  </div>

</div>

<script>
// ─── STATE ────────────────────────────────────────────────────────────────────
var ms4Visited = {};
var ms4CurrentSection = 'habits';

// ─── SECTION NAVIGATION ───────────────────────────────────────────────────────
function ms4Section(sec, e) {
  ms4CurrentSection = sec;
  document.getElementById('ms4-habits').style.display = 'none';
  document.getElementById('ms4-integration').classList.remove('active');
  document.getElementById('ms4-complete').classList.remove('active');
  document.querySelectorAll('.ms4-snav-btn').forEach(function(b){ b.classList.remove('active'); });
  if (e && e.target) e.target.classList.add('active');
  if (sec === 'habits') {
    document.getElementById('ms4-habits').style.display = 'block';
  } else if (sec === 'integration') {
    document.getElementById('ms4-integration').classList.add('active');
    ms4Visited['integration'] = true;
  } else if (sec === 'complete') {
    document.getElementById('ms4-complete').classList.add('active');
    ms4Visited['complete'] = true;
  }
  ms4UpdateProgress();
}

// ─── HABIT TAB NAVIGATION ─────────────────────────────────────────────────────
function ms4Tab(n) {
  [13,14,15,16].forEach(function(h){
    var tab = document.getElementById('ms4-tab-'+h);
    var panel = document.getElementById('ms4-panel-'+h);
    if (h === n) {
      tab.classList.add('active');
      panel.classList.add('active');
    } else {
      tab.classList.remove('active');
      panel.classList.remove('active');
    }
  });
  ms4Visited['h'+n] = true;
  ms4UpdateProgress();
}

// ─── PROGRESS ─────────────────────────────────────────────────────────────────
function ms4UpdateProgress() {
  var total = 6; // h13,h14,h15,h16,integration,complete
  var visited = Object.keys(ms4Visited).length;
  var pct = Math.round((visited / total) * 100);
  document.getElementById('ms4-progress').style.width = pct + '%';
  document.getElementById('ms4-prog-pct').textContent = pct + '%';
  if (pct === 100) {
    document.getElementById('ms4-prog-label').textContent = '✓ All sections explored';
    document.getElementById('ms4-prog-label').style.color = '#10B981';
  } else if (pct > 0) {
    document.getElementById('ms4-prog-label').textContent = visited + ' of ' + total + ' sections explored';
  }
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
ms4Visited['h13'] = true;
ms4UpdateProgress();
</script>`,

  // Final Exam - Use React component instead of HTML
  'final-exam': 'USE_REACT_COMPONENT',
};

export function resetModuleProgress() {
  // TO DO: implement reset module progress logic
}

export default moduleSummaries;
