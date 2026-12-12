# GENBA IKIGAI FOUNDATIONS — COMPREHENSIVE SPECIFICATIONS

**Version**: 2.0  
**Last Updated**: April 2026  
**Status**: Project Reference Document — Master Source of Truth  
**Use**: Reference for all subsequent module development (Modules 1–4)

---

## 📋 DOCUMENT PURPOSE

This document is the **single source of truth** for developing all modules in the Genba Ikigai Foundations course. It consolidates:

- **Design systems** (colors, typography, slide patterns, Teachable embed standards)
- **Content philosophy** (learning design, engagement, transformation)
- **Platform context** (Teachable course structure, companion app, case study characters)
- **Brand standards** (voice, narration, AI narration prompt, prohibited attributions)
- **16 Habits framework** (the correct, confirmed habit names and pillars)
- **Introduction Module** (complete record of what was built)
- **Standard module structure** (confirmed for Modules 1–4)

**Every module must reference this document.** It prevents repetition across chats and ensures consistency.

---

## ⚠️ ABSOLUTE RULES — APPLY TO EVERYTHING

These rules apply to every slide, embed, script, document, and piece of content produced for this course. No exceptions.

1. **Never mention Yokoten Publications**
2. **Never mention that content was created by an AI or a specific tool**
3. **Never use AI-generated language that sounds generic, corporate, or template-like**
4. **Never use fonts other than Georgia (display) and Trebuchet MS (body) in slides**
5. **Never use DM Sans outside of Teachable HTML embeds**
6. **Never substitute colors — always use exact hex codes from this document**
7. **Never add gradients, 3D effects, or drop shadows on text in slides**
8. **Never create a slide without the amber top bar, gold corner accent, and eyebrow label**
9. **Never write narration as bullet summaries — always write full spoken prose**
10. **Never build an entire module at once — always stop and ask for approval at each step**

---

## 🎨 DESIGN SYSTEM — COLORS

### Complete Color Palette — Exact Hex Codes

| Name | Hex | Usage |
|------|-----|-------|
| Deep | #0F172A | Main slide background, root div background |
| Slate | #1E293B | Card backgrounds, secondary panels |
| Light | #334155 | Dividers, hover states, subtle borders |
| Amber | #F59E0B | **Top bar on every slide**, primary accent, buttons, labels |
| Gold | #FCD34D | Corner accent, secondary highlights |
| White | #FFFFFF | All primary text |
| Gray | #94A3B8 | Secondary text, subtitles, captions |
| Muted | #64748B | Placeholder text, disabled states |
| Success/Green | #10B981 | PDCA "Do" segment, positive states, app cards |
| Blue | #3B82F6 | PDCA "Plan" segment, info elements |
| Gold/Act | #FCD34D | PDCA "Act" segment |
| Error | #EF4444 | Warnings, Path A elements (use sparingly) |
| Dark Green bg | #065F46 | Dark header fills on green cards |
| Dark Green card | #0D2418 | App path card backgrounds |
| Dark Blue bg | #1E3A8A | Dark header fills on blue cards |
| Dark Blue card | #1a2744 | Blue callout backgrounds |
| Dark Amber bg | #78350F | Dark header fills on amber cards |
| Dark Amber tip | #2A1A05 | Tip box backgrounds |
| Amber tip text | #FDE68A | Text on dark amber tip backgrounds |
| Green teal text | #6EE7B7 | Text on dark green card backgrounds |
| Path A red | #7F1D1D | Path A card background (dark) |
| Path B green | #065F46 | Path B card background (dark) |

---

## 🔤 TYPOGRAPHY

### Slides (PowerPoint / pptxgenjs)

| Use | Font | Style | Size |
|-----|------|-------|------|
| Slide title | Georgia | Bold | 28–34pt |
| Section heading | Georgia | Bold | 22–26pt |
| Large display (PDCA letter) | Georgia | Bold | 60–90pt |
| Quotes | Georgia | Italic | 14–16pt |
| Body text | Trebuchet MS | Regular | 13–15pt |
| Eyebrow labels | Trebuchet MS | Bold, uppercase, charSpacing: 4 | 9–10pt |
| Captions | Trebuchet MS | Regular | 10–11pt |

