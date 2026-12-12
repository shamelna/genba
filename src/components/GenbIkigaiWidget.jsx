import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Glyph from './Glyph';
import HabitsHouse from './HabitsHouse';
import { useOptionalProgress } from '../contexts/ProgressContext';

// ─── Floating 16 Habits reference ────────────────────────────────────────────
// FAB (bottom-right, above nav) → modal containing the shared HabitsHouse.

const SEEN_KEY = 'gi_habits_widget_seen';

export default function GenbIkigaiWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [seen, setSeen] = useState(() => {
    try { return localStorage.getItem(SEEN_KEY) === '1'; } catch { return true; }
  });
  const triggerRef = useRef(null);
  const closeRef = useRef(null);
  const navigate = useNavigate();
  const ctx = useOptionalProgress();
  const progress = ctx?.progress;

  const open = useCallback(() => {
    setIsOpen(true);
    setSeen(true);
    try { localStorage.setItem(SEEN_KEY, '1'); } catch { /* private mode */ }
  }, []);

  const close = useCallback(() => setIsOpen(false), []);

  const openModule = useCallback((moduleId) => {
    setIsOpen(false);
    navigate(`/case-study/${moduleId}`);
  }, [navigate]);

  // Esc closes; body scroll locks; focus moves into the dialog on open and back on close
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setIsOpen(false); };
    const triggerEl = triggerRef.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      triggerEl?.focus();
    };
  }, [isOpen]);

  return (
    <>
      {/* ── Floating trigger ── */}
      <button
        ref={triggerRef}
        onClick={open}
        title="Genba Ikigai · 16 Leadership Habits"
        aria-label="Open Genba Ikigai 16 Habits Reference"
        aria-haspopup="dialog"
        style={{
          position: 'fixed',
          right: 20,
          bottom: 90,
          width: 54,
          height: 54,
          borderRadius: '50%',
          background: '#F59E0B',
          border: '2px solid rgba(255,255,255,0.18)',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 22px rgba(245,158,11,0.50), 0 2px 8px rgba(0,0,0,0.4)',
          zIndex: 9999,
          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
          padding: 0,
        }}
        onMouseEnter={e => {
          e.currentTarget.style.transform = 'scale(1.13)';
          e.currentTarget.style.boxShadow = '0 6px 30px rgba(245,158,11,0.70), 0 2px 8px rgba(0,0,0,0.4)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.boxShadow = '0 4px 22px rgba(245,158,11,0.50), 0 2px 8px rgba(0,0,0,0.4)';
        }}
      >
        <span
          aria-hidden="true"
          style={{
            display: 'block', width: 26, height: 26, backgroundColor: '#0F172A',
            WebkitMaskImage: "url('/icons/gi-cairn.svg')", maskImage: "url('/icons/gi-cairn.svg')",
            WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat',
            WebkitMaskPosition: 'center', maskPosition: 'center',
            WebkitMaskSize: 'contain', maskSize: 'contain',
          }}
        />
        <span style={{ fontSize: 7, fontWeight: 800, color: '#0F172A', letterSpacing: '0.04em', marginTop: 2 }}>
          16 HABITS
        </span>
      </button>

      {/* First-visit balloon — clears permanently after first open */}
      {!seen && !isOpen && (
        <div
          className="gi-fade-up"
          style={{
            position: 'fixed',
            right: 82,
            bottom: 102,
            zIndex: 9998,
            background: '#0F172A',
            border: '1px solid rgba(245,158,11,0.5)',
            borderRadius: 10,
            padding: '8px 12px',
            fontSize: 11,
            color: '#FFFFFF',
            lineHeight: 1.4,
            maxWidth: 190,
            boxShadow: '0 6px 24px rgba(0,0,0,0.5)',
            pointerEvents: 'none',
          }}
        >
          <span style={{ color: '#F59E0B', fontWeight: 700 }}>Explore the 16 habits</span>
          <br />Hover any tile — see what each habit means and how to practice it.
          <span style={{
            position: 'absolute', right: -6, top: '50%',
            width: 12, height: 12, transform: 'translateY(-50%) rotate(45deg)',
            background: '#0F172A',
            borderTop: '1px solid rgba(245,158,11,0.5)',
            borderRight: '1px solid rgba(245,158,11,0.5)',
          }} />
        </div>
      )}

      {/* ── Modal overlay ── */}
      {isOpen && (
        <div
          onClick={close}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.80)',
            zIndex: 10000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '12px',
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Genba Ikigai 16 Leadership Habits"
            className="gi-fade-up"
            style={{
              background: '#0F172A',
              borderRadius: 16,
              width: '100%',
              maxWidth: 700,
              maxHeight: '94vh',
              overflowY: 'auto',
              position: 'relative',
              boxShadow: '0 24px 80px rgba(0,0,0,0.75)',
              border: '1px solid #1E293B',
            }}
          >
            {/* Close button */}
            <button
              ref={closeRef}
              onClick={close}
              aria-label="Close 16 Habits reference"
              style={{
                position: 'sticky',
                top: 10,
                float: 'right',
                marginRight: 12,
                marginTop: 10,
                width: 32,
                height: 32,
                borderRadius: '50%',
                background: '#1E293B',
                border: '1px solid #64748B',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1,
                flexShrink: 0,
              }}
            >
              <Glyph name="close" size={14} color="#FFFFFF" strokeWidth={2} />
            </button>

            <div style={{ padding: '20px 14px 0', clear: 'both' }}>
              <div style={{ textAlign: 'center', marginBottom: 10 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: '#F59E0B', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
                  Genba Ikigai
                </div>
                <div style={{ fontSize: 16, fontWeight: 700, color: '#FFFFFF', marginTop: 2 }}>
                  16 Leadership Habits
                </div>
              </div>
              <HabitsHouse
                surface="panel"
                animate
                progress={progress}
                onOpenModule={openModule}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
