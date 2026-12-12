import giPreset from './design-system/tokens/tailwind.preset.js'
import defaultTheme from 'tailwindcss/defaultTheme'

// Canonical Genba Ikigai values (design-system/tokens/tokens.json).
// gi-* names are legacy aliases: they now resolve to the v2 palette.
// surface-* are the app's own layer names mapped to canonical fills.
// Literal hexes (not var()) so Tailwind alpha modifiers (/10, /50) work.
const GI = {
  'gi-deep':    '#0F172A',  // deep — primary bg, nav
  'gi-slate':   '#1E293B',  // slate — cards, panels
  'gi-mist':    '#64748B',  // muted — placeholders, disabled, control borders
  'gi-horizon': '#94A3B8',  // gray — secondary text, dividers
  'gi-stone':   '#334155',  // light — decorative accents
  'gi-water':   '#FFFFFF',  // white — used at low alpha for input washes
  'gi-white':   '#FFFFFF',  // white — primary text on dark
  'gi-gold':    '#F59E0B',  // accent (amber) — primary accent, CTAs, focus
  'gi-ember':   '#EF4444',  // error — errors, Red Bus only
  'gi-teal':    '#10B981',  // green — success, positive status
  // Surface layers
  'surface-0':  '#0F172A',
  'surface-1':  '#1E293B',
  'surface-2':  '#334155',
  'surface-3':  '#334155',
}

// The v2 preset would flatten these default scales with single values;
// DEFAULT-merge keeps the scale (bg-green-700) and adds the token (bg-green).
const SCALE_DEFAULTS = {
  amber:  { ...defaultTheme.colors.amber,  DEFAULT: 'var(--amber)' },
  slate:  { ...defaultTheme.colors.slate,  DEFAULT: 'var(--slate)' },
  gray:   { ...defaultTheme.colors.gray,   DEFAULT: 'var(--gray)' },
  green:  { ...defaultTheme.colors.green,  DEFAULT: 'var(--green)' },
  blue:   { ...defaultTheme.colors.blue,   DEFAULT: 'var(--blue)' },
  purple: { ...defaultTheme.colors.purple, DEFAULT: 'var(--purple)' },
}

/** @type {import('tailwindcss').Config} */
export default {
  presets: [giPreset],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  safelist: [
    // Custom color utilities
    'bg-gi-deep',
    'bg-gi-slate',
    'bg-gi-mist',
    'bg-gi-horizon',
    'bg-gi-stone',
    'bg-gi-water',
    'bg-gi-white',
    'bg-gi-gold',
    'bg-gi-ember',
    'bg-surface-0',
    'bg-surface-1',
    'bg-surface-2',
    'bg-surface-3',
    'text-gi-deep',
    'text-gi-slate',
    'text-gi-mist',
    'text-gi-horizon',
    'text-gi-stone',
    'text-gi-water',
    'text-gi-white',
    'text-gi-gold',
    'text-gi-ember',
    'text-gi-teal',
    'bg-gi-teal',
    'border-gi-teal',
    'border-gi-deep',
    'border-gi-slate',
    'border-gi-mist',
    'border-gi-horizon',
    'border-gi-stone',
    'border-gi-water',
    'border-gi-white',
    'border-gi-gold',
    'border-gi-ember',
    // Custom component classes
    'gi-card',
    'gi-button-primary',
    'gi-button-secondary',
    // Custom spacing and utilities
    'tracking-wider',
    'leading-relaxed',
  ],
  theme: {
    extend: {
      colors: { ...SCALE_DEFAULTS, ...GI },
      fontFamily: {
        sans: ['"DM Sans"', '"Trebuchet MS"', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        'widest-xl': '0.15em',
        'widest-lg': '0.12em',
        'widest-md': '0.08em',
      },
      boxShadow: {
        'gi-card': 'var(--shadow-card)',
        'gi-deep': '0 8px 32px rgba(0, 0, 0, 0.5)',
      },
      borderRadius: {
        'gi': '8px',
      },
    },
  },
  plugins: [],
}
