import React from 'react';
import { appliesToRole } from '../../data/leaderChallenges';
import AnswerField from './AnswerField';

/**
 * SenseiDialogue — renders a quadrant's dialogue[] as a chat-style exchange.
 *   kind 'narrator' → italic stage direction
 *   kind 'scripted' → read-only Sensei (left) or "You" (right) bubble
 *   kind 'prompt'   → Sensei bubble with an AnswerField underneath
 *
 * AI feedback is per-section (the quadrant's 'feedback' page), never
 * per-prompt — this component is writing only.
 */
export default function SenseiDialogue({
  dialogue, roleId, answers, onAnswer, minLength,
}) {
  const bubble = (isSensei, text, key) => (
    <div key={key} className={`flex ${isSensei ? 'justify-start' : 'justify-end'}`}>
      <div
        className="rounded-lg p-4 text-sm leading-relaxed max-w-[85%]"
        style={
          isSensei
            ? { background: '#0F172A', color: '#FFFFFF', borderLeft: '3px solid #F59E0B' }
            : { background: 'rgba(100,116,139,0.25)', color: '#94A3B8', borderRight: '3px solid rgba(100,116,139,0.6)' }
        }
      >
        <p className="text-xs font-semibold mb-1" style={{ color: isSensei ? '#F59E0B' : '#94A3B8' }}>
          {isSensei ? 'Genba Sensei' : 'You'}
        </p>
        {text}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-4">
      {dialogue.filter((d) => appliesToRole(d, roleId)).map((item, i) => {
        const kind = item.kind || item.type;
        if (kind === 'narrator') {
          return (
            <p key={i} className="text-gi-mist text-sm italic text-center leading-relaxed px-4">
              {item.text}
            </p>
          );
        }

        if (kind === 'scripted') {
          // {sensei, answer} — a scripted exchange rendered as two bubbles;
          // {speaker, text} — a single scripted line.
          if (item.sensei || item.answer) {
            return (
              <React.Fragment key={i}>
                {item.sensei && bubble(true, item.sensei, `${i}-s`)}
                {item.answer && bubble(false, item.answer, `${i}-y`)}
              </React.Fragment>
            );
          }
          return bubble(item.speaker === 'sensei', item.text, i);
        }

        if (kind === 'prompt') {
          return (
            <div key={i} className="flex flex-col">
              <div
                className="rounded-lg p-4 text-sm leading-relaxed max-w-[85%] self-start"
                style={{ background: '#0F172A', color: '#FFFFFF', borderLeft: '3px solid #F59E0B' }}
              >
                <p className="text-xs font-semibold mb-1" style={{ color: '#F59E0B' }}>Genba Sensei</p>
                {item.sensei}
              </div>
              <div className="mt-2 ml-6">
                <AnswerField
                  value={answers[item.id] || ''}
                  onChange={(v) => onAnswer(item.id, v)}
                  minLength={minLength}
                  placeholder="Your honest answer…"
                />
              </div>
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}
