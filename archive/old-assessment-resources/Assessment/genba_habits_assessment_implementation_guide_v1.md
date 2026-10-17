# GENBA IKIGAI HABITS ASSESSMENT — IMPLEMENTATION GUIDE

**Version**: 1.0  
**Created**: May 2026  
**Author**: Ahmed (Course Producer)  
**Status**: Ready for Teachable Integration  

---

## OVERVIEW

The Genba Ikigai Habits Assessment is a 20-question self-assessment tool that measures a student's current understanding and implementation of the 16 Leadership Habits across four pillars:

1. **Leading Self** (Habits 1–4)
2. **Leading the Tribe** (Habits 5–8)
3. **Leading Through Problem-Solving** (Habits 9–12)
4. **Leading Organisational Culture Change** (Habits 13–16)

### Purpose

- **Baseline awareness** — Students know where they stand at course entry
- **Targeted growth** — Identifies the pillar and habit with the greatest opportunity for development
- **Progress tracking** — Students can retake the assessment every 30 days to measure growth
- **Motivation** — Early visibility of strengths builds confidence; growth areas provide clear direction

### Student Outcome

Students receive:
- An **overall habit score** (1–5 scale) with interpretation
- A **breakdown by pillar** showing strengths and growth areas
- A **personalized insight** based on their score
- A **recommendation** for their next 30-day focus

---

## THE 20 QUESTIONS

The assessment contains **20 questions**, distributed across the 16 habits as follows:

### Distribution

| Habit | Code | Pillar | Questions |
|-------|------|--------|-----------|
| 1. Hansei | LS1 | Leading Self | Q1, Q17 |
| 2. Humility | LS2 | Leading Self | Q2 |
| 3. Integrity | LS3 | Leading Self | Q3 |
| 4. Respect | LS4 | Leading Self | Q4 |
| 5. Listen and Understand | LT1 | Leading the Tribe | Q5 |
| 6. Coach and Develop | LT2 | Leading the Tribe | Q6, Q18 |
| 7. Delegate with Purpose | LT3 | Leading the Tribe | Q7 |
| 8. Create Psychological Safety | LT4 | Leading the Tribe | Q8 |
| 9. See the Genba | LP1 | Leading Through Problem-Solving | Q9, Q19 |
| 10. Ask Why Five Times | LP2 | Leading Through Problem-Solving | Q10 |
| 11. Make Data Visible | LP3 | Leading Through Problem-Solving | Q11 |
| 12. Engage People in Solutions | LP4 | Leading Through Problem-Solving | Q12 |
| 13. Establish Clear Direction | LC1 | Leading Organisational Culture Change | Q13 |
| 14. Build a Culture of Continuous Improvement | LC2 | Leading Organisational Culture Change | Q14 |
| 15. Champion the Long View | LC3 | Leading Organisational Culture Change | Q15 |
| 16. Lead With Purpose and Meaning | LC4 | Leading Organisational Culture Change | Q16, Q20 |

**Note**: Some habits have two questions (denoted as "core" habits). This allows for more robust scoring on these foundational behaviors.

---

## SCORING METHODOLOGY

### Individual Habit Scoring

For each habit, the assessment calculates the average of its question(s):

```
Habit Score = Sum of responses for that habit's questions / Number of questions
```

**Scale**: 1 (Very Low) to 5 (Very High)

### Pillar Scoring

Each pillar contains four habits. The pillar score is the average of its four habit scores:

```
Pillar Score = Sum of 4 habit scores / 4
```

**Scale**: 1.0 to 5.0

### Overall Score

The overall Genba Ikigai Habit Score is the average of all 20 responses:

```
Overall Score = Sum of all 20 responses / 20
```

**Scale**: 1.0 to 5.0

### Score Interpretation Bands

