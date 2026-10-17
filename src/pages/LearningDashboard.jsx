import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useUserTier } from '../contexts/UserTierContext';
import { useProgress } from '../contexts/ProgressContext';
import Navigation from '../components/Navigation';
import {
  getJournalEntries,
  getHabitInsights,
  getLatestAssessment,
  getAssessmentHistory,
} from '../services/firestoreService';
import { PILLARS, getScoreInterpretation } from '../data/assessmentData';
import { habitColors } from '../data/dailyPractices';
import { MODULE_LABELS } from '../data/caseStudies';
import GIAssessment from '../components/GIAssessment';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { Glyph } from '../components/Glyph';

// ── Compact sparkline (overall score over time) ──────────────────────────────
function Sparkline({ values, max = 5, width = 150, height = 44, color = '#FFD559' }) {
  if (!values || values.length === 0) return null;
  const pad = 5;
  const n = values.length;
  const xAt = (i) => (n === 1 ? width / 2 : pad + (i * (width - 2 * pad)) / (n - 1));
  const yAt = (v) => height - pad - (Math.max(0, Math.min(max, v)) / max) * (height - 2 * pad);
  const pts = values.map((v, i) => `${xAt(i).toFixed(1)},${yAt(v).toFixed(1)}`).join(' ');
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ display: 'block', overflow: 'visible' }}>
      {n > 1 && (
        <polyline points={pts} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {values.map((v, i) => (
        <circle key={i} cx={xAt(i)} cy={yAt(v)} r={i === n - 1 ? 3 : 2} fill={i === n - 1 ? color : '#4A6478'} />
      ))}
    </svg>
  );
}

// ── Tab Components ────────────────────────────────────────────────────────────────

// ── Habit Insights Section (used inside ProgressTab) ─────────────────────────

