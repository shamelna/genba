// theme.ts — single source of truth. Genba Ikigai MARKETING palette
// (genba-ikigai-brain GENBA_IKIGAI_MARKETING_RESOURCES.md §5):
// deep navy #0F172A, slate #1E293B, amber #F59E0B, gold #FCD34D,
// green #10B981, blue #3B82F6, purple #8B5CF6, gray #94A3B8, white.
// Flat vector only — no gradients / drop shadows in illustration elements.
// Fonts: Georgia headlines + Trebuchet MS body (slides/print rule).
// NEVER inline colors, easings, or spring configs in components.
import { Easing } from "remotion";

export const theme = {
  colors: {
    bg: "#0F172A",        // deep navy — primary bg
    bgAlt: "#16233B",     // slightly lifted navy (flat depth only)
    panel: "#1E293B",     // slate — card bg
    panelSoft: "#162236", // between bg and slate
    mist: "#334155",      // borders, inactive strokes
    horizon: "#94A3B8",   // brand gray — dividers, dim accents
    gold: "#F59E0B",      // AMBER — primary accent, CTAs, live cards
    gold2: "#FCD34D",     // gold — secondary highlight, corner accents
    goldDim: "#92610E",
    teal: "#10B981",      // brand green — positive accent
    blue: "#3B82F6",      // pillar accent
    purple: "#8B5CF6",    // pillar accent
    ember: "#C0392B",
    text: "#F8FAFC",      // white
    textDim: "#94A3B8",
    water: "#F1F5F9",
    glow: "rgba(245, 158, 11, 0.4)",   // flat amber wash (kicks)
    tealGlow: "rgba(16, 185, 129, 0.28)",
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