| Score | Interpretation | Mark's Perspective |
|-------|-----------------|-------------------|
| 4.5–5.0 | **Exceptional** | You embody the 16 habits with consistency. Your work now is to mentor others. |
| 3.8–4.4 | **Strong** | You show solid practice. Refinement and intentional practice are your next steps. |
| 3.0–3.7 | **Developing** | You are building the habits. Focused effort will accelerate growth. |
| 2.0–2.9 | **Emerging** | You are beginning the journey. Discipline and consistency are your foundation. |
| 1.0–1.9 | **Foundation** | You are at the start. Begin with Hansei and build from there. |

---

## QUESTIONS BY HABIT

### PILLAR 1: LEADING SELF (Habits 1–4)

#### Habit 1: Hansei (Self-Reflection)
- **Q1**: "I regularly reflect on my own mistakes and blind spots, not to punish myself, but to understand what I can do differently."
- **Q17**: "When something goes wrong, I examine my own role before pointing to external factors."

#### Habit 2: Humility (Openness)
- **Q2**: "I openly acknowledge what I don't know and ask for help without defensiveness."

#### Habit 3: Integrity (Alignment of Values and Actions)
- **Q3**: "My actions align with my stated values, even when it costs me something."

#### Habit 4: Respect (Valuing Human Dignity)
- **Q4**: "I treat all people on the Genba with equal dignity, regardless of rank or status."

---

### PILLAR 2: LEADING THE TRIBE (Habits 5–8)

#### Habit 5: Listen and Understand
- **Q5**: "I listen to understand my team's perspective, not just to respond or defend my own view."

#### Habit 6: Coach and Develop
- **Q6**: "I actively invest time in developing my team members' skills and confidence."
- **Q18**: "I give feedback that helps people improve, not feedback that diminishes their confidence."

#### Habit 7: Delegate with Purpose
- **Q7**: "I delegate meaningful work with clear purpose and trust my team to solve problems."

#### Habit 8: Create Psychological Safety
- **Q8**: "My team feels safe speaking up, disagreeing with me, and admitting mistakes without fear."

---

### PILLAR 3: LEADING THROUGH PROBLEM-SOLVING (Habits 9–12)

#### Habit 9: See the Genba
- **Q9**: "I spend time on the Genba regularly to see problems first-hand, not just hear about them."
- **Q19**: "I walk the Genba with genuine curiosity, asking questions and learning from the team."

#### Habit 10: Ask Why Five Times (Root Cause Analysis)
- **Q10**: "When facing a problem, I dig deeper by asking 'Why?' multiple times to find the root cause."

#### Habit 11: Make Data Visible
- **Q11**: "I make data and performance metrics visible to my team so we can see trends and act on them."

#### Habit 12: Engage People in Solutions
- **Q12**: "I involve my team in finding solutions rather than simply imposing fixes from above."

---

### PILLAR 4: LEADING ORGANISATIONAL CULTURE CHANGE (Habits 13–16)

#### Habit 13: Establish Clear Direction
- **Q13**: "I communicate a clear, compelling direction so my team understands where we are going and why."

#### Habit 14: Build a Culture of Continuous Improvement
- **Q14**: "I foster a culture where continuous improvement is expected and people are rewarded for Kaizen ideas."

#### Habit 15: Champion the Long View
- **Q15**: "I think and plan for the long-term future, not just immediate quarterly results."

#### Habit 16: Lead With Purpose and Meaning
- **Q16**: "I connect the work we do to a larger purpose that gives meaning to people's effort."
- **Q20**: "I inspire my organisation by living the values and behaviours I ask others to embody."

---

## IMPLEMENTATION IN TEACHABLE

### Step 1: Embed in Course

1. Copy the HTML file (`genba_habits_assessment_v1.html`)
2. In Teachable, create a new **Custom Code** lesson
3. Paste the HTML directly into the Custom Code block
4. Save and test in student view

### Step 2: Suggested Placement

**Option A (Baseline)**
- Position at the **end of Module 1** (Leading Self)
- Students complete the introduction to the course, then conduct their first baseline assessment

