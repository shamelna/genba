# GENBA IKIGAI ASSESSMENT APP — STRATEGIC ARCHITECTURE

**Version**: 1.0  
**Status**: Development Brief  
**Created**: May 2026  

---

## PROJECT OVERVIEW

A standalone web-based assessment service that:
- Introduces Genba Ikigai to prospective students
- Measures understanding/implementation of 16 habits
- Delivers personalized spider diagram + qualitative analysis
- Captures leads (email + name) for course funnel
- Hosts results in Firebase with email delivery + PDF download
- Motivates course enrollment via results + "Coming Soon" messaging

**Target Users**: Manufacturing leaders, operations managers, organizational development professionals seeking habit-based leadership assessment.

**Business Value**: Lead generation for Genba Ikigai Foundations course launch.

---

## APP STRUCTURE (3-PART FLOW)

### PART 1: LANDING PAGE
**Goal**: Educate + convince to take assessment

**Sections**:
1. **Hero** — Dynamic headline + subheading + CTA ("Start Your Assessment")
2. **Problem Statement** — "Most leaders don't know where they stand"
3. **Mark Forkun Intro** — Who he is, 45 years of Genba experience
4. **What is Genba Ikigai?** — Concise explanation + connection to habits
5. **The 16 Habits Overview** — Visual grid/cards showing all 4 pillars + 16 habits
6. **Why This Assessment?** — Benefits of self-awareness + habit practice
7. **For Whom?** — Target roles (ops managers, team leads, senior leaders, etc.)
8. **About the Book** — Link to purchase (https://mybook.to/MarkForkun-GenbaIkigai)
9. **Course Coming Soon** — Teaser for Genba Ikigai Foundations (with email capture for waitlist)
10. **Testimonials** — (Optional for MVP; can be added post-launch)
11. **FAQ** — Common questions about assessment
12. **CTA Footer** — "Take Your Assessment Now"

### PART 2: INTERACTIVE ASSESSMENT
**Goal**: Collect responses + store in Firebase

**Features**:
- 20-question form (1–5 scale)
- Progress bar showing completion %
- Smooth transitions between questions
- Save progress locally (localStorage) + recover if session interrupted
- Input form at the end: Name + Email
- Validation before submission
- Loading state while processing
- Error handling + retry logic

### PART 3: RESULTS PAGE
**Goal**: Visualize insights + motivate course enrollment

**Sections**:
1. **Personalized Header** — "Your Genba Ikigai Habits Profile, [Name]"
2. **Overall Score** — Numerical + interpretation band
3. **Spider Diagram** — Visual representation of 4 pillar scores (animated on load)
4. **Pillar Breakdown** — 4 cards showing each pillar with habit detail
5. **Strengths & Growth** — Personalized insights based on score patterns
6. **30-Day Action Plan** — Specific recommendations for next steps
7. **Mark's Wisdom** — Quote relevant to their score band
8. **Course Call-to-Action** — "Join Genba Ikigai Foundations (Coming Soon)"
9. **Download/Email Options** — 
   - Button to download PDF
   - Button to email results (with confirmation)
   - QR code to access results later via email + results ID
10. **Sharing** — Optional social share (LinkedIn, email)

---

## TECHNICAL STACK

### Frontend
- **Framework**: React 18+ (functional components, hooks)
- **Styling**: Tailwind CSS + custom CSS for animations
- **Assessment Form**: Controlled components with validation
- **Data Viz**: Chart.js or Recharts for spider diagram
- **PDF Generation**: jsPDF + html2canvas
- **State Management**: React Context API (simple) or Zustand (scalable)
- **HTTP Client**: Axios

### Backend / Database
- **Firebase Authentication**: Anonymous + email verification
- **Firestore**: Store assessment responses + user profiles
- **Cloud Storage**: Store PDFs
- **Cloud Functions**: Trigger email via SendGrid / Mailgun
- **Hosting**: Firebase Hosting

### Email Service
- **Provider**: SendGrid or Mailgun
- **Template**: HTML email with results link + download button
- **Fallback**: If email fails, user still gets PDF download + results link

### PDF Generation
- **Server-side** (recommended): Cloud Function generates PDF from template
- **Client-side** (fallback): html2canvas + jsPDF

---

## DATA MODEL (FIRESTORE)

```
/assessments
  /{assessmentId}
    - userId (string) — Firebase UID or anonymous ID
    - name (string)
    - email (string)
    - completedAt (timestamp)
    - responses (object)
      - q1: 4
      - q2: 3
      - ... q20: 5
    - scores (object)
      - overall: 3.7
      - leading_self: 3.5
      - leading_others: 4.1
      - leading_problem_solving: 3.2
      - leading_culture_change: 3.6
      - habits (object) — individual habit scores
    - pdfUrl (string) — Link to stored PDF in Cloud Storage
    - resultsSummary (string) — Cached text of results for email

/users
  /{userId}
    - email (string)
    - name (string)
    - assessmentIds (array) — IDs of all their assessments
    - createdAt (timestamp)
    - lastAssessmentAt (timestamp)
    - marketingConsent (boolean) — For course waitlist

/courseWaitlist
  /{waitlistId}
    - email (string)
    - name (string)
    - signupDate (timestamp)
    - source ("assessment_results" | "landing_page")
```

---

## KEY FEATURES & INTERACTIONS

### Assessment Experience
- **Smooth UX**: One question per screen (or grouped), smooth slide transitions
- **Progress tracking**: Visual progress bar + "Q X of 20" counter
- **Mobile-first**: Responsive design, touch-friendly buttons
- **Accessibility**: WCAG AA compliant, keyboard navigation
- **Data persistence**: Auto-save responses to localStorage (no Firebase until submission)

### Results Page Interactions
- **Animated spider diagram**: Draws on page load, connects to each pillar
- **Interactive breakdowns**: Click a pillar card to see habit details
- **Personalized messaging**: Insights change based on score patterns
- **Downloadable PDF**: One-click PDF with all results + recommendations
- **Email delivery**: User enters email, system sends PDF link + embedded results
- **Results access**: User can retrieve results later via email + assessment ID

### Lead Capture
- **Assessment-based**: Capture at end of assessment (after they invest time)
- **Landing page**: Optional email capture for course waitlist
- **Consent**: Clear GDPR/privacy messaging + opt-in checkbox
- **Dual funnel**: Course waitlist separate from assessment results

---

## DESIGN SYSTEM

### Color Palette (from brand system)
```
--gi-deep: #0F172A        /* Main background */
--gi-slate: #1E293B       /* Card backgrounds */
--gi-light: #334155       /* Hover states */
--gi-horizon: #F59E0B     /* Primary CTA, accents */
--gi-gold: #FCD34D        /* Highlights, success */
--gi-white: #FFFFFF       /* Primary text */
--gi-gray: #94A3B8        /* Secondary text */
--gi-muted: #64748B       /* Placeholder text */
--gi-success: #10B981     /* Results, positive */
--gi-info: #3B82F6        /* Info elements */
```

### Typography
- **Headlines**: Georgia, serif (brand voice)
- **Body**: Inter or DM Sans, sans-serif (modern, clean)
- **Code**: Monospace for data display

### Animations
- **Smooth transitions**: Fade, slide, scale (150–250ms)
- **Progress bar**: Animated fill
- **Spider diagram**: Drawdown animation on load (line-drawing effect)
- **Cards**: Subtle hover lift + shadow
- **Loading states**: Spinner + skeleton screens

### Layout
- **Landing page**: Full-width sections with contained content (max 1200px)
- **Assessment**: Centered single-question layout (max 600px)
- **Results**: Multi-section layout (spider left, stats right on desktop; stacked mobile)

---

## GEMINI IMAGE PROMPTS NEEDED

These images should be generated and hosted in Firebase Storage, embedded via dynamic URLs.

### Landing Page Images (16:9 landscape preferred)

1. **Hero Background Image**
   ```
   A cinematic wide-angle photograph of a modern manufacturing floor at dawn. 
   Empty, clean, well-organized workspace with visual management boards visible 
   in the background. Warm amber practical lights. Deep shadows. Color palette: 
   #0F172A navy shadows, #F59E0B warm lighting. Film grain. No people. No logos. 
   Aspect ratio: 16:9.
   ```

2. **Mark Forkun Portrait** (1:1 or 3:4 portrait)
   ```
   Professional headshot of a Lean Sensei — experienced, thoughtful expression. 
   Warm, direct gaze. Clean background or soft bokeh manufacturing floor. 
   Natural lighting. Color palette warm earth tones. Photo-realistic. 
   Age 60–70, representing 45 years of experience. Aspect ratio: 1:1 square.
   ```

3. **The Four Pillars Illustration** (1:1 square, icon style)
   ```
   Flat, minimalist vector illustration showing four interlocking circles or pillars.
   Pillar 1 (blue-teal): Leading Self — single figure, centered, grounded.
   Pillar 2 (green): Leading Others — one figure leading group of smaller figures.
   Pillar 3 (purple-blue): Problem-Solving — figure analyzing data/graphs.
   Pillar 4 (amber): Culture Change — expanding wave or ripple effect.
   Each pillar uses a distinct color from the brand palette. Clean lines, 
   no gradients. Aspect ratio: 1:1.
   ```

4. **Assessment in Progress** (16:9 landscape)
   ```
   Stylized overhead view of a leader at a desk, laptop open showing an assessment form.
   Clean, minimalist. Warm desk lamp creating amber light. Notebook and pen. 
   Background blurred. Color palette: #0F172A, #1E293B, #F59E0B. 
   Vector or photo-realistic. No faces visible (from above). Aspect ratio: 16:9.
   ```

5. **Results & Insights** (16:9 landscape)
   ```
   Dashboard-style visualization showing a spider diagram on a screen. 
   Warm amber glow. Data visualized as connected nodes. Professional, clean aesthetic.
   Color palette: #0F172A background, #F59E0B accents, #10B981 success highlights.
   Flat design, no gradients. Aspect ratio: 16:9.
   ```

6. **Course Coming Soon** (16:9 landscape)
   ```
   Motivational image of a manufacturing or office leader standing on a production floor.
   Confident, forward-facing posture. Genba visible in background (blurred). 
   Warm amber morning light. Professional attire. Color palette warm earth tones.
   Film grain. No visible face (or back of head). Aspect ratio: 16:9.
   ```

### Assessment Page (Progress Visual)
7. **Progress Icon Set** (1:1 square, icons)
   ```
   Four simple icons representing assessment progress stages:
   - Question icon (person with speech bubble)
   - Thinking icon (lightbulb or reflection)
   - Results icon (chart or analysis)
   - Success icon (checkmark or trophy)
   Color: #F59E0B and #10B981. Flat design, clean lines. Aspect ratio: 1:1 each.
   ```

---

## EMAIL TEMPLATE DESIGN

### HTML Email Template (embedded or link-based)
- **Header**: Genba Ikigai logo + personalized greeting
- **Summary**: Overall score + interpretation
- **Visual**: Inline spider diagram (SVG or PNG)
- **Key insights**: 3–4 bullet points
- **CTA buttons**: 
  - "View Full Results" (links to results page)
  - "Download PDF Report"
  - "Join Course Waitlist"
- **Footer**: Mark's quote + course info + social links

---

## USER JOURNEYS

### Journey A: Landing → Assessment → Results → Course Signup
1. User lands on page, reads about Genba Ikigai + Mark
2. Clicks "Start Your Assessment"
3. Completes 20 questions (5–7 min)
4. Enters name + email
5. Receives results page + PDF
6. Email arrives with full report
7. Clicks "Join Course Waitlist" button on results page

### Journey B: Assessment Shortcut
1. User lands on `/assessment` directly (shared link from friend)
2. Completes assessment
3. Gets results
4. Can view landing page context via "Learn More" button

### Journey C: Results Retrieval
1. User has assessment ID + email
2. Navigates to `/results/[assessmentId]?email=[userEmail]`
3. System verifies email matches assessment
4. Shows results page without re-answering

---

## DEVELOPMENT PHASES

### Phase 1: MVP (4 weeks)
- [ ] Landing page (static, no dynamic images initially)
- [ ] Assessment form + validation
- [ ] Basic results page (no spider diagram)
- [ ] Firebase setup + data storage
- [ ] PDF download (client-side generation)
- [ ] Email integration (SendGrid)
- [ ] Deployed to Firebase Hosting

### Phase 2: Enhanced (2 weeks post-MVP)
- [ ] Animated spider diagram (Recharts + animations)
- [ ] Gemini images integrated
- [ ] Email template polish
- [ ] Results retrieval flow
- [ ] Analytics + conversion tracking

### Phase 3: Premium (Optional)
- [ ] User accounts + assessment history
- [ ] Comparison between assessments over time
- [ ] Habit coaching recommendations
- [ ] Integration with Genba Ikigai Foundations course

---

## PERFORMANCE & SCALABILITY

- **Client-side rendering**: React SPA for fast interactions
- **Lazy loading**: Images load as sections scroll into view
- **Caching**: Assessment results cached in localStorage + Firestore
- **PDF generation**: Server-side via Cloud Function (not blocking client)
- **Email queue**: Cloud Function queues emails asynchronously
- **Analytics**: Firebase Analytics + Mixpanel for conversion tracking

---

## COMPLIANCE & SECURITY

- **Data privacy**: GDPR-compliant data handling
- **Email verification**: Confirmation email with token before storing
- **Rate limiting**: Cloud Function guards against assessment spam
- **Validation**: All inputs sanitized (name, email, responses)
- **Encryption**: Firebase security rules restrict unauthorized access

---

## SUCCESS METRICS

- **Traffic**: Landing page visitors → assessment starters → completions
- **Conversion**: Assessment completers → email capture → course waitlist
- **Engagement**: Results retrieval rate + PDF downloads + social shares
- **Quality**: Average assessment score + pillar distribution insights
- **Business**: Leads generated → course enrollment rate

---

## NEXT STEPS

1. **Approve architecture** — Confirm technical direction
2. **Generate images** — Run Gemini prompts to create visual assets
3. **Design system** — Finalize Figma/design assets
4. **Firebase setup** — Create project + initial Firestore schema
5. **Development** — Build in React, integrate Firebase
6. **Testing** — QA across devices, email delivery verification
7. **Launch** — Deploy to Firebase Hosting, monitor analytics

---

**END OF ARCHITECTURAL BRIEF**

This document is ready for handoff to development. All questions noted for Ahmed's clarification before coding begins.
