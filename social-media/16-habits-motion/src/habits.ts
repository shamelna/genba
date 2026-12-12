// habits.ts — canonical 16 Habits (genba-ikigai-brain/nodes/concepts/sixteen-habits.md)

export interface Habit {
  n: number;
  name: string;
  essence: string;
}

export interface Pillar {
  roman: string;
  title: string;
  habits: Habit[];
}

export const PILLARS: Pillar[] = [
  {
    roman: "I",
    title: "Leading Self",
    habits: [
      { n: 1, name: "Hansei — Self-Reflection", essence: "Take responsibility for yourself" },
      { n: 2, name: "Humility — Inverted Pyramid", essence: "The higher you rise, the more you support" },
      { n: 3, name: "Integrity — Building Your Word", essence: "Authority by deed, not by title" },
      { n: 4, name: "Respect — Mutual Trust", essence: "The culture mirrors what people see" },
    ],
  },
  {
    roman: "II",
    title: "Leading the Tribe",
    habits: [
      { n: 5, name: "Visual Management", essence: "If it is not on the board, it does not exist" },
      { n: 6, name: "Building the Tribe", essence: "Making things, people, things happen" },
      { n: 7, name: "Mendoumi — Caring for Others", essence: "Support each person, arrival to departure" },
      { n: 8, name: "Celebrating", essence: "Gratitude as a daily practice" },
    ],
  },
  {
    roman: "III",
    title: "Leading Through Problem-Solving",
    habits: [
      { n: 9, name: "Improving Flow", essence: "Eliminate the ineffective use of every resource" },
      { n: 10, name: "Problem-Solving Coach", essence: "Coach the thinking, don't supply the answer" },
      { n: 11, name: "Knowing the Numbers", essence: "If you can quantify it, you can manage it" },
      { n: 12, name: "Facts and Foxes", essence: "Chase the fox, not the rabbits" },
    ],
  },
  {
    roman: "IV",
    title: "Leading Organisational Culture Change",
    habits: [
      { n: 13, name: "Climbing the Mountain — PDCA", essence: "Review the current state. Move to the possible" },
      { n: 14, name: "Engaging Others", essence: "Create the environment for meaning" },
      { n: 15, name: "Andon — Supporting Others", essence: "Culture change towards quality" },
      { n: 16, name: "Yokoten — Sharing Best Practice", essence: "Go, see, understand, share the wisdom" },
    ],
  },
];

// beat indices in vo-data: hook=0, title=1, then pillars each occupy
// 5 beats (intro + 4 habits), recap=22, cta=23
export const PILLAR_BEAT_START = [2, 7, 12, 17];
export const RECAP_BEAT = 22;
export const CTA_BEAT = 23;
