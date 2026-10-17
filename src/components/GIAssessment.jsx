import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  ASSESSMENT_QUESTIONS,
  PILLARS,
  SCALE_LABELS,
  calculateAssessmentResults,
  getScoreInterpretation,
  getInsightText,
} from '../data/assessmentData';
import { saveAssessment, getLatestAssessment } from '../services/firestoreService';

// ── Score button row ──────────────────────────────────────────────────────────
function ScaleButtons({ questionId, value, onChange }) {
  return (
    <div className="space-y-1">
      <p className="text-gi-mist text-xs uppercase tracking-widest mb-2">Rate yourself</p>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map(score => (
          <button
            key={score}
            onClick={() => onChange(questionId, score)}
            className="flex-1 py-2 rounded text-sm font-semibold transition-all border-2"
            style={{
              background: value === score ? '#F59E0B' : 'transparent',
              borderColor: value === score ? '#F59E0B' : '#334155',
              color: value === score ? '#0F172A' : '#94A3B8',
            }}
          >
            {score}
          </button>
        ))}
      </div>
      <div className="flex justify-between text-xs text-gi-mist mt-1 px-0.5">
        <span>{SCALE_LABELS[0]}</span>
        <span>{SCALE_LABELS[4]}</span>
      </div>
    </div>
  );
}

