import giPreset from '../design-system/tokens/tailwind.preset.js'
import defaultTheme from 'tailwindcss/defaultTheme'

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
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: { ...SCALE_DEFAULTS },
      fontFamily: {
        sans: ['"DM Sans"', '"Trebuchet MS"', 'system-ui', 'sans-serif'],
        serif: ['Georgia', '"Times New Roman"', 'serif'],
      },
    }
  },
  plugins: []
}
