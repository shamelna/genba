import React, { useEffect, useRef, useState } from 'react';

/**
 * Toast — lightweight success/error notification.
 *
 * Behaviour (per ui-systems toast rules):
 *   - Position: bottom-right on desktop, top-center on mobile (via .gi-toast CSS)
 *   - Timing: success/info auto-dismiss in 4 s; errors stay until acknowledged
 *   - Always dismissible: ✕ button; timer pauses on hover
 *   - Type = icon + left accent border
 *
 * Usage:
 *   const [toast, setToast] = useState(null);
 *   setToast({ message: 'Entry saved ✓', type: 'success' });
 *   {toast && <Toast message={toast.message} type={toast.type} onDone={() => setToast(null)} />}
 *
 * Props:
 *   message  — string displayed in the toast
 *   type     — 'success' (default) | 'error'
 *   duration — ms before auto-dismiss; defaults to 4000, or "never" for errors
 *   onDone   — called after the exit animation (clear parent state)
 */
const EXIT_MS = 180;

export default function Toast({ message, type = 'success', duration, onDone }) {
  const isError = type === 'error';
  const autoDismiss = duration ?? (isError ? null : 4000);

  const [leaving, setLeaving] = useState(false);
  const timerRef = useRef(null);
  const deadlineRef = useRef(0);
  const remainingRef = useRef(0);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  const dismiss = () => {
    clearTimeout(timerRef.current);
    setLeaving(true);
    setTimeout(() => doneRef.current && doneRef.current(), EXIT_MS);
  };

  const startTimer = (ms) => {
    deadlineRef.current = Date.now() + ms;
    timerRef.current = setTimeout(dismiss, ms);
  };

  useEffect(() => {
    if (autoDismiss == null) return undefined;
    startTimer(autoDismiss);
    return () => clearTimeout(timerRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pause = () => {
    if (autoDismiss == null || leaving) return;
    clearTimeout(timerRef.current);
    remainingRef.current = Math.max(deadlineRef.current - Date.now(), 0);
  };
  const resume = () => {
    if (autoDismiss == null || leaving) return;
    startTimer(remainingRef.current || 1);
  };

  const accent = isError ? '#F87171' : '#10B981';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`gi-toast flex items-center gap-3 pl-3 pr-2 py-2.5 rounded-lg max-w-[calc(100vw-40px)]${leaving ? ' gi-toast-leaving' : ''}`}
      style={{
        background: 'rgba(22,34,46,0.97)',
        border: '1px solid #1E293B',
        borderLeft: `3px solid ${accent}`,
        boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
      }}
      onMouseEnter={pause}
      onMouseLeave={resume}
    >
      <span style={{ fontSize: 15, color: accent }} aria-hidden="true">
        {isError ? '✕' : '✓'}
      </span>
      <span className="text-sm font-medium" style={{ color: '#FFFFFF' }}>
        {message}
      </span>
      <button
        onClick={dismiss}
        aria-label="Dismiss notification"
        className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-md text-xs transition-colors hover:bg-white/10"
        style={{ color: '#94A3B8' }}
      >
        ✕
      </button>
    </div>
  );
}