// ── Results view ──────────────────────────────────────────────────────────────
function AssessmentResults({ results, takenAt, onRetake, isLatest }) {
  const { pillarScores, overall } = results;

  const strongest = Object.values(pillarScores).reduce((a, b) => a.score >= b.score ? a : b);
  const weakest   = Object.values(pillarScores).reduce((a, b) => a.score <= b.score ? a : b);

  const formatDate = (val) => {
    if (!val) return '';
    const d = val.toDate ? val.toDate() : new Date(val);
    return d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div className="space-y-4">
      {/* Overall */}
      <div
        className="rounded-lg p-5 text-center"
        style={{ background: 'linear-gradient(135deg, #065F46 0%, #0D2418 100%)', border: '1px solid #10B981' }}
      >
        <p className="text-xs text-green-300 uppercase tracking-widest mb-1">Overall Genba Ikigai Score</p>
        <p className="text-5xl font-light text-green-400 mb-1">{overall}</p>
        <p className="text-green-300 text-xs">{getScoreInterpretation(overall)}</p>
        {takenAt && <p className="text-gi-mist text-xs mt-2">Taken {formatDate(takenAt)}</p>}
      </div>

      {/* Pillar breakdown */}
      {PILLARS.map(pillar => {
        const data = pillarScores[pillar.key];
        if (!data) return null;
        return (
          <div
            key={pillar.key}
            className="rounded-lg p-4"
            style={{ background: '#1E293B', borderLeft: `4px solid ${pillar.color}` }}
          >
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: pillar.color }}>
                {pillar.name}
              </p>
              <span className="text-2xl font-light" style={{ color: pillar.color }}>{data.score}</span>
            </div>
            <div className="space-y-1">
              {pillar.habits.map(habit => {
                const habitData = data.habits?.[habit.id];
                const score = habitData?.score ?? 0;
                return (
                  <div key={habit.id} className="flex items-center justify-between">
                    <p className="text-gi-horizon text-xs flex-1">{habit.name}</p>
                    <div className="flex items-center gap-2 ml-3">
                      <div className="w-20 h-1.5 rounded-full bg-gi-slate overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${(score / 5) * 100}%`, background: pillar.color }}
                        />
                      </div>
                      <span className="text-xs font-semibold w-6 text-right" style={{ color: pillar.color }}>{score}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Insight */}
      <div className="rounded-lg p-4" style={{ background: '#1E293B', borderLeft: '4px solid #F59E0B' }}>
        <p className="text-gi-gold text-xs font-semibold uppercase tracking-widest mb-2">What this tells you</p>
        <p className="text-gi-horizon text-sm leading-relaxed">{getInsightText(overall)}</p>
      </div>

      {/* Strength / Growth */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-lg p-3" style={{ background: '#0D2418', borderLeft: '3px solid #10B981' }}>
          <p className="text-green-400 text-xs font-semibold uppercase tracking-widest mb-1">Strongest</p>
          <p className="text-gi-white text-xs">{strongest.name}</p>
          <p className="text-green-400 text-sm font-semibold">{strongest.score}/5</p>
        </div>
        <div className="rounded-lg p-3" style={{ background: '#1E3A8A', borderLeft: '3px solid #3B82F6' }}>
          <p className="text-blue-300 text-xs font-semibold uppercase tracking-widest mb-1">Growth Area</p>
          <p className="text-gi-white text-xs">{weakest.name}</p>
          <p className="text-blue-300 text-sm font-semibold">{weakest.score}/5</p>
        </div>
      </div>

      {isLatest && (
        <button
          onClick={onRetake}
          className="w-full py-2.5 border-2 border-gi-gold text-gi-gold rounded-lg text-sm font-medium hover:bg-gi-gold hover:text-gi-deep transition-all"
        >
          Retake Assessment
        </button>
      )}
      <p className="text-gi-mist text-xs text-center">
        Retake every 30 days to track your growth across the 16 habits.
      </p>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
// forceForm: skip showing previous results and go straight to the question
// form. Used in all modules after Introduction so students don't have to
// scroll past their old scores and click "Retake" before answering.
export default function GIAssessment({ onComplete, onClose, forceForm = false }) {
  const { currentUser } = useAuth();
  const [responses, setResponses] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState(null);
  const [saving, setSaving] = useState(false);
  const [existingAssessment, setExistingAssessment] = useState(null);
  const [loadingExisting, setLoadingExisting] = useState(true);
  // When forceForm is true we always start on the form, never the results view
  const [showForm, setShowForm] = useState(forceForm);

  useEffect(() => {
    if (!currentUser) return;
    getLatestAssessment(currentUser.uid)
      .then(a => setExistingAssessment(a))
      .finally(() => setLoadingExisting(false));
  }, [currentUser]);

  const handleResponse = (questionId, score) => {
    setResponses(prev => ({ ...prev, [questionId]: score }));
  };

  const answeredCount = Object.keys(responses).length;
  const totalCount = ASSESSMENT_QUESTIONS.length;
  const allAnswered = answeredCount === totalCount;

  const handleSubmit = async () => {
    if (!allAnswered) return;
    setSaving(true);
    try {
      const computed = calculateAssessmentResults(responses);
      await saveAssessment(currentUser.uid, { ...computed, responses });
      setResults(computed);
      setSubmitted(true);
      if (onComplete) onComplete(computed);
    } catch (err) {
      console.error('Error saving assessment:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleRetake = () => {
    setResponses({});
    setSubmitted(false);
    setResults(null);
    setShowForm(true);
  };

  if (loadingExisting) {
    return <div className="py-8 text-center text-gi-horizon text-sm">Loading…</div>;
  }

  // Show existing results unless user wants to retake or has just submitted
  if (existingAssessment && !showForm && !submitted) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-gi-white font-medium">Your Assessment</h3>
          {onClose && (
            <button onClick={onClose} className="text-gi-mist text-xs hover:text-gi-white">Close ✕</button>
          )}
        </div>
        <AssessmentResults
          results={existingAssessment}
          takenAt={existingAssessment.createdAt}
          onRetake={handleRetake}
          isLatest
        />
      </div>
    );
  }

  if (submitted && results) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-gi-white font-medium">Assessment Complete</h3>
          {onClose && (
            <button onClick={onClose} className="text-gi-mist text-xs hover:text-gi-white">Close ✕</button>
          )}
        </div>
        <AssessmentResults
          results={results}
          takenAt={null}
          onRetake={handleRetake}
          isLatest
        />
      </div>
    );
  }

  // Question form
  const isRetake = forceForm && existingAssessment;
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-gi-white font-medium">
            {isRetake ? 'Retake the Assessment' : 'Genba Ikigai Habits Assessment'}
          </h3>
          <p className="text-gi-mist text-xs mt-0.5">
            {isRetake
              ? `Your new answers will update your dashboard · ${answeredCount}/${totalCount} answered`
              : `${answeredCount}/${totalCount} questions answered`}
          </p>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-gi-mist text-xs hover:text-gi-white">Close ✕</button>
        )}
      </div>

      {/* Progress bar */}
      <div className="w-full h-1 bg-gi-slate rounded-full overflow-hidden">
        <div
          className="h-full bg-gi-gold rounded-full transition-all"
          style={{ width: `${(answeredCount / totalCount) * 100}%` }}
        />
      </div>

      <div
        className="rounded-lg p-3 text-xs text-gi-horizon leading-relaxed"
        style={{ background: '#1E293B', borderLeft: '3px solid #F59E0B' }}
      >
        Rate yourself 1 (Very Low) to 5 (Very High). Be honest — not how you aspire to lead, but how you lead right now.
      </div>

      {/* Questions grouped by pillar */}
      {PILLARS.map(pillar => (
        <div key={pillar.key} className="space-y-3">
          <p
            className="text-xs font-semibold uppercase tracking-widest pt-2"
            style={{ color: pillar.color }}
          >
            {pillar.name}
          </p>
          {ASSESSMENT_QUESTIONS.filter(q => q.pillarKey === pillar.key).map(q => (
            <div
              key={q.id}
              className="rounded-lg p-4"
              style={{
                background: '#1E293B',
                borderLeft: `3px solid ${responses[q.id] ? pillar.color : '#334155'}`,
              }}
            >
              <p className="text-xs text-gi-mist mb-0.5">Question {q.id}</p>
              <p className="text-gi-white text-sm mb-3 leading-relaxed">{q.question}</p>
              <ScaleButtons questionId={q.id} value={responses[q.id]} onChange={handleResponse} />
            </div>
          ))}
        </div>
      ))}

      <button
        onClick={handleSubmit}
        disabled={saving || !allAnswered}
        className="w-full py-3 rounded-lg font-semibold text-sm transition-all disabled:opacity-40"
        style={{
          background: allAnswered ? '#F59E0B' : '#334155',
          color: allAnswered ? '#0F172A' : '#64748B',
        }}
      >
        {saving ? 'Saving…' : !allAnswered ? `Answer all ${totalCount} questions to continue` : 'View My Results'}
      </button>
    </div>
  );
}
