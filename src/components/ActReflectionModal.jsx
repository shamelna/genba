import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';

/**
 * ActReflectionModal
 *
 * Appears between case study acts. Shows 3 guided reflection questions.
 * Props:
 *   actReflection  — { actNumber, actTitle, habitFocus, questions: [{ question, subText, placeholder }] }
 *   onSave(answers) — called with array of { question, answer } objects
 *   onSkip()        — called when user skips without answering
 */
export default function ActReflectionModal({ actReflection, moduleId, onSave, onSkip, onDismiss }) {
  const { currentUser } = useAuth();
  const [answers, setAnswers] = useState(
    actReflection.questions.map(q => ({ question: q.question, answer: '' }))
  );
  const [saving, setSaving] = useState(false);
  const firstSave = useRef(true);

  const setAnswer = (index, value) => {
    setAnswers(prev => prev.map((a, i) => i === index ? { ...a, answer: value } : a));
  };

  const allAnswered = answers.every(a => a.answer.trim().length > 0);
  const answeredCount = answers.filter(a => a.answer.trim().length > 0).length;

  // Load any unsaved draft answers on mount
  useEffect(() => {
    if (!currentUser?.uid || !moduleId) return;
    try {
      const draft = localStorage.getItem(`gi-draft-act-${currentUser.uid}-${moduleId}-${actReflection.actNumber}`);
      if (draft) {
        const parsed = JSON.parse(draft);
        if (parsed.some(a => a.answer?.trim())) {
          setAnswers(parsed);
        }
      }
    } catch (e) {
      console.error('Error loading act reflection draft:', e);
    }
  }, [currentUser, moduleId, actReflection.actNumber]);

  // Auto-save answers to localStorage with a debounce
  useEffect(() => {
    if (!currentUser?.uid || !moduleId) return;
    if (firstSave.current) {
      firstSave.current = false;
      return;
    }
    const timer = setTimeout(() => {
      localStorage.setItem(`gi-draft-act-${currentUser.uid}-${moduleId}-${actReflection.actNumber}`, JSON.stringify(answers));
    }, 1500);
    return () => clearTimeout(timer);
  }, [currentUser, moduleId, actReflection.actNumber, answers]);

  // onDismiss closes modal without advancing (go back to story); fall back to onSkip if not provided
  const handleDismiss = onDismiss || onSkip;

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await onSave(answers);
      localStorage.removeItem(`gi-draft-act-${currentUser.uid}-${moduleId}-${actReflection.actNumber}`);
    } catch (err) {
      console.error('Error saving act reflection:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: 'rgba(8,18,28,0.90)' }}
    >
      <div
        className="w-full flex flex-col overflow-y-auto"
        style={{
          maxWidth: '680px',
          maxHeight: '92vh',
          background: '#1C2B3A',
          borderRadius: '20px 20px 0 0',
          boxShadow: '0 -8px 40px rgba(0,0,0,0.7)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 flex-shrink-0"
          style={{ borderBottom: '1px solid rgba(46,65,86,0.8)' }}
        >
          <div className="flex-1 min-w-0">
            <p className="text-gi-white font-medium text-sm leading-tight">
              Your Reflection — Act {actReflection.actNumber}
            </p>
            <p className="text-gi-horizon text-xs mt-0.5">
              {actReflection.actTitle} · {actReflection.habitFocus}
            </p>
          </div>
          <button
            onClick={handleDismiss}
            className="text-gi-mist hover:text-gi-white transition-colors w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gi-slate text-lg leading-none ml-3"
            aria-label="Go back"
          >
            ×
          </button>
        </div>

        {/* Hint */}
        <div
          className="mx-5 mt-4 px-4 py-3 rounded-gi flex-shrink-0"
          style={{
            background: 'rgba(255,213,89,0.06)',
            border: '1px solid rgba(255,213,89,0.15)',
          }}
        >
          <p className="text-gi-gold text-xs">
            Answer all {actReflection.questions.length} questions to continue.{' '}
            <span style={{ color: allAnswered ? '#4AB3A0' : '#F59E0B' }}>
              {answeredCount}/{actReflection.questions.length} answered
            </span>
          </p>
        </div>

        {/* Questions */}
        <div className="flex flex-col gap-6 px-5 pt-5 pb-2">
          {actReflection.questions.map((q, i) => (
            <div key={i}>
              <p className="text-gi-white text-sm font-medium leading-snug mb-0.5">
                {q.question}
              </p>
              {q.subText && (
                <p className="text-gi-mist text-xs italic mb-2">{q.subText}</p>
              )}
              <textarea
                value={answers[i].answer}
                onChange={e => setAnswer(i, e.target.value)}
                placeholder={q.placeholder || 'Your reflection…'}
                rows={3}
                className="w-full bg-gi-deep text-gi-white text-sm rounded-gi px-4 py-3 leading-relaxed resize-none outline-none border border-gi-slate/60 focus:border-gi-gold/50 transition-colors placeholder-gi-mist/40"
              />
              <div className="flex justify-end mt-1">
                <span className="text-gi-mist text-xs">
                  {answers[i].answer.length > 0 && `${answers[i].answer.length} chars`}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Footer buttons */}
        <div className="flex flex-col gap-2 px-5 pb-8 pt-4">
          <button
            onClick={handleSave}
            disabled={saving || !allAnswered}
            className="w-full bg-gi-gold text-gi-deep font-semibold py-4 rounded-gi hover:opacity-90 transition-opacity disabled:opacity-40"
          >
            {saving ? 'Saving…' : !allAnswered ? `Answer all ${actReflection.questions.length} questions to continue` : 'Save Reflection & Continue →'}
          </button>
        </div>
      </div>
    </div>
  );
}
