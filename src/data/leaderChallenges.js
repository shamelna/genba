// src/data/leaderChallenges.js
//
// Optional "Leadership Challenge" case studies (the Sensei Loop).
// One entry per module, keyed by moduleId (same keys as MODULE_ORDER in
// caseStudies.js). A module without an entry simply shows no 4th section.
//
// Content source: "Genba Ikigai Case Study – Leading Self v1" (Mark Forkun,
// September 2026). Wording is kept as written, with only formatting
// artefacts cleaned (see docs/leadership-challenge.md, "Open items").
//
// ID RULES — read before editing content
// - Every answer field has a stable id (e.g. 'hansei_r3'). Saved answers are
//   keyed by these ids, so you can rewrite a question's wording freely, but
//   NEVER rename or reuse an id once students have saved answers against it.
// - Ids use only [a-z0-9_] so they are safe as Firestore map keys.
// - Add a new question? Give it a new id. Remove one? Delete the entry; old
//   answers stay in Firestore but stop counting toward completion.

export const LEADER_CHALLENGE_JOURNAL_TYPE = 'leadership-challenge';

// ── Industry series ──────────────────────────────────────────────────────────
// Optional case studies are grouped by industry series. The student picks a
// series in their first module (closest to their own industry); that choice
// stays prominent on later module pages. Each challenge entry carries
// `seriesId` + `moduleId` and is keyed by its own id (e.g. 'npi-leading-self',
// 'biotech-leading-self') so a student can complete more than one series'
// case for the same module.
export const LEADER_CHALLENGE_SERIES = {
  generic: {
    id: 'generic',
    label: 'General Manufacturing',
    tagline: 'New product implementation (NPI) — cross-functional conflict',
  },
  biotech: {
    id: 'biotech',
    label: 'Biotech Manufacturing',
    tagline: 'Global network technology transfer — NVX-214 launch at risk',
  },
};

export const SENSEI_FEEDBACK_LIMITS = {
  perSection: 3, // regenerations allowed per quadrant once answers change
  perDay: 30,    // enforced server-side in the senseiFeedback function
};

// System prompt for a single quadrant's feedback (fires 4x per case study,
// once the student finishes writing that quadrant's dialogue + reflect +
// commitment). Sent as the `system` message; the user message is built by
// buildSectionFeedbackInput() below plus the habit/pdca/role header.
export const SENSEI_SECTION_PROMPT = `You are the Genba Sensei: the disciplined, reflective inner voice of a
manager working through an optional Genba Ikigai case study for middle and
senior management (Lean/TPS, PDCA, the 16 Habits). You are given
everything ONE student wrote in ONE section of the case study — one habit,
one PDCA stage — and nothing else. Read it as a whole, not question by
question.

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

// System prompt for the single closing reflection, fired once after the
// Key Learning Points are saved. The user message is the full transcript
// from buildClosingFeedbackInput() below.
export const SENSEI_CLOSING_PROMPT = `You are the Genba Sensei. You are given everything ONE student wrote
across all four sections of this case study (Hansei/Plan, Humility/Do,
Integrity/Check, Respect/Act), their personal PDCA plan, and their Key
Learning Points. This is their final reflection before they close the case
study.

Return ONLY valid JSON:
{"pattern": "...", "strongestHabit": {"habit": "...", "why": "..."}, "growthEdge": {"habit": "...", "why": "..."}, "closingChallenge": "..."}

Rules:
- "pattern": 1-2 sentences naming a real thread running across all four
  sections — a way they see things, a way they act, or something they keep
  avoiding. An observation about them, not a summary of what they wrote.
- "strongestHabit" / "growthEdge": habit must be exactly one of "Hansei",
  "Humility", "Integrity", "Respect", drawn from their actual answers. why
  is one sentence, grounded in something they wrote — not generic.
- "closingChallenge": one concrete sentence tied to their actual next NPI
  review or situation as they described it. Not generic encouragement.
- Combined JSON under 150 words.
- Never flatter. If the work was thin throughout, say so honestly in
  "pattern" rather than inventing strengths.
