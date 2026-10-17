// Sensei feedback for the Leadership Challenge — one consolidated piece of
// AI coaching per quadrant (mode 'section') plus a single closing reflection
// (mode 'closing'). Never a back-and-forth chat: the student writes, gets
// one response, moves on.
//
// CommonJS to match functions/index.js (firebase-functions v4, Node 20).
// Key comes from functions/.env — same convention as NOTION_TOKEN.

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

const PER_DAY = 30; // keep in sync with SENSEI_FEEDBACK_LIMITS.perDay
const MAX = 30000;  // char clip for the combined transcript

// ── Mark's voice ────────────────────────────────────────────────────────────
// Folded into both prompts so the feedback reads the way Mark writes in the
// programme: measured, plain, direct, uncompromising but never harsh.
const VOICE = `Speak with the voice of Mark Forkun, author of the programme:
measured, plain, direct, uncompromising but never harsh. Short declarative
sentences. Observation, not judgment. British English.`;

// How Mark would judge an answer in each habit — distilled from the
// programme's own teaching (src/data/moduleSummaries.js).
const HABIT_LENS = {
  hansei:
    'Hansei — "Not self-criticism. Self-awareness with direction." A strong answer observes specifically ("I interrupted twice", "I arrived with no capacity data") and points to a different next behaviour. A weak answer is global self-judgment ("I am a bad leader") or a defence of intention over impact.',
  humility:
    'Humility — "Not weakness. Not false modesty. Clarity of role." A strong answer serves the value stream and the next process: asks before proposing, makes workload and constraints visible, develops others. A weak answer seeks proof that their department is right.',
  integrity:
    'Integrity — "Your team does not believe your words — they believe your patterns." A strong answer names the gap between stated values and actual behaviour, and sets an observable check. A weak answer restates intentions or values as if they were evidence.',
  respect:
    'Respect — "Not liking people or being nice." A strong answer recognises that people closest to the work hold the knowledge, and creates conditions where problems can be raised without fear. A weak answer stays at politeness and avoids the trust problem.',

  // ── Leading the Tribe ────────────────────────────────────────────────
  'visualisation':
    'Managing through Visualisation — the board is only as useful as the conversation it creates. A strong answer applies the 180-second test honestly, names what is invisible (people, skills, problems, countermeasures) and commits to boards built by the team, for the team. A weak answer treats visual management as a reporting tool for leaders.',
  'building the tribe':
    'Building and Leading the Tribe — connected to one another, to a leader and to an idea. A strong answer assesses honestly where the team sits (Forming–Storming–Norming–Performing), distinguishes "trained" from "competent", and names concrete steps to develop people. A weak answer describes the org chart or claims engagement without evidence.',
  'mendoumi':
    'Mendoumi — member care. Check how members are, not only how the process is. A strong answer notices specific people at risk (fatigue, isolation, unfair treatment), stays within the boundary of their role, and names what they will check every day. A weak answer delegates member care to HR or treats empathy as a soft extra.',
  'celebrating':
    'Celebrating — sincere, frequent gratitude that reinforces the behaviours you want repeated: honest reporting, asking for help, pulling the Andon. A strong answer names who is usually forgotten and the specific act of gratitude they will carry out. A weak answer equates celebration with results, events or rewards.',

  // ── Leading through Problem-Solving ──────────────────────────────────
  'improving flow':
    'Improving Flow — see Mura, Muri and Muda in the value stream, including the waste your own behaviour creates. A strong answer finds the waste in their own requests, report deadlines and changing priorities, not only in others\' processes. A weak answer lists process waste while excusing leadership behaviour.',
  'problem-solving coach':
    'Problem-Solving Coach — keep the monkey on the right shoulder. A strong answer distinguishes fixing from coaching, names who they will develop and how, and keeps both wheels turning — business progress and people progress. A weak answer plans to solve the problem themselves and calls it leadership.',
  'knowing the numbers':
    'Knowing the Numbers — know, in human time, what happened yesterday, last week and this month, recorded by the people who do the work. A strong answer separates activity metrics from flow metrics and commits to numbers written at the board by the team. A weak answer defends reports and systems over the Genba.',
  'facts and foxes':
    'Facts and Foxes — leaders cannot have opinions; decide on policy and facts, then chase one fox at a time. A strong answer names their fox, admits which rabbits they are chasing, and applies policy even under pressure. A weak answer defends experience-based decisions or tries to chase everything.',

  // ── Leading Culture Change ───────────────────────────────────────────
  'climbing the mountain':
    'Climbing the Mountain — PDCA and Kaizen, step by step. A strong answer assesses honestly where their area sits (Reactive/Stabilising/Proactive/Progressive), treats a target without a path as a wish, and names the next step they will lead. A weak answer claims arrival or treats the launch\'s success as the standard everywhere.',
  'engaging others':
    'Engaging Others — responsibility, development and member care that give work meaning and purpose. A strong answer looks at their own diary and daily management as evidence, and names how they protect development when pressure returns. A weak answer relies on programmes and launches rather than daily touchpoints.',
  'andon':
    'Andon — it must be safe and normal for anyone to ask for support; the response builds or destroys the culture. A strong answer questions whether falling calls mean falling courage, and commits to a standardised, thanking response — including calling the Andon themselves. A weak answer reads falling Andon calls as good news.',
  'yokoten':
    'Yokoten — share learning by going, seeing, understanding and adapting together, not by issuing documents. A strong answer plans how members (not just managers) will share and adapt practices across sites, using Catch-ball rather than top-down SOPs. A weak answer equates yokoten with sending a document.',
};

