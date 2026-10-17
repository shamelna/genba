import React, { useState } from 'react';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../../firebase';
import {
  SENSEI_FEEDBACK_LIMITS,
  buildSectionFeedbackInput,
  hashSectionAnswers,
  isSectionFeedbackStale,
  getQuadrantFieldIds,
} from '../../data/leaderChallenges';
import Glyph from '../Glyph';

/**
 * SectionFeedback — the 4th page of each quadrant. One consolidated piece of
 * AI coaching on everything the student wrote in this section (dialogue +
 * reflect + commitment). Never a chat; not a gate — Next always works.
 *
 * Props:
 *   quadrant, roleId, roleLabel, answers
 *   entry      — stored feedback for this quadrant:
 *                { answerHash, attempts, clear?, sharpen?, sitWith?,
 *                  insufficient?, message?, at } or undefined
 *   onSave(entry) — persist the updated feedback entry for this quadrant
 */
export default function SectionFeedback({
  quadrant, roleId, roleLabel, answers, entry, onSave,
}) {
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const fieldIds = [
    ...getQuadrantFieldIds(quadrant, roleId).dialogue,
    ...getQuadrantFieldIds(quadrant, roleId).reflect,
    ...getQuadrantFieldIds(quadrant, roleId).commit,
  ];
  const allWritten = fieldIds.every((id) => (answers[id] || '').trim().length > 0);

  const stale = isSectionFeedbackStale(entry, quadrant, answers, roleId);
  const attempts = entry?.attempts || 0;
  const canRegenerate = attempts < SENSEI_FEEDBACK_LIMITS.perSection;
  const canRequest = allWritten && (!entry || stale) && (!entry ? true : canRegenerate);

  const ask = async () => {
    if (loading || !canRequest) return;
    setLoading(true);
    setFailed(false);
    try {
      const call = httpsCallable(functions, 'senseiFeedback');
      const res = await call({
        mode: 'section',
        habit: quadrant.habit,
        pdca: quadrant.pdca,
        roleLabel,
        sectionText: buildSectionFeedbackInput(quadrant, answers, roleId),
      });
      onSave({
        ...res.data,
        answerHash: hashSectionAnswers(quadrant, answers, roleId),
        attempts: attempts + 1,
        at: Date.now(),
      });
    } catch (err) {
      console.error('Section feedback failed:', err);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  const showCard = entry && !stale;

  return (
    <div className="space-y-5">
      <div>
        <p className="text-gi-gold text-xs uppercase tracking-widest mb-1">
          {quadrant.habit} · {quadrant.pdca} — Sensei feedback
        </p>
        <p className="text-gi-horizon text-sm leading-relaxed">
          {entry
            ? stale
              ? 'You changed your answers since this feedback was written.'
              : 'Your Sensei read everything you wrote in this section.'
            : "You've completed this section. Click below and your Sensei will coach you based on everything you've written here."}
        </p>
        <p className="text-gi-mist text-xs italic mt-1">
          Feedback is AI-generated and private to you. It never blocks you from moving on.
        </p>
      </div>

      {/* The feedback card */}
      {showCard && (
        entry.insufficient ? (
          <div
            className="rounded-lg p-5 text-sm leading-relaxed text-gi-white"
            style={{ background: '#16222E', borderLeft: '3px solid #8BA0B2' }}
          >
            <p className="text-gi-mist text-xs font-semibold uppercase tracking-widest mb-2">Genba Sensei</p>
            {entry.message}
          </div>
        ) : (
          <div
            className="rounded-lg p-5 space-y-4"
            style={{ background: '#16222E', borderLeft: '3px solid #FFD559' }}
          >
            <p className="text-gi-gold text-xs font-semibold uppercase tracking-widest">Genba Sensei</p>
            {[
              { label: "What's clear", text: entry.clear },
              { label: 'Worth sharpening', text: entry.sharpen },
              { label: 'Sit with this', text: entry.sitWith },
            ].map((row) => (
              <div key={row.label}>
                <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#4AB3A0' }}>
                  {row.label}
                </p>
                <p className="text-gi-white text-sm leading-relaxed">{row.text}</p>
              </div>
            ))}
          </div>
        )
      )}

      {/* Stale notice */}
      {entry && stale && canRegenerate && (
        <p className="text-xs italic" style={{ color: '#B58900' }}>
          Feedback is out of date — get it again.
        </p>
      )}
      {entry && stale && !canRegenerate && (
        <p className="text-gi-mist text-xs italic">
          Feedback is out of date, and the regeneration limit for this section has been reached.
        </p>
      )}

      {/* Action */}
      {canRequest && !failed && (
        <button
          onClick={ask}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-lg transition-all hover:opacity-90 disabled:opacity-50"
          style={{
            background: 'rgba(255,213,89,0.14)',
            color: '#FFD559',
            border: '1px solid rgba(255,213,89,0.4)',
            minWidth: 300, // locked — the label swap must not shift layout
          }}
        >
          <Glyph name="spark" size={15} />
          {loading ? 'Your Sensei is reading your answers…' : entry ? 'Get feedback again' : 'Get feedback from your Sensei'}
        </button>
      )}

      {failed && (
        <p className="text-gi-mist text-xs italic">
          The Sensei couldn't respond just now. You can continue — this doesn't affect your answers.
        </p>
      )}

      {!allWritten && !entry && (
        <p className="text-gi-mist text-xs">
          Finish writing this section first — feedback unlocks when every field has an answer.
        </p>
      )}
    </div>
  );
}
