// Case Study content for all 5 modules.
// moduleId values: introduction | leading-self | leading-tribe | problem-solving | culture-change
//
// stopAndThinkPrompts — these are the workbook prompts shown in the
// "Reflection — Stop and Think" journal entry flow. They are different
// from the end-of-chapter reflectionQuestions (which appear after the story).

export const MODULE_ORDER = [
  'introduction',
  'leading-self',
  'leading-tribe',
  'problem-solving',
  'culture-change',
  'final-exam',
];

export const MODULE_LABELS = {
  'introduction':    'Introduction',
  'leading-self':    'Leading Self',
  'leading-tribe':   'Leading the Tribe',
  'problem-solving': 'Problem-Solving',
  'culture-change':  'Culture Change',
  'final-exam':      'Final Exam',
};

export const caseStudies = {
  introduction: {
    title: 'The Diagnosis',
    subtitle: 'Week 1: The Diagnosis',
    moduleLabel: 'Introduction',
    moduleId: 'introduction',
    journalEntryType: 'genba-moment',
    teaser: 'Sarah meets Kenji for the first time. He asks just one question.',
    scenes: [
      // ── Act 1: The Arrival ─────────────────────────────────────────────────
      { type: 'act', label: 'Act 1 — The Arrival' },
      {
        type: 'narrator',
        text: 'Monday morning. A manufacturing facility somewhere in Europe. The kind of place that has been running for thirty years and feels it.',
      },
      {
        type: 'narrator',
        text: 'Sarah Chen has been the production manager here for eight years. She arrived at 6:45 this morning, as she does every morning. There are already three people waiting outside her office with questions.',
      },
      {
        type: 'sarah',
        text: 'Not now — give me ten minutes. I need to check the night shift numbers first.',
      },
      {
        type: 'narrator',
        text: 'Kenji Tanaka has been brought in by the company as an external Genba coach. He is 58 years old. He has worked in lean leadership for 31 years, beginning at Toyota UK and then independently across 140 organisations in 22 countries. He carries nothing with him except a small notebook and a pen.',
      },
      {
        type: 'narrator',
        text: 'He arrives at 8:00. Sarah is in her office. She has been there since 6:45 and has already answered eleven messages, resolved a supplier delivery issue, and attended one unscheduled stand-up on the floor. She stands up to greet him.',
      },
      {
        type: 'sarah',
        text: 'Mr Tanaka. Good to meet you. I hope you found us without trouble.',
      },
      {
        type: 'kenji',
        text: 'I did. Thank you. Before we sit down — could we walk first?',
      },
      {
        type: 'sarah',
        text: 'Of course. I can show you around and explain how we operate. Give me one moment to print the production summary —',
      },
      {
        type: 'kenji',
        text: 'No need for the summary. I would just like to walk.',
      },
      {
        type: 'narrator',
        text: 'Sarah pauses. She is not used to someone declining information. She puts the document down.',
      },
      {
        type: 'sarah',
        text: 'All right. Follow me.',
      },

      // ── Act 2: The Walk ────────────────────────────────────────────────────
      { type: 'act', label: 'Act 2 — The Walk' },
      {
        type: 'narrator',
        text: 'They walk the production floor together. Kenji moves slowly. He stops frequently. He says almost nothing.',
      },
      {
        type: 'narrator',
        text: 'Sarah fills the silence. She explains the layout, the throughput targets, the shift structure, the current quality challenge on Line 4. Kenji listens. He does not take notes.',
      },
      {
        type: 'narrator',
        text: 'After several minutes, Kenji stops beside a visual management board. It is covered in handwritten notes. Several positions are crossed out. Two sticky notes have fallen and are lying on the floor beneath it.',
      },
      {
        type: 'narrator',
        text: 'He asks himself the following questions: I wonder who is the owner of this board? How often do they meet at the board? Who runs the meetings? Does the person running the meeting know what the process and behavioural goals and tasks are of this very important meeting? By just examining the board, it seems the board maybe just expensive wall paper that is seldom used. There certainly is no 5S at this board.',
      },
      {
        type: 'kenji',
        text: 'Who updates this board?',
      },
      {
        type: 'sarah',
        text: 'I do, mostly. Or my deputy when I am not here. We update it each morning.',
      },
      {
        type: 'narrator',
        text: 'Kenji nods slowly. He does not respond. He continues walking.',
      },
      {
        type: 'narrator',
        text: 'Three minutes later, they pass a quality problem on Line 3. A team member is crouching over a rejected part, examining it alone. Two colleagues are standing nearby, watching. No one is speaking. There seems to be no formalised process in solving this quality issue. At least for Kenji, he sees no methodology such as the PAI boards or the D4 (QRQC) method or 5 why.',
      },
      {
        type: 'narrator',
        text: 'He watches a little longer, and realises, there is no process for solving problems. Then he moves on.',
      },
      {
        type: 'sarah',
        text: 'That is Marek. He is one of our best. He will sort it. He likes to sort out these types of problems. That leaves the other team members to get on with other things.',
      },
      {
        type: 'narrator',
        text: 'Kenji stops again. He watches for a moment. Then he moves on.',
      },
      {
        type: 'narrator',
        text: 'Near the end of the floor, two operators are standing idle beside a machine that has been paused. One of them spots Sarah and raises a hand — a question forming in the gesture. Sarah moves toward them immediately.',
      },
      {
        type: 'sarah',
        text: 'What is it?',
      },
      {
        type: 'narrator',
        text: 'The operator explains a small tooling issue. Sarah listens for 30 seconds, gives a clear answer, to which the operators, perform the task she has set them, and the machine restarts. She rejoins Kenji.',
      },
      {
        type: 'sarah',
        text: 'Sorry about that. These things come up.',
      },
      {
        type: 'kenji',
        text: 'Of course they do.',
      },
      {
        type: 'narrator',
        text: 'His tone is entirely neutral. It is impossible to tell if he approves or disapproves. He simply observes, as he has been doing since they stepped onto the floor.',
      },

      // ── Act 3: The Office ──────────────────────────────────────────────────
      { type: 'act', label: 'Act 3 — The Office' },
      {
        type: 'narrator',
        text: 'They return to Sarah\'s office. She offers coffee. Kenji accepts. She sits across from him at her desk. There are papers, two screens, a whiteboard covered in initials and numbers, and a photo of her team from last year\'s quality certification.',
      },
      {
        type: 'narrator',
        text: 'She waits for his assessment. He is quiet for a moment. He looks at his notebook, which he has not opened. He looks up.',
      },
      {
        type: 'kenji',
        text: 'Thank you for the Genba walk.',
      },
      {
        type: 'sarah',
        text: 'Of course. I hope it was useful. I can pull together a full data pack for you — output figures, quality trends, absenteeism, overtime. It would give you a clearer picture.',
      },
      {
        type: 'kenji',
        text: 'Perhaps later. I have a question first.',
      },
      {
        type: 'sarah',
        text: 'Go ahead.',
      },
      {
        type: 'kenji',
        text: 'When you are not here, Sarah — what happens?',
      },
      {
        type: 'narrator',
        text: 'Sarah answers without hesitation.',
      },
      {
        type: 'sarah',
        text: 'The team manages. They know the processes. I have trained them all myself. There are always small issues but nothing that cannot wait until I am back.',
      },
      {
        type: 'kenji',
        text: 'I see.',
      },
      {
        type: 'narrator',
        text: 'A pause.',
      },
      {
        type: 'kenji',
        text: 'I did not ask what your team does when you are not here. I asked what happens.',
      },
      {
        type: 'narrator',
        text: 'Sarah starts to respond, then stops. She begins again, differently. Then stops again.',
      },
      {
        type: 'narrator',
        text: 'The silence that follows is the longest she has experienced in a work meeting in several years. She finds that she does not have an answer she believes in.',
      },

      // ── Act 4: The Question ────────────────────────────────────────────────
      { type: 'act', label: 'Act 4 — The Question' },
      {
        type: 'kenji',
        text: 'I noticed three things on the floor this morning. The first: two operators stopped working and waited for you to answer a question they almost certainly could have resolved between themselves. They waited because they have learned that is what they should do.',
      },
      {
        type: 'kenji',
        text: 'The second: one of your strongest people was solving a quality problem alone, in a corner, not asking anyone for input or support. He has learned to contain problems, not to surface them.',
      },
      {
        type: 'kenji',
        text: 'The third: your visual board is maintained by you. It speaks your language, not the language of the people who work beside it every day.',
      },
      {
        type: 'narrator',
        text: 'Sarah is quiet. Her instinct is to defend. She is very good at defending. But something in the precision of what he has just said stops her.',
      },
      {
        type: 'sarah',
        text: 'Are you saying I am the problem.',
      },
      {
        type: 'narrator',
        text: 'It is not quite a question.',
      },
      {
        type: 'kenji',
        text: 'I am saying you may also be the solution. But only if you are willing to look honestly at what you have built here.',
      },
      {
        type: 'narrator',
        text: 'He lets that sit for a moment.',
      },
      {
        type: 'kenji',
        text: 'The floor told me something today. It told me that your team is capable. It also told me they have learned not to try without you. Those two things are connected. That is where we begin.',
      },
      {
        type: 'sarah',
        text: 'What do you want me to do?',
      },
      {
        type: 'kenji',
        text: 'For now? Nothing. I want you to think about one question. Not answer it today — just hold it.',
      },
      {
        type: 'sarah',
        text: 'What is the question?',
      },
      {
        type: 'kenji',
        text: 'Why does your team need you to be present for things to work?',
      },
      {
        type: 'narrator',
        text: 'He picks up his notebook. He stands.',
      },
      {
        type: 'kenji',
        text: 'I will come back on Thursday. Same time. We can walk again.',
      },
      {
        type: 'sarah',
        text: 'That\'s it? No report? No recommendations?',
      },
      {
        type: 'kenji',
        text: 'Not yet. I have only been here for one morning. I do not know enough to recommend anything.',
      },
      {
        type: 'narrator',
        text: 'He says this without irony. He means it completely.',
      },
      {
        type: 'kenji',
        text: 'Enjoy the rest of your day, Sarah.',
      },
      {
        type: 'narrator',
        text: 'He leaves. Sarah remains at her desk. The coffee has gone cold. On the floor outside her office, she can hear the familiar sound of someone waiting with a question.',
      },
      {
        type: 'narrator',
        text: 'She does not go out immediately. For the first time in a long time, she sits with a thought that is not yet finished.',
      },
      {
        type: 'narrator',
        text: 'END OF CHAPTER 1',
      },
    ],
    reflectionQuestions: [
      'When you are not present — what actually happens in your team or area of responsibility? Not what you think happens. What actually happens.',
      'In what ways might your team have learned to depend on you rather than develop themselves? What did you do — even with good intentions — that taught them this?',
      'What is one habit of yours that may be preventing the people around you from growing?',
    ],
    stopAndThinkPrompts: {
      'Part 1 — Your Ikigai': [
        'What aspects of your leadership role do you genuinely love — not what you think you should love, but what actually energises you?',
        'What are you naturally good at as a leader — the things others notice even when you do not?',
        'What does your team, your organisation, or your community most need from a leader right now?',
        'What does good leadership look like in your context — what behaviours are valued, recognised, and rewarded?',
      ],
      'Part 2 — Leading to Serve': [
        'Think of a leader who had a lasting positive impact on you. What did they do differently?',
        'When have you felt most useful as a leader — not most in control, but most useful?',
        'What would it mean to lead in service of your team\'s growth, rather than the team\'s performance?',
      ],
      'Part 3 — The 16 Habits': [
        'Looking at the 16 habits of a Genba leader — which one feels most natural to you right now?',
        'Which habit feels most challenging — and what makes it difficult in your current context?',
        'What is one small daily action you could take this week to practise your chosen habit?',
      ],
      'Part 4 — Two Paths': [
        'Path A: You continue leading the way you lead now. What does your team look like in 12 months?',
        'Path B: You commit to one significant change in your leadership. What changes — and what does that cost you?',
        'Which path feels more honest? Which path feels more necessary?',
      ],
    },
    journalPrompt:
      'Describe a recent situation where you solved a problem your team could have solved itself. What stopped you from stepping back? What did it cost them — in capability, in confidence, in trust? Remember, it is fine to be present with your team during problem solving but ensure two things: there is a clearly defined process to solving the problem (PAI, 5W, D4, A3..), and don\'t give all the answers. Make a list of "open questions" you could ask the team. Example: "If I were not here, how would you all go about solving this problem?" "what would happen if you tried a structured, team based approach to solving the issue?"…… The key point is, take a look at yourself, as in a mirror and ask, what could you have done differently or better so that your team become more self-reliant in problem solving in the future, and if I could go back in time, what would I have done differently to avoid this situation today that we have!',
  },

  'leading-self': {
    title: 'Leading Self',
    subtitle: 'Four Weeks. Four Habits. One Transformation.',
    moduleLabel: 'Leading Self',
    moduleId: 'leading-self',
    journalEntryType: 'genba-moment',
    teaser: 'Sarah Chen sees herself clearly for the first time. Four habits. Four weeks. One honest journey.',
    comingSoon: false,

    // ── Per-act reflection questions (shown between acts) ───────────────────
    perActReflections: [
      {
        actNumber: 1,
        actTitle: 'The Mirror',
        habitFocus: 'Hansei (Self-Reflection)',
        questions: [
          {
            question: 'What did you notice about Sarah in this act?',
            subText: 'Describe what stood out to you',
            placeholder: 'Describe what you saw about Sarah...',
          },
          {
            question: "What did Kenji see that she didn't see?",
            subText: "What was his insight?",
            placeholder: 'What did Kenji understand about Sarah?',
          },
          {
            question: 'Where do you see this pattern — not looking, avoiding — in your own leadership?',
            subText: 'Be honest about your blind spot',
            placeholder: 'Where do you avoid looking at yourself?...',
          },
        ],
      },
      {
        actNumber: 2,
        actTitle: 'Stepping Back',
        habitFocus: 'Humility (Stepping Back)',
        questions: [
          {
            question: 'What did you feel watching Sarah step back and let her team try?',
            subText: 'What emotions came up?',
            placeholder: 'What did you feel as you watched this unfold?...',
          },
          {
            question: 'Where do you try to control things your team could solve?',
            subText: 'Be honest about where you hold on',
            placeholder: 'Where are you currently over-solving?...',
          },
          {
            question: 'What would change if you trusted them more?',
            subText: 'What would be different?',
            placeholder: 'What possibilities would open up?...',
          },
        ],
      },
      {
        actNumber: 3,
        actTitle: 'Real Commitments',
        habitFocus: 'Integrity (Keeping Commitments)',
        questions: [
          {
            question: "Which of Sarah's conversations hit home for you? Why?",
            subText: 'Which one resonated most?',
            placeholder: 'Which conversation felt most relevant to you?...',
          },
          {
            question: "What commitment have YOU made to your team that you're not currently keeping?",
            subText: 'Be specific and honest',
            placeholder: "What promise are you not fulfilling?...",
          },
          {
            question: 'What would it look like to keep that commitment for 30 days?',
            subText: 'Describe the action',
            placeholder: 'What specifically would you do differently?...',
          },
        ],
      },
      {
        actNumber: 4,
        actTitle: 'Seeing People',
        habitFocus: 'Respect & Mutual Trust (Seeing People)',
        questions: [
          {
            question: 'Who on your team do you need to SEE better?',
            subText: 'Who deserves more attention?',
            placeholder: 'Who is waiting to be seen?...',
          },
          {
            question: "What capability or potential do they have that you haven't acknowledged?",
            subText: "What do they bring that you've overlooked?",
            placeholder: 'What potential have you missed?...',
          },
          {
            question: 'How will you show them that you see them?',
            subText: "What's one concrete action?",
            placeholder: "What will you do to demonstrate your belief in them?...",
          },
        ],
      },
    ],

    // ── Scene content ────────────────────────────────────────────────────────
    scenes: [
      // ═══════════════════════════════════════════════════════════════════════
      // ACT 1 — THE MIRROR (Hansei)
      // ═══════════════════════════════════════════════════════════════════════
      { type: 'act', label: 'Act 1 — The Mirror', actNumber: 1 },
      {
        type: 'narrator',
        text: 'In the Introduction, you watched Sarah Chen\'s floor through Kenji Tanaka\'s eyes.',
      },
      {
        type: 'narrator',
        text: 'You saw what she could not: a team that had learned not to try without her. Operators waiting for her answers. Marek solving problems alone while his team watched. Her visual board written only in her handwriting.',
      },
      {
        type: 'narrator',
        text: 'When Kenji asked — "Why does your team need you to be present for things to work?" — Sarah had no honest answer. That silence was the beginning.',
      },
      {
        type: 'narrator',
        text: 'That evening. Sarah sits at home with a blank notebook. Kenji\'s question still echoes.',
      },
      {
        type: 'sarah',
        text: '"I saw myself today on that floor. Not the version I tell myself about — the one who trains people well and solves problems. I saw the version that does not let anyone try without me. The version that says yes to everything because I am the only one who can. The version my team has learned to wait for."',
      },
      {
        type: 'sarah',
        text: '"Marek solving that problem alone while his team watched. The operators stopping their work. The board with my handwriting. These are not problems I created because I am strong. They are problems I created because I have made myself indispensable."',
      },
      {
        type: 'sarah',
        text: '"How did this happen? It started well. Eight years ago, I inherited a struggling line. I worked hard. I learned everything. I solved the problems. And it worked. The numbers improved. People noticed. I got promoted."',
      },
      {
        type: 'sarah',
        text: '"But somewhere along the way, I stopped developing people. I started replacing them. When a problem came up, I solved it. Faster, better, than anyone else could. And my team learned: do not try. Wait for Sarah."',
      },
      {
        type: 'sarah',
        text: '"I do not blame them. I taught them this."',
      },
      {
        type: 'narrator',
        text: 'She pauses. She writes something, then crosses it out.',
      },
      {
        type: 'sarah',
        text: '"Kenji did not tell me I was wrong. He just asked me to see it. And I can. So clearly, now, I cannot unsee it."',
      },
      {
        type: 'sarah',
        text: '"This is Hansei. Not guilt. Not shame. Just clear seeing. And the commitment to do better."',
      },
      {
        type: 'sarah',
        text: '"Tomorrow I have to go back to that floor. And I have to do something I have never done. I have to stop. But I do not know how."',
      },
      {
        type: 'narrator',
        text: 'She closes the notebook.',
      },

      // ═══════════════════════════════════════════════════════════════════════
      // ACT 2 — STEPPING BACK (Humility)
      // ═══════════════════════════════════════════════════════════════════════
      { type: 'act', label: 'Act 2 — Stepping Back', actNumber: 2 },
      { type: 'act', label: '— The Return' },
      {
        type: 'narrator',
        text: 'Thursday morning. Kenji arrives at 8:00 AM. Sarah is waiting.',
      },
      { type: 'sarah', text: 'I have been thinking about your question all week.' },
      { type: 'kenji', text: 'And?' },
      { type: 'sarah', text: 'And I think I know why they need me. Because I made them need me.' },
      {
        type: 'narrator',
        text: 'She says this simply. No defensiveness.',
      },
      { type: 'kenji', text: 'Yes. And?' },
      { type: 'sarah', text: 'And I do not know how to stop.' },
      { type: 'kenji', text: 'You do know. You are just afraid.' },
      {
        type: 'narrator',
        text: 'He says this as a fact, not criticism.',
      },
      {
        type: 'kenji',
        text: 'You are afraid that if you step back, things will fail. You are afraid that you will be shown to be less necessary than you believe. You are afraid that your team will blame you for making their jobs harder.',
      },
      { type: 'sarah', text: 'All of those things.' },
      { type: 'kenji', text: 'Good. That is honest. That is Hansei.' },
      {
        type: 'narrator',
        text: 'He opens his notebook for the first time.',
      },
      { type: 'kenji', text: 'I want to give you an assignment. It will be uncomfortable.' },
      { type: 'sarah', text: 'What is it?' },
      {
        type: 'kenji',
        text: 'For the next three days, you will not solve any problems. You will observe them. You will ask questions. But you will not fix anything.',
      },
      { type: 'sarah', text: 'Three days? That\'s —' },
      { type: 'kenji', text: 'Impossible? Yes. That is why you will do it.' },

      { type: 'act', label: '— Day One' },
      {
        type: 'narrator',
        text: '8:30 AM. A quality issue on Line 2. An operator comes to find Sarah. She is in a meeting. He waits.',
      },
      {
        type: 'narrator',
        text: 'When she emerges, he explains the issue. Her reflex is to go look. Diagnose. Solve. She feels the weight of it. The pull toward action. She stops. Breathes.',
      },
      {
        type: 'sarah',
        text: 'Before I look at it, I want to know: if I were not here, how would you solve this?',
      },
      {
        type: 'narrator',
        text: 'The operator blinks. "I... we would... probably ask Marek. Or maybe check the manual."',
      },
      {
        type: 'sarah',
        text: 'Then why don\'t you do that now? Do not solve it for me. Solve it for the line. I am going back to my meeting. I trust you.',
      },
      {
        type: 'narrator',
        text: 'She walks away. She spends the next hour in her meeting feeling physically uncomfortable. Part of her believes the line has stopped. The problem has become a crisis. She has made a terrible mistake.',
      },
      {
        type: 'narrator',
        text: 'At 11:00 AM, she checks. The line is running. The operator and Marek solved it together. It took them longer than it would have taken Sarah. But they solved it.',
      },
      {
        type: 'narrator',
        text: 'Sarah sees something shift: Marek was not just solving a problem. He was leading.',
      },

      { type: 'act', label: '— Day Two' },
      {
        type: 'narrator',
        text: 'A scheduling conflict. Two people are assigned to the same station. Someone brings it to Sarah.',
      },
      {
        type: 'narrator',
        text: 'Her old move: solve it. Reassign someone. Done in ninety seconds. Her new move: ask.',
      },
      {
        type: 'sarah',
        text: 'This is your schedule. This is your station. How do you solve this?',
      },
      {
        type: 'narrator',
        text: 'The two people look at each other. Neither expects to have a voice.',
      },
      {
        type: 'narrator',
        text: 'Worker: "We could... I could move to Line 3 tomorrow if that helps?" The other: "Or I could do the early shift instead of late?"',
      },
      {
        type: 'sarah',
        text: 'Then you have already solved it. Decide between yourselves which one feels right. Then update the board.',
      },
      {
        type: 'narrator',
        text: 'She walks away. They solve it. They talk to each other in a way they have not had to do in years. They make a decision together.',
      },
      {
        type: 'narrator',
        text: 'Sarah notices: they are quieter all afternoon. But not in a bad way. They are walking taller. Someone noticed they could solve something. Someone trusted them.',
      },

      { type: 'act', label: '— Day Three' },
      {
        type: 'narrator',
        text: 'By now, Sarah has not solved a single problem. She has asked dozens of questions.',
      },
      {
        type: 'sarah',
        text: '"How would you approach this?" "What would happen if you tried that?" "Who else should be in this conversation?" "What does the process say?" "What would you do if I were not here?"',
      },
      {
        type: 'narrator',
        text: 'By the afternoon, people stop coming to find her. They start solving things first. Then, if they need her input, they come with a proposal.',
      },
      {
        type: 'narrator',
        text: '"Sarah, we tried this and got here. Do you think we should do this next?" It is completely different. She is no longer the person with all the answers. She is the person asking all the questions.',
      },
      {
        type: 'narrator',
        text: 'By the end of the day, she is exhausted in a new way. Lighter. Less burdened.',
      },

      { type: 'act', label: '— The Debrief' },
      { type: 'narrator', text: 'Kenji arrives at 5:00 PM.' },
      { type: 'sarah', text: 'Three days. I broke it at four hours on day one.' },
      { type: 'kenji', text: 'And?' },
      {
        type: 'sarah',
        text: 'And I did not die. The line did not stop. People solved problems. It was slower than when I do it, but... it happened.',
      },
      { type: 'kenji', text: 'How did it feel?' },
      { type: 'narrator', text: 'Sarah thinks carefully.' },
      {
        type: 'sarah',
        text: 'Terrifying. Then... liberating. I realized I have been carrying something that was not mine to carry.',
      },
      {
        type: 'kenji',
        text: 'That is humility. Not the word. The practice. You stepped back so others could step forward. You accepted that your way is not the only way. You trusted your team.',
      },
      {
        type: 'sarah',
        text: 'But I did not do it perfectly. The solutions were not as elegant as mine would have been.',
      },
      {
        type: 'kenji',
        text: 'No. They were better. Because they were theirs. Because your team solved them, not Sarah.',
      },
      { type: 'narrator', text: 'He stands to leave.' },
      {
        type: 'kenji',
        text: 'Next week, I want you to have a conversation with each person on your floor. Not about work. Ask them: what opportunity have I been taking from you by solving everything myself?',
      },
      { type: 'sarah', text: 'They will not say that directly.' },
      {
        type: 'kenji',
        text: 'No. But they will hear the question. And they will begin to realize that you are giving them back something. Permission. Ownership. Respect.',
      },
      { type: 'sarah', text: 'And then what?' },
      {
        type: 'kenji',
        text: 'Then you will listen. Really listen. And you will mean it.' },

      { type: 'act', label: '— Sarah\'s Reflection' },
      {
        type: 'narrator',
        text: 'Sarah sits at her desk. Five names written on a piece of paper. Her five leaders. She realizes she does not really know what they want. She knows what they can do. But not what they want to become.',
      },
      {
        type: 'sarah',
        text: '"Humility is not about being weak or saying yes to everything. It is about stepping back so others can step forward."',
      },
      {
        type: 'sarah',
        text: '"This week I learned that the line does not stop when I stop. It moves. Different than before, but it moves. And my team moves with it."',
      },
      {
        type: 'sarah',
        text: '"I spent three days asking instead of telling. And I discovered: I have been preventing my team from becoming leaders. Not because they are not capable. Because I have taken away the space for them to try."',
      },
      {
        type: 'sarah',
        text: '"Kenji said something that sits with me: \'Your team solved problems. Not Sarah. That is better.\' He is right. I have spent eight years being proud of my solutions. But I should have been proud of my team\'s solutions."',
      },
      {
        type: 'sarah',
        text: '"This is what Humility means. It is inverted. The leader at the bottom, supporting from below. Not the hero at the top. I do not know if I can do this. But I am going to try."',
      },

      // ═══════════════════════════════════════════════════════════════════════
      // ACT 3 — REAL COMMITMENTS (Integrity)
      // ═══════════════════════════════════════════════════════════════════════
      { type: 'act', label: 'Act 3 — Real Commitments', actNumber: 3 },
      { type: 'act', label: '— The First Conversation: Marek' },
      {
        type: 'narrator',
        text: 'Monday afternoon. Sarah sits with Marek in a quiet corner of the floor.',
      },
      { type: 'sarah', text: 'I want to ask you something. And I want you to be honest.' },
      { type: 'narrator', text: 'Marek: "All right."' },
      {
        type: 'sarah',
        text: 'What opportunity have I been taking from you by doing everything myself?',
      },
      {
        type: 'narrator',
        text: 'Marek is careful. He has learned not to critique Sarah. "I... well. I have always wanted to run the quality process. The problem-solving methodology. But you always handled that."',
      },
      { type: 'sarah', text: 'Why do you think that was?' },
      { type: 'narrator', text: '"Because you are good at it."' },
      {
        type: 'sarah',
        text: 'That is one reason. But the real reason is: I did not trust anyone else to do it the way I would do it. And so I took that role from you. I took the chance for you to become the person who could do it.',
      },
      {
        type: 'narrator',
        text: 'She pauses. This is harder than it should be.',
      },
      {
        type: 'sarah',
        text: 'I am sorry. And I want something from you now.',
      },
      { type: 'narrator', text: '"What?" Marek asks.' },
      {
        type: 'sarah',
        text: 'I want you to take that role. Fully. Not under me. Not asking permission. Not with me as a safety net. Real ownership of the quality process.',
      },
      {
        type: 'narrator',
        text: 'Marek\'s face changes. Something shifts in him. "You mean it?"',
      },
      {
        type: 'sarah',
        text: 'I mean it. And I want you to know why: I see you. I see your capability. I believe in you. I have for a long time. I just did not show you that.',
      },
      {
        type: 'narrator',
        text: 'Marek is quiet for a moment. "I have waited eight years for that."',
      },
      { type: 'sarah', text: 'I know. And I am sorry.' },
      { type: 'narrator', text: '"What do you need from me?" Marek asks.' },
      {
        type: 'sarah',
        text: 'Honesty. If I slip back into old habits, tell me. If you need support, ask. If you make mistakes, own them. And teach your team the way you wish I had taught you.',
      },
      { type: 'narrator', text: 'They sit with that for a moment.' },

      { type: 'act', label: '— The Second Conversation: Elena' },
      { type: 'narrator', text: 'Tuesday afternoon. Elena is the training specialist.' },
      {
        type: 'sarah',
        text: 'What opportunity have I been taking from you?',
      },
      {
        type: 'narrator',
        text: '"I want to develop new people. But you always train them. You say it is because I do not have time, but... I think it is because you do not trust me to do it the right way."',
      },
      {
        type: 'sarah',
        text: 'You are right. And I made a commitment that I did not keep. I promised you would have that role. But I kept taking it back.',
      },
      { type: 'narrator', text: 'She looks directly at Elena.' },
      {
        type: 'sarah',
        text: 'Starting Monday, you train all new hires. I will not step in. I trust you. And I believe in you.',
      },
      { type: 'narrator', text: '"Even if I make mistakes?" Elena asks.' },
      {
        type: 'sarah',
        text: 'Even if you make mistakes. Especially if you make mistakes. That is how you learn.',
      },
      {
        type: 'narrator',
        text: 'Elena\'s eyes water. "Thank you."',
      },
      {
        type: 'sarah',
        text: 'Do not thank me. Just keep the commitment I am making to you. Because I am going to try very hard to keep mine.',
      },

      { type: 'act', label: '— The Remaining Conversations' },
      {
        type: 'narrator',
        text: 'Sarah has similar conversations with Thomas (scheduling), Yuki (inventory), and Ahmed (team representation in meetings).',
      },
      {
        type: 'narrator',
        text: 'Each one reveals what she has been taking from them. Each one receives a real commitment and a real acknowledgment of their capability.',
      },
      {
        type: 'narrator',
        text: 'It is exhausting. It is humbling. It is necessary.',
      },

      { type: 'act', label: '— Kenji\'s Visit' },
      { type: 'narrator', text: 'Thursday. Kenji arrives.' },
      { type: 'kenji', text: 'You have done the conversations?' },
      {
        type: 'sarah',
        text: 'Yes. And I made commitments. Marek runs the quality process now. Elena trains the new people. Thomas owns the schedule. Yuki manages inventory. Ahmed represents the team in senior meetings.',
      },
      { type: 'kenji', text: 'And you?' },
      { type: 'sarah', text: 'I check in. I ask questions. I remove obstacles.' },
      { type: 'kenji', text: 'This is good. But I will ask you something difficult.' },
      { type: 'sarah', text: 'All right.' },
      { type: 'kenji', text: 'Can you keep these commitments?' },
      {
        type: 'narrator',
        text: 'Sarah does not answer immediately. She knows what Kenji is asking.',
      },
      {
        type: 'sarah',
        text: 'I do not know. I want to. But I have made promises to my team before. And I have broken them.',
      },
      {
        type: 'kenji',
        text: 'Then you have a choice. You can make new promises you believe in. Or you can make fewer promises and keep them all.',
      },
      { type: 'sarah', text: 'What do you mean?' },
      {
        type: 'kenji',
        text: 'You told your team they own their roles now. But you are still the final approval on everything. You are still the safety net. That is not really ownership. That is permission to try while you watch.',
      },
      { type: 'sarah', text: 'If I give them real authority, there will be mistakes.' },
      { type: 'kenji', text: 'Yes. And you will learn something: mistakes are how people develop.' },
      { type: 'sarah', text: 'What if the mistakes are big?' },
      {
        type: 'kenji',
        text: 'Then you will have learned that your team needed more coaching before more authority. And you will adjust. That is Integrity. Not perfect promises. Real ones.',
      },
      { type: 'narrator', text: 'He stands.' },
      {
        type: 'kenji',
        text: 'Next week, I want you to tell your team something. Not in a meeting. One on one. Tell them that you have made some commitments to them. And ask them: do you believe I will keep them?',
      },
      { type: 'sarah', text: 'What if they say no?' },
      {
        type: 'kenji',
        text: 'Then you will know what you have to rebuild. Trust is not built in big gestures. It is built in small, repeated actions. It is built when you do what you say you will do. Every time. Even when it is hard.',
      },

      { type: 'act', label: '— Sarah\'s Reflection' },
      { type: 'narrator', text: 'Sarah sits at her desk. She has been sitting here for hours.' },
      {
        type: 'sarah',
        text: '"I made commitments this week. Real ones. Not easy promises. Real ones. I told Marek: You own the quality process. I will ask before I act. And I will do that, even when the pressure comes."',
      },
      {
        type: 'sarah',
        text: '"I told Elena: You train the new people now. I will not step in. And I mean it. I told Thomas: Schedule is yours. I trust you."',
      },
      {
        type: 'sarah',
        text: '"And here is what scared me most: I told them all, \'I have broken promises before. I am trying not to. But if I fail, I want you to tell me.\'"',
      },
      {
        type: 'sarah',
        text: '"They did not believe me immediately. I could see it in their faces. Eight years of learning that Sarah solves everything is hard to unlearn in a moment."',
      },
      {
        type: 'sarah',
        text: '"But I realized: Trust is not built in promises. It is built in follow-through. Day after day. Keeping the small commitments so the big ones mean something."',
      },
      {
        type: 'sarah',
        text: '"Kenji asked me: Can you keep these commitments? And I did not say yes. I said: I do not know. But I am going to try. That is more honest than any yes I have ever said."',
      },

      // ═══════════════════════════════════════════════════════════════════════
      // ACT 4 — SEEING PEOPLE (Respect)
      // ═══════════════════════════════════════════════════════════════════════
      { type: 'act', label: 'Act 4 — Seeing People', actNumber: 4 },
      { type: 'act', label: '— Preparing' },
      { type: 'narrator', text: 'Monday morning. Sarah sits with her notebook.' },
      {
        type: 'narrator',
        text: 'Kenji told her: "Have a respect conversation. Tell someone what you see in them. Tell them you believe in their capability."',
      },
      {
        type: 'narrator',
        text: 'It sounds simple. But it terrifies her.',
      },
      {
        type: 'narrator',
        text: 'What if it sounds false? What if she says it wrong? What if it makes things awkward?',
      },
      {
        type: 'narrator',
        text: 'She writes out what she wants to say. Reads it. It sounds stilted. She tears it up. She tries again. Still wrong. Again. Better.',
      },
      {
        type: 'narrator',
        text: 'By Monday afternoon, she has nothing written. Just a feeling: I need to say something true.',
      },

      { type: 'act', label: '— The Conversation with Marek' },
      { type: 'narrator', text: 'Friday afternoon. Sarah sits with Marek in a quiet corner of the floor.' },
      { type: 'sarah', text: 'I want to talk about something different today.' },
      { type: 'narrator', text: '"All right."' },
      {
        type: 'sarah',
        text: 'When I was not solving every problem, I saw something. I saw you step into the quality role. I saw you not just fix things, but teach people how to fix them. I saw you lead without needing a title to do it.',
      },
      { type: 'narrator', text: '"I was just doing my job."' },
      {
        type: 'sarah',
        text: 'No. You were doing more than that. You were doing the job of someone who cares about people learning, not just about problems being solved.',
      },
      {
        type: 'narrator',
        text: 'She pauses. She is not comfortable with vulnerability. But she continues.',
      },
      {
        type: 'sarah',
        text: 'For eight years, I have been preventing you from doing that. Not because I did not see your capability. Because I was too afraid to let anyone else be good at what I thought was my job.',
      },
      { type: 'narrator', text: 'She looks at him directly.' },
      {
        type: 'sarah',
        text: 'I am sorry. And I want you to know: I see you. I see your capability. I believe in you.',
      },
      { type: 'narrator', text: 'Marek is quiet. His eyes are watery. "I have waited eight years for that."',
      },
      { type: 'sarah', text: 'I know. And I am sorry it took me this long.' },
      { type: 'narrator', text: '"What do you need from me?" Marek asks.' },
      {
        type: 'sarah',
        text: 'Honesty. If I slip back into old habits, tell me. If you need support, ask. And teach your team the way you wish I had taught you.',
      },

      { type: 'act', label: '— The Conversations with Others' },
      {
        type: 'narrator',
        text: 'Sarah has variations of this conversation with each of her five leaders. Not exactly the same words. But the same message.',
      },
      {
        type: 'sarah',
        text: 'I see you. I believe in you. I am creating conditions for you to lead.',
      },
      {
        type: 'narrator',
        text: 'Elena hears it. Thomas hears it. Yuki hears it. Ahmed hears it.',
      },
      {
        type: 'narrator',
        text: 'These are hard conversations. Some people cry. Some are skeptical. They have learned not to trust Sarah\'s words. But by the end of each conversation, something shifts.',
      },
      {
        type: 'narrator',
        text: 'As if they have been carrying something unspoken and now, finally, it has been said out loud.',
      },

      { type: 'act', label: '— Kenji\'s Final Visit' },
      { type: 'narrator', text: 'Thursday. Kenji arrives for the last time.' },
      { type: 'kenji', text: 'Tell me about this week.' },
      {
        type: 'sarah',
        text: 'I had conversations with my team. I told them I saw their capability. I told them I believed in them.',
      },
      { type: 'kenji', text: 'And?' },
      {
        type: 'sarah',
        text: 'And it was the most vulnerable I have been in a very long time. I felt like I was admitting a kind of failure.',
      },
      { type: 'kenji', text: 'What failure?' },
      {
        type: 'sarah',
        text: 'That I have known all along what people are capable of. But I chose not to develop them. I chose to keep them small so I could keep being important.',
      },
      { type: 'kenji', text: 'That is Hansei. Honest self-reflection.' },
      { type: 'sarah', text: 'But I also made a commitment this week. A real one. That I would step back and let them lead.' },
      { type: 'kenji', text: 'That is Integrity.' },
      {
        type: 'sarah',
        text: 'And I told them I believed in them. That I saw something in them worth developing.',
      },
      { type: 'kenji', text: 'That is Respect.' },
      {
        type: 'sarah',
        text: 'And I did all of it by stepping back. By not having the answers. By admitting I needed them.',
      },
      { type: 'kenji', text: 'That is Humility.' },
      {
        type: 'narrator',
        text: 'He smiles. It is the first time Sarah has seen him smile.',
      },
      {
        type: 'kenji',
        text: 'You have learned the four habits. Not perfectly. But really. Do you understand now why we begin with Leading Self?',
      },
      {
        type: 'sarah',
        text: 'Because nothing else works if this does not work first. I cannot ask my team to be vulnerable if I am not. I cannot ask them to lead if I am busy proving I am the strongest. I cannot ask them to be honest if I am pretending everything is fine.',
      },
      { type: 'kenji', text: 'Yes. This is where transformation begins. Here. Inside you. The change you want to see in your team must first exist in you.',
      },
      { type: 'narrator', text: 'He picks up his notebook. Stands.' },
      { type: 'kenji', text: 'I will not be coming back on Thursdays.' },
      { type: 'sarah', text: 'Why not?' },
      {
        type: 'kenji',
        text: 'Because you do not need me to. You need to practice. You need to discover what happens when you stay committed to these habits. When the pressure comes. When you are tired. When it would be easier to go back to solving everything yourself.',
      },
      { type: 'sarah', text: 'What if I fail?' },
      {
        type: 'kenji',
        text: 'Then you practice Hansei. You look at what happened. You understand it. You commit to trying again.',
      },
      { type: 'sarah', text: 'And what about you?' },
      {
        type: 'kenji',
        text: 'I will watch from a distance. And on Week 8, I will come back. Not to teach you. To see what you have built.',
      },
      { type: 'narrator', text: 'He walks to the door. Then stops.' },
      {
        type: 'kenji',
        text: 'You asked me at the beginning: what do you want me to do? And I said: nothing. Just look honestly at what you have built. You have done that. You have looked. And now you are building something different. That is everything.',
      },
      { type: 'narrator', text: 'He leaves.' },
      {
        type: 'narrator',
        text: 'Sarah stands alone on the empty floor. It is 5:30 PM. Nobody is waiting for her to solve something. They are solving things. Together.',
      },

      { type: 'act', label: '— Sarah\'s Final Reflection' },
      { type: 'narrator', text: 'Sarah writes the final entry of this month.' },
      {
        type: 'sarah',
        text: '"Four weeks ago, I had an answer for everything. I could solve any problem faster than anyone else. My team depended on me completely. I told myself this was strength. This week I realized it was the opposite."',
      },
      {
        type: 'sarah',
        text: '"HANSEI — Looking honestly at what I built. It was not a team. It was a dependency. I created it by solving everything myself. I did not do it to hurt them. I did it because I thought that was what a leader does. But I was wrong."',
      },
      {
        type: 'sarah',
        text: '"HUMILITY — Stepping back. Asking questions instead of giving answers. Letting people fail and learn instead of protecting them from failure. This terrified me. But it also liberated them. And me."',
      },
      {
        type: 'sarah',
        text: '"INTEGRITY — Making real promises and keeping them. I promised my team they would own their roles. And this week, despite the pressure, despite the temptation to slip back, I kept that promise. Every single time."',
      },
      {
        type: 'sarah',
        text: '"RESPECT — Telling people what I see in them. Not as a gesture, but as a real acknowledgment of their capability. I told Marek I believed in him. And I meant it. And I saw something shift in him. Permission. Ownership."',
      },
      {
        type: 'sarah',
        text: '"Four weeks. Four habits. Not perfect practice. Real practice. And now I understand why Kenji said we begin with Leading Self. Because I cannot ask my team to be vulnerable if I am not. I cannot ask them to grow if I am protecting them from failure."',
      },
      {
        type: 'sarah',
        text: '"The change I want to see in my team must first exist in me. I am not there yet. But I am trying. Day by day. Commitment by commitment. And maybe that is enough."',
      },
    ],

    // ── End-of-module reflection questions ──────────────────────────────────
    reflectionQuestions: [
      'Which of the four habits does Sarah struggle with most — Hansei, Humility, Integrity, or Respect? What makes that one the hardest for her? And which one is hardest for YOU?',
      'In Week 1, Sarah could not answer Kenji\'s question: "Why does your team need you?" What would YOUR team say if someone asked the same question about you?',
      'In Week 3, Sarah makes a distinction: "I promised my team these things before, but I broke those promises." What commitments have YOU made to your team that you are struggling to keep? Why?',
      'In Week 4, Sarah tells Marek: "I have been preventing you from doing that. Not because I did not see your capability. Because I was too afraid." What is ONE thing you are afraid to let your team do?',
      'What is the difference between Sarah\'s "strong leadership" at the beginning and her "strong leadership" at the end? Which version is actually stronger?',
    ],

    stopAndThinkPrompts: [
      'When did you last choose comfort over growth?',
      'What does your worst leadership behavior look like — and what triggers it?',
      'What would change if you led more from your values and less from habit?',
      'Where on your floor or in your team are people waiting for permission to try?',
    ],

    journalPrompt: 'Imagine it is Week 1 for you. Someone asks you the same question Kenji asked Sarah: "When you are not present, what actually happens in your area?" Write your honest answer — not the answer you would give in an interview. The real answer. What does your team actually do? What have you taught them to depend on you for? Then ask yourself: what is one small commitment you can make this week that you can actually keep?',
  },

  'leading-tribe': {
    title: 'The Team She Never Built',
    subtitle: 'Week 3: The Tribe',
    moduleLabel: 'Leading the Tribe',
    moduleId: 'leading-tribe',
    journalEntryType: 'genba-moment',
    teaser: 'Sarah changed. Her team did not notice. Kenji explains why.',

    scenes: [

      // ═══════════════════════════════════════════════════════════════════════
      // ACT 1 — THE BOARD STILL BELONGS TO NO ONE (Visual Management)
      // ═══════════════════════════════════════════════════════════════════════
      { type: 'act', label: 'Act 1 — The Board', actNumber: 1 },

      {
        type: 'narrator',
        text: 'Three weeks have passed since Kenji left Sarah with the four Leading Self habits. She has been practising — unevenly, honestly, trying.',
      },
      {
        type: 'narrator',
        text: 'She has stopped solving problems for people. She has started asking questions. She has told Marek what she sees in him, and she meant it. She has made three promises she has kept.',
      },
      {
        type: 'narrator',
        text: 'This morning she arrives at 6:50 AM. The visual board is the first thing she sees.',
      },
      {
        type: 'narrator',
        text: 'Last Tuesday\'s numbers are still on it. No one has updated it since she updated it herself on Wednesday evening. The column on the right — the one she assigned to Team Leader Ewa three weeks ago — has been blank for five days.',
      },
      {
        type: 'narrator',
        text: 'The 07:00 team huddle begins. Six people gather in front of the board. Sarah has stopped presenting the numbers herself. She waits. A silence gathers.',
      },
      {
        type: 'sarah',
        text: 'Ewa — do you want to start with your column?',
      },
      {
        type: 'narrator',
        text: 'Ewa looks at the board. Then at her phone. She names three numbers from memory. She does not write them up. Nobody else does either. The numbers hang in the air and disappear.',
      },
      {
        type: 'narrator',
        text: 'The huddle ends in four minutes. No problem was raised. Nobody looked at the board after the first thirty seconds.',
      },
      {
        type: 'narrator',
        text: 'Sarah stands in front of it alone. Something is wrong. She changed — she genuinely changed — and yet the board still belongs to no one. The team is still waiting. For what, exactly, she does not know.',
      },

      { type: 'act', label: '— Kenji Returns' },

      {
        type: 'narrator',
        text: 'Kenji arrives at 8:00 AM. He does not come to Sarah\'s office. He goes directly to the floor. He stands in front of the visual board for a long time. He does not touch it. He counts the columns. He reads the numbers. He reads the dates.',
      },
      {
        type: 'narrator',
        text: 'When Sarah finds him, he is still looking at the board. She waits beside him. He does not turn.',
      },
      {
        type: 'kenji',
        text: 'Who owns this board?',
      },
      {
        type: 'sarah',
        text: 'Each column has an owner. I assigned them three weeks ago.',
      },
      {
        type: 'narrator',
        text: 'Kenji turns and looks at her.',
      },
      {
        type: 'kenji',
        text: 'I did not ask who you assigned. I asked who owns it.',
      },
      {
        type: 'narrator',
        text: 'Sarah looks at the board. The blank column. The five-day-old numbers. The sticky note in the bottom corner with her handwriting — a reminder she put there herself last week because she did not trust that anyone would notice.',
      },
      {
        type: 'sarah',
        text: 'No one owns it. Not really.',
      },
      {
        type: 'kenji',
        text: 'A board that belongs to the manager is a report. A board that belongs to the team is a tool. You assigned the columns. But you did not transfer the ownership.',
      },
      {
        type: 'sarah',
        text: 'What is the difference?',
      },
      {
        type: 'kenji',
        text: 'When the board is wrong, does Ewa feel it? Does it trouble her in the way that a problem in her own area troubles her?',
      },
      {
        type: 'narrator',
        text: 'Sarah does not answer immediately. She thinks about Ewa at the huddle. The numbers named from memory without being written down. The absence of urgency.',
      },
      {
        type: 'sarah',
        text: 'No. She feels like she is doing me a favour.',
      },
      {
        type: 'kenji',
        text: 'Yes. Because it is still your board. You changed how you interact with it. But the board still belongs to you. And what belongs to the leader is maintained by the leader, reported to the leader, and forgotten by everyone else the moment they walk away from it.',
      },
      {
        type: 'narrator',
        text: 'He begins to walk the floor slowly. Sarah follows.',
      },

      { type: 'act', label: '— The 180-Second Test' },

      {
        type: 'kenji',
        text: 'There is a principle I use. I call it the 180-second test. Any visitor — any person who does not know this floor — should be able to stand in front of that board for three minutes and understand: what happened here today, what goal are we aiming for tomorrow, what has been the trend over the past two weeks, and what problem is currently being addressed.',
      },
      {
        type: 'sarah',
        text: 'Can they do that from our board?',
      },
      {
        type: 'kenji',
        text: 'What do you think?',
      },
      {
        type: 'narrator',
        text: 'Sarah thinks of the board. The blank column. Last Tuesday\'s numbers. The sticky note with her handwriting.',
      },
      {
        type: 'sarah',
        text: 'No. They could not.',
      },
      {
        type: 'kenji',
        text: 'The board is not a display. It is a conversation. Every morning, for five minutes, your team should stand in front of it and have an honest conversation about what is actually happening on this floor. Not what is comfortable to say. What is true. A problem should be raised at every huddle — not because something goes wrong every day, but because the board exists to surface what is not yet visible. If every huddle ends smoothly, the board is not doing its work.',
      },
      {
        type: 'sarah',
        text: 'And if no one raises a problem?',
      },
      {
        type: 'kenji',
        text: 'Then you ask: what are we not saying? And then you wait. The silence after that question is the most important moment of the huddle.',
      },

      { type: 'act', label: '— Sarah\'s Reflection on Habit 5' },

      {
        type: 'narrator',
        text: 'That evening, Sarah rewrites the board entirely. Not its content — its structure. Each column gets a name at the top. Not her name. The name of the person who owns it. She adds a row she has never had before: "Problem raised today." One box. Every morning, something goes in it. If the team cannot find something, she will ask.',
      },
      {
        type: 'sarah',
        text: '"The board was mine. I thought I had shared it by handing out columns. But sharing a column is not the same as transferring ownership. Ownership is when the board matters to you. When it feels wrong if it is blank. When you feel the responsibility of it the way I felt the responsibility of the whole thing."',
      },
      {
        type: 'sarah',
        text: '"Visual Management is not about the board. It is about who the board belongs to. And right now, it belongs to me. I need to change that — not by stepping away, but by making it matter to each of them."',
      },


      // ═══════════════════════════════════════════════════════════════════════
      // ACT 2 — THE LANTERN (Building the Tribe)
      // ═══════════════════════════════════════════════════════════════════════
      { type: 'act', label: 'Act 2 — The Lantern', actNumber: 2 },

      {
        type: 'narrator',
        text: 'Thursday. Kenji arrives again. He does not go to the board this time. He asks Sarah a question before they leave her office.',
      },
      {
        type: 'kenji',
        text: 'If you were not here next week — if I walked onto this floor and asked your five team leaders what they are all working toward — what would each of them say?',
      },
      {
        type: 'narrator',
        text: 'Sarah starts to answer. She stops.',
      },
      {
        type: 'sarah',
        text: 'They would each say something different.',
      },
      {
        type: 'kenji',
        text: 'Yes. Each of them knows their own area. But do they know each other\'s? Do they know why all of it matters — together? Not as a policy statement. As a thing they actually feel when they come to work.',
      },
      {
        type: 'sarah',
        text: 'I am not sure they do.',
      },
      {
        type: 'kenji',
        text: 'Then you do not yet have a tribe. You have a group of capable individuals doing parallel jobs. That is not the same thing.',
      },

      { type: 'act', label: '— The Difference' },

      {
        type: 'narrator',
        text: 'They walk to the floor. Kenji pauses near a junction where Line 2 feeds into the packaging area. Team Leader Ewa is at Line 2. Team Leader Rafal is at packaging. They are fifteen metres apart. They have worked together for four years.',
      },
      {
        type: 'kenji',
        text: 'Does Ewa know what Rafal is struggling with this week?',
      },
      {
        type: 'sarah',
        text: 'I would not think so. Not unless I told her.',
      },
      {
        type: 'kenji',
        text: 'Does Rafal know what Ewa achieved yesterday?',
      },
      {
        type: 'sarah',
        text: 'No.',
      },
      {
        type: 'kenji',
        text: 'Four years. Fifteen metres. And they are strangers to each other\'s work.',
      },
      {
        type: 'narrator',
        text: 'He says this without judgment. As an observation. But it lands heavily.',
      },
      {
        type: 'kenji',
        text: 'There is a difference between a team and a tribe. A team shares a manager. A tribe shares a purpose. In a team, when something goes wrong at Line 2, Rafal is not affected — it is not his problem. In a tribe, when something goes wrong at Line 2, Rafal notices because it is his floor too.',
      },
      {
        type: 'sarah',
        text: 'How do you build that?',
      },
      {
        type: 'kenji',
        text: 'Not through a team-building event. Not through a workshop. Through hundreds of unremarkable daily moments that accumulate into trust.',
      },

      { type: 'act', label: '— Monozukuri, Hitozukuri, Kotozukuri' },

      {
        type: 'narrator',
        text: 'They sit together in the small meeting room beside the production floor. Kenji opens his notebook for only the second time Sarah has seen him do so.',
      },
      {
        type: 'kenji',
        text: 'There are three Japanese words I want you to hold onto. Monozukuri. Hitozukuri. Kotozukuri.',
      },
      {
        type: 'sarah',
        text: 'I know the first one. The craft of making things.',
      },
      {
        type: 'kenji',
        text: 'Yes. Monozukuri — the craft of making things. Not just producing. Crafting. With pride, with skill, with the desire to make it better than the last time. A tribe where Monozukuri is alive is one where people care about the quality of what they make — not just whether the number is green.',
      },
      {
        type: 'kenji',
        text: 'Hitozukuri — the craft of developing people. This is your job. Not HR\'s job. Not a training programme. Yours. Noticing what each person in your team is capable of — and creating the conditions for them to reach it. Daily. At the Genba.',
      },
      {
        type: 'sarah',
        text: 'And Kotozukuri?',
      },
      {
        type: 'kenji',
        text: 'The craft of creating meaning. Why does the work matter? Not the answer on the company poster. The honest answer. The one your team would give if you asked them privately, at the end of a difficult shift, why they came back today.',
      },
      {
        type: 'narrator',
        text: 'Sarah is quiet. She is thinking of five people. Ewa, Rafal, Marek, and the other two team leaders. She realises she has never asked any of them that question.',
      },
      {
        type: 'sarah',
        text: 'I do not know what they would say.',
      },
      {
        type: 'kenji',
        text: 'That is where you start. Not by telling them the answer. By asking them — and staying in the conversation long enough to hear the real one.',
      },

      { type: 'act', label: '— The Lantern' },

      {
        type: 'kenji',
        text: 'There is a story I read once about a craftsmen\'s workshop. Every craftsman was skilled. Every craftsman worked alone — at their own bench, with their own tools, proud of their own contribution. One day the master lit a single lantern in the centre of the room. He said nothing. He just placed it there.',
      },
      {
        type: 'kenji',
        text: 'The craftsmen began — slowly, without being asked — to orient themselves toward it. Not because they were instructed to. Because the light was there. Because it gave them something to share.',
      },
      {
        type: 'sarah',
        text: 'What is the lantern for us?',
      },
      {
        type: 'kenji',
        text: 'That is your question to answer. Not mine. But I will tell you this: a tribe must have a shared purpose. Without it, the light goes out. People arrive at work. But they do not truly arrive.',
      },
      {
        type: 'narrator',
        text: 'He stands.',
      },
      {
        type: 'kenji',
        text: 'This week, I want you to do something. Speak to each of your five team leaders — individually, informally, not in a meeting. Ask them one question: why do you think what we do here matters? Do not tell them the answer. Write down what each of them says.',
      },
      {
        type: 'sarah',
        text: 'And then?',
      },
      {
        type: 'kenji',
        text: 'Then you will know where your lantern is.',
      },

      { type: 'act', label: '— Sarah\'s Reflection on Habit 6' },

      {
        type: 'sarah',
        text: '"I have five team leaders. I know what each of them can do. I do not know what each of them wants to become. And I have never asked them why they think any of this matters."',
      },
      {
        type: 'sarah',
        text: '"Kenji said a tribe is not a team. A team shares a manager. A tribe shares a purpose. I have been their manager. I have not been their purpose. I do not think anyone has."',
      },
      {
        type: 'sarah',
        text: '"Kotozukuri. Creating meaning. I thought that was the company\'s job. I think it is mine. I think it happens in the small conversations, not in the strategy documents. I have been writing strategy documents. I have not been having the conversations."',
      },


      // ═══════════════════════════════════════════════════════════════════════
      // ACT 3 — TOMASZ (Mendoumi)
      // ═══════════════════════════════════════════════════════════════════════
      { type: 'act', label: 'Act 3 — Tomasz', actNumber: 3 },

      {
        type: 'narrator',
        text: 'The following week. Sarah has spoken to four of her five team leaders about the lantern question. The conversations were shorter than she expected, and richer than she expected. Marek said the work mattered because it was the best his team had ever run. Ewa said she had never really thought about it. Rafal said it mattered because people depended on them getting it right.',
      },
      {
        type: 'narrator',
        text: 'The fifth person is Tomasz. He is 41. He has been in the plant for fourteen years. For the last three months, his output numbers have been consistently two to three percent below target. Not dramatically. Just enough to notice.',
      },
      {
        type: 'narrator',
        text: 'Sarah has been meaning to have a conversation with Tomasz for six weeks. Each time something else has come first.',
      },
      {
        type: 'narrator',
        text: 'This morning she walks to his area before the huddle. She does not have a clipboard. She does not have his numbers.',
      },
      {
        type: 'sarah',
        text: 'Tomasz. Good morning.',
      },
      {
        type: 'narrator',
        text: 'He looks up. Slightly guarded. He has learned that when Sarah comes to see him without a clipboard, it either means nothing or it means something difficult.',
      },
      {
        type: 'sarah',
        text: 'I am not here about the numbers. I wanted to ask you something. How are you finding things at the moment?',
      },
      {
        type: 'narrator',
        text: 'A pause. He is waiting for the real question.',
      },
      {
        type: 'narrator',
        text: '"Fine. It is fine." He goes back to his work.',
      },
      {
        type: 'sarah',
        text: 'I noticed something recently. You used to be the first person to raise something at the huddle. You have been quieter lately. I wanted to check in.',
      },
      {
        type: 'narrator',
        text: 'He stops. He does not look at her immediately.',
      },
      {
        type: 'narrator',
        text: 'A long pause. Then: "My father is in hospital. Has been for five weeks. I am going there after every shift. I am not sleeping much."',
      },
      {
        type: 'narrator',
        text: 'He says this looking at his workstation. He does not look up. There is something in his posture that suggests this is the first time he has said it out loud at work. That he has been carrying it here, silently, every day for five weeks, because no one asked.',
      },
      {
        type: 'sarah',
        text: 'I did not know. I am sorry, Tomasz.',
      },
      {
        type: 'narrator',
        text: 'She says this simply. She does not immediately offer a solution. She does not ask about the numbers. She does not pull out her phone to send a message to HR.',
      },
      {
        type: 'sarah',
        text: 'Is there anything — practically — that would make this easier for you right now? Shift time, anything at all?',
      },
      {
        type: 'narrator',
        text: '"If I could leave thirty minutes early on Tuesdays and Wednesdays, I could get there before visiting hours close." He says this quietly, as if he expected the answer to be no before he finished the sentence.',
      },
      {
        type: 'sarah',
        text: 'Then we will make that work. I will speak to HR today.',
      },
      {
        type: 'narrator',
        text: 'He looks up at her for the first time in the conversation. Something has shifted in him. Not gratitude exactly — something more than that. Relief, perhaps, that someone finally saw him.',
      },

      { type: 'act', label: '— Kenji and the Question of Seeing' },

      {
        type: 'narrator',
        text: 'Kenji arrives that afternoon. Sarah tells him about Tomasz. She tells him the whole conversation — including the six weeks she had been meaning to go and somehow hadn\'t.',
      },
      {
        type: 'kenji',
        text: 'The people who never complain are often the ones carrying the most.',
      },
      {
        type: 'narrator',
        text: 'He says this without reproach. It is simply true.',
      },
      {
        type: 'sarah',
        text: 'I could see something was wrong in his numbers. I did not go to see him. I kept waiting for the right moment.',
      },
      {
        type: 'kenji',
        text: 'The right moment does not come. You make the moment. That is Mendoumi. It is not a scheduled conversation. It is the decision, made every morning on the floor, to actually see the people who are there.',
      },
      {
        type: 'sarah',
        text: 'His numbers were telling me something. I was reading them as a performance problem.',
      },
      {
        type: 'kenji',
        text: 'Numbers are a pointer. The person explains. A leader who reads the board in their office and decides what it means — without walking to the person behind the number — is managing data. Not people.',
      },
      {
        type: 'sarah',
        text: 'What do I do now? He has this situation, I have a team to run —',
      },
      {
        type: 'kenji',
        text: 'You already did it. You asked. You listened. You responded with something real. That is the entire practice. It does not require a programme or a policy. It requires the decision to see someone.',
      },

      { type: 'act', label: '— The Three Things Mendoumi Asks' },

      {
        type: 'kenji',
        text: 'Mendoumi asks three things of a leader. The first: solve the member\'s problem promptly. Not every problem — not the ones that build their capability to solve things themselves. But the practical obstacles. The things that are blocking them and costing them more than they cost you to remove.',
      },
      {
        type: 'kenji',
        text: 'The second: instil discipline — through your own example. Not through rules and enforcement. If you walk past a problem without stopping, you teach your team that problems can be walked past. Your behaviour is the standard.',
      },
      {
        type: 'kenji',
        text: 'The third: transfer skills. Do not hoard what you know. The leader who keeps knowledge to themselves becomes a bottleneck. Every time you teach someone something — really teach them, not just tell them — you are building the tribe.',
      },
      {
        type: 'sarah',
        text: 'And if you do all three?',
      },
      {
        type: 'kenji',
        text: 'Then something grows. Trust. And when trust exists between a leader and their people, the team begins to do more than they were asked. Not because they are told to. Because they want to.',
      },

      { type: 'act', label: '— Sarah\'s Reflection on Habit 7' },

      {
        type: 'sarah',
        text: '"Tomasz has been carrying his father\'s illness to work every single day for five weeks. He sat thirty minutes from my office. I managed his numbers. I did not see him."',
      },
      {
        type: 'sarah',
        text: '"Mendoumi is not a pastoral care programme. It is a daily decision. Do I see the person in front of me — or the output figure beside their name? For five weeks, I chose the figure."',
      },
      {
        type: 'sarah',
        text: '"What Kenji said sits with me: the right moment does not come. You make it. I have been waiting for the right moment to have dozens of conversations on this floor. There is no right moment. There is only this one."',
      },
      {
        type: 'sarah',
        text: '"I said I would speak to HR about Tomasz\'s hours. I did it within two hours. That is Integrity. That is also Mendoumi. These habits are not separate — they hold each other up."',
      },


      // ═══════════════════════════════════════════════════════════════════════
      // ACT 4 — THE FIRST PUBLIC MOMENT (Celebrating)
      // ═══════════════════════════════════════════════════════════════════════
      { type: 'act', label: 'Act 4 — The First Public Moment', actNumber: 4 },

      {
        type: 'narrator',
        text: 'Two days later. The morning huddle. Sarah\'s new board structure is on its third day. The "Problem raised today" row has had something in it every morning. Today it was Ewa who raised it — a tooling issue on Line 2 she had noticed but not surfaced for two days because she was not sure if it was worth mentioning.',
      },
      {
        type: 'narrator',
        text: 'Sarah caught herself. Her instinct was to assess the problem and assign someone to fix it. She stopped.',
      },
      {
        type: 'sarah',
        text: 'Ewa, thank you for raising that. Before we decide what to do — what do you think the root cause is?',
      },
      {
        type: 'narrator',
        text: 'Ewa thinks. She names two possibilities. Rafal, standing beside her, adds a third. For thirty seconds, three people stand in front of the board having a conversation about a real problem. Not performing a report. Not waiting for Sarah\'s answer.',
      },
      {
        type: 'narrator',
        text: 'The huddle ends. People go back to their areas. Sarah stays for a moment. Something small but real just happened.',
      },

      { type: 'act', label: '— The Conversation with Kenji on Celebrating' },

      {
        type: 'narrator',
        text: 'That afternoon. Kenji and Sarah sit together. She tells him about the huddle. About Ewa raising the tooling issue. About Rafal contributing.',
      },
      {
        type: 'kenji',
        text: 'What did you do after the huddle?',
      },
      {
        type: 'sarah',
        text: 'I went back to my desk.',
      },
      {
        type: 'narrator',
        text: 'Kenji looks at her.',
      },
      {
        type: 'kenji',
        text: 'That is a missed moment.',
      },
      {
        type: 'sarah',
        text: 'It was a small thing. A routine huddle.',
      },
      {
        type: 'kenji',
        text: 'It was not a routine huddle. Ewa raised a problem — for the first time — in front of her peers. Rafal contributed without being asked. For perhaps the first time in months, something happened at that board that was not driven by you. And you walked away without naming it.',
      },
      {
        type: 'sarah',
        text: 'I did not want to make a big deal of something small.',
      },
      {
        type: 'kenji',
        text: 'That is the mistake every leader makes. The small things are not small. The first time someone raises a problem publicly — that is the moment your tribe begins to form. The first time two team leaders solve something together without being instructed to — that is a tribe moment. If you do not name it, it passes. And the person who did it does not know whether it was noticed or whether it mattered.',
      },

      { type: 'act', label: '— What Celebrating Is' },

      {
        type: 'kenji',
        text: 'Celebrating is not a party. It is not a certificate or an end-of-quarter announcement. It is the daily discipline of naming what worked — specifically, publicly, and soon after it happened.',
      },
      {
        type: 'sarah',
        text: 'How specifically?',
      },
      {
        type: 'kenji',
        text: 'Not "great work today, team." That means nothing. Something like: "Ewa, I want to name what you did this morning. You raised that tooling issue even though you were not sure it was worth mentioning. That is exactly the kind of leadership this team needs. Rafal, the fact that you added to it without being asked — that is a tribe working."',
      },
      {
        type: 'sarah',
        text: 'That feels... unusual. To say it like that in front of everyone.',
      },
      {
        type: 'kenji',
        text: 'Yes. Because most leaders say it privately, or not at all. But the tribe learns what the leader values by watching what the leader notices and chooses to name in front of everyone. If you name Ewa\'s courage once, publicly, she will do it again. And everyone else at that huddle will understand what the new standard looks like.',
      },
      {
        type: 'sarah',
        text: 'And if I celebrate too often — does it lose its meaning?',
      },
      {
        type: 'kenji',
        text: 'Generic celebration loses its meaning. Specific celebration does not. "Great work, team" means nothing by the tenth time. "Ewa, you did this specific thing and it mattered for this specific reason" — you could say that every day and it would not diminish. Because each time it is true.',
      },
      {
        type: 'narrator',
        text: 'He pauses.',
      },
      {
        type: 'kenji',
        text: 'At Toyota, we celebrated every day. Not the big wins. The small ones. Because every day is a celebration of coming together, of working through problems, of choosing to try again. We have very little time on this floor. We should appreciate what the people around us are doing, far more than we do.',
      },

      { type: 'act', label: '— The Next Morning' },

      {
        type: 'narrator',
        text: 'The following morning. Huddle. Sarah does something she has never done before in eight years as production manager.',
      },
      {
        type: 'narrator',
        text: 'After the board review, before anyone turns to leave, she speaks.',
      },
      {
        type: 'sarah',
        text: 'Before we go — I want to name something from yesterday. Ewa, you raised that tooling issue even when you were not certain it was the right thing to raise. That is exactly what this board is for. And Rafal, you added something without being asked. For thirty seconds yesterday, three of us stood here having an honest conversation about a real problem. I want you to know: I noticed it. And it mattered.',
      },
      {
        type: 'narrator',
        text: 'The floor is quiet for a moment. Ewa looks at the board. Rafal looks at his hands. Neither of them quite knows what to do with what has just happened. It is unusual. It is public. And it is true.',
      },
      {
        type: 'narrator',
        text: 'People go back to their areas. But something small has shifted. Not dramatically. Not with visible fanfare. Just a small change in the temperature of the room.',
      },
      {
        type: 'narrator',
        text: 'Tomasz, who has not said anything at a huddle in three weeks, looks up at Sarah as he passes. He says nothing. But he looks.',
      },

      { type: 'act', label: '— Kenji\'s Closing Visit' },

      {
        type: 'narrator',
        text: 'Friday afternoon. Kenji\'s last visit of this module. He and Sarah walk the floor together one final time.',
      },
      {
        type: 'narrator',
        text: 'The board has been updated. Every column. The "Problem raised today" row has something in it. A name — Rafal\'s — at the top of the middle column, in handwriting that is not Sarah\'s.',
      },
      {
        type: 'kenji',
        text: 'The board is different.',
      },
      {
        type: 'sarah',
        text: 'Yes.',
      },
      {
        type: 'kenji',
        text: 'Who updated Rafal\'s column this morning?',
      },
      {
        type: 'sarah',
        text: 'Rafal did. Before I arrived.',
      },
      {
        type: 'narrator',
        text: 'Kenji nods. He does not comment further. He does not need to.',
      },
      {
        type: 'narrator',
        text: 'They walk past Tomasz\'s area. He is training a younger operator — showing him something on the machine, pointing, stepping back to let the younger person try. Kenji watches for a moment.',
      },
      {
        type: 'kenji',
        text: 'How is his father?',
      },
      {
        type: 'sarah',
        text: 'Still in hospital. But he said this week was easier.',
      },
      {
        type: 'kenji',
        text: 'It was easier because someone saw him. That is all Mendoumi is. The decision to see.',
      },
      {
        type: 'narrator',
        text: 'They stop near the end of the floor. The morning light is coming through the high windows. The floor is running.',
      },
      {
        type: 'kenji',
        text: 'You have a team. You do not yet have a tribe. But you are building one. I can see it beginning.',
      },
      {
        type: 'sarah',
        text: 'What does a tribe feel like, when you have one?',
      },
      {
        type: 'kenji',
        text: 'Team Leader 3 calls Team Leader 5 at the start of their shift to say: we have a problem in Area B and you need to know about it. Not because the procedure requires it. Because the tribe requires it.',
      },
      {
        type: 'narrator',
        text: 'He picks up his notebook.',
      },
      {
        type: 'kenji',
        text: 'These four habits — the board, the tribe, the care, the celebration — they do not work separately. The board gives you shared visibility. The tribe gives that visibility meaning. Mendoumi ensures the people behind the numbers are seen. And Celebrating names what is worth sustaining. Remove any one of them and the others weaken.',
      },
      {
        type: 'sarah',
        text: 'And the next module?',
      },
      {
        type: 'kenji',
        text: 'Now you have a tribe beginning to form. The next question is: when a problem appears — a real one, a hard one — does the tribe solve it? Or does it wait?',
      },
      {
        type: 'narrator',
        text: 'He leaves the floor. Sarah watches him go.',
      },
      {
        type: 'narrator',
        text: 'She turns back to her team. Ewa is at the board. Rafal is talking to Marek — something has come up at the junction, the two of them are looking at it together, without waiting for her.',
      },
      {
        type: 'narrator',
        text: 'She stays where she is. She watches them solve it.',
      },

      { type: 'act', label: '— Sarah\'s Final Reflection' },

      {
        type: 'narrator',
        text: 'Sarah writes the final entry of this module.',
      },
      {
        type: 'sarah',
        text: '"Three weeks ago, my team was a group of capable people doing parallel jobs. This week, for the first time, two of them solved something together without being asked. For thirty seconds, at a board with their names on it, they had an honest conversation about a real problem. And I named it. Publicly. In front of everyone."',
      },
      {
        type: 'sarah',
        text: '"VISUAL MANAGEMENT — The board was mine. It felt shared because I had handed out columns. But a column is not ownership. Ownership is when the board feels wrong to you when it is blank. Rafal updated his column before I arrived this morning. That is ownership. That is what I was looking for."',
      },
      {
        type: 'sarah',
        text: '"BUILDING THE TRIBE — Ewa and Rafal have worked fifteen metres from each other for four years and did not know each other\'s struggles. I made them both capable. I did not make them a tribe. A tribe is not assigned. It is built — through purpose, through the daily habit of seeing each other\'s work as connected."',
      },
      {
        type: 'sarah',
        text: '"MENDOUMI — Tomasz was carrying his father\'s illness here every day for five weeks. His numbers were telling me something. I read them as a performance problem. He needed someone to see him. I spent five weeks looking at his column instead of looking at him."',
      },
      {
        type: 'sarah',
        text: '"CELEBRATING — I said "great work, team" and believed it was enough. It is not enough. Specific. Public. Soon after it happened. Ewa raised a problem. Rafal contributed. I named both things, in front of everyone, the next morning. Ewa looked at the board differently after that. I watched her do it."',
      },
      {
        type: 'sarah',
        text: '"Kenji said: you have a team. You do not yet have a tribe. But you are building one. He is right. I can feel the difference between what existed three weeks ago and what exists now. It is small. But it is real. And it is theirs — not mine."',
      },
    ],

    reflectionQuestions: [
      'In this chapter, Sarah\'s board was "shared" but not truly owned by anyone. What is the difference between assigning responsibility and transferring ownership? Where on your own floor have you assigned without transferring?',
      'Ewa and Rafal had worked fifteen metres from each other for four years without knowing each other\'s challenges. Who in your team are in the same position — capable, close, and strangers to each other\'s work? What would it take to change that?',
      'Tomasz carried his father\'s illness to work every day for five weeks. Nobody asked. When did you last notice that someone on your team was carrying something — before it became a visible problem?',
      'Sarah\'s first public celebration felt "unusual." Most leaders avoid this — it feels awkward, performative, excessive. And yet it changed something in the room. What holds YOU back from naming what worked, publicly and specifically, in front of your team?',
      'Kenji\'s final observation: "You have a team. You do not yet have a tribe." What does your honest answer to that look like right now?',
    ],

    stopAndThinkPrompts: [
      'Who on your team updated something — the board, a process, a plan — before you asked them to? When did that last happen?',
      'What would your team leaders say if someone asked them: why does what we do here matter?',
      'Who are you managing by their numbers this week that you have not actually spoken to?',
      'What happened on your floor this week that deserved to be named — and that you let pass without acknowledgment?',
    ],

    journalPrompt: 'Think of one person on your team who has been quieter than usual lately — or whose numbers have drifted without an obvious reason. When did you last speak to them? Not about their output. About them. If you cannot remember, that is your Genba Ikigai Moment for this week. Go and see them. Ask one genuine question. Not "is everything OK?" — a real question. Then write about what you learned — not what you expected to find, but what was actually there.',
  },

  'problem-solving': {
    title: 'Stop Solving, Start Coaching',
    subtitle: 'Week 4: The Problem-Solving Floor',
    moduleLabel: 'Leading Through Problem-Solving',
    moduleId: 'problem-solving',
    journalEntryType: 'genba-moment',
    teaser: 'A quality crisis on Line 3. Kenji says: "Do not touch it. Ask a question instead."',

    scenes: [

      // ═══════════════════════════════════════════════════════════════════════
      // ACT 1 — THE ALARM (Improving Flow)
      // ═══════════════════════════════════════════════════════════════════════
      { type: 'act', label: 'Act 1 — The Alarm', actNumber: 1 },

      {
        type: 'narrator',
        text: 'Four weeks since the tribe began to form. Rafal has updated his column three mornings in a row before Sarah arrived. Ewa raised two problems at the last huddle — one of which she also proposed the solution to. Tomasz\'s father is home from hospital. The board belongs to the team now, mostly.',
      },
      {
        type: 'narrator',
        text: 'This morning Sarah arrives to find Marek standing in the corridor outside her office. He is holding a batch report. His expression is the one she has learned to associate with numbers that cannot be explained by a simple cause.',
      },
      {
        type: 'sarah',
        text: 'What is it?',
      },
      {
        type: 'narrator',
        text: '"Defect rate on Line 3. It started climbing on Tuesday. It is at 6.2% this morning." He hands her the report.',
      },
      {
        type: 'narrator',
        text: 'Sarah reads it. 6.2% is more than three times the acceptable threshold. The line has been running for six hours. She does the calculation without meaning to: units affected, cost per unit, the customer delivery scheduled for Thursday.',
      },
      {
        type: 'sarah',
        text: 'Who is on Line 3?',
      },
      {
        type: 'narrator',
        text: '"Piotr."',
      },
      {
        type: 'narrator',
        text: 'She is already moving toward the floor. Marek follows. This is the part she is good at — reading a situation quickly, identifying the cause, making a decision before anyone else has finished forming the question. She has done it a hundred times. She knows Line 3 well. She has a hypothesis before she gets there.',
      },
      {
        type: 'narrator',
        text: 'She arrives at the line. Piotr is at his station. He is 26. He has been on Line 3 for seven months. He looks up when he sees her coming.',
      },
      {
        type: 'narrator',
        text: 'Sarah opens her mouth to begin.',
      },
      {
        type: 'narrator',
        text: 'Kenji is already there. She had not seen him. He is standing three metres back from the line, doing nothing. He has his arms folded. He is watching the machine cycle.',
      },
      {
        type: 'narrator',
        text: 'He does not look at Sarah when she arrives. He looks at the line.',
      },
      {
        type: 'kenji',
        text: 'Do not touch it.',
      },
      {
        type: 'narrator',
        text: 'She stops.',
      },
      {
        type: 'sarah',
        text: 'We have a 6% defect rate and a Thursday delivery —',
      },
      {
        type: 'kenji',
        text: 'I know. Do not touch it. Ask a question instead.',
      },
      {
        type: 'narrator',
        text: 'She looks at Piotr. He is watching both of them. Waiting.',
      },
      {
        type: 'narrator',
        text: 'She has the answer ready. She knows what caused this — or she thinks she does. The answer is right there, six inches from the surface, and it would take four words to say it and two minutes to implement. The Thursday delivery would be safe. Marek would relax. The board would go green again.',
      },
      {
        type: 'narrator',
        text: 'She looks at Kenji. He is still watching the machine. He is not going to help her.',
      },
      {
        type: 'sarah',
        text: 'Piotr. What do you see?',
      },
      {
        type: 'narrator',
        text: 'Piotr blinks. He had been waiting to receive an instruction. The question lands differently.',
      },
      {
        type: 'narrator',
        text: 'He looks at the line. Then at the output tray. Then at the machine. A pause.',
      },
      {
        type: 'narrator',
        text: '"The reject rate started around 10:00 on Tuesday. The machine runs the same. But the output is not the same."',
      },
      {
        type: 'sarah',
        text: 'What changed at 10:00 on Tuesday?',
      },
      {
        type: 'narrator',
        text: 'Another pause. Longer. Piotr frowns. He is actually thinking — not performing thought, actually doing it. Sarah can feel the difference.',
      },
      {
        type: 'narrator',
        text: '"We had a changeover at 09:45. New batch of material. Different supplier run."',
      },
      {
        type: 'narrator',
        text: 'Sarah almost says it. She catches herself.',
      },
      {
        type: 'sarah',
        text: 'What do you think that means?',
      },
      {
        type: 'narrator',
        text: '"If the material spec is the same but the reject rate changed — maybe it is not the machine. Maybe it is the material."',
      },
      {
        type: 'narrator',
        text: 'He says this slowly, as if he is surprised to hear it come out of his own mouth. As if he expected someone else to have said it already.',
      },
      {
        type: 'sarah',
        text: 'What would you check first?',
      },
      {
        type: 'narrator',
        text: '"The material certificate. To see if the batch tolerance matches what the line is set up for."',
      },
      {
        type: 'sarah',
        text: 'Go and check. Come back and tell me what you find.',
      },
      {
        type: 'narrator',
        text: 'Piotr goes. Sarah stands at the line. She does not follow him. The silence is not comfortable, but it is necessary. She has told him to go and find something. If she goes with him, she will take the investigation from him without meaning to.',
      },
      {
        type: 'narrator',
        text: 'Kenji comes to stand beside her. He still does not look at her.',
      },
      {
        type: 'kenji',
        text: 'What was your hypothesis when you walked in?',
      },
      {
        type: 'sarah',
        text: 'The machine settings. After a changeover they sometimes drift. I have seen it before.',
      },
      {
        type: 'kenji',
        text: 'Were you right?',
      },
      {
        type: 'sarah',
        text: 'I do not know yet.',
      },
      {
        type: 'kenji',
        text: 'That is the correct answer.',
      },

      { type: 'act', label: '— Piotr Returns' },

      {
        type: 'narrator',
        text: 'Eleven minutes later Piotr returns. He is holding a document and his expression has changed. He looks like a person who has found something.',
      },
      {
        type: 'narrator',
        text: '"The material certificate. The tolerance for tensile strength in this batch is 0.3% wider than the line specification allows. It is within the supplier\'s acceptable range — but it is outside ours. The machine is running to our spec. The material is not."',
      },
      {
        type: 'narrator',
        text: 'He says this carefully, precisely. He has not just found data — he has understood it.',
      },
      {
        type: 'sarah',
        text: 'What do you think we should do?',
      },
      {
        type: 'narrator',
        text: 'He pauses. This is the question he was not expecting. He has found the cause. He assumed someone else would provide the action.',
      },
      {
        type: 'narrator',
        text: '"Stop the line. Contact the supplier. Quarantine the batch." A beat. "And update the intake inspection checklist so this gets caught before it reaches the line."',
      },
      {
        type: 'narrator',
        text: 'He adds the last sentence almost as an afterthought. But it is the most important sentence he has said. He has seen not just the problem but its origin point.',
      },
      {
        type: 'sarah',
        text: 'That is exactly right. Can you lead that process this morning?',
      },
      {
        type: 'narrator',
        text: 'Piotr looks at her. A pause that lasts perhaps two seconds. Then: "Yes."',
      },
      {
        type: 'narrator',
        text: 'He goes. Sarah watches him pick up his phone and dial. She turns to Kenji.',
      },
      {
        type: 'sarah',
        text: 'I was going to send it back to the machine settings and adjust the tolerance parameters. That would have fixed nothing.',
      },
      {
        type: 'kenji',
        text: 'Yes.',
      },
      {
        type: 'sarah',
        text: 'He found it. And the intake checklist — I would not have suggested that. I would have been focused on the line.',
      },
      {
        type: 'kenji',
        text: 'Because you were ready to solve it. He was forced to understand it. There is a difference.',
      },

      { type: 'act', label: '— Sarah\'s Reflection on Habit 9' },

      {
        type: 'sarah',
        text: '"I arrived at Line 3 with a hypothesis and a plan. Six years of experience, right there, ready to deploy. It would have taken four minutes. The line would have kept running. And Piotr would have learned nothing — except that I solve the problems on his line."',
      },
      {
        type: 'sarah',
        text: '"The defect was not the machine. It was the material. I would not have found that — not this morning, not at that speed — because I was not looking. I already knew the answer. Piotr found it because he had to. Because no one gave it to him."',
      },
      {
        type: 'sarah',
        text: '"Kenji said: \'Do not touch it. Ask a question instead.\' I have been touching everything on this floor for eight years. I have been calling that leadership."',
      },


      // ═══════════════════════════════════════════════════════════════════════
      // ACT 2 — THE TWO WHEELS (Being a Problem-Solving Coach)
      // ═══════════════════════════════════════════════════════════════════════
      { type: 'act', label: 'Act 2 — The Two Wheels', actNumber: 2 },

      {
        type: 'narrator',
        text: 'That afternoon. The Line 3 situation is contained. Piotr has quarantined the batch, spoken to the supplier, and drafted an update to the intake checklist. The Thursday delivery will be met.',
      },
      {
        type: 'narrator',
        text: 'Kenji and Sarah sit together in the small meeting room. The afternoon light comes sideways through the high window.',
      },
      {
        type: 'kenji',
        text: 'How do you feel?',
      },
      {
        type: 'sarah',
        text: 'Slower than I want to. I kept wanting to say the answer.',
      },
      {
        type: 'kenji',
        text: 'Of course you did. You have been rewarded for saying the answer for eight years. The instinct does not disappear because you decide it should.',
      },
      {
        type: 'sarah',
        text: 'What stops it?',
      },
      {
        type: 'kenji',
        text: 'A different question. Every time a problem appears and the answer rises in you — you replace it with a question. Not any question. The right question. "What do you see?" It is almost always the right question. It sends the other person to the facts before the analysis.',
      },
      {
        type: 'sarah',
        text: 'And if they cannot see it? If they are too new, or the problem is too complex?',
      },
      {
        type: 'kenji',
        text: 'Then you narrow the frame. Not: "what do you see?" but "what do you see in the reject tray?" Not: "what do you think?" but "what are the two most likely causes?" You make the question answerable without making it answered.',
      },
      {
        type: 'narrator',
        text: 'He takes out his notebook. He draws two circles, side by side, connected at their centres by a short line — like two wheels on an axle. He writes one word in each circle.',
      },
      {
        type: 'kenji',
        text: 'Two wheels. One says Results. The other says People. Every time a problem appears on your floor, you have an opportunity to turn both wheels at once. To solve the problem — and to develop the person solving it. Most leaders turn only one wheel. The results wheel. The problem disappears. The person is unchanged.',
      },
      {
        type: 'sarah',
        text: 'This morning — did I turn both?',
      },
      {
        type: 'kenji',
        text: 'What do you think?',
      },
      {
        type: 'narrator',
        text: 'Sarah is quiet for a moment.',
      },
      {
        type: 'sarah',
        text: 'Piotr found the cause. He proposed the actions. He is leading the supplier conversation right now. He also added the intake checklist without being asked.',
      },
      {
        type: 'kenji',
        text: 'When a person is coached through a problem — truly coached, not directed — they tend to go further than the problem requires. Because they understand it. They own the solution. And ownership produces discretionary effort.',
      },
      {
        type: 'sarah',
        text: 'He surprised me.',
      },
      {
        type: 'kenji',
        text: 'He has been surprising you for seven months. You were not in a position to notice.',
      },
      {
        type: 'narrator',
        text: 'She does not answer immediately. She is thinking of all the problems she has solved on this floor. Quickly, efficiently, alone. The things she walked away from having fixed — and the people she walked away from having taught nothing.',
      },
      {
        type: 'sarah',
        text: 'I have been driving one wheel for eight years.',
      },
      {
        type: 'kenji',
        text: 'Yes. The results have been adequate. The people have not grown. And you have been exhausted. That is what one-wheel driving feels like.',
      },

      { type: 'act', label: '— What Coaching Is Not' },

      {
        type: 'kenji',
        text: 'There is a mistake many leaders make when they begin coaching. They believe coaching means withholding help. Watching someone struggle and saying nothing. This is not coaching. This is abandonment with good intentions.',
      },
      {
        type: 'sarah',
        text: 'Then what is it?',
      },
      {
        type: 'kenji',
        text: 'Coaching is structured presence. You are there. You are engaged. You are asking the next question at the right moment. This morning — after Piotr said "maybe it is the material" — you could have agreed and walked away. Instead you asked: "What would you check first?" That is the coaching moment. The question that keeps the thinking with him.',
      },
      {
        type: 'sarah',
        text: 'And the last question — "Can you lead that process?" — was that right?',
      },
      {
        type: 'kenji',
        text: 'What happened when you asked it?',
      },
      {
        type: 'sarah',
        text: 'He paused. Then he said yes.',
      },
      {
        type: 'kenji',
        text: 'The pause is important. In that pause he is deciding whether he believes he can. When he says yes — he has made a commitment, not received an assignment. Those are different things. Commitments are kept differently to assignments.',
      },

      { type: 'act', label: '— Sarah\'s Reflection on Habit 10' },

      {
        type: 'sarah',
        text: '"Piotr has been on Line 3 for seven months. I have never once asked him what he sees. I have told him what I see. I have given him instructions. I have corrected his process. I have been busy solving what he could have solved — had I ever given him the chance."',
      },
      {
        type: 'sarah',
        text: '"Kenji\'s two wheels. Results and people. I have been getting results. I have not been developing people. The two are not automatic consequences of each other. I have to choose to turn the second wheel. It takes longer, every single time. It will always take longer. And it is the only thing that builds a team that works without me in the room."',
      },
      {
        type: 'sarah',
        text: '"I think about Kenji\'s question from Module 1: \'When you are not here — what happens?\' The answer has not changed yet. But it will. If I keep asking instead of answering."',
      },


      // ═══════════════════════════════════════════════════════════════════════
      // ACT 3 — THE BOARD THAT TOLD THE TRUTH (Knowing the Numbers)
      // ═══════════════════════════════════════════════════════════════════════
      { type: 'act', label: 'Act 3 — The Board That Told the Truth', actNumber: 3 },

      {
        type: 'narrator',
        text: 'The following morning. 07:00 huddle. The board has changed again — not in structure, but in density. There are more numbers on it than there were a month ago. More columns. More colour.',
      },
      {
        type: 'narrator',
        text: 'But something is wrong. Sarah has been looking at the board for three minutes and she cannot name what it is.',
      },
      {
        type: 'narrator',
        text: 'Kenji arrives at 07:15. He stands in front of the board. He reads it for a long time.',
      },
      {
        type: 'kenji',
        text: 'What is on this board?',
      },
      {
        type: 'sarah',
        text: 'Output by line. Defect rate. Attendance. Shift targets.',
      },
      {
        type: 'kenji',
        text: 'Who created these numbers?',
      },
      {
        type: 'narrator',
        text: 'Sarah looks at the board. Most of the numbers come from the manufacturing execution system. Marek transfers them each morning. A few are filled in by the team leaders at the end of their shift.',
      },
      {
        type: 'sarah',
        text: 'Most of them come from the system. Marek transfers them.',
      },
      {
        type: 'kenji',
        text: 'Does the team trust these numbers?',
      },
      {
        type: 'narrator',
        text: 'A longer pause. She has never asked this question.',
      },
      {
        type: 'sarah',
        text: 'I assumed they did.',
      },
      {
        type: 'kenji',
        text: 'Assumption is not knowledge. Ask Piotr.',
      },
      {
        type: 'narrator',
        text: 'Piotr is nearby. Sarah calls him over.',
      },
      {
        type: 'sarah',
        text: 'The defect rate that appears on the board each morning — do you trust it?',
      },
      {
        type: 'narrator',
        text: 'Piotr glances at the board. He takes a breath.',
      },
      {
        type: 'narrator',
        text: '"Not always. The system logs defects at the point of quality inspection. But some of what we catch at the station never makes it into the system — we fix it in-process and move on. The board number is lower than what actually happens."',
      },
      {
        type: 'narrator',
        text: 'He says this quietly, as if he has been waiting to say it for some time and was not sure it would be received.',
      },
      {
        type: 'sarah',
        text: 'Why did you not say this before?',
      },
      {
        type: 'narrator',
        text: '"Because the board number was the number we were measured against. If I raised it, it would look like my line was worse than the system said."',
      },

      { type: 'act', label: '— Two Types of Data' },

      {
        type: 'narrator',
        text: 'Kenji and Sarah walk to the far end of the floor. He speaks quietly.',
      },
      {
        type: 'kenji',
        text: 'There are two kinds of data on a Genba. Data that serves management. And data that serves the work. They look the same from a distance. They are completely different in what they produce.',
      },
      {
        type: 'sarah',
        text: 'What is the difference?',
      },
      {
        type: 'kenji',
        text: 'Data that serves management measures performance. It is used to assess, to report, to compare. When people know their data is being used to judge them, they manage the data. They produce the number that protects them — not the number that tells the truth.',
      },
      {
        type: 'kenji',
        text: 'Data that serves the work surfaces problems. It is owned by the people doing the work, created by them, visible to them, used by them to improve. When people create data to understand their own work — not to report to management — the data is honest. Because it serves them, not the people above them.',
      },
      {
        type: 'sarah',
        text: 'Piotr knew the board number was wrong. He has known it for months. And he said nothing.',
      },
      {
        type: 'kenji',
        text: 'He said nothing because the board belonged to management. This is Habit 11 — Knowing the Numbers. Not knowing the system number. Knowing the real number. The one the team creates, at the point of work, for their own use.',
      },
      {
        type: 'sarah',
        text: 'The board was mine in Module 2 because I had not transferred ownership. Is this the same failure?',
      },
      {
        type: 'kenji',
        text: 'Related. In Module 2, the board was yours because your name was on it — in practice. Now the board is management\'s because the data serves management — in purpose. Ownership is not just who writes the number. It is who the number is written for.',
      },

      { type: 'act', label: '— The Honest Column' },

      {
        type: 'narrator',
        text: 'That afternoon Sarah sits with Piotr for forty minutes. Not to correct him. To understand what he actually sees on Line 3 each day — the real numbers, the in-process catches, the patterns he has noticed and never written down because the board was not built for that kind of information.',
      },
      {
        type: 'narrator',
        text: 'She adds a column to the board. It is titled simply: "What we actually caught." Piotr fills it in at the end of his shift. No system transfer. His handwriting. His numbers.',
      },
      {
        type: 'narrator',
        text: 'The first number he writes is 3.1% above the system figure. It sits on the board in plain view, in his handwriting, for everyone to read.',
      },
      {
        type: 'narrator',
        text: 'Sarah looks at it. She does not say anything negative. She does not call Marek. She goes to find Piotr.',
      },
      {
        type: 'sarah',
        text: 'Thank you for writing that.',
      },
      {
        type: 'narrator',
        text: 'He looks at her. He had been watching to see how she would respond.',
      },
      {
        type: 'narrator',
        text: '"It is the truth," he says.',
      },
      {
        type: 'sarah',
        text: 'That is why it matters.',
      },

      { type: 'act', label: '— Sarah\'s Reflection on Habit 11' },

      {
        type: 'sarah',
        text: '"The system number and the real number have been different for months. Piotr knew. Nobody asked. Not because they were hiding it — because the board was not a place where the truth could be written without consequences."',
      },
      {
        type: 'sarah',
        text: '"Kenji\'s question was so simple: do you trust these numbers? I have never asked it. I looked at the report every morning and accepted it as reality. The report was a managed version of reality. There is a difference."',
      },
      {
        type: 'sarah',
        text: '"Data that serves the work has to be owned by the work. Created there, held there, used there. It is not about the board structure. It is about what the board is for. Our board was for reporting. It needs to be for improving."',
      },


      // ═══════════════════════════════════════════════════════════════════════
      // ACT 4 — THE FOX (Focusing on Facts and Foxes)
      // ═══════════════════════════════════════════════════════════════════════
      { type: 'act', label: 'Act 4 — The Fox', actNumber: 4 },

      {
        type: 'narrator',
        text: 'Two days later. The supplier has confirmed the material batch tolerance issue. A replacement batch is arriving Friday. The Thursday delivery has been met through careful sorting of the existing material.',
      },
      {
        type: 'narrator',
        text: 'Sarah is satisfied. Problem resolved. Line running. Board honest.',
      },
      {
        type: 'narrator',
        text: 'Kenji is not satisfied.',
      },
      {
        type: 'narrator',
        text: 'He finds Sarah at the board after the morning huddle. He is looking at the defect trend line — the new honest column, now three days old.',
      },
      {
        type: 'kenji',
        text: 'The material caused this batch\'s defects. What causes the background rate?',
      },
      {
        type: 'sarah',
        text: 'The background rate — the 2.2% before the batch — that is within acceptable range.',
      },
      {
        type: 'kenji',
        text: 'Acceptable is not zero. Acceptable is a tolerance you have chosen to live with. I am asking: what causes it?',
      },
      {
        type: 'narrator',
        text: 'Sarah looks at the trend line. She has looked at it for months. She has never asked this question about it.',
      },
      {
        type: 'sarah',
        text: 'I do not know.',
      },
      {
        type: 'kenji',
        text: 'Good. That is the right answer. Now go and find out.',
      },

      { type: 'act', label: '— Five Times' },

      {
        type: 'narrator',
        text: 'Sarah goes to the floor. She takes Piotr with her. They look at the defect pattern together — not the system number, the new honest column. She asks Piotr the first question.',
      },
      {
        type: 'sarah',
        text: 'Why do we have a 2% defect rate?',
      },
      {
        type: 'narrator',
        text: '"Because some product does not pass inspection."',
      },
      {
        type: 'sarah',
        text: 'Why does it not pass inspection?',
      },
      {
        type: 'narrator',
        text: '"Dimensional variance. The part is outside specification."',
      },
      {
        type: 'sarah',
        text: 'Why is there dimensional variance?',
      },
      {
        type: 'narrator',
        text: 'Piotr pauses. He is thinking. "Tooling wear. The tool drifts over the course of the shift." A pause. "Actually — not over the shift. It drifts after changeover."',
      },
      {
        type: 'sarah',
        text: 'Why does it drift after changeover?',
      },
      {
        type: 'narrator',
        text: 'He is quiet for a long time. He walks to the machine. He looks at the tool mounting. He crouches. He runs a finger along the base plate.',
      },
      {
        type: 'narrator',
        text: '"The changeover procedure specifies a torque value for the tool mount. But the torque wrench we use — it has not been calibrated since November."',
      },
      {
        type: 'narrator',
        text: 'He says this as if he is reading it from the air in front of him. As if he is surprised to find it there.',
      },
      {
        type: 'sarah',
        text: 'Why has the torque wrench not been calibrated?',
      },
      {
        type: 'narrator',
        text: 'A longer silence.',
      },
      {
        type: 'narrator',
        text: '"Because calibration is a maintenance task. Maintenance schedules the calibration. But the wrench is kept in our area — not in the maintenance cage. So it was never added to their schedule. Nobody noticed. It was never asked about."',
      },
      {
        type: 'narrator',
        text: 'He stands. He and Sarah look at each other.',
      },
      {
        type: 'sarah',
        text: 'An uncalibrated torque wrench. That is the Fox.',
      },
      {
        type: 'narrator',
        text: '"What is the Fox?" Piotr asks.',
      },
      {
        type: 'sarah',
        text: 'The real cause. Not the defect — the defect is a symptom. Not the dimensional variance — that is also a symptom. Not the tooling drift — that is a symptom. The wrench. The wrench is what is producing all of it. Fix the wrench, the drift stops. The variance reduces. The defect rate drops. One thing, producing everything else.',
      },
      {
        type: 'narrator',
        text: 'She realises, as she says this, that she is teaching him something. Not instructing — teaching. She is coaching him through the thinking.',
      },

      { type: 'act', label: '— Kenji and the Fox' },

      {
        type: 'narrator',
        text: 'That evening. Kenji and Sarah stand at the board. Piotr has gone home. The wrench is in the maintenance cage for calibration. The line has run the last two hours with an improvised torque check at changeover. The hourly defect count is 0.',
      },
      {
        type: 'kenji',
        text: 'What did you learn today?',
      },
      {
        type: 'sarah',
        text: 'That the problem I was solving was not the problem. The 6% defect rate from the material — that was a Rabbit. It distracted everyone for two days. The real problem was sitting at 2% in the background, acceptable, invisible, producing quiet damage every day for months, probably.',
      },
      {
        type: 'kenji',
        text: 'When you manage by acceptable ranges, you are deciding what not to understand. Everything inside the green zone becomes invisible. But inside the green zone is where the Fox lives — quietly, within your tolerance, producing exactly the amount of damage you have agreed to accept.',
      },
      {
        type: 'sarah',
        text: 'Piotr found it. Not me.',
      },
      {
        type: 'kenji',
        text: 'You asked the questions. He had the facts. You kept asking until the answer stopped being a symptom.',
      },
      {
        type: 'sarah',
        text: 'He knew about the wrench. He did not know it was the cause. He knew it was out of calibration but he thought it was a maintenance oversight — not connected to the defect rate.',
      },
      {
        type: 'kenji',
        text: 'The people on the floor almost always have the facts. They rarely have the questions. A leader who goes to the Genba to give answers brings nothing the floor does not already have. A leader who goes to the Genba to ask questions brings what the floor cannot give itself.',
      },

      { type: 'act', label: '— Kenji\'s Closing Question' },

      {
        type: 'narrator',
        text: 'Before he leaves, Sarah asks him a question.',
      },
      {
        type: 'sarah',
        text: 'At the beginning. When you said "do not touch it." What if I had touched it? What if I had gone to the machine settings and fixed the tolerance and the line had kept running?',
      },
      {
        type: 'kenji',
        text: 'The Thursday delivery would have been met.',
      },
      {
        type: 'sarah',
        text: 'And?',
      },
      {
        type: 'kenji',
        text: 'And Piotr would have watched you solve his problem. He would have learned, one more time, that his job is to notice problems and wait for you. The intake checklist would not have been updated. The torque wrench would still be uncalibrated. And in six weeks — when a different batch from a different supplier comes in with a similar tolerance variance — you would be standing at this line again, with the same urgency, solving the same problem.',
      },
      {
        type: 'narrator',
        text: 'She is quiet.',
      },
      {
        type: 'kenji',
        text: 'The fastest solution is almost never the last solution. The question is not: how do I fix this? The question is: how do I fix this in a way that means it does not need to be fixed again — and that leaves the person who found it more capable than they were before?',
      },
      {
        type: 'narrator',
        text: 'He picks up his coat.',
      },
      {
        type: 'kenji',
        text: 'Next time you will find it easier to wait.',
      },
      {
        type: 'sarah',
        text: 'How do you know?',
      },
      {
        type: 'kenji',
        text: 'Because you have seen what happens when you do.',
      },

      { type: 'act', label: '— Sarah\'s Final Reflection' },

      {
        type: 'narrator',
        text: 'Sarah writes the final entry of this module.',
      },
      {
        type: 'sarah',
        text: '"This week a defect rate hit 6.2% and I arrived at the line ready to solve it. Kenji said four words. \'Do not touch it.\' I have been touching everything on this floor for eight years. I thought that was what leadership required. I think now it is what leadership prevented."',
      },
      {
        type: 'sarah',
        text: '"IMPROVING FLOW — The problem-solving process has a flow too. It can be obstructed by the leader as surely as the production line can be obstructed by a bottleneck. When I arrived with the answer, I became the bottleneck. Stepping back was not inaction. It was the act of protecting the flow of the investigation."',
      },
      {
        type: 'sarah',
        text: '"BEING A PROBLEM-SOLVING COACH — Piotr found the material cause. He proposed the actions. He led the supplier conversation. He added the intake checklist without being asked. He did all of this because I kept the thinking with him. I asked the next question at the right moment. That is all. That is everything."',
      },
      {
        type: 'sarah',
        text: '"KNOWING THE NUMBERS — The board number was not the real number. Piotr knew this for months. He said nothing because the board served management, not the work. The new column — his handwriting, his data — told a harder truth. That truth led us to the wrench. A managed number would never have done that."',
      },
      {
        type: 'sarah',
        text: '"FOCUSING ON FACTS AND FOXES — The material batch was a Rabbit. Urgent, visible, solvable. The real Fox was an uncalibrated torque wrench sitting inside a 2% acceptable defect rate that I had decided to live with. The Fox lives inside the green zone. That is why it is never found."',
      },
      {
        type: 'sarah',
        text: '"Kenji\'s question from Module 1: when you are not here, what happens? I think the answer is beginning to change. Piotr is already asking himself: what do I see? He is not asking me. That is a small thing. It is the most important thing that happened this week."',
      },
    ],

    reflectionQuestions: [
      'Sarah arrived at Line 3 with a hypothesis and a plan — the answer ready before she reached the problem. When did you last arrive at a situation on your floor with the answer already formed, and deliver it before the person closest to the problem had a chance to think? What did they learn from that interaction?',
      'Piotr found the material cause, proposed the actions, led the supplier conversation, and added the intake checklist without being asked. None of that would have happened if Sarah had adjusted the machine settings in the first four minutes. Which members of your team are being kept from that kind of contribution — because you solve problems before they reach the thinking stage?',
      'The board number and the real number were different for months. Piotr knew. He said nothing because the board number was used to judge performance. What data on your floor is being managed rather than reported honestly — because the people closest to it do not trust what will happen if the truth appears?',
      'The Fox — an uncalibrated torque wrench — was sitting inside a 2% acceptable defect rate that Sarah had agreed to live with. It had been producing quiet, daily damage, within tolerance, invisible. What is the Fox on your floor? Not the 6% crisis. The 2% you have accepted as normal.',
      'Kenji said: "The fastest solution is almost never the last solution." When did you last solve a problem on your floor that returned — because the solution was fast rather than deep?',
    ],

    stopAndThinkPrompts: [
      'When a problem appears on your floor today — what is the first thing you actually do? Not what you intend to do. What you do.',
      'Who on your team has the facts about a problem they have never been asked about — because you were ready to provide the answer before they had a chance to speak?',
      'What number on your board is within the acceptable range — and therefore never questioned? When did you last ask what produces it?',
      'Think of a recurring problem on your floor. How many times have you fixed the Rabbit? Where is the Fox?',
    ],

    journalPrompt: 'Think of the last time a problem appeared on your floor and you solved it yourself. Walk through it now as a coaching conversation instead: What would you have asked? What would the person closest to the problem have said? Would they have found something you did not find? Write the coaching conversation you did not have — and ask yourself what that person learned from the one you did have.',
  },

  'culture-change': {
    title: 'The Long Game',
    subtitle: 'Three Months Later',
    moduleLabel: 'Leading Organisational Culture Change',
    moduleId: 'culture-change',
    journalEntryType: 'genba-moment',
    teaser: 'Three months later, Kenji returns for his final visit. Sarah is not on the floor — and the floor does not need her to be.',
    comingSoon: false,

    scenes: [

      // ═══════════════════════════════════════════════════════════════════════
      // ACT 1 — THE RETURN (Climbing the Mountain — PDCA)
      // ═══════════════════════════════════════════════════════════════════════
      { type: 'act', label: 'Act 1 — The Return', actNumber: 1 },

      {
        type: 'narrator',
        text: 'Three months. Wednesday morning, the same manufacturing facility. Kenji Tanaka arrives at 8:00, as he did the first time he came here. The car park is the same. The entrance is the same. Almost everything else is not.',
      },
      {
        type: 'narrator',
        text: 'There is no one waiting outside an office with questions this morning. Marek is at reception, talking to a supplier on his phone, finishing the call as Kenji approaches.',
      },
      {
        type: 'marek',
        text: '"Mr Tanaka. Good to see you again. Sarah is not here today — she\'s back this afternoon. Can I help with anything, or would you like to walk?"',
      },
      {
        type: 'kenji',
        text: 'I would like to walk. Thank you, Marek.',
      },
      {
        type: 'narrator',
        text: 'Marek nods and returns to his phone, unconcerned. Three months ago, the idea of a visitor walking the floor unaccompanied — without Sarah, without an explanation, without a printed summary — would not have occurred to anyone. Today, no one offers to escort him. No one asks if he needs anything. Kenji notices this before he has taken ten steps.',
      },
      {
        type: 'narrator',
        text: 'He walks the same route as his first morning. Past the same machines, the same junctions, the same stretch where Line 2 feeds into packaging. The floor sounds the same. It does not feel the same.',
      },
      {
        type: 'narrator',
        text: 'He reaches the visual management board. On his first visit, this board was a single sheet of handwritten notes, several crossed out, two sticky notes lying on the floor beneath it, in Sarah\'s handwriting alone. He stops in front of it now for a long moment.',
      },
      {
        type: 'narrator',
        text: 'The board is still imperfect. A corner is curling. One magnet is missing. But it is covered — genuinely covered, not decorated — in different handwriting. Different pens. Different levels of neatness. It is being used.',
      },
      {
        type: 'narrator',
        text: 'A section on the right is titled, in block capitals that someone has clearly relettered more than once: OUR NEXT PEAK. Beneath it, someone has drawn — not printed, drawn, freehand, in marker — four steps of a staircase. The first two steps are shaded in. The third has a circle around it and the word TESTING. The fourth is empty.',
      },
      {
        type: 'narrator',
        text: 'Below the staircase, a short list, each line dated:',
      },
      {
        type: 'narrator',
        text: '"Material intake checklist — Line 3 — Week 6. Shared to Line 4 — Week 9."  /  "New starter buddy system — Piotr leading — Week 10."  /  "Andon signal, Lines 3 and 4 — live since Week 7. Line 1 and 2 — under discussion."',
      },
      {
        type: 'narrator',
        text: 'None of the entries are signed. Kenji looks for a name beside any of them and does not find one. He looks for a moment longer than the board strictly requires.',
      },
      {
        type: 'narrator',
        text: 'In the bottom corner, almost an afterthought, someone has drawn a small mountain. Two peaks. The first peak has a tick beside it. The path continues to the second peak, where the marker line stops — mid-stroke, as though the person drawing it had been called away to something more urgent, and never came back to finish it. Past the second peak, very faintly, in pencil, a dotted line continues toward the edge of the board. Toward nothing yet drawn.',
      },
      {
        type: 'narrator',
        text: 'Kenji looks at the unfinished line for some time. Then he continues walking.',
      },

      // ═══════════════════════════════════════════════════════════════════════
      // ACT 2 — THE MENTOR (Engaging Others)
      // ═══════════════════════════════════════════════════════════════════════
      { type: 'act', label: 'Act 2 — The Mentor', actNumber: 2 },

      {
        type: 'narrator',
        text: 'Line 3. Kenji recognises Piotr before Piotr sees him — the same station, broadly the same posture, but something in how he stands has changed. He is leaning against the rail the way someone leans who is not bracing for a problem.',
      },
      {
        type: 'narrator',
        text: 'Beside Piotr is a young woman Kenji has not seen before. She is perhaps twenty, and new enough that her movements at the station are careful, slightly too careful, the way movements are when a person is still translating instructions in their head before their hands follow.',
      },
      {
        type: 'narrator',
        text: 'A small lanyard tag hangs from Piotr\'s vest, handwritten, laminated at the edges by someone with patience and a roll of tape: FLOOR BUDDY — ASK ME.',
      },
      {
        type: 'narrator',
        text: 'The line pauses. A part comes through with a label slightly different from the ones before it — a different shade of print, a different batch code. The young woman notices it. She picks it up, turns it over, and looks toward Piotr — the look of someone about to ask what to do.',
      },
      {
        type: 'narrator',
        text: 'Piotr does not take the part from her.',
      },
      {
        type: 'piotr',
        text: '"What do you see, Kasia?"',
      },
      {
        type: 'narrator',
        text: 'Kasia looks at the part again. Then at the batch code. Then at the intake sheet clipped beside the station — the same checklist, Kenji notices, that Piotr himself once added a line to.',
      },
      {
        type: 'kasia',
        text: '"The label is different. The print is — lighter? And the batch number doesn\'t match the ones on the sheet from this morning."',
      },
      {
        type: 'piotr',
        text: '"What do you think that means?"',
      },
      {
        type: 'narrator',
        text: 'A pause. Kasia turns the part over again, as though the answer might be on the back.',
      },
      {
        type: 'kasia',
        text: '"Maybe — a different supplier batch came in and it wasn\'t logged? Or it was logged but under the old code?"',
      },
      {
        type: 'piotr',
        text: '"What would you try?"',
      },
      {
        type: 'kasia',
        text: '"Check it against the intake sheet. If it\'s not on there, flag it before it goes further down the line."',
      },
      {
        type: 'piotr',
        text: '"Try it."',
      },
      {
        type: 'narrator',
        text: 'Kasia walks to the intake sheet, checks the batch code against the morning\'s entries, finds nothing matching, and writes a new line at the bottom — the way the sheet is designed for, the way Piotr\'s addition once made possible. She flags the part. She does not ask Piotr whether she did it right.',
      },
      {
        type: 'narrator',
        text: 'Piotr notices Kenji standing a short distance away, watching. He does not call out. He gives a small nod — the kind exchanged between two people who recognise each other but are both, correctly, occupied with something else.',
      },
      {
        type: 'narrator',
        text: 'When Kasia returns to the station, Piotr asks her one more question, quieter, almost an afterthought.',
      },
      {
        type: 'piotr',
        text: '"What did you learn?"',
      },
      {
        type: 'kasia',
        text: '"That the sheet only works if someone actually checks it. I almost just — put it through."',
      },
      {
        type: 'narrator',
        text: 'Piotr nods, and turns back to the line. A moment later, almost to himself but loud enough for Kenji to hear, he adds something else — not part of the sequence, not a question. Just an observation.',
      },
      {
        type: 'piotr',
        text: '"You always find it. You just don\'t know it yet."',
      },
      {
        type: 'narrator',
        text: 'Kasia laughs, briefly, and gets back to work. Kenji recognises the line. He has heard a version of it before — though not from Piotr, and not on this floor.',
      },
      {
        type: 'narrator',
        text: 'Before Kenji moves on, Piotr asks Kasia one more thing — nothing to do with the part, the line, or the checklist.',
      },
      {
        type: 'piotr',
        text: '"How\'s the room working out? You said the heating was broken when you moved in."',
      },
      {
        type: 'kasia',
        text: '"Fixed. Finally. Thanks for asking — again."',
      },
      {
        type: 'narrator',
        text: 'Piotr shrugs, the shrug of someone for whom this is not a special occasion. Kenji walks on.',
      },

      // ═══════════════════════════════════════════════════════════════════════
      // ACT 3 — THE SIGNAL (Andon)
      // ═══════════════════════════════════════════════════════════════════════
      { type: 'act', label: 'Act 3 — The Signal', actNumber: 3 },

      {
        type: 'narrator',
        text: 'Kenji is still in the Line 3 and 4 area when an amber light begins to pulse above a station on Line 4. There is no siren. No klaxon. Just a slow, steady amber pulse, and beside it, a cord that has just been pulled, hanging slightly askew where a hand released it a moment ago.',
      },
      {
        type: 'narrator',
        text: 'The man who pulled it is in his early forties. Kenji recognises him — though it takes a moment, because he looks different. Steadier. Three months ago, this was a man whose numbers had quietly drifted while his father was in hospital, and who had not told anyone why.',
      },
      {
        type: 'narrator',
        text: 'Tomasz stands beside the light, neither anxious nor performing calm. He simply waits, the way a person waits when they expect to be attended to.',
      },
      {
        type: 'narrator',
        text: 'Within perhaps thirty seconds, Ewa arrives. She does not run. She walks at the pace of someone crossing a floor they know well, toward a light that is doing exactly what it was installed to do.',
      },
      {
        type: 'ewa',
        text: '"Thanks for calling it, Tomasz. What are you seeing?"',
      },
      {
        type: 'tomasz',
        text: '"I\'m not sure it\'s anything. The feed rate dropped — maybe two percent, maybe less. It might just be the material. I wasn\'t sure if it was worth stopping for."',
      },
      {
        type: 'ewa',
        text: '"It\'s worth calling. That\'s what the light is for — not just for when you\'re sure. What do you think it is?"',
      },
      {
        type: 'narrator',
        text: 'Tomasz points to the feed mechanism. He has a theory — tentative, hedged, the kind of theory someone offers when they are not yet certain they are allowed to have theories.',
      },
      {
        type: 'tomasz',
        text: '"Could be the new roller. The one swapped in last week. It might be running slightly under spec."',
      },
      {
        type: 'ewa',
        text: '"All right. Do you want to check it, or do you want me to get Piotr to take a look?"',
      },
      {
        type: 'tomasz',
        text: '"I\'ll check it. I just wanted someone to know before I took it apart."',
      },
      {
        type: 'ewa',
        text: '"Good call. I\'ll come back in twenty minutes — let me know either way."',
      },
      {
        type: 'narrator',
        text: 'She does not stay to supervise. She does not take the panel off herself. She turns to leave — and that is when she sees Kenji.',
      },
      {
        type: 'narrator',
        text: 'In Chapter 1, two operators on this floor had stood idle beside a paused machine, waiting for Sarah to give them an answer to a question they could very likely have resolved between themselves. Kenji had watched that, and said nothing. He thinks of it now, watching Tomasz turn back to the roller, already reaching for a tool, with no one standing over him.',
      },
      {
        type: 'ewa',
        text: '"Mr Tanaka — good to see you. Sorry, give me just a moment, I want to check something before I come say hello properly."',
      },
      {
        type: 'narrator',
        text: 'She crosses to a different station, has a brief, low conversation with someone there, makes a note on her own section of the board, and only then turns back to Kenji with her full attention. The floor, for those ninety seconds, has clearly come first. Kenji finds this, in its way, the most informative ninety seconds of his morning so far.',
      },
      {
        type: 'ewa',
        text: '"Sarah said you might come by today. She\'s back this afternoon — she\'ll be sorry to miss the morning."',
      },
      {
        type: 'kenji',
        text: 'Where has Sarah gone?',
      },
      {
        type: 'ewa',
        text: '"Poznań. Have you seen the wall yet? Half of what\'s on it was Tomasz\'s idea, by the way — the signal system. He proposed it after the Line 3 thing, back in the spring. Said if Piotr could fix the checklist, someone should fix the bit where you have to find a person before anyone knows there\'s a problem."',
      },
      {
        type: 'narrator',
        text: 'Kenji glances back toward Tomasz, now crouched at the roller, unhurried, unwatched.',
      },
      {
        type: 'kenji',
        text: 'And Poznań?',
      },
      {
        type: 'ewa',
        text: '"Ask Marek — he knows more than I do. I really do need to check that station again. It\'s good to see you, Mr Tanaka."',
      },
      {
        type: 'narrator',
        text: 'She is gone before he can ask anything further. Kenji finds that he does not mind.',
      },

      // ═══════════════════════════════════════════════════════════════════════
      // ACT 4 — THE LONG GAME (Yokoten)
      // ═══════════════════════════════════════════════════════════════════════
      { type: 'act', label: 'Act 4 — The Long Game', actNumber: 4 },

      {
        type: 'narrator',
        text: 'Kenji finds Marek in the small room beside the quality office — the room that, three months ago, did not have a clearly defined purpose, and now has a kettle, four mismatched mugs, and a second whiteboard covered in numbers that are, this time, also unsigned and in several hands.',
      },
      {
        type: 'marek',
        text: '"Coffee? It\'s not good coffee. But it\'s coffee."',
      },
      {
        type: 'kenji',
        text: 'Thank you.',
      },
      {
        type: 'narrator',
        text: 'Marek pours two mugs and leans against the counter — not behind a desk, not across a table. Just leaning, the way a person leans when a conversation is not an appointment.',
      },
      {
        type: 'kenji',
        text: 'Ewa mentioned Poznań.',
      },
      {
        type: 'marek',
        text: '"Right. So — about six weeks ago there was a regional meeting. Lean leads from four sites. I went, presented our quality numbers, mentioned the intake checklist and the signal system almost as an aside — honestly, I didn\'t think it was a big deal. We just do what works for us."',
      },
      {
        type: 'narrator',
        text: 'Kenji recognises the phrase. He has heard variations of it on a great many floors, in a great many countries, usually from people standing beside something quietly remarkable.',
      },
      {
        type: 'marek',
        text: '"Anyway. The Poznań site lead came up to me afterwards and asked if someone could come over — not to present, just to walk their floor with them for a couple of days. See what they\'re doing, ask some questions, see if any of it translates."',
      },
      {
        type: 'kenji',
        text: 'And Sarah went.',
      },
      {
        type: 'marek',
        text: '"Took some convincing, actually. Her first response was pretty much word for word what I\'d said — \'we don\'t really do anything special, we just do what works here.\' I told her that\'s exactly what I said too, and exactly why I was wrong."',
      },
      {
        type: 'narrator',
        text: 'Marek smiles slightly, into his mug.',
      },
      {
        type: 'marek',
        text: '"She left yesterday morning. Back this afternoon. I had a text from her last night — said the Poznań team had a board that looked a lot like ours used to. She said she found herself asking one of their team leaders what he saw, before she said anything else. Said she hadn\'t planned to say it. It just came out."',
      },
      {
        type: 'narrator',
        text: 'Kenji is quiet for a moment.',
      },
      {
        type: 'kenji',
        text: 'And while she is away — what is happening here?',
      },
      {
        type: 'narrator',
        text: 'Marek looks at him for a moment, and Kenji sees the question land — not as unfamiliar, but as one Marek has perhaps already asked himself, recently, in some form.',
      },
      {
        type: 'marek',
        text: '"This. This is what\'s happening."',
      },
      {
        type: 'narrator',
        text: 'He gestures, loosely, at the door — at the floor beyond it. At Piotr and Kasia. At Tomasz and the roller. At the board, with its unfinished mountain and its unsigned list of standards.',
      },
      {
        type: 'marek',
        text: '"Nobody asked me what to do today. I haven\'t been asked a single question all morning that wasn\'t about quality — which is my job, so, fine. Sarah didn\'t leave a list. She didn\'t brief anyone. She just — left. Two days ago she\'d have left three pages of notes. This time she just told Ewa when she\'d be back, and that was it."',
      },
      {
        type: 'narrator',
        text: 'Kenji turns his mug slowly in his hands.',
      },
      {
        type: 'kenji',
        text: 'That is not nothing, Marek.',
      },
      {
        type: 'marek',
        text: '"No," Marek agrees. "I don\'t think it is."',
      },

      // ═══════════════════════════════════════════════════════════════════════
      // ACT 5 — THE MOUNTAIN (Sarah returns)
      // ═══════════════════════════════════════════════════════════════════════
      { type: 'act', label: '— The Mountain' },

      {
        type: 'narrator',
        text: 'Late afternoon. Sarah arrives back, still in her coat, a bag over one shoulder, looking like someone who has been awake since before five and driven two hours. She finds Kenji exactly where Marek said she would — at the board, reading it again, for perhaps the fourth time today.',
      },
      {
        type: 'sarah',
        text: '"You came on the one day I wasn\'t here. I\'m sorry — I would have rearranged if I\'d known sooner."',
      },
      {
        type: 'kenji',
        text: 'Do not apologise. I think it may have been the most useful day I could have chosen.',
      },
      {
        type: 'narrator',
        text: 'Sarah sets her bag down on a nearby stack of pallets and leans against them — the same posture Marek had in the break room. No desk. No coffee in china mugs. Just two people, tired in different ways, standing near a board.',
      },
      {
        type: 'sarah',
        text: '"How was it? What did you see?"',
      },
      {
        type: 'kenji',
        text: 'Tell me about Poznań first.',
      },
      {
        type: 'narrator',
        text: 'Sarah exhales — half a laugh, half something more tired than that.',
      },
      {
        type: 'sarah',
        text: '"Honestly? I nearly didn\'t go. I told Marek I had nothing to teach them. Then I got there, and their floor lead — a man named Tobias, maybe ten years younger than me — showed me their board, and it was almost exactly what ours looked like three months ago. Numbers in his handwriting only. A quality issue being handled by one person in a corner while two others watched."',
      },
      {
        type: 'sarah',
        text: '"And before I\'d even thought about it, I asked him — \'who updates this board?\' And he said, \'I do, mostly.\' And I just — I heard myself, three months ago. Word for word."',
      },
      {
        type: 'kenji',
        text: 'What did you do?',
      },
      {
        type: 'sarah',
        text: '"I didn\'t tell him what to do. I just — walked with him. Asked him what he saw. Asked him what would happen if he wasn\'t there. He didn\'t have an answer either. I told him that was all right — that I didn\'t have one either, three months ago."',
      },
      {
        type: 'narrator',
        text: 'Kenji nods slowly, and turns back to the board — to the mountain in the corner, the unfinished line trailing toward the edge.',
      },
      {
        type: 'kenji',
        text: 'Now let me tell you what I saw here.',
      },
      {
        type: 'narrator',
        text: 'He describes it — Piotr and Kasia, the Four Questions, the lanyard that says ASK ME. The amber light, and Tomasz reaching for a tool with no one standing over him. Ewa, choosing the floor over the visitor for ninety seconds, and then giving the visitor her full attention once the floor no longer needed her.',
      },
      {
        type: 'narrator',
        text: 'Sarah listens without interrupting. When he finishes, she is quiet for a moment.',
      },
      {
        type: 'sarah',
        text: '"Three months ago you stood at this board and said almost nothing. I remember thinking you were being polite. I didn\'t understand yet that you were reading it."',
      },
      {
        type: 'kenji',
        text: 'I am reading it again now. Three months ago, the evidence placed this floor at Stage One — perhaps the early edge of Stage Two, on a good day. What I saw today is Stage Three evidence. In places — Piotr and Kasia, the signal and the response to it — it edges toward Stage Four.',
      },
      {
        type: 'narrator',
        text: 'He says this carefully, without weight, the way a person reads a measurement rather than delivers a verdict.',
      },
      {
        type: 'sarah',
        text: '"Is that — good?"',
      },
      {
        type: 'kenji',
        text: 'It is evidence. What you do with it is what makes it good. Look at your mountain.',
      },
      {
        type: 'narrator',
        text: 'He gestures at the corner of the board — the two peaks, the first ticked, the second with the path stopping mid-stroke, the faint pencil line continuing toward nothing yet drawn.',
      },
      {
        type: 'kenji',
        text: 'Peak two is in progress. That is correct — it should be in progress for some time yet. What concerns me is not the unfinished line. What would concern me is if someone had finished it. If someone had drawn a third peak, with confidence, today, based on what happened this week.',
      },
      {
        type: 'sarah',
        text: '"Because we don\'t know what it is yet."',
      },
      {
        type: 'kenji',
        text: 'Because you cannot know what it is yet. The path is not well-trodden. It reveals itself one peak at a time, and only once the current one is genuinely behind you — not when it is convenient to declare it behind you.',
      },
      {
        type: 'narrator',
        text: 'Sarah looks at the dotted line for a long moment.',
      },
      {
        type: 'sarah',
        text: '"What if it slips? What if six months from now the pressure comes back — a big order, a bad week, and people start solving things themselves again, and the board goes back to one handwriting?"',
      },
      {
        type: 'kenji',
        text: 'It will be tested. Pressure always returns — that is not a sign that something has failed. That is the test itself. The question is not whether the pressure comes. The question is what the floor does when it does. Today, under no particular pressure, I watched four people each choose the slower response. That is not proof it will hold under pressure. But it is the only kind of evidence that exists before the pressure arrives.',
      },
      {
        type: 'narrator',
        text: 'He looks at her directly.',
      },
      {
        type: 'kenji',
        text: 'This is the long game, Sarah. You are not finished — you were never going to be finished, and if anyone had told you that you would be, they would have been selling you something. But you are correctly positioned. That is different, and it is enough.',
      },

      // ═══════════════════════════════════════════════════════════════════════
      // — KENJI'S LAST QUESTION
      // ═══════════════════════════════════════════════════════════════════════
      { type: 'act', label: '— Kenji\'s Last Question' },

      {
        type: 'narrator',
        text: 'Kenji reaches into his jacket and takes out the same small notebook he has carried on every visit. Sarah has never once seen him write in it.',
      },
      {
        type: 'kenji',
        text: 'I should tell you — this is my last scheduled visit. The engagement was always for a defined period, and that period is now complete.',
      },
      {
        type: 'narrator',
        text: 'Sarah straightens slightly, though she is not sure what she feels.',
      },
      {
        type: 'sarah',
        text: '"That\'s — sooner than I expected. I think."',
      },
      {
        type: 'kenji',
        text: 'It is exactly when it was always going to be. My role was never to remain. It was to ask questions until the floor could ask them of itself. Today, on a day I did not announce, with you two hours away, I watched the floor ask itself four of the most important questions a floor can ask — and answer them.',
      },
      {
        type: 'narrator',
        text: 'He turns the notebook over in his hands, not opening it.',
      },
      {
        type: 'kenji',
        text: 'So I will ask you the question I asked you on the first morning. Not the same question — its mirror.',
      },
      {
        type: 'narrator',
        text: 'Sarah waits.',
      },
      {
        type: 'kenji',
        text: 'When I am no longer coming here — what happens?',
      },
      {
        type: 'narrator',
        text: 'Three months ago, this question — its original form — had produced the longest silence Sarah had experienced in a work meeting in years, because she did not have an answer she believed in. This time, she does not need the silence.',
      },
      {
        type: 'sarah',
        text: '"This happens. What you saw today. Piotr asks Kasia what she sees. Tomasz pulls the cord because he trusts what happens next. Ewa finishes the floor before she greets the visitor. Marek makes terrible coffee and tells the truth. And somewhere, eventually, someone draws the third peak — when they actually know what it is, not before."',
      },
      {
        type: 'narrator',
        text: 'Kenji listens to all of it without moving. When she finishes, he closes the notebook he never opened, and puts it away.',
      },
      {
        type: 'kenji',
        text: 'Then I have very little left to teach you. Which is the only outcome I was ever working toward.',
      },
      {
        type: 'narrator',
        text: 'He reaches into the notebook\'s cover — not the pages, the inside cover — and takes out a single folded piece of paper, slightly worn at the edges, as though it has been carried for some time. He hands it to her.',
      },
      {
        type: 'kenji',
        text: 'Do not open it now. Hold it — the way I once asked you to hold a question, without answering it. Open it when you next find yourself standing where Tobias was standing this morning — across from someone who has just told you they have nothing special to teach.',
      },
      {
        type: 'narrator',
        text: 'Sarah takes it. She does not open it.',
      },
      {
        type: 'sarah',
        text: '"Will I see you again?"',
      },
      {
        type: 'kenji',
        text: 'Perhaps. Though if you do, I suspect it will be because you have invited me to see something you built — not because something here is broken. That would be a different kind of visit. I think I would enjoy it more.',
      },
      {
        type: 'narrator',
        text: 'He picks up his coat.',
      },
      {
        type: 'kenji',
        text: 'Goodbye, Sarah. Thank you for the walk — all of them.',
      },
      {
        type: 'narrator',
        text: 'He leaves. Sarah remains by the board, the folded paper in her hand, unopened. On the floor behind her, the amber light has gone out — the roller fixed, the line running. Somewhere near Line 4, she can hear Ewa\'s voice, low and unhurried, asking someone a question.',
      },
      {
        type: 'narrator',
        text: 'Three months ago, on a day much like this one, Sarah sat at her desk with cold coffee and a thought that was not yet finished. Today, she does not sit down. She looks at the mountain in the corner of the board — the second peak, the unfinished line, the dotted pencil mark trailing toward something not yet drawn — and, after a moment, she picks up a marker.',
      },
      {
        type: 'narrator',
        text: 'She does not draw a third peak. She simply traces over the pencil line in ink — making the path a little more permanent, without saying where it leads.',
      },
      {
        type: 'narrator',
        text: 'END OF CHAPTER 5 — THE LONG GAME',
      },

      // ═══════════════════════════════════════════════════════════════════════
      // — SARAH'S FINAL REFLECTION
      // ═══════════════════════════════════════════════════════════════════════
      { type: 'act', label: '— Sarah\'s Final Reflection' },

      {
        type: 'narrator',
        text: 'That evening, Sarah opens her journal. She still has not opened Kenji\'s folded paper — it sits on the desk beside her, within reach. She writes the final entry of this course.',
      },
      {
        type: 'sarah',
        text: '"CLIMBING THE MOUNTAIN — Three months ago I would have called today a quiet day — nothing urgent, no crisis, no decision that needed me. I used to measure my value by how needed I was on any given day. Today I was barely needed at all, and it was the best evidence I have ever had that something is working. The mountain has a second peak now. I genuinely do not know what the third one is. Kenji says that is correct. I am choosing to believe him."',
      },
      {
        type: 'sarah',
        text: '"ENGAGING OTHERS — Piotr has a laminated tag that says ASK ME, and he means it, and a twenty-year-old believed him enough to ask. He did not get that tag because of a process. He got it because someone — I think it was Marek, actually, not me — noticed he was already doing it, unofficially, and decided to make it official. I want to get better at noticing what people are already doing before I get around to officially permitting it."',
      },
      {
        type: 'sarah',
        text: '"ANDON — Tomasz pulled a cord today for a two percent feed-rate drop he wasn\'t even sure mattered. Three months ago he was hiding a problem that mattered enormously, because he didn\'t think anyone would respond the way he needed. Today he raised something small, instinctively, because he has learned — from Ewa, mostly, not from me — that small is allowed. I think that might be the actual measure of a healthy floor: not the size of the problems people raise, but how small the smallest one is."',
      },
      {
        type: 'sarah',
        text: '"YOKOTEN — I told Marek I had nothing to teach Poznań. I was wrong, and I think I knew I was wrong, and I went anyway because I had run out of good reasons not to. Tobias\'s board looked like a mirror. I do not know yet whether anything I said will change anything there. But I know that if I had stayed home because I had \'nothing special,\' their board would still look exactly like ours used to — and ours would have one fewer person who had said it out loud and heard how it sounded."',
      },
      {
        type: 'sarah',
        text: '"Kenji asked me, on the first morning of all this: when you are not here, what happens? I spent months not having an answer I believed. Today I had one, and I did not have to invent it — I only had to describe what I had just watched happen, from two hours away, on a day nobody knew I was being asked the question."',
      },
      {
        type: 'sarah',
        text: '"He gave me something today. A folded piece of paper. He told me to open it the next time I am standing across from someone who says they have nothing to teach. I do not know what it says. I have a guess. I think I will know if I am right the day I open it — because by then, I suspect, I will already be living the answer, the way I was already living the answer to his first question before I could say it out loud."',
      },
      {
        type: 'sarah',
        text: '"The path is not well-trodden. It is a path of improvement, nonetheless. Peak two: in progress. Peak three: not yet visible. That used to sound like failure to me. Today it sounds like Wednesday."',
      },

    ], // end scenes

    reflectionQuestions: [
      'Kenji tells Sarah that the most useful evidence is not whether the pressure comes, but what the floor does when it does. Honestly — using evidence from your own floor, not your intentions — where would Kenji place your team on the Four Stages today? What is the one piece of evidence that most influences your answer?',
      'Piotr was given an outcome — "new starters settle in well on Line 3" — not a task. He received a laminated tag, not a job title change, not a pay review, just recognition of something he was already doing. Who on your team is already doing something like this, unofficially, that you have not yet noticed or named?',
      'Tomasz pulled the signal for a problem he was not even sure mattered — and Ewa\'s response confirmed that this was exactly right. Think of the last time someone brought you something small, almost apologetically. What did your response teach them about what is "worth" raising next time?',
      'Sarah told Marek she had "nothing special to teach" Poznań — and was wrong. What is one thing your team does, without ceremony, that you have assumed is too ordinary to be worth sharing with anyone else? Who would benefit from seeing it — and have you ever actually gone to see how they currently do it?',
      'At the start of this course, the question was: when you are not here, what happens? Write your honest answer to that question today — not the answer you would like to give, the one the evidence on your floor actually supports. Then write one sentence about what would need to be different for that answer to improve by even a small amount.',
    ],

    stopAndThinkPrompts: [
      'Find your own equivalent of "the board" — wherever your team\'s current priorities and standards actually live. Is there a "next peak" named on it, however roughly? If not, what would it take to put one there this week — not the summit, just the next visible step?',
      'Identify one outcome — not a task — that you are currently holding onto, that someone on your team could own with the right support. What is the smallest, lowest-risk version of that handover you could make this week?',
      'The next time someone raises a problem with you — today, tomorrow, whenever it happens — notice your very first internal reaction before you speak. Was it closer to "let me fix this" or "what do you see"? Write down what you actually said, and what you wish you had said.',
      'Name one practice, habit, or small fix that works well in your area and that you have never described to anyone outside it. Who is the person or team most likely to benefit from seeing it? What would it take to go and see how they currently handle the same problem — before you tell them anything?',
    ],

    journalPrompt: 'This is your final Genba Ikigai Moment for the course. Return to the question that opened it: when you are not here, what happens? Write your honest answer today, in as much detail as the evidence on your floor actually supports — not your hopes, not your intentions, the evidence. Then write about one specific thing, however small, that is different in your answer today compared to when you first considered this question. If nothing is different yet, write about what the first difference might look like, and when you will look for it. Finally — without naming what it is yet, the way Kenji\'s folded paper remains unopened for Sarah — name one thing you know, from your own experience, that someone else on your floor does not yet know, and that you have not yet gone to share with them.',
  },
};
