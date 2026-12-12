# GENERIC MODULE BUILDING TEMPLATE
## Genba Ikigai Foundations — Modules 1–4

**Version**: 2.0  
**Last Updated**: April 2026  
**Status**: Active — reference for every module build  
**Always pair with**: FOUNDATION_SPECIFICATIONS_v2.md

---

## 📌 HOW THIS TEMPLATE WORKS

This template guides the development of Modules 1–4, one module at a time.

**The golden rule: never build an entire module at once.**

Every step stops and asks for your approval before moving to the next. If a step needs input from you, Claude will ask for it explicitly. If a step needs a Windsurf prompt for the app, Claude will pause and provide one before continuing.

When you are ready to build any module, say:

> *"Let's build Module [number]. Here is my outline: [details]"*

Claude will follow this workflow exactly.

---

## 🔄 WORKFLOW — 13 STEPS

```
STEP 1:  Module outline                    → Present → Wait for approval
STEP 2:  Learning outcomes                 → Present → Wait for approval
STEP 3:  Mark Forkun introduction content  → Ask for input → Draft → Approve
STEP 4:  PDCA integration                  → Present → Wait for approval
STEP 5:  Case study scenario               → Present → Wait for approval
STEP 6:  Lesson 1 plan (Habit 1)          → Ask for input → Draft → Approve
STEP 7:  Build Lesson 1                    → Build → Present → Wait for approval
STEP 8:  Lesson 2 plan (Habit 2)          → Ask for input → Draft → Approve
STEP 9:  Build Lesson 2                    → Build → Present → Wait for approval
STEP 10: Repeat for Lessons 3 and 4        → One at a time
STEP 11: Learner Workspace baseline        → Build → Present → Wait for approval
STEP 12: Genba Ikigai Moment reflection    → Build → Present → Wait for approval
STEP 13: Module Summary                    → Build → Present → Wait for approval
STEP 14: Quiz questions                    → Build → Present → Wait for approval
STEP 15: Final review and quality gates    → Checklist → Confirm complete
```

---

## 📋 CONFIRMED STANDARD STRUCTURE — ALL MODULES 1–4

Every module follows this exact lesson sequence. The sequence is fixed. Do not reorder.

```
MODULE X — [PILLAR NAME] (Habits X–X)

Lesson 1:  Introduction by Mark Forkun + Learning Objectives
           Type: Video (recorded by Mark) + Text & Images + Custom code
           Content: Overview of all 4 habits for this module.
           Mark speaks direct-to-camera, 2–3 minutes.

Lesson 2:  PDCA Integration
           Type: Embed (narrated presentation) + Custom code
           Content: How Plan-Do-Check-Act applies specifically to the
           4 habits in this module. Connects to the PDCA session
           introduced in the Introduction Module.

Lesson 3:  Case Study Part X — Sarah and Kenji
           Type: Custom code (links to companion app)
           Content: ONE integrated scenario showing all 4 habits of this
           module working together in a real situation.
           NOT a separate case study per habit.
           The chapter continues the Sarah/Kenji story arc.
           Directs learner to: Case Study → [Module] in the app.

Lesson 4:  [Habit 1 Name]
           Type: Embed (narrated slides) + Custom code
           Content: Concept explanation + practice activity. 5–15 min.
           NO individual knowledge check.

Lesson 5:  [Habit 2 Name]
           Same structure as Lesson 4.

Lesson 6:  [Habit 3 Name]
           Same structure as Lesson 4.

Lesson 7:  [Habit 4 Name]
           Same structure as Lesson 4.

Lesson 8:  Learner Workspace: Your [Module Name] Baseline
           Type: Custom code
           Content: Self-assessment on all 4 habits in this module.
           Directs to: My Journey → Baseline in the companion app.
           Students rate themselves 1–10 on each of the 4 habits.

Lesson 9:  [Module Name] Reflection — Your Genba Ikigai Moment
           Type: Custom code
           Content: Journal entry prompt reflecting on how all 4 habits
           connect to their own leadership experience.
           Directs to: Journal → New Entry → Genba Ikigai Moment.

Lesson 10: Featured — [Module-relevant content]
           Type: Embed
           Content: NotebookLM wrap-up video or Kaizen Made Easy podcast
           episode relevant to this module's themes.

Lesson 11: Module Summary
           Type: Embed + Custom code
           Content: Quick-reference showing all 4 habits, how they work
           together, key takeaways, and completion checklist.

Lesson 12: Test Your Knowledge!
           Type: Teachable native quiz
           Rules:
           — 5–10 questions
           — Mix of scenario-based AND knowledge questions
           — Scenario questions: all 4 habits applied together in context
           — Knowledge questions: definitions and core concepts
           — NOT habit-specific — module-level understanding only
           — 80% pass threshold
           — Unlocks the next module
```