**Option B (End of Course)**
- Position at the very end of Module 4 (Leading Organisational Culture Change)
- Students have experienced all 16 habits in context, then reflect on their current state
- Encourages comparison before and after the course

**Option C (Both)**
- Baseline at the end of Module 1 (to establish a starting point)
- Final at the end of Module 4 (to measure growth post-course)

### Step 3: Mobile Responsiveness

The assessment is fully responsive below 480px. Test on:
- iPhone 12 (375px width)
- iPad (768px width)
- Desktop (1024px+ width)

---

## USAGE GUIDANCE FOR STUDENTS

### When to Take the Assessment

1. **First time**: At the end of Module 1 to establish your baseline
2. **Monthly**: Every 30 days to track habit development
3. **End of course**: At the conclusion of Module 4 to measure total growth

### How to Use the Results

Mark Forkun says: *"Your score is not a judgment. It is a compass."*

**If your score is 4.5–5.0:**
- You have strong fundamentals. Your next challenge is to mentor others in these habits.
- Volunteer to coach a peer through their lowest habit area.

**If your score is 3.8–4.4:**
- Pick one pillar with the lowest score. Spend the next month practicing that pillar's habits with intentional focus.
- Share your practice with your team and ask for their feedback.

**If your score is 3.0–3.7:**
- Choose ONE habit (the lowest-scoring one) and practice it daily for 30 days.
- At the end of the month, retake the assessment to see if you've moved the needle.

**If your score is 2.0–2.9:**
- Start with Habit 1 (Hansei). Spend one week simply reflecting.
- Then move to Habit 2 (Humility). Allow yourself 7 days per habit.
- Build consistency before moving up in score.

**If your score is below 2.0:**
- This is a moment of clarity, not failure. Mark walked this path too.
- Commit to a structured 12-week habit-building program, one habit per week.
- Partner with a colleague or coach for accountability.

---

## RETAKING THE ASSESSMENT

### Why Retake?

- **Habit development is non-linear** — You may dip in one area while advancing in another. Retakes show the real journey.
- **Accountability** — Regular retakes create positive pressure to practice what you've learned.
- **Confidence building** — Seeing improvement (even small) reinforces your commitment.

### Recommended Retake Schedule

- **Week 4**: First retake (after 30 days of focused practice)
- **Week 8**: Second retake (mid-course reinforcement)
- **Week 12**: Third retake (end-of-course growth assessment)
- **Ongoing**: Quarterly retakes to maintain accountability post-course

---

## TECHNICAL SPECIFICATIONS

### File Details
- **Filename**: `genba_habits_assessment_v1.html`
- **Format**: Self-contained HTML with embedded CSS and JavaScript
- **Dependencies**: Google Fonts (DM Sans) — loaded from CDN
- **Browser support**: All modern browsers (Chrome, Firefox, Safari, Edge)
- **Mobile tested**: Yes (responsive below 480px)

### Color System
- **Background**: #0F172A (Deep), #1E293B (Slate)
- **Accent**: #F59E0B (Amber), #FCD34D (Gold)
- **Success/Results**: #10B981 (Green)
- **Text**: #FFFFFF (White), #CBD5E1 (Light), #94A3B8 (Gray)

### Typography
- **Headlines**: Georgia, serif (for display)
- **Body**: DM Sans, sans-serif (for UI/interaction)

---

## ASSESSMENT DESIGN NOTES

### Why 20 Questions?

- **Optimal length**: 20 questions takes 5–7 minutes to complete (student attention span).
- **Coverage**: Covers all 16 habits with some habits getting two questions for reliability.
- **Balanced distribution**: Even spread across four pillars (5 questions per pillar).
- **Repeatability**: Short enough that students will retake monthly without fatigue.

### Why This Scale (1–5)?

- **Sufficient granularity**: 5 levels allow meaningful distinction (not too fine, not too coarse).
- **Easy to interpret**: Maps cleanly to "Very Low" → "Very High."
- **Standard in assessment**: Familiar to most adult learners.

