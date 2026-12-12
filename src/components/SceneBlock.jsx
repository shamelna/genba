import React from 'react';

/**
 * SceneBlock — shared scene renderer for case studies.
 * Types: 'act' | 'narrator' | 'sarah' | 'kenji' | 'speaker'
 *
 * highlightSpeaker: when a 'speaker' scene's `speaker` matches this value,
 * the block is labelled "You (…)" and highlighted in gi-gold. Used by the
 * Leadership Challenge meeting page to mark the student's chosen seat.
 */
export default function SceneBlock({ scene, highlightSpeaker }) {
  if (scene.type === 'act') {
    return (
      <div className="flex items-center gap-4 px-2 py-6 mb-4">
        <div className="flex-1 h-px" style={{ background: 'rgba(245,158,11,0.25)' }} />
        <span
          className="text-xs font-medium tracking-widest uppercase flex-shrink-0"
          style={{ color: '#F59E0B', letterSpacing: '0.12em' }}
        >
          {scene.label}
        </span>
        <div className="flex-1 h-px" style={{ background: 'rgba(245,158,11,0.25)' }} />
      </div>
    );
  }

  if (scene.type === 'narrator') {
    return (
      <div className="bg-gi-deep/50 p-6 rounded-lg border border-gi-slate/30 mb-4">
        <p className="text-gi-white/90 text-lg leading-relaxed italic">{scene.text}</p>
      </div>
    );
  }
  if (scene.type === 'sarah') {
    return (
      <div className="bg-blue-500/10 p-6 rounded-lg border-l-4 border-blue-400 mb-4">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-blue-400 font-semibold">Sarah</span>
        </div>
        <p className="text-gi-white text-lg leading-relaxed">{scene.text}</p>
      </div>
    );
  }
  if (scene.type === 'kenji') {
    return (
      <div className="bg-amber-500/10 p-6 rounded-lg border-l-4 border-amber-400 mb-4">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-amber-400 font-semibold">Kenji</span>
        </div>
        <p className="text-gi-white text-lg leading-relaxed">{scene.text}</p>
      </div>
    );
  }

  // Leadership Challenge: a manager speaking in the meeting. When the
  // speaker matches the student's chosen role, render it as "You".
  if (scene.type === 'speaker') {
    const isYou = highlightSpeaker && scene.speaker === highlightSpeaker;
    return (
      <div
        className="p-6 rounded-lg border-l-4 mb-4"
        style={
          isYou
            ? { background: 'rgba(245,158,11,0.10)', borderColor: '#F59E0B' }
            : { background: 'rgba(30,41,59,0.5)', borderColor: 'rgba(100,116,139,0.5)' }
        }
      >
        <div className="flex items-center gap-3 mb-2">
          <span
            className="font-semibold"
            style={{ color: isYou ? '#F59E0B' : '#94A3B8' }}
          >
            {isYou ? `You (${scene.label})` : scene.label}
          </span>
        </div>
        <p className="text-gi-white text-lg leading-relaxed">{scene.text}</p>
      </div>
    );
  }

  return null;
}
