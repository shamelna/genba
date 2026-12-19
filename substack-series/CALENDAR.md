# Genba Ikigai Substack series — publishing calendar

Cadence: every Monday and Thursday. Ahmed's publication: ahmedredwan.substack.com.
Each piece: 600-900 word article in Ahmed's voice (ahmed-voice skill), LinkedIn-style hook + short paragraphs, YouTube embed mid-piece, comment-prompt close.
Grounding: book text at genba-ikigai-brain/raw/genba-ikigai-leading-to-serve-2nd-edition.txt + the video transcript (yt-dlp) + the habit node in the brain.

| # | Date | Day | Piece | Video | Brain node | Status |
|---|---|---|---|---|---|---|
| 1 | 2026-12-07 | Mon | Leading Self - The Foundation | https://youtube.com/watch?v=NmRaafzcPCk | Foundation piece (Section 1 intro, habits 1-4 overview) | PUBLISHED https://ahmedredwan.substack.com/p/before-you-fix-the-process-look-in |
| 2 | 2026-12-10 | Thu | Habit 1 | Self-Reflection (Hansei) | https://youtube.com/watch?v=K9nFcIoN6rI | habit-01-hansei | PUBLISHED https://ahmedredwan.substack.com/p/no-hansei-no-kaizen |
| 3 | 2026-12-14 | Mon | Habit 2 | Humility & Gratitude | https://youtube.com/watch?v=FfmzmT7kLxY | habit-02-humility | PUBLISHED https://ahmedredwan.substack.com/p/if-your-lean-coach-calls-himself |
| 4 | 2026-12-17 | Thu | Habit 3 | Building your Integrity | https://youtube.com/watch?v=j0QOMv8ewCU | habit-03-integrity | PUBLISHED https://ahmedredwan.substack.com/p/the-washer-on-the-floor |
| 5 | 2026-12-21 | Mon | Habit 4 | Respect & Mutual Trust | https://youtube.com/watch?v=VCIVFhfMExE | habit-04-respect | SCHEDULED 12-21 09:00 |
| 6 | 2026-12-24 | Thu | Habit 5 | Managing through Visualisation | https://youtube.com/watch?v=EIwY3Mj_WFs | habit-05-visual-management | SCHEDULED 12-24 09:00 |
| 7 | 2026-12-28 | Mon | Habit 6 | Building and Leading the Tribe | https://youtube.com/watch?v=z6qicXTv7FA | habit-06-building-the-tribe | SCHEDULED 12-28 09:00 |
| 8 | 2026-12-31 | Thu | Habit 7 | Caring for Others (Mendoumi) | https://youtube.com/watch?v=ab7awNDhRDQ | habit-07-mendoumi | SCHEDULED 12-31 09:00 |
| 9 | 2027-01-04 | Mon | Habit 8 | Celebrate! | https://youtube.com/watch?v=7NKGMD62kdc | habit-08-celebrating | SCHEDULED 01-04 09:00 |
| 10 | 2027-01-07 | Thu | Habit 9 | Improving Flow | https://youtube.com/watch?v=n5Rz0erm5Tc | habit-09-improving-flow | SCHEDULED 01-07 09:00 |
| 11 | 2027-01-11 | Mon | Habit 10 | Being a Problem-Solving Coach | https://youtube.com/watch?v=iB-wOy_Gfsw | habit-10-problem-solving-coach | SCHEDULED 01-11 09:00 |
| 12 | 2027-01-14 | Thu | Habit 11 | Knowing the Numbers | https://youtube.com/watch?v=f2D2b48Tlt4 | habit-11-knowing-the-numbers | SCHEDULED 01-14 09:00 |
| 13 | 2027-01-18 | Mon | Habit 12 | Focusing on Facts and Foxes | https://youtube.com/watch?v=FhgTuytLB8Q | habit-12-facts-and-foxes | SCHEDULED 01-18 09:00 |
| 14 | 2027-01-21 | Thu | Habit 13 | Climbing the Mountain (PDCA) | https://youtube.com/watch?v=DAv0yVjmKHk | habit-13-climbing-the-mountain | SCHEDULED 01-21 09:00 |
| 15 | 2027-01-25 | Mon | Habit 14 | Engaging Others | https://youtube.com/watch?v=5fXHi85rYTM | habit-14-engaging-others | SCHEDULED 01-25 09:00 |
| 16 | 2027-01-28 | Thu | Habit 15 | Supporting Others (Andon) | https://youtube.com/watch?v=R36MINrzec8 | habit-15-andon | SCHEDULED 01-28 09:00 |
| 17 | 2027-02-01 | Mon | Habit 16 | Sharing Best Practices (Yokoten) | https://youtube.com/watch?v=8lpVsacFkf4 | habit-16-yokoten | SCHEDULED 02-01 09:00 |
| 18 | 2027-02-04 | Thu | Conclusion | From Habits to Transformation | https://youtube.com/watch?v=V040aOEWZbw | series wrap-up | SCHEDULED 02-04 09:00 |

## Workflow per piece

1. yt-dlp the video transcript (auto-subs) for grounding
2. Read the habit chapter in the book text + the brain habit node
3. Write NN-slug.md in this folder (same format as 01): Substack title, subtitle, video line, body with [EMBED: url] marker
4. Publish: python scripts/publish_post.py <file>  (draft assembly) — verify screenshots step1-3, then re-run with --publish
5. Mark the calendar row PUBLISHED with the live URL