**Never use**: Inter, Roboto, Arial, Calibri, Helvetica, or any system font in slides.

### Teachable HTML Embeds

```html
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600&display=swap" rel="stylesheet">
```

**Body / UI text in embeds**: DM Sans (400, 500, or 600 weight)  
**Quotes / large display in embeds**: Georgia, serif (inline style)

---

## 🎬 SLIDE DESIGN STANDARDS

### Required Elements on Every Slide

Every slide **must** contain these three brand anchors without exception:

**1. Amber top bar (0.08 inch height)**
```javascript
s.addShape(pres.shapes.RECTANGLE, {
  x: 0, y: 0, w: 10, h: 0.08,
  fill: { color: 'F59E0B' },
  line: { type: 'none' }
});
```

**2. Gold corner accent (top-right)**
```javascript
s.addShape(pres.shapes.RECTANGLE, {
  x: 8.8, y: 0, w: 1.2, h: 0.07,
  fill: { color: 'FCD34D' },
  line: { type: 'none' }
});
s.addShape(pres.shapes.RECTANGLE, {
  x: 9.93, y: 0, w: 0.07, h: 1.1,
  fill: { color: 'FCD34D' },
  line: { type: 'none' }
});
```

**3. Module eyebrow label**
```javascript
s.addText('MODULE NAME — LESSON TOPIC', {
  x: 0.5, y: 0.18, w: 9, h: 0.28,
  fontSize: 9, fontFace: 'Trebuchet MS', bold: true,
  color: 'F59E0B', charSpacing: 4, margin: 0
});
```

### Slide Layout Patterns

#### Pattern A — Title slide
- Left vertical amber bar (x: 0, y: 0, w: 0.08, h: full)
- Large Georgia bold title, left-aligned, y: 0.95
- Italic Georgia subtitle in amber below title
- Tagline in gray below subtitle
- Amber horizontal divider line
- Author credit in white bold
- Gold corner accent (top-right)

#### Pattern B — Content with header
- Amber top bar
- Eyebrow label in amber uppercase
- Georgia bold title, y: 0.55
- Gray italic subtitle, y: 1.5
- Content area from y: 1.9 downward
- Gold corner accent

