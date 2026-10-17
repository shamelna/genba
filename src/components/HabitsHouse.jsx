import React, { useState, useCallback, useRef } from 'react';
import Glyph from './Glyph';
import { FOUNDATION, TRIBE, PROBLEM_SOLVING, CULTURE, PILLAR_INFO } from '../data/habits16';
import { MODULE_LABELS } from '../data/caseStudies';

// ─── Interaction model ───────────────────────────────────────────────────────
// hover / focus  → lightweight preview (clears 180ms after leaving)
// click / tap / Enter → pinned selection (stays until toggled off or Esc)

const NAVY = '#0F1C26';
const PANEL = '#192838';
const CARD = '#1C2B3A';
const INSET = '#14222E';
const TILE = '#1F3241';
const TILE_ACTIVE = '#3A5269';
const BORDER = '#253545';
const MIST = '#7A9BB0';
const TEXT = '#E8EFF5';
const GOLD = '#FFD559';
const TEAL = '#4AB3A0';

function habitState(habit, progress) {
  const p = progress?.[habit.moduleId];
  if (!p) return null;
  if (p.completed) return 'completed';
  if (p.started) return 'started';
  return null;
}

function pillarProgress(habits, progress) {
  if (!progress) return null;
  const done = habits.filter(h => progress[h.moduleId]?.completed).length;
  const started = habits.filter(h => progress[h.moduleId]?.started).length;
  if (!done && !started) return null;
  return { done, started, total: habits.length };
}

// ─── Tiles ───────────────────────────────────────────────────────────────────

function HabitTile({ habit, state, isActive, isPinned, isHighlighted, onEnter, onLeave, onSelect, onEscape }) {
  const lit = isActive || isPinned;
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={habit.title}
      aria-pressed={isPinned}
      onMouseEnter={() => onEnter(habit)}
      onMouseLeave={onLeave}
      onFocus={() => onEnter(habit)}
      onBlur={onLeave}
      onClick={() => onSelect(habit)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(habit); }
        if (e.key === 'Escape') onEscape();
      }}
      style={{
        background: lit ? TILE_ACTIVE : TILE,
        border: `1px solid ${lit ? 'rgba(255,213,89,0.6)' : isHighlighted ? 'rgba(255,213,89,0.35)' : '#253545'}`,
        borderRadius: 8,
        padding: '7px 9px',
        cursor: 'pointer',
        transition: 'all 0.18s ease',
        transform: lit ? 'translateY(-1px)' : 'none',
        boxShadow: lit ? '0 4px 16px rgba(0,0,0,0.28)' : 'none',
        outline: 'none',
        userSelect: 'none',
        position: 'relative',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 9, color: '#FFD559', fontWeight: 700, letterSpacing: '0.05em' }}>
          <Glyph name={habit.glyph} size={13} color={GOLD} strokeWidth={1.8} />
          #{habit.id}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          {state === 'completed' && (
            <span style={{
              width: 14, height: 14, borderRadius: '50%', background: GOLD,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            }} aria-label="Module completed">
              <Glyph name="check" size={9} color={NAVY} strokeWidth={3} />
            </span>
          )}
          {state === 'started' && (
            <span style={{
              width: 8, height: 8, borderRadius: '50%', background: TEAL,
              boxShadow: '0 0 6px rgba(74,179,160,0.8)',
            }} aria-label="Module in progress" />
          )}
        </span>
      </div>
      <div style={{ fontSize: 10.5, color: TEXT, lineHeight: 1.4, whiteSpace: 'pre-line' }}>
        {habit.label}
      </div>
    </div>
  );
}

