import React from 'react';

// ── Themed line icons (shared) ───────────────────────────────────────────────
// Stroke-based icons that inherit the surrounding text color via `currentColor`.
// Used by the Learning Dashboard and the Journal page to replace emojis.
export function Glyph({ name, size = 18, color = 'currentColor', strokeWidth = 1.7 }) {
  const common = {
    width: size, height: size, viewBox: '0 0 24 24', fill: 'none',
    stroke: color, strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round',
    style: { display: 'block', flexShrink: 0 },
  };
  switch (name) {
    case 'check':       return (<svg {...common}><path d="M20 6L9 17l-5-5" /></svg>);
    case 'bus':         return (<svg {...common}><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M3 10h18" /><circle cx="7.5" cy="18.5" r="1.3" /><circle cx="16.5" cy="18.5" r="1.3" /></svg>);
    case 'compass':     return (<svg {...common}><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2.2 5.3-5.3 2.2 2.2-5.3z" /></svg>);
    case 'target':      return (<svg {...common}><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r="1" /></svg>);
    case 'book':        return (<svg {...common}><path d="M5 4a2 2 0 0 1 2-2h11v18H7a2 2 0 0 0-2 2z" /><path d="M9 6h6M9 10h6" /></svg>);
    case 'spark':       return (<svg {...common}><path d="M12 3l1.8 5.7L20 10l-6.2 1.3L12 17l-1.8-5.7L4 10l6.2-1.3z" /></svg>);
    case 'lightbulb':   return (<svg {...common}><path d="M9 18h6" /><path d="M10 21h4" /><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z" /></svg>);
    case 'gauge':       return (<svg {...common}><path d="M3 14a9 9 0 0 1 18 0" /><path d="M12 14l4-2.5" /><circle cx="12" cy="14" r="1.4" /></svg>);
    case 'repeat':      return (<svg {...common}><path d="M17 2l4 4-4 4" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><path d="M7 22l-4-4 4-4" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></svg>);
    case 'notebook':    return (<svg {...common}><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 3v18" /><path d="M12 7h4M12 11h4" /></svg>);
    case 'trending-up': return (<svg {...common}><path d="M3 17l6-6 4 4 8-8" /><path d="M17 7h4v4" /></svg>);
    case 'award':       return (<svg {...common}><circle cx="12" cy="8" r="5" /><path d="M8.5 12.5L7 21l5-3 5 3-1.5-8.5" /></svg>);
    case 'pen':         return (<svg {...common}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>);
    case 'lock':        return (<svg {...common}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>);
    case 'eye':         return (<svg {...common}><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z" /><circle cx="12" cy="12" r="2.8" /></svg>);
    case 'heart':       return (<svg {...common}><path d="M12 20.5C7 16.5 3.5 13.6 3.5 10A4.5 4.5 0 0 1 12 7.2 4.5 4.5 0 0 1 20.5 10c0 3.6-3.5 6.5-8.5 10.5z" /></svg>);
    case 'users':       return (<svg {...common}><circle cx="9" cy="8" r="3.2" /><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5" /><circle cx="16.8" cy="9" r="2.6" /><path d="M15.5 14.6c2.2.4 3.9 2 4.4 4.4" /></svg>);
    case 'mountain':    return (<svg {...common}><path d="M3 19l6-9 4 5.5L15.5 12 21 19H3z" /><circle cx="17.5" cy="6" r="1.8" /></svg>);
    case 'bell':        return (<svg {...common}><path d="M18 9a6 6 0 1 0-12 0c0 5-2 6-2 6h16s-2-1-2-6" /><path d="M10.3 20a2 2 0 0 0 3.4 0" /></svg>);
    // ── 16 Habits glyph set ──
    case 'mirror':      return (<svg {...common}><ellipse cx="12" cy="9" rx="5" ry="6" /><path d="M12 15v5M8.5 20h7" /></svg>);
    case 'feather':     return (<svg {...common}><path d="M20 4c-6.5 0-12.5 5-13.5 12l-2 3 2.5 2.5 3-2c7-1 12-7 10-15.5z" /><path d="M6.5 17.5L15 9" /></svg>);
    case 'landmark':    return (<svg {...common}><path d="M4 21h16M6 18v-7M10 18v-7M14 18v-7M18 18v-7M3 11l9-7 9 7z" /></svg>);
    case 'hand':        return (<svg {...common}><path d="M18 11V6.5a1.5 1.5 0 0 0-3 0V11m0-5.5a1.5 1.5 0 0 0-3 0V11m0-6.5a1.5 1.5 0 0 0-3 0v7M9 11.5V7a1.5 1.5 0 0 0-3 0v8a6 6 0 0 0 6 6h.5a6 6 0 0 0 6-6v-5a1.5 1.5 0 0 0-3 0" /></svg>);
    case 'dashboard':   return (<svg {...common}><rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" /><rect x="14" y="12" width="7" height="9" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" /></svg>);
    case 'waves':       return (<svg {...common}><path d="M2 8c1.7-1.3 3.3-1.3 5 0s3.3 1.3 5 0 3.3-1.3 5 0 3.3-1.3 5 0" /><path d="M2 13c1.7-1.3 3.3-1.3 5 0s3.3 1.3 5 0 3.3-1.3 5 0 3.3-1.3 5 0" /><path d="M2 18c1.7-1.3 3.3-1.3 5 0s3.3 1.3 5 0 3.3-1.3 5 0 3.3-1.3 5 0" /></svg>);
    case 'cap':         return (<svg {...common}><path d="M22 9L12 4 2 9l10 5 10-5z" /><path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5" /><path d="M22 9v5" /></svg>);
    case 'chart':       return (<svg {...common}><path d="M3 3v18h18" /><path d="M8 17v-4M13 17V9M18 17v-7" /></svg>);
    case 'fox':         return (<svg {...common}><path d="M5 3l4.5 5h5L19 3v8a7 7 0 1 1-14 0V3z" /><path d="M9.5 13h.01M14.5 13h.01" /></svg>);
    case 'link':        return (<svg {...common}><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></svg>);
    case 'share':       return (<svg {...common}><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="6" r="2.5" /><circle cx="18" cy="18" r="2.5" /><path d="M8.2 10.7l7.6-3.4M8.2 13.3l7.6 3.4" /></svg>);
    case 'sprout':      return (<svg {...common}><path d="M12 21v-8" /><path d="M12 13C12 9.5 9 7 5 7c0 4 3 6 7 6z" /><path d="M12 11c0-3.5 3-6 7-6 0 4-3 6-7 6z" /></svg>);
    case 'mind':        return (<svg {...common}><path d="M12 3a6.5 6.5 0 0 1 6.5 6.5c0 2-.8 3.6-1.9 4.8-.3.4-.6 1.4-.6 1.7h-8c0-.3-.3-1.3-.6-1.7A6.5 6.5 0 0 1 12 3z" /><path d="M9.5 20h5M10.5 22.5h3" /></svg>);
    case 'arrow-right': return (<svg {...common}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
    case 'close':       return (<svg {...common}><path d="M6 6l12 12M18 6L6 18" /></svg>);
    default:            return (<svg {...common}><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 7h6M9 11h6M9 15h4" /></svg>);
  }
}

export default Glyph;