---

## STEP-BY-STEP GUIDE

---

### STEP 1 — Module Outline

**Purpose**: Establish the module's structure, habit names, and central theme.

**What Claude presents:**
- Module number and pillar title
- The 4 confirmed habit names (from Foundation Specifications)
- The central question or theme tying all 4 habits together
- A brief description of how this module builds on the previous one
- The proposed case study chapter title

**What you provide (if not yet confirmed):**
- Any specific content angle or emphasis for this module
- Mark Forkun's intro topic (what should he say at the start?)
- Any specific real-world context or industry angle

**Claude asks:**
- Does this structure align with your vision?
- Should the habit order change?
- Any specific emphasis for Mark Forkun's introduction?

**Do not proceed to Step 2 until outline is approved.**

---

### STEP 2 — Learning Outcomes

**Purpose**: Define what learners will Know, Understand, and Be Able To Do.

**Format**: Three tiers, matching the Introduction Module structure.

```
By the end of Module X, the learner will be able to:

KNOW
— [Factual statement about Habit 1]
— [Factual statement about Habit 2]
— [Factual statement about Habit 3]
— [Factual statement about Habit 4]

UNDERSTAND
— [Conceptual depth about the pillar as a whole]
— [Why these habits must work together]
— [How this pillar builds on the previous module]
— [One key insight from the case study]

BE ABLE TO DO
— [Specific applied action from Habit 1]
— [Specific applied action from Habit 2]
— [Specific applied action combining multiple habits]
— [One reflective action: journal entry, baseline score, etc.]

THE ONE QUESTION THIS MODULE LEAVES THE LEARNER WITH:
[A single, uncomfortable, honest question]
```

**Claude asks:**
- Are the Know / Understand / Do tiers balanced?
- Is the closing question honest and specific enough?
- Should any outcome connect explicitly to the previous module?

**Do not proceed to Step 3 until outcomes are approved.**

---

### STEP 3 — Mark Forkun Introduction

**Purpose**: Define the content of Mark's direct-to-camera introduction.

**What Claude needs from you:**
- What is the key insight Mark should deliver in this module's intro?
- Should the tone be: challenging, inspirational, reflective, direct?
- Any specific example or story from Mark's experience to reference?

**What Claude provides:**
- Talking points for Mark (bullet form for easy delivery)
- The full narration script for the intro video (for reference only)
- Learning Objectives HTML embed (Teachable Custom Code)

**Talking points template:**
```
— Who this module is for (acknowledge where the learner is now)
— The central problem this pillar addresses
— Why these 4 habits matter before anything else
— One specific moment or example from the Genba
— What the learner will be asked to do differently after this module
— Bridge to the case study: "Let me show you what I mean..."
— Close: "Kaizen yourself first. Enjoy the journey."
```

---

### STEP 4 — PDCA Integration

**Purpose**: Show how Plan-Do-Check-Act connects to this module's 4 habits.

**Every module must include a PDCA connection.** The Introduction Module established PDCA as the governing framework for the entire course. Each module re-applies it to its specific content.

**Format options:**
- A standalone narrated slide section (if PDCA connection is complex)
- An HTML embed showing PDCA applied to this module's habits
- A combined intro/PDCA slide that flows directly into Lesson 1

**What Claude asks:**
- Is the PDCA connection specific and meaningful, or generic?
- Should PDCA be a standalone Teachable lesson, or woven into the intro?

---

### STEP 5 — Case Study Scenario

**Purpose**: Design the ONE integrated case study showing all 4 habits working together.

**Rules:**
- ONE case study per module — not one per habit
- The chapter must continue the Sarah and Kenji story arc
- Sarah's situation in each module builds directly on what happened previously
- Kenji never gives answers — he asks questions and observes
- The case study goes in the companion app as an interactive scene-by-scene experience

**Story arc reference:**
```
Introduction  → Chapter 1: The Diagnosis
Module 1      → Chapter 2: The Mirror
Module 2      → Chapter 3: The Team She Never Built
Module 3      → Chapter 4: Stop Solving, Start Coaching
Module 4      → Chapter 5: The Long Game
```

**Case study structure for each chapter:**
```
Act 1 — The situation (what has happened since last chapter)
Act 2 — The Genba walk or observation (Kenji watches, asks nothing)
Act 3 — The conversation (Kenji's one question lands)
Act 4 — The turn (Sarah's moment of honest realisation)
[End] → 3 reflection questions in the app
       → Pre-loaded journal prompt opens automatically
```