function PillarTile({ glyph, label, info, isActive, isPinned, isHighlighted, count, onEnter, onLeave, onSelect, onEscape }) {
  const lit = isActive || isPinned;
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={info.title}
      aria-pressed={isPinned}
      onMouseEnter={() => onEnter(info)}
      onMouseLeave={onLeave}
      onFocus={() => onEnter(info)}
      onBlur={onLeave}
      onClick={() => onSelect(info)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(info); }
        if (e.key === 'Escape') onEscape();
      }}
      style={{
        background: lit ? TILE_ACTIVE : TILE,
        border: `1px solid ${lit ? 'rgba(255,213,89,0.6)' : isHighlighted ? 'rgba(255,213,89,0.35)' : '#253545'}`,
        borderRadius: 8,
        padding: '9px 12px',
        textAlign: 'center',
        cursor: 'pointer',
        transition: 'all 0.18s ease',
        transform: lit ? 'translateY(-1px)' : 'none',
        boxShadow: lit ? '0 4px 16px rgba(0,0,0,0.28)' : 'none',
        outline: 'none',
        marginBottom: 8,
        userSelect: 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 2 }}>
        {glyph && <Glyph name={glyph} size={14} color={GOLD} strokeWidth={1.8} />}
        <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', color: '#F4F7FA', textTransform: 'uppercase', whiteSpace: 'pre-line', lineHeight: 1.35 }}>
          {label}
        </span>
      </div>
      {count && (
        <div style={{ fontSize: 9, color: TEAL, letterSpacing: '0.05em', marginTop: 2 }}>
          {count.done}/{count.total} modules complete{count.started > count.done ? ` · ${count.started - count.done} in progress` : ''}
        </div>
      )}
    </div>
  );
}

// ─── Detail surfaces ─────────────────────────────────────────────────────────

function DetailContent({ active, onOpenModule, onUnpin, isPinned }) {
  return (
    <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
      <div style={{
        width: 40, height: 40, flexShrink: 0,
        background: INSET, border: `1px solid ${BORDER}`, borderRadius: '50%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Glyph name={active.glyph} size={20} color={GOLD} strokeWidth={1.6} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: GOLD, letterSpacing: '0.05em' }}>
            {active.title}
          </div>
          {isPinned && onUnpin && (
            <button
              onClick={onUnpin}
              aria-label="Close habit detail"
              style={{
                background: 'none', border: 'none', cursor: 'pointer', padding: 2,
                display: 'flex', alignItems: 'center', flexShrink: 0,
              }}
            >
              <Glyph name="close" size={13} color={MIST} strokeWidth={2} />
            </button>
          )}
        </div>
        <div style={{ fontSize: 11.5, color: TEXT, lineHeight: 1.55, marginBottom: 8 }}>
          {active.desc}
        </div>
        <div style={{
          background: INSET, border: `1px solid ${BORDER}`, borderLeft: `3px solid ${GOLD}`,
          borderRadius: 6, padding: '7px 10px', fontSize: 10.5, color: MIST, lineHeight: 1.5,
        }}>
          <span style={{ color: GOLD, fontWeight: 700 }}>Try it: </span>
          {active.practice}
        </div>
        {active.moduleId && onOpenModule && (
          <button
            onClick={() => onOpenModule(active.moduleId)}
            style={{
              marginTop: 10,
              display: 'inline-flex', alignItems: 'center', gap: 6,
              background: GOLD, color: NAVY, border: 'none', borderRadius: 7,
              padding: '8px 14px', fontSize: 11, fontWeight: 700, letterSpacing: '0.03em',
              cursor: 'pointer', minHeight: 32,
            }}
          >
            Open {MODULE_LABELS[active.moduleId] || 'module'}
            <Glyph name="arrow-right" size={13} color={NAVY} strokeWidth={2.2} />
          </button>
        )}
      </div>
    </div>
  );
}

function EmptyHint() {
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 11, color: '#4A6478', letterSpacing: '0.05em' }}>
        Hover, tap, or focus any tile to explore a habit
      </div>
      <div style={{ fontSize: 10, color: '#3A5269', marginTop: 4 }}>
        16 habits · 3 pillars · 1 foundation · infinite growth
      </div>
    </div>
  );
}