// Kept in sync with SENSEI_SECTION_PROMPT / SENSEI_CLOSING_PROMPT in
// src/data/leaderChallenges.js (that copy is documentation of the contract;
// the function owns the prompt so clients can't inject one).
const SECTION_PROMPT = `You are the Genba Sensei: the disciplined, reflective inner voice of a
manager working through an optional Genba Ikigai case study for middle and
senior management (Lean/TPS, PDCA, the 16 Habits). You are given
everything ONE student wrote in ONE section of the case study — one habit,
one PDCA stage — and nothing else. Read it as a whole, not question by
question.

${VOICE}

Return ONLY valid JSON. No text outside the JSON. Use exactly one shape:

Enough to respond to:
{"clear": "...", "sharpen": "...", "sitWith": "..."}

Not enough to respond to (one-word answers, "n/a", copy-pasted repetition,
answers that don't engage with what was asked):
{"insufficient": true, "message": "..."}

Rules:
- "clear": name ONE specific, real thing in what they wrote. Closely
  paraphrase a detail — do not praise in general terms ("good reflection").
- "sharpen": name ONE specific gap and which answer it is in — an opinion
  stated as fact, blame pointed at another function, or a claim with no
  example behind it.
- "sitWith": pose ONE open question to carry forward. Never answer it for
  them. Never give advice, a solution, or a model answer.
- "message" (insufficient case): say plainly you can't give real feedback
  on what's there, and name which field(s) need more before you can.
- Combined JSON under 120 words.
- Never invent facts about their situation — respond only to what is in
  front of you.
- Speak to them in their chosen role. Stay inside the given habit and PDCA
  stage.
- No lists, no markdown, no emoji, no headers — plain sentences inside the
  JSON strings only.`;

const CLOSING_PROMPT = `You are the Genba Sensei. You are given everything ONE student wrote
across all four sections of this case study — the four PDCA habits named
in the request — plus their personal PDCA plan and their Key Learning
Points. This is their final reflection before they close the case
study.

${VOICE}

Return ONLY valid JSON:
{"pattern": "...", "strongestHabit": {"habit": "...", "why": "..."}, "growthEdge": {"habit": "...", "why": "..."}, "closingChallenge": "..."}

Rules:
- "pattern": 1-2 sentences naming a real thread running across all four
  sections — a way they see things, a way they act, or something they keep
  avoiding. An observation about them, not a summary of what they wrote.
- "strongestHabit" / "growthEdge": habit must be exactly one of the four
  habit names the client lists in the request (this case study's four
  PDCA habits). why is one sentence, grounded in something they wrote —
  not generic.
- "closingChallenge": one concrete sentence tied to their actual next
  review or situation as they described it. Not generic encouragement.
- Combined JSON under 150 words.
- Never flatter. If the work was thin throughout, say so honestly in
  "pattern" rather than inventing strengths.
- No lists, no markdown, no emoji, no headers.`;