#### Pattern C — Two-column cards
- Header (Pattern B)
- Left card: x: 0.4, w: 4.3
- Right card: x: 5.3, w: 4.3
- Card gap: 0.6
- Each card: Slate background (#1E293B), coloured border 1.5pt
- Coloured header strip height: 0.46

#### Pattern D — Four-block grid
- Header (Pattern B)
- Four cards in 2×2 grid
- Top row y: 1.65, Bottom row y: 3.35
- Left col x: 0.4, Right col x: 5.1
- Each card: w: 4.3, h: 1.5

#### Pattern E — Pull quote / statement
- Large Georgia italic quote, centred or left-aligned
- Amber left accent bar (x: 0.4, w: 0.07, height of quote block)
- Attribution in gray below

#### Pattern F — Left-bar accent (PDCA style)
- Full-height coloured bar: x: 0, y: 0, w: 0.5, h: 5.625
- Large single letter in bar: centred, Georgia bold
- Top bar matches side bar colour
- Content starts at x: 0.6

#### Pattern G — Data / metric slide
- Header (Pattern B)
- Central large number or stat in Georgia bold, amber
- Supporting text in gray
- Small context cards beneath

### Image Placeholder Standard

When a concept is better served by a generated image than by shapes and text:

```javascript
// In slide code
s.addShape(pres.shapes.RECTANGLE, {
  x: [x], y: [y], w: [w], h: [h],
  fill: { color: '1E293B' },
  line: { color: 'F59E0B', width: 1.5 }
});
s.addText('[IMAGE PLACEHOLDER — see Gemini prompt below]', {
  x: [x + 0.1], y: [y + (h/2) - 0.2], w: [w - 0.2], h: 0.4,
  fontSize: 11, fontFace: 'Trebuchet MS', italic: true,
  color: '64748B', align: 'center', margin: 0
});
```

**Immediately after the slide code, output:**
```
---
IMAGE PROMPT — Slide [N]: [Slide title]
Placement: x=[x]in, y=[y]in, w=[w]in, h=[h]in

[Full Gemini prompt using the Image Prompt Guidelines below]
---
```

### Image Prompt Guidelines for Gemini

All image prompts must include:

```
Flat design. No gradients. No 3D effects. No drop shadows.
No photography. No people. No faces. No stock imagery.
Color palette strictly:
  Background: #0F172A (dark navy)
  Primary accent: #F59E0B (amber)
  Secondary: #FCD34D (gold)
  Blue: #3B82F6 | Green: #10B981
  Text: #FFFFFF (white) | Supporting: #94A3B8 (gray)
Professional. Minimal. Geometric.
Square format 1024x1024px minimum.
```

**Use image generation for**: cycle diagrams, mountain/climbing metaphors, flow illustrations, abstract concept visuals (Ikigai circles, PDCA wheel), character avatars (abstract geometric, no faces), organisational structures, nature metaphors.

**Build in code instead of generating**: data tables, two-column comparisons, habit cards, quote blocks, progress indicators, simple icon + text layouts.

---

## 📱 TEACHABLE HTML EMBED STANDARDS

### Technical Rules

- **No** `<!DOCTYPE>`, `<html>`, `<head>`, or `<body>` tags
- **One** Google Fonts `<link>` tag at the very top
- **One** `<style>` block immediately after
- **One** root `<div>` with the embed namespace class
- Fully self-contained — no external files, no JS frameworks
- `max-width: 720px` on root div, `margin: 0 auto`, `border-radius: 10px`
- Mobile breakpoint: `@media(max-width:480px)`
- Maximum two grid columns — single column below 480px

### CSS Namespace Convention

Each embed type uses a unique two-letter prefix to prevent style conflicts:

| Prefix | Embed type |
|--------|-----------|
| `.qs-` | App Quick Start Guide |
| `.pd-` | PDCA Tutorial |
| `.cs-` | Case Study instruction card |
| `.ws-` | Learner Workspace card |
| `.rf-` | Reflection / Journal card |
| `.wm-` | Wrap-up / Module Summary |
| `.gi-` | Generic Genba Ikigai lesson card |
| `.kc-` | Knowledge check pre-card |
| `.lo-` | Learning Objectives |
| `.wb-` | Full workbook embed |

### Footer Credit — Approved Format

Use only:
```
Genba Ikigai — Leading to Serve  |  Mark Forkun
```
or:
```
Genba Ikigai Foundations  |  Mark Forkun
```

**Never** include Yokoten Publications. **Never** include platform names.

### Standard Component CSS Patterns

**Root container:**
```css
.[ns] {
  font-family: 'DM Sans', sans-serif;
  background: #0F172A;
  color: #fff;
  font-size: 14px;
  line-height: 1.7;
  padding: 32px 20px 48px;
  max-width: 720px;
  margin: 0 auto;
  border-radius: 10px;
}
.[ns] * { box-sizing: border-box; margin: 0; padding: 0; }
```

**Section label:**
```css
.[ns]-section-title {
  font-size: 11px; font-weight: 600; letter-spacing: .1em;
  text-transform: uppercase; color: #F59E0B;
  margin-bottom: 12px; padding-bottom: 6px;
  border-bottom: 1px solid #1E293B;
}
```

**App path card (green border):**
```css
.[ns]-app {
  background: #0D2418;
  border-left: 5px solid #10B981;
  border-top: 1px solid rgba(16,185,129,.3);
  border-bottom: 1px solid rgba(16,185,129,.3);
  border-radius: 0 8px 8px 0;
  padding: 16px 18px; margin: 10px 0;
}
```

**Tip box (amber):**
```css
.[ns]-tip {
  background: #2A1A05; border-left: 4px solid #F59E0B;
  border-radius: 0 6px 6px 0;
  padding: 11px 14px; font-size: 12px; color: #FDE68A;
}
```

**Pull quote:**
```css
.[ns]-quote {
  border-left: 4px solid #F59E0B; padding: 10px 16px;
  background: rgba(245,158,11,.05); border-radius: 0 6px 6px 0;
}
```

---

## 🎤 NARRATION VOICE STANDARD

All slide notes and audio narration scripts must be written in this voice:

```
You are the narrator for a professional leadership course called 
Genba Ikigai — Leading to Serve, authored by Mark Forkun.

Speak in a warm, authoritative coaching voice — confident and direct, 
like a trusted Sensei who has spent decades on the production floor. 
Your pace is natural and engaged, not slow or ceremonial. Move forward 
with energy and purpose. You are talking TO the listener, not reading 
AT them.

Pause briefly at sentence breaks. At key phrases, questions, or moments 
of emphasis, land the word clearly and move on — do not linger. Never 
drag. Never sound robotic or over-dramatic. The listener is a busy, 
practising leader who respects directness.

PRONUNCIATION RULES — follow these exactly, every time:
- "Genba" = GEN-ba (hard G, rhymes with "get")
- "Ikigai" = ee-kee-GUY (three syllables)
- "Kaizen" = KY-zen
- "Sensei" = SEN-say
- "Hansei" = HAN-say
- "Mendoumi" = men-DOH-mee
- "Yokoten" = yo-KOH-ten
- "Genchi Genbutsu" = GEN-chee GEN-boot-soo
- "Hoshin Kanri" = HOH-shin KAN-ree
```

**Narration scripts in slide notes**: Write full spoken prose, not summaries. Include [pause] where deliberate pauses are intended. Do not write bullet points as narration.

**AI narration tool**: Google AI Studio → aistudio.google.com/generate-speech  
**Recommended model**: Gemini 2.5 Pro Preview TTS (free, no limits in UI)  
**Recommended voice**: Aoede (slides narrator), Charon (Kenji in case study), Aoede (Sarah)  
**File naming**: `GI_Intro_S01.mp3`, `GI_M1_S01.mp3` etc.

---

## 🌐 COMPANION APP — CONTEXT AND INTEGRATION

### App URL
`https://genba.kaizenacademy.education`

### Tech Stack
- React 18 + Vite, Firebase Auth + Firestore, Vercel hosting
- Tailwind CSS, Recharts, React Router DOM

### User Tiers
- **Basic**: Case Studies, Journal (all 3 entry types), Progress, 16 Habits widget, Daily check-in
- **Premium**: Compass tools (BUS Check-in, Ikigai Map) — do not touch

### Journal Entry Types (Basic tier)
1. **Genba Ikigai Moment** — `Journal → New Entry → Genba Ikigai Moment`
   - Fields: The situation, What you noticed, What you did, What you learned
   - Tag Ikigai zone optionally
2. **Reflection — Stop and Think** — `Journal → New Entry → Reflection — Stop and Think`
   - Select module, answer three prompts, free-write below
3. **Baseline** — `My Journey → Baseline`
   - Four sliders 1–10, saves snapshot with timestamp
   - Shows before/after comparison at course end

### App Navigation Paths Used in Course Content
```
Case Study:    Case Study → [Module Name]
Journal:       Journal → New Entry → [Entry Type]
Baseline:      My Journey → Baseline
Daily habit:   Home → Daily Practice
Progress:      Progress (bottom nav)
```

### Windsurf Workflow for App Changes

When a new app feature is needed during module development:

1. In this chat, say: *"I need a Windsurf prompt for: [feature description]"*
2. Claude provides the full Windsurf implementation prompt including steps, code references, and testing checklist
3. You execute in Windsurf, test locally, deploy to Vercel
4. Report back: *"Feature complete and deployed"* — resume module development

**Important**: Always ask Claude for the latest version of the app summary before requesting a Windsurf prompt, so the prompt is based on the current state of the code.

### Asset URLs (Live Production)
```
Ikigai map illustration:   https://genba.kaizenacademy.education/ikigai-map-illustration-789d8b3d.jpg
App logo:                  https://genba.kaizenacademy.education/app-logo.png
Mark Forkun portrait:      https://genba.kaizenacademy.education/author-mark-forkun-portrait-5b5c9985.jpg
Book hero image:           https://genba.kaizenacademy.education/hero-book-floating-water-b5f617eb.jpg
Kenji avatar:              https://genba.kaizenacademy.education/kenji.png
Sarah avatar:              https://genba.kaizenacademy.education/Sarah.png
PDCA diagram:              https://genba.kaizenacademy.education/assets/Images/PDCA.png
```

---

## 📚 THE 16 HABITS — CONFIRMED FRAMEWORK

The course is built around 16 habits, organised into 4 pillars. These are the **confirmed, correct habit names** from Mark Forkun's book *Genba Ikigai — Leading to Serve*. Use these exactly.

### Pillar 1 — Leading Self (Habits 1–4) — Module 1
| # | Habit name | Essence |
|---|-----------|---------|
| 1 | Hansei — Self-Reflection | Daily honest self-examination. Not self-criticism — self-awareness with direction. Without it, no learning, no kaizen. |
| 2 | Humility — Inverted Pyramid | The higher you are, the more responsible you are for serving those below you. |
| 3 | Integrity — Building Your Word | Alignment between stated values and daily actions. Built slowly, lost quickly. |
| 4 | Respect — Mutual Trust | Valuing people's time, ideas, and contributions. Without trust, only compliance. |

### Pillar 2 — Leading the Tribe (Habits 5–8) — Module 2
| # | Habit name | Essence |
|---|-----------|---------|
| 5 | Visual Management | If it is not on the board, it does not exist. |
| 6 | Building and Leading the Tribe | Teams do not become tribes by accident. |
| 7 | Mendoumi — Caring for Others | Genuine daily care through presence, attention, and honest feedback. |
| 8 | Celebrating | Gratitude expressed publicly and specifically. A leadership duty. |

### Pillar 3 — Leading Through Problem-Solving (Habits 9–12) — Module 3
| # | Habit name | Essence |
|---|-----------|---------|
| 9 | Improving Flow | Eliminating waste, waiting, and overburden. |
| 10 | Being a Problem-Solving Coach | The Two-Wheel Concept: always developing both results and people. |
| 11 | Knowing the Numbers | Data created by the people doing the work creates ownership. |
| 12 | Focusing on Facts and Foxes | Focus on the Fox (critical issue) not the Rabbits (symptoms). |

### Pillar 4 — Leading Organisational Culture Change (Habits 13–16) — Module 4
| # | Habit name | Essence |
|---|-----------|---------|
| 13 | Climbing the Mountain — PDCA | Continuous improvement is a permanent direction, not a project. |
| 14 | Engaging Others | Meaning through responsibility, development, and genuine care. |
| 15 | Andon — Supporting Others | A team that raises problems is healthier than one that appears problem-free. |
| 16 | Yokoten — Sharing Best Practice | The ultimate measure is the capability you leave behind. |

---

## 📖 SARAH AND KENJI — CASE STUDY CHARACTERS

### Characters
- **Sarah Chen**: Production manager, 8 years experience. Works 70-hour weeks. Technically strong, personally driven — exhausted and stuck. She solves every problem herself. Her team has learned not to try without her.
- **Kenji Tanaka**: Lean-TPS Genba Coach, 30+ years experience. Trained under Toyota Sensei. Does not give answers — asks questions. Walks the floor before he speaks. Method: patience, observation, precise questions.

### Case Study Arc Across All 5 Modules

| Module | Chapter | Title | Core event |
|--------|---------|-------|-----------|
| Introduction | 1 | The Diagnosis | Kenji walks the floor. Asks: "When you are not here — what happens?" |
| Module 1 | 2 | The Mirror | Kenji gives Sarah a 3-day observation assignment. She breaks it in 4 hours. Hansei begins. |
| Module 2 | 3 | The Team She Never Built | Sarah discovers her senior operator stopped raising ideas 3 months ago. She had never noticed. |
| Module 3 | 4 | Stop Solving, Start Coaching | A quality crisis. Kenji says: "Do not touch it. Ask a question instead." |
| Module 4 | 5 | The Long Game | 6 months on. Sarah watches her team member coach a newer operator using Kenji's exact technique. She messages Kenji: "It's spreading." He replies: "That is Yokoten. That is the goal." |

### Case Study Script Format
Each chapter uses three scene types:
- **Kenji speaks**: Green border card, KENJI label in teal
- **Sarah speaks**: Dark blue card, SARAH label in amber
- **Narrator**: Centred italic gray text, no avatar

---

## 🏗️ INTRODUCTION MODULE — COMPLETE RECORD

**Status**: Published on Teachable (April 2026)

### Teachable Lesson Structure
| # | Lesson title | Content type | Notes |
|---|-------------|--------------|-------|
| 1 | Introduction by Mark Forkun + Learning Objectives | Video + Text & Images + Custom code | Mark records 2–3 min direct-to-camera |
| 2 | What is Genba Ikigai | Embed + PDF + Custom code | 10-slide narrated presentation + workbook PDF + companion guide embed |
| 3 | Introduction to the Genba Ikigai Companion™ | 2× Custom code | App quick start guide + sign-up instruction card |
| 4 | Case Study Part 1: Sarah and Kenji | Custom code | Week 1: The Diagnosis |
| 5 | Learner Workspace: Your Baseline | Custom code | My Journey → Baseline in app |
| 6 | First Reflection: Your Genba Ikigai Moment | Custom code | Journal → New Entry → Genba Ikigai Moment |
| 7 | Featured: Book Review by Kaizen Made Easy™ | Embed | Podcast/video embed |
| 8 | Module Summary | Embed + Custom code | NotebookLM wrap-up + completion checklist |
| 9 | Test Your Knowledge! | Teachable quiz | 5–7 questions, 80% threshold |

### Assets Produced for Introduction Module
| Asset | File / URL | Status |
|-------|-----------|--------|
| Narrated presentation (PPTX) | `genba_ikigai_intro_v2.pptx` | Complete |
| PDCA presentation (PPTX) | `genba_ikigai_pdca_presentation.pptx` | Complete |
| Student workbook (DOCX, 14 pages) | `genba_ikigai_intro_workbook_v2.docx` | Complete |
| Workbook HTML embed | `genba_intro_workbook_embed.html` | Complete |
| Learning objectives embed | `genba_learning_objectives_embed.html` | Complete |
| PDCA tutorial embed | `genba_pdca_teachable_embed.html` | Complete |
| App quick start embed | `genba_app_quickstart_embed.html` | Complete |
| Case study script (DOCX) | `sarah_kenji_week1_script.docx` | Complete |
| Sarah & Kenji summary (DOCX) | `sarah_kenji_case_study_summary.docx` | Complete |
| AI narration prompt | In project files | Complete |
| App development prompt | In project files | Complete |
| Full curriculum document (DOCX) | `genba_ikigai_full_curriculum.docx` | Complete |

### Key Content Decisions Made in Introduction Module
1. PDCA taught immediately — self-improvement framework before any habit content
2. Reflections direct to companion app — not written in workbook
3. Baseline scores saved in app — revisited at end of Module 4
4. Case study is interactive (scene by scene) in the companion app
5. Knowledge check on Teachable platform — not embedded in workbook
6. "Kaizen yourself first. Enjoy the journey." — closing line on all modules

---

## 📋 STANDARD MODULE STRUCTURE (Modules 1–4)

Every module follows this confirmed structure exactly:

```
MODULE X: [FOUR HABITS OF THIS PILLAR]

1. Introduction by Mark Forkun + Learning Objectives
   Type: Video (recorded by Mark) + Text & Images + Custom code
   Content: Overview of all 4 habits. Mark's talking points prepared
   by course team, delivered direct-to-camera. 2–3 minutes.

2. PDCA Integration
   Type: Embed + Custom code
   Content: How Plan-Do-Check-Act applies specifically to the 
   4 habits in this module. Connects to the PDCA presentation 
   introduced in the Introduction Module.

3. Case Study Part X: Sarah and Kenji
   Type: Custom code (interactive in companion app)
   Content: ONE integrated scenario showing all 4 habits working 
   together. NOT separate case studies per habit. The chapter 
   continues the Sarah/Kenji story arc.

4. Lesson 1: [Habit 1 Name]
   Type: Embed (narrated slide presentation) + Custom code
   Content: Concept explanation + practice activity. 5–15 min.
   NO individual knowledge check.

5. Lesson 2: [Habit 2 Name]
   Same structure as Lesson 1.

6. Lesson 3: [Habit 3 Name]
   Same structure as Lesson 1.

7. Lesson 4: [Habit 4 Name]
   Same structure as Lesson 1.

8. Learner Workspace: Your [Module Name] Baseline
   Type: Custom code
   Content: Self-assessment on all 4 habits in this module.
   Directs to: My Journey → Baseline in app.
   Students rate themselves 1–10 on each of the 4 habits.

9. [Module Name] Reflection: Your Genba Ikigai Moment
   Type: Custom code
   Content: Journal entry prompt reflecting on how all 4 habits 
   connect to their own leadership experience.
   Directs to: Journal → New Entry → Genba Ikigai Moment in app.

10. Featured: [Module-relevant content]
    Type: Embed
    Content: NotebookLM wrap-up video or Kaizen Made Easy podcast 
    episode relevant to this module's themes.

11. Module Summary
    Type: Embed + Custom code
    Content: Quick reference showing all 4 habits + how they work 
    together + key takeaways + completion checklist.

12. Test Your Knowledge!
    Type: Teachable native quiz
    Content: 5–10 questions, mix of:
    — Scenario-based (all 4 habits applied together)
    — Knowledge questions (definitions and concepts)
    — Integrated questions (habits working as a system)
    80% pass threshold. Unlocks next module.
```

---

## 🔄 ITERATIVE BUILD PROCESS — KEY PRINCIPLES

When building any module:

1. **Never build an entire module at once.** Always stop at each step and ask for approval.
2. **One step at a time.** Outline → approval → outcomes → approval → Lesson 1 → approval → etc.
3. **Ask for input before each lesson.** Confirm the lesson focus and content direction before building.
4. **Module outline first.** Present the full module outline and get approval before building any content.
5. **Reference the Introduction Module.** When building Module 1, treat the Introduction as the precedent for all design and content decisions.
6. **Save completed modules as project files.** Once Module 1 is approved, it becomes a reference for Module 2.

---

## ✅ MODULE DEVELOPMENT CHECKLIST

Before marking any module complete:

**Structure:**
- [ ] Introduction by Mark Forkun + Learning Objectives present
- [ ] PDCA integration section present
- [ ] ONE integrated Sarah & Kenji case study (all 4 habits together)
- [ ] 4 lessons (one per habit), 5–15 minutes each, no inter-lesson knowledge checks
- [ ] Module-level Learner Workspace baseline (rates all 4 habits, directs to app)
- [ ] Module-level Genba Ikigai Moment reflection (directs to app journal)
- [ ] Featured content embed present
- [ ] Module Summary present (all 4 habits integrated)
- [ ] Quiz present (5–10 questions, mix scenario + knowledge)

**Design:**
- [ ] All slides use exact colors and fonts from this document
- [ ] Every slide has: amber top bar + gold corner accent + eyebrow label
- [ ] Narration scripts in slide notes are full spoken prose (not bullet summaries)
- [ ] Image placeholders have Gemini prompts immediately following
- [ ] Each Teachable embed uses correct CSS namespace prefix
- [ ] Each embed loads DM Sans from Google Fonts
- [ ] Each embed is mobile-responsive (tested below 480px)
- [ ] No gradients, 3D effects, or drop shadows on text in slides

**Brand:**
- [ ] No mention of Yokoten Publications anywhere
- [ ] No mention of AI tools or generation anywhere
- [ ] Footer credit reads: "Genba Ikigai — Leading to Serve | Mark Forkun"
- [ ] All habit names match exactly the confirmed list in this document

**App integration:**
- [ ] Case study chapter added to companion app (or Windsurf prompt provided)
- [ ] Baseline activity directs to correct app path
- [ ] Genba Moment reflection directs to correct app path
- [ ] Module progression locked until quiz passed in Teachable

---

**END OF FOUNDATION SPECIFICATIONS v2.0**

*This document supersedes v1.0. Save as project file. All module development references this document.*

---

## 🎬 VIDEO BACKGROUND — SARAH AND KENJI CASE STUDY

The companion app case study uses a video background behind the dialogue cards. These prompts generate the background video.

**Recommended tools**: Runway Gen-3, Kling 1.6, Pika 2.0, Sora  
**Format**: 16:9 widescreen, 10–20 second loop  
**Overlay in app**: `opacity: 0.25–0.35` — dark enough to keep dialogue readable

**Scene A — Production floor (Acts 1 and 2)**
```
Cinematic wide-angle video of an industrial manufacturing floor. 
16:9 widescreen. Camera completely still or imperceptible lateral drift.
Pre-shift stillness — no workers, no activity. Machinery at rest.
Visual management whiteboard visible in mid-distance.
Warm amber practical lights. Deep shadow areas.
Color palette: #0F172A shadows, #1E293B midtones, #F59E0B warm light sources.
Film grain. Slight vignette. No people. No readable text. No logos.
10–20 second loop.
```

**Scene B — Manager's office (Acts 3 and 4)**
```
Interior wide shot of a glass-walled production manager's office 
overlooking a factory floor (out of focus through the glass behind).
Inside: desk with papers, two monitors, whiteboard with faint writing.
No person present. Single desk lamp creates warm amber foreground light.
Factory through glass is cool blue-grey.
Color palette: #0F172A background, #F59E0B warm desk lamp, #1E3A5F factory through glass.
Film grain. No people. No readable text. No logos.
10–15 second smooth loop.
```

---

## 🖼️ LIVE IMAGE ASSETS — CURRENT PRODUCTION URLs

Use these URLs to embed images directly in Teachable HTML embeds. These are stable production URLs.

```html
<!-- Ikigai map (four circles diagram) -->
<img src="https://genba.kaizenacademy.education/ikigai-map-illustration-789d8b3d.jpg"
     alt="The four circles of Ikigai" style="width:100%;height:auto;border-radius:10px">

<!-- PDCA cycle diagram -->
<img src="https://genba.kaizenacademy.education/assets/Images/PDCA.png"
     alt="PDCA — Plan Do Check Act" style="width:100%;height:auto">

<!-- App logo -->
<img src="https://genba.kaizenacademy.education/app-logo.png"
     alt="Genba Ikigai App" style="width:120px;height:auto">

<!-- Mark Forkun portrait -->
<img src="https://genba.kaizenacademy.education/author-mark-forkun-portrait-5b5c9985.jpg"
     alt="Mark Forkun" style="width:100%;height:auto;border-radius:8px">

<!-- Sarah avatar (abstract, no face) -->
<img src="https://genba.kaizenacademy.education/Sarah.png"
     alt="Sarah" style="width:80px;height:auto;border-radius:50%">

<!-- Kenji avatar (abstract, no face) -->
<img src="https://genba.kaizenacademy.education/kenji.png"
     alt="Kenji" style="width:80px;height:auto;border-radius:50%">
```

---

## 🏠 THE GENBA IKIGAI HOUSE DIAGRAM

The 16 Habits are visually represented as a house structure:

- **Roof**: Meaningful Impact — Creating Change in Individuals and Organisations
- **Left pillar**: Leading the Tribe (Habits 5–8)
- **Right pillar**: Leading Through Problem-Solving (Habits 9–12)
- **Centre**: Leading Organisational Culture Change — four-segment pinwheel (Habits 13–16)
- **Foundation**: Leading Self (Habits 1–4)

When recreating this diagram in the Genba Ikigai color system:
- Background: #0F172A
- Roof: #F59E0B (amber)
- Pillars: #1E293B (slate) with amber left/right borders
- Centre segments: #1E3A8A / #1E40AF / #1D4ED8 / #2563EB (blue tones)
- Foundation bar: #F59E0B (amber) with #0F172A text
- All text: white or #0F172A on amber surfaces
- All icons: white line art only
- Flat design, no gradients, no 3D

---

**END OF FOUNDATION SPECIFICATIONS v2.0 — APPENDIX**