### Why These Specific Questions?

Each question was designed to:
1. **Reflect Mark's practical wisdom** — Grounded in Genba experience, not abstract theory
2. **Be behavioural, not attitudinal** — "I do X" not "I think X is important"
3. **Avoid double-barrelling** — Each question asks one thing
4. **Be non-judgmental** — Phrased to encourage honest self-reflection
5. **Connect to the companion app** — Results guide students toward specific app sections

---

## NEXT STEPS

### For Ahmed:

1. **Test in Teachable**: Embed the HTML in a test lesson and verify functionality across devices.
2. **Gather feedback**: Have 3–5 beta students take the assessment and provide feedback on clarity and usability.
3. **Refine language**: Based on feedback, adjust any questions that feel unclear or ambiguous.
4. **Decide placement**: Confirm whether this appears at end of Module 1, end of Module 4, or both.
5. **Create supporting content**: A short video (2 min) explaining what the assessment does and how to interpret results.
6. **Document in Teachable**: Create a help article on "Understanding Your Habits Assessment Results."

### For Student Experience:

1. After completing the assessment, direct students to:
   - **My Journey → Baseline** (in the companion app) to log their assessment results
   - **Journal → New Entry → Habits Baseline** to reflect on what surprised them
2. Set up a reminder email at 30 days encouraging them to retake the assessment
3. In Module 4, invite students to compare their baseline vs. final assessment

---

## EXAMPLE STUDENT JOURNEYS

### Student A: Overall Score 3.2
- **Interpretation**: Developing — Good intent, early in the practice
- **Strongest Pillar**: Leading the Tribe (3.6) — "I naturally listen and care about my team"
- **Growth Area**: Leading Through Problem-Solving (2.8) — "I need to spend more time on the Genba"
- **30-Day Focus**: Habit 9 (See the Genba) — Commit to 1 hour on the Genba each week
- **Retake Goal**: Reach 3.5 overall in 30 days

### Student B: Overall Score 4.1
- **Interpretation**: Strong — Solid foundation, ready for refinement
- **Strongest Pillar**: Leading Self (4.4) — "I reflect regularly and hold myself accountable"
- **Growth Area**: Leading Organisational Culture Change (3.8) — "I focus on short-term results, not the long view"
- **30-Day Focus**: Habit 15 (Champion the Long View) — Develop a 3-year strategic plan for your team
- **Retake Goal**: Reach 4.3+ overall by mentoring a peer in Habits 1–4

### Student C: Overall Score 2.1
- **Interpretation**: Foundation — Beginning the journey
- **Strongest Pillar**: Leading Self (2.6) — "I know I need to improve"
- **Growth Area**: Leading Through Problem-Solving (1.9) — "Problem-solving feels delegated to consultants"
- **12-Week Focus**:
  - Week 1–2: Habit 1 (Hansei) — Daily reflection journaling
  - Week 3–4: Habit 2 (Humility) — Ask for feedback from 3 colleagues
  - Week 5–6: Habit 9 (See the Genba) — Spend 2 hours/week on floor
  - Weeks 7–12: Cycle through remaining habits
- **Retake Schedule**: Week 4, Week 8, Week 12

---

## APPENDIX: ASSESSMENT STRUCTURE

### Form Section
- Header with title and instruction
- Intro box explaining the scale and the Mark Forkun quote on Hansei
- 20 question blocks (each with number, question text, habit label, 5-point scale)
- Submit and Reset buttons

### Results Section
- Celebration header ("Your Genba Ikigai Habits Profile")
- Overall score display (large number with interpretation band)
- Four pillar result cards (score + breakdown by habit)
- Key insights box (contextual guidance based on overall score)
- Strength and Growth opportunity boxes (personalized recommendations)
- Retake and Download buttons
- Retake schedule suggestion

---

**END OF IMPLEMENTATION GUIDE**

*This document should be saved in the project management system and referenced when integrating the assessment into Teachable or creating supporting materials.*