function HabitInsightsSection({ habitInsights, onViewAll }) {
  const [now] = useState(() => Date.now());
  const truncate = (text, max = 90) =>
    text && text.length > max ? text.slice(0, max) + '…' : text;

  const formatDate = (val) => {
    if (!val) return '';
    const d = val.toDate ? val.toDate() : new Date(val);
    const diff = Math.floor((now - d) / 86400000);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    if (diff < 7) return `${diff} days ago`;
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const habitLabel = {
    hansei: 'Hansei (Self-Reflection)',
    humility: 'Humility (Stepping Back)',
    integrity: 'Integrity (Keeping Commitments)',
    respect: 'Respect (Seeing People)',
  };

  if (habitInsights.length === 0) return null;

  return (
    <div className="gi-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-light text-gi-white">Recent Habit Insights</h3>
        {habitInsights.length > 3 && (
          <button
            onClick={onViewAll}
            className="text-xs text-gi-gold hover:opacity-80 transition-opacity"
          >
            View All →
          </button>
        )}
      </div>
      <div className="space-y-3">
        {habitInsights.slice(0, 4).map((insight, i) => {
          const firstAnswer = insight.promptAnswers?.find(a => a.answer)?.answer;
          const color = habitColors[insight.habitId] || '#4AB3A0';
          return (
            <div
              key={i}
              className="p-3 rounded-gi"
              style={{
                background: 'rgba(37,53,69,0.6)',
                borderLeft: `3px solid ${color}`,
              }}
            >
              <div className="flex items-center justify-between mb-1">
                <p className="text-xs font-medium" style={{ color }}>
                  {habitLabel[insight.habitId] || insight.habitName}
                </p>
                <p className="text-gi-mist text-xs">{formatDate(insight.createdAt)}</p>
              </div>
              {firstAnswer && (
                <p className="text-gi-horizon text-xs italic leading-relaxed">
                  "{truncate(firstAnswer)}"
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ProgressTab({ latestAssessment, assessmentHistory, habitInsights, onViewAllInsights, onTakeAssessment }) {
  const formatDate = (val) => {
    if (!val) return '';
    const d = val.toDate ? val.toDate() : new Date(val);
    return d.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const radarData = latestAssessment
    ? PILLARS.map(p => ({
        pillar: p.name.replace('Leading ', '').replace(' Problem-Solving', ' PS').replace('Culture Change', 'Culture'),
        score: latestAssessment.pillarScores?.[p.key]?.score ?? 0,
        fullMark: 5,
        color: p.color,
      }))
    : [];

  const overallSeries = (assessmentHistory || [])
    .map(a => a.overall)
    .filter(v => typeof v === 'number' && !Number.isNaN(v));

  if (!latestAssessment) {
    return (
      <div className="space-y-4">
        <div className="gi-card p-6 text-center">
          <div className="flex justify-center mb-3 text-gi-gold"><Glyph name="gauge" size={40} strokeWidth={1.4} /></div>
          <p className="text-gi-white font-medium mb-2">No assessment yet</p>
          <p className="text-gi-horizon text-sm leading-relaxed mb-4">
            Complete the Genba Ikigai Assessment to see your pillar scores and habit radar.
          </p>
          <button
            onClick={onTakeAssessment}
            className="px-6 py-2.5 bg-gi-gold text-gi-deep rounded-lg font-semibold text-sm"
          >
            Take the Assessment
          </button>
        </div>
        <HabitInsightsSection habitInsights={habitInsights || []} onViewAll={onViewAllInsights} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Overall score banner */}
      <div
        className="rounded-lg p-4 flex items-center justify-between"
        style={{ background: 'linear-gradient(135deg, #065F46 0%, #0D2418 100%)', border: '1px solid #10B981' }}
      >
        <div>
          <p className="text-green-300 text-xs uppercase tracking-widest">Overall Score</p>
          <p className="text-green-400 text-3xl font-light">{latestAssessment.overall ?? '—'}</p>
          <p className="text-green-300 text-xs mt-0.5">{getScoreInterpretation(latestAssessment.overall)}</p>
        </div>
        <div className="text-right">
          <p className="text-gi-mist text-xs">Last taken</p>
          <p className="text-gi-white text-xs">{formatDate(latestAssessment.createdAt)}</p>
          <button
            onClick={onTakeAssessment}
            className="mt-2 text-xs text-gi-gold border border-gi-gold px-3 py-1 rounded-full hover:bg-gi-gold hover:text-gi-deep transition-all"
          >
            Retake
          </button>
        </div>
      </div>

      {/* Pillar Radar + evolution-over-time sparkline */}
      <div className="gi-card p-5">
        <h3 className="text-base font-light text-gi-white mb-3">Genba Ikigai Radar</h3>
        <ResponsiveContainer width="100%" height={260}>
          <RadarChart data={radarData}>
            <PolarGrid gridType="polygon" stroke="#4A6478" radialLines />
            <PolarAngleAxis dataKey="pillar" tick={{ fill: '#7A9BB0', fontSize: 10 }} />
            <PolarRadiusAxis angle={90} domain={[0, 5]} tick={{ fill: '#4A6478', fontSize: 9 }} />
            <Radar name="Score" dataKey="score" stroke="#FFD559" fill="rgba(255,213,89,0.15)" strokeWidth={2} />
          </RadarChart>
        </ResponsiveContainer>

        {/* Overall score over time, shown alongside the radar */}
        {overallSeries.length > 0 && (
          <div className="mt-3 pt-4 border-t border-gi-slate/40">
            <div className="flex items-center justify-between mb-2">
              <p className="text-gi-mist text-xs uppercase tracking-widest">Overall score over time</p>
              <span className="text-xs font-semibold text-gi-gold">{overallSeries[overallSeries.length - 1]}/5</span>
            </div>
            <Sparkline values={overallSeries} width={280} height={48} />
          </div>
        )}
      </div>

      {/* Per-pillar breakdown */}
      <div className="gi-card p-5">
        <h3 className="text-base font-light text-gi-white mb-3">Pillar Breakdown</h3>
        <div className="space-y-4">
          {PILLARS.map(pillar => {
            const data = latestAssessment.pillarScores?.[pillar.key];
            if (!data) return null;
            return (
              <div key={pillar.key}>
                <div className="flex items-center justify-between mb-1">
                  <p className="text-xs font-semibold" style={{ color: pillar.color }}>{pillar.name}</p>
                  <span className="text-xs font-semibold" style={{ color: pillar.color }}>{data.score}/5</span>
                </div>
                <div className="w-full h-1.5 bg-gi-slate rounded-full overflow-hidden mb-2">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${(data.score / 5) * 100}%`, background: pillar.color }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {pillar.habits.map(habit => {
                    const hData = data.habits?.[habit.id];
                    const score = hData?.score ?? 0;
                    return (
                      <div key={habit.id} className="flex items-center justify-between bg-gi-deep/40 rounded px-2 py-1">
                        <p className="text-gi-horizon text-xs truncate flex-1">{habit.name}</p>
                        <span className="text-xs font-medium ml-2" style={{ color: pillar.color }}>{score}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* History trend */}
      {assessmentHistory.length > 1 && (
        <div className="gi-card p-5">
          <h3 className="text-base font-light text-gi-white mb-3">Assessment History</h3>
          <div className="space-y-2">
            {assessmentHistory.slice().reverse().map((a) => (
              <div key={a.id} className="flex items-center justify-between p-2 bg-gi-slate/30 rounded-lg">
                <p className="text-gi-horizon text-xs">{formatDate(a.createdAt)}</p>
                <span
                  className="text-xs font-semibold px-2 py-0.5 rounded-full"
                  style={{ background: 'rgba(255,213,89,0.15)', color: '#FFD559' }}
                >
                  {a.overall}/5
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <HabitInsightsSection habitInsights={habitInsights || []} onViewAll={onViewAllInsights} />
    </div>
  );
}

function JournalTab({ entries, activeFilter, setActiveFilter, canAccessCompass }) {
  // Filter entries based on active filter
  const filteredEntries = activeFilter === 'all' 
    ? entries 
    : entries.filter(e => e.type === activeFilter);

  const ALL_FILTERS = [
    { key: 'all', label: 'All' },
    { key: 'genba-moment', label: 'Moments' },
    { key: 'habit-insight', label: 'Habit Insights' },
    { key: 'daily-practice', label: 'Practices' },
    { key: 'stop-and-think', label: 'Reflections' },
    { key: 'case-study-reflection', label: 'Case Study' },
    { key: 'leadership-challenge', label: 'Challenges' },
    { key: 'habit', label: 'Habits' },
    { key: 'intention', label: 'Intentions' },
    { key: 'bus', label: 'Bus', premium: true },
    { key: 'ikigai', label: 'Ikigai', premium: true },
  ];

  const getEntryIcon = (type) => {
    switch (type) {
      case 'habit': return <Glyph name="check" />;
      case 'bus': return <Glyph name="bus" />;
      case 'ikigai': return <Glyph name="compass" />;
      case 'intention': return <Glyph name="target" />;
      case 'case-study-reflection': return <Glyph name="book" />;
      case 'leadership-challenge': return <Glyph name="compass" />;
      case 'genba-moment': return <Glyph name="spark" />;
      case 'stop-and-think': return <Glyph name="lightbulb" />;
      case 'baseline': return <Glyph name="gauge" />;
      case 'habit-insight': return <Glyph name="lightbulb" />;
      case 'daily-practice': return <Glyph name="repeat" />;
      default: return <Glyph name="notebook" />;
    }
  };

  const getEntryAccent = (type) => {
    switch (type) {
      case 'genba-moment': return '#FFD559';
      case 'stop-and-think': return '#4AB3A0';
      case 'baseline': return '#A78BFA';
      case 'case-study-reflection': return '#60A5FA';
      case 'leadership-challenge': return '#FFD559';
      case 'habit-insight': return '#4AB3A0';
      case 'daily-practice': return '#8BA0B2';
      default: return null;
    }
  };

  const truncate = (text, max = 110) => {
    if (!text) return null;
    return text.length > max ? text.slice(0, max) + '…' : text;
  };

  const formatDate = (val) => {
    if (!val) return '';
    let d;
    if (val && val.toDate) d = val.toDate();
    else if (typeof val === 'string') d = new Date(val);
    else d = new Date(val);
    return d.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: d.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
    });
  };

  const EntryCard = ({ entry }) => {
    const accent = getEntryAccent(entry.type);
    const dateVal = entry.date || entry.createdAt || entry._sortKey;
    const joinAnswers = (arr) =>
      Array.isArray(arr) ? arr.map(a => a?.answer).filter(Boolean).join(' · ') : null;
    const joinObjectAnswers = (obj) => {
      if (!obj || typeof obj !== 'object') return null;
      const values = Array.isArray(obj)
        ? obj.map(a => typeof a === 'string' ? a : a?.answer)
        : Object.values(obj);
      const text = values.filter(v => typeof v === 'string' && v.trim()).join(' · ');
      return text || null;
    };
    const text =
      entry.freeEntry || entry.reflection || entry.intention || entry.response ||
      entry.content || entry.answer ||
      joinAnswers(entry.reflectionAnswers) || joinAnswers(entry.promptAnswers) ||
      joinObjectAnswers(entry.habitAnswers) || joinObjectAnswers(entry.genbaMoment) ||
      (entry.type === 'leadership-challenge' &&
        (entry.commitments || []).flatMap(c => c.items || []).find(i => i.text)?.text) ||
      null;
    const moduleName = entry.moduleLabel ||
      (entry.moduleId && MODULE_LABELS[entry.moduleId]) ||
      (entry.moduleId && entry.moduleId.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())) ||
      null;

    return (
      <div
        className="rounded-gi p-4 mb-3"
        style={{
          background: '#253545',
          border: `1px solid ${accent ? `${accent}22` : 'rgba(46,65,86,0.6)'}`,
          borderLeft: accent ? `3px solid ${accent}` : undefined,
        }}
      >
        <div className="flex items-start gap-3">
          <span
            className="text-base flex-shrink-0 mt-0.5"
            style={{ color: accent || '#8BA0B2' }}
          >
            {getEntryIcon(entry.type)}
          </span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-0.5">
              <p className="text-gi-white text-sm font-medium leading-snug truncate">
                {entry.title || entry.displayName || entry.label || 'Journal Entry'}
              </p>
            </div>
            <div className="flex items-center gap-2 mb-2">
              <p className="text-gi-mist text-xs">{formatDate(dateVal)}</p>
              {moduleName && (
                <>
                  <span className="text-gi-mist text-xs">·</span>
                  <p className="text-gi-gold text-xs font-medium truncate">{moduleName}</p>
                </>
              )}
            </div>
            {text && (
              <p className="text-gi-horizon text-sm leading-relaxed italic">
                "{truncate(text)}"
              </p>
            )}
          </div>
        </div>
      </div>
    );
  };

  const visibleFilters = ALL_FILTERS.filter(f => !f.premium || canAccessCompass);

  return (
    <div className="space-y-6">
      {/* Filter chips */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {visibleFilters.map(f => (
          <button
            key={f.key}
            onClick={() => setActiveFilter(f.key)}
            className="flex-shrink-0 text-xs px-3 py-1.5 rounded-full transition-all font-medium"
            style={{
              background: activeFilter === f.key ? '#FFD559' : 'rgba(37,53,69,0.8)',
              color: activeFilter === f.key ? '#0e1c28' : '#8BA0B2',
              border: activeFilter === f.key
                ? '1px solid transparent'
                : '1px solid rgba(74,100,120,0.4)',
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Entry list */}
      {filteredEntries.length > 0 ? (
        <div className="space-y-0">
          {filteredEntries.map((entry, i) => (
            <EntryCard key={`${entry.type}-${entry.id || i}`} entry={entry} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center text-center py-12 px-4">
          <div className="mb-4 text-gi-mist"><Glyph name="notebook" size={40} strokeWidth={1.4} /></div>
          <p className="text-gi-white font-medium mb-2">No entries yet</p>
          <p className="text-gi-horizon text-sm leading-relaxed">
            Start capturing your leadership moments and reflections
          </p>
        </div>
      )}
    </div>
  );
}

// ── My Commitments — latest Leadership Challenge commitments on Insights ────
function MyCommitmentsCard({ entries }) {
  const navigate = useNavigate();
  const latest = (entries || []).find(e => e.type === 'leadership-challenge' && e.commitments?.length);
  if (!latest) return null;

  return (
    <div className="gi-card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-light text-gi-white">My Commitments</h3>
        <button
          onClick={() => navigate(`/module/${latest.moduleId || 'leading-self'}`)}
          className="text-xs font-medium transition-opacity hover:opacity-80"
          style={{ color: '#FFD559' }}
        >
          Review →
        </button>
      </div>
      <p className="text-gi-mist text-xs mb-4">
        From your Leadership Challenge{latest.roleLabel ? ` — ${latest.roleLabel}` : ''}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {latest.commitments.map(c => (
          <div
            key={c.quadrantId}
            className="rounded-lg p-3"
            style={{ background: 'rgba(37,53,69,0.5)', borderLeft: '3px solid #FFD559' }}
          >
            <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#4AB3A0' }}>
              {c.pdca} · {c.habit}
            </p>
            {c.items.map(item => (
              <p key={item.id} className="text-gi-horizon text-xs leading-relaxed italic">"{item.text}"</p>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function InsightsTab({ latestAssessment, entries, progress, assessmentHistory }) {
  const getInsights = () => {
    const insights = [];

    if (latestAssessment?.pillarScores) {
      const pillars = Object.values(latestAssessment.pillarScores);
      const strong = pillars.filter(p => p.score >= 4);
      const developing = pillars.filter(p => p.score < 3);

      if (strong.length > 0) {
        insights.push({
          type: 'strength',
          icon: 'trending-up',
          color: '#4AB3A0',
          title: 'Leadership Strengths',
          message: `Strong performance in ${strong.length} pillar${strong.length > 1 ? 's' : ''}`,
          habits: strong.map(p => p.name),
        });
      }
      if (developing.length > 0) {
        insights.push({
          type: 'focus',
          icon: 'target',
          color: '#F59E0B',
          title: 'Growth Opportunities',
          message: `Focus area${developing.length > 1 ? 's' : ''} identified`,
          habits: developing.map(p => p.name),
        });
      }
    }

    // Journal insights — count all reflection/practice entries done in modules
    const reflectionTypes = ['genba-moment', 'case-study-reflection', 'stop-and-think', 'daily-practice', 'habit-insight'];
    const recentReflections = entries.filter(e => reflectionTypes.includes(e.type));

    if (recentReflections.length > 0) {
      insights.push({
        type: 'reflection',
        icon: 'pen',
        color: '#60A5FA',
        title: 'Recent Reflections',
        message: `${recentReflections.length} meaningful reflection${recentReflections.length > 1 ? 's' : ''} captured`,
        count: recentReflections.length
      });
    }

    // Course progress insights
    const completedModules = Object.keys(progress).filter(key => progress[key]?.completed).length;
    if (completedModules > 0) {
      insights.push({
        type: 'progress',
        icon: 'award',
        color: '#FFD559',
        title: 'Learning Journey',
        message: `${completedModules} module${completedModules > 1 ? 's' : ''} completed`,
        completed: completedModules
      });
    }

    return insights;
  };

  const insights = getInsights();
  const overallSeries = (assessmentHistory || [])
    .map(a => a.overall)
    .filter(v => typeof v === 'number' && !Number.isNaN(v));

  return (
    <div className="space-y-6">
      {/* My Commitments — from the Leadership Challenge */}
      <MyCommitmentsCard entries={entries} />

      {/* My Journey — evolution of overall assessment score over time */}
      {overallSeries.length > 0 && (
        <div className="gi-card p-6">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-xl font-light text-gi-white">My Journey</h3>
            <span className="text-sm font-semibold text-gi-gold">
              {overallSeries[overallSeries.length - 1]}/5
            </span>
          </div>
          <p className="text-gi-horizon text-sm mb-4">
            How your overall assessment score has evolved over time
          </p>
          <Sparkline values={overallSeries} width={280} height={56} />
          <div className="flex justify-between mt-2">
            <span className="text-gi-mist text-xs">First: {overallSeries[0]}/5</span>
            <span className="text-gi-mist text-xs">
              {overallSeries.length} assessment{overallSeries.length > 1 ? 's' : ''}
            </span>
          </div>
        </div>
      )}

      <div className="gi-card p-6">
        <h3 className="text-xl font-light text-gi-white mb-6">Learning Insights</h3>

        {insights.length > 0 ? (
          <div className="space-y-4">
            {insights.map((insight, i) => (
              <div key={i} className="flex items-start gap-4 p-4 bg-gi-slate/30 rounded-lg">
                <span className="mt-0.5" style={{ color: insight.color || '#FFD559' }}>
                  <Glyph name={insight.icon} size={22} />
                </span>
                <div className="flex-1">
                  <h4 className="text-gi-white font-medium mb-1">{insight.title}</h4>
                  <p className="text-gi-horizon text-sm mb-2">{insight.message}</p>
                  
                  {insight.habits && (
                    <div className="flex flex-wrap gap-1">
                      {insight.habits.map((habit, j) => (
                        <span key={j} className="text-xs px-2 py-1 rounded-full bg-gi-gold/20 text-gi-gold">
                          {habit}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gi-mist">Complete more activities to see personalized insights</p>
          </div>
        )}
      </div>

    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────────

export default function LearningDashboard() {
  const { currentUser } = useAuth();
  const { canAccessCompass } = useUserTier();

  const [activeTab, setActiveTab] = useState('progress');
  const [latestAssessment, setLatestAssessment] = useState(null);
  const [assessmentHistory, setAssessmentHistory] = useState([]);
  const [showAssessmentModal, setShowAssessmentModal] = useState(false);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [habitInsights, setHabitInsights] = useState([]);
  const { progress } = useProgress();

  useEffect(() => {
    const loadData = async () => {
      if (!currentUser) return;

      try {
        const [latest, history, allEntries, insights] = await Promise.all([
          getLatestAssessment(currentUser.uid),
          getAssessmentHistory(currentUser.uid),
          getJournalEntries(currentUser.uid),
          getHabitInsights(currentUser.uid),
        ]);

        setLatestAssessment(latest);
        setAssessmentHistory(history);
        setEntries(allEntries);
        setHabitInsights(insights);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [currentUser]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gi-deep/70 pt-16 pb-6 flex items-center justify-center">
        <div className="text-gi-white">Loading your learning dashboard…</div>
      </div>
    );
  }

  const tabs = [
    { id: 'progress', label: 'Progress', icon: 'icon-dashboard' },
    { id: 'journal',  label: 'Journal',  icon: 'icon-journal-enhanced' },
    { id: 'insights', label: 'Insights', icon: 'icon-question' },
  ];

  return (
    <div className="min-h-screen bg-transparent pt-16 pb-6">
      <div className="px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-light text-gi-white mb-2 tracking-wide">
            Learning Dashboard
          </h1>
          <p className="text-gi-horizon">
            Track your growth and capture your leadership journey
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-0 mb-6 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex-1 py-3 text-sm font-medium transition-all relative flex-shrink-0 flex flex-col items-center gap-1"
              style={{
                color: activeTab === tab.id ? '#FFD559' : '#8BA0B2',
                borderBottom: activeTab === tab.id
                  ? '2px solid #FFD559'
                  : '2px solid rgba(74,100,120,0.3)',
                minWidth: '70px',
              }}
            >
              <span className={tab.icon} style={{ display: 'inline-block', width: 24, height: 24, backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center', opacity: activeTab === tab.id ? 1 : 0.5 }} />
              <span className="text-xs">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="min-h-[400px]">
          {activeTab === 'progress' && (
            <>
              <ProgressTab
                latestAssessment={latestAssessment}
                assessmentHistory={assessmentHistory}
                habitInsights={habitInsights}
                onViewAllInsights={() => setActiveTab('journal')}
                onTakeAssessment={() => setShowAssessmentModal(true)}
              />
              {/* Assessment modal */}
              {showAssessmentModal && (
                <div
                  onClick={() => setShowAssessmentModal(false)}
                  style={{
                    position: 'fixed', inset: 0, zIndex: 99999,
                    background: 'rgba(0,0,0,0.75)',
                    display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
                    padding: '20px 16px', overflowY: 'auto',
                  }}
                >
                  <div
                    onClick={e => e.stopPropagation()}
                    style={{
                      background: '#1C2B3A',
                      border: '1px solid rgba(255,213,89,0.15)',
                      borderRadius: 12,
                      width: '100%',
                      maxWidth: 640,
                      padding: '24px',
                      boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
                    }}
                  >
                    <GIAssessment
                      onComplete={(results) => {
                        setLatestAssessment({ ...results, createdAt: new Date() });
                        setAssessmentHistory(prev => [...prev, { ...results, createdAt: new Date() }]);
                        setShowAssessmentModal(false);
                      }}
                      onClose={() => setShowAssessmentModal(false)}
                    />
                  </div>
                </div>
              )}
            </>
          )}


          {activeTab === 'journal' && (
            <JournalTab
              entries={entries}
              activeFilter={activeFilter}
              setActiveFilter={setActiveFilter}
              canAccessCompass={canAccessCompass}
            />
          )}

          {activeTab === 'insights' && (
            <InsightsTab
              latestAssessment={latestAssessment}
              entries={entries}
              progress={progress}
              assessmentHistory={assessmentHistory}
            />
          )}
        </div>
      </div>

      <Navigation />
    </div>
  );
}
