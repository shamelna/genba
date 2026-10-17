import React from 'react';

// Navigation icon components with color prop support
// Icons are 24×24 with 1.75px stroke width

export const HomeIcon = ({ color = 'currentColor' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" width="24" height="24">
    <path d="M3 12 L12 4 L21 12"/>
    <path d="M5 12 V20 H19 V12"/>
    <rect x="9.5" y="13" width="5" height="7" rx="0.5"/>
  </svg>
);

export const DashboardIcon = ({ color = 'currentColor' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" width="24" height="24">
    <rect x="3" y="3" width="8" height="8" rx="1.5"/>
    <rect x="13" y="3" width="8" height="8" rx="1.5"/>
    <rect x="3" y="13" width="8" height="8" rx="1.5"/>
    <rect x="13" y="13" width="8" height="8" rx="1.5"/>
  </svg>
);

export const JournalIcon = ({ color = 'currentColor', size = 24 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" width={size} height={size}>
    <rect x="4" y="2" width="16" height="20" rx="1.5"/>
    <line x1="9" y1="2" x2="9" y2="22"/>
    <line x1="12" y1="8" x2="17" y2="8"/>
    <line x1="12" y1="12" x2="17" y2="12"/>
    <line x1="12" y1="16" x2="17" y2="16"/>
    <path d="M13 2 L18 2 L18 7 L15.5 5 L13 7 Z"/>
  </svg>
);

export const SettingsIcon = ({ color = 'currentColor' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" width="24" height="24">
    <line x1="2" y1="6" x2="6" y2="6"/>
    <line x1="10" y1="6" x2="22" y2="6"/>
    <circle cx="8" cy="6" r="2"/>
    <line x1="2" y1="12" x2="14" y2="12"/>
    <line x1="18" y1="12" x2="22" y2="12"/>
    <circle cx="16" cy="12" r="2"/>
    <line x1="2" y1="18" x2="8" y2="18"/>
    <line x1="12" y1="18" x2="22" y2="18"/>
    <circle cx="10" cy="18" r="2"/>
  </svg>
);

export const AdminIcon = ({ color = 'currentColor' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" width="24" height="24">
    <path d="M12 2 L20 5.5 L20 11 C20 17 12 21 12 21 C12 21 4 17 4 11 L4 5.5 Z"/>
    <path d="M8.5 11.5 L11 14.5 L16 9"/>
  </svg>
);