**What Claude asks:**
- Does this scenario feel true to the characters?
- Does it show all 4 habits organically, not as a checklist?
- Is Kenji's question specific and uncomfortable enough?

**Windsurf note**: If the case study chapter needs to be added to the companion app, Claude will provide a Windsurf implementation prompt at this step before continuing.

---

### STEP 6–10 — Individual Lessons (Habits 1–4)

**One lesson at a time. Always ask for input before building.**

#### Before each lesson, Claude asks:
- What is the central concept or metaphor for this habit?
- Is there a specific example from Mark's experience to use?
- Should the lesson reference a real moment from the case study?
- Any specific practice activity format? (reflection, self-assessment, observation task)

#### Lesson structure for each habit:

```
LESSON X — [Habit Name]

Slide deck (narrated PPTX):
— Slide 1: Title (Pattern A) — Habit name, module eyebrow, amber bar
— Slide 2: The problem this habit solves (Pattern B)
— Slide 3: The habit defined — what it is and is not (Pattern B or C)
— Slide 4: What it looks like at the Genba (Pattern B or image placeholder)
— Slide 5: What happens without this habit (Pattern C — contrast)
— Slide 6: How to practise it daily (Pattern D — four actions)
— Slide 7: Kenji's insight (Pattern E — pull quote)
— Slide 8: The one question (Pattern E — closing)

Every slide must have:
— Amber top bar (#F59E0B)
— Gold corner accent (top-right)
— Module eyebrow label (Trebuchet MS, amber, uppercase, charSpacing: 4)
— Full narration script in slide notes (full spoken prose, not bullets)
— Image placeholders with Gemini prompt if concept needs generated image

Teachable Custom Code embed:
— CSS namespace matching this lesson's type (see Foundation Specs)
— DM Sans font loaded from Google Fonts
— Mobile-responsive below 480px
— max-width: 720px
— App path card directing to companion app where relevant
— Footer: "Genba Ikigai — Leading to Serve | Mark Forkun"

Practice activity (in embed or app):
— One specific, mandatory activity
— Must produce something the learner did not have before
  (a written observation, a decision, a named habit to practise)
— NOT optional — frame it as part of the lesson, not an add-on
```

**Do not build Lesson 2 until Lesson 1 is approved.**  
**Do not build Lesson 3 until Lesson 2 is approved.**  
And so on.

---

### STEP 11 — Learner Workspace Baseline

**Purpose**: Self-assessment on all 4 habits in this module. Saved to the companion app.

**Format**: Teachable Custom Code embed directing to `My Journey → Baseline` in the app.

**Content:**
- Brief framing: "Before you move to the next module, take an honest snapshot."
- One guiding question per habit (not a scale — a reflective question that leads to the rating)
- The four dimensions for this module only
- Instruction: rate 1–10, enter in app, scores saved automatically
- Reminder: "You will revisit these at the end of Module 4."

**CSS namespace**: `.ws-` prefix

**Windsurf note**: If the app needs a new module-specific baseline category, provide a Windsurf prompt before this step.

---

### STEP 12 — Genba Ikigai Moment Reflection

**Purpose**: Module-level journal entry connecting all 4 habits to the learner's own experience.

**Format**: Teachable Custom Code embed directing to `Journal → New Entry → Genba Ikigai Moment`.

