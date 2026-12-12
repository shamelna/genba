/** Genba Ikigai Tailwind preset. Import tokens.css once, then: presets: [require("./tailwind.preset.js")] */
module.exports = {
  "theme": {
    "extend": {
      "colors": {
        "deep": "var(--deep)",
        "slate": "var(--slate)",
        "light": "var(--light)",
        "amber": "var(--amber)",
        "gold": "var(--gold)",
        "white": "var(--white)",
        "gray": "var(--gray)",
        "muted": "var(--muted)",
        "green": "var(--green)",
        "blue": "var(--blue)",
        "error": "var(--error)",
        "purple": "var(--purple)",
        "callout-green-bg": "var(--callout-green-bg)",
        "callout-green-text": "var(--callout-green-text)",
        "callout-blue-bg": "var(--callout-blue-bg)",
        "callout-amber-bg": "var(--callout-amber-bg)",
        "callout-amber-text": "var(--callout-amber-text)",
        "header-green": "var(--header-green)",
        "header-blue": "var(--header-blue)",
        "header-amber": "var(--header-amber)",
        "pdca-plan": "var(--pdca-plan)",
        "pdca-do": "var(--pdca-do)",
        "pdca-check": "var(--pdca-check)",
        "pdca-act": "var(--pdca-act)",
        "overlay-veil": "var(--overlay-veil)",
        "overlay-scrim": "var(--overlay-scrim)",
        "overlay-panel": "var(--overlay-panel)",
        "surface": "var(--surface)",
        "surface-raised": "var(--surface-raised)",
        "border": "var(--border)",
        "border-control": "var(--border-control)",
        "text": "var(--text)",
        "text-secondary": "var(--text-secondary)",
        "text-muted": "var(--text-muted)",
        "accent": "var(--accent)",
        "on-accent": "var(--on-accent)",
        "accent-ink": "var(--accent-ink)",
        "focus-ring": "var(--focus-ring)",
        "success": "var(--success)",
        "info-text": "var(--info-text)",
        "danger-text": "var(--danger-text)"
      },
      "fontFamily": {
        "display": [
          "var(--font-display)"
        ],
        "slides": [
          "var(--font-slides)"
        ],
        "ui": [
          "var(--font-ui)"
        ],
        "arabic": [
          "var(--font-arabic)"
        ]
      },
      "spacing": {
        "1": "4px",
        "2": "8px",
        "3": "12px",
        "4": "16px",
        "6": "24px",
        "8": "32px",
        "12": "48px",
        "16": "64px"
      },
      "borderRadius": {
        "sm": "4px",
        "md": "8px",
        "lg": "12px",
        "pill": "999px"
      },
      "boxShadow": {
        "soft": "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
        "card": "0 4px 20px rgba(0, 0, 0, 0.3)",
        "gold": "0 0 20px rgba(245, 158, 11, 0.3)"
      }
    }
  }
};
