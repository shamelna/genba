import React from 'react';
import { isAnswered, isTooShort } from '../../data/leaderChallenges';

/**
 * AnswerField — shared textarea for every Leadership Challenge answer.
 * Shows a soft "add a little more" hint when the answer is too short to
 * count (kept, but doesn't count toward completion). No red errors.
 */
export default function AnswerField({ value, onChange, placeholder, minLength, label, rows = 3 }) {
  const short = isTooShort(value, minLength);
  const counted = isAnswered(value, minLength);

  return (
    <div>
      {label && <p className="text-gi-mist text-xs mb-1">{label}</p>}
      <textarea
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || 'Write your answer here…'}
        rows={rows}
        className="w-full bg-gi-deep/60 border rounded-lg p-3 text-gi-white text-sm leading-relaxed resize-none outline-none transition-colors placeholder:text-gi-mist/50 focus:border-gi-gold/60"
        style={{ borderColor: counted ? 'rgba(74,179,160,0.5)' : 'rgba(46,65,86,0.8)' }}
      />
      <div className="flex justify-between items-center mt-1">
        <span className="text-xs" style={{ color: '#B58900' }}>
          {short && 'Add a little more so your future self can use this.'}
        </span>
        <span className="text-xs ml-auto" style={{ color: counted ? '#4AB3A0' : '#4A6478' }}>
          {counted ? '✓' : `${(value || '').trim().length}/${minLength}`}
        </span>
      </div>
    </div>
  );
}
