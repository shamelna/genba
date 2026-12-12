import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { httpsCallable } from 'firebase/functions';
import { functions } from '../firebase';
import {
  getChallengeProgress,
  isChallengeComplete,
  isWrapUpUnlocked,
  getQuadrantFieldIds,
  getReflectFields,
  isAnswered,
  buildPdcaPrefill,
  getAgendaCommitments,
  getRole,
  getSeries,
  buildClosingFeedbackInput,
} from '../data/leaderChallenges';
import {
  getLeaderChallengeState,
  saveLeaderChallengeState,
  completeLeaderChallenge,
  resetLeaderChallenge,
} from '../services/firestoreService';
import SceneBlock from './SceneBlock';
import PdcaWheel from './sensei/PdcaWheel';
import SenseiDialogue from './sensei/SenseiDialogue';
import AnswerField from './sensei/AnswerField';
import SectionFeedback from './sensei/SectionFeedback';

const DRAFT_KEY = (uid, challengeId) => `gi-draft-lc-${uid}-${challengeId}`;

// Pages in display order for the review-mode index
const PAGE_LABELS = {
  intro: 'Introduction',
  role: 'Choose your seat',
  situation: 'The situation',
  stakeholders: 'The stakeholders',
  meeting: 'The meeting',
  genba: 'What the Genba knows',
  firstTake: 'Your first take',
  sensei: 'Meet the Sensei',
  wheel: 'The PDCA wheel',
  'hansei:dialogue': 'Hansei — dialogue',
  'hansei:reflect': 'Hansei — reflect',
  'hansei:commit': 'Hansei — commit',
  'hansei:feedback': 'Hansei — Sensei feedback',
  'humility:dialogue': 'Humility — dialogue',
  'humility:reflect': 'Humility — reflect',
  'humility:commit': 'Humility — commit',
  'humility:feedback': 'Humility — Sensei feedback',
  'integrity:dialogue': 'Integrity — dialogue',
  'integrity:reflect': 'Integrity — reflect',
  'integrity:commit': 'Integrity — commit',
  'integrity:feedback': 'Integrity — Sensei feedback',
  'respect:dialogue': 'Respect — dialogue',
  'respect:reflect': 'Respect — reflect',
  'respect:commit': 'Respect — commit',
  'respect:feedback': 'Respect — Sensei feedback',
  redesign: 'Redesign the next review',
  worksheets: 'Worksheets',
  agreements: 'Role-to-role agreements',
  plan: 'Your personal PDCA plan',
  klp: 'Key learning points',
  done: 'Done',
};

const STAGE_TO_PAGE = {
  firstTake: 'firstTake',
  worksheets: 'worksheets',
  agreements: 'agreements',
  pdcaPlan: 'plan',
  keyLearningPoints: 'klp',
};

function pageLabel(page, challenge) {
  if (PAGE_LABELS[page]) return PAGE_LABELS[page];
  const [qid, sub] = page.split(':');
  const q = challenge.quadrants.find((x) => x.id === qid);
  return q ? `${q.habit} — ${sub}` : page;
}

/**
 * SenseiLoopModal — the full-screen optional case study flow (any series).
 * Props: challenge (entry from LEADER_CHALLENGES), onClose, onSaved.
 * Firestore doc: users/{uid}/leaderChallenges/{challenge.id}.
 */
