// Genba Ikigai webinar deck — "Leading People Through AI Uncertainty
// and the Role of the 16 Habits" — 7 January 2027.
// Brand anchors per genba-ikigai-brain rules: amber top bar, gold corner,
// eyebrow label, Georgia titles, Trebuchet MS body, 10 x 5.625 in canvas.
const pptxgen = require('pptxgenjs');
const fs = require('fs');
const p = new pptxgen();

const DEEP = '0F172A', SLATE = '1E293B', LIGHT = '334155', AMBER = 'F59E0B',
      GOLD = 'FCD34D', WHITE = 'FFFFFF', GRAY = '94A3B8', GREEN = '10B981',
      BLUE = '3B82F6';
const TITLE = 'Georgia', BODY = 'Trebuchet MS';

p.defineLayout({ name: 'GI', width: 10, height: 5.625 });
p.layout = 'GI';
p.author = 'Kaizen Academy';
p.title = 'Leading People Through AI Uncertainty and the Role of the 16 Habits';

function anchors(slide, eyebrow) {
  slide.addShape(p.ShapeType.rect, { x: 0, y: 0, w: 10, h: 0.08, fill: { color: AMBER }, line: { type: 'none' } });
  slide.addShape(p.ShapeType.rect, { x: 8.8, y: 0, w: 1.2, h: 0.07, fill: { color: GOLD }, line: { type: 'none' } });
  slide.addShape(p.ShapeType.rect, { x: 9.93, y: 0, w: 0.07, h: 1.1, fill: { color: GOLD }, line: { type: 'none' } });
  slide.addText(eyebrow.toUpperCase(), { x: 0.5, y: 0.18, w: 9, h: 0.28, fontFace: BODY, fontSize: 9, bold: true, color: AMBER, charSpacing: 4, align: 'left' });
}
function footer(slide, n) {
  slide.addText('Genba Ikigai · Live Webinar · 7 January 2027', { x: 0.5, y: 5.28, w: 6, h: 0.25, fontFace: BODY, fontSize: 9, color: GRAY, align: 'left' });
  slide.addText(String(n), { x: 9.4, y: 5.28, w: 0.4, h: 0.25, fontFace: BODY, fontSize: 9, color: GRAY, align: 'right' });
}
function bg(s) {
  s.addImage({ path: 'genba-cairn-bg-web.jpg', x: 0, y: 0, w: 10, h: 5.625 });
}
function icon(slide, name, x, y, w, color) {
  const svg = fs.readFileSync(__dirname + '/../../design-system/icons/svg/gi-' + name + '.svg', 'utf8')
    .replace(/currentColor/g, '#' + color);
  slide.addImage({ data: 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64'), x, y, w, h: w });
}
function base(eyebrow, n) {
  const s = p.addSlide();
  s.background = { color: DEEP };
  bg(s);
  anchors(s, eyebrow); footer(s, n);
  return s;
}
function cairn(slide, cx, cy, sc, color) {
  const w = [0.5, 0.9, 1.3, 1.7], h = [0.25, 0.3, 0.33, 0.35];
  let y = cy;
  for (let i = 0; i < 4; i++) {
    const wi = w[i] * sc, hi = h[i] * sc;
    slide.addShape(p.ShapeType.roundRect, { x: cx - wi / 2, y, w: wi, h: hi, rectRadius: hi / 2, fill: { color }, line: { type: 'none' } });
    y += hi + 0.05 * sc;
  }
}
function card(slide, x, y, w, h, fill) {
  slide.addShape(p.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.07, fill: { color: fill || SLATE }, line: { type: 'none' } });
}
function habitSlide(n, num, name, pillar, epigraph, aiAngle, practice, iconName) {
  const s = base(`Habit ${num} of 16 · ${pillar}`, n);
  icon(s, iconName, 8.85, 0.62, 0.55, AMBER);
  s.addText(num, { x: 0.5, y: 0.62, w: 1.6, h: 1.2, fontFace: TITLE, fontSize: 80, bold: true, color: AMBER, align: 'left', valign: 'top' });
  s.addText(name, { x: 2.0, y: 0.72, w: 7.5, h: 0.9, fontFace: TITLE, fontSize: 30, bold: true, color: WHITE, valign: 'middle' });
  s.addShape(p.ShapeType.rect, { x: 0.55, y: 1.95, w: 0.09, h: 0.85, fill: { color: AMBER }, line: { type: 'none' } });
  s.addText(epigraph, { x: 0.8, y: 1.9, w: 8.6, h: 0.9, fontFace: TITLE, fontSize: 17, italic: true, color: GOLD, valign: 'middle' });
  card(s, 0.5, 3.0, 4.35, 1.75);
  s.addText('IN AN AI WORKPLACE', { x: 0.75, y: 3.15, w: 3.9, h: 0.3, fontFace: BODY, fontSize: 10, bold: true, color: AMBER, charSpacing: 2 });
  s.addText(aiAngle, { x: 0.75, y: 3.45, w: 3.9, h: 1.2, fontFace: BODY, fontSize: 13.5, color: WHITE, valign: 'top', lineSpacing: 17 });
  card(s, 5.05, 3.0, 4.35, 1.75);
  s.addText('PRACTISE IT THIS WEEK', { x: 5.3, y: 3.15, w: 3.9, h: 0.3, fontFace: BODY, fontSize: 10, bold: true, color: AMBER, charSpacing: 2 });
  s.addText(practice, { x: 5.3, y: 3.45, w: 3.9, h: 1.2, fontFace: BODY, fontSize: 13.5, color: WHITE, valign: 'top', lineSpacing: 17 });
  return s;
}

/* ---------------- S1 — Title (Pattern A) ---------------- */
let s = p.addSlide();
s.background = { color: DEEP };
bg(s);
anchors(s, 'Live Webinar · Genba Ikigai');
s.addShape(p.ShapeType.rect, { x: 0.5, y: 1.15, w: 0.14, h: 1.9, fill: { color: AMBER }, line: { type: 'none' } });
s.addText('Leading People Through\nAI Uncertainty', { x: 0.85, y: 0.95, w: 6.6, h: 1.7, fontFace: TITLE, fontSize: 44, bold: true, color: WHITE, lineSpacing: 50, valign: 'top' });
s.addText('and the role of the 16 Habits', { x: 0.85, y: 3.2, w: 6.6, h: 0.5, fontFace: TITLE, fontSize: 20, italic: true, color: GOLD });
s.addShape(p.ShapeType.rect, { x: 0.85, y: 3.9, w: 2.2, h: 0.05, fill: { color: AMBER }, line: { type: 'none' } });
s.addText('A Genba Ikigai session with Mark Forkun and Ahmed Radwan\nThursday 7 January  ·  21:00 CET  ·  Live on Microsoft Teams', { x: 0.85, y: 4.15, w: 6.6, h: 0.8, fontFace: BODY, fontSize: 14, color: GRAY, lineSpacing: 21 });
s.addNotes(`Hello everyone, and welcome. [pause] My name is Ahmed Radwan, and tonight I have the privilege of hosting this session alongside Mark Forkun — author of Genba Ikigai, Leading to Serve, and a lean-TPS sensei with more than four decades on the production floor. [pause] Tonight's session is called Leading People Through AI Uncertainty — and the role of the sixteen habits. And I want to be honest about the promise of the next sixty minutes. We are not here to talk about tools. Everybody is talking about tools. We are here to talk about the part that stays human — the thinking, the decisions and the responsibility — and the habits a leader needs when the machines get smarter. [pause] We have Q&A near the end, so drop your questions in the chat as we go. Let's begin.`);

/* ---------------- S2 — Hosts ---------------- */
s = base('Who is here tonight', 2);
s.addText('Your hosts', { x: 0.5, y: 0.6, w: 9, h: 0.75, fontFace: TITLE, fontSize: 30, bold: true, color: WHITE });
card(s, 0.5, 1.6, 4.35, 3.3);
s.addText('Mark Forkun', { x: 0.8, y: 1.85, w: 3.8, h: 0.45, fontFace: TITLE, fontSize: 22, bold: true, color: WHITE });
s.addText('Lean-TPS Sensei and Genba Coach', { x: 0.8, y: 2.3, w: 3.8, h: 0.35, fontFace: BODY, fontSize: 12, bold: true, color: AMBER });
s.addText('45+ years across 140+ organisations — factories, hospitals, distribution centres.\nAuthor of Genba Ikigai — Leading to Serve, the book behind everything tonight.', { x: 0.8, y: 2.7, w: 3.8, h: 1.9, fontFace: BODY, fontSize: 13.5, color: GRAY, lineSpacing: 19, valign: 'top' });
card(s, 5.05, 1.6, 4.35, 3.3);
s.addText('Ahmed Radwan', { x: 5.35, y: 1.85, w: 3.8, h: 0.45, fontFace: TITLE, fontSize: 22, bold: true, color: WHITE });
s.addText('Continuous Improvement Professional', { x: 5.35, y: 2.3, w: 3.8, h: 0.35, fontFace: BODY, fontSize: 12, bold: true, color: AMBER });
s.addText('20+ years in continuous improvement.\nFounder of Kaizen Academy, co-founder of Kaizen Made Easy — and co-developer of the Genba Ikigai programme with Mark.', { x: 5.35, y: 2.7, w: 3.8, h: 1.9, fontFace: BODY, fontSize: 13.5, color: GRAY, lineSpacing: 19, valign: 'top' });
s.addNotes(`Ahmed: Before we go anywhere, quick introductions. Mark, you start. [pause] Mark: Thanks, Ahmed. Forty-five years now, most of it on the shop floor rather than in a classroom — and that shapes everything about how I coach. I have worked inside more than a hundred and forty organisations, helping leaders build cultures where improvement actually lasts instead of fading after the launch poster comes down. The book, Genba Ikigai — Leading to Serve, is the foundation for tonight. And one thing I want to say up front: the sixteen habits are not soft. They deliver business results one hundred percent of the time — because they are rooted in process, in scientific thinking, and in developing people. Ahmed, over to you. [pause] Ahmed: I am Ahmed Radwan — founder of Kaizen Academy, co-founder of Kaizen Made Easy. Twenty-plus years in the kaizen world, and for the last stretch, the privilege of building this programme with Mark. On to the hour.`);

/* ---------------- S3 — Agenda ---------------- */
s = base('What this hour covers', 3);
s.addText("Tonight's agenda", { x: 0.5, y: 0.6, w: 9, h: 0.75, fontFace: TITLE, fontSize: 30, bold: true, color: WHITE });
const agenda = [
  ['The hour AI gives back', 'Who decides where it goes'],
  ['Systems versus people', 'What ERP, MES and AI do well — and what only people can do'],
  ['The readiness question', 'Thinking, decisions and responsibility stay with people'],
  ['Four of the 16 Habits', 'One from each pillar, practised in an AI workplace'],
  ['Rule of thumb + three actions', 'Then live Q&A']];
agenda.forEach((a, i) => {
  const y = 1.6 + i * 0.72;
  s.addShape(p.ShapeType.roundRect, { x: 0.5, y, w: 0.55, h: 0.55, rectRadius: 0.08, fill: { color: AMBER }, line: { type: 'none' } });
  s.addText(String(i + 1), { x: 0.5, y, w: 0.55, h: 0.55, fontFace: TITLE, fontSize: 20, bold: true, color: DEEP, align: 'center', valign: 'middle' });
  s.addText([{ text: a[0] + ' — ', options: { color: WHITE, bold: true } }, { text: a[1], options: { color: GRAY } }],
    { x: 1.25, y, w: 8, h: 0.55, fontFace: BODY, fontSize: 15.5, valign: 'middle' });
});
s.addNotes(`Here is the shape of the next sixty minutes. [pause] First, the question this whole session hangs on: AI is giving your calendar back time — who decides where that time goes? Then, an honest split: what systems genuinely do well, and what only people can do. Third, the readiness question — because the critical thinking, the decisions and the responsibilities remain with people, and we will explore that from a readiness perspective. Then the heart of it: four of the sixteen habits, one drawn from each pillar of the Genba Ikigai framework, each one practised specifically for an AI workplace. We close with a rule of thumb for automation, three actions for next week, and live Q&A. [pause] One note before we start: some of you have read the book, some are hearing about Genba Ikigai for the first time. Everything tonight stands on its own.`);

/* ---------------- S4 — The hour question (statement) ---------------- */
s = base('The premise', 4);
s.addText('AI gives your calendar\nback an hour.', { x: 0.5, y: 1.1, w: 9, h: 1.6, fontFace: TITLE, fontSize: 44, bold: true, color: WHITE, lineSpacing: 52 });
s.addText('Who decides where that hour goes?', { x: 0.5, y: 2.9, w: 9, h: 0.7, fontFace: TITLE, fontSize: 24, italic: true, color: GOLD });
s.addShape(p.ShapeType.rect, { x: 0.55, y: 3.85, w: 1.8, h: 0.05, fill: { color: AMBER }, line: { type: 'none' } });
s.addText('Every report drafted faster, every forecast generated, every email summarised — returns time. Time is the raw material of leadership.', { x: 0.5, y: 4.1, w: 8.8, h: 0.9, fontFace: BODY, fontSize: 15, color: GRAY, lineSpacing: 21 });
s.addNotes(`Ahmed: Here is the premise, and it is deliberately simple. [pause] Every week now, AI hands time back to your calendar. The report that took an afternoon is drafted in minutes. The forecast is generated. The inbox is summarised. [pause] That is real. But notice what just happened: the system gave you back the one resource a leader never has enough of — time — and it made absolutely no decision about what that time is for. Somebody has to decide where the hour goes. Back to people and development? Or more reporting, more dashboards, more noise? [pause] That decision is not in the software. That decision is a leadership act. Keep this question open in your mind, because we will come back to it at the very end.`);

/* ---------------- S5 — Systems vs people ---------------- */
s = base('An honest split', 5);
s.addText('What systems do well —\nand what only people can do', { x: 0.5, y: 0.6, w: 9, h: 1.1, fontFace: TITLE, fontSize: 28, bold: true, color: WHITE, lineSpacing: 34 });
card(s, 0.5, 1.85, 4.35, 3.1);
icon(s, 'settings', 4.25, 2.05, 0.32, BLUE);
s.addText('SYSTEMS', { x: 0.8, y: 2.05, w: 3.8, h: 0.35, fontFace: BODY, fontSize: 12, bold: true, color: BLUE, charSpacing: 3 });
s.addText('Pile up data\nStandardise the work\nRepeat without fatigue\nPredict from patterns\nAnswer in seconds', { x: 0.8, y: 2.5, w: 3.8, h: 2.2, fontFace: BODY, fontSize: 15, color: WHITE, lineSpacing: 27, valign: 'top' });
card(s, 5.05, 1.85, 4.35, 3.1);
icon(s, 'user', 8.8, 2.05, 0.32, AMBER);
s.addText('ONLY PEOPLE', { x: 5.35, y: 2.05, w: 3.8, h: 0.35, fontFace: BODY, fontSize: 12, bold: true, color: AMBER, charSpacing: 3 });
s.addText('Create what has not existed\nCare about the person doing the work\nJudge what the data cannot see\nTake responsibility for a call\nDecide what matters', { x: 5.35, y: 2.5, w: 3.8, h: 2.2, fontFace: BODY, fontSize: 15, color: WHITE, lineSpacing: 27, valign: 'top' });
s.addNotes(`Ahmed: So let us be honest about both columns, because hype lives on both sides. [pause] On the left: systems genuinely do pile up data, standardise work, repeat without fatigue, predict from patterns, and answer in seconds. ERP did it, MES did it, and AI does it faster. That is not nothing — that is genuinely useful. [pause] On the right: only people create what has not existed. Only people care about the person doing the work. Only people judge what the data cannot see — the mood in the room, the customer who is about to leave, the operator who is struggling quietly. Only people take responsibility for a call. And only people decide what matters. [pause] Mark, this is where your line comes in — the one on every poster for tonight.`);

/* ---------------- S6 — Readiness (quote) ---------------- */
s = base('The readiness question', 6);
s.addShape(p.ShapeType.rect, { x: 0.55, y: 1.35, w: 0.12, h: 2.3, fill: { color: AMBER }, line: { type: 'none' } });
s.addText('\u201CThe critical thinking, the decisions and the\nresponsibilities remain with people.\u201D', { x: 0.95, y: 1.35, w: 8.4, h: 1.5, fontFace: TITLE, fontSize: 26, italic: true, color: WHITE, lineSpacing: 38 });
s.addText('— Mark Forkun, on tonight\u2019s theme', { x: 0.95, y: 2.95, w: 8, h: 0.4, fontFace: BODY, fontSize: 13, color: GRAY });
card(s, 0.55, 3.75, 8.9, 1.15);
s.addText([{ text: 'The readiness question: ', options: { color: AMBER, bold: true } },
           { text: 'are your people ready for the work AI cannot do?', options: { color: WHITE } }],
  { x: 0.9, y: 3.75, w: 8.3, h: 1.15, fontFace: TITLE, fontSize: 19, valign: 'middle' });
s.addNotes(`Mark: This is the line I keep coming back to. The critical thinking, the decisions and the responsibilities remain with people. [pause] Not sometimes. Not where it is convenient. Always. The system can recommend, it can rank, it can draft — but somebody still owns the call, and somebody still answers for it. [pause] So the real question of this decade is not "what can AI do" — it is a readiness question. Are your people ready for the work AI cannot do? The judgement calls, the difficult conversations, the improvement ideas nobody has had yet? If AI is taking the routine, then the human work left over is the hardest work — and most organisations are spending zero time developing people for it. [pause] That is exactly what the sixteen habits are for.`);

/* ---------------- S7 — The inverted pyramid (model) ---------------- */
s = base('The model', 7);
s.addText('The leader serves — not the reverse', { x: 0.5, y: 0.6, w: 9, h: 0.7, fontFace: TITLE, fontSize: 30, bold: true, color: WHITE });
s.addImage({ path: 'inverted-pyramid-web.jpg', x: 1.95, y: 1.55, w: 6.1, h: 3.4 });
s.addNotes(`Mark: Before the habits themselves, the mental model they hang on. [pause] Most organisations still run the pyramid on the left — direction flows down, and the people at the bottom exist to serve the people at the top. That model produces control, bottlenecks and limited growth — and AI, plugged into it, just makes the bottleneck faster. [pause] Genba Ikigai inverts it. The leader moves to the bottom. Direction and energy flow upward — the leader's job is to serve the people closest to the work, so they can serve the customer. Service, empowerment, exponential growth. [pause] Hold this picture while we do the habits. Every one of them is a behaviour of the leader at the bottom of this pyramid — not the top. And notice: no machine sits at the bottom of that pyramid serving people. That place is reserved for you.`);

/* ---------------- S8 — 16 Habits pillars ---------------- */
s = base('The framework', 8);
s.addText('The 16 Habits — four pillars', { x: 0.5, y: 0.6, w: 9, h: 0.75, fontFace: TITLE, fontSize: 30, bold: true, color: WHITE });
const pillars = [
  ['LEADING SELF', '1 · 2 · 3 · 4', 'Hansei, Humility, Integrity, Respect', '01'],
  ['LEADING THE TRIBE', '5 · 6 · 7 · 8', 'Visual Management, the Tribe, Mendoumi, Celebrating', '07'],
  ['PROBLEM-SOLVING', '9 · 10 · 11 · 12', 'Flow, Problem-Solving Coach, Numbers, Facts and Foxes', '12'],
  ['CULTURE CHANGE', '13 · 14 · 15 · 16', 'Climbing the Mountain, Engaging Others, Andon, Yokoten', '14']];
pillars.forEach((pl, i) => {
  const x = 0.5 + (i % 2) * 4.55, y = 1.55 + Math.floor(i / 2) * 1.75;
  card(s, x, y, 4.35, 1.55);
  s.addText([{ text: pl[3] + '   ', options: { color: AMBER, fontFace: TITLE, fontSize: 22, bold: true } },
             { text: pl[0], options: { color: WHITE, fontSize: 14, bold: true, charSpacing: 2 } }],
    { x: x + 0.25, y: y + 0.18, w: 3.9, h: 0.5, fontFace: BODY, valign: 'middle' });
  s.addText(pl[1] + '   ' + pl[2], { x: x + 0.25, y: y + 0.7, w: 3.9, h: 0.7, fontFace: BODY, fontSize: 12, color: GRAY, lineSpacing: 16, valign: 'top' });
});
s.addNotes(`The framework behind the book: sixteen habits in four pillars. [pause] Leading Self — habits one to four, starting with Hansei, self-reflection. Leading the Tribe — five to eight, where Mendoumi, caring for others, sits. Leading Through Problem-Solving — nine to twelve, ending at Facts and Foxes. And Leading Organisational Culture Change — thirteen to sixteen, where Engaging Others lives. [pause] Tonight we take one habit from each pillar — the four that matter most when a machine starts doing the routine work. [pause] And I chose them deliberately this way: leading yourself, leading your people, leading problem-solving, and leading culture — because AI touches all four, and a leader who only works on one of them is not leading.`);
s.addText('One habit from each pillar tonight', { x: 0.5, y: 4.95, w: 9, h: 0.3, fontFace: BODY, fontSize: 12, color: AMBER, align: 'center' });

/* ---------------- S8–S11 — the four habits ---------------- */
s = habitSlide(9, '01', 'Hansei — Self-Reflection', 'Leading Self',
  '\u201CAim for the coach you could be, not the person you are.\u201D',
  'AI hands back time. Hansei is what decides where it goes. Rewind the film of your day: did the returned hour go to people — or to more reporting?',
  'End tomorrow with five written lines: what the system did for me, what I did for my people, and which wolf I fed.', 'reflect');
s.addNotes(`First habit — Hansei, self-reflection, and Mark Forkun wrote it should be number one: no Hansei, no Kaizen. [pause] In an AI workplace, Hansei has a new job. AI is returning time to you every single week. Hansei is the discipline of asking where it went. Rewind the film of your day — that is the practice — and ask the uncomfortable question: the hour the system gave me back, where did it go? Did it go to a person, a problem, a better decision — or did it quietly fill up with more reporting? [pause] The practice for this week: five written lines at the end of tomorrow. What the system did for me. What I did for my people. And which wolf I fed. [pause] No Hansei, no Kaizen — and no benefit from AI either.`);

s = habitSlide(10, '07', 'Mendoumi — Caring for Others', 'Leading the Tribe',
  '\u201CMendoumi — member care.\u201D',
  'Uncertainty lands on your people before it lands on the dashboard. As machines take the repetitive work, member care is the leader\u2019s remaining edge.',
  'Open tomorrow\u2019s morning brief with a person question — "how are you finding the change?" — before the first metric.', 'tribe');
s.addNotes(`Second habit — Mendoumi, member care, from the tribe pillar. [pause] Here is something nobody puts in the AI business case: uncertainty lands on your people before it lands on your dashboard. Your operators are already asking, quietly, whether they are next. Whether the system that learned the job is learning theirs. [pause] Mark Forkun cited science that roughly eighty percent of people switch off empathy once they gain power over others. Mendoumi is the discipline of not doing that — empathy turned into action, from the morning stand-up onwards. [pause] And notice the Lean 5.0 reading in the book: as machines take over the repetitive work, member care is not made redundant — it becomes the leader's remaining edge. The practice: tomorrow's brief opens with a person question before the first metric. How are you finding the change?`);

s = habitSlide(11, '12', 'Focusing on Facts and Foxes', 'Leading Through Problem-Solving',
  '\u201CLeaders cannot have opinions.\u201D',
  'An answer from a system is an input, not a fact. AI surfaces rabbits at scale — the Fox is still found at the Genba, by Genchi Genbutsu.',
  'Pick one AI-generated answer you acted on this week. Go and see whether it was true. Write down what you find.', 'search');
s.addNotes(`Third habit — Focusing on Facts and Foxes, and this one was almost written for the AI era. [pause] Leaders cannot have opinions. Decide on facts — the Fox is the critical issue, the Rabbits are symptoms. Now put that next to a system that produces confident, fluent, plausible answers at scale. [pause] An answer from a system is an input. It is not a fact. AI will happily generate ten rabbits a minute — every one of them polished, every one of them convincing, some of them wrong. The Fox is still found where it always was: at the Genba, by going and seeing. Genchi Genbutsu does not retire because the answer arrived quickly. [pause] The practice: pick one AI-generated answer you acted on this week. Go and see whether it was true. Write down what you find — including if it was right, because then you know the system\u2019s limits.`);
s.addText('An answer is an input. A fact is verified at the Genba.', { x: 0.5, y: 4.9, w: 9, h: 0.3, fontFace: BODY, fontSize: 12, color: GOLD, align: 'center' });

s = habitSlide(12, '14', 'Engaging Others', 'Leading Organisational Culture Change',
  '\u201CMember engagement through responsibility, development, and member care.\u201D',
  'Engagement cannot be automated or downloaded. You cannot give motivation — you create the environment: delegate responsibility, develop people, care.',
  'Delegate one real decision this week — not a task, a decision — and say openly what the machine recommended versus what you decided.', 'target');
s.addNotes(`Fourth habit — Engaging Others, from the culture pillar. [pause] You cannot give engagement. You cannot download it, you cannot automate it and you certainly cannot buy it from a vendor. What a leader can do is create the environment — and the book names the three moves: delegate real responsibility, develop people through real problem-solving, and care through Mendoumi. [pause] Now look at what happens when AI arrives and the leader outsources the thinking to it: the team watches responsibility drain out of the room. Why develop judgement nobody is allowed to use? [pause] The counter-practice: this week, delegate one real decision — not a task, a decision — and say openly what the machine recommended versus what you decided, and why. That transparency is what engagement looks like in an AI workplace. [pause] Those are the four habits. Now let us make them usable on Monday morning.`);

/* ---------------- S13 — Rule of thumb ---------------- */
s = base('A rule of thumb', 13);
s.addText('A rule of thumb for automation', { x: 0.5, y: 0.6, w: 9, h: 0.7, fontFace: TITLE, fontSize: 30, bold: true, color: WHITE });
s.addText('Automate the task.\nNever automate the thinking.', { x: 0.5, y: 1.5, w: 9, h: 1.4, fontFace: TITLE, fontSize: 38, bold: true, color: GOLD, lineSpacing: 48 });
s.addText('If a system decides, a person still owns the decision.', { x: 0.5, y: 3.0, w: 9, h: 0.5, fontFace: BODY, fontSize: 16, color: WHITE });
const tests = [
  ['Repeatable?', 'Standard work for machines — judgement for people'],
  ['Verified at the Genba?', 'Every output earns trust through checking'],
  ['Who owns the call?', 'A named person, always — never "the system"']];
tests.forEach((t, i) => {
  const x = 0.5 + i * 3.05;
  card(s, x, 3.75, 2.85, 1.35);
  s.addText(t[0], { x: x + 0.2, y: 3.9, w: 2.5, h: 0.35, fontFace: BODY, fontSize: 13, bold: true, color: AMBER });
  s.addText(t[1], { x: x + 0.2, y: 4.25, w: 2.5, h: 0.75, fontFace: BODY, fontSize: 11.5, color: GRAY, valign: 'top', lineSpacing: 15 });
});
s.addNotes(`Mark: So here is the rule of thumb I use with clients, and it fits on one line. [pause] Automate the task. Never automate the thinking. [pause] And its corollary: if a system decides, a person still owns the decision. Three quick tests before you automate anything. Is it repeatable? Then it is standard work — give it to the machine, that is what standard work is for. Does the output get verified at the Genba? If nobody checks it, it is not automation, it is delegation without accountability. And who owns the call? A named person. Always. The moment "the system decided" becomes acceptable in your culture, you have handed over the one thing that makes you a leader. [pause] That is it. Simple to say, harder to hold — which is exactly why the habits exist.`);

/* ---------------- S14 — Three actions ---------------- */
s = base('For the coming week', 14);
s.addText('Three actions for the coming week', { x: 0.5, y: 0.6, w: 9, h: 0.75, fontFace: TITLE, fontSize: 30, bold: true, color: WHITE });
const acts = [
  ['Bank the hour', 'Write down where last week\u2019s AI-saved time actually went — then assign the next one to a person or a problem. Hansei.'],
  ['Verify one answer', 'Take one AI-generated answer you acted on and check it at the Genba. Facts and Foxes.'],
  ['Ask one human question', 'One person, one question a machine cannot ask: "how are you finding the change?" Mendoumi.']];
acts.forEach((a, i) => {
  const y = 1.6 + i * 1.15;
  card(s, 0.5, y, 8.9, 0.98);
  s.addShape(p.ShapeType.roundRect, { x: 0.7, y: y + 0.2, w: 0.55, h: 0.55, rectRadius: 0.08, fill: { color: AMBER }, line: { type: 'none' } });
  s.addText(String(i + 1), { x: 0.7, y: y + 0.2, w: 0.55, h: 0.55, fontFace: TITLE, fontSize: 20, bold: true, color: DEEP, align: 'center', valign: 'middle' });
  s.addText([{ text: a[0] + '  ', options: { color: WHITE, bold: true, fontSize: 16 } },
             { text: a[1], options: { color: GRAY, fontSize: 13 } }],
    { x: 1.45, y, w: 7.8, h: 0.98, fontFace: BODY, valign: 'middle', lineSpacing: 18 });
});
s.addNotes(`Three actions — small, concrete, and they map one-to-one onto the habits. [pause] One: bank the hour. Write down where last week's AI-saved time actually went. Then deliberately assign the next returned hour — to a person, or to a problem. That is Hansei turned outward. [pause] Two: verify one answer. Take one AI-generated answer you acted on and check it at the Genba yourself. Facts and Foxes — one fox at a time. [pause] Three: ask one human question. One person, one question a machine cannot ask: how are you finding the change? Then stay for the answer. That is Mendoumi in five minutes. [pause] Do these three for four weeks and you will have started something most organisations have not: a leader-led answer to AI. Now — the question we opened with.`);

/* ---------------- S15 — Pull quote ---------------- */
s = base('From the book', 15);
s.addShape(p.ShapeType.rect, { x: 0.55, y: 1.5, w: 0.12, h: 2.1, fill: { color: AMBER }, line: { type: 'none' } });
s.addText('\u201CWork is for man,\nnot man for work.\u201D', { x: 0.95, y: 1.5, w: 8.4, h: 1.5, fontFace: TITLE, fontSize: 38, italic: true, color: WHITE, lineSpacing: 46 });
s.addText('— Opening epigraph, Genba Ikigai — Leading to Serve', { x: 0.95, y: 3.15, w: 8.4, h: 0.4, fontFace: BODY, fontSize: 13, color: GRAY });
s.addText('No machine has ever disagreed with that sentence.', { x: 0.95, y: 3.8, w: 8.4, h: 0.6, fontFace: TITLE, fontSize: 18, color: GOLD });
s.addNotes(`If you photograph one slide tonight, make it this one. [pause] Work is for man, not man for work. That is the opening epigraph of Genba Ikigai — Leading to Serve, placed there long before the current AI conversation existed — and it has not aged a day. In fact, it reads like it was written for exactly this moment. [pause] Every technology decision you will ever make — ERP, MES, AI, whatever comes next — can be tested against that one sentence. Does this serve the people doing the work, or does it make the people serve the tool? [pause] No machine has ever disagreed with that sentence. It is people who forget it. The sixteen habits exist so that you do not.`);

/* ---------------- S16 — Course walkthrough ---------------- */
s = base('Inside the course', 16);
s.addText('What the Foundations journey looks like', { x: 0.5, y: 0.6, w: 9, h: 0.75, fontFace: TITLE, fontSize: 30, bold: true, color: WHITE });
card(s, 0.5, 1.45, 4.35, 3.65);
icon(s, 'lesson', 0.75, 1.66, 0.32, AMBER);
s.addText('COURSE OUTLINE', { x: 1.17, y: 1.7, w: 3.3, h: 0.3, fontFace: BODY, fontSize: 11.5, bold: true, color: AMBER, charSpacing: 3 });
s.addText('4 modules · 16 habits · 16 weeks · self-paced', { x: 0.75, y: 2.05, w: 3.85, h: 0.3, fontFace: BODY, fontSize: 11.5, bold: true, color: WHITE });
const walkModules = [
  ['1', 'Leading Self', 'Habits 1–4'],
  ['2', 'Leading the Tribe', 'Habits 5–8'],
  ['3', 'Leading Through Problem-Solving', 'Habits 9–12'],
  ['4', 'Leading Organisational Culture Change', 'Habits 13–16']];
walkModules.forEach((m, i) => {
  const y = 2.45 + i * 0.53;
  s.addShape(p.ShapeType.roundRect, { x: 0.75, y: y + 0.04, w: 0.32, h: 0.32, rectRadius: 0.06, fill: { color: AMBER }, line: { type: 'none' } });
  s.addText(m[0], { x: 0.75, y: y + 0.04, w: 0.32, h: 0.32, fontFace: BODY, fontSize: 11, bold: true, color: DEEP, align: 'center', valign: 'middle' });
  s.addText(m[1], { x: 1.18, y, w: 3.15, h: 0.22, fontFace: BODY, fontSize: 9.6, bold: true, color: WHITE, valign: 'middle' });
  s.addText(m[2], { x: 1.18, y: y + 0.24, w: 3.15, h: 0.17, fontFace: BODY, fontSize: 8.1, color: GRAY, valign: 'middle' });
});
s.addText('Every module: Mark intro · narrated habit lessons · field practice · case study · quiz', { x: 0.75, y: 4.62, w: 3.85, h: 0.34, fontFace: BODY, fontSize: 9.4, color: GOLD, lineSpacing: 12, valign: 'top' });

card(s, 5.05, 1.45, 4.35, 3.65);
icon(s, 'dashboard', 5.3, 1.66, 0.32, AMBER);
s.addText('COMPANION APP', { x: 5.72, y: 1.7, w: 3.3, h: 0.3, fontFace: BODY, fontSize: 11.5, bold: true, color: AMBER, charSpacing: 3 });
s.addShape(p.ShapeType.roundRect, { x: 5.35, y: 2.03, w: 3.75, h: 1.72, rectRadius: 0.08, fill: { color: '111C31' }, line: { color: LIGHT, width: 1 } });
s.addShape(p.ShapeType.rect, { x: 5.35, y: 2.03, w: 3.75, h: 0.22, fill: { color: LIGHT }, line: { type: 'none' } });
s.addShape(p.ShapeType.ellipse, { x: 5.47, y: 2.095, w: 0.055, h: 0.055, fill: { color: AMBER }, line: { type: 'none' } });
s.addShape(p.ShapeType.ellipse, { x: 5.58, y: 2.095, w: 0.055, h: 0.055, fill: { color: GOLD }, line: { type: 'none' } });
s.addShape(p.ShapeType.rect, { x: 5.35, y: 2.25, w: 0.62, h: 1.5, fill: { color: DEEP }, line: { type: 'none' } });
icon(s, 'home', 5.54, 2.42, 0.18, GRAY);
icon(s, 'journal', 5.54, 2.82, 0.18, AMBER);
icon(s, 'dashboard', 5.54, 3.22, 0.18, GRAY);
s.addText('Dashboard', { x: 6.15, y: 2.32, w: 1.6, h: 0.22, fontFace: BODY, fontSize: 9.5, bold: true, color: WHITE });
s.addShape(p.ShapeType.roundRect, { x: 6.15, y: 2.62, w: 1.1, h: 0.72, rectRadius: 0.05, fill: { color: SLATE }, line: { type: 'none' } });
s.addText('Your score', { x: 6.28, y: 2.72, w: 0.85, h: 0.18, fontFace: BODY, fontSize: 6.5, color: GRAY });
s.addText('— / 5', { x: 6.28, y: 2.9, w: 0.85, h: 0.28, fontFace: TITLE, fontSize: 15, bold: true, color: GOLD });
s.addShape(p.ShapeType.roundRect, { x: 7.45, y: 2.62, w: 1.45, h: 0.72, rectRadius: 0.05, fill: { color: SLATE }, line: { type: 'none' } });
const bars = [BLUE, GREEN, '8B5CF6', AMBER];
bars.forEach((c, i) => {
  const bh = 0.16 + i * 0.08;
  s.addShape(p.ShapeType.rect, { x: 7.68 + i * 0.24, y: 3.17 - bh, w: 0.12, h: bh, fill: { color: c }, line: { type: 'none' } });
});
s.addText('4-pillar radar', { x: 7.58, y: 3.18, w: 1.2, h: 0.13, fontFace: BODY, fontSize: 5.8, color: GRAY, align: 'center' });
s.addShape(p.ShapeType.roundRect, { x: 6.15, y: 3.43, w: 2.75, h: 0.22, rectRadius: 0.04, fill: { color: SLATE }, line: { type: 'none' } });
s.addText('reflection journal · practice entries · assessment', { x: 6.28, y: 3.46, w: 2.5, h: 0.15, fontFace: BODY, fontSize: 6.2, color: GRAY });
const appFeats = [
  ['journal', 'Practice + reflection', 'field activities and journal entries'],
  ['dashboard', 'Habit baseline scoring', 'rate each habit and track growth'],
  ['certificate', 'Case study + certificate', 'scenario chapters, quiz, completion']];
appFeats.forEach((f, i) => {
  const y = 3.93 + i * 0.36;
  icon(s, f[0], 5.35, y, 0.2, AMBER);
  s.addText([{ text: f[1] + ' — ', options: { color: WHITE, bold: true } },
             { text: f[2], options: { color: GRAY } }],
    { x: 5.67, y: y - 0.01, w: 3.45, h: 0.25, fontFace: BODY, fontSize: 8.8, valign: 'middle' });
});
s.addNotes(`Ahmed: Before the offer, let me show you what the course actually is, because it is not a video library. [pause] Foundations is four modules and sixteen habits, normally taken over sixteen weeks, self-paced. The first module is Leading Self, then Leading the Tribe, then Leading Through Problem-Solving, and finally Leading Organisational Culture Change. [pause] Every module follows the same practice rhythm. Mark opens it, each habit has a narrated lesson, then there is field practice, a case-study chapter, reflection work and a knowledge check before you move on. [pause] The companion app is the bridge between the course and the Genba. That is where the reflection journal lives, where the habit baseline scoring is kept, and where the twenty-question assessment is taken again so the learner can see movement rather than just completion. [pause] So the important point is this: the course is not more information about the habits. It is a structure for practising them after tonight, when the real work starts.`);

/* ---------------- S17 — Offers: individuals + companies ---------------- */
s = base('Where this can go next', 17);
s.addText('For you — and for your organisation', { x: 0.5, y: 0.6, w: 9, h: 0.75, fontFace: TITLE, fontSize: 30, bold: true, color: WHITE });
card(s, 0.5, 1.45, 4.35, 3.65);
icon(s, 'book', 0.75, 1.66, 0.32, AMBER);
s.addText('FOR INDIVIDUALS', { x: 1.17, y: 1.7, w: 3.3, h: 0.3, fontFace: BODY, fontSize: 11.5, bold: true, color: AMBER, charSpacing: 3 });
s.addImage({ path: '../../design-system/imagery/illustrations/book-cover-3x4.jpg', x: 0.75, y: 2.08, w: 0.9, h: 1.2 });
s.addText('Genba Ikigai — Leading to Serve\nMark Forkun · 2nd edition', { x: 1.8, y: 2.12, w: 1.7, h: 1.05, fontFace: BODY, fontSize: 10.5, color: WHITE, lineSpacing: 15, valign: 'top' });
s.addImage({ path: '_qr_webinar_checkout.png', x: 3.73, y: 2.08, w: 0.82, h: 0.82 });
s.addText('Scan — webinar checkout', { x: 3.56, y: 2.93, w: 1.15, h: 0.25, fontFace: BODY, fontSize: 7.5, color: GRAY, align: 'center' });
s.addText([{ text: 'TONIGHT: ', options: { color: AMBER, bold: true } },
           { text: '10% off Genba Ikigai Foundations — the full 16-habit programme', options: { color: WHITE, bold: true } }],
  { x: 0.75, y: 3.48, w: 3.85, h: 0.42, fontFace: BODY, fontSize: 10.5, lineSpacing: 14, valign: 'top' });
s.addText([{ text: 'US$999 ', options: { color: GRAY, bold: true } },
           { text: '→ US$899.10', options: { color: GOLD, bold: true } }],
  { x: 0.75, y: 3.94, w: 3.85, h: 0.34, fontFace: TITLE, fontSize: 17, valign: 'middle' });
s.addText('First 3 enrolments also receive a signed copy of the book.\nOffer valid until 15 January 2027.', { x: 0.75, y: 4.32, w: 3.85, h: 0.43, fontFace: BODY, fontSize: 8.8, color: WHITE, lineSpacing: 12, valign: 'top' });
s.addText('Book: mybook.to/MarkForkun-GenbaIkigai', { x: 0.75, y: 4.78, w: 3.85, h: 0.2, fontFace: BODY, fontSize: 7.5, color: GRAY });

card(s, 5.05, 1.45, 4.35, 3.65);
icon(s, 'tribe', 5.3, 1.66, 0.32, AMBER);
s.addText('FOR COMPANIES', { x: 5.72, y: 1.7, w: 3.3, h: 0.3, fontFace: BODY, fontSize: 11.5, bold: true, color: AMBER, charSpacing: 3 });
s.addText('The same 16 habits inside your organisation — training and development, genba walks, and coaching for leadership teams.', { x: 5.35, y: 2.08, w: 2.9, h: 0.95, fontFace: BODY, fontSize: 10.8, color: WHITE, lineSpacing: 15, valign: 'top' });
s.addImage({ path: '_qr_assessment.png', x: 8.46, y: 2.08, w: 0.76, h: 0.76 });
s.addText('Scan — assessment', { x: 8.31, y: 2.87, w: 1.05, h: 0.22, fontFace: BODY, fontSize: 7.5, color: GRAY, align: 'center' });
const corpSteps = [
  ['1', 'Complete the free corporate self-assessment'],
  ['2', 'Review the results with us'],
  ['3', 'Receive a tailored proposal — scoped and priced per organisation']];
corpSteps.forEach((step, i) => {
  const y = 3.18 + i * 0.48;
  s.addShape(p.ShapeType.roundRect, { x: 5.35, y, w: 0.3, h: 0.3, rectRadius: 0.06, fill: { color: AMBER }, line: { type: 'none' } });
  s.addText(step[0], { x: 5.35, y, w: 0.3, h: 0.3, fontFace: BODY, fontSize: 10, bold: true, color: DEEP, align: 'center', valign: 'middle' });
  s.addText(step[1], { x: 5.78, y: y - 0.03, w: 3.35, h: i === 2 ? 0.52 : 0.36, fontFace: BODY, fontSize: 9.5, bold: i === 0, color: i === 0 ? GOLD : WHITE, valign: 'top', lineSpacing: 12 });
});
s.addText('learn@kaizenacademy.com.au', { x: 5.35, y: 4.72, w: 3.8, h: 0.28, fontFace: BODY, fontSize: 11.5, bold: true, color: GOLD });
s.addNotes(`Ahmed: Before we close, one honest word about where this can go next — because tonight was always an hour, and the habits are a life's work. [pause] For you as an individual: scan the QR code and it opens the webinar checkout with the ten percent discount applied. The full Genba Ikigai Foundations programme is normally nine hundred and ninety-nine US dollars; tonight it is eight hundred and ninety-nine dollars and ten cents. The first three completed enrolments also receive a signed copy of Mark's book. The offer stays open until the fifteenth of January. [pause] For your organisation: we bring the same sixteen habits inside — training and development, genba walks and coaching for leadership teams. The first step is the free corporate self-assessment. Once the results are in, we review them with you and then put together a tailored proposal. There is no rate card here, because the right scope depends on your organisation. [pause] Neither of these is required for what comes next — which is the question we opened with.`);

/* ---------------- S17 — Close ---------------- */
s = p.addSlide();
s.background = { color: DEEP };
bg(s);
anchors(s, 'The one question'); footer(s, 18);
s.addText('Where does the hour go?', { x: 0.5, y: 1.0, w: 9, h: 1.0, fontFace: TITLE, fontSize: 44, bold: true, color: WHITE });
s.addText('Take that question back with you tonight.', { x: 0.5, y: 2.1, w: 9, h: 0.5, fontFace: TITLE, fontSize: 20, italic: true, color: GOLD });
card(s, 0.5, 2.9, 4.35, 1.7);
s.addText('KEEP GOING', { x: 0.75, y: 3.05, w: 3.9, h: 0.3, fontFace: BODY, fontSize: 10, bold: true, color: AMBER, charSpacing: 2 });
s.addText('Your free 20-question 16 Habits self-assessment link is in your ticket email — try it before the next session.\nThe recording lands in your inbox.', { x: 0.75, y: 3.4, w: 3.9, h: 1.1, fontFace: BODY, fontSize: 12.5, color: WHITE, lineSpacing: 17, valign: 'top' });
card(s, 5.05, 2.9, 4.35, 1.7);
s.addText('THE BOOK', { x: 5.3, y: 3.05, w: 3.9, h: 0.3, fontFace: BODY, fontSize: 10, bold: true, color: AMBER, charSpacing: 2 });
s.addText('Genba Ikigai — Leading to Serve\nMark Forkun\nmybook.to/MarkForkun-GenbaIkigai', { x: 5.3, y: 3.4, w: 3.9, h: 1.1, fontFace: BODY, fontSize: 12.5, color: WHITE, lineSpacing: 17, valign: 'top' });
s.addText('Q&A — chat is open', { x: 0.5, y: 4.85, w: 9, h: 0.4, fontFace: BODY, fontSize: 14, bold: true, color: AMBER, align: 'center' });
s.addNotes(`We opened with a question, and it is the one I want you to take back with you: where does the hour go? [pause] AI will keep handing time back to your calendar — every week, a little more. The technology will not decide what that time is for. That decision belongs to a leader, and it is made — or avoided — one habit at a time. [pause] Two practical things. Your ticket email carries a link to the free twenty-question sixteen-habits self-assessment — twenty questions, a personal report, five minutes. Try it before our next session; it will show you which of your habits is already strong and which one needs the work. And the recording lands in your inbox, so share it with the person on your team who needed to hear tonight but could not join. [pause] Kaizen yourself first. Enjoy the journey. Mark — the floor is yours for Q&A.`);

p.writeFile({ fileName: 'genba-webinar-2027-01-07-v2.pptx' }).then(() => console.log('written v2'));
