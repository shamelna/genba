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

export const SENSEI_AI_LIMITS = {
  perPrompt: 2,  // AI follow-ups a student can request per dialogue prompt
  perDay: 30,    // enforced server-side in the senseiFollowUp function
};

export const LEADER_CHALLENGES = {
  'leading-self': {
    id: 'npi-leading-self',
    moduleId: 'leading-self',
    title: 'New Product Implementation Process',
    subtitle: 'Leading Self: Hansei, Humility, Integrity and Respect',
    sectionLabel: 'Leadership Challenge',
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
};

// ═════════════════════════════════════════════════════════════════════════
// Helpers (pure functions — no Firebase imports, safe to unit test)
// ═════════════════════════════════════════════════════════════════════════

export function getLeaderChallenge(moduleId) {
  return LEADER_CHALLENGES[moduleId] || null;
}

export function getRole(challenge, roleId) {
  return challenge?.roles.find((r) => r.id === roleId) || null;
}

/** Does this item apply to the chosen role? Items without `roles` apply to all. */
export function appliesToRole(item, roleId) {
  return !item.roles || item.roles.includes(roleId);
}

/** Dialogue prompts visible to this role, in order. */
export function getDialoguePrompts(quadrant, roleId) {
  return quadrant.dialogue.filter((d) => d.kind === 'prompt' && appliesToRole(d, roleId));
}

/** Expand a reflect item into its answer fields (single box unless `fields`). */
export function getReflectFields(item) {
  return item.fields || [{ id: item.id, label: item.question }];
}

/** Required field ids for one quadrant, grouped by page. */
export function getQuadrantFieldIds(quadrant, roleId) {
  return {
    dialogue: getDialoguePrompts(quadrant, roleId).map((d) => d.id),
    reflect: quadrant.reflect.flatMap((r) => getReflectFields(r).map((f) => f.id)),
    commit: quadrant.commitment.fields.map((f) => f.id),
  };
}

/**
 * Every required answer id for a role, grouped by stage.
 * Leading Self: 2 + 10 + 10 + 11 + 9 + 5 + 4 = 51 for every role.
 */
export function getRequiredFieldIdsByStage(challenge, roleId) {
  const stages = {
    firstTake: challenge.firstTake.questions.map((q) => q.id),
  };
  challenge.quadrants.forEach((q) => {
    const f = getQuadrantFieldIds(q, roleId);
    stages[q.id] = [...f.dialogue, ...f.reflect, ...f.commit];
  });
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

/** Is a quadrant open on the wheel? */
export function isQuadrantUnlocked(challenge, quadrant, roleId, answers) {
  if (quadrant.unlock === 'start') return true;
  const p = getChallengeProgress(challenge, roleId, answers);
  return !!p.stages.hansei?.complete;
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