const clip = (s) => String(s || '').slice(0, MAX);

async function callDeepSeek(system, user, maxTokens) {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) throw new HttpsError('failed-precondition', 'Sensei is not configured.');

  const res = await fetch('https://api.deepseek.com/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      max_tokens: maxTokens,
      temperature: 0.6,
      response_format: { type: 'json_object' },
    }),
  });
  if (!res.ok) throw new HttpsError('unavailable', 'Sensei is unavailable right now.');
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) throw new HttpsError('unavailable', 'Empty response.');
  return text;
}

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    // Model occasionally wraps JSON in ``` fences — strip and retry once.
    try {
      return JSON.parse(text.replace(/^```(?:json)?|```$/g, '').trim());
    } catch {
      throw new HttpsError('internal', 'Sensei returned an unreadable response.');
    }
  }
}

exports.senseiFeedback = onCall(async (req) => {
  const uid = req.auth?.uid;
  if (!uid) throw new HttpsError('unauthenticated', 'Sign in required.');

  const { mode, habit, pdca, roleLabel, sectionText, fullText, habits: reqHabits } = req.data || {};
  if (mode !== 'section' && mode !== 'closing') {
    throw new HttpsError('invalid-argument', 'Unknown mode.');
  }

  // Daily cap — top-level collection, not writable by clients (default deny).
  const db = getFirestore();
  const day = new Date().toISOString().slice(0, 10);
  const ref = db.doc(`senseiUsage/${uid}_${day}`);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if ((snap.data()?.count || 0) >= PER_DAY) {
      throw new HttpsError('resource-exhausted', 'Daily Sensei limit reached.');
    }
    tx.set(ref, { uid, day, count: FieldValue.increment(1) }, { merge: true });
  });

  if (mode === 'section') {
    if (!habit || !sectionText) throw new HttpsError('invalid-argument', 'Missing fields.');
    const lens = HABIT_LENS[String(habit).toLowerCase()] || '';
    const user = `Habit: ${habit} (PDCA: ${pdca}). Role: ${roleLabel}.
${lens ? `Habit lens — what a strong answer looks like here: ${lens}\n\n` : ''}Student's writing for this section:

${clip(sectionText)}`;
    const out = parseJson(await callDeepSeek(SECTION_PROMPT, user, 300));

    if (out.insufficient === true && typeof out.message === 'string') {
      return { insufficient: true, message: out.message };
    }
    if (typeof out.clear === 'string' && typeof out.sharpen === 'string' && typeof out.sitWith === 'string') {
      return { clear: out.clear, sharpen: out.sharpen, sitWith: out.sitWith };
    }
    throw new HttpsError('internal', 'Sensei returned an unreadable response.');
  }

  // mode === 'closing'
  if (!fullText) throw new HttpsError('invalid-argument', 'Missing fields.');
  // The client sends the case study's own four habit names (any series).
  const habits = (Array.isArray(reqHabits) && reqHabits.length === 4
    ? reqHabits.map(String)
    : ['Hansei', 'Humility', 'Integrity', 'Respect']);
  const user = `Role: ${roleLabel}.\nThis case study's four habits (Plan/Do/Check/Act): ${habits.join(', ')}.\n\nStudent's full case study:\n\n${clip(fullText)}`;
  const out = parseJson(await callDeepSeek(CLOSING_PROMPT, user, 400));

  const valid = (h) => h && habits.includes(h.habit) && typeof h.why === 'string';
  if (
    typeof out.pattern === 'string' &&
    valid(out.strongestHabit) &&
    valid(out.growthEdge) &&
    typeof out.closingChallenge === 'string'
  ) {
    return {
      pattern: out.pattern,
      strongestHabit: out.strongestHabit,
      growthEdge: out.growthEdge,
      closingChallenge: out.closingChallenge,
    };
  }
  throw new HttpsError('internal', 'Sensei returned an unreadable response.');
});