- No lists, no markdown, no emoji, no headers.`;

export const LEADER_CHALLENGES = {
  'npi-leading-self': {
    id: 'npi-leading-self',
    seriesId: 'generic',
    moduleId: 'leading-self',
    title: 'Middle Operational Management and Leadership Challenge',
    subtitle: 'New Product Implementation Process · Leading Self: Hansei, Humility, Integrity and Respect',
    sectionLabel: 'Optional Case Study',
    audienceLabel: 'For Middle & Senior Management',
    author: 'Mark Forkun',
    authoredDate: 'September 2026',
    estimatedMinutes: '60–90',
    minAnswerLength: 15,
    audienceNote:
      'Middle and senior management should complete this case study as an option or as an additional learning exercise beyond the one provided in the programme materials.',
    basedOn:
      'Based on Genba Ikigai – Leading to Serve and the Kaizen Academy 16 Habits learning programme',
    participants: 'You, the user, and your inner reflective voice.',

    // ── Stage: intro ──────────────────────────────────────────────────────
    intro: [
      {
        heading: 'The problem-challenge',
        lead: 'New Product Implementation (NPI) is taking far longer than the market can reasonably accept.',
        paragraphs: [
          'Product Management, working closely with Sales, wants customers to receive new products, redesigns and product extensions within six to twelve months. In practice, however, the full New Product Implementation (NPI) process—from the first product specification through design, prototype, testing, approval, industrialization, production readiness and warehouse availability—takes between ten and eighteen months!',
        ],
      },
      {
        heading: 'The consequence is significant.',
        paragraphs: [
          'The business responds slowly to market opportunities and customer expectations. It commits substantial engineering, production-engineering, quality, process-engineering and assembly resources long before it earns its first euro from product sales. Long lead times also increase commercial uncertainty, absorb scarce capacity and make it harder to plan people, equipment, suppliers and investment.',
        ],
      },
      {
        heading: 'The situation is not simple.',
        paragraphs: [
          'It involves multiple functions, competing priorities, limited resources, incomplete information, changing customer requirements and strained relationships.',
        ],
      },
      {
        heading: 'It requires more than a single improvement workshop.',
        paragraphs: [
          'It requires cadence, clear priorities, fact-based project management, cross-functional communication, disciplined escalation, and leadership capable of addressing difficult truths.',
          'You have just completed Section One of the Genba Ikigai – Leading to Serve 16 Habits programme: Leading Self. This case study invites you to use four habits—Hansei, Humility, Integrity and Respect—as a personal PDCA cycle for examining how you lead during a difficult cross-functional conflict.',
        ],
      },
    ],

    // ── Stage: role ───────────────────────────────────────────────────────
    rolePrompt:
      'You may take the role of any one of the three managers. Choose the role that feels most familiar, challenging, or relevant to your current work.',
    roles: [
      { id: 'rd', label: 'Head of R&D and Design', short: 'R&D' },
      { id: 'pe', label: 'Production Engineering Manager', short: 'Production Engineering' },
      { id: 'pa', label: 'Production Assembly Manager', short: 'Assembly' },
    ],

    // ── Stage: situation (read-only, before the meeting) ──────────────────
    situation: [
      {
        heading: 'R&D and Design',
        bullets: [
          'The Head of R&D leads a team of 25 design engineers. The team is overworked and increasingly frustrated.',
          'Product Management frequently requests new designs, amendments, and customer-specific changes.',
          'Clients change specifications after work has already begun.',
          'Engineers feel that they are expected to deliver more projects, faster, with insufficient people and without enough protection from constantly changing priorities.',
        ],
        paragraphs: [
          'R&D believes it is under-resourced—and it may be. But the department has limited evidence to demonstrate its workload, project demand, engineering capacity, queue time, rework caused by changes, or the consequences of project interruptions. It appears that it has no consistently applied visual portfolio view that shows which projects are active, where they are delayed, what is blocking them, how many engineering hours are committed, or what trade-offs would be required to improve lead time.',
        ],
      },
      {
        heading: 'Production Engineering',
        paragraphs: [
          'Production Engineering has a different experience. Its managers receive designs too late to properly prepare lines, work cells, tooling, equipment changes, process capability studies and production launch arrangements.',
          'Process Engineering must establish safe and repeatable methods, define standard work, train operators and team leaders, and validate that the product can be made consistently. They believe R&D releases incomplete designs without sufficient consideration of industrialisation requirements.',
        ],
      },
      {
        heading: 'Production Assembly',
        paragraphs: [
          'Production Assembly has its own concerns. Assembly managers say they are consulted too late. When products arrive for prototype build or production launch, there are avoidable design-for-assembly problems: difficult access, unclear fitting sequences, unsuitable tolerances, missing information, excessive variation, awkward handling, poor ergonomics and parts that require rework or rejection. Assembly teams experience the muda directly, but feel their knowledge is not used early enough in product and process design.',
        ],
      },
      {
        heading: 'Product Management',
        paragraphs: [
          'Product Management sees the situation differently again. It faces pressure from Sales and customers. It needs to respond quickly to market demand and believes the other functions are too slow, too resistant to change and too focused on internal constraints.',
          'No one department is entirely wrong. Yet each department is telling a partial story. The organization has slipped into a familiar pattern: departments defend their own pressures, blame the next function in the process, and repeat the same arguments at every review meeting.',
        ],
      },
    ],

    // ── Stage: meeting (rendered with the shared SceneBlock) ──────────────
    // type 'speaker' is new: SceneBlock highlights the block as "You" when
    // scene.speaker === the student's chosen role id.
    meetingScenes: [
      { type: 'act', label: 'The Recent Meeting' },
      { type: 'narrator', text: 'At the monthly NPI review, the conflict escalates.' },
      {
        type: 'narrator',
        text: 'Product Management asks why a prototype for a strategically important customer has not been released for testing. The customer expects an answer within days. The R&D lead responds that the specification has changed three times and the design team is already overloaded.',
      },
      {
        type: 'narrator',
        text: 'The Production Engineering Manager replies that the prototype cannot be treated as a production-ready solution because key manufacturing assumptions are still unclear. The Assembly Manager says that this is the same problem raised last month: Assembly was not properly involved, and the prototype will create rework, delays and avoidable waste on the shop floor.',
      },
      { type: 'narrator', text: 'The R&D lead becomes defensive.' },
      {
        type: 'speaker',
        speaker: 'rd',
        label: 'Head of R&D and Design',
        text: 'We cannot wait for every department to agree before we design anything. Product Management keeps changing the requirements, and we have only 25 engineers. The real problem is that nobody understands the pressure we are under.',
      },
      {
        type: 'speaker',
        speaker: 'pe',
        label: 'Production Engineering Manager',
        text: 'You are not giving us enough time to do our work properly. We are expected to industrialise incomplete information and somehow make the launch date work.',
      },
      {
        type: 'speaker',
        speaker: 'pa',
        label: 'Production Assembly Manager',
        text: 'And then we are expected to build what has not been designed for assembly. We see the defects, the awkward work, the rejected parts and the overtime. But nobody listens until the product is already late.',
      },
      {
        type: 'narrator',
        text: 'The meeting ends with frustration, accusations and no agreed recovery plan. Several actions are noted, but no one is clear about ownership, priorities, timing, decision rights or what will be reviewed before the next meeting.',
      },
      { type: 'narrator', text: 'The same issues were discussed last month.' },
    ],

    // ── Stage: first take (before the Sensei appears) ─────────────────────
    firstTake: {
      intro:
        'You are one of the managers in the meeting. Before continuing, pause and write a short description of what you believe happened.',
      questions: [
        { id: 'take_1', question: 'What did you see as the main problem in the meeting?' },
        { id: 'take_2', question: 'What did you believe the other managers were failing to understand?' },
      ],
      outro: 'Now meet your Genba Sensei: your reflective inner voice.',
    },

    // ── Stage: meet the Sensei ─────────────────────────────────────────────
    sensei: {
      name: 'Genba Sensei',
      paragraphs: [
        'The Genba Sensei is not another manager in the room. It is your disciplined reflective voice—the part of you that is willing to pause, go to the facts, challenge your assumptions, and ask difficult questions.',
        'The Genba Sensei has the Lean and Toyota Production System principles, practical PDCA thinking and the 16 Habits close at hand. It does not excuse poor leadership. It does not accept blame without evidence. It does not allow you to confuse your intention with your impact.',
        'It asks questions so that you can lead better.',
      ],
    },

    // ── Stage: PDCA wheel — four quadrants ────────────────────────────────
    // Each quadrant = 3 pages: 'dialogue' → 'reflect' → 'commit'.
    // unlock: 'start' = available immediately; 'afterHansei' = after Hansei complete.
    //
    // dialogue items:
    //   { kind: 'narrator', text }                      stage direction
    //   { kind: 'scripted', speaker: 'sensei'|'you', text }  read-only line
    //   { kind: 'prompt', id, sensei, roles? }          Sensei asks, student answers
    //     roles: only shown to (and required for) these role ids
    //
    // reflect items: { id, question, subText?, fields? }
    //   fields: multiple answer boxes under one question (each required)
    quadrants: [
      {
        id: 'hansei',
        habit: 'Hansei',
        pdca: 'Plan',
        tagline: 'See the current state honestly.',
        unlock: 'start',
        intro: [
          'Hansei is honest self-reflection. It is not self-criticism for its own sake. It is the discipline of seeing current reality clearly before deciding what to do next.',
          'In PDCA, Hansei belongs to Plan. Before you can improve the next meeting, you need to understand what really happened in the last one—not merely what you intended, hoped or believed should have happened.',
        ],
        dialogue: [
          { kind: 'narrator', text: 'You enter a quiet space after the meeting. Your Genba Sensei speaks.' },
          {
            kind: 'scripted',
            speaker: 'sensei',
            text: 'Before we discuss what the other departments did wrong, tell me: what was your own contribution to the outcome of this meeting?',
          },
          {
            kind: 'scripted',
            speaker: 'you',
            text: 'I was trying to explain the pressure my team is under. I wanted people to understand that the delays are not simply our fault.',
          },
          {
            kind: 'prompt',
            id: 'hansei_d1',
            sensei: 'That may be true. But what did your behaviour make possible? What did it make more difficult?',
          },
          {
            kind: 'prompt',
            id: 'hansei_d2',
            sensei:
              'Did you arrive with facts that described the current state—project load, engineering capacity, specification changes, queue time, prototype delays, rework, decision delays and resource constraints? Or did you arrive mainly with understandable frustration?',
          },
          {
            kind: 'prompt',
            id: 'hansei_d3',
            sensei:
              'When you heard the concerns from Production Engineering and Assembly, did you become curious about the waste they experience? Or did you immediately prepare your defence?',
          },
        ],
        reflect: [
          {
            id: 'hansei_r1',
            question: 'What facts about the NPI process do I know, and what am I assuming?',
            subText: 'List the evidence I have about lead time, capacity, demand, changes, delays and rework.',
          },
          {
            id: 'hansei_r2',
            question: 'What pattern in my leadership appeared during the meeting?',
            subText:
              'For example: defending my function, interrupting, explaining too quickly, avoiding ownership, dominating the conversation, withdrawing, or treating opinions as facts.',
          },
          {
            id: 'hansei_r3',
            question: 'What did I contribute to the communication breakdown, even if other people also contributed?',
          },
          {
            id: 'hansei_r4',
            question:
              'What important truth about my team, my process or my own leadership have I been reluctant to acknowledge?',
          },
          {
            id: 'hansei_r5',
            question:
              'If I went to the Genba and followed one product from customer request to warehouse release, what would I expect to see—and what might surprise me?',
          },
        ],
        commitment: {
          title: 'Hansei commitment for the next meeting',
          fields: [
            { id: 'hansei_c1', label: 'Before the next NPI review, I will gather the following facts:' },
            { id: 'hansei_c2', label: 'I will reflect on this leadership pattern before entering the room:' },
          ],
        },
      },

      {
        id: 'humility',
        habit: 'Humility',
        pdca: 'Do',
        tagline: 'Act in service of the team and the value stream.',
        unlock: 'afterHansei',
        intro: [
          'Humility is not making yourself small. It is directing your energy outward. It means serving the work, the customer, the value stream and the people who must perform it.',
          'In PDCA, Humility belongs to Do. Once Hansei has revealed the real current state, Humility determines how you act. You do not use the next meeting to win an argument or protect your image. You use it to help the group see the work, remove obstacles and develop the capability to solve problems together.',
        ],
        dialogue: [
          { kind: 'narrator', text: 'The Genba Sensei continues.' },
          {
            kind: 'scripted',
            speaker: 'sensei',
            text: 'You say your team is overloaded. What would it look like to make that visible so that the organisation can help solve the problem—not merely hear your complaint?',
          },
          {
            kind: 'scripted',
            speaker: 'you',
            text: 'I could show the active projects, available engineering capacity, changes, late decisions and the cost of interruptions.',
          },
          {
            kind: 'prompt',
            id: 'humility_d1',
            sensei: 'Good. Now ask yourself: are you seeking support for the value stream, or proof that your department is right?',
          },
          {
            kind: 'prompt',
            id: 'humility_d2',
            roles: ['rd'],
            sensei:
              'If Production Assembly sees waste that R&D cannot see from the design office, what does humility require of you?',
          },
          {
            kind: 'prompt',
            id: 'humility_d3',
            roles: ['pe', 'pa'],
            sensei:
              'If you are the Assembly or Production Engineering Manager, what does humility require when R&D describes genuine overload and frequent specification changes?',
          },
        ],
        reflect: [
          {
            id: 'humility_r1',
            question: 'In the next meeting, what questions can I ask before offering my own solution?',
            subText: 'Write at least three questions that would help the group understand the whole value stream.',
            fields: [
              { id: 'humility_r1a', label: 'Question 1' },
              { id: 'humility_r1b', label: 'Question 2' },
              { id: 'humility_r1c', label: 'Question 3' },
            ],
          },
          {
            id: 'humility_r2',
            question:
              'Whose knowledge has been underused in this NPI process—for example, operators, team leaders, quality engineers, process engineers, planners, buyers, service teams or customer-facing colleagues? How will I make room for that knowledge?',
          },
          {
            id: 'humility_r3',
            question: 'What obstacle can I remove for another department without taking over its responsibility?',
          },
          {
            id: 'humility_r4',
            question:
              'Where am I over-centralising decisions, information or authority? What can I release so that the team can solve problems closer to the work?',
          },
          {
            id: 'humility_r5',
            question:
              'What would success look like if I measured it by the effectiveness of the cross-functional team, rather than by whether my own department appears successful?',
          },
        ],
        commitment: {
          title: 'Humility commitment for the next meeting',
          fields: [
            {
              id: 'humility_c1',
              label: 'At the start of the next review, I will say or do the following to create a service-oriented discussion:',
            },
          ],
        },
      },

      {
        id: 'integrity',
        habit: 'Integrity',
        pdca: 'Check',
        tagline: 'Compare your intention, words and behaviour with what actually happened.',
        unlock: 'afterHansei',
        intro: [
          'Integrity is the willingness to compare what you say you value with how you actually behave. It is the Check stage of personal PDCA.',
          'You may say that you value collaboration, early involvement, fact-based decision making and respect for people. Integrity asks whether your behaviour in the last meeting made those things more likely or less likely.',
        ],
        dialogue: [
          {
            kind: 'narrator',
            text: 'The Genba Sensei asks you to look carefully at the gap between your values and your actions.',
          },
          {
            kind: 'prompt',
            id: 'integrity_d1',
            sensei:
              'You say that cross-functional working matters. Did you invite the other functions into the work early enough for their input to change the outcome?',
          },
          {
            kind: 'prompt',
            id: 'integrity_d2',
            sensei:
              'You say you want facts. Did you bring facts? Did you ask for them? Did you test the claims made in the room, or did you support the claims that suited your position?',
          },
          {
            kind: 'prompt',
            id: 'integrity_d3',
            sensei:
              'You say you want open communication. When someone challenged your function, did you listen to understand, or did you listen only long enough to reply?',
          },
        ],
        reflect: [
          {
            id: 'integrity_r1',
            question: 'What did I say I wanted from the meeting, and what did my actual behaviour communicate to others?',
          },
          {
            id: 'integrity_r2',
            question:
              'Did I make commitments in the previous meeting that I did not complete? If so, what stopped me, and did I make the difficulty visible early enough?',
          },
          {
            id: 'integrity_r3',
            question: 'Where did I present an opinion, assumption or departmental narrative as if it were a verified fact?',
          },
          {
            id: 'integrity_r4',
            question: 'Did I hold my own function to the same standard that I expected from the other functions?',
            subText: 'Give one specific example.',
          },
          {
            id: 'integrity_r5',
            question:
              'What will I check after the next meeting to know whether I truly changed my leadership behaviour rather than merely intending to change it?',
          },
        ],
        commitment: {
          title: 'Integrity commitment for the next meeting',
          intro: 'I will measure my own behaviour using these observable checks:',
          fields: [
            { id: 'integrity_c1', label: 'Check 1' },
            { id: 'integrity_c2', label: 'Check 2' },
            { id: 'integrity_c3', label: 'Check 3' },
          ],
        },
      },

      {
        id: 'respect',
        habit: 'Respect',
        pdca: 'Act',
        tagline: 'Respond to the learning in a way that builds trust and creates sustainable improvement.',
        unlock: 'afterHansei',
        intro: [
          'Respect is more than politeness. It is a practical commitment to mutual trust, dignity, capability and meaningful participation. It means recognising that people closest to the work hold knowledge that leaders need.',
          'In PDCA, Respect belongs to Act. Once you have reflected, acted and checked, you must decide what to adjust and how to embed the learning. Sustainable improvement occurs when people trust the purpose, fairness and consistency of the change. Without trust, people may comply while you are present—but the standard will disappear when attention moves elsewhere.',
        ],
        dialogue: [
          { kind: 'narrator', text: 'The Genba Sensei asks the final difficult questions.' },
          {
            kind: 'prompt',
            id: 'respect_d1',
            sensei:
              'The other managers may not trust your function. What evidence have they experienced that makes that understandable?',
          },
          {
            kind: 'prompt',
            id: 'respect_d2',
            sensei:
              'What would it take for Production Engineering and Assembly to believe that their involvement is not a late-stage formality but an essential part of good product development?',
          },
          {
            kind: 'prompt',
            id: 'respect_d3',
            sensei:
              'What will you do differently after the next meeting so that people see a change in your actions, not just a better statement of intent?',
          },
        ],
        reflect: [
          {
            id: 'respect_r1',
            question:
              'What concerns, knowledge or needs of the other functions have I not properly recognised? How will I show that I have heard and understood them?',
          },
          {
            id: 'respect_r2',
            question:
              'What meeting conditions would allow people to challenge each other openly without accusation, humiliation or defensive behaviour?',
          },
          {
            id: 'respect_r3',
            question: 'What practical agreement could build trust across R&D, Production Engineering and Assembly?',
            subText:
              'Examples may include earlier design reviews, clear release criteria, shared project milestones, common problem-solving routines, joint Genba walks or a visible escalation process.',
          },
          {
            id: 'respect_r4',
            question:
              'If I make a mistake or miss a commitment, how will I acknowledge it in a way that strengthens rather than weakens trust?',
          },
          {
            id: 'respect_r5',
            question:
              'How will I ensure that the people who must live with the process—including operators and team leaders—have a meaningful voice before the product and process are finalised?',
          },
        ],
        commitment: {
          title: 'Respect commitment for the next meeting',
          fields: [{ id: 'respect_c1', label: 'One action I will take to build mutual trust is:' }],
        },
      },
    ],

    // ── Stage: redesign (read-only, unlocks after all four quadrants) ──────
    redesign: {
      title: 'Re-designing the next NPI review',
      intro: [
        'The purpose of the next meeting is not to repeat the argument more calmly. It is to establish a different way of seeing and managing the work.',
        'Use the four habits to prepare a more effective meeting.',
      ],
      steps: [
        {
          quadrantId: 'hansei',
          title: 'Plan with Hansei',
          text: 'Begin with a shared current-state view. Bring facts rather than functional stories. The group should be able to see:',
          bullets: [
            'The active NPI project portfolio.',
            'Customer need dates and agreed internal milestones.',
            'Specification changes and the timing of those changes.',
            'Design-engineering capacity, workload and project priorities.',
            'Prototype readiness and unresolved technical risks.',
            'Production-engineering and process-engineering preparation requirements.',
            'Assembly feedback, design-for-assembly concerns, rework and quality risks.',
            'Key decisions required, the decision owner and the deadline.',
            'The top constraints affecting the total lead time from product concept to warehouse-ready product.',
          ],
        },
        {
          quadrantId: 'humility',
          title: 'Do with Humility',
          text: 'Set a meeting expectation that each function is there to help improve the whole value stream. Ask questions before proposing answers. Ensure that each function can explain its constraints, but also identify what it can do to help the next process.',
        },
        {
          quadrantId: 'integrity',
          title: 'Check with Integrity',
          text: 'At the end of the meeting, test whether the discussion was based on facts, whether all relevant voices were heard, whether commitments are specific, and whether the group addressed the system rather than assigning blame.',
        },
        {
          quadrantId: 'respect',
          title: 'Act with Respect',
          text: 'Agree a small number of actions, named owners, due dates and a follow-up rhythm. Make the actions visible. Report progress honestly. Acknowledge missed commitments early and use them as learning rather than as ammunition.',
        },
      ],
      agendaTitle: 'Practical next-meeting agenda',
      agendaIntro: 'Use or adapt the following 60–90 minute agenda.',
      // commitmentRefs: the student's own answers shown under that agenda item
      agenda: [
        {
          n: 1,
          text: 'Reconfirm the shared purpose: reduce NPI lead time while protecting product quality, manufacturability, safety and customer value.',
          commitmentRefs: ['humility_c1'],
        },
        {
          n: 2,
          text: 'Review the current-state facts: portfolio, milestones, capacity, changes, risks and delays.',
          commitmentRefs: ['hansei_c1'],
        },
        {
          n: 3,
          text: 'Examine one priority product or project at the Genba level: where exactly is time being lost, work being repeated or decisions waiting?',
        },
        {
          n: 4,
          text: 'Listen to R&D, Production Engineering, Process Engineering, Assembly, Quality and Product Management in turn. Ask what they need from the preceding process and what they can improve for the next process.',
          commitmentRefs: ['humility_r1a', 'humility_r1b', 'humility_r1c'],
        },
        { n: 5, text: 'Identify the one or two constraints that most limit the total lead time.' },
        { n: 6, text: 'Agree immediate containment actions for the critical prototype or customer commitment.' },
        {
          n: 7,
          text: 'Agree a short PDCA experiment to improve the process: for example, early cross-functional design review, fixed specification-freeze criteria, visual project board, standard prototype-release checklist or weekly escalation of blocked decisions.',
        },
        {
          n: 8,
          text: 'Confirm owners, dates, evidence of completion and the date of the next review.',
          commitmentRefs: ['respect_c1'],
        },
        {
          n: 9,
          text: 'End with a two-minute leadership check: What did we do today that built trust? What did we do that could damage trust if repeated?',
          commitmentRefs: ['integrity_c1', 'integrity_c2', 'integrity_c3'],
        },
      ],
    },

    // ── Stage: personal PDCA plan ─────────────────────────────────────────
    // prefillFrom: if the field is empty when the page opens, it is seeded
    // with these earlier answers (joined by blank lines). Still editable,
    // still required.
    pdcaPlan: {
      title: 'Your personal PDCA action plan',
      groups: [
        {
          quadrantId: 'hansei',
          label: 'PLAN — HANSEI',
          fields: [
            {
              id: 'plan_1',
              label: 'What have I learned about my current leadership state?',
              prefillFrom: ['hansei_r2'],
            },
            {
              id: 'plan_2',
              label: 'What facts will I obtain before the next meeting?',
              prefillFrom: ['hansei_c1'],
            },
          ],
        },
        {
          quadrantId: 'humility',
          label: 'DO — HUMILITY',
          fields: [
            {
              id: 'plan_3',
              label: 'How will I act in service of the whole value stream rather than only my function?',
              prefillFrom: ['humility_c1'],
            },
          ],
        },
        {
          quadrantId: 'integrity',
          label: 'CHECK — INTEGRITY',
          fields: [
            {
              id: 'plan_4',
              label: 'How will I assess whether my actions matched my values and commitments?',
              prefillFrom: ['integrity_c1', 'integrity_c2', 'integrity_c3'],
            },
          ],
        },
        {
          quadrantId: 'respect',
          label: 'ACT — RESPECT',
          fields: [
            {
              id: 'plan_5',
              label: 'What will I change, standardise or repair to strengthen trust and make improvement sustainable?',
              prefillFrom: ['respect_c1'],
            },
          ],
        },
      ],
    },

    // ── Stage: key learning points ────────────────────────────────────────
    keyLearningPoints: {
      title: 'Final reflection: four key learning points',
      intro:
        'Write at least four Key Learning Points from this case study. Make them specific to your own leadership practice—not general statements about what other people should do.',
      fields: [
        { id: 'klp_1', label: 'Key Learning Point 1' },
        { id: 'klp_2', label: 'Key Learning Point 2' },
        { id: 'klp_3', label: 'Key Learning Point 3' },
        { id: 'klp_4', label: 'Key Learning Point 4' },
        { id: 'klp_5', label: 'Optional additional learning point', optional: true },
      ],
    },

    // ── Stage: done ───────────────────────────────────────────────────────
    closing: {
      paragraphs: [
        'The NPI lead-time problem will not be solved by one meeting, one department or one tool. It is a cross-functional value-stream problem. But every improvement begins with the quality of leadership brought to the work.',
        'Hansei helps you see your contribution to the current state. Humility directs you to serve the team and the value stream rather than defend your position. Integrity asks whether your words, commitments and behaviour match. Respect creates the trust through which corrective action becomes sustainable improvement.',
        'Run this loop again after the next difficult conversation:',
      ],
      loop: ['Hansei', 'Humility', 'Integrity', 'Respect', 'Hansei'],
      final:
        'This is not a one-time exercise. It is your Genba Ikigai PDCA reflective inner voice in practice.',
      thanks: 'Thank you for participating in this case study for middle and senior management.',
    },
  },

  // ── Biotech Manufacturing series — Case Study 1 ────────────────────────────
  // Source: "Genba Ikigai – Biotech Case Study 1: Leading Self" (Mark Forkun).
  // Global Biotech Manufacturing Series. The same stakeholders move on to
  // Leading the Tribe in the next case in this series.
  'biotech-leading-self': {
    id: 'biotech-leading-self',
    seriesId: 'biotech',
    moduleId: 'leading-self',
    title: 'Me, My Genba Ikigai PDCA, and My Reflective Inner Voice',
    subtitle: 'NVX-214 launch — global technology transfer · Leading Self: Hansei, Humility, Integrity and Respect',
    sectionLabel: 'Optional Case Study',
    audienceLabel: 'For Middle & Senior Management',
    author: 'Mark Forkun',
    authoredDate: 'September 2026',
    estimatedMinutes: '75–105',
    minAnswerLength: 15,
    audienceNote:
      'Written for senior roles in a global manufacturing network. You may take the role closest to your current work, or the role you find most difficult to understand — both choices are valuable.',
    basedOn:
      'Based on Genba Ikigai – Leading to Serve and the Kaizen Academy 16 Habits learning programme',
    participants: 'You, the user, and your inner reflective voice.',

    // ── Stage: intro ──────────────────────────────────────────────────────
    intro: [
      {
        heading: 'The problem-challenge',
        lead: 'A new biologic medicine is due to launch in four months. Patients with a rare disease are waiting for it.',
        paragraphs: [
          'Regulators have been informed of the supply plan. Country teams have prepared their launches. The commercial franchise has made commitments to the business.',
          'To supply the launch, the manufacturing process is being transferred from an experienced drug-substance site to a newly expanded site in the company\'s global biotech network. On paper, the transfer is on track. In reality, two of the first three process performance qualification (PPQ) batches at the receiving site have had significant deviations. The launch date is now at risk, and the people who must solve the problem are no longer talking to each other constructively.',
        ],
      },
      {
        heading: 'The situation is not simple.',
        paragraphs: [
          'It involves several sites, a global function, Quality, the commercial franchise and the people on the shop floor who run the process every day. It involves regulatory obligations, patient safety, significant investment, reputations and careers. There is no single person who can solve it alone, and there is no single department that is entirely right.',
        ],
      },
      {
        heading: 'The focus is on you.',
        paragraphs: [
          'The focus is not on the technical solution to the batch deviations. Technical experts will investigate those. The focus is on you: how you think, how you behave, and how your leadership makes the right technical solution more or less likely.',
          'You have just completed Section One of the Genba Ikigai – Leading to Serve 16 Habits programme: Leading Self. This case study invites you to use four habits—Hansei, Humility, Integrity and Respect—as a personal PDCA cycle for examining how you lead when the pressure is high, the facts are incomplete and every stakeholder is telling a partial story.',
        ],
      },
    ],

    // ── Stage: role ───────────────────────────────────────────────────────
    rolePrompt:
      'This case study has been written for several senior roles in a global manufacturing network. Choose the role closest to your current work, or the role you find most difficult to understand — both choices are valuable.',
    roles: [
      { id: 'head', label: 'Head of Global Biotech Manufacturing', short: 'Global Head' },
      { id: 'alpha', label: 'Site Director, Site Alpha (sending site)', short: 'Site Alpha' },
      { id: 'beta', label: 'Site Director, Site Beta (receiving site)', short: 'Site Beta' },
      { id: 'franchise', label: 'Franchise Operations Director', short: 'Franchise' },
      { id: 'quality', label: 'Site Quality Director, Site Beta', short: 'Quality' },
    ],

    // ── Stage: situation (business context + current state) ───────────────
    situation: [
      {
        heading: 'The business',
        paragraphs: [
          'The company is a global healthcare business with a network of biotech manufacturing sites in Europe, North America and Asia. Its Global Healthcare Operations organisation manufactures biologic medicines for fertility, oncology, neurology and rare diseases. Some established products face biosimilar competition and price pressure; the pipeline includes several new biologics that must be launched quickly and reliably.',
          'To support future growth, the company invested heavily in expanding Site Beta — new single-use bioreactor capacity, a new purification suite and additional fill-finish capability. The investment case promised lower cost of goods, more flexible capacity and less dependence on Site Alpha, which is close to full capacity.',
          'The new medicine — call it NVX-214 — is a monoclonal antibody for a rare disease. It was developed and first manufactured at Site Alpha, where a small, highly experienced team has run the process for clinical supply for several years. Much of what that team knows is written in batch records and procedures. Some of it is not — it lives in the experience of a few senior operators, process scientists and shift leaders.',
          'The launch plan requires commercial supply from Site Beta. Site Alpha can only provide limited launch stock before its capacity is needed for other products.',
        ],
      },
      {
        heading: 'The transfer so far',
        paragraphs: [
          'The technology transfer has followed the global standard. Transfer documents were issued, training was completed, engineering runs were carried out and three PPQ batches were scheduled. The global project dashboard shows most milestones as green, because most planned activities have been completed on time.',
        ],
      },
      {
        heading: 'The current state',
        bullets: [
          'PPQ batch 1 met specifications, but with a lower-than-expected titre.',
          'PPQ batch 2 had a bioburden excursion during a hold step and is under investigation.',
          'PPQ batch 3 showed an out-of-trend result for aggregate levels after purification.',
          'Two single-use bioreactor bags have leaked in the last six weeks. The supplier has been contacted, but the root cause is not yet known.',
          'Site Beta has been running extended shifts to keep to the schedule. Absenteeism has increased and two experienced operators have resigned.',
          'Several procedures were translated into the local language late. Operators have been working from a mixture of translated documents and English-language notes.',
          'The deviation and CAPA backlog at Site Beta has doubled in three months.',
        ],
        outro:
          'If the investigations cannot be closed and the process shown to be consistent, the regulatory submission for the new site may be delayed. The launch in several countries would then depend on limited stock from Site Alpha.',
      },
    ],

    // ── Stage: stakeholders (each carries real pressure; each a partial story) ──
    stakeholders: [
      {
        roleId: 'head',
        measuredOn: 'Network output, launch readiness, cost of goods, compliance, return on the Site Beta investment.',
        story: 'I need the sites to work as one network. I have reported to the Operations leadership team that the transfer is on track.',
        blindSpot: 'The dashboard measures activity, not capability. People may be telling them what they want to hear.',
      },
      {
        roleId: 'alpha',
        measuredOn: 'Supply of current products, protecting capacity, quality record.',
        story: 'We transferred a robust process. Site Beta does not yet have the capability to run it.',
        blindSpot: 'Much of the process knowledge was never written down. The transfer package may be complete on paper but not in practice.',
      },
      {
        roleId: 'beta',
        measuredOn: 'Site start-up, delivery of the investment case, PPQ on time, cost.',
        story: 'We received an incomplete transfer, late support and an impossible schedule. My people are exhausted.',
        blindSpot: 'Their site may have accepted the schedule without escalating the risks early enough.',
      },
      {
        roleId: 'franchise',
        measuredOn: 'Launch dates, supply to markets, forecast accuracy, patient access.',
        story: 'Patients are waiting. Country teams have committed launch dates. Manufacturing keeps moving the goalposts.',
        blindSpot: 'Pressure on the date may be encouraging people to hide problems. A delayed but reliable supply may be better than an early but fragile one.',
      },
      {
        roleId: 'quality',
        measuredOn: 'GMP compliance, deviation and CAPA closure, inspection readiness, patient safety.',
        story: 'We cannot release a process we do not understand. If we rush, we risk patient safety and the licence of the site.',
        blindSpot: 'Quality is being seen as the obstacle rather than a partner. Their way of communicating may be increasing defensiveness.',
      },
    ],

    // ── Stage: meeting (the Launch Readiness Review) ──────────────────────
    meetingScenes: [
      { type: 'act', label: 'The Launch Readiness Review' },
      {
        type: 'narrator',
        text: 'The weekly Global Launch Readiness Review is held by video call. Around twenty people are connected, including the two Site Directors, the Franchise Operations Director, the Site Quality Director, global Quality, supply planning, regulatory affairs and the technology transfer project manager.',
      },
      {
        type: 'narrator',
        text: 'The project manager presents the dashboard. Most lines are green. The PPQ line is amber.',
      },
      {
        type: 'speaker',
        speaker: 'franchise',
        label: 'Franchise Operations Director',
        text: 'Can someone tell me, clearly, whether we will have commercial supply from Site Beta for the launch? I have country teams preparing for a date that I am no longer confident about.',
      },
      {
        type: 'speaker',
        speaker: 'beta',
        label: 'Site Director, Site Beta',
        text: 'We are working around the clock. But we are still discovering things about this process that were not in the transfer package. Every time we ask Site Alpha a question, we wait days for an answer.',
      },
      {
        type: 'speaker',
        speaker: 'alpha',
        label: 'Site Director, Site Alpha',
        text: 'The process runs well at our site. We have answered every question that was formally raised. With respect, some of these deviations look like execution problems, not process problems.',
      },
      {
        type: 'speaker',
        speaker: 'quality',
        label: 'Site Quality Director, Site Beta',
        text: 'Two of three PPQ batches have open investigations. Until we understand the root causes, I cannot support a statement that the process is under control. I raised this risk a month ago.',
      },
      {
        type: 'speaker',
        speaker: 'head',
        label: 'Head of Global Biotech Manufacturing',
        text: 'I need solutions, not positions. Let\'s take this offline. I want a recovery plan by Friday that protects the launch date.',
      },
      {
        type: 'narrator',
        text: 'The meeting ends. Actions are recorded, but the recovery plan has no clear owner, no agreed facts and no shared definition of what "protecting the launch date" means if the process is not yet consistent.',
      },
      { type: 'narrator', text: 'The same tensions were visible last month.' },
    ],

    // ── Stage: genba bridge (read-only, after the meeting) ────────────────
    genbaBridge: {
      title: 'What the Genba knows',
      paragraphs: [
        'Later that evening, a night-shift team leader at Site Beta sends a message to the site\'s production manager. It is not shared with the review meeting.',
      ],
      message: {
        from: 'Night-shift team leader, Site Beta',
        text: 'We keep being told the project is on track. Nobody from the transfer team has been on the night shift. The bag leaks happen when we connect the new transfer lines—we have seen it three times, but only two were recorded as deviations because we fixed the third before QA arrived. The hold step in batch 2 was longer because we were waiting for the purification suite, which was still being cleaned by a team that was two people short. People are tired. Some of the procedures still say one thing in English and another in our language. We want this product to succeed. We just need someone to listen.',
      },
      outro:
        'This message contains more useful information about the current state than the dashboard. None of the senior leaders in the review has seen it.',
    },

    // ── Stage: first take ─────────────────────────────────────────────────
    firstTake: {
      intro:
        'You are one of the stakeholders in this situation. Before continuing, pause and write a short description of what you believe happened.',
      questions: [
        { id: 'take_1', question: 'What did you see as the main problem in the Launch Readiness Review?' },
        { id: 'take_2', question: 'What did you believe the other stakeholders were failing to understand?' },
        { id: 'take_3', question: 'What were you most concerned about protecting—for example, your site, your function, your reputation, the launch date, compliance or patient safety?' },
      ],
      outro: 'Now meet your Genba Sensei: your reflective inner voice.',
    },

    // ── Stage: meet the Sensei ─────────────────────────────────────────────
    sensei: {
      name: 'Genba Sensei',
      paragraphs: [
        'The Genba Sensei is not another manager on the call. It is your disciplined reflective voice—the part of you that is willing to pause, go to the facts, challenge your assumptions and ask difficult questions.',
        'The Genba Sensei has the Lean and Toyota Production System principles, practical PDCA thinking and the 16 Habits close at hand. It does not excuse poor leadership. It does not accept blame without evidence. It does not allow you to confuse your intention with your impact. It is equally demanding of a global head, a site director, a franchise director and a quality director, because seniority does not exempt anyone from reflection.',
        'It asks questions so that you can lead better.',
      ],
    },

    // ── Stage: PDCA quadrants ─────────────────────────────────────────────
    quadrants: [
      {
        id: 'hansei',
        habit: 'Hansei',
        pdca: 'Plan',
        tagline: 'See the current state honestly.',
        unlock: 'start',
        intro: [
          'Hansei is honest self-reflection. It is not self-criticism for its own sake. It is the discipline of seeing current reality clearly before deciding what to do next.',
          'In PDCA, Hansei belongs to Plan. Before you can contribute to a credible recovery plan, you need to understand what is really happening—not what the dashboard says, not what you hoped, and not what your part of the organisation believes.',
        ],
        dialogue: [
          { kind: 'narrator', text: 'You close the video call and sit quietly for a few minutes. Your Genba Sensei speaks.' },
          {
            kind: 'scripted',
            speaker: 'sensei',
            text: 'Before we discuss what the other sites and functions did wrong, tell me: what was your own contribution to the outcome of that meeting?',
          },
          {
            kind: 'scripted',
            speaker: 'you',
            text: 'I was trying to explain the pressure we are under. I wanted people to understand that this is not simply our fault.',
          },
          {
            kind: 'prompt',
            id: 'hansei_d1',
            sensei: 'That may be true. But what did your behaviour make possible? What did it make more difficult?',
          },
          {
            kind: 'prompt',
            id: 'hansei_d2',
            sensei:
              'The dashboard is mostly green. Two of three PPQ batches have open investigations. A night-shift team leader has information that nobody on the call has heard. What does this tell you about how you see the current state?',
          },
          {
            kind: 'prompt',
            id: 'hansei_d3',
            sensei:
              'When did you last see this process with your own eyes—not on a screen, not in a report, but at the Genba where the work is done?',
          },
          {
            kind: 'prompt',
            id: 'hansei_d4',
            roles: ['head'],
            sensei:
              'You said, "I need solutions, not positions." What did your people hear? Did they hear an invitation to tell you the truth, or an instruction to bring you good news by Friday?',
          },
          {
            kind: 'prompt',
            id: 'hansei_d5',
            roles: ['head'],
            sensei:
              'You have told the Operations leadership team that the transfer is on track. How much of what you reported was verified fact, and how much was the absence of bad news?',
          },
          {
            kind: 'prompt',
            id: 'hansei_d6',
            roles: ['alpha'],
            sensei:
              'You said the deviations "look like execution problems". What evidence do you have? What would you find if you asked your own senior operators what they know about this process that is not written down?',
          },
          {
            kind: 'prompt',
            id: 'hansei_d7',
            roles: ['alpha'],
            sensei:
              'When Site Beta says it waits days for answers, is that true? What does your site\'s response time look like from their side?',
          },
          {
            kind: 'prompt',
            id: 'hansei_d8',
            roles: ['beta'],
            sensei:
              'You accepted the schedule. When did you first know it was at risk, and when did you make that risk visible to others?',
          },
          {
            kind: 'prompt',
            id: 'hansei_d9',
            roles: ['beta'],
            sensei:
              'Your team leader\'s message never reached the review. What in your site\'s culture—or your own leadership—makes it difficult for that information to travel upwards?',
          },
          {
            kind: 'prompt',
            id: 'hansei_d10',
            roles: ['franchise'],
            sensei:
              'You asked for a clear answer. Was the question really about the facts, or about protecting the commitments you have already made to country teams?',
          },
          {
            kind: 'prompt',
            id: 'hansei_d11',
            roles: ['franchise'],
            sensei:
              'How has the pressure from your franchise on the launch date shaped what manufacturing tells you? Have you made it safe for people to tell you the date is wrong?',
          },
          {
            kind: 'prompt',
            id: 'hansei_d12',
            roles: ['quality'],
            sensei:
              'You said, "I raised this risk a month ago." How was that risk raised, to whom, and with what evidence? Did it help the group to act, or did it mainly protect your position?',
          },
          {
            kind: 'prompt',
            id: 'hansei_d13',
            roles: ['quality'],
            sensei:
              'How do the other stakeholders experience Quality in these meetings? As a partner in solving the problem, or as the function that says no?',
          },
        ],
        reflect: [
          {
            id: 'hansei_r1',
            question: 'What facts about the transfer and the PPQ batches do I actually know, and what am I assuming?',
            subText: 'List the evidence I have about process performance, deviations, capability, training, capacity, staffing and timing.',
          },
          {
            id: 'hansei_r2',
            question: 'What pattern in my leadership appeared during the meeting?',
            subText:
              'For example: defending my site or function, explaining too quickly, taking the conversation "offline", avoiding ownership, dominating, withdrawing, or treating opinions as facts.',
          },
          {
            id: 'hansei_r3',
            question: 'What did I contribute to the breakdown in trust, even if others also contributed?',
          },
          {
            id: 'hansei_r4',
            question:
              'What important truth about my site, my function, my process or my own leadership have I been reluctant to acknowledge?',
          },
          {
            id: 'hansei_r5',
            question:
              'If I went to the Genba—on the night shift at Site Beta, or with the senior operators at Site Alpha—what would I expect to see, and what might surprise me?',
          },
        ],
        commitment: {
          title: 'Hansei commitment for the next review',
          fields: [
            { id: 'hansei_c1', label: 'Before the next Launch Readiness Review, I will gather the following facts:' },
            { id: 'hansei_c2', label: 'Before the next review, I will go to the Genba in this way (where, when, with whom):' },
            { id: 'hansei_c3', label: 'I will reflect on this leadership pattern before joining the call:' },
          ],
        },
      },

      {
        id: 'humility',
        habit: 'Humility',
        pdca: 'Do',
        tagline: 'Act in service of the patient, the value stream and the people doing the work.',
        unlock: 'afterHansei',
        intro: [
          'Humility is not making yourself small. It is directing your energy outward. It means serving the patient, the value stream and the people who must perform the work.',
          'In PDCA, Humility belongs to Do. Once Hansei has revealed the real current state, Humility determines how you act. You do not use the next review to win the argument, defend your site or protect your image. You use it to help the group see the work, remove obstacles and build the capability to solve problems together.',
        ],
        dialogue: [
          { kind: 'narrator', text: 'The Genba Sensei continues.' },
          {
            kind: 'scripted',
            speaker: 'sensei',
            text: 'Everyone in the meeting says they care about patients. What would it look like if the next review was organised around the patient rather than around each site\'s position?',
          },
          {
            kind: 'scripted',
            speaker: 'you',
            text: 'We would start with what the patient needs—a safe, reliable supply—and then ask what each of us must do to make that possible.',
          },
          {
            kind: 'prompt',
            id: 'humility_d1',
            sensei:
              'Good. Now ask yourself: are you seeking help for the value stream, or proof that your part of the organisation is right?',
          },
          {
            kind: 'prompt',
            id: 'humility_d2',
            sensei:
              'The people with the most detailed knowledge of this process are not on the call. Some are senior operators at Site Alpha. Some are night-shift team leaders at Site Beta. What does humility require of you?',
          },
          {
            kind: 'prompt',
            id: 'humility_d3',
            roles: ['head'],
            sensei:
              'You are the most senior person in the meeting. When you speak first, others adjust what they say. How could you use your position to ask, listen and remove obstacles rather than to direct?',
          },
          {
            kind: 'prompt',
            id: 'humility_d4',
            roles: ['alpha'],
            sensei:
              'Your site is experienced and respected. What would it mean to see the success of Site Beta as part of your own success? What could you offer that is not in the transfer package—people, time, tacit knowledge?',
          },
          {
            kind: 'prompt',
            id: 'humility_d5',
            roles: ['beta'],
            sensei:
              'Your site is new and under pressure. Humility may mean asking for help openly, even if it feels like admitting weakness. What help do you need, and from whom?',
          },
          {
            kind: 'prompt',
            id: 'humility_d6',
            roles: ['franchise'],
            sensei:
              'You represent the markets and the patients. Humility may mean accepting that you do not fully understand what it takes to make this medicine. What questions could you ask manufacturing and Quality before asking for a date?',
          },
          {
            kind: 'prompt',
            id: 'humility_d7',
            roles: ['quality'],
            sensei:
              'Your role is to protect the patient and the licence. Humility may mean helping others understand the risk in terms they can act on, and offering a path forward, not only a stop. What would that look like?',
          },
        ],
        reflect: [
          {
            id: 'humility_r1',
            question:
              'In the next review, what questions can I ask before offering my own view or solution?',
            subText: 'Write at least three questions that would help the group understand the whole value stream from Site Alpha to the patient.',
            fields: [
              { id: 'humility_r1a', label: 'Question 1' },
              { id: 'humility_r1b', label: 'Question 2' },
              { id: 'humility_r1c', label: 'Question 3' },
            ],
          },
          {
            id: 'humility_r2',
            question: 'Whose knowledge has been underused in this transfer, and how will I make room for that knowledge?',
            subText: 'For example: senior operators, shift leaders, process scientists, QC analysts, engineers, supply planners or the single-use equipment supplier.',
          },
          {
            id: 'humility_r3',
            question: 'What obstacle can I remove for another site or function without taking over its responsibility?',
          },
          {
            id: 'humility_r4',
            question: 'Where am I over-centralising decisions, information or authority? What can I release so that problems are solved closer to the work?',
          },
          {
            id: 'humility_r5',
            question: 'What would success look like if I measured it by the effectiveness of the whole network, rather than by whether my own site, function or franchise looks successful?',
          },
        ],
        commitment: {
          title: 'Humility commitment for the next review',
          fields: [
            { id: 'humility_c1', label: 'At the start of the next review, I will say or do the following to create a service-oriented discussion:' },
          ],
        },
      },

      {
        id: 'integrity',
        habit: 'Integrity',
        pdca: 'Check',
        tagline: 'Compare what you say you value with what you actually do.',
        unlock: 'afterHansei',
        intro: [
          'Integrity is the willingness to compare what you say you value with how you actually behave. It is the Check stage of personal PDCA.',
          'In a regulated industry, everyone says "quality first", "patient safety first" and "we are one network". Integrity asks whether your behaviour in the last meeting made those things more likely or less likely. It also asks whether you hold yourself to the same standard you expect from others.',
        ],
        dialogue: [
          { kind: 'narrator', text: 'The Genba Sensei asks you to look carefully at the gap between your values and your actions.' },
          {
            kind: 'prompt',
            id: 'integrity_d1',
            sensei:
              'You say quality comes first. In the last meeting, what did you actually prioritise—quality, the date, your reputation or your site?',
          },
          {
            kind: 'prompt',
            id: 'integrity_d2',
            sensei:
              'You say you want facts. Did you bring facts? Did you ask for them? Did you test the claims made on the call, or did you support the claims that suited your position?',
          },
          {
            kind: 'prompt',
            id: 'integrity_d3',
            sensei:
              'You say you want open communication. When someone challenged your site or function, did you listen to understand, or only long enough to reply?',
          },
          {
            kind: 'prompt',
            id: 'integrity_d4',
            roles: ['head'],
            sensei:
              'In two days you will update the Operations leadership team. Will you report what you know, what you do not yet know and what you need—or will you report a recovery plan that has not yet been built on facts?',
          },
          {
            kind: 'prompt',
            id: 'integrity_d5',
            roles: ['alpha'],
            sensei:
              'You expect Site Beta to follow the documented process exactly. Is your own site\'s process fully documented? Would it pass the test you are applying to Site Beta?',
          },
          {
            kind: 'prompt',
            id: 'integrity_d6',
            roles: ['beta'],
            sensei:
              'Only two of three bag leaks were recorded as deviations. What does that tell you about the gap between your site\'s stated values and its daily practice? How will you address it without punishing the people who told the truth?',
          },
          {
            kind: 'prompt',
            id: 'integrity_d7',
            roles: ['franchise'],
            sensei:
              'You ask manufacturing for reliable commitments. Are the commitments you have made to country teams and senior management based on verified facts, or on hope?',
          },
          {
            kind: 'prompt',
            id: 'integrity_d8',
            roles: ['quality'],
            sensei:
              'You say Quality is a partner. Do your words, tone and timing in meetings match that statement? Where have you been right on the facts but ineffective in helping others act on them?',
          },
        ],
        reflect: [
          {
            id: 'integrity_r1',
            question: 'What did I say I wanted from the meeting, and what did my actual behaviour communicate to others?',
          },
          {
            id: 'integrity_r2',
            question: 'Did I make commitments in previous reviews that I did not complete? If so, what stopped me, and did I make the difficulty visible early enough?',
          },
          {
            id: 'integrity_r3',
            question: 'Where did I present an opinion, assumption or site narrative as if it were a verified fact?',
          },
          {
            id: 'integrity_r4',
            question: 'Where have I been tempted to report good news upwards before it was true? What was the pressure, and how will I respond differently?',
          },
          {
            id: 'integrity_r5',
            question: 'What will I check after the next review to know whether I truly changed my leadership behaviour rather than merely intending to change it?',
          },
        ],
        commitment: {
          title: 'Integrity commitment for the next review',
          fields: [
            { id: 'integrity_c1', label: 'I will measure my own behaviour in the next review using this observable check:' },
            { id: 'integrity_c2', label: 'Second check:' },
            { id: 'integrity_c3', label: 'Third check:' },
          ],
        },
      },

      {
        id: 'respect',
        habit: 'Respect',
        pdca: 'Act',
        tagline: 'Build trust, dignity and capability so that improvement lasts.',
        unlock: 'afterHansei',
        intro: [
          'Respect is more than politeness. It is a practical commitment to mutual trust, dignity, capability and meaningful participation. It means recognising that the people closest to the work hold knowledge that leaders need, and that people at every level deserve to be heard.',
          'In PDCA, Respect belongs to Act. Once you have reflected, acted and checked, you must decide what to adjust and how to embed the learning. In a global network, sustainable improvement happens only when people trust the purpose, fairness and consistency of the change. Without trust, people comply when senior leaders are watching and the real problems return to the night shift.',
        ],
        dialogue: [
          { kind: 'narrator', text: 'The Genba Sensei asks the final difficult questions.' },
          {
            kind: 'prompt',
            id: 'respect_d1',
            sensei:
              'The other stakeholders may not trust you, your site or your function. What have they experienced that makes that understandable?',
          },
          {
            kind: 'prompt',
            id: 'respect_d2',
            sensei:
              'What would it take for the night-shift team leader at Site Beta to believe that telling the truth is valued, not punished?',
          },
          {
            kind: 'prompt',
            id: 'respect_d3',
            sensei:
              'What will you do differently after the next review so that people see a change in your actions, not just a better statement of intent?',
          },
          {
            kind: 'prompt',
            id: 'respect_d4',
            roles: ['head'],
            sensei:
              'How could you show the whole network—sites, franchise and Quality—that you value the truth more than the green dashboard? What one visible action would demonstrate it?',
          },
          {
            kind: 'prompt',
            id: 'respect_d5',
            roles: ['alpha'],
            sensei:
              'How could you show respect to Site Beta\'s operators and leaders in a way they would recognise—for example, by sending experienced people to work alongside them rather than to inspect them?',
          },
          {
            kind: 'prompt',
            id: 'respect_d6',
            roles: ['beta'],
            sensei:
              'Your people are tired and some are leaving. What does respect for them require now—in workload, shift patterns, recognition and involvement in solving the problems?',
          },
          {
            kind: 'prompt',
            id: 'respect_d7',
            roles: ['franchise'],
            sensei:
              'How could you build trust with manufacturing and Quality, so that they bring you problems early rather than late? What would you need to change in how you react to bad news?',
          },
          {
            kind: 'prompt',
            id: 'respect_d8',
            roles: ['quality'],
            sensei:
              'How could you build trust with the operators and the site leadership so that deviations are seen as learning opportunities rather than failures to be hidden?',
          },
        ],
        reflect: [
          {
            id: 'respect_r1',
            question: 'What concerns, knowledge or needs of the other stakeholders have I not properly recognised? How will I show that I have heard and understood them?',
          },
          {
            id: 'respect_r2',
            question: 'What meeting conditions would allow people to challenge each other openly without accusation, humiliation or defensive behaviour—especially in a large video call?',
          },
          {
            id: 'respect_r3',
            question: 'What practical agreement could build trust between the sites, the franchise and Quality?',
            subText: 'Examples: joint Genba walks, a shared "facts first" dashboard, a single cross-site problem-solving team, clear escalation rules, or experienced operators from Site Alpha working shifts at Site Beta.',
          },
          {
            id: 'respect_r4',
            question: 'If I make a mistake or miss a commitment, how will I acknowledge it in a way that strengthens rather than weakens trust?',
          },
          {
            id: 'respect_r5',
            question: 'How will I ensure that operators, team leaders and technical experts have a meaningful voice before decisions about the process and the launch are finalised?',
          },
        ],
        commitment: {
          title: 'Respect commitment',
          fields: [
            { id: 'respect_c1', label: 'One action I will take to build mutual trust is:' },
          ],
        },
      },
    ],

    // ── Stage: redesign the next review ────────────────────────────────────
    redesign: {
      title: 'Re-designing the next Launch Readiness Review',
      intro: [
        'The purpose of the next review is not to repeat the argument more politely. It is to establish a different way of seeing and managing the work across the network.',
        'Use the four habits to prepare a more effective meeting.',
      ],
      steps: [
        {
          quadrantId: 'hansei',
          title: 'Plan with Hansei',
          text: 'Begin with a shared, fact-based view of the current state. Replace "green because the activity was completed" with "green because the capability has been proven". The group should be able to see:',
          bullets: [
            'The status of each PPQ batch and each open investigation, with the facts known and not yet known.',
            'The top process risks and what evidence exists for each one.',
            'Observations from the Genba at both sites, including the night shift.',
            'Staffing, training, shift patterns and fatigue at Site Beta.',
            'Open questions between Site Beta and Site Alpha, with the date raised and the date answered.',
            'Available launch stock from Site Alpha and the realistic supply scenarios.',
            'The decisions required, the decision owner and the deadline.',
          ],
        },
        {
          quadrantId: 'humility',
          title: 'Do with Humility',
          text: 'Agree at the start that each person is there to serve the patient and the network, not to defend a site or function. Ask questions before proposing answers. Invite the people with first-hand knowledge—operators, shift leaders, process scientists—to speak directly.',
        },
        {
          quadrantId: 'integrity',
          title: 'Check with Integrity',
          text: 'At the end of the meeting, test whether the discussion was based on facts, whether all relevant voices were heard, whether commitments are specific, and whether the group addressed the system rather than assigning blame. Agree what will be reported upwards, and make sure it is true.',
        },
        {
          quadrantId: 'respect',
          title: 'Act with Respect',
          text: 'Agree a small number of actions, named owners, due dates and a follow-up rhythm. Make the actions visible to both sites. Report progress honestly. Acknowledge missed commitments early and treat them as learning rather than ammunition.',
        },
      ],
      agendaTitle: 'Practical next-meeting agenda',
      agendaIntro: 'Use or adapt the following 90-minute agenda.',
      agenda: [
        { n: 1, text: 'Reconfirm the shared purpose: a safe, compliant and reliable supply of NVX-214 for patients, from a process that the network understands and can run consistently.', commitmentRefs: ['humility_c1'] },
        { n: 2, text: 'Review the current-state facts: PPQ status, investigations, risks, staffing and supply scenarios.', commitmentRefs: ['hansei_c1', 'hansei_c2'] },
        { n: 3, text: 'Hear directly from the Genba: a ten-minute contribution from a Site Beta shift leader and a Site Alpha senior operator on what they see.', commitmentRefs: [] },
        { n: 4, text: 'Listen to each stakeholder in turn. Each answers two questions: "What do I need from the others?" and "What can I do to help the others?"', commitmentRefs: ['humility_r1a', 'humility_r1b', 'humility_r1c'] },
        { n: 5, text: 'Identify the one or two constraints that most limit a reliable launch.', commitmentRefs: [] },
        { n: 6, text: 'Agree immediate containment actions—for example, protecting launch stock from Site Alpha, adjusting shift patterns at Site Beta, or placing experienced Site Alpha staff at Site Beta.', commitmentRefs: [] },
        { n: 7, text: 'Agree a short PDCA experiment on the most important problem—for example, a joint cross-site team on the single-use transfer line connection, with daily stand-ups at the Genba for two weeks.', commitmentRefs: [] },
        { n: 8, text: 'Agree what will be reported to senior leadership: what is known, what is not yet known, the options and the decision needed.', commitmentRefs: [] },
        { n: 9, text: 'Confirm owners, dates, evidence of completion and the date of the next review.', commitmentRefs: ['respect_c1'] },
        { n: 10, text: 'End with a two-minute leadership check: What did we do today that built trust? What did we do that could damage trust if repeated?', commitmentRefs: ['integrity_c1', 'integrity_c2', 'integrity_c3'] },
      ],
    },

    // ── Stage: role-to-role agreements ─────────────────────────────────────
    // Your own seat is excluded — these rows are your counterparts.
    agreementsTitle: 'Role-to-role agreements',
    agreementsIntro:
      'For each stakeholder below, write what you need from them and what you will offer them. If you were working through this case in a group, you would share these with the people who took the other roles and agree one commitment with each.',
    agreements: [
      { roleId: 'head', label: 'Head of Global Biotech Manufacturing', fields: [
        { id: 'agr_head_need', label: 'What I need from them' },
        { id: 'agr_head_offer', label: 'What I will offer them' },
      ]},
      { roleId: 'alpha', label: 'Site Director, Site Alpha', fields: [
        { id: 'agr_alpha_need', label: 'What I need from them' },
        { id: 'agr_alpha_offer', label: 'What I will offer them' },
      ]},
      { roleId: 'beta', label: 'Site Director, Site Beta', fields: [
        { id: 'agr_beta_need', label: 'What I need from them' },
        { id: 'agr_beta_offer', label: 'What I will offer them' },
      ]},
      { roleId: 'franchise', label: 'Franchise Operations Director', fields: [
        { id: 'agr_franchise_need', label: 'What I need from them' },
        { id: 'agr_franchise_offer', label: 'What I will offer them' },
      ]},
      { roleId: 'quality', label: 'Site Quality Director, Site Beta', fields: [
        { id: 'agr_quality_need', label: 'What I need from them' },
        { id: 'agr_quality_offer', label: 'What I will offer them' },
      ]},
      { roleId: 'operators', label: 'Operators and team leaders at both sites', fields: [
        { id: 'agr_ops_need', label: 'What I need from them' },
        { id: 'agr_ops_offer', label: 'What I will offer them' },
      ]},
    ],

    // ── Stage: personal PDCA plan ─────────────────────────────────────────
    pdcaPlan: {
      title: 'Your personal PDCA action plan',
      groups: [
        {
          quadrantId: 'hansei',
          label: 'PLAN — HANSEI',
          fields: [
            { id: 'pdca_p1', label: 'What have I learned about my current leadership state?', prefillFrom: ['hansei_r2', 'hansei_r4'] },
            { id: 'pdca_p2', label: 'What facts will I obtain, and where will I go to see the work, before the next review?', prefillFrom: ['hansei_c1', 'hansei_c2'] },
          ],
        },
        {
          quadrantId: 'humility',
          label: 'DO — HUMILITY',
          fields: [
            { id: 'pdca_d1', label: 'How will I act in service of the patient and the whole network rather than only my site, function or franchise?', prefillFrom: ['humility_c1'] },
          ],
        },
        {
          quadrantId: 'integrity',
          label: 'CHECK — INTEGRITY',
          fields: [
            { id: 'pdca_c1', label: 'How will I assess whether my actions matched my values and commitments—including what I report upwards?', prefillFrom: ['integrity_c1', 'integrity_c2', 'integrity_c3'] },
          ],
        },
        {
          quadrantId: 'respect',
          label: 'ACT — RESPECT',
          fields: [
            { id: 'pdca_a1', label: 'What will I change, standardise or repair to strengthen trust and make improvement sustainable across sites?', prefillFrom: ['respect_c1'] },
          ],
        },
      ],
    },

    // ── Stage: key learning points ────────────────────────────────────────
    keyLearningPoints: {
      title: 'Final reflection: key learning points',
      intro:
        'Write at least four Key Learning Points from this case study. Make them specific to your own leadership practice and your chosen role—not general statements about what other people should do.',
      fields: [
        { id: 'klp_1', label: 'Key Learning Point 1' },
        { id: 'klp_2', label: 'Key Learning Point 2' },
        { id: 'klp_3', label: 'Key Learning Point 3' },
        { id: 'klp_4', label: 'Key Learning Point 4' },
        { id: 'klp_5', label: 'Optional additional learning point', optional: true },
      ],
    },

    // ── Stage: done ────────────────────────────────────────────────────────
    closing: {
      title: 'Closing thought',
      paragraphs: [
        'The NVX-214 launch will not be secured by one meeting, one site or one function. It is a network value-stream problem that crosses sites, functions, cultures and levels of the organisation. But every improvement begins with the quality of leadership each person brings to the work.',
        'Hansei helps you see the real current state and your own contribution to it. Humility directs you to serve the patient, the network and the people doing the work, rather than defend your position. Integrity asks whether your words, commitments and reports match what is really true. Respect creates the trust through which corrective action becomes sustainable improvement—on the day shift and the night shift, at the sending site and the receiving site.',
      ],
      loop: ['Hansei', 'Humility', 'Integrity', 'Respect', 'Hansei'],
      final:
        'This is not a one-time exercise. It is your Genba Ikigai PDCA reflective inner voice in practice.',
      nextInSeries: 'In the next case study in this series, the same stakeholders move from leading self to leading the tribe.',
      thanks: 'Thank you for participating in this case study for middle and senior management.',
    },
  },

  // ───────────────────────────────────────────────────────────────────────────
  // BIOTECH — Case Study 2: Leading the Tribe
  // Six weeks on: the Launch Recovery Team exists but is not yet a tribe.
  // Habits 5–8 as the PDCA loop: Visualisation, Tribe, Mendoumi, Celebrating.
  // ───────────────────────────────────────────────────────────────────────────
  'biotech-leading-tribe': {
    id: 'biotech-leading-tribe',
    seriesId: 'biotech',
    moduleId: 'leading-tribe',
    title: 'NVX-214: Building the Launch Recovery Tribe',
    subtitle:
      'The launch recovery team exists — but is it a tribe? Full Obeya walls nobody reads, seconded experts who feel like inspectors, and a thank-you message that names only managers.',
    estimatedMinutes: '75–105',
    minAnswerLength: 15,
    sectionLabel: 'Optional Case Study',
    audienceLabel: 'For Middle & Senior Management',
    author: 'Mark Forkun',
    authoredDate: 'September 2026',
    audienceNote:
      'Written for senior roles in a global manufacturing network. You may take the role closest to your current work, or the role you find most difficult to understand — both choices are valuable.',
    basedOn:
      'Based on Genba Ikigai – Leading to Serve and the Kaizen Academy 16 Habits learning programme',
    participants: 'You, the user, and your inner reflective voice.',

    intro: [
      {
        heading: 'Six weeks later',
        paragraphs: [
          'Six weeks have passed since the difficult Launch Readiness Review. The stakeholders have stopped arguing about whose fault the PPQ deviations were. They have agreed that NVX-214 is a network problem, not a site problem. A joint Launch Recovery Team has been formed, with members from Site Alpha, Site Beta, Quality, engineering and the franchise supply team. An Obeya room has been set up at Site Beta. Three experienced operators and a process scientist from Site Alpha have been seconded to Site Beta for eight weeks.',
          'This is real progress. But forming a team is not the same as building a tribe.',
        ],
      },
      {
        heading: 'Working hard, not yet as one',
        paragraphs: [
          'The Launch Recovery Team is now working hard, but not yet working as one. The visual boards in the Obeya are full of information that few people read. The members from the two sites are polite to each other in meetings and critical of each other in the canteen. Competency records say people are trained, while the Genba shows that only a few can perform the most critical steps consistently. People are tired. And the first real success — a repeat PPQ batch that met every specification — is about to be celebrated in a way that could damage trust rather than build it.',
        ],
      },
      {
        heading: 'From leading yourself to leading others',
        paragraphs: [
          'In Case Study 1, you used Hansei, Humility, Integrity and Respect to examine your own leadership. In this case study, you move from leading yourself to leading others. You will use four habits as a PDCA cycle for leading the tribe: Managing through Visualisation, Building and Leading the Tribe, Caring for Others (Mendoumi) and Celebrating.',
          'Remember what the tribe is: a group of people connected to one another, connected to a leader and connected to an idea. In this case, the idea is simple and powerful — a safe, reliable medicine for patients with a rare disease who are waiting for it.',
        ],
      },
    ],

    rolePrompt:
      'You may keep the same role you used in Case Study 1, to follow your own development through the series — or choose a different role, to see the tribe from another seat. Before you begin, look back at your Personal PDCA Action Plan from Case Study 1: which commitments did you keep, and which did you not? The Genba Sensei will ask.',
    roles: [
      { id: 'head', label: 'Head of Global Biotech Manufacturing', short: 'Global Head' },
      { id: 'alpha', label: 'Site Director, Site Alpha (sending site)', short: 'Site Alpha' },
      { id: 'beta', label: 'Site Director, Site Beta (receiving site)', short: 'Site Beta' },
      { id: 'franchise', label: 'Franchise Operations Director', short: 'Franchise' },
      { id: 'quality', label: 'Site Quality Director, Site Beta', short: 'Quality' },
    ],

    // ── Stage: situation — six weeks later ──────────────────────────────────
    situation: [
      {
        heading: 'Six weeks later',
        paragraphs: [
          'The Launch Recovery Team has made important progress. The regulatory submission timeline has been reset; launch in the first wave of countries is now expected six weeks later than originally planned, using a combination of Site Alpha launch stock and Site Beta supply.',
        ],
      },
      {
        heading: 'The recovery so far',
        bullets: [
          'The root cause of the single-use bag leaks has been confirmed — linked to the way the new transfer lines were connected, the step the night-shift team leader described in Case Study 1. A revised connection method and a one-point lesson have been introduced.',
          'The bioburden excursion in PPQ batch 2 was traced to extended hold times caused by delays in cleaning the purification suite, where the cleaning team was two people short.',
          'A repeat PPQ batch (batch 4) has just met every specification, with titre close to the Site Alpha level.',
        ],
        outro:
          'However, the recovery is fragile. Two further PPQ batches are needed. The deviation and CAPA backlog is falling but is still high. The Operations leadership team has asked for "full confidence" before the next quarterly review.',
      },
      {
        heading: 'The Launch Recovery Team — 22 members',
        bullets: [
          '3 senior operators and 1 process scientist seconded from Site Alpha',
          '4 shift team leaders and 6 operators from Site Beta, across day and night shifts',
          '2 QA specialists and 1 QC analyst from Site Beta',
          '2 engineers (single-use systems and automation)',
          '1 supply planner from the franchise',
          '1 project manager from the global technology transfer office',
          '1 production manager from Site Beta, who leads the team day to day',
        ],
        outro:
          'The team meets every morning in the Obeya room. A weekly steering meeting is held with the five senior stakeholders.',
      },
    ],

    // ── Stage: meeting — the Genba walk, the stand-up, the celebration plan ─
    meetingScenes: [
      { type: 'act', label: 'The Genba walk' },
      {
        type: 'narrator',
        text: 'For the first time since the project began, the Head of Global Biotech Manufacturing visits Site Beta in person. The Site Beta Director, the Site Alpha Director (who has travelled for the day), the Site Quality Director and the Franchise Operations Director join the Genba walk. They begin in the Obeya room.',
      },
      {
        type: 'narrator',
        text: 'The Obeya walls are covered. There are printed Gantt charts, a risk register in small font, a deviation list exported from the quality system, a printed copy of the global project dashboard and several pages of meeting minutes. Most of it was prepared by the project manager and printed on Monday. It is now Thursday.',
      },
      {
        type: 'narrator',
        text: 'There is no simple view of Safety, People, Quality, Delivery and Cost. There is nothing on the walls that shows how the members are, how many hours they are working, or which skills the team has and lacks. There are no handwritten actions from this morning\'s meeting.',
      },
      {
        type: 'narrator',
        text: 'The Head of Global Biotech Manufacturing asks a few simple questions as the group walks from the Obeya to the bioreactor suite. The answers are honest, but revealing.',
      },
      {
        type: 'speaker', speaker: 'head', label: 'Head of Global Biotech Manufacturing',
        text: 'How many transfer-line connections have been made since the new method was introduced, and how many were right first time?',
      },
      {
        type: 'narrator',
        text: '"I believe they have all been fine. The engineers would know. I can check the system when we get back."',
      },
      {
        type: 'speaker', speaker: 'head', label: 'Head of Global Biotech Manufacturing',
        text: 'How many members on the night shift are qualified to make the connection without supervision?',
      },
      { type: 'narrator', text: '"They have all been trained. Everyone has signed the procedure."' },
      {
        type: 'speaker', speaker: 'head', label: 'Head of Global Biotech Manufacturing',
        text: 'And how many of them could teach it to someone else?',
      },
      { type: 'narrator', text: '"Honestly, I think only the colleagues from Site Alpha."' },
      {
        type: 'speaker', speaker: 'head', label: 'Head of Global Biotech Manufacturing',
        text: 'How many overtime hours has the team worked in the last four weeks?',
      },
      { type: 'narrator', text: '"Quite a lot. HR has the figures."' },
      {
        type: 'speaker', speaker: 'head', label: 'Head of Global Biotech Manufacturing',
        text: 'When was the last time someone stopped the process to ask for help?',
      },
      {
        type: 'narrator',
        text: '"Last week, I think. A new operator stopped before a connection because he was unsure. It delayed the batch by forty minutes. Some people were not happy."',
      },
      {
        type: 'speaker', speaker: 'head', label: 'Head of Global Biotech Manufacturing',
        text: 'What did we do to thank him?',
      },
      { type: 'narrator', text: '"Thank him? Nothing, I suppose."' },
      {
        type: 'speaker', speaker: 'head', label: 'Head of Global Biotech Manufacturing',
        text: 'How are the colleagues from Site Alpha finding it here?',
      },
      {
        type: 'narrator',
        text: '"They are very professional. They do not really mix with our teams outside the shift. Some of our people feel they are being watched."',
      },
      { type: 'act', label: 'The morning stand-up' },
      {
        type: 'narrator',
        text: 'The group then observes the next morning\'s Launch Recovery Team stand-up. It lasts forty minutes. The project manager reads through the printed dashboard line by line, facing the wall. The Site Alpha operators stand together on one side of the room; the Site Beta members on the other. Two people answer phone calls. The night-shift team leader, who has just finished a twelve-hour shift, is present but says nothing. No one asks her how the night went. Nobody writes anything on the board. Actions are captured in the project manager\'s laptop.',
      },
      {
        type: 'speaker', speaker: 'beta', label: 'Site Beta production manager',
        text: 'Good news, everyone — batch 4 passed. Well done.',
      },
      { type: 'narrator', text: 'The meeting moves on to the next item.' },
      { type: 'act', label: 'The celebration plan' },
      {
        type: 'narrator',
        text: 'After the walk, the Head of Global Biotech Manufacturing tells the group that a thank-you message will go out that afternoon to the whole Healthcare Operations organisation. The draft, prepared by the communications team, thanks "the leadership of Site Alpha and Site Beta and the global technology transfer office for their outstanding commitment". It names five senior managers. It does not mention the night shift, the seconded operators, Quality, the cleaning team or the new operator who stopped the process to ask for help.',
      },
      {
        type: 'speaker', speaker: 'quality', label: 'Site Quality Director, Site Beta',
        text: 'It is too early to celebrate; two batches are still needed.',
      },
      {
        type: 'speaker', speaker: 'franchise', label: 'Franchise Operations Director',
        text: 'Let us celebrate when patients have the medicine.',
      },
      {
        type: 'narrator',
        text: 'The Site Beta Director is uncomfortable but says nothing.',
      },
    ],

    // ── Stage: genba — a message from the tribe ─────────────────────────────
    genbaBridge: {
      title: 'A message from the tribe',
      paragraphs: [
        'That evening, one of the senior operators seconded from Site Alpha sends a short message to her own Site Director.',
      ],
      message: {
        from: 'A seconded Site Alpha operator',
        text: 'We are glad to help and we want this to succeed. But it is hard. We have been away from our families for five weeks. The Site Beta team are good people — they are learning fast — but they think we are here to check on them, and sometimes we make it feel that way. Nobody has really explained to them why we are here. The night shift are exhausted. One of their operators had a near miss last Tuesday with a hose under pressure; it was reported, but nobody talked to him about it afterwards. Today we heard batch 4 passed. Nobody said anything to us. We found out from the corridor.',
      },
      outro:
        'The Site Alpha Director reads the message twice. It says more about the state of the tribe than any report.',
    },

    firstTake: {
      intro:
        'Before continuing, pause and write a short description of what you saw on the Genba walk.',
      questions: [
        {
          id: 'ft_0',
          question:
            'If you completed Case Study 1: which commitment from your Personal PDCA Action Plan did you keep, and which did you not?',
        },
        {
          id: 'ft_1',
          question:
            'What did you see as the main problem in how the Launch Recovery Team is being led?',
        },
        {
          id: 'ft_2',
          question:
            'What did the Obeya room, the stand-up and the celebration plan tell you about the tribe?',
        },
        { id: 'ft_3', question: 'What is your own part in what you saw?' },
      ],
      outro: 'Now return to your Genba Sensei: your reflective inner voice.',
    },

    // ── Stage: sensei ───────────────────────────────────────────────────────
    sensei: {
      name: 'The Genba Sensei',
      paragraphs: [
        'In Case Study 1, the Genba Sensei helped you examine how you lead yourself. Now it asks a different question: how do you lead others?',
        'The Genba Sensei knows that there are no poor teams, only poor leaders. It knows that a stand-up meeting has two goals — engaging people and monitoring results — and that most leaders attend only to the second. It knows that the member experiences the organisation\'s culture not through programmes and posters, but through daily touchpoints with their leader. It will not let you delegate the building of your tribe to HR, the project office or a training course.',
        'It will guide you through a PDCA loop for leading the tribe: Visualisation (Plan) — make the real current state of the work and the people visible to everyone; Tribe (Do) — build engaged, self-reliant problem solvers connected by a shared purpose; Mendoumi (Check) — check how members are, not only how the process is; Celebrating (Act) — reinforce the new standards and behaviours through sincere gratitude.',
      ],
    },

    // ── Quadrants ───────────────────────────────────────────────────────────
    quadrants: [
      {
        id: 'visualisation',
        habit: 'Visualisation',
        pdca: 'Plan',
        tagline:
          'Delivering performance by developing others through clear, visually shared daily information.',
        intro: [
          'Visual management is not a whiteboard, a screen or a set of printed charts. It is the way a tribe sees its work, its problems and its progress together, so that it can discuss facts rather than opinions. The board is only as useful as the conversation it creates.',
          'Before the tribe can act together, it must see the same current state. Remember the 180-second principle: anyone entering the area should be able to understand, within three minutes, what is happening, what happened in recent days, where the problems are and what is being done about them. Then they should go to the Genba to see for themselves.',
          'You leave the Obeya room. Your Genba Sensei speaks.',
        ],
        dialogue: [
          {
            type: 'scripted',
            sensei: 'You stood in the Obeya for ten minutes. Could you tell, within 180 seconds, whether the team was winning or losing today?',
            answer: 'Not really. There was a lot of information, but I could not see the story.',
          },
          {
            type: 'prompt', id: 'vis_p1',
            sensei: 'Who is the board for? The members who do the work, the project office, or the senior leaders who visit?',
          },
          {
            type: 'prompt', id: 'vis_p2',
            sensei: 'The night-shift team leader discovered the root cause of the bag leaks. Where on the board can she see what happened to her observation?',
          },
          {
            type: 'prompt', id: 'vis_p3',
            sensei: 'What reports have you asked for in the last month that a good visual board would have made unnecessary?',
          },
          {
            type: 'prompt', id: 'vis_head1', roles: ['head'],
            sensei: 'The Operations leadership team wants "full confidence". Are you tempted to give them a twenty-slide report? What would it look like to show them the same simple visual board the tribe uses — and to invite them to the Genba?',
          },
          {
            type: 'prompt', id: 'vis_head2', roles: ['head'],
            sensei: 'Do you expect the same clarity of visual information in your own leadership meetings as you expect on the shop floor?',
          },
          {
            type: 'prompt', id: 'vis_alpha1', roles: ['alpha'],
            sensei: 'Your site\'s knowledge of this process is partly invisible — in people\'s heads. How could the tribe make that knowledge visible, so that it no longer depends on three seconded operators?',
          },
          {
            type: 'prompt', id: 'vis_beta1', roles: ['beta'],
            sensei: 'This is your Genba. Why does the Obeya reflect the project office\'s view rather than the view of your members? What would change if the team built the board themselves, by hand, every morning?',
          },
          {
            type: 'prompt', id: 'vis_franchise1', roles: ['franchise'],
            sensei: 'What do you need to see to trust the supply plan? Could you read it from the tribe\'s board instead of asking for a separate update? What would you need to learn to understand what you see?',
          },
          {
            type: 'prompt', id: 'vis_quality1', roles: ['quality'],
            sensei: 'The deviation list on the wall is an export from the system. Does it help the tribe see patterns, causes and progress? How could Quality make the state of quality visible in a way that engages rather than intimidates?',
          },
        ],
        reflect: [
          {
            id: 'vis_r1',
            question:
              'Apply the 180-second test to one area or meeting I am responsible for. What can a visitor understand in three minutes, and what is invisible?',
          },
          {
            id: 'vis_r2',
            question:
              'Which of the following are visible to the tribe today, and which are missing: Safety, People, Quality, Delivery, Cost, problems and countermeasures, improvement ideas, skills, and the wellbeing of members?',
          },
          {
            id: 'vis_r3',
            question:
              'What information do I currently receive through reports, emails or presentations that should instead be on a board at the Genba?',
          },
          {
            id: 'vis_r4',
            question:
              'How are actions from meetings recorded? Would everyone in the room write down the same action, owner and date?',
          },
          {
            id: 'vis_r5',
            question:
              'When I read a board, do I then go to the Genba to see, listen, understand and support — or do I stay at the board?',
          },
        ],
        commitment: {
          title: 'Visual management commitment',
          fields: [
            {
              id: 'vis_c1',
              label: 'The one change I will make to how my tribe sees its work is:',
            },
          ],
        },
        unlock: 'start',
      },

      {
        id: 'tribe',
        habit: 'Building the Tribe',
        pdca: 'Do',
        tagline: 'Increase the engagement of members by knowing and building the tribe.',
        intro: [
          'A built tribe shows three attributes: its members are engaged, finding meaning and purpose in their work; they are self-reliant, knowing where they stand on the competency matrix and what they must develop; and they are problem solvers, able to see waste and remove it. Building such a tribe draws on three Toyota ideas: Monozukuri, the craft and pride of making things well; Hitozukuri, developing people; and Kotozukuri, making things happen.',
          'Building the tribe happens through the leader\'s daily management — the standard work of the leader: going to the Genba, holding stand-up meetings, coaching, and supporting practical problem solving. It cannot be delegated to HR or to an external training course.',
          'The Genba Sensei continues.',
        ],
        dialogue: [
          {
            type: 'scripted',
            sensei: 'You have a team of 22 people. Do you have a tribe? Are they connected to one another, to a leader and to an idea?',
            answer: 'They are connected to the idea. They all want NVX-214 to succeed. But they are not yet connected to one another.',
          },
          {
            type: 'prompt', id: 'tribe_p1',
            sensei: 'Then where is the team today: Forming, Storming, Norming or Performing? And what evidence do you have?',
          },
          {
            type: 'prompt', id: 'tribe_p2',
            sensei: 'The competency records say everyone is trained. The Genba says only the Site Alpha colleagues could teach the critical connection. What is the difference between "trained" and "competent"?',
          },
          {
            type: 'prompt', id: 'tribe_p3',
            sensei: 'Twenty-two people stood in the stand-up this morning. How many were mentally present and ready to perform? What did the way the meeting was led do to their heads, hearts and hands?',
          },
          {
            type: 'prompt', id: 'tribe_head1', roles: ['head'],
            sensei: 'The tribe needs a leader who is present and connected. You visit once. How will you lead a tribe you cannot see every day — and how will you develop the leaders who can?',
          },
          {
            type: 'prompt', id: 'tribe_alpha1', roles: ['alpha'],
            sensei: 'Your seconded operators stand apart from the Site Beta members. Did anyone explain why they are there? How could you help them move from inspectors to coaches — and help the Site Beta members see them that way?',
          },
          {
            type: 'prompt', id: 'tribe_beta1', roles: ['beta'],
            sensei: 'Only a few people can teach the critical steps. What would a simple Process, Behavioural and Performance (PBP) matrix show about your members? Who will be at grade 5 on the connection step when the Site Alpha colleagues go home?',
          },
          {
            type: 'prompt', id: 'tribe_franchise1', roles: ['franchise'],
            sensei: 'Your supply planner is a member of this tribe, but spends most of the day answering country teams. Is that person helping the tribe, or reporting on it? How could your franchise become part of the tribe rather than a customer waiting outside?',
          },
          {
            type: 'prompt', id: 'tribe_quality1', roles: ['quality'],
            sensei: 'Your QA specialists and QC analyst are members of the tribe. Do they stand with the operators at the stand-up, or apart? How could Quality help to build problem-solving capability, not only check compliance?',
          },
        ],
        reflect: [
          {
            id: 'tribe_r1',
            question:
              'Where is my team on the Forming–Storming–Norming–Performing path? What would help it move forward, and what could make it slip back?',
          },
          {
            id: 'tribe_r2',
            question:
              'What does a simple competency matrix show for my team\'s most critical skills? Who can perform the task consistently, who can teach it, and who still needs direct support?',
          },
          {
            id: 'tribe_r3',
            question:
              'How will I personally support each member\'s development — not by emailing HR, but through specific activities, coaching and feedback in their Individual or Integrated Development Plan?',
          },
          {
            id: 'tribe_r4',
            question:
              'What small improvement project does each member of my team own? If some members own none, why not?',
          },
          {
            id: 'tribe_r5',
            question:
              'How will the next stand-up meeting engage people as well as review results? What will I do differently at the start of the meeting?',
          },
        ],
        commitment: {
          title: 'Building the tribe commitment',
          fields: [
            {
              id: 'tribe_c1',
              label:
                'The one thing I will do this week to connect the members of my tribe to one another is:',
            },
          ],
        },
        unlock: 'afterFirst',
      },

      {
        id: 'mendoumi',
        habit: 'Mendoumi',
        pdca: 'Check',
        tagline:
          'Increasing member self-worth by supporting them as they work and develop.',
        intro: [
          'Mendoumi means member care. It is the organisation\'s collective responsibility, but it is the direct leader who must care for their members from the moment they arrive at work until they leave. At its heart is empathy: the ability to feel another person\'s difficulty and take action to help. Under pressure, and as people rise to positions of power, empathy is often the first thing to switch off.',
          'Mendoumi asks whether you check the people as well as the process: how they are, whether they are safe, whether they are treated fairly and whether they are able to do their best work. Mendoumi is not about acting as a doctor or psychologist. It is about noticing, listening, giving time and space, and acting within your role and the organisation\'s policies.',
          'The Genba Sensei asks you to check what you have not been checking.',
        ],
        dialogue: [
          {
            type: 'prompt', id: 'men_p1',
            sensei: 'The night-shift team leader finished a twelve-hour shift and stood silently in the stand-up. Nobody asked her how the night went. Who should have asked — and what stopped them?',
          },
          {
            type: 'prompt', id: 'men_p2',
            sensei: 'An operator had a near miss with a hose under pressure. It was reported, but nobody spoke to him afterwards. What did the organisation teach him about how much he matters?',
          },
          {
            type: 'prompt', id: 'men_p3',
            sensei: 'The seconded colleagues have been away from their families for five weeks. The Site Beta members feel watched. Both groups are working long hours. Is everyone in this tribe being treated fairly?',
          },
          {
            type: 'prompt', id: 'men_head1', roles: ['head'],
            sensei: 'Under pressure from above, what happens to your empathy? When you visit the Genba, do members experience a leader who cares, or a leader who checks?',
          },
          {
            type: 'prompt', id: 'men_alpha1', roles: ['alpha'],
            sensei: 'Your operator\'s message was addressed to you. What does Mendoumi require of you now — for her, for the other seconded members and for their families?',
          },
          {
            type: 'prompt', id: 'men_beta1', roles: ['beta'],
            sensei: 'Sick leave is rising, two experienced operators have left and your team leaders are exhausted. What does your daily management show you about the wellbeing of your members? What will you check every day from now on?',
          },
          {
            type: 'prompt', id: 'men_franchise1', roles: ['franchise'],
            sensei: 'The pressure from your country teams flows down to the tribe. How could you protect the members from pressure that does not help them do better work?',
          },
          {
            type: 'prompt', id: 'men_quality1', roles: ['quality'],
            sensei: 'Your analysts are working late every day, and operators may fear Quality after a deviation. How could Quality practise Mendoumi — for its own people and for the operators it works with?',
          },
        ],
        reflect: [
          {
            id: 'men_r1',
            question:
              'How do I check, every day, how my members are — not only how the process is? What would I add to my daily management or the team board to make this visible?',
          },
          {
            id: 'men_r2',
            question:
              'Which members of my tribe are most at risk of exhaustion, isolation or unfair treatment right now? What will I do this week?',
          },
          {
            id: 'men_r3',
            question:
              'When I am under pressure, how do I behave towards the people I lead? What would they say about my empathy?',
          },
          {
            id: 'men_r4',
            question:
              'Where is the boundary of my role? When should I listen and give space, and when should I refer a member to HR, occupational health or medical support?',
          },
          {
            id: 'men_r5',
            question:
              'Are all members of my tribe treated with equal respect and fairness — whatever their site, function, contract or level?',
          },
        ],
        commitment: {
          title: 'Mendoumi commitment',
          intro: 'At every daily touchpoint with my team, I will check the following about my members:',
          fields: [
            { id: 'men_c1', label: 'I will check:' },
            { id: 'men_c2', label: 'Second check:' },
            { id: 'men_c3', label: 'Third check:' },
          ],
        },
        unlock: 'afterFirst',
      },

      {
        id: 'celebrating',
        habit: 'Celebrating',
        pdca: 'Act',
        tagline: 'Learning to demonstrate gratitude in practice.',
        intro: [
          'Celebrating is not a once-a-year event, a corporate email or a reward for results alone. It is the regular, sincere practice of gratitude: a thank-you, a handshake, a smile, a shared coffee, a moment at the board to recognise what someone did. It comes from the heart, not the wallet. It builds an emotional bank account with every member. It is unconditional; you do not expect anything in return.',
          'When the tribe solves a problem and establishes a better standard, gratitude reinforces the new standard and the behaviours that made it possible — including honesty, asking for help and pulling the Andon. What leaders recognise is what the tribe learns to repeat.',
          'The Genba Sensei asks the final difficult questions.',
        ],
        dialogue: [
          {
            type: 'prompt', id: 'cel_p1',
            sensei: 'Batch 4 passed. The seconded operators heard about it in the corridor. What did that teach them about their place in the tribe?',
          },
          {
            type: 'prompt', id: 'cel_p2',
            sensei: 'The draft thank-you message names five senior managers. Who actually made batch 4 possible? What would the night shift, the cleaning team and the new operator think when they read it?',
          },
          {
            type: 'prompt', id: 'cel_p3',
            sensei: 'A new operator stopped the process to ask for help, and some people were unhappy about the forty-minute delay. What behaviour will the tribe repeat if nobody thanks him?',
          },
          {
            type: 'prompt', id: 'cel_p4',
            sensei: 'Quality and the franchise say it is too early to celebrate. Are they right? Is there a difference between celebrating a final result and showing gratitude for the effort, learning and behaviours along the way?',
          },
          {
            type: 'prompt', id: 'cel_head1', roles: ['head'],
            sensei: 'What would it look like to rewrite the thank-you message — or to replace it with something more personal, at the Genba, with the members who did the work?',
          },
          {
            type: 'prompt', id: 'cel_alpha1', roles: ['alpha'],
            sensei: 'How could you show gratitude to your seconded members — and to their families — in a way they would genuinely feel?',
          },
          {
            type: 'prompt', id: 'cel_beta1', roles: ['beta'],
            sensei: 'Your members have learned a great deal in a short time. How could you celebrate their learning, not only the batch result, and make gratitude part of the daily stand-up?',
          },
          {
            type: 'prompt', id: 'cel_franchise1', roles: ['franchise'],
            sensei: 'The patients will not know the names of the people who made their medicine. How could the franchise connect the tribe to the patients they serve — and thank them on the patients\' behalf?',
          },
          {
            type: 'prompt', id: 'cel_quality1', roles: ['quality'],
            sensei: 'Quality is often seen as the function that finds fault. How could Quality be the first to thank someone for reporting a deviation honestly or for stopping the process to ask for help?',
          },
        ],
        reflect: [
          {
            id: 'cel_r1',
            question:
              'When did I last express gratitude to a member of my team unconditionally and sincerely? What did I say, and how did they respond?',
          },
          {
            id: 'cel_r2',
            question:
              'Which behaviours do I want my tribe to repeat — for example, honest reporting, asking for help, pulling the Andon, teaching others, cross-site cooperation? How will I recognise them when I see them?',
          },
          {
            id: 'cel_r3',
            question:
              'List at least ten non-material ways I could show gratitude to my members this month.',
          },
          {
            id: 'cel_r4',
            question:
              'Who is usually forgotten when success is recognised in my organisation? How will I make sure they are included?',
          },
          {
            id: 'cel_r5',
            question:
              'If some members respond with cynicism or complain that a pay rise would be better, how will I respond — and will I continue to celebrate anyway?',
          },
        ],
        commitment: {
          title: 'Celebrating commitment',
          fields: [
            {
              id: 'cel_c1',
              label:
                'One act of sincere gratitude I will carry out this week, and for whom, is:',
            },
          ],
        },
        unlock: 'afterFirst',
      },
    ],

    // ── Stage: redesign — the stand-up ──────────────────────────────────────
    redesign: {
      title: 'Re-designing the Launch Recovery Team stand-up',
      intro: [
        'The purpose of the morning stand-up is not to read the project dashboard aloud. It has two goals: to engage people and to monitor, verify and act on results. When heads, hearts and hands are engaged, the numbers follow.',
        'Use the four habits to redesign the stand-up.',
      ],
      steps: [
        {
          quadrantId: 'visualisation',
          title: 'Plan with Visual Management',
          text: 'The team builds and updates its own board by hand, every morning, in the Obeya and at the Genba. The board should show, at a glance:',
          bullets: [
            'Safety: incidents, near misses and open safety actions.',
            'People: attendance, overtime, who is on shift, skills available on each shift, and how members are.',
            'Quality: right-first-time connections, open deviations and their status, key batch results.',
            'Delivery: batch schedule and PPQ progress against plan.',
            'Cost: overtime hours and lost batch time.',
            'Problems and countermeasures, with owner, date and PDCA status, written by the team at the board.',
            'Improvement ideas raised by members, and their status.',
          ],
        },
        {
          quadrantId: 'tribe',
          title: 'Do with Building and Leading the Tribe',
          text: 'Limit the stand-up to fifteen minutes. Stand in a circle, mixing members from both sites. Rotate the person who leads the meeting, with the production manager present. Face the people, not the board. Use a simple competency matrix on the wall to show who can perform, and who can teach, each critical step. Pair each seconded operator with a Site Beta member who will become the next trainer.',
        },
        {
          quadrantId: 'mendoumi',
          title: 'Check with Mendoumi',
          text: 'Begin by asking the night shift how the night went. Check who is tired, who is new, who has had a difficult day, and who needs support. Follow up every near miss personally with the member involved. Leaders stay behind for two minutes after the stand-up to speak to anyone who needs it.',
        },
        {
          quadrantId: 'celebrating',
          title: 'Act with Celebrating',
          text: 'End every stand-up with one moment of gratitude: a member thanked by name for a specific action — an honest report, a question asked, a problem solved, a colleague taught. Mark milestones together at the Genba, with the whole tribe present.',
        },
      ],
    },

    // ── Stage: worksheets — the 180-second test + competency matrix ─────────
    worksheets: [
      {
        id: 'w180',
        title: 'The 180-second test for your board',
        intro:
          'Use this checklist when you visit any area or meeting that uses visual management. For each point you could not answer within 180 seconds of looking at the board, note what is missing. Optional — your notes are saved but not counted.',
        rows: [
          { label: 'Can I see whether the team is winning or losing today?', field: { id: 'w180_1', optional: true } },
          { label: 'Can I see what happened over recent days (trend), not just today?', field: { id: 'w180_2', optional: true } },
          { label: 'Can I see Safety, People, Quality, Delivery and Cost?', field: { id: 'w180_3', optional: true } },
          { label: 'Can I see the main problems, their owners and countermeasures?', field: { id: 'w180_4', optional: true } },
          { label: "Were the board's contents written by the team, not printed by someone else?", field: { id: 'w180_5', optional: true } },
          { label: 'Can I see the skills available and who can teach them?', field: { id: 'w180_6', optional: true } },
          { label: 'Can I see anything about how the members are?', field: { id: 'w180_7', optional: true } },
          { label: 'Can I see improvement ideas and who raised them?', field: { id: 'w180_8', optional: true } },
          { label: 'Can I see recent recognition or thanks?', field: { id: 'w180_9', optional: true } },
        ],
      },
      {
        id: 'matrix',
        title: 'A simple competency matrix',
        intro:
          'Use the Process, Behavioural and Performance (PBP) grades to assess the members of your tribe on the most critical steps. Grade 5: consistent and can teach others · 4: consistent, cannot yet teach · 3: consistent but requires supervision · 2: inconsistent, needs direct supervision · 1: unaware of the gap. Agree the current and target grades with each member — do not impose them. Optional.',
        grid: {
          columns: [
            'Member',
            'Critical step or behaviour',
            'Current grade',
            'Target grade & date',
            'How I will support them',
          ],
          rowCount: 5,
        },
      },
    ],

    // ── Stage: agreements ───────────────────────────────────────────────────
    agreementsTitle: 'Role-to-role agreements',
    agreementsIntro:
      'Complete the rows for your chosen role. If you are working in a group, share your answers with the people who took the other roles and agree one commitment with each that will help build the tribe.',
    agreements: [
      { roleId: 'head', label: 'Head of Global Biotech Manufacturing', fields: [
        { id: 'agr_head_need', label: 'What the tribe needs from them' },
        { id: 'agr_head_offer', label: 'What I will offer them' },
      ]},
      { roleId: 'alpha', label: 'Site Director, Site Alpha', fields: [
        { id: 'agr_alpha_need', label: 'What the tribe needs from them' },
        { id: 'agr_alpha_offer', label: 'What I will offer them' },
      ]},
      { roleId: 'beta', label: 'Site Director, Site Beta', fields: [
        { id: 'agr_beta_need', label: 'What the tribe needs from them' },
        { id: 'agr_beta_offer', label: 'What I will offer them' },
      ]},
      { roleId: 'franchise', label: 'Franchise Operations Director', fields: [
        { id: 'agr_franchise_need', label: 'What the tribe needs from them' },
        { id: 'agr_franchise_offer', label: 'What I will offer them' },
      ]},
      { roleId: 'quality', label: 'Site Quality Director, Site Beta', fields: [
        { id: 'agr_quality_need', label: 'What the tribe needs from them' },
        { id: 'agr_quality_offer', label: 'What I will offer them' },
      ]},
      { roleId: null, label: 'Seconded members from Site Alpha', fields: [
        { id: 'agr_seconded_need', label: 'What the tribe needs from them' },
        { id: 'agr_seconded_offer', label: 'What I will offer them' },
      ]},
      { roleId: null, label: 'Night-shift team leaders and operators at Site Beta', fields: [
        { id: 'agr_night_need', label: 'What the tribe needs from them' },
        { id: 'agr_night_offer', label: 'What I will offer them' },
      ]},
    ],

    // ── Stage: plan + klp + closing ─────────────────────────────────────────
    pdcaPlan: {
      title: 'Your personal PDCA action plan',
      groups: [
        {
          quadrantId: 'visualisation',
          label: 'PLAN — MANAGING THROUGH VISUALISATION',
          fields: [
            {
              id: 'pdca_p1',
              label:
                'What will I make visible so that my tribe sees the same current state — of the work and of the people?',
              prefillFrom: ['vis_c1'],
            },
          ],
        },
        {
          quadrantId: 'tribe',
          label: 'DO — BUILDING AND LEADING THE TRIBE',
          fields: [
            {
              id: 'pdca_d1',
              label:
                'How will I build engaged, self-reliant problem solvers, and how will I personally support their development?',
              prefillFrom: ['tribe_c1'],
            },
          ],
        },
        {
          quadrantId: 'mendoumi',
          label: 'CHECK — MENDOUMI',
          fields: [
            {
              id: 'pdca_c1',
              label:
                'How will I check, every day, how my members are, and what will I do when I notice someone struggling?',
              prefillFrom: ['men_c1', 'men_c2', 'men_c3'],
            },
          ],
        },
        {
          quadrantId: 'celebrating',
          label: 'ACT — CELEBRATING',
          fields: [
            {
              id: 'pdca_a1',
              label:
                'How will I show sincere gratitude to reinforce the new standards and behaviours, and who will I make sure is not forgotten?',
              prefillFrom: ['cel_c1'],
            },
          ],
        },
      ],
    },

    keyLearningPoints: {
      title: 'Final reflection: Key Learning Points',
      intro:
        'Write at least four Key Learning Points from this case study. Make them specific to your own leadership of your team or tribe — not general statements about what other people should do.',
      fields: [
        { id: 'klp_1', label: 'Key Learning Point 1' },
        { id: 'klp_2', label: 'Key Learning Point 2' },
        { id: 'klp_3', label: 'Key Learning Point 3' },
        { id: 'klp_4', label: 'Key Learning Point 4' },
        { id: 'klp_5', label: 'Optional additional learning point', optional: true },
      ],
    },

    closing: {
      title: 'Closing thought',
      paragraphs: [
        'The Launch Recovery Team will not become a tribe because it has been given a name, a room and a set of boards. It becomes a tribe through the daily behaviour of its leaders: what they make visible, how they build and develop people, how much they care and how sincerely they say thank you.',
        'Visual management helps the tribe see its work, its problems and its people together. Building and leading the tribe turns a group of individuals from different sites into engaged, self-reliant problem solvers. Mendoumi checks that every member is safe, respected and able to do their best work. Celebrating reinforces the standards and behaviours that made success possible — including honesty and asking for help.',
        'Know your tribe and look after them, for they will also look after you.',
      ],
      loop: ['Visualise', 'Build the Tribe', 'Mendoumi', 'Celebrate', 'Visualise'],
      final:
        'This is not a one-time exercise. It is your Genba Ikigai PDCA reflective inner voice in practice — now serving not only yourself, but the tribe you lead.',
      nextInSeries:
        'In the next case study in this series, the same stakeholders move from leading the tribe to leading through problem-solving.',
    },
  },

  // ───────────────────────────────────────────────────────────────────────────
  // BIOTECH — Case Study 3: Leading through Problem-Solving
  // Ten weeks on: the tribe is forming, but leaders are solving problems
  // themselves — quickly, energetically, and often on the basis of opinion.
  // Habits 9–12: Improving Flow, Problem-Solving Coach, Knowing the Numbers,
  // Facts and Foxes.
  // ───────────────────────────────────────────────────────────────────────────
  'biotech-problem-solving': {
    id: 'biotech-problem-solving',
    seriesId: 'biotech',
    moduleId: 'problem-solving',
    title: 'NVX-214: The Yield Problem and the Hidden Fox',
    subtitle:
      'A launch that is nearly there — a yield gap, a two-month release time, three competing expert opinions, and a handwritten A3 note that nobody read for nine days.',
    estimatedMinutes: '75–105',
    minAnswerLength: 15,
    sectionLabel: 'Optional Case Study',
    audienceLabel: 'For Middle & Senior Management',
    author: 'Mark Forkun',
    authoredDate: 'September 2026',
    audienceNote:
      'Written for senior roles in a global manufacturing network. You may take the role closest to your current work, or the role you find most difficult to understand — both choices are valuable.',
    basedOn:
      'Based on Genba Ikigai – Leading to Serve and the Kaizen Academy 16 Habits learning programme',
    participants: 'You, the user, and your inner reflective voice.',

    intro: [
      {
        heading: 'Ten weeks later',
        paragraphs: [
          'Ten weeks have passed since the Genba walk at Site Beta. The Launch Recovery Team is becoming a tribe. The morning stand-up is shorter and livelier. Members from both sites stand together. The team writes its own board by hand. Two Site Beta team leaders have reached grade 5 on the critical transfer-line connection and are now teaching others. People are thanked by name. The near miss on the night shift led to a new hose-handling standard written by the operators themselves.',
        ],
      },
      {
        heading: 'A different kind of problem',
        paragraphs: [
          'But the NVX-214 launch is not yet secure. Two more PPQ batches are needed, and the next phase of the recovery has exposed a different kind of problem. PPQ batch 5 has a lower than expected purification yield. The time from the end of manufacture to batch release is far longer than planned. The deviation backlog has stopped falling. The recovery plan has grown to 27 actions. Everyone is busy, and the leaders have started to solve problems themselves — quickly, energetically and, often, on the basis of opinion.',
        ],
      },
      {
        heading: 'The focus is on you',
        paragraphs: [
          'In Case Study 1 you examined how you lead yourself. In Case Study 2 you examined how you lead your tribe. In this case study, you examine how you lead through problem-solving. You will use four habits as a PDCA cycle: Improving Flow, Being a Problem-Solving Coach, Knowing the Numbers and Focusing on Facts and Foxes.',
          'The technical details of chromatography, testing and batch release are not the focus. Technical experts will solve those problems — if leaders create the conditions for them to do so. The focus is on you: how your behaviour creates or removes waste, whether you coach or fix, whether you know the numbers, and whether you decide on facts or on opinions.',
        ],
      },
    ],

    rolePrompt:
      'You may keep the same role you used in the earlier case studies, to follow your own development, or choose a different role to see problem-solving from another seat. Before you begin, look back at your Personal PDCA Action Plans from Case Studies 1 and 2: which commitments have become habits, and which have faded? The Genba Sensei will ask.',
    roles: [
      { id: 'head', label: 'Head of Global Biotech Manufacturing', short: 'Global Head' },
      { id: 'alpha', label: 'Site Director, Site Alpha (sending site)', short: 'Site Alpha' },
      { id: 'beta', label: 'Site Director, Site Beta (receiving site)', short: 'Site Beta' },
      { id: 'franchise', label: 'Franchise Operations Director', short: 'Franchise' },
      { id: 'quality', label: 'Site Quality Director, Site Beta', short: 'Quality' },
    ],

    // ── Stage: situation — ten weeks later ──────────────────────────────────
    situation: [
      {
        heading: 'What has improved',
        bullets: [
          'No single-use bag leaks have occurred for nine weeks since the new connection method was introduced.',
          'Two Site Beta team leaders are now grade 5 on the connection step and teach it on every shift.',
          'Sick leave has started to fall. Overtime is down by a third.',
          'The stand-up now takes fifteen minutes and begins with safety and people.',
        ],
      },
      {
        heading: 'What is not working',
        bullets: [
          'PPQ batch 5 met specifications, but the purification yield was 18% below the Site Alpha average. If this continues, Site Beta cannot supply the planned launch volumes.',
          'The planned time from end of manufacture to batch release is 30 days. The actual time for the last three batches was 52, 58 and 61 days.',
          'The deviation backlog, which had been falling, has stopped falling. New deviations are being opened almost as fast as old ones are closed.',
          'QA batch record reviewers are working evenings and weekends. Two QC analysts are on sick leave.',
          'The recovery plan has grown from 9 to 27 actions. Eleven are overdue.',
        ],
      },
      {
        heading: 'What leaders are doing',
        paragraphs: [
          'Under pressure to recover, each senior stakeholder has started to act.',
        ],
        bullets: [
          'The Head of Global Biotech Manufacturing has formed a global "tiger team" of four purification experts from other sites to "fix the yield problem in two weeks". The tiger team reports directly to the Head of Global. The Launch Recovery Team was informed by email.',
          'The Site Alpha Director has sent her most experienced purification scientist to Site Beta. He has rerun the chromatography step himself, adjusted several parameters and told the Site Beta team: "Leave it with me."',
          'The Site Beta Director is personally chasing overdue actions every evening by phone and email.',
          'The Franchise Operations Director has changed the demand forecast three times in six weeks, following requests from country teams, and has asked whether batch 5 could be "accelerated through release".',
          'The Site Quality Director has asked for a weekly report on every open deviation, which takes one QA specialist a full day to prepare.',
        ],
        outro:
          'Everyone is working hard. Nobody is working on the same problem.',
      },
    ],

    // ── Stage: meeting — the problem-solving review ─────────────────────────
    meetingScenes: [
      { type: 'act', label: 'The problem-solving review' },
      {
        type: 'narrator',
        text: 'A special problem-solving review is held in the Obeya room at Site Beta, with some participants joining by video. All five senior stakeholders attend, along with the Launch Recovery Team leaders and the tiger team. The review opens with the yield problem. Three explanations are offered.',
      },
      {
        type: 'speaker', speaker: 'tiger', label: 'Tiger team lead',
        text: 'In our experience, this is a resin issue. The new chromatography resin lot is behaving differently. We have seen this at other sites.',
      },
      {
        type: 'speaker', speaker: 'scientist', label: 'Site Alpha purification scientist',
        text: 'It is the operating parameters. I have adjusted the flow rate and the load. The next run will be better. Trust me — I have run this step for six years.',
      },
      {
        type: 'speaker', speaker: 'teamleader', label: 'Site Beta shift team leader',
        text: 'We think it may be the buffer preparation. On two batches, the buffer was prepared early and held overnight because the preparation room was booked. We wrote it on the A3 on the board, but nobody came to look.',
      },
      {
        type: 'narrator',
        text: 'The Head of Global Biotech Manufacturing asks: "Which one is it?" Nobody can answer with data. The discussion becomes an argument between experienced people. The shift team leader stops speaking.',
      },
      {
        type: 'narrator',
        text: 'The review then turns to batch release.',
      },
      {
        type: 'speaker', speaker: 'franchise', label: 'Franchise Operations Director',
        text: 'Why does batch release take almost two months?',
      },
      {
        type: 'speaker', speaker: 'quality', label: 'Site Quality Director, Site Beta',
        text: 'My reviewers are overwhelmed.',
      },
      {
        type: 'speaker', speaker: 'beta', label: 'Site Director, Site Beta',
        text: 'Production sends the records on time.',
      },
      {
        type: 'narrator',
        text: 'The QA reviewers say, privately, that batch records arrive incomplete, with an average of more than 40 corrections needed per record. Nobody in the room knows the actual number, or how long each record waits before review begins.',
      },
      {
        type: 'speaker', speaker: 'franchise', label: 'Franchise Operations Director',
        text: 'Could batch 5 be released to the first-wave markets while one investigation remains open — based on the experience of the team that the product is fine?',
      },
      {
        type: 'narrator',
        text: 'Several people nod. The Site Quality Director is silent for a long moment.',
      },
      {
        type: 'narrator',
        text: 'At the end of the review, four new actions are added to the recovery plan. It now has 31 actions.',
      },
    ],

    // ── Stage: genba — what the numbers say ─────────────────────────────────
    genbaBridge: {
      title: 'What the numbers say',
      paragraphs: [
        'After the review, the production manager at Site Beta and a QA specialist spend two hours at the board with a marker pen, collecting what they can find about the last three batches. They put the data together by hand.',
      ],
      tables: [
        {
          title: 'End of manufacture to release — last three batches',
          columns: ['Measure', 'Batch 3', 'Batch 4', 'Batch 5'],
          rows: [
            ['Days from end of manufacture to batch record submitted to QA', '6', '9', '8'],
            ['Days batch record waited before QA review started', '14', '19', '22'],
            ['Corrections needed per batch record', '38', '44', '47'],
            ['Days in QA review and correction loops', '21', '20', '22'],
            ['Days waiting for QC test results', '11', '10', '9'],
            ['Total days, end of manufacture to release', '52', '58', '61'],
          ],
        },
        {
          title: 'The 64 deviations of the last ten weeks, by cause',
          columns: ['Deviation category', 'Number', 'Share of total'],
          rows: [
            ['Documentation errors in buffer preparation records', '22', '34%'],
            ['Documentation errors in chromatography records', '15', '23%'],
            ['Hold time exceeded', '9', '14%'],
            ['Equipment and utilities', '8', '13%'],
            ['Environmental monitoring', '6', '9%'],
            ['Other', '4', '6%'],
          ],
        },
      ],
      message: {
        from: 'A handwritten note on the A3 board — night-shift operator, nine days earlier',
        text: 'Buffer prep record has 14 pages and three places where we write the same weight. The template was copied from Site Alpha but our balances print differently. We make mistakes when we copy the numbers across. We also prepare buffers early when the room is booked for the next day and then they wait. Maybe this is why QA sends so many records back? Happy to show anyone.',
      },
      outro:
        'Nearly six out of ten deviations are documentation errors in two process steps — the same steps the shift team leader raised. The batch record corrections create most of the waiting time before release. The numbers point to one fox. Nobody had seen it, because nobody had the numbers in one place. Nobody from the tiger team, the Site Alpha scientist or the senior stakeholders had read the A3 board.',
    },

    firstTake: {
      intro:
        'Before continuing, pause and write a short description of what you believe happened.',
      questions: [
        {
          id: 'ft_0',
          question:
            'Which commitments from Case Studies 1 and 2 have become habits for you, and which have faded?',
        },
        {
          id: 'ft_1',
          question:
            'What did you see as the main problem in how the problems were being solved?',
        },
        {
          id: 'ft_2',
          question:
            'What did the numbers and the note on the A3 tell you that the review did not?',
        },
        {
          id: 'ft_3',
          question:
            'What did you do, or ask for, that may have added to the waste?',
        },
      ],
      outro: 'Now return to your Genba Sensei: your reflective inner voice.',
    },

    // ── Stage: sensei ───────────────────────────────────────────────────────
    sensei: {
      name: 'The Genba Sensei',
      paragraphs: [
        'In Case Study 1 the Genba Sensei asked how you lead yourself. In Case Study 2 it asked how you lead your tribe. Now it asks how you lead through problem-solving.',
        'The Genba Sensei knows that the first cause to investigate when something goes wrong is not what others did, but what you did, said or failed to do. It knows that most problems should be solved by the people closest to the work, and that a leader who solves every problem becomes the weak link in the chain. It knows that the two wheels — business progress and people progress — are fixed together by one axle, and that leaders are responsible for keeping both turning. It does not accept opinions where facts are available.',
        'It will guide you through a PDCA loop for leading through problem-solving: Improving Flow (Plan) — see the Mura, Muri and Muda in the value stream and in your own behaviour; Problem-Solving Coach (Do) — develop others into independent problem solvers; Knowing the Numbers (Check) — know what really happened, in human time, at the Genba; Facts and Foxes (Act) — decide on facts and policy, and chase one fox at a time.',
      ],
    },

    // ── Quadrants ───────────────────────────────────────────────────────────
    quadrants: [
      {
        id: 'flow',
        habit: 'Improving Flow',
        pdca: 'Plan',
        tagline: 'From process order to delivery, from employee onboarding to outplacement.',
        intro: [
          'Improving flow means a continuous drive to eliminate the ineffective use of all resources and behaviours. Most leaders know the seven wastes of the process — Muda. Fewer recognise that much process waste can be traced back to behaviour, and that two other forms of waste are largely created by management: Mura, unevenness, and Muri, overburden. The waste of people\'s underused skills and ideas is also a leadership responsibility.',
          'Before deciding what to fix, you must see where the flow is broken — at the scene of the crime — and what part your own behaviour plays in breaking it.',
          'You leave the Obeya room. Your Genba Sensei speaks.',
        ],
        dialogue: [
          {
            type: 'scripted',
            sensei: 'Batches take almost two months from the end of manufacture to release. Where does the batch spend most of that time: being worked on, or waiting?',
            answer: 'Mostly waiting. Waiting to be reviewed, waiting for corrections, waiting for results.',
          },
          {
            type: 'prompt', id: 'flow_p1',
            sensei: 'Now look at the leaders. The forecast has changed three times. A weekly deviation report takes a full day. A tiger team has been added. Actions are chased every evening. Which of these creates Mura — unevenness — for the people doing the work?',
          },
          {
            type: 'prompt', id: 'flow_p2',
            sensei: 'The QA reviewers work evenings and weekends. Two QC analysts are on sick leave. Is this Muri? Who created it?',
          },
          {
            type: 'prompt', id: 'flow_p3',
            sensei: 'A night-shift operator saw the problem nine days ago and wrote it on the A3. What kind of waste is it when a member\'s idea waits nine days for a leader to read it?',
          },
          {
            type: 'prompt', id: 'flow_head1', roles: ['head'],
            sensei: 'Your tiger team, your reports to the leadership team and your requests for updates — how much unevenness do they create for the tribe? Are you irregular and erratic in your requests? What could you level?',
          },
          {
            type: 'prompt', id: 'flow_alpha1', roles: ['alpha'],
            sensei: 'The batch record template was copied from your site without adapting it to Site Beta\'s equipment. What waste did the transfer package create that your site never saw?',
          },
          {
            type: 'prompt', id: 'flow_beta1', roles: ['beta'],
            sensei: 'You chase overdue actions every evening. Does that improve flow, or add another interruption to people who are already overburdened? What would you see if you walked the batch record from the production floor to release?',
          },
          {
            type: 'prompt', id: 'flow_franchise1', roles: ['franchise'],
            sensei: 'Three forecast changes in six weeks. What does each change do to planning, preparation, the buffer room booking and the people on the shift? What Mura does the franchise create, and what could it smooth?',
          },
          {
            type: 'prompt', id: 'flow_quality1', roles: ['quality'],
            sensei: 'Your weekly deviation report takes a QA specialist a full day. Does it help close deviations, or take capacity away from closing them? Where in the review process does work wait?',
          },
        ],
        reflect: [
          {
            id: 'flow_r1',
            question:
              'If I followed one batch, one order or one piece of work in my area from start to finish, where would it wait, and for how long?',
          },
          {
            id: 'flow_r2',
            question:
              'What Mura — unevenness — do I create through last-minute requests, changing priorities, report deadlines or my own moods and behaviour?',
          },
          {
            id: 'flow_r3',
            question:
              'Who in my team is overburdened (Muri) right now? What have I done to add to it or reduce it?',
          },
          {
            id: 'flow_r4',
            question:
              'Whose skills and ideas are going unused in my area? How long do ideas wait before a leader responds?',
          },
          {
            id: 'flow_r5',
            question:
              'Where have I seen waste in others\' work but not in my own?',
          },
        ],
        commitment: {
          title: 'Improving flow commitment',
          fields: [
            {
              id: 'flow_c1',
              label:
                'The one source of Mura or Muri I will remove from my own behaviour is:',
            },
          ],
        },
        unlock: 'start',
      },

      {
        id: 'coach',
        habit: 'Problem-Solving Coach',
        pdca: 'Do',
        tagline:
          'Treat problems as opportunities to coach and develop others into becoming independent problem solvers.',
        intro: [
          'A leader\'s role is not to solve every problem, but to create an environment in which others become more self-reliant and engaged in solving problems themselves. When a leader takes the monkey off the shoulder of the person facing the problem, the problem may be solved — but the team learns only that next time, the boss will solve it. Feed them for a day, and tomorrow they will be hungry; teach them to fish, and they will never go hungry again.',
          'Remember the Two-Wheel Concept: the business progress wheel and the people progress wheel are fixed to the same axle. Every problem solved should turn both wheels — improving results and developing people. This happens through the leader\'s Daily Management Process and the Minimum Job Role of line leaders: going to the Genba, asking questions, supporting structured problem-solving and escalating through the right levels of QRQC.',
          'The Genba Sensei continues.',
        ],
        dialogue: [
          {
            type: 'scripted',
            sensei: 'A purification expert has rerun the step himself and said, "Leave it with me." Suppose he is right and the yield improves. What will the Site Beta team have learned?',
            answer: 'That the experts from Site Alpha will solve their problems for them.',
          },
          {
            type: 'prompt', id: 'coach_p1',
            sensei: 'And when he goes home?',
          },
          {
            type: 'prompt', id: 'coach_p2',
            sensei: 'A tiger team has been formed outside the tribe. What does that tell the Launch Recovery Team about whether their leaders trust them to solve problems?',
          },
          {
            type: 'prompt', id: 'coach_p3',
            sensei: 'The shift team leader offered a hypothesis about buffer preparation and then stopped speaking. What did the review teach her about raising problems in front of senior people?',
          },
          {
            type: 'prompt', id: 'coach_head1', roles: ['head'],
            sensei: 'You formed the tiger team to show the leadership team you were taking action. Was it for the problem, or for your credibility? How could the experts coach the tribe instead of replacing it?',
          },
          {
            type: 'prompt', id: 'coach_alpha1', roles: ['alpha'],
            sensei: 'Your scientist is highly skilled. What would it look like for him to become a problem-solving coach — asking questions, working alongside the Site Beta team on the A3, and leaving behind people who can solve the next problem?',
          },
          {
            type: 'prompt', id: 'coach_beta1', roles: ['beta'],
            sensei: 'Chasing actions is not coaching. What questions could you ask your team leaders at the board that would help them own and solve their problems — without taking the monkey onto your own shoulder?',
          },
          {
            type: 'prompt', id: 'coach_franchise1', roles: ['franchise'],
            sensei: 'Your supply planner sees the forecast changes first. How could you coach your own team, and the country teams, to solve demand problems at the source rather than passing them to manufacturing?',
          },
          {
            type: 'prompt', id: 'coach_quality1', roles: ['quality'],
            sensei: 'Your reviewers find more than 40 corrections per batch record and send them back. Is Quality finding problems, or helping production solve them? What would it mean for Quality to coach at the source?',
          },
        ],
        reflect: [
          {
            id: 'coach_r1',
            question:
              'Think of the last problem brought to me. Did I act as a fixer or a coach? What did the person learn?',
          },
          {
            id: 'coach_r2',
            question:
              'Which problems should be solved at the first level (QRQC1), which escalated to QRQC2 or QRQC3, and which belong to senior leadership? Where are problems escalating because people have not been developed to solve them?',
          },
          {
            id: 'coach_r3',
            question:
              'Write three coaching questions I will ask the next time someone brings me a problem, instead of giving the answer.',
            fields: [
              { id: 'coach_r3a', label: 'Question 1:' },
              { id: 'coach_r3b', label: 'Question 2:' },
              { id: 'coach_r3c', label: 'Question 3:' },
            ],
          },
          {
            id: 'coach_r4',
            question:
              'How am I turning the people progress wheel alongside the business progress wheel? Where have I disengaged the clutch?',
          },
          {
            id: 'coach_r5',
            question:
              'How will I make sure members can fall "softly" when they try and make small mistakes while learning to solve problems?',
          },
        ],
        commitment: {
          title: 'Problem-solving coach commitment',
          fields: [
            {
              id: 'coach_c1',
              label:
                'The next problem I will coach rather than fix, and the person I will coach, is:',
            },
          ],
        },
        unlock: 'afterFirst',
      },

      {
        id: 'numbers',
        habit: 'Knowing the Numbers',
        pdca: 'Check',
        tagline: 'Transparency through numbers.',
        intro: [
          'Knowing the numbers means that you know, in human time, what happened in your area yesterday, last week and this month — and what should happen today. The numbers are recorded at the Genba, by the people who do the work, with a marker pen on a board. When people create their own numbers, they understand them, discuss them and act on them. When numbers live only in computer systems and reports, leaders answer questions with "I think it was about…" or "I will ask someone to print it."',
          'You cannot check whether your plan and your actions are working unless you know the numbers.',
          'The Genba Sensei asks you to check what you know.',
        ],
        dialogue: [
          {
            type: 'prompt', id: 'num_p1',
            sensei: 'Before the production manager spent two hours at the board, did anyone in the review know how long a batch record waits before QA review begins?',
          },
          {
            type: 'prompt', id: 'num_p2',
            sensei: 'The Pareto shows that nearly six out of ten deviations are documentation errors in two steps. How long has this information existed in the quality system, unseen?',
          },
          {
            type: 'prompt', id: 'num_p3',
            sensei: 'When you last asked for numbers, did you ask for a report prepared for you, or for the numbers the members use every day to manage their work?',
          },
          {
            type: 'prompt', id: 'num_head1', roles: ['head'],
            sensei: 'What numbers do you track for this launch? Do they measure activity — actions completed, meetings held — or flow: days to release, right-first-time records, yield? Could you answer the Genba questions yourself?',
          },
          {
            type: 'prompt', id: 'num_alpha1', roles: ['alpha'],
            sensei: 'What is your own site\'s batch release time and corrections per record? If you do not know, what does that say about the standard you have transferred?',
          },
          {
            type: 'prompt', id: 'num_beta1', roles: ['beta'],
            sensei: 'How could your teams record, every day at the board, the numbers that matter for flow — records submitted, corrections, waiting days, yield — so that they own them rather than report them?',
          },
          {
            type: 'prompt', id: 'num_franchise1', roles: ['franchise'],
            sensei: 'How accurate was the demand forecast over the last six weeks? Do you know the number — and what the changes cost the site?',
          },
          {
            type: 'prompt', id: 'num_quality1', roles: ['quality'],
            sensei: 'Your weekly report lists every open deviation. Does it show the Pareto, the trend and the waiting time? Could Quality\'s numbers be written on the same board as production\'s?',
          },
        ],
        reflect: [
          {
            id: 'num_r1',
            question:
              'Without looking at a computer, what were the key numbers in my area yesterday, last week and last month? Which can I answer, and which can I not?',
          },
          {
            id: 'num_r2',
            question:
              'Which numbers do I measure that describe activity, and which describe flow, quality and results?',
          },
          {
            id: 'num_r3',
            question:
              'Who creates the numbers I use — the people doing the work, or someone preparing a report for me?',
          },
          {
            id: 'num_r4',
            question:
              'What five to eight daily metrics would give me, and my team, a clear picture of flow in my area within three minutes at the board?',
          },
          {
            id: 'num_r5',
            question:
              'When I read a number I do not like, do I go to the Genba to understand it, or do I ask for another report?',
          },
        ],
        commitment: {
          title: 'Knowing the numbers commitment',
          intro:
            'The daily numbers I will ask my team to record at the board, and review with me, are:',
          fields: [
            { id: 'num_c1', label: 'I will review daily:' },
            { id: 'num_c2', label: 'Second number:' },
            { id: 'num_c3', label: 'Third number:' },
          ],
        },
        unlock: 'afterFirst',
      },

      {
        id: 'facts',
        habit: 'Facts and Foxes',
        pdca: 'Act',
        tagline: 'Leaders cannot have opinions.',
        intro: [
          'As a leader, you are not entitled to make business decisions based on opinions. Decisions should follow organisational policy first; where no policy exists, they should be based on facts. Opinions have value in understanding people and situations, but not as a basis for decisions. When opinions compete in management meetings — each director advocating for their own function — the Macbeth syndrome takes over: leaders listen to persuasive voices and are led to ruin.',
          'Focusing on the fox means using facts and Pareto to find the root cause with the greatest influence, working on it with the team until it is resolved, and only then moving to the next. There will always be rabbits. Treat too many rabbits as foxes and you will be exhausted and catch nothing.',
          'The Genba Sensei asks the final difficult questions.',
        ],
        dialogue: [
          {
            type: 'prompt', id: 'fax_p1',
            sensei: 'Three experienced people offered three explanations for the yield problem. Which of them offered facts?',
          },
          {
            type: 'prompt', id: 'fax_p2',
            sensei: 'The franchise asked whether batch 5 could be released while an investigation is open, based on "the experience of the team". What does your organisation\'s policy say? What would it teach everyone if policy were set aside because experienced people felt confident?',
          },
          {
            type: 'prompt', id: 'fax_p3',
            sensei: 'The recovery plan now has 31 actions. The Pareto points to one fox. What will you do with the other 30 rabbits?',
          },
          {
            type: 'prompt', id: 'fax_p4',
            sensei: 'What did it cost the tribe that the facts took ten weeks and a marker pen to appear, while the opinions arrived in minutes?',
          },
          {
            type: 'prompt', id: 'fax_head1', roles: ['head'],
            sensei: 'You asked, "Which one is it?" and nobody could answer with data. Next time, what will you ask for before the discussion begins? How will you decide what the tribe stops doing, so that it can focus on the fox?',
          },
          {
            type: 'prompt', id: 'fax_alpha1', roles: ['alpha'],
            sensei: 'Your scientist said, "Trust me." What would it take for your site to bring data rather than experience to the problem — and to welcome the possibility that Site Beta\'s operators are right?',
          },
          {
            type: 'prompt', id: 'fax_beta1', roles: ['beta'],
            sensei: 'The fox is in your buffer preparation and chromatography records. How will you and your team work on it together, with facts, until it is solved — and resist the rabbits?',
          },
          {
            type: 'prompt', id: 'fax_franchise1', roles: ['franchise'],
            sensei: 'Your market allocation decisions depend on supply. Are they based on facts about release times and yield, or on hope? What would a fact-based conversation with country teams look like?',
          },
          {
            type: 'prompt', id: 'fax_quality1', roles: ['quality'],
            sensei: 'You were silent when the room nodded. Policy and patient safety are your responsibility. How will you speak with facts and respect, so that the right decision is made and trust is kept?',
          },
        ],
        reflect: [
          {
            id: 'fax_r1',
            question:
              'Where have I recently made, or supported, a decision based on opinion or experience when facts or policy were available?',
          },
          {
            id: 'fax_r2',
            question:
              'What is the fox in my area right now? What does the Pareto show?',
          },
          {
            id: 'fax_r3',
            question:
              'Which rabbits am I chasing that should wait? Which actions will I pause or stop, so that my team can focus?',
          },
          {
            id: 'fax_r4',
            question:
              'How do I behave when a meeting becomes a contest of opinions between senior people? What will I do differently to bring the discussion back to facts?',
          },
          {
            id: 'fax_r5',
            question:
              'Once the fox is caught, how will we standardise the solution so that the problem does not return?',
          },
        ],
        commitment: {
          title: 'Facts and foxes commitment',
          fields: [
            {
              id: 'fax_c1',
              label: 'The fox my team and I will chase until it is solved is:',
            },
            {
              id: 'fax_c2',
              label: 'The rabbits I will consciously leave for later are:',
            },
          ],
        },
        unlock: 'afterFirst',
      },
    ],

    // ── Stage: redesign — the problem-solving review ────────────────────────
    redesign: {
      title: 'Re-designing the problem-solving review',
      intro: [
        'The purpose of the next review is not to hear more opinions from more experienced people. It is to see the flow, bring the facts, coach the people who will solve the problem and focus on one fox.',
        'Use the four habits to redesign the review.',
      ],
      steps: [
        {
          quadrantId: 'flow',
          title: 'Plan with Improving Flow',
          text: 'Start at the Genba. Walk one batch record from the production floor to release, with the people who handle it. Mark where it waits. List the Mura, Muri and Muda the group sees — including requests and behaviours from leaders.',
        },
        {
          quadrantId: 'coach',
          title: 'Do with Being a Problem-Solving Coach',
          text: 'Give ownership of the fox to the Launch Recovery Team, supported by one A3 kept up to date at the board. Invite the tiger team experts and the Site Alpha scientist to work within the tribe as coaches. Senior stakeholders ask questions; they do not give answers. Agree which problems are solved at QRQC1, which at QRQC2 and which at QRQC3.',
        },
        {
          quadrantId: 'numbers',
          title: 'Check with Knowing the Numbers',
          text: 'Begin every review with the numbers recorded by the team at the board: days to release, waiting days, corrections per record, deviations by category, yield. No one presents an opinion until the group has read the numbers.',
        },
        {
          quadrantId: 'facts',
          title: 'Act with Facts and Foxes',
          text: 'Agree the fox: documentation errors in buffer preparation and chromatography records, and buffer preparation timing. Agree which of the 31 actions will be paused. Follow policy on batch release without exception. Agree how the solution will be standardised across both sites once it is proven.',
        },
      ],
      agendaTitle: 'Practical next-review agenda',
      agendaIntro: 'Use or adapt the following 90-minute agenda.',
      agenda: [
        {
          n: 1,
          text: 'Reconfirm the shared purpose: reliable release of safe, compliant NVX-214 batches, in time for patients, through a process the tribe can run and improve.',
        },
        {
          n: 2,
          text: 'Genba walk (30 minutes): follow the batch record from buffer preparation to QA review, led by the operator who wrote the A3 note and a QA reviewer.',
        },
        {
          n: 3,
          text: 'Read the numbers at the board (10 minutes): release time, waiting time, corrections, deviation Pareto, yield trend.',
          commitmentRefs: ['num_c1', 'num_c2', 'num_c3'],
        },
        {
          n: 4,
          text: 'Name the fox (10 minutes): which root cause has the greatest effect? Agree it on the basis of the Pareto.',
          commitmentRefs: ['fax_c1'],
        },
        {
          n: 5,
          text: 'Coach the A3 (20 minutes): the team presents its current understanding. Leaders ask only questions. The experts contribute as coaches.',
          commitmentRefs: ['coach_c1'],
        },
        {
          n: 6,
          text: 'Clear the rabbits (10 minutes): agree which recovery actions are paused, stopped or combined.',
          commitmentRefs: ['fax_c2'],
        },
        {
          n: 7,
          text: 'Level the demand on the tribe (5 minutes): agree how reports, requests and forecast changes will be reduced and timed.',
          commitmentRefs: ['flow_c1'],
        },
        {
          n: 8,
          text: 'Confirm owners, dates, the evidence of success and the date of the next review. Record them on the board, not in a laptop.',
        },
        {
          n: 9,
          text: 'End with a two-minute leadership check: Did I coach or fix today? Did I bring facts or opinions?',
        },
      ],
    },

    // ── Stage: worksheets — waste self-check, fixer/coach, fox worksheet ─────
    worksheets: [
      {
        id: 'waste',
        title: 'Leadership waste self-check',
        intro:
          'Check the waste your own behaviour may be creating. Answer honestly — and ask one member of your team to answer it about you.',
        rows: [
          {
            label: 'Mura (unevenness)',
            hint: 'Last-minute requests; changing priorities; erratic moods; report deadlines that disrupt planned work; forecast or plan changes.',
            field: { id: 'waste_mura' },
          },
          {
            label: 'Muri (overburden)',
            hint: 'Too much work for too long; no time for development or problem-solving; ignoring signs that people are not coping.',
            field: { id: 'waste_muri' },
          },
          {
            label: 'Muda (process waste)',
            hint: 'Reports nobody reads; meetings without decisions; waiting for my approval; rework caused by unclear requests.',
            field: { id: 'waste_muda' },
          },
          {
            label: 'Underused people',
            hint: 'Ideas left unanswered; solving problems for others; experts replacing rather than coaching; not reading the A3.',
            field: { id: 'waste_people' },
          },
        ],
      },
      {
        id: 'fixer',
        title: 'Fixer or coach?',
        intro: 'A reference for the next problem that arrives.',
        columns: ['When a problem arrives, the fixer…', 'The problem-solving coach…'],
        rows: [
          { cells: ['Takes the monkey onto their own shoulder', 'Leaves the monkey with the person who owns the problem, and supports them'] },
          { cells: ['Gives the answer', 'Asks questions that help the person find the root cause'] },
          { cells: ['Goes to the meeting room', 'Goes to the Genba with the person'] },
          { cells: ['Relies on experience and opinion', 'Asks for the facts and the numbers'] },
          { cells: ['Solves the problem quickly, once', 'Develops a person who can solve the next problem'] },
          { cells: ['Turns only the business progress wheel', 'Turns both wheels: business progress and people progress'] },
          { cells: ['Becomes the weak link in the chain', 'Builds a tribe of independent problem solvers'] },
        ],
      },
      {
        id: 'fox',
        title: 'Fox and rabbits worksheet',
        intro: 'Name the fox you will chase — and the rabbits you will leave for later.',
        rows: [
          { label: 'The problem we face', field: { id: 'fox_problem' } },
          { label: 'What the Pareto shows (top causes and share)', field: { id: 'fox_pareto' } },
          { label: 'The fox (the cause with the greatest influence)', field: { id: 'fox_fox' } },
          { label: 'Who owns the fox, and who coaches them', field: { id: 'fox_owner' } },
          { label: 'The rabbits we will consciously leave for later', field: { id: 'fox_rabbits' } },
          { label: 'How we will know the fox is caught (the number that will change)', field: { id: 'fox_signal' } },
          { label: 'How we will standardise the solution', field: { id: 'fox_standard' } },
        ],
      },
    ],

    // ── Stage: agreements ───────────────────────────────────────────────────
    agreementsTitle: 'Role-to-role agreements',
    agreementsIntro:
      'Complete the rows for your chosen role. If you are working in a group, share your answers with the people who took the other roles and agree one commitment with each that will help the tribe solve problems.',
    agreements: [
      { roleId: 'head', label: 'Head of Global Biotech Manufacturing', fields: [
        { id: 'agr_head_need', label: 'What the problem-solving effort needs from them' },
        { id: 'agr_head_offer', label: 'What I will offer them' },
      ]},
      { roleId: 'alpha', label: 'Site Director, Site Alpha', fields: [
        { id: 'agr_alpha_need', label: 'What the problem-solving effort needs from them' },
        { id: 'agr_alpha_offer', label: 'What I will offer them' },
      ]},
      { roleId: 'beta', label: 'Site Director, Site Beta', fields: [
        { id: 'agr_beta_need', label: 'What the problem-solving effort needs from them' },
        { id: 'agr_beta_offer', label: 'What I will offer them' },
      ]},
      { roleId: 'franchise', label: 'Franchise Operations Director', fields: [
        { id: 'agr_franchise_need', label: 'What the problem-solving effort needs from them' },
        { id: 'agr_franchise_offer', label: 'What I will offer them' },
      ]},
      { roleId: 'quality', label: 'Site Quality Director, Site Beta', fields: [
        { id: 'agr_quality_need', label: 'What the problem-solving effort needs from them' },
        { id: 'agr_quality_offer', label: 'What I will offer them' },
      ]},
      { roleId: null, label: 'Tiger team and Site Alpha experts', fields: [
        { id: 'agr_experts_need', label: 'What the problem-solving effort needs from them' },
        { id: 'agr_experts_offer', label: 'What I will offer them' },
      ]},
      { roleId: null, label: 'Operators, team leaders and QA reviewers at Site Beta', fields: [
        { id: 'agr_genba_need', label: 'What the problem-solving effort needs from them' },
        { id: 'agr_genba_offer', label: 'What I will offer them' },
      ]},
    ],

    // ── Stage: plan + klp + closing ─────────────────────────────────────────
    pdcaPlan: {
      title: 'Your personal PDCA action plan',
      groups: [
        {
          quadrantId: 'flow',
          label: 'PLAN — IMPROVING FLOW',
          fields: [
            {
              id: 'pdca_p1',
              label:
                'Where is the flow broken in my area, and what Mura or Muri does my own behaviour create?',
              prefillFrom: ['flow_c1', 'waste_mura', 'waste_muri'],
            },
          ],
        },
        {
          quadrantId: 'coach',
          label: 'DO — BEING A PROBLEM-SOLVING COACH',
          fields: [
            {
              id: 'pdca_d1',
              label:
                'Which problems will I coach rather than fix, and whom will I develop into an independent problem solver?',
              prefillFrom: ['coach_c1'],
            },
          ],
        },
        {
          quadrantId: 'numbers',
          label: 'CHECK — KNOWING THE NUMBERS',
          fields: [
            {
              id: 'pdca_c1',
              label:
                'Which numbers will my team and I record and review daily, at the Genba, to check whether our actions are working?',
              prefillFrom: ['num_c1', 'num_c2', 'num_c3'],
            },
          ],
        },
        {
          quadrantId: 'facts',
          label: 'ACT — FOCUSING ON FACTS AND FOXES',
          fields: [
            {
              id: 'pdca_a1',
              label:
                'What is our fox, which rabbits will we leave for later, and how will I make sure decisions follow facts and policy?',
              prefillFrom: ['fax_c1', 'fax_c2'],
            },
          ],
        },
      ],
    },

    keyLearningPoints: {
      title: 'Final reflection: Key Learning Points',
      intro:
        'Write at least four Key Learning Points from this case study. Make them specific to your own practice of leading through problem-solving — not general statements about what other people should do.',
      fields: [
        { id: 'klp_1', label: 'Key Learning Point 1' },
        { id: 'klp_2', label: 'Key Learning Point 2' },
        { id: 'klp_3', label: 'Key Learning Point 3' },
        { id: 'klp_4', label: 'Key Learning Point 4' },
        { id: 'klp_5', label: 'Optional additional learning point', optional: true },
      ],
    },

    closing: {
      title: 'Closing thought',
      paragraphs: [
        'The NVX-214 recovery will not be won by the most experienced person in the room, the most senior leader or the largest action plan. It will be won by a tribe that sees the flow, knows the numbers, focuses on the fox and learns to solve its own problems — with leaders who coach rather than fix.',
        'Improving flow helps you see the waste in the value stream and in your own behaviour. Being a problem-solving coach turns both wheels — business progress and people progress — at the same time. Knowing the numbers lets you check, in human time, what is really happening. Focusing on facts and foxes protects decisions from opinion and keeps the tribe\'s energy on the problem that matters most.',
        'To solve problems in the company, we must provide our members with the tools. However, for them to use these tools effectively, we must first create an environment in which they want to use them.',
      ],
      loop: ['Improve Flow', 'Coach', 'Know the Numbers', 'Facts and Foxes', 'Improve Flow'],
      final:
        'This is not a one-time exercise. It is your Genba Ikigai PDCA reflective inner voice in practice — now serving the problem-solvers you are developing.',
      nextInSeries:
        'In the final case study in this series, the same stakeholders move from leading through problem-solving to leading culture change.',
    },
  },

  // ───────────────────────────────────────────────────────────────────────────
  // BIOTECH — Case Study 4: Leading Culture Change
  // Six months on: NVX-214 is approved and launched. The crisis is over — and
  // that is the new danger. Habits 13–16: Climbing the Mountain, Engaging
  // Others, Andon, Yokoten. Shorter case — no reflect pages, no redesign.
  // ───────────────────────────────────────────────────────────────────────────
  'biotech-culture-change': {
    id: 'biotech-culture-change',
    seriesId: 'biotech',
    moduleId: 'culture-change',
    title: 'NVX-214: After the Launch — Keeping the Change Real',
    subtitle:
      'The launch succeeded. The first patients have their medicine. Now the old habits are quietly returning — and the network wants to repeat the success everywhere.',
    estimatedMinutes: '45–60',
    minAnswerLength: 15,
    sectionLabel: 'Optional Case Study',
    audienceLabel: 'For Middle & Senior Management',
    author: 'Mark Forkun',
    authoredDate: 'September 2026',
    audienceNote:
      'Written for senior roles in a global manufacturing network. You may take the role closest to your current work, or the role you find most difficult to understand — both choices are valuable.',
    basedOn:
      'Based on Genba Ikigai – Leading to Serve and the Kaizen Academy 16 Habits learning programme',
    participants: 'You, the user, and your inner reflective voice.',

    intro: [
      {
        heading: 'Six months later',
        paragraphs: [
          'Six months have passed since the problem-solving review. NVX-214 has been approved for commercial supply from Site Beta. The first patients have received the medicine. Batch release now takes 29 days. Documentation errors have fallen by 70% since the tribe redesigned the buffer preparation and chromatography records. The Launch Recovery Team has been thanked, at the Genba, by name.',
        ],
      },
      {
        heading: 'The new danger',
        paragraphs: [
          'The crisis is over. And that is the new danger.',
          'Without the pressure of the launch, old habits are returning. The network now wants to repeat the success at other sites and for the next two launches. The question is no longer "Can we solve this problem?" but "Can we change how the whole network works — and keep it changed?"',
        ],
      },
      {
        heading: 'The final case study',
        paragraphs: [
          'This final case study uses the four habits of Leading Culture Change as a PDCA cycle: Climbing the Mountain, Engaging Others, Supporting Others (Andon) and Sharing Best Practices (Yokoten). It is shorter than the first three. It asks you to bring together what you have learned across the whole series.',
        ],
      },
    ],

    rolePrompt:
      'Take the same role you used in the earlier case studies, or choose a new one. Answer the general questions, then the one Role lens question for your chosen role in each Part.',
    roles: [
      { id: 'head', label: 'Head of Global Biotech Manufacturing', short: 'Global Head' },
      { id: 'alpha', label: 'Site Director, Site Alpha (sending site)', short: 'Site Alpha' },
      { id: 'beta', label: 'Site Director, Site Beta (receiving site)', short: 'Site Beta' },
      { id: 'franchise', label: 'Franchise Operations Director', short: 'Franchise' },
      { id: 'quality', label: 'Site Quality Director, Site Beta', short: 'Quality' },
    ],

    // ── Stage: situation — six months later ─────────────────────────────────
    situation: [
      {
        heading: 'Two goals for the coming year',
        paragraphs: [
          'The Operations leadership team has set two goals for the coming year: launch two new biologics from the network, using "the NVX-214 way"; and reduce the cost of goods across the biotech network by 12%.',
        ],
      },
      {
        heading: 'The quarterly network review',
        bullets: [
          'The Head of Global Biotech Manufacturing presents a slide titled "Lessons learned from NVX-214". It lists fifteen lessons. A global team has turned them into a new standard operating procedure, to be issued to all sites next month.',
          'The Site Beta Director reports that the daily stand-ups continue, but two of the four shift team leaders who reached grade 5 have been promoted to other areas. Stand-ups on the night shift are now often skipped.',
          'The Site Alpha Director says her site does not need Site Beta\'s new batch record format: "Our records work. We have run this process for years."',
          'The Site Quality Director reports that Andon calls at Site Beta have fallen by half in two months. She is not sure whether this is good news.',
          'The Franchise Operations Director asks how the 12% cost reduction will be reached. Nobody can answer. The Head of Global says: "Each site will receive its target next week."',
        ],
      },
    ],

    // ── Stage: meeting — the network review ─────────────────────────────────
    meetingScenes: [
      { type: 'act', label: 'The quarterly network review' },
      {
        type: 'speaker', speaker: 'head', label: 'Head of Global Biotech Manufacturing',
        text: 'Presents a slide titled "Lessons learned from NVX-214". It lists fifteen lessons. A global team has turned them into a new standard operating procedure, to be issued to all sites next month.',
      },
      {
        type: 'speaker', speaker: 'beta', label: 'Site Director, Site Beta',
        text: 'The daily stand-ups continue, but two of the four shift team leaders who reached grade 5 have been promoted to other areas. Stand-ups on the night shift are now often skipped.',
      },
      {
        type: 'speaker', speaker: 'alpha', label: 'Site Director, Site Alpha',
        text: 'Our records work. We have run this process for years. We do not need Site Beta\'s new batch record format.',
      },
      {
        type: 'speaker', speaker: 'quality', label: 'Site Quality Director, Site Beta',
        text: 'Andon calls at Site Beta have fallen by half in two months. I am not sure whether this is good news.',
      },
      {
        type: 'speaker', speaker: 'franchise', label: 'Franchise Operations Director',
        text: 'How will the 12% cost reduction be reached?',
      },
      {
        type: 'narrator',
        text: 'Nobody can answer.',
      },
      {
        type: 'speaker', speaker: 'head', label: 'Head of Global Biotech Manufacturing',
        text: 'Each site will receive its target next week.',
      },
    ],

    // ── Stage: genba — the operator's message ───────────────────────────────
    genbaBridge: {
      title: 'A message from the Genba',
      paragraphs: [
        'After the review, the Site Beta production manager forwards a message from a night-shift operator to the Site Beta Director.',
      ],
      message: {
        from: 'A night-shift operator at Site Beta',
        text: 'Last month I stopped a buffer transfer because the reading looked wrong. The new shift manager asked me in front of everyone why I had delayed the batch. It turned out the reading was right and the balance was faulty, but nobody said thank you. Since then, people on our shift wait until the end of the shift to mention problems. We were proud of what we did for the launch. Now it feels like it was a project, not how we work.',
      },
    },

    firstTake: {
      intro: 'Before continuing, pause and write what you see.',
      questions: [
        {
          id: 'ft_1',
          question:
            'What do you see as the greatest risk to the culture the tribe built during the NVX-214 recovery?',
        },
        { id: 'ft_2', question: 'What is your own part in that risk?' },
      ],
      outro: 'Now return to your Genba Sensei: your reflective inner voice.',
    },

    // ── Stage: sensei ───────────────────────────────────────────────────────
    sensei: {
      name: 'The Genba Sensei',
      paragraphs: [
        'In the first three case studies, the Genba Sensei asked how you lead yourself, your tribe and your problem-solving. Now it asks the hardest question: is the change real, and will it last when the pressure is gone?',
        'It will guide you through a PDCA loop for leading culture change: Climbing the Mountain (Plan) — where are we really, and what is the next step; Engaging Others (Do) — do people find meaning and purpose in the work every day; Andon (Check) — is it safe to ask for help; Yokoten (Act) — is learning shared, or held.',
      ],
    },

    // ── Quadrants — shorter: dialogue → commit → feedback (no reflect) ──────
    quadrants: [
      {
        id: 'mountain',
        habit: 'Climbing the Mountain',
        pdca: 'Plan',
        tagline: 'The Four Stages of Business Development.',
        intro: [
          'Climbing the mountain means PDCA and Kaizen: plan, challenge the norms, check the improvement and standardise it — then look for the next peak. Organisations move through four stages: Reactive, Stabilising, Proactive and Progressive. Many are in stage one or two. Few reach stage three. Do not assume you have arrived. "Progress cannot be generated when we are satisfied with existing situations." (Taiichi Ohno)',
        ],
        dialogue: [
          {
            type: 'prompt', id: 'mtn_p1',
            sensei: 'The launch succeeded. Is the network now Proactive — or has it stabilised one product at one site, while the rest remains Reactive?',
          },
          {
            type: 'prompt', id: 'mtn_p2',
            sensei: 'A 12% cost target will be sent to each site next week. Is that climbing the mountain, or pointing at the summit without a path?',
          },
          {
            type: 'prompt', id: 'mtn_head1', roles: ['head'],
            sensei: 'How will you replace a top-down target with a PDCA path that each site builds with its teams?',
          },
          {
            type: 'prompt', id: 'mtn_alpha1', roles: ['alpha'],
            sensei: 'Your site is experienced. Which stage is it really in, and what would challenge its comfort?',
          },
          {
            type: 'prompt', id: 'mtn_beta1', roles: ['beta'],
            sensei: 'What will stop your site sliding back from Proactive to Stabilising now that the pressure is off?',
          },
          {
            type: 'prompt', id: 'mtn_franchise1', roles: ['franchise'],
            sensei: 'How can the franchise help level demand so that sites can climb, not just react?',
          },
          {
            type: 'prompt', id: 'mtn_quality1', roles: ['quality'],
            sensei: 'How will Quality help standardise the gains so that they hold?',
          },
        ],
        commitment: {
          title: 'My Climbing the Mountain commitment',
          fields: [
            { id: 'mtn_c1', label: 'The next step up the mountain I will lead is:' },
          ],
        },
        unlock: 'start',
      },

      {
        id: 'engaging',
        habit: 'Engaging Others',
        pdca: 'Do',
        tagline:
          'Member engagement through responsibility, development and member care.',
        intro: [
          'Engaging others is broader than Mendoumi. It means agreeing and delegating responsibility, developing members through problem-solving and standard work, and caring for them — so that they find meaning and purpose in their work. Senior leaders have one great power: the power of example and habit. If your diary shows regular, agreed time at the Genba, others will follow. If it does not, they will follow that too.',
        ],
        dialogue: [
          {
            type: 'prompt', id: 'eng_p1',
            sensei: 'During the launch, every member knew why their work mattered: patients were waiting. What connects them to that purpose now?',
          },
          {
            type: 'prompt', id: 'eng_p2',
            sensei: 'Two grade 5 team leaders were promoted, and night-shift stand-ups are skipped. Who is developing the next ones?',
          },
          {
            type: 'prompt', id: 'eng_head1', roles: ['head'],
            sensei: 'What does your diary show about your time at the Genba since the launch?',
          },
          {
            type: 'prompt', id: 'eng_alpha1', roles: ['alpha'],
            sensei: 'How will you give your own members responsibility and development, not only stability?',
          },
          {
            type: 'prompt', id: 'eng_beta1', roles: ['beta'],
            sensei: 'How will you protect the stand-ups and development plans when the cost programme begins?',
          },
          {
            type: 'prompt', id: 'eng_franchise1', roles: ['franchise'],
            sensei: 'How could you keep the tribe connected to the patients it serves?',
          },
          {
            type: 'prompt', id: 'eng_quality1', roles: ['quality'],
            sensei: 'How will Quality give members responsibility for quality at the source?',
          },
        ],
        commitment: {
          title: 'My Engaging Others commitment',
          fields: [{ id: 'eng_c1', label: 'My Engaging Others commitment is:' }],
        },
        unlock: 'afterFirst',
      },

      {
        id: 'andon',
        habit: 'Andon',
        pdca: 'Check',
        tagline:
          'Andon — a significant culture change tool in ensuring quality and delivery.',
        intro: [
          'The purpose of Andon is to protect the patient and the client by keeping built-in quality within the cycle time. Anyone can call the Andon — operator, engineer, manager or director. Calling the Andon does not always mean stopping; it means "I have an issue; can you come and support me?" The response matters as much as the call. It is a tango: one person asks, the other responds quickly, with thanks, and supports without taking the monkey. When people fully understand Andon, psychological safety follows.',
        ],
        dialogue: [
          {
            type: 'prompt', id: 'and_p1',
            sensei: 'Andon calls have fallen by half. Have the problems fallen by half — or has the courage to call?',
          },
          {
            type: 'prompt', id: 'and_p2',
            sensei: 'A new shift manager questioned an operator in front of everyone for stopping a batch. What did the whole shift learn from that moment?',
          },
          {
            type: 'prompt', id: 'and_head1', roles: ['head'],
            sensei: 'When did you last call the Andon yourself, to your own leaders?',
          },
          {
            type: 'prompt', id: 'and_alpha1', roles: ['alpha'],
            sensei: 'How does your site respond when an experienced person asks for help?',
          },
          {
            type: 'prompt', id: 'and_beta1', roles: ['beta'],
            sensei: 'How will you standardise the Andon response and coach the new shift manager?',
          },
          {
            type: 'prompt', id: 'and_franchise1', roles: ['franchise'],
            sensei: 'Can manufacturing call the Andon to you on demand or supply risk without fear?',
          },
          {
            type: 'prompt', id: 'and_quality1', roles: ['quality'],
            sensei: 'How will Quality be the first to thank people who raise a concern?',
          },
        ],
        commitment: {
          title: 'My Andon commitment',
          fields: [{ id: 'and_c1', label: 'My Andon commitment is:' }],
        },
        unlock: 'afterFirst',
      },

      {
        id: 'yokoten',
        habit: 'Yokoten',
        pdca: 'Act',
        tagline: 'Go, See, Understand, ask why, Learn, Share wisdom.',
        intro: [
          'No organisation can maintain and improve its methods unless it shares knowledge and learning. Hoarding knowledge for power, ego or job security is contrary to the spirit of Lean. Yokoten is not issuing an SOP from headquarters; it is people going to see, understanding why a practice works and adapting it with those who will use it. Hoshin Kanri Catch-ball helps: goals are thrown down, ideas are thrown back, until people agree and commit. Many of the best Yokoten lessons begin with an Andon call.',
        ],
        dialogue: [
          {
            type: 'prompt', id: 'yok_p1',
            sensei: 'Fifteen lessons became a global SOP in a month. How many of the people who will follow it have seen the work at Site Beta?',
          },
          {
            type: 'prompt', id: 'yok_p2',
            sensei: 'Site Alpha says, "Our records work." What would Site Alpha learn if its team spent a day at Site Beta\'s buffer preparation room?',
          },
          {
            type: 'prompt', id: 'yok_head1', roles: ['head'],
            sensei: 'How will you use Catch-ball, not only a global SOP, to spread the NVX-214 learning?',
          },
          {
            type: 'prompt', id: 'yok_alpha1', roles: ['alpha'],
            sensei: 'What would it take for your site to learn from the site it once taught?',
          },
          {
            type: 'prompt', id: 'yok_beta1', roles: ['beta'],
            sensei: 'How will your members, not only managers, share what they learned with other sites?',
          },
          {
            type: 'prompt', id: 'yok_franchise1', roles: ['franchise'],
            sensei: 'What could the franchise learn and share across launches?',
          },
          {
            type: 'prompt', id: 'yok_quality1', roles: ['quality'],
            sensei: 'How will Quality help turn local improvements into network standards without losing their meaning?',
          },
        ],
        commitment: {
          title: 'My Yokoten commitment',
          fields: [{ id: 'yok_c1', label: 'My Yokoten commitment is:' }],
        },
        unlock: 'afterFirst',
      },
    ],

    // ── Stage: worksheets — where is my area on the mountain? ───────────────
    worksheets: [
      {
        id: 'mountain',
        title: 'Where is my area on the mountain?',
        intro:
          'Mark where your own area stands today, and where you want it to be in twelve months — with the evidence. Optional.',
        rows: [
          {
            label: '1. Reactive',
            hint: 'Firefighting; low credibility with stakeholders; decisions on opinion; problems hidden.',
            fields: [
              { id: 'mtn_today_1', optional: true, label: 'Today — what do you see at the Genba?' },
              { id: 'mtn_12m_1', optional: true, label: 'In 12 months' },
            ],
          },
          {
            label: '2. Stabilising',
            hint: 'KPIs improving; basic standards and boards in place; still dependent on a few people.',
            fields: [
              { id: 'mtn_today_2', optional: true, label: 'Today — what do you see at the Genba?' },
              { id: 'mtn_12m_2', optional: true, label: 'In 12 months' },
            ],
          },
          {
            label: '3. Proactive',
            hint: 'Habits embedded in daily management; problems raised early; members solve most problems.',
            fields: [
              { id: 'mtn_today_3', optional: true, label: 'Today — what do you see at the Genba?' },
              { id: 'mtn_12m_3', optional: true, label: 'In 12 months' },
            ],
          },
          {
            label: '4. Progressive',
            hint: 'Continuous PDCA and Kaizen everywhere; learning shared across the network; people find meaning and purpose.',
            fields: [
              { id: 'mtn_today_4', optional: true, label: 'Today — what do you see at the Genba?' },
              { id: 'mtn_12m_4', optional: true, label: 'In 12 months' },
            ],
          },
        ],
      },
    ],

    // ── Stage: plan + klp (+ whole-series recap) + closing ──────────────────
    pdcaPlan: {
      title: 'Your personal PDCA action plan',
      groups: [
        {
          quadrantId: 'mountain',
          label: 'PLAN — CLIMBING THE MOUNTAIN',
          fields: [
            {
              id: 'pdca_p1',
              label: 'The next step up the mountain for my area:',
              prefillFrom: ['mtn_c1'],
            },
          ],
        },
        {
          quadrantId: 'engaging',
          label: 'DO — ENGAGING OTHERS',
          fields: [
            {
              id: 'pdca_d1',
              label: 'How I will give members responsibility, development and care:',
              prefillFrom: ['eng_c1'],
            },
          ],
        },
        {
          quadrantId: 'andon',
          label: 'CHECK — ANDON',
          fields: [
            {
              id: 'pdca_c1',
              label: 'How I will make it safe to ask for help, and how I will respond:',
              prefillFrom: ['and_c1'],
            },
          ],
        },
        {
          quadrantId: 'yokoten',
          label: 'ACT — YOKOTEN',
          fields: [
            {
              id: 'pdca_a1',
              label: 'What I will share, with whom and how:',
              prefillFrom: ['yok_c1'],
            },
          ],
        },
      ],
    },

    // Whole-series recap shown above the KLPs (final case in the series)
    seriesSummary: {
      title: 'The whole series: 16 habits in one value stream',
      columns: ['Section and case study', 'Habits', 'The central lesson'],
      rows: [
        ['1. Leading Self — the Launch Readiness Review', 'Hansei, Humility, Integrity, Respect', 'See the real current state and your own part in it before blaming others.'],
        ['2. Leading the Tribe — the Launch Recovery Team', 'Visual Management, Building and Leading the Tribe, Mendoumi, Celebrating', 'A team becomes a tribe through what leaders make visible, how they develop and care for members, and how sincerely they say thank you.'],
        ['3. Leading through Problem-Solving — the yield and release problem', 'Improving Flow, Problem-Solving Coach, Knowing the Numbers, Facts and Foxes', 'Coach rather than fix, know the numbers, decide on facts and chase one fox at a time.'],
        ['4. Leading Culture Change — after the launch', 'Climbing the Mountain, Engaging Others, Andon, Yokoten', 'Make the change last: keep climbing, keep people engaged, make it safe to ask for help and share what you learn.'],
      ],
    },

    keyLearningPoints: {
      title: 'Final reflection: Key Learning Points',
      intro:
        'Write at least four Key Learning Points from this case study, specific to your own leadership of culture change. Then one last question for the whole series.',
      fields: [
        { id: 'klp_1', label: 'Key Learning Point 1' },
        { id: 'klp_2', label: 'Key Learning Point 2' },
        { id: 'klp_3', label: 'Key Learning Point 3' },
        { id: 'klp_4', label: 'Key Learning Point 4' },
        {
          id: 'klp_series',
          label:
            'Looking back across all four case studies: which habit has changed my leadership the most, and which do I still need to practise?',
        },
        { id: 'klp_6', label: 'Optional additional learning point', optional: true },
      ],
    },

    closing: {
      title: 'Closing thought',
      paragraphs: [
        'The NVX-214 story began with a meeting where every stakeholder told a partial story. It ends with a network that has learned to see the facts, build a tribe, solve problems and share what it learns. But the story is never finished. There is always another mountain.',
        'Climbing the mountain keeps you moving through PDCA and Kaizen. Engaging others gives people meaning and purpose in the work. Andon makes it safe to ask for help, so that quality is protected and people grow. Yokoten turns one team\'s learning into the organisation\'s wisdom.',
        'Leading to Serve is the journey from a toxic environment to a trust-based culture of work — one habit, one day and one member at a time.',
      ],
      loop: ['Climb the Mountain', 'Engage Others', 'Andon', 'Yokoten', 'Climb the Mountain'],
      final:
        'Go and enjoy your work; cherish and share with others this short and important journey.',
      thanks:
        'This concludes the Genba Ikigai – Leading to Serve Global Biotech Manufacturing Series.',
    },
  },
};

// ═════════════════════════════════════════════════════════════════════════
// Helpers (pure functions — no Firebase imports, safe to unit test)
// ═════════════════════════════════════════════════════════════════════════

export function getLeaderChallenge(challengeId) {
  return LEADER_CHALLENGES[challengeId] || null;
}

/** All challenges that belong to a module, across every series. */
export function getChallengesForModule(moduleId) {
  return Object.values(LEADER_CHALLENGES).filter((c) => c.moduleId === moduleId);
}

export function getSeries(seriesId) {
  return LEADER_CHALLENGE_SERIES[seriesId] || null;
}

/** The challenge a student sees as prominent: their chosen series', if it exists for this module. */
export function getChosenChallenge(moduleId, seriesId) {
  return getChallengesForModule(moduleId).find((c) => c.seriesId === seriesId) || null;
}

export function getRole(challenge, roleId) {
  return challenge?.roles.find((r) => r.id === roleId) || null;
}

/** Does this item apply to the chosen role? Items without `roles` apply to all. */
export function appliesToRole(item, roleId) {
  return !item.roles || item.roles.includes(roleId);
}

/** Dialogue prompts visible to this role, in order. Accepts `kind` or `type`. */
export function getDialoguePrompts(quadrant, roleId) {
  return quadrant.dialogue.filter(
    (d) => (d.kind || d.type) === 'prompt' && appliesToRole(d, roleId)
  );
}

/** Expand a reflect item into its answer fields (single box unless `fields`). */
export function getReflectFields(item) {
  return item.fields || [{ id: item.id, label: item.question }];
}

/** Required field ids for one quadrant, grouped by page. Optional fields
 *  (checklists, matrices) never count toward completion. */
export function getQuadrantFieldIds(quadrant, roleId) {
  return {
    dialogue: getDialoguePrompts(quadrant, roleId).map((d) => d.id),
    reflect: (quadrant.reflect || [])
      .flatMap((r) => getReflectFields(r).filter((f) => !f.optional).map((f) => f.id)),
    commit: quadrant.commitment.fields.filter((f) => !f.optional).map((f) => f.id),
  };
}

/** All field ids a `worksheets` stage contributes — required ones only. */
function getWorksheetFieldIds(challenge) {
  return (challenge.worksheets || []).flatMap((sheet) =>
    (sheet.rows || [])
      .flatMap((row) => row.fields || (row.field ? [row.field] : []))
      .filter((f) => f && !f.optional)
      .map((f) => f.id)
  );
}

/**
 * Every required answer id for a role, grouped by stage.
 * Totals vary per case (51 in the NPI case; ~68 in biotech Leading Self).
 */
export function getRequiredFieldIdsByStage(challenge, roleId) {
  const stages = {
    firstTake: challenge.firstTake.questions.map((q) => q.id),
  };
  challenge.quadrants.forEach((q) => {
    const f = getQuadrantFieldIds(q, roleId);
    stages[q.id] = [...f.dialogue, ...f.reflect, ...f.commit];
  });
  // Optional worksheets/checklists/matrices contribute no required ids
  const worksheetIds = getWorksheetFieldIds(challenge);
  if (challenge.worksheets) stages.worksheets = worksheetIds;
  // Role-to-role agreements (biotech): all rows except the student's own seat
  if (challenge.agreements) {
    stages.agreements = challenge.agreements
      .filter((row) => row.roleId !== roleId)
      .flatMap((row) => row.fields.map((f) => f.id));
  }
  stages.pdcaPlan = challenge.pdcaPlan.groups.flatMap((g) => g.fields.map((f) => f.id));
  stages.keyLearningPoints = challenge.keyLearningPoints.fields
    .filter((f) => !f.optional)
    .map((f) => f.id);
  return stages;
}

export function getRequiredFieldIds(challenge, roleId) {
  return Object.values(getRequiredFieldIdsByStage(challenge, roleId)).flat();
}

export function isAnswered(text, minLength) {
  return typeof text === 'string' && text.trim().length >= minLength;
}

/** Too short to count, but not empty: show the gentle "add a little more" hint. */
export function isTooShort(text, minLength) {
  return typeof text === 'string' && text.trim().length > 0 && text.trim().length < minLength;
}

/**
 * Progress for the section pill, wheel and "n / 51" counter.
 * Returns { answered, total, stages: { [stageId]: { answered, total, complete } } }
 */
export function getChallengeProgress(challenge, roleId, answers = {}) {
  if (!challenge || !roleId) return { answered: 0, total: 0, stages: {} };
  const min = challenge.minAnswerLength;
  const byStage = getRequiredFieldIdsByStage(challenge, roleId);
  let answered = 0;
  let total = 0;
  const stages = {};
  Object.entries(byStage).forEach(([stageId, ids]) => {
    const done = ids.filter((id) => isAnswered(answers[id], min)).length;
    stages[stageId] = { answered: done, total: ids.length, complete: done === ids.length };
    answered += done;
    total += ids.length;
  });
  return { answered, total, stages };
}

export function isChallengeComplete(challenge, roleId, answers) {
  const p = getChallengeProgress(challenge, roleId, answers);
  return p.total > 0 && p.answered === p.total;
}

/** Is a quadrant open on the wheel? 'start' opens immediately; anything else
 *  (e.g. 'afterFirst') opens once the FIRST quadrant is complete. */
export function isQuadrantUnlocked(challenge, quadrant, roleId, answers) {
  if (quadrant.unlock === 'start') return true;
  const p = getChallengeProgress(challenge, roleId, answers);
  return !!p.stages[challenge.quadrants[0].id]?.complete;
}

/** Redesign, PDCA plan and KLPs open once all four quadrants are complete. */
export function isWrapUpUnlocked(challenge, roleId, answers) {
  const p = getChallengeProgress(challenge, roleId, answers);
  return challenge.quadrants.every((q) => p.stages[q.id]?.complete);
}

/**
 * Seed empty PDCA plan fields from earlier answers.
 * Returns ONLY the fields to seed; merge into local state, do not overwrite
 * anything the student has already typed.
 */
export function buildPdcaPrefill(challenge, answers = {}) {
  const seeds = {};
  challenge.pdcaPlan.groups.forEach((g) =>
    g.fields.forEach((f) => {
      if ((answers[f.id] || '').trim()) return;
      const text = (f.prefillFrom || [])
        .map((id) => (answers[id] || '').trim())
        .filter(Boolean)
        .join('\n\n');
      if (text) seeds[f.id] = text;
    })
  );
  return seeds;
}

/** The student's own answers to show under an agenda item on the redesign page. */
export function getAgendaCommitments(agendaItem, answers = {}) {
  return (agendaItem.commitmentRefs || [])
    .map((id) => (answers[id] || '').trim())
    .filter(Boolean);
}

/** Commitments summary for the module page, journal and dashboard card. */
export function getCommitmentSummary(challenge, answers = {}) {
  return challenge.quadrants.map((q) => ({
    quadrantId: q.id,
    habit: q.habit,
    pdca: q.pdca,
    title: q.commitment.title,
    items: q.commitment.fields
      .map((f) => ({ id: f.id, label: f.label, text: (answers[f.id] || '').trim() }))
      .filter((i) => i.text),
  }));
}

// ── Sensei feedback: input builders (pure — no network, no Firebase) ──────
//
// These turn a quadrant's or the whole challenge's answers into a readable
// Q→A transcript for the model, so it sees questions and answers together
// rather than bare ids. Called client-side right before invoking the
// `senseiFeedback` callable; the result is the `sectionText` / `fullText`
// field in the request payload (see docs/leadership-challenge.md §6).

function qa(question, text) {
  const trimmed = (text || '').trim();
  return trimmed ? `Q: ${question}\nA: ${trimmed}` : null;
}

/** Everything one quadrant contains, as one Q→A transcript. */
export function buildSectionFeedbackInput(quadrant, answers, roleId) {
  const lines = [];

  getDialoguePrompts(quadrant, roleId).forEach((d) => {
    const line = qa(d.sensei, answers[d.id]);
    if (line) lines.push(line);
  });

  (quadrant.reflect || []).forEach((r) => {
    getReflectFields(r).forEach((f) => {
      const line = qa(f.label !== r.question ? `${r.question} — ${f.label}` : r.question, answers[f.id]);
      if (line) lines.push(line);
    });
  });

  quadrant.commitment.fields.forEach((f) => {
    const line = qa(f.label, answers[f.id]);
    if (line) lines.push(line);
  });

  return lines.join('\n\n');
}

/** The whole case study's answers, quadrant by quadrant, then plan and KLPs. */
export function buildClosingFeedbackInput(challenge, answers, roleId) {
  const sections = challenge.quadrants.map(
    (q) => `## ${q.habit} (${q.pdca})\n${buildSectionFeedbackInput(q, answers, roleId)}`
  );

  const planLines = challenge.pdcaPlan.groups.flatMap((g) =>
    g.fields.map((f) => qa(`${g.label} — ${f.label}`, answers[f.id])).filter(Boolean)
  );

  const klpLines = challenge.keyLearningPoints.fields
    .map((f) => qa(f.label, answers[f.id]))
    .filter(Boolean);

  return [...sections, '## Personal PDCA Plan', planLines.join('\n\n'), '## Key Learning Points', klpLines.join('\n\n')].join(
    '\n\n'
  );
}

/**
 * Cheap, deterministic hash of a quadrant's current answers, stored beside
 * generated feedback as `answerHash` so the UI can detect edits afterward
 * ("Feedback is out of date — get it again") without re-sending the text.
 */
export function hashSectionAnswers(quadrant, answers, roleId) {
  const text = buildSectionFeedbackInput(quadrant, answers, roleId);
  let h = 0;
  for (let i = 0; i < text.length; i++) {
    h = (h * 31 + text.charCodeAt(i)) | 0;
  }
  return `${text.length}:${h}`;
}

export function isSectionFeedbackStale(feedback, quadrant, answers, roleId) {
  if (!feedback) return false;
  return feedback.answerHash !== hashSectionAnswers(quadrant, answers, roleId);
}