**Content:**
- One specific, honest prompt (not generic — grounded in this module's content)
- Four guided fields matching the app's entry format:
  - The situation
  - What you noticed
  - What you did or tried
  - What you learned
- Note: this connects to which Ikigai zone(s) the moment touches
- Closing reminder: "Write there, not here."

**CSS namespace**: `.rf-` prefix

---

### STEP 13 — Module Summary

**Purpose**: Quick-reference consolidating all 4 habits and how they work together.

**Format**: Embed (NotebookLM video, 3–4 min) + Teachable Custom Code embed (completion checklist).

**Custom Code embed content:**
- All 4 habit names with one-line essences (not full explanations — the lesson did that)
- How the 4 habits work as a system (one paragraph)
- The module's closing question (the honest one from Step 2)
- Completion checklist before moving on:
  - [ ] Case study chapter read and reflection questions answered in app
  - [ ] All 4 lessons completed
  - [ ] Baseline scores saved in app
  - [ ] Genba Ikigai Moment recorded in app
  - [ ] Knowledge check passed

**CSS namespace**: `.wm-` prefix

---

### STEP 14 — Quiz Questions

**Purpose**: Module-level assessment testing all 4 habits working together.

**Rules:**
- 5–10 questions total
- Mix of scenario-based AND knowledge questions
- NOT one question per habit — module-level understanding
- Scenario questions: present a realistic leadership situation and ask which habits apply, why, or what the leader should do
- Knowledge questions: definitions, key concepts, the "what" not just the "why"
- 80% pass threshold — must pass to unlock next module
- Built natively in Teachable (no custom code required)

**Example question types:**
```
SCENARIO:
Sarah notices her team has stopped surfacing problems. 
Which two habits from Module X are most directly relevant? 
Explain why.

KNOWLEDGE:
Which of the following best describes [Habit Name]?
A) [Correct definition]
B) [Plausible but wrong]
C) [Common misconception]
D) [Related but different concept]

INTEGRATED:
A leader consistently solves problems faster than their team.
They believe this is efficient. Which habit would Kenji ask 
them to reflect on, and what question would he ask?
```

---

### STEP 15 — Final Review and Quality Gates

Before marking any module complete, verify every item in this checklist:

**Structure:**
- [ ] Introduction by Mark Forkun + Learning Objectives present
- [ ] PDCA integration present (lesson 2)
- [ ] ONE integrated Sarah & Kenji case study (all 4 habits, not per habit)
- [ ] 4 individual habit lessons (no inter-lesson knowledge checks)
- [ ] Module-level Learner Workspace baseline (directs to app)
- [ ] Module-level Genba Ikigai Moment reflection (directs to app journal)
- [ ] Featured content embed present
- [ ] Module Summary present (all 4 habits integrated)
- [ ] Quiz present (5–10 Qs, mix scenario + knowledge, 80% threshold)

**Slides:**
- [ ] All slides use exact hex codes from Foundation Specifications
- [ ] Every slide has: amber top bar + gold corner accent + eyebrow label
- [ ] Fonts: Georgia for display, Trebuchet MS for body — nothing else
- [ ] Narration scripts in slide notes are full spoken prose (not bullets)
- [ ] Image placeholders include Gemini prompts immediately following

**Teachable Embeds:**
- [ ] Each embed uses correct CSS namespace prefix (see Foundation Specs)
- [ ] Each embed loads DM Sans from Google Fonts
- [ ] Each embed is mobile-responsive (single column below 480px)
- [ ] max-width: 720px on all root divs
- [ ] No mention of Yokoten Publications anywhere
- [ ] No mention of AI tools or generation anywhere
- [ ] Footer: "Genba Ikigai — Leading to Serve | Mark Forkun"

**Habit names:**
- [ ] All habit names match exactly the confirmed list in Foundation Specifications
- [ ] No alternate names, shortened names, or paraphrased names used

**App integration:**
- [ ] Case study chapter present in companion app (or Windsurf prompt provided)
- [ ] Baseline activity directs to correct app path
- [ ] Genba Moment reflection directs to correct app path
- [ ] Module locked in Teachable until quiz is passed

---

## 🛠️ WINDSURF INTEGRATION

### When to Request a Windsurf Prompt

Pause module development and request a Windsurf prompt when:

- A new case study chapter needs to be added to the companion app
- A new module-specific baseline category is needed in the app
- A new journal entry type is required
- A new lesson type or interaction is needed that does not currently exist
- Any app feature that does not currently exist is required for the module

### How to Request

Say in this chat:

> *"I need a Windsurf prompt for: [description of feature needed]"*

Include:
- What the learner should be able to do
- Which module and lesson it belongs to
- Whether it connects to existing data (journal, baseline, habits)
- Any specific UI or workflow details

### What Claude Will Provide

```
WINDSURF DEVELOPMENT PROMPT

Feature: [Feature name]
Module: [Which module]
Requirement: [What it does and why]

IMPLEMENTATION STEPS:
1. [Specific step in Windsurf]
2. [Specific step in Windsurf]
3. [Testing step]

CODE REFERENCES:
— Existing pattern to follow: [file / component reference]
— Similar feature already implemented: [reference]

TESTING CHECKLIST:
— [ ] Local development test
— [ ] Mobile responsiveness verified
— [ ] Deploy to Vercel

DEPLOYMENT:
— [ ] Push to main branch
— [ ] Verify on production URL
— [ ] Return "Feature complete and deployed" to Claude
```

### Important

**Before requesting any Windsurf prompt**, ask Claude for the latest version of the app summary so the prompt is based on the current state of the codebase — not a previous version.

---

## 📁 MODULE HANDOFF AND CONTINUITY

### Saving Completed Modules as Project Files

Once a module is approved and complete:
1. Save the full module outline, all assets, and all embed files as a project file
2. Name it: `MODULE_[number]_COMPLETE.md`
3. Reference it in Project Instructions alongside the Foundation Specifications

### Building Each Module on the Previous

```
Module 1 builds on: Foundation Specifications + Introduction Module
Module 2 builds on: Foundation Specifications + Module 1
Module 3 builds on: Foundation Specifications + Modules 1 + 2
Module 4 builds on: Foundation Specifications + Modules 1 + 2 + 3
```

When starting a new module, Claude references the completed previous module to ensure:
- Sarah and Kenji's story continues naturally
- The learner's baseline journey progresses logically
- The PDCA connection builds rather than repeats
- Learning outcomes escalate appropriately across modules

### Between Sessions

If you need to pause and resume in a new chat or session, say:

> *"Continuing Module [X] development. Step [Y] was last completed. Reference FOUNDATION_SPECIFICATIONS_v2.md and GENERIC_MODULE_TEMPLATE_v2.md."*

Claude will load the project files and resume from the correct step.

---

## 📊 MODULE CONTENT REFERENCE

### Confirmed Module Content — Pillars and Habits

| Module | Pillar | Habits | Case Study Chapter |
|--------|--------|--------|-------------------|
| 1 | Leading Self | 1: Hansei / 2: Humility / 3: Integrity / 4: Respect | Chapter 2: The Mirror |
| 2 | Leading the Tribe | 5: Visual Management / 6: Building the Tribe / 7: Mendoumi / 8: Celebrating | Chapter 3: The Team She Never Built |
| 3 | Leading Through Problem-Solving | 9: Improving Flow / 10: Problem-Solving Coach / 11: Knowing the Numbers / 12: Facts and Foxes | Chapter 4: Stop Solving, Start Coaching |
| 4 | Leading Culture Change | 13: PDCA — Climbing the Mountain / 14: Engaging Others / 15: Andon / 16: Yokoten | Chapter 5: The Long Game |

---

## ❓ FAQ

**Q: Can I skip steps?**  
No. The step-by-step approach prevents rework and ensures content quality. Each step is an approval gate.

**Q: Can I build multiple lessons at once?**  
No. Build one, review, approve, then build the next. One lesson at a time maintains quality and allows refinement.

**Q: What if I do not like the first lesson output?**  
Ask for revisions at Step 7 before moving to Lesson 2. Do not proceed until satisfied.

**Q: Can I reorder the lesson sequence?**  
Yes, if needed — update the learning outcomes in Step 2 to match the new order, then resume from Step 6.

**Q: What if a new app feature is needed?**  
Pause. Request a Windsurf prompt. Wait for the feature to be built and deployed. Resume module development with confirmation.

**Q: What habit names do I use?**  
Always use the exact names from Foundation Specifications v2.0. Never paraphrase, shorten, or substitute.

**Q: How do I adjust the narration voice for a specific module?**  
State the adjustment at Step 3. The master voice template is in Foundation Specifications. Any adjustment applies to that module only.

**Q: Should I share Teachable embed code with Windsurf?**  
No. Teachable embeds are for the course platform only. Windsurf handles app feature changes only.

**Q: How long does each module take to build?**  
Approximately 2–3 hours of active back-and-forth, spread across multiple sessions. Do not try to build a complete module in one sitting.

---

## 📞 QUICK REFERENCE TABLE

| Step | Claude does | You do |
|------|-------------|--------|
| 1 | Presents module outline | Approve or refine |
| 2 | Presents learning outcomes (Know/Understand/Do) | Approve or refine |
| 3 | Asks for Mark's input, drafts intro content | Review and approve |
| 4 | Presents PDCA integration | Approve or refine |
| 5 | Presents case study scenario | Approve or refine |
| 6 | Asks for Lesson 1 input, presents plan | Approve plan |
| 7 | Builds Lesson 1 (slides + embed + narration) | Review and approve |
| 8–10 | Repeats 6–7 for Lessons 2, 3, 4 | Review each one |
| 11 | Builds Learner Workspace baseline embed | Review and approve |
| 12 | Builds Genba Moment reflection embed | Review and approve |
| 13 | Builds Module Summary | Review and approve |
| 14 | Builds quiz questions | Review and approve |
| 15 | Runs quality checklist | Confirm all items |

---

**END OF GENERIC MODULE BUILDING TEMPLATE v2.0**

*This template supersedes v1.0. Save as project file. Use for every module. Reference FOUNDATION_SPECIFICATIONS_v2.md alongside it at all times.*