export default function SenseiLoopModal({ challenge, onClose, onSaved }) {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const min = challenge.minAnswerLength;
  const challengeId = challenge.id;
  const series = getSeries(challenge.seriesId);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState('intro');
  const [roleId, setRoleId] = useState(null);
  const [answers, setAnswers] = useState({});
  const [feedback, setFeedback] = useState({}); // { hansei: {...}, ..., closing: {...} }
  const [status, setStatus] = useState(null); // 'in_progress' | 'complete'
  const [journalEntryId, setJournalEntryId] = useState(null);
  const [completedAt, setCompletedAt] = useState(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const firstDraftSave = useRef(true);
  const scrollRef = useRef(null);

  const isComplete = status === 'complete';
  const progress = getChallengeProgress(challenge, roleId, answers);
  const wrapUpUnlocked = roleId ? isWrapUpUnlocked(challenge, roleId, answers) : false;
  const role = getRole(challenge, roleId);

  // Ordered stage pipeline — built from which fields exist on this challenge,
  // so a series can add/remove stages (stakeholders, genba, worksheets,
  // agreements) purely by data.
  const PRE_WHEEL = [
    'intro', 'role',
    ...(challenge.situation?.length ? ['situation'] : []),
    ...(challenge.stakeholders?.length ? ['stakeholders'] : []),
    'meeting',
    ...(challenge.genbaBridge ? ['genba'] : []),
    'firstTake', 'sensei', 'wheel',
  ];
  const WRAP_UP = [
    ...(challenge.redesign ? ['redesign'] : []),
    ...(challenge.worksheets ? ['worksheets'] : []),
    ...(challenge.agreements ? ['agreements'] : []),
    'plan', 'klp',
  ];
  // Substages per quadrant — 'reflect' is skipped when a quadrant has none.
  const quadrantSubs = (q) => [
    'dialogue',
    ...(q.reflect && q.reflect.length ? ['reflect'] : []),
    'commit', 'feedback',
  ];

  // ── Load persisted state (Firestore wins over the local draft) ──────────
  useEffect(() => {
    const load = async () => {
      if (!currentUser) return;
      try {
        const state = await getLeaderChallengeState(currentUser.uid, challengeId);
        let draft = null;
        try {
          const raw = localStorage.getItem(DRAFT_KEY(currentUser.uid, challengeId));
          if (raw) draft = JSON.parse(raw);
        } catch { /* ignore corrupt draft */ }

        if (state) {
          // Firestore is source of truth; the local draft only fills fields
          // Firestore doesn't have yet (never-saved in-page typing).
          setAnswers({ ...(draft?.answers || {}), ...(state.answers || {}) });
          setFeedback(state.feedback || draft?.feedback || {});
          setRoleId(state.roleId || draft?.roleId || null);
          setStatus(state.status);
          setJournalEntryId(state.journalEntryId || null);
          setCompletedAt(state.completedAt || null);
          setPage(state.status === 'complete' ? 'done' : state.lastPage || draft?.page || 'intro');
        } else if (draft) {
          setAnswers(draft.answers || {});
          setFeedback(draft.feedback || {});
          setRoleId(draft.roleId || null);
          setPage(draft.page || 'intro');
        }
      } catch (err) {
        console.error('Error loading challenge state:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [currentUser, challengeId]);

  // ── Debounced localStorage draft (unsaved keystrokes) ───────────────────
  useEffect(() => {
    if (loading || !currentUser) return;
    if (firstDraftSave.current) {
      firstDraftSave.current = false;
      return;
    }
    const timer = setTimeout(() => {
      localStorage.setItem(
        DRAFT_KEY(currentUser.uid, challengeId),
        JSON.stringify({ answers, feedback, roleId, page })
      );
    }, 1500);
    return () => clearTimeout(timer);
  }, [answers, feedback, roleId, page, currentUser, challengeId, loading]);

  // Scroll to top on page change
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [page]);

  const setAnswer = (id, text) =>
    setAnswers((prev) => ({ ...prev, [id]: text }));

  // Save one quadrant's feedback entry (or 'closing') and persist immediately —
  // it's a generation result, not in-flight typing.
  const saveFeedbackEntry = (key, entry) => {
    setFeedback((prev) => {
      const next = { ...prev, [key]: entry };
      saveLeaderChallengeState(currentUser.uid, challengeId, { challenge, feedback: next })
        .catch((err) => console.error('Error saving feedback:', err));
      return next;
    });
  };

  // ── Closing feedback: fires automatically once the Done page is reached ──
  const closingAttempted = useRef(false);
  useEffect(() => {
    if (page !== 'done' || !isComplete || !roleId || !currentUser) return;
    if (feedback.closing || closingAttempted.current) return;
    closingAttempted.current = true;
    (async () => {
      try {
        const call = httpsCallable(functions, 'senseiFeedback');
        const res = await call({
          mode: 'closing',
          roleLabel: role?.label || '',
          habits: challenge.quadrants.map((q) => q.habit),
          fullText: buildClosingFeedbackInput(challenge, answers, roleId),
        });
        saveFeedbackEntry('closing', { ...res.data, at: Date.now() });
      } catch (err) {
        // A failed AI call never blocks — the card simply doesn't show.
        console.error('Closing feedback failed:', err);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, isComplete, roleId, currentUser]);

  // ── Persist to Firestore, then move ─────────────────────────────────────
  const persist = async (lastPage) => {
    await saveLeaderChallengeState(currentUser.uid, challengeId, {
      challenge,
      roleId,
      answers,
      feedback,
      lastPage,
      answeredCount: getChallengeProgress(challenge, roleId, answers).answered,
    });
    localStorage.removeItem(DRAFT_KEY(currentUser.uid, challengeId));
  };

  const goTo = async (nextPage) => {
    setSaving(true);
    try {
      // Seed empty PDCA plan fields when entering that page
      let nextAnswers = answers;
      if (nextPage === 'plan') {
        const seeds = buildPdcaPrefill(challenge, answers);
        if (Object.keys(seeds).length > 0) {
          nextAnswers = { ...answers, ...seeds };
          setAnswers(nextAnswers);
        }
      }
      await saveLeaderChallengeState(currentUser.uid, challengeId, {
        challenge,
        roleId,
        answers: nextAnswers,
        feedback,
        lastPage: nextPage,
        answeredCount: getChallengeProgress(challenge, roleId, nextAnswers).answered,
      });
      localStorage.removeItem(DRAFT_KEY(currentUser.uid, challengeId));
      setPage(nextPage);
    } catch (err) {
      console.error('Error saving challenge state:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAndExit = async () => {
    setSaving(true);
    try {
      await persist(page);
      if (onSaved) onSaved();
      onClose();
    } catch (err) {
      console.error('Error saving:', err);
      setSaving(false);
    }
  };

  const handleChooseRole = async (id) => {
    setRoleId(id);
    setSaving(true);
    // Next stage after 'role' — 'situation', 'stakeholders' or 'meeting'
    // depending on what this series defines.
    const afterRole = PRE_WHEEL[PRE_WHEEL.indexOf('role') + 1];
    try {
      await saveLeaderChallengeState(
        currentUser.uid, challengeId, { challenge, roleId: id, lastPage: afterRole }, { isFirstSave: true }
      );
      setPage(afterRole);
    } catch (err) {
      console.error('Error saving role:', err);
    } finally {
      setSaving(false);
    }
  };

  // Save + mark complete (also used for "Save changes" in review mode —
  // updates the SAME journal entry via journalEntryId)
  const handleFinish = async () => {
    setSaving(true);
    try {
      const state = {
        roleId, answers, feedback, journalEntryId, completedAt,
      };
      const id = await completeLeaderChallenge(currentUser.uid, challengeId, { challenge, state });
      setJournalEntryId(id);
      setStatus('complete');
      if (!completedAt) setCompletedAt(new Date());
      await saveLeaderChallengeState(currentUser.uid, challengeId, {
        challenge, answers, feedback, lastPage: 'done',
        answeredCount: getChallengeProgress(challenge, roleId, answers).answered,
      });
      localStorage.removeItem(DRAFT_KEY(currentUser.uid, challengeId));
      setPage('done');
      if (onSaved) onSaved();
    } catch (err) {
      console.error('Error completing challenge:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleStartOver = async () => {
    setSaving(true);
    try {
      await resetLeaderChallenge(currentUser.uid, challengeId);
      localStorage.removeItem(DRAFT_KEY(currentUser.uid, challengeId));
      setAnswers({});
      setFeedback({});
      closingAttempted.current = false;
      setRoleId(null);
      setStatus(null);
      setJournalEntryId(null);
      setCompletedAt(null);
      setPage('intro');
      setShowResetConfirm(false);
      if (onSaved) onSaved();
    } catch (err) {
      console.error('Error resetting challenge:', err);
    } finally {
      setSaving(false);
    }
  };

  // ── Page renderers ──────────────────────────────────────────────────────

  const renderIntro = () => (
    <div className="space-y-8">
      {challenge.intro.map((block, i) => (
        <div key={i}>
          <h3 className="text-gi-gold text-lg font-semibold mb-2">{block.heading}</h3>
          {block.lead && <p className="text-gi-white text-base leading-relaxed mb-2">{block.lead}</p>}
          {block.paragraphs.map((p, j) => (
            <p key={j} className="text-gi-horizon text-sm leading-relaxed mb-2">{p}</p>
          ))}
        </div>
      ))}
      {challenge.audienceNote && (
        <p className="text-gi-horizon text-xs leading-relaxed">{challenge.audienceNote}</p>
      )}
      {challenge.seriesId === 'biotech' && (
        <p className="text-xs">
          <a
            href="/biotech-series-student-reference.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gi-gold underline decoration-gi-gold/40 hover:decoration-gi-gold transition-colors"
          >
            Open the student reference (PDF)
          </a>
          <span className="text-gi-mist"> — keep it beside you; every fact the questions ask about is on five A4 pages.</span>
        </p>
      )}
      <p className="text-gi-mist text-xs italic pt-4 border-t border-gi-slate/40">
        {challenge.basedOn} · {challenge.author}, {challenge.authoredDate}
      </p>
    </div>
  );

  const renderRole = () => {
    const locked = roleId && Object.keys(answers).length > 0;
    return (
      <div className="space-y-6">
        <p className="text-gi-horizon text-sm leading-relaxed">{challenge.rolePrompt}</p>
        {locked && (
          <p className="text-gi-gold text-xs">
            Your seat: <strong>{role?.label}</strong> — locked once your reflection has begun.
            Use "Start over" to choose a different seat.
          </p>
        )}
        <div className="grid gap-3">
          {challenge.roles.map((r) => {
            const chosen = roleId === r.id;
            return (
              <button
                key={r.id}
                onClick={() => !locked && !chosen && handleChooseRole(r.id)}
                disabled={locked || saving}
                className="text-left rounded-lg p-5 transition-all disabled:cursor-default"
                style={{
                  background: chosen ? 'rgba(245,158,11,0.10)' : '#1E293B',
                  border: `1px solid ${chosen ? '#F59E0B' : 'rgba(30,41,59,0.8)'}`,
                }}
              >
                <p className="text-gi-white font-medium">{r.label}</p>
                <p className="text-gi-mist text-xs mt-1">{r.short}</p>
                {chosen && <p className="text-gi-gold text-xs mt-2">Your seat ✓</p>}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const renderSituation = () => (
    <div className="space-y-6">
      {challenge.situation.map((block, i) => (
        <div key={i} className="rounded-lg p-5" style={{ background: '#1E293B', border: '1px solid rgba(30,41,59,0.8)' }}>
          <h4 className="text-gi-white font-medium mb-3">{block.heading}</h4>
          {block.bullets && (
            <ul className="list-disc list-inside space-y-1 mb-3">
              {block.bullets.map((b, j) => (
                <li key={j} className="text-gi-horizon text-sm leading-relaxed">{b}</li>
              ))}
            </ul>
          )}
          {block.paragraphs?.map((p, j) => (
            <p key={j} className="text-gi-horizon text-sm leading-relaxed mb-2">{p}</p>
          ))}
          {block.outro && (
            <p className="text-gi-horizon text-sm leading-relaxed italic mt-2">{block.outro}</p>
          )}
        </div>
      ))}
    </div>
  );

  const renderStakeholders = () => (
    <div className="space-y-4">
      <p className="text-gi-horizon text-sm leading-relaxed">
        Each stakeholder carries real pressure. Each is telling a partial story.
      </p>
      {challenge.stakeholders.map((s) => {
        const isYou = s.roleId === roleId;
        return (
          <div
            key={s.roleId}
            className="rounded-lg p-5"
            style={{
              background: '#1E293B',
              border: `1px solid ${isYou ? 'rgba(245,158,11,0.5)' : 'rgba(30,41,59,0.8)'}`,
            }}
          >
            <p className="text-gi-white font-medium mb-3">
              {challenge.roles.find((r) => r.id === s.roleId)?.label || s.roleId}
              {isYou && <span className="text-gi-gold text-xs ml-2">your seat</span>}
            </p>
            <div className="space-y-2">
              <div>
                <p className="text-gi-gold text-xs uppercase tracking-widest">Measured on</p>
                <p className="text-gi-horizon text-sm mt-0.5">{s.measuredOn}</p>
              </div>
              <div>
                <p className="text-gi-gold text-xs uppercase tracking-widest">The story they tell</p>
                <p className="text-gi-horizon text-sm italic mt-0.5">"{s.story}"</p>
              </div>
              <div>
                <p className="text-gi-gold text-xs uppercase tracking-widest">What they may not be seeing</p>
                <p className="text-gi-horizon text-sm mt-0.5">{s.blindSpot}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderGenba = () => (
    <div className="space-y-6">
      <h3 className="text-gi-gold text-lg font-semibold">{challenge.genbaBridge.title}</h3>
      {challenge.genbaBridge.paragraphs.map((p, i) => (
        <p key={i} className="text-gi-horizon text-sm leading-relaxed">{p}</p>
      ))}
      {/* Read-only evidence tables (e.g. "what the numbers say") */}
      {(challenge.genbaBridge.tables || []).map((t, ti) => (
        <div key={ti} className="rounded-lg p-4 overflow-x-auto" style={{ background: '#1E293B', border: '1px solid rgba(30,41,59,0.8)' }}>
          {t.title && <p className="text-gi-white text-sm font-medium mb-3">{t.title}</p>}
          <table className="w-full text-sm">
            {t.columns && (
              <thead>
                <tr>
                  {t.columns.map((c, ci) => (
                    <th key={ci} className="text-gi-gold text-xs uppercase tracking-widest text-left pb-2 pr-4">{c}</th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {t.rows.map((row, ri) => (
                <tr key={ri} style={{ borderTop: '1px solid rgba(30,41,59,0.6)' }}>
                  {row.map((cell, ci) => (
                    <td key={ci} className={`py-1.5 pr-4 ${ci === 0 ? 'text-gi-horizon' : 'text-gi-white'}`}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
      {challenge.genbaBridge.message && (
        <div
          className="rounded-lg p-5"
          style={{ background: '#0F172A', borderLeft: '3px solid #10B981' }}
        >
          <p className="text-xs uppercase tracking-widest mb-2" style={{ color: '#10B981' }}>
            {challenge.genbaBridge.message.from}
          </p>
          <p className="text-gi-white text-sm leading-relaxed italic">
            "{challenge.genbaBridge.message.text}"
          </p>
        </div>
      )}
      {challenge.genbaBridge.outro && (
        <p className="text-gi-mist text-sm leading-relaxed">{challenge.genbaBridge.outro}</p>
      )}
    </div>
  );

  const renderMeeting = () => (
    <div>
      {challenge.meetingScenes.map((scene, i) => (
        <SceneBlock key={i} scene={scene} highlightSpeaker={roleId} />
      ))}
    </div>
  );

  const renderFirstTake = () => (
    <div className="space-y-6">
      <p className="text-gi-horizon text-sm leading-relaxed">{challenge.firstTake.intro}</p>
      {challenge.firstTake.questions.map((q) => (
        <div key={q.id} className="rounded-lg p-4" style={{ background: '#1E293B', border: '1px solid rgba(30,41,59,0.8)' }}>
          <p className="text-gi-white text-sm font-medium mb-3">{q.question}</p>
          <AnswerField
            value={answers[q.id]}
            onChange={(v) => setAnswer(q.id, v)}
            minLength={min}
          />
        </div>
      ))}
      <p className="text-gi-gold text-sm italic text-center pt-2">{challenge.firstTake.outro}</p>
    </div>
  );

  const renderSensei = () => (
    <div className="space-y-5">
      <h3 className="text-gi-gold text-xl font-semibold">{challenge.sensei.name}</h3>
      {challenge.sensei.paragraphs.map((p, i) => (
        <p key={i} className="text-gi-horizon text-sm leading-relaxed">{p}</p>
      ))}
    </div>
  );

  const renderWheel = () => (
    <div className="space-y-6">
      <p className="text-gi-horizon text-sm leading-relaxed text-center">
        Work through the four quadrants. {challenge.quadrants[0].habit} opens
        first — the others unlock once it is complete.
      </p>
      <PdcaWheel
        challenge={challenge}
        roleId={roleId}
        answers={answers}
        progress={progress}
        onSelect={(q) => goTo(`${q.id}:dialogue`)}
        size={280}
      />
      {roleId && (
        <p className="text-center text-gi-mist text-xs">
          {progress.answered} / {progress.total} answered
        </p>
      )}
    </div>
  );

  const renderQuadrantPage = (qid, sub) => {
    const quadrant = challenge.quadrants.find((q) => q.id === qid);
    if (!quadrant) return <p className="text-gi-mist">Unknown page.</p>;

    if (sub === 'dialogue') {
      return (
        <div className="space-y-6">
          <div>
            <p className="text-gi-gold text-xs uppercase tracking-widest mb-1">
              {quadrant.habit} · {quadrant.pdca}
            </p>
            <p className="text-gi-mist text-sm italic">{quadrant.tagline}</p>
          </div>
          <div className="space-y-3">
            {quadrant.intro.map((p, i) => (
              <p key={i} className="text-gi-horizon text-sm leading-relaxed">{p}</p>
            ))}
          </div>
          <SenseiDialogue
            dialogue={quadrant.dialogue}
            roleId={roleId}
            answers={answers}
            onAnswer={setAnswer}
            minLength={min}
          />
        </div>
      );
    }

    if (sub === 'reflect') {
      return (
        <div className="space-y-6">
          <p className="text-gi-gold text-xs uppercase tracking-widest">
            {quadrant.habit} · {quadrant.pdca} — Reflect
          </p>
          {quadrant.reflect.map((item) => (
            <div key={item.id} className="rounded-lg p-4" style={{ background: '#1E293B', border: '1px solid rgba(30,41,59,0.8)' }}>
              <p className="text-gi-white text-sm font-medium mb-1">{item.question}</p>
              {item.subText && <p className="text-gi-mist text-xs italic mb-3">{item.subText}</p>}
              <div className="space-y-3 mt-3">
                {getReflectFields(item).map((f) => (
                  <AnswerField
                    key={f.id}
                    label={item.fields ? f.label : undefined}
                    value={answers[f.id]}
                    onChange={(v) => setAnswer(f.id, v)}
                    minLength={min}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (sub === 'feedback') {
      return (
        <SectionFeedback
          quadrant={quadrant}
          roleId={roleId}
          roleLabel={role?.label || ''}
          answers={answers}
          entry={feedback[qid]}
          onSave={(entry) => saveFeedbackEntry(qid, entry)}
        />
      );
    }

    // commit
    return (
      <div className="space-y-6">
        <p className="text-gi-gold text-xs uppercase tracking-widest">
          {quadrant.habit} · {quadrant.pdca} — Commit
        </p>
        <div className="rounded-lg p-5" style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)' }}>
          <h4 className="text-gi-white font-medium mb-1">{quadrant.commitment.title}</h4>
          {quadrant.commitment.intro && (
            <p className="text-gi-mist text-xs mb-4">{quadrant.commitment.intro}</p>
          )}
          <div className="space-y-4 mt-4">
            {quadrant.commitment.fields.map((f) => (
              <AnswerField
                key={f.id}
                label={f.label}
                value={answers[f.id]}
                onChange={(v) => setAnswer(f.id, v)}
                minLength={min}
              />
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderRedesign = () => (
    <div className="space-y-8">
      <div>
        <h3 className="text-gi-white text-lg font-medium mb-3">{challenge.redesign.title}</h3>
        {challenge.redesign.intro.map((p, i) => (
          <p key={i} className="text-gi-horizon text-sm leading-relaxed mb-2">{p}</p>
        ))}
      </div>
      <div className="space-y-4">
        {challenge.redesign.steps.map((s, i) => (
          <div key={i} className="rounded-lg p-5" style={{ background: '#1E293B', border: '1px solid rgba(30,41,59,0.8)' }}>
            <p className="text-gi-gold text-xs uppercase tracking-widest mb-2">{s.title}</p>
            <p className="text-gi-horizon text-sm leading-relaxed mb-2">{s.text}</p>
            {s.bullets && (
              <ul className="list-disc list-inside space-y-1 mt-2">
                {s.bullets.map((b, j) => (
                  <li key={j} className="text-gi-horizon text-sm leading-relaxed">{b}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
      {challenge.redesign.agenda && (
      <div>
        <h4 className="text-gi-white font-medium mb-1">{challenge.redesign.agendaTitle}</h4>
        <p className="text-gi-mist text-xs mb-4">{challenge.redesign.agendaIntro}</p>
        <div className="space-y-3">
          {challenge.redesign.agenda.map((item) => {
            const commitments = getAgendaCommitments(item, answers);
            return (
              <div key={item.n} className="rounded-lg p-4" style={{ background: '#1E293B', border: '1px solid rgba(30,41,59,0.8)' }}>
                <div className="flex gap-3">
                  <span className="text-gi-gold font-semibold text-sm flex-shrink-0">{item.n}.</span>
                  <p className="text-gi-horizon text-sm leading-relaxed flex-1">{item.text}</p>
                </div>
                {commitments.length > 0 && (
                  <div
                    className="mt-3 ml-6 rounded p-3"
                    style={{ background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.2)' }}
                  >
                    <p className="text-gi-gold text-xs font-semibold uppercase tracking-widest mb-1">You committed to…</p>
                    {commitments.map((c, j) => (
                      <p key={j} className="text-gi-white text-sm italic leading-relaxed">"{c}"</p>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      )}
    </div>
  );

  const renderAgreements = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-gi-white text-lg font-medium mb-2">
          {challenge.agreementsTitle || 'Role-to-role agreements'}
        </h3>
        {challenge.agreementsIntro && (
          <p className="text-gi-horizon text-sm leading-relaxed">{challenge.agreementsIntro}</p>
        )}
      </div>
      {/* Your own seat is excluded — these rows are your counterparts */}
      {challenge.agreements
        .filter((row) => row.roleId !== roleId)
        .map((row) => (
          <div key={row.roleId} className="rounded-lg p-4" style={{ background: '#1E293B', border: '1px solid rgba(30,41,59,0.8)' }}>
            <p className="text-gi-white text-sm font-medium mb-3">{row.label}</p>
            <div className="space-y-4">
              {row.fields.map((f) => (
                <AnswerField
                  key={f.id}
                  label={f.label}
                  value={answers[f.id]}
                  onChange={(v) => setAnswer(f.id, v)}
                  minLength={min}
                />
              ))}
            </div>
          </div>
        ))}
    </div>
  );

  /**
   * Worksheets — checklists, matrices and reference tables that live between
   * the redesign and the agreements. Sheets can be:
   *  - rows of {label, hint?, field}  → label + answer box (field.optional
   *    means it never counts toward completion),
   *  - grid: {columns, rowCount, rowLabels?} → optional blank grid,
   *  - readonly {columns, rows:[cells]}    → a reference table.
   */
  const renderWorksheets = () => (
    <div className="space-y-8">
      {challenge.worksheets.map((sheet) => (
        <div key={sheet.id} className="space-y-3">
          <div>
            <h4 className="text-gi-white font-medium">{sheet.title}</h4>
            {sheet.intro && <p className="text-gi-mist text-xs mt-1">{sheet.intro}</p>}
          </div>

          {sheet.grid && (
            <div className="rounded-lg p-4 overflow-x-auto" style={{ background: '#1E293B', border: '1px solid rgba(30,41,59,0.8)' }}>
              <table className="w-full text-sm" style={{ minWidth: 520 }}>
                <thead>
                  <tr>
                    {sheet.grid.columns.map((c, i) => (
                      <th key={i} className="text-gi-gold text-xs uppercase tracking-widest text-left pb-2 pr-3">{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: sheet.grid.rowCount }).map((_, r) => (
                    <tr key={r} style={{ borderTop: '1px solid rgba(30,41,59,0.6)' }}>
                      {sheet.grid.columns.map((_, c) => (
                        <td key={c} className="py-1.5 pr-3">
                          {c === 0 && sheet.grid.rowLabels ? (
                            <span className="text-gi-horizon text-xs">{sheet.grid.rowLabels[r]}</span>
                          ) : (
                            <input
                              className="w-full bg-transparent border-b border-gi-slate/60 text-gi-white text-sm py-1 focus:outline-none focus:border-gi-gold/60"
                              value={answers[`${sheet.id}_${r}_${c}`] || ''}
                              onChange={(e) => setAnswer(`${sheet.id}_${r}_${c}`, e.target.value)}
                            />
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {sheet.columns && !sheet.grid && (
            <div className="rounded-lg p-4 overflow-x-auto" style={{ background: '#1E293B', border: '1px solid rgba(30,41,59,0.8)' }}>
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    {sheet.columns.map((c, i) => (
                      <th key={i} className="text-gi-gold text-xs uppercase tracking-widest text-left pb-2 pr-4 w-1/2">{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(sheet.rows || []).map((row, ri) => (
                    <tr key={ri} style={{ borderTop: '1px solid rgba(30,41,59,0.6)' }}>
                      {(row.cells || []).map((cell, ci) => (
                        <td key={ci} className="py-1.5 pr-4 text-gi-horizon">{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {(sheet.rows || []).filter((row) => row.field || row.fields || row.label).map((row, ri) =>
            row.cells ? null : (
              <div key={ri} className="rounded-lg p-4" style={{ background: '#1E293B', border: '1px solid rgba(30,41,59,0.8)' }}>
                <p className="text-gi-white text-sm mb-1">{row.label}</p>
                {row.hint && <p className="text-gi-mist text-xs italic mb-2">{row.hint}</p>}
                {(row.fields || (row.field ? [row.field] : [])).map((f) => (
                  <AnswerField
                    key={f.id}
                    label={f.label}
                    value={answers[f.id]}
                    onChange={(v) => setAnswer(f.id, v)}
                    minLength={f.optional ? 1 : min}
                  />
                ))}
              </div>
            )
          )}
        </div>
      ))}
    </div>
  );

  const renderPlan = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-gi-white text-lg font-medium mb-1">{challenge.pdcaPlan.title}</h3>
        <p className="text-gi-mist text-xs">Pre-filled from your commitments — edit as you like.</p>
      </div>
      {challenge.pdcaPlan.groups.map((g) => (
        <div key={g.quadrantId} className="rounded-lg p-4" style={{ background: '#1E293B', border: '1px solid rgba(30,41,59,0.8)' }}>
          <p className="text-gi-gold text-xs uppercase tracking-widest mb-3">{g.label}</p>
          <div className="space-y-4">
            {g.fields.map((f) => (
              <AnswerField
                key={f.id}
                label={f.label}
                value={answers[f.id]}
                onChange={(v) => setAnswer(f.id, v)}
                minLength={min}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  const renderKlp = () => {
    const unfinished = Object.entries(progress.stages)
      .filter(([, s]) => !s.complete)
      .map(([stageId]) => stageId);
    return (
      <div className="space-y-6">
        <div>
          <h3 className="text-gi-white text-lg font-medium mb-1">{challenge.keyLearningPoints.title}</h3>
          <p className="text-gi-horizon text-sm leading-relaxed">{challenge.keyLearningPoints.intro}</p>
        </div>
        {/* Whole-series recap table (final case in a series) */}
        {challenge.seriesSummary && (
          <div className="rounded-lg p-4 overflow-x-auto" style={{ background: '#0F172A', border: '1px solid rgba(245,158,11,0.25)' }}>
            <p className="text-gi-gold text-xs uppercase tracking-widest mb-3">{challenge.seriesSummary.title}</p>
            <table className="w-full text-sm">
              <thead>
                <tr>
                  {challenge.seriesSummary.columns.map((c, i) => (
                    <th key={i} className="text-gi-gold text-xs uppercase tracking-widest text-left pb-2 pr-4">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {challenge.seriesSummary.rows.map((row, ri) => (
                  <tr key={ri} style={{ borderTop: '1px solid rgba(30,41,59,0.6)' }}>
                    {row.map((cell, ci) => (
                      <td key={ci} className={`py-1.5 pr-4 align-top ${ci === 0 ? 'text-gi-horizon' : 'text-gi-white'}`}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {challenge.keyLearningPoints.fields.map((f) => (
          <div key={f.id} className="rounded-lg p-4" style={{ background: '#1E293B', border: '1px solid rgba(30,41,59,0.8)' }}>
            <AnswerField
              label={f.label + (f.optional ? ' (optional)' : '')}
              value={answers[f.id]}
              onChange={(v) => setAnswer(f.id, v)}
              minLength={f.optional ? 1 : min}
            />
          </div>
        ))}
        {!isChallengeComplete(challenge, roleId, answers) && unfinished.length > 0 && (
          <div className="rounded-lg p-4" style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)' }}>
            <p className="text-gi-gold text-xs font-semibold mb-2">
              Still to finish ({progress.answered}/{progress.total}):
            </p>
            <div className="flex flex-wrap gap-2">
              {unfinished.map((stageId) => (
                <button
                  key={stageId}
                  onClick={() => goTo(STAGE_TO_PAGE[stageId] || `${stageId}:dialogue`)}
                  className="text-xs px-3 py-1.5 rounded-full transition-all hover:opacity-80"
                  style={{ background: '#1E293B', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.3)' }}
                >
                  {PAGE_LABELS[`${stageId}:dialogue`] || PAGE_LABELS[STAGE_TO_PAGE[stageId]] || stageId}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderDone = () => (
    <div className="space-y-8">
      {/* Closing Sensei feedback — fires automatically, never blocks */}
      {feedback.closing && (
        <div
          className="rounded-lg p-5 space-y-4 text-left"
          style={{ background: '#0F172A', borderLeft: '3px solid #F59E0B' }}
        >
          <p className="text-gi-gold text-xs font-semibold uppercase tracking-widest">
            Your Genba Sensei — closing reflection
          </p>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#10B981' }}>
              What runs through this
            </p>
            <p className="text-gi-white text-sm leading-relaxed">{feedback.closing.pattern}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#10B981' }}>
              Strongest right now: {feedback.closing.strongestHabit?.habit}
            </p>
            <p className="text-gi-white text-sm leading-relaxed">{feedback.closing.strongestHabit?.why}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#10B981' }}>
              Where to grow: {feedback.closing.growthEdge?.habit}
            </p>
            <p className="text-gi-white text-sm leading-relaxed">{feedback.closing.growthEdge?.why}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#10B981' }}>
              Before your next meeting
            </p>
            <p className="text-gi-white text-sm leading-relaxed italic">{feedback.closing.closingChallenge}</p>
          </div>
        </div>
      )}

      <div className="text-center">
        <div className="w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)' }}>
          <span className="text-2xl" style={{ color: '#10B981' }}>✓</span>
        </div>
        <h3 className="text-gi-white text-xl font-light">Challenge complete</h3>
        {completedAt && (
          <p className="text-gi-mist text-xs mt-1">
            Completed {new Date(completedAt.toDate ? completedAt.toDate() : completedAt).toLocaleDateString()}
          </p>
        )}
        <p className="text-gi-horizon text-sm mt-1">Saved to your Journal.</p>
      </div>

      <div className="space-y-3">
        {challenge.closing.paragraphs.map((p, i) => (
          <p key={i} className="text-gi-horizon text-sm leading-relaxed">{p}</p>
        ))}
      </div>

      {/* The loop, drawn as a ring of habit names */}
      {challenge.closing.loop && (
        <div className="flex items-center justify-center gap-2 flex-wrap">
          {challenge.closing.loop.map((h, i) => (
            <React.Fragment key={i}>
              <span
                className="px-3 py-1.5 rounded-full text-xs font-medium"
                style={{ background: 'rgba(245,158,11,0.1)', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.3)' }}
              >
                {h}
              </span>
              {i < challenge.closing.loop.length - 1 && (
                <span className="text-gi-mist text-xs">→</span>
              )}
            </React.Fragment>
          ))}
        </div>
      )}

      {challenge.closing.final && (
        <p className="text-gi-horizon text-sm italic text-center">{challenge.closing.final}</p>
      )}
      {challenge.closing.nextInSeries && (
        <p className="text-gi-mist text-sm italic text-center">{challenge.closing.nextInSeries}</p>
      )}
      {challenge.closing.thanks && (
        <p className="text-gi-mist text-xs text-center">{challenge.closing.thanks}</p>
      )}

      {/* Page index for review — built from this challenge's own pipeline */}
      <div>
        <p className="text-gi-gold text-xs uppercase tracking-widest mb-3">Review your answers</p>
        <div className="flex flex-wrap gap-2">
          {[
            'firstTake',
            ...challenge.quadrants.flatMap((q) =>
              quadrantSubs(q).map((sub) => `${q.id}:${sub}`)
            ),
            ...(challenge.redesign ? ['redesign'] : []),
            ...(challenge.worksheets ? ['worksheets'] : []),
            ...(challenge.agreements ? ['agreements'] : []),
            'plan', 'klp',
          ].map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className="text-xs px-3 py-1.5 rounded-full transition-all hover:opacity-80"
              style={{ background: '#1E293B', color: '#94A3B8', border: '1px solid rgba(30,41,59,0.8)' }}
            >
              {pageLabel(p, challenge)}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 pt-2">
        <button
          onClick={() => { onClose(); navigate('/journal'); }}
          className="w-full bg-gi-gold text-gi-deep font-semibold py-4 rounded-gi hover:opacity-90 transition-opacity"
        >
          View in Journal →
        </button>
        <button
          onClick={onClose}
          className="w-full text-gi-horizon text-sm py-2 hover:text-gi-white transition-colors"
        >
          Return to Module
        </button>
      </div>
    </div>
  );

  const renderPage = () => {
    if (page.startsWith('intro')) return renderIntro();
    if (page === 'role') return renderRole();
    if (page === 'situation') return renderSituation();
    if (page === 'stakeholders') return renderStakeholders();
    if (page === 'meeting') return renderMeeting();
    if (page === 'genba') return renderGenba();
    if (page === 'firstTake') return renderFirstTake();
    if (page === 'sensei') return renderSensei();
    if (page === 'wheel') return renderWheel();
    if (page === 'redesign') return renderRedesign();
    if (page === 'worksheets') return renderWorksheets();
    if (page === 'agreements') return renderAgreements();
    if (page === 'plan') return renderPlan();
    if (page === 'klp') return renderKlp();
    if (page === 'done') return renderDone();
    if (page.includes(':')) {
      const [qid, sub] = page.split(':');
      return renderQuadrantPage(qid, sub);
    }
    return renderIntro();
  };

  // ── Footer navigation ───────────────────────────────────────────────────
  const nextFor = (p) => {
    const i = PRE_WHEEL.indexOf(p);
    if (i >= 0) {
      // last pre-wheel page is 'wheel' — onward only when wrap-up is unlocked
      return i === PRE_WHEEL.length - 1 ? (wrapUpUnlocked ? WRAP_UP[0] : null) : PRE_WHEEL[i + 1];
    }
    const j = WRAP_UP.indexOf(p);
    if (j >= 0) return j === WRAP_UP.length - 1 ? 'done' : WRAP_UP[j + 1];
    if (p.includes(':')) {
      const [qid, sub] = p.split(':');
      const q = challenge.quadrants.find((x) => x.id === qid);
      if (!q) return null;
      const subs = quadrantSubs(q);
      const i = subs.indexOf(sub);
      return i < subs.length - 1 ? `${qid}:${subs[i + 1]}` : 'wheel';
    }
    return null;
  };
  const backFor = (p) => {
    const i = PRE_WHEEL.indexOf(p);
    if (i > 0) return PRE_WHEEL[i - 1];
    const j = WRAP_UP.indexOf(p);
    if (j === 0) return 'wheel';
    if (j > 0) return WRAP_UP[j - 1];
    if (p.includes(':')) {
      const [qid, sub] = p.split(':');
      const q = challenge.quadrants.find((x) => x.id === qid);
      if (!q) return null;
      const subs = quadrantSubs(q);
      const i = subs.indexOf(sub);
      return i > 0 ? `${qid}:${subs[i - 1]}` : 'wheel';
    }
    return null;
  };

  const next = nextFor(page);
  const back = backFor(page);
  const isLastStep = page === 'klp';
  const canFinish = roleId && isChallengeComplete(challenge, roleId, answers);

  // Per-screen gate: every answer field on the current page must count
  // (15+ chars) before Next is enabled. Feedback pages and read-only
  // stages have no fields and pass freely; review mode is never gated.
  const fieldIdsForPage = (p) => {
    if (p === 'firstTake') return challenge.firstTake.questions.map((q) => q.id);
    if (p === 'plan') return challenge.pdcaPlan.groups.flatMap((g) => g.fields.map((f) => f.id));
    if (p === 'worksheets') {
      return (challenge.worksheets || [])
        .flatMap((sheet) => (sheet.rows || []).flatMap((r) => r.fields || (r.field ? [r.field] : [])))
        .filter((f) => f && !f.optional)
        .map((f) => f.id);
    }
    if (p === 'agreements') {
      return (challenge.agreements || [])
        .filter((row) => row.roleId !== roleId)
        .flatMap((row) => row.fields.map((f) => f.id));
    }
    if (p === 'klp') return challenge.keyLearningPoints.fields.filter((f) => !f.optional).map((f) => f.id);
    if (p.includes(':')) {
      const [qid, sub] = p.split(':');
      const quadrant = challenge.quadrants.find((q) => q.id === qid);
      if (!quadrant) return [];
      return getQuadrantFieldIds(quadrant, roleId)[sub] || [];
    }
    return [];
  };
  const pageFieldIds = fieldIdsForPage(page);
  const pageDoneCount = pageFieldIds.filter((id) => isAnswered(answers[id], min)).length;
  const canProceed = isComplete || pageFieldIds.every((id) => isAnswered(answers[id], min));

  const footerPrimary = () => {
    if (isComplete) {
      // Review mode — any page's edits save back to the same journal entry
      return (
        <button
          onClick={handleFinish}
          disabled={saving}
          className="px-8 py-3 bg-gi-gold text-gi-deep font-bold rounded-lg hover:bg-gi-gold/90 transition-colors disabled:opacity-40"
        >
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      );
    }
    if (isLastStep) {
      return (
        <button
          onClick={handleFinish}
          disabled={saving || !canFinish}
          className="px-8 py-3 bg-gi-gold text-gi-deep font-bold rounded-lg hover:bg-gi-gold/90 transition-colors disabled:opacity-40"
        >
          {saving ? 'Saving…' : canFinish ? 'Finish' : `Finish (${progress.answered}/${progress.total})`}
        </button>
      );
    }
    if (next) {
      return (
        <button
          onClick={() => goTo(next)}
          disabled={saving || !canProceed || (page === 'role' && !roleId)}
          className="px-8 py-3 bg-gi-gold text-gi-deep font-bold rounded-lg hover:bg-gi-gold/90 transition-colors disabled:opacity-40"
        >
          {saving ? 'Saving…' : 'Next →'}
        </button>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-gi-deep">
        <p className="text-gi-horizon text-sm">Loading…</p>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col bg-gi-deep">
      {/* Header */}
      <div className="p-6 border-b border-white/10 flex justify-between items-center bg-gi-deep sticky top-0 z-10 flex-shrink-0">
        <div className="flex items-center gap-4 min-w-0">
          <button
            onClick={handleSaveAndExit}
            disabled={saving}
            className="text-white/70 hover:text-white text-sm flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/20 hover:bg-white/10 transition-colors disabled:opacity-50 flex-shrink-0"
          >
            <span>←</span>
            <span>{saving ? 'Saving…' : 'Save & exit'}</span>
          </button>
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-gi-gold truncate">
              {series ? `${series.label} · ` : ''}{challenge.sectionLabel}{challenge.audienceLabel ? `: ${challenge.audienceLabel}` : ''}
            </h2>
            <p className="text-sm text-white/50 truncate">
              {pageLabel(page, challenge)}
              {role && ` · Your seat: ${role.short}`}
              {roleId && !isComplete && ` · ${progress.answered}/${progress.total}`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <button
            onClick={() => setShowResetConfirm(true)}
            className="text-white/40 hover:text-white/70 text-xs transition-colors"
          >
            Start over
          </button>
          <button onClick={handleSaveAndExit} className="text-white/70 hover:text-white text-2xl" aria-label="Close">&times;</button>
        </div>
      </div>

      {/* Scrollable content */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto w-full p-6">
          {renderPage()}
        </div>
      </div>

      {/* Footer */}
      {page !== 'done' && (
        <div className="p-6 border-t border-white/10 bg-gi-deep flex-shrink-0">
          <div className="max-w-3xl mx-auto">
            {!isComplete && pageFieldIds.length > 0 && !canProceed && (
              <p className="text-gi-mist text-xs text-right mb-2">
                Answer every field on this page to continue — {pageDoneCount}/{pageFieldIds.length} done ({min}+ characters each)
              </p>
            )}
            <div className="flex justify-between items-center gap-4">
            <button
              onClick={() => goTo(back)}
              disabled={!back || saving}
              className="px-6 py-3 rounded-lg border border-white/20 text-white hover:bg-white/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              ← Back
            </button>
              {isComplete && (
                <button
                  onClick={() => setPage('done')}
                  className="text-gi-horizon text-sm hover:text-gi-white transition-colors"
                >
                  Back to summary
                </button>
              )}
              {footerPrimary()}
            </div>
          </div>
        </div>
      )}

      {/* Start over confirmation */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 p-4">
          <div className="gi-card p-6 max-w-sm w-full">
            <h3 className="text-gi-white mb-2">Start over?</h3>
            <p className="text-gi-horizon text-sm mb-6">
              This clears your seat choice and all answers for this challenge.
              Your journal entry from any previous completion is kept.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowResetConfirm(false)} className="flex-1 py-2 text-gi-mist">Cancel</button>
              <button onClick={handleStartOver} disabled={saving} className="flex-1 py-2 bg-red-500 text-white rounded-lg disabled:opacity-50">
                {saving ? 'Resetting…' : 'Start over'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
