import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  getChallengesForModule,
  getChosenChallenge,
  getSeries,
  getChallengeProgress,
  getCommitmentSummary,
} from '../data/leaderChallenges';
import {
  getLeaderChallengeState,
  getCaseStudySeriesChoice,
  saveCaseStudySeriesChoice,
} from '../services/firestoreService';
import SenseiLoopModal from './SenseiLoopModal';
import PdcaWheel from './sensei/PdcaWheel';

// Printable student reference per series (served from /public).
const SERIES_REFERENCE_PDF = {
  biotech: '/biotech-series-student-reference.pdf',
};

/**
 * LeaderChallengeSection — optional 4th section card on the module page.
 *
 * Optional case studies are grouped by industry series. The student picks a
 * series the first time they open a module that offers a choice; the choice is
 * saved on their user doc and stays prominent on later module pages. Other
 * series' cases remain available under "Other case studies" with a "set as my
 * default" switch. If the chosen series has no case for this module yet, the
 * card says so ("coming soon") while alternatives stay reachable.
 *
 * Never gates module completion and never writes to course/progress — each
 * leaderChallenges doc (keyed by challengeId) is its own source of truth.
 */
export default function LeaderChallengeSection({ moduleId, caseStudyCompleted }) {
  const { currentUser } = useAuth();
  const challenges = getChallengesForModule(moduleId);

  const [states, setStates] = useState({});        // { [challengeId]: docData }
  const [seriesChoice, setSeriesChoice] = useState(undefined); // undefined = loading
  const [active, setActive] = useState(null);      // challenge open in modal
  const [showOthers, setShowOthers] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!currentUser) return;
    try {
      const [choice, ...challengeStates] = await Promise.all([
        getCaseStudySeriesChoice(currentUser.uid),
        ...challenges.map((c) => getLeaderChallengeState(currentUser.uid, c.id)),
      ]);
      setSeriesChoice(choice);
      setStates(
        challenges.reduce((acc, c, i) => ({ ...acc, [c.id]: challengeStates[i] }), {})
      );
    } catch (err) {
      console.error('Error loading challenge state:', err);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, moduleId]);

  useEffect(() => { load(); }, [load]);

  // Render when this module has cases OR the student has a saved series
  // (so "coming soon" still shows on modules without an entry yet).
  // Exception: the intro module never gets a case — a bare "coming soon"
  // card there is a dead end, so hide it entirely.
  if (challenges.length === 0 && (moduleId === 'introduction' || loading || !seriesChoice)) return null;

  const openChallenge = (challenge, setDefault) => {
    if (setDefault && currentUser) {
      saveCaseStudySeriesChoice(currentUser.uid, challenge.seriesId)
        .then(() => setSeriesChoice(challenge.seriesId))
        .catch((err) => console.error('Error saving series choice:', err));
    }
    setActive(challenge);
  };

  const setDefault = (seriesId) => {
    saveCaseStudySeriesChoice(currentUser.uid, seriesId)
      .then(() => setSeriesChoice(seriesId))
      .catch((err) => console.error('Error saving series choice:', err));
  };

  // Prominent challenge: the student's chosen series, if it has a case here.
  const prominent = seriesChoice ? getChosenChallenge(moduleId, seriesChoice) : null;
  const others = challenges.filter((c) => c.id !== prominent?.id);
  // No choice yet and only one series offers this module — treat it as the
  // de facto default (choosing it on open keeps later modules consistent).
  const showPicker = !loading && !seriesChoice && challenges.length > 1;
  const featured = prominent || (challenges.length === 1 ? challenges[0] : null);

  const statusPill = (status) => {
    if (status === 'complete') {
      return <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-400 border border-green-500/30">◆ Complete</span>;
    }
    if (status === 'in_progress') {
      return <span className="px-3 py-1 rounded-full text-xs font-medium bg-gi-teal/20 text-gi-teal border border-gi-teal/30">▶ In Progress</span>;
    }
    return <span className="px-3 py-1 rounded-full text-xs font-medium bg-gi-slate/50 text-gi-mist">◯ Not Started</span>;
  };

  const challengeBody = (challenge) => {
    const state = states[challenge.id];
    const status = state?.status;
    const isComplete = status === 'complete';
    const inProgress = status === 'in_progress';
    const roleId = state?.roleId;
    const role = challenge.roles.find((r) => r.id === roleId);
    const progress = getChallengeProgress(challenge, roleId, state?.answers || {});
    const commitments = isComplete ? getCommitmentSummary(challenge, state?.answers || {}) : [];
    const completedDateStr = state?.completedAt
      ? new Date(state.completedAt.toDate ? state.completedAt.toDate() : state.completedAt)
          .toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
      : null;

    return (
      <>
        <p className="text-xs uppercase tracking-widest mt-1" style={{ color: '#B45309' }}>
          {getSeries(challenge.seriesId)?.label}{challenge.audienceLabel ? ` · ${challenge.audienceLabel}` : ''}
        </p>
        <p className="text-gi-horizon text-sm mt-2">{challenge.title} — {challenge.subtitle}</p>

        {/* Standing meta line — soft gate hint + pacing, never a lock */}
        {!isComplete && (
          <p className="text-gi-mist text-xs italic mt-3 mb-3">
            {!caseStudyCompleted ? 'Best after the main case study · ' : ''}
            {challenge.estimatedMinutes} min · you can stop anytime.
          </p>
        )}

        {/* Printable series reference — the facts the questions assume */}
        {SERIES_REFERENCE_PDF[challenge.seriesId] && (
          <p className="text-xs mb-3">
            <a
              href={SERIES_REFERENCE_PDF[challenge.seriesId]}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gi-gold underline decoration-gi-gold/40 hover:decoration-gi-gold transition-colors"
            >
              Download the student reference (PDF)
            </a>
            <span className="text-gi-mist"> — every fact the questions ask about, on five A4 pages.</span>
          </p>
        )}

        {/* In progress */}
        {inProgress && (
          <div className="flex items-center gap-4 mb-4">
            <PdcaWheel
              challenge={challenge}
              roleId={roleId}
              answers={state?.answers || {}}
              progress={progress}
              size={72}
              interactive={false}
            />
            <div>
              {role && <p className="text-gi-white text-sm">Your seat: {role.short}</p>}
              <p className="text-gi-horizon text-xs mt-1">
                {progress.answered} / {progress.total} answered
              </p>
            </div>
          </div>
        )}

        {/* Complete — show the four commitments inline */}
        {isComplete && (
          <div className="mb-4 space-y-3 border-t border-gi-slate pt-4">
            {completedDateStr && (
              <p className="text-gi-mist text-xs">Completed {completedDateStr}</p>
            )}
            {commitments.map((c) => (
              <div key={c.quadrantId}>
                <p className="text-xs uppercase tracking-widest mb-0.5" style={{ color: '#10B981' }}>
                  {c.habit} · {c.pdca}
                </p>
                {c.items.map((item) => (
                  <p key={item.id} className="text-gi-white text-sm leading-relaxed italic">"{item.text}"</p>
                ))}
              </div>
            ))}
          </div>
        )}

        <button
          onClick={() => openChallenge(challenge, !seriesChoice)}
          disabled={loading}
          className="w-full mt-3 py-3 bg-gi-slate hover:bg-gi-slate/80 text-gi-white rounded-lg transition-all disabled:opacity-50"
        >
          {loading ? 'Loading…' : isComplete ? 'Review' : inProgress ? 'Continue' : 'Start Challenge'}
        </button>
      </>
    );
  };

  return (
    <div className="gi-card p-6 mb-4" style={{ borderLeft: '3px solid rgba(245,158,11,0.45)' }}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-light" style={{ color: '#F59E0B' }}>
          4. Optional Case Study
        </h3>
        {featured && statusPill(states[featured.id]?.status)}
      </div>

      {loading && (
        <p className="text-gi-mist text-xs italic">Loading…</p>
      )}

      {/* Series picker — first module that offers a choice */}
      {showPicker && !loading && (
        <div className="space-y-3">
          <p className="text-gi-horizon text-sm leading-relaxed">
            Choose the case study closest to your industry. Your choice becomes
            the default on later modules — you can change it anytime.
          </p>
          {challenges.map((c) => {
            const series = getSeries(c.seriesId);
            return (
              <button
                key={c.id}
                onClick={() => openChallenge(c, true)}
                className="w-full text-left rounded-lg p-5 transition-all hover:border-gi-gold/50"
                style={{ background: '#1E293B', border: '1px solid rgba(30,41,59,0.8)' }}
              >
                <p className="text-gi-gold text-xs uppercase tracking-widest">{series?.label}</p>
                <p className="text-gi-white text-sm font-medium mt-1">{c.title}</p>
                <p className="text-gi-mist text-xs mt-1">{c.subtitle}</p>
                <p className="text-gi-mist text-xs italic mt-2">{c.estimatedMinutes} min · you can stop anytime</p>
              </button>
            );
          })}
        </div>
      )}

      {/* Chosen series has a case for this module — the prominent card */}
      {!showPicker && featured && challengeBody(featured)}

      {/* Chosen series has no case for this module yet */}
      {!showPicker && seriesChoice && !featured && (
        <div>
          <p className="text-xs uppercase tracking-widest mt-1" style={{ color: '#B45309' }}>
            {getSeries(seriesChoice)?.label}
          </p>
          <p className="text-gi-horizon text-sm mt-2 italic">
            The {getSeries(seriesChoice)?.label} case study for this module is coming soon.
          </p>
        </div>
      )}

      {/* Other series — less prominent, always reachable */}
      {!showPicker && others.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gi-slate/50">
          <button
            onClick={() => setShowOthers((v) => !v)}
            className="text-gi-mist text-xs hover:text-gi-horizon transition-colors"
          >
            {showOthers ? '▾' : '▸'} Other case studies
          </button>
          {showOthers && (
            <div className="mt-3 space-y-3">
              {others.map((c) => {
                const series = getSeries(c.seriesId);
                const isDefault = c.seriesId === seriesChoice;
                return (
                  <div key={c.id} className="rounded-lg p-4" style={{ background: '#1E293B', border: '1px solid rgba(30,41,59,0.8)' }}>
                    <p className="text-gi-gold text-xs uppercase tracking-widest">{series?.label}</p>
                    <p className="text-gi-white text-sm font-medium mt-1">{c.title}</p>
                    <p className="text-gi-mist text-xs mt-1">{c.subtitle}</p>
                    <div className="flex items-center gap-4 mt-3">
                      <button
                        onClick={() => openChallenge(c, false)}
                        className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-all hover:opacity-80"
                        style={{ background: 'rgba(245,158,11,0.12)', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.3)' }}
                      >
                        {states[c.id]?.status === 'complete' ? 'Review' : states[c.id]?.status === 'in_progress' ? 'Continue' : 'Open'}
                      </button>
                      {!isDefault && (
                        <button
                          onClick={() => setDefault(c.seriesId)}
                          className="text-gi-mist text-xs hover:text-gi-horizon transition-colors"
                        >
                          Set as my default series
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {active && (
        <SenseiLoopModal
          challenge={active}
          onClose={() => setActive(null)}
          onSaved={load}
        />
      )}
    </div>
  );
}
