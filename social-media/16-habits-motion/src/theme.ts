// theme.ts — single source of truth for the 16-habits-motion Remotion project.
// Keys and values follow design-system/tokens/tokens.json (v2, 2026-11-13):
// deep navy #0F172A, slate #1E293B, amber #F59E0B, gold #FCD34D,
// green #10B981, blue #3B82F6, purple #8B5CF6, gray #94A3B8, white #FFFFFF.
// Flat vector only — no gradients / drop shadows in illustration elements.
// Fonts: Georgia headlines + Trebuchet MS body (slides/video rule).
// NEVER inline colors, easings, or spring configs in components.
import { Easing } from "remotion";

export const theme = {
  colors: {
    bg: "#0F172A",        // deep navy — primary bg (token: deep)
    bgAlt: "#1E293B",     // lifted navy — flat depth only (token: slate)
    panel: "#1E293B",     // slate — card bg
    panelSoft: "#1E293B", // slate — between bg and raised
    light: "#334155",     // light — borders, inactive strokes
    gray: "#94A3B8",      // gray — dividers, dim accents, secondary text
    amber: "#F59E0B",     // AMBER — primary accent, CTAs, live cards
    gold: "#FCD34D",      // gold — secondary highlight, corner accents, 100% complete
    amberDim: "#B45309",  // dark amber — dimmed accent
    green: "#10B981",     // brand green — success / positive accent
    blue: "#3B82F6",      // pillar accent
    purple: "#8B5CF6",    // pillar accent
    error: "#EF4444",     // errors, sparingly
    text: "#FFFFFF",      // white — primary text
    textSecondary: "#94A3B8", // gray — secondary text
    water: "#FFFFFF",     // near-white highlights
    glow: "rgba(245, 158, 11, 0.4)",   // flat amber wash (kicks)
    greenGlow: "rgba(16, 185, 129, 0.28)",
  },
  fonts: {
    display: "Georgia, 'Times New Roman', serif",
    body: "'Trebuchet MS', 'Segoe UI', sans-serif",
  },
  ease: {
    out: Easing.bezier(0.16, 1, 0.3, 1),
    inOut: Easing.bezier(0.83, 0, 0.17, 1),
    in: Easing.bezier(0.7, 0, 0.84, 0),
  },
  spring: {
    snappy: { damping: 14, stiffness: 160, mass: 0.6 },
    smooth: { damping: 20, stiffness: 90, mass: 1 },
    bouncy: { damping: 11, stiffness: 170, mass: 0.7 },
  },
} as const;