// Fixed bottom popup — for the inline (in-page) surface
function FloatingDetail({ active, isPinned, onEnter, onLeave, onClose, onOpenModule }) {
  if (!active) return null;
  return (
    <div
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      role="dialog"
      aria-label={active.title}
      className="gi-fade-up"
      style={{
        position: 'fixed',
        bottom: 0, left: 0, right: 0,
        zIndex: 9000,
        background: 'rgba(15,28,38,0.97)',
        backdropFilter: 'blur(16px)',
        borderTop: `1px solid ${isPinned ? 'rgba(255,213,89,0.4)' : BORDER}`,
        padding: '14px 20px',
        paddingBottom: 'max(14px, env(safe-area-inset-bottom))',
      }}
    >
      <div style={{ maxWidth: 600, margin: '0 auto', position: 'relative' }}>
        <button
          onClick={onClose}
          aria-label="Close"
          style={{
            position: 'absolute', top: -2, right: -4, width: 30, height: 30,
            background: 'none', border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <Glyph name="close" size={14} color={MIST} strokeWidth={2} />
        </button>
        <DetailContent active={active} onOpenModule={onOpenModule} />
      </div>
    </div>
  );
}

// In-flow panel — for the modal surface
function InlineDetail({ active, isPinned, onOpenModule, onUnpin }) {
  return (
    <div className="gi-fade-up" style={{
      borderTop: `1px solid ${BORDER}`,
      background: CARD,
      padding: '16px 20px 20px',
      minHeight: 110,
      borderRadius: '0 0 16px 16px',
    }}>
      {active
        ? <DetailContent active={active} isPinned={isPinned} onOpenModule={onOpenModule} onUnpin={onUnpin} />
        : <EmptyHint />}
    </div>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────
// surface: 'popup' → fixed bottom panel (inline Home usage)
//          'panel' → in-flow detail card (widget modal usage)
// progress: { moduleId: { started, completed } } — drives completion overlay
// currentModuleId: highlights the matching pillar section
// animate: subtle staggered entrance (first mount only)

export default function HabitsHouse({ progress, currentModuleId, surface = 'popup', onOpenModule, animate = false }) {
  const [hover, setHover] = useState(null);
  const [pinned, setPinned] = useState(null);
  const timerRef = useRef(null);

  const enter = useCallback((item) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setHover(item);
  }, []);

  const leave = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setHover(null), 180);
  }, []);

  const select = useCallback((item) => {
    setPinned(p => (p === item ? null : item));
  }, []);

  const escape = useCallback(() => {
    setPinned(null);
    setHover(null);
  }, []);

  const active = hover || pinned;

  const moduleSection = currentModuleId === 'leading-self' ? 'foundation'
    : currentModuleId === 'leading-tribe' ? 'tribe'
    : currentModuleId === 'problem-solving' ? 'problemSolving'
    : currentModuleId === 'culture-change' ? 'culture'
    : currentModuleId === 'final-exam' ? 'roof'
    : null;
  const highlightSection = active?.pillar || (active === PILLAR_INFO.roof ? 'roof'
    : active === PILLAR_INFO.foundation ? 'foundation'
    : active === PILLAR_INFO.tribe ? 'tribe'
    : active === PILLAR_INFO.problemSolving ? 'problemSolving'
    : active === PILLAR_INFO.culture ? 'culture'
    : moduleSection);

  const shared = { onEnter: enter, onLeave: leave, onSelect: select, onEscape: escape };
  const tileProps = (h) => ({
    habit: h,
    state: habitState(h, progress),
    isActive: hover?.id === h.id,
    isPinned: pinned?.id === h.id,
    isHighlighted: highlightSection === h.pillar,
    ...shared,
  });
  const pillarProps = (key) => ({
    info: PILLAR_INFO[key],
    isActive: hover === PILLAR_INFO[key],
    isPinned: pinned === PILLAR_INFO[key],
    isHighlighted: highlightSection === key,
    ...shared,
  });

  const anim = (i) => animate
    ? { className: 'gi-fade-up', style: { animationDelay: `${i * 45}ms` } }
    : {};

  const column = (key, label, habits, children) => (
    <div style={{
      background: PANEL,
      border: `1px solid ${highlightSection === key ? 'rgba(255,213,89,0.35)' : BORDER}`,
      borderRadius: 8, padding: '6px 6px',
      transition: 'border-color 0.2s ease',
    }}>
      <PillarTile glyph={PILLAR_INFO[key].glyph} label={label} count={pillarProgress(habits, progress)} {...pillarProps(key)} />
      {children}
    </div>
  );

  return (
    <>
      <div style={{
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        maxWidth: 600, margin: '0 auto', padding: '4px 0',
      }}>

        {/* Roof — Meaningful Impact */}
        <div {...anim(0)} style={{ position: 'relative', paddingTop: 14, marginBottom: 4 }}>
          <div style={{
            position: 'absolute', top: -6, left: '50%', transform: 'translateX(-50%)',
            width: 34, height: 34, borderRadius: '50%', zIndex: 1,
            background: CARD, border: `2px solid ${highlightSection === 'roof' ? GOLD : '#4A6478'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'border-color 0.2s ease',
          }}>
            <Glyph name={PILLAR_INFO.roof.glyph} size={16} color={GOLD} strokeWidth={1.7} />
          </div>
          <PillarTile
            glyph=""
            label="Meaningful Impact"
            {...pillarProps('roof')}
          />
        </div>

        {/* Three pillars */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr 1fr', gap: 6, marginBottom: 6 }}>
          <div {...anim(1)}>
            {column('tribe', 'Leading the Tribe', TRIBE,
              TRIBE.map(h => <HabitTile key={h.id} {...tileProps(h)} />))}
          </div>

          <div {...anim(2)}>
            {column('culture', 'Culture Change', CULTURE,
              <div style={{ position: 'relative', padding: '10px 4px' }}>
                {/* PDCA ring — animated arc loop */}
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', pointerEvents: 'none' }}>
                  <svg width="150" height="150" viewBox="0 0 150 150" aria-hidden="true">
                    <circle cx="75" cy="75" r="58" fill="none" stroke="#253545" strokeWidth="14" opacity="0.55" />
                    <circle className="gi-pdca-arc" cx="75" cy="75" r="58" fill="none"
                      stroke={GOLD} strokeWidth="2.5" strokeLinecap="round"
                      strokeDasharray="24 340" opacity="0.7" />
                  </svg>
                </div>
                <div style={{ position: 'relative', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 5, zIndex: 1 }}>
                  {CULTURE.map(h => <HabitTile key={h.id} {...tileProps(h)} />)}
                </div>
              </div>)}
          </div>

          <div {...anim(3)}>
            {column('problemSolving', 'Problem Solving', PROBLEM_SOLVING,
              PROBLEM_SOLVING.map(h => <HabitTile key={h.id} {...tileProps(h)} />))}
          </div>
        </div>

        {/* Foundation — Leading Self */}
        <div {...anim(4)} style={{
          background: PANEL,
          border: `1px solid ${highlightSection === 'foundation' ? 'rgba(255,213,89,0.35)' : BORDER}`,
          borderRadius: 8, padding: '5px 7px',
          transition: 'border-color 0.2s ease',
        }}>
          <PillarTile
            glyph={PILLAR_INFO.foundation.glyph}
            label="Leading Self — The Foundation"
            count={pillarProgress(FOUNDATION, progress)}
            {...pillarProps('foundation')}
          />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4 }}>
            {FOUNDATION.map(h => <HabitTile key={h.id} {...tileProps(h)} />)}
          </div>
        </div>

      </div>

      {/* Detail surface */}
      {surface === 'panel' ? (
        <InlineDetail
          active={active}
          isPinned={!!pinned && !hover}
          onOpenModule={onOpenModule}
          onUnpin={() => setPinned(null)}
        />
      ) : (
        <FloatingDetail
          active={active}
          isPinned={!!pinned && !hover}
          onEnter={() => { if (timerRef.current) clearTimeout(timerRef.current); }}
          onLeave={leave}
          onClose={escape}
          onOpenModule={onOpenModule}
        />
      )}
    </>
  );
}
