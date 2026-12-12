// Genba Ikigai design system — exact hex values, never substitute.
export const colors = {
  deep: '#0F172A',      // main background
  slate: '#1E293B',      // cards / panels
  light: '#334155',      // dividers, low-progress
  amber: '#F59E0B',      // primary accent
  gold: '#FCD34D',       // highlights / 100% complete
  white: '#FFFFFF',
  gray: '#94A3B8',        // secondary text
  muted: '#64748B',       // placeholder / disabled
  green: '#10B981',
  blue: '#3B82F6',
  error: '#EF4444',
  darkAmberBg: '#2A1A05',
  amberTipText: '#FDE68A',
}

export const fonts = {
  display: "Georgia, serif",
  body: "'DM Sans', 'Trebuchet MS', system-ui, sans-serif",
}

// Distribution-bar colours, low progress -> high progress
export const distributionColors = [colors.light, colors.blue, colors.amber, colors.green, colors.gold]
