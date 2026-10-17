import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useProgress } from '../contexts/ProgressContext';
import { caseStudies, MODULE_ORDER, MODULE_LABELS } from '../data/caseStudies';
import {
  markModuleStarted,
  saveCaseStudyReflection,
  getCaseStudyReflection,
  markModuleCompleted,
  saveJournalEntryWithReflection,
  saveActReflection,
  getActReflections,
} from '../services/firestoreService';
import CaseStudyScene from '../components/CaseStudyScene';
import ReflectionPanel from '../components/ReflectionPanel';
import ActReflectionModal from '../components/ActReflectionModal';

// ── Module lock helper ──────────────────────────────────────────────────────
function isModuleAccessible(moduleId, progress) {
  if (moduleId === 'introduction') return true;
  const idx = MODULE_ORDER.indexOf(moduleId);
  if (idx <= 0) return true;
  const prev = MODULE_ORDER[idx - 1];
  return progress?.[prev]?.completed === true;
}

// ── Thin amber progress bar ─────────────────────────────────────────────────
function ProgressBar({ current, total }) {
  const pct = total > 1 ? ((current - 1) / (total - 1)) * 100 : 100;
  return (
    <div className="h-0.5 w-full bg-gi-slate flex-shrink-0">
      <div
        className="h-full bg-gi-gold transition-all duration-500"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

// ── Coming Soon ─────────────────────────────────────────────────────────────
function ComingSoon({ moduleLabel, onBack }) {
  return (
    <div className="min-h-screen bg-gi-deep/70 flex flex-col items-center justify-center px-6 text-center">
      <div className="text-5xl mb-6">🔒</div>
      <h2 className="text-2xl font-light text-gi-white mb-3 tracking-wide">{moduleLabel}</h2>
      <p className="text-gi-horizon text-sm leading-relaxed max-w-xs mb-8">
        This chapter isn't available yet. Complete earlier modules as your course progresses.
      </p>
      <button onClick={onBack} className="bg-gi-gold text-gi-deep font-semibold px-8 py-3 rounded-gi hover:opacity-90 transition-opacity">
        ← Back
      </button>
    </div>
  );
}

// ── Locked Module ──────────────────────────────────────────────────────────
function LockedModule({ moduleLabel, prevLabel, onBack }) {
  return (
    <div className="min-h-screen bg-gi-deep/70 flex flex-col items-center justify-center px-6 text-center">
      <div className="text-5xl mb-6">🔒</div>
      <h2 className="text-2xl font-light text-gi-white mb-3 tracking-wide">{moduleLabel}</h2>
      <p className="text-gi-horizon text-sm leading-relaxed max-w-xs mb-8">
        Complete the <span className="text-gi-gold">{prevLabel}</span> chapter first to unlock this one.
      </p>
      <button onClick={onBack} className="bg-gi-gold text-gi-deep font-semibold px-8 py-3 rounded-gi hover:opacity-90 transition-opacity">
        ← Back to home
      </button>
    </div>
  );
}

// ── Main CaseStudyPage ───────────────────────────────────────────────────────
export default function CaseStudyPage() {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { progress, setProgress } = useProgress();
  const threadRef = useRef(null);

  const [visibleCount, setVisibleCount] = useState(1);
  const [showReflection, setShowReflection] = useState(false);
  const [showChecklist, setShowChecklist] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(true);
  const [isReviewMode, setIsReviewMode] = useState(false);
  // completedView: 'summary' | 'story' | 'reflection'
  const [completedView, setCompletedView] = useState('summary');
  const [showReflectionSummary, setShowReflectionSummary] = useState(false);
  const [reviewMode, setReviewMode] = useState('story'); // 'story' | 'reflection' | 'insights'
  const [savedReflection, setSavedReflection] = useState(null);
  // Per-act reflections (Leading Self and future modules)
  const [showActModal, setShowActModal] = useState(false);
  const [pendingActNumber, setPendingActNumber] = useState(null);
  const [savedActReflections, setSavedActReflections] = useState({});

  const study = caseStudies[moduleId];

  // Load course progress + mark started
  useEffect(() => {
    const load = async () => {
      if (!currentUser) return;
      try {
        // Check if this is a completed module
        const isCompleted = progress?.[moduleId]?.completed === true;
        setIsReviewMode(isCompleted);
        
        // Load saved reflection if completed
        if (isCompleted) {
          const reflection = await getCaseStudyReflection(currentUser.uid, moduleId);
          setSavedReflection(reflection);
        }

        // Load per-act reflections for modules that have them
        if (study && study.perActReflections) {
          const actRefs = await getActReflections(currentUser.uid, moduleId);
          setSavedActReflections(actRefs);
        }
        
        if (study && !study.comingSoon && !progress?.[moduleId]?.started) {
          await markModuleStarted(currentUser.uid, moduleId);
        }
      } catch (err) {
        console.error('Error loading progress:', err);
      } finally {
        setLoadingProgress(false);
      }
    };
    load();
  }, [currentUser, moduleId, progress]);

  // Update review mode when progress changes (to handle real-time updates)
  useEffect(() => {
    const isCompleted = progress?.[moduleId]?.completed === true;
    setIsReviewMode(isCompleted);
    
    if (isCompleted && !savedReflection) {
      // Load saved reflection if we don't have it yet
      getCaseStudyReflection(currentUser.uid, moduleId).then(reflection => {
        if (reflection) {
          setSavedReflection(reflection);
        }
      });
    }
  }, [progress, moduleId]);

  // Declare scenes early to avoid initialization error
  const scenes = study?.scenes || [];
  const totalScenes = scenes.length;

  // Scroll to bottom when new scene appears
  useEffect(() => {
    if (threadRef.current) {
      // Use scrollIntoView for more reliable scrolling
      const scrollToBottom = () => {
        const element = threadRef.current;
        element.scrollTo({
          top: element.scrollHeight,
          left: 0,
          behavior: 'smooth'
        });
      };
      
      // Small delay to ensure content is rendered
      setTimeout(scrollToBottom, 100);
    }
  }, [visibleCount]);

  // In review mode, show all scenes at once
  useEffect(() => {
    if (isReviewMode && scenes.length > 0) {
      setVisibleCount(scenes.length);
    }
  }, [isReviewMode, scenes]);

  if (loadingProgress) {
    return (
      <div className="min-h-screen bg-gi-deep/70 flex items-center justify-center">
        <div className="text-gi-horizon text-sm">Loading…</div>
      </div>
    );
  }

  if (!study) {
    return (
      <div className="min-h-screen bg-transparent flex flex-col items-center justify-center px-6 text-center">
        <p className="text-gi-horizon mb-4">Module not found.</p>
        <button onClick={() => navigate('/home')} className="text-gi-gold text-sm">← Back to home</button>
      </div>
    );
  }

  if (!isModuleAccessible(moduleId, progress)) {
    const idx = MODULE_ORDER.indexOf(moduleId);
    const prevLabel = MODULE_LABELS[MODULE_ORDER[idx - 1]] || 'previous';
    return <LockedModule moduleLabel={study.moduleLabel} prevLabel={prevLabel} onBack={() => navigate('/home')} />;
  }

  if (study.comingSoon) {
    return <ComingSoon moduleLabel={study.moduleLabel} onBack={() => navigate('/home')} />;
  }

  const isOnLastScene = visibleCount >= totalScenes;
  const isCompleted = progress?.[moduleId]?.completed === true;
  const completionDate = progress?.[moduleId]?.completedAt;

  const scrollToBottom = () => {
    if (threadRef.current) {
      setTimeout(() => {
        threadRef.current.scrollTo({
          top: threadRef.current.scrollHeight,
          left: 0,
          behavior: 'smooth'
        });
      }, 50);
    }
  };

  const handleContinue = () => {
    if (isOnLastScene) {
      setShowReflection(true);
      return;
    }

    // Check if the NEXT scene to reveal is a new main act (actNumber > 1)
    // If so, show the per-act reflection modal before advancing
    const nextScene = scenes[visibleCount]; // visibleCount = count currently shown; scenes[visibleCount] = next to show
    if (
      study?.perActReflections &&
      nextScene?.actNumber &&
      nextScene.actNumber > 1
    ) {
      setPendingActNumber(nextScene.actNumber - 1); // reflect on the act we just finished
      setShowActModal(true);
      return;
    }

    setVisibleCount(c => Math.min(c + 1, totalScenes));
    scrollToBottom();
  };

  const handleActReflectionSave = async (answers) => {
    if (!pendingActNumber || !study?.perActReflections) return;
    const actData = study.perActReflections.find(a => a.actNumber === pendingActNumber);
    if (!actData) {
      handleActReflectionSkip();
      return;
    }
    try {
      await saveActReflection(
        currentUser.uid,
        moduleId,
        actData.actNumber,
        actData.actTitle,
        actData.habitFocus,
        answers
      );
      setSavedActReflections(prev => ({ ...prev, [pendingActNumber]: { reflectionAnswers: answers } }));
    } catch (err) {
      console.error('Error saving act reflection:', err);
    }
    setShowActModal(false);
    setPendingActNumber(null);
    setVisibleCount(c => Math.min(c + 1, totalScenes));
    scrollToBottom();
  };

  const handleActReflectionSkip = () => {
    setShowActModal(false);
    setPendingActNumber(null);
    setVisibleCount(c => Math.min(c + 1, totalScenes));
    scrollToBottom();
  };

  // Closes the act reflection modal WITHOUT advancing — student goes back to reading
  const handleActReflectionDismiss = () => {
    setShowActModal(false);
    setPendingActNumber(null);
    // visibleCount stays the same; student must re-tap Continue to trigger the modal again
  };

  const handleReflectionSave = async (answers) => {
    try {
      // Save reflection to reflections collection
      await saveCaseStudyReflection(currentUser.uid, moduleId, answers);
      
      // Also save as journal entry for journal visibility
      await saveJournalEntryWithReflection(currentUser.uid, moduleId, {
        type: 'case-study-reflection',
        title: `${MODULE_LABELS[moduleId]} Reflection`,
        content: answers.map((answer, i) =>
          `Q${i + 1}: ${study.reflectionQuestions[i]}\n\nA${i + 1}: ${answer.answer}`
        ).join('\n\n'),
        reflectionAnswers: answers,
        moduleLabel: MODULE_LABELS[moduleId],
      });
      
      // Mark module as completed after saving reflection
      await markModuleCompleted(currentUser.uid, moduleId);
      
      // Update local progress state
      setProgress(prev => ({
        ...prev,
        [moduleId]: {
          ...prev?.[moduleId],
          completed: true,
          completedAt: new Date().toISOString()
        }
      }));
      
      // Update review mode state
      setIsReviewMode(true);
      setSavedReflection({ reflectionAnswers: answers });
    } catch (err) {
      console.error('Error saving reflection:', err);
    }
    // Show completion checklist before navigating to journal
    setShowReflection(false);
    setShowChecklist(true);
  };

  if (showReflection) {
    return (
      <ReflectionPanel
        questions={study.reflectionQuestions}
        onSave={handleReflectionSave}
        onBack={() => setShowReflection(false)}
      />
    );
  }

  if (showChecklist) {
    const entryType = study.journalEntryType || 'genba-moment';
    const checklistItems = [
      {
        label: 'Complete onboarding',
        done: true,
      },
      {
        label: `Read ${study.moduleLabel} case study and answer reflection questions`,
        done: true,
      },
      {
        label: 'Record a Genba Ikigai Moment and set your baseline scores',
        done: false,
        cta: 'Record now →',
        ctaAction: () => navigate(`/journal?newEntry=true&type=${entryType}&module=${moduleId}`),
      },
      {
        label: 'Complete the knowledge check quiz',
        done: false,
        cta: 'Open quiz ↗',
        ctaAction: () => window.open('https://genbaacademy.com/quiz', '_blank'),
      },
    ];

    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center px-6"
        style={{ background: '#0e1c28' }}
      >
        <div
          className="w-full flex flex-col"
          style={{ maxWidth: '560px', background: '#1C2B3A', borderRadius: '16px', overflow: 'hidden' }}
        >
          {/* Header */}
          <div className="px-6 pt-8 pb-5" style={{ borderBottom: '1px solid rgba(46,65,86,0.6)' }}>
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">🎯</span>
              <h2 className="text-xl font-light text-gi-white tracking-wide">
                Week 1 — Completion Checklist
              </h2>
            </div>
            <p className="text-gi-horizon text-sm leading-relaxed">
              Your workbook has four activities for this module. Here's where you are.
            </p>
          </div>

          {/* Checklist items */}
          <div className="flex flex-col gap-0 px-6 py-5">
            {checklistItems.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start gap-4 py-4"
                style={{ borderBottom: idx < checklistItems.length - 1 ? '1px solid rgba(46,65,86,0.4)' : 'none' }}
              >
                {/* Checkbox */}
                <div
                  className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center mt-0.5"
                  style={{
                    background: item.done ? 'rgba(74,179,160,0.15)' : 'rgba(74,100,120,0.2)',
                    border: `2px solid ${item.done ? '#4AB3A0' : 'rgba(74,100,120,0.5)'}`,
                  }}
                >
                  {item.done && (
                    <span style={{ color: '#4AB3A0', fontSize: '11px', fontWeight: 700 }}>✓</span>
                  )}
                </div>

                {/* Label + CTA */}
                <div className="flex-1 min-w-0">
                  <p
                    className="text-sm leading-snug"
                    style={{ color: item.done ? '#7A9BB0' : '#E8EFF5' }}
                  >
                    {item.label}
                  </p>
                  {!item.done && item.cta && (
                    <button
                      onClick={item.ctaAction}
                      className="mt-2 text-xs font-medium transition-opacity hover:opacity-80"
                      style={{ color: '#FFD559' }}
                    >
                      {item.cta}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="px-6 pb-6 flex flex-col gap-3">
            <button
              onClick={() => navigate(`/journal?newEntry=true&type=${entryType}&module=${moduleId}`)}
              className="w-full bg-gi-gold text-gi-deep font-semibold py-4 rounded-gi hover:opacity-90 transition-opacity"
            >
              Record Genba Moment →
            </button>
            <button
              onClick={() => navigate('/home')}
              className="w-full text-gi-horizon text-sm py-2 hover:text-gi-white transition-colors"
            >
              Back to home
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Reflection Summary Modal ─────────────────────────────────────────────────────
  if (showReflectionSummary) {
    return (
      <div className="fixed inset-0 z-50 bg-gi-deep/95 flex flex-col">
        <div className="px-6 py-6 border-b border-gi-slate">
          <button
            onClick={() => setShowReflectionSummary(false)}
            className="text-gi-horizon text-sm mb-4 flex items-center gap-2 hover:text-gi-white transition-colors"
          >
            ← Back to review
          </button>
          <h2 className="text-2xl font-light text-gi-white tracking-wide">
            Your Reflection
          </h2>
          <p className="text-gi-horizon text-sm mt-1">
            {study.moduleLabel} • {completionDate ? `Completed ${new Date(completionDate.toDate ? completionDate.toDate() : completionDate).toLocaleDateString()}` : 'Completed'}
          </p>
        </div>

        <div className="flex-1 px-6 py-6 overflow-y-auto">
          <div className="max-w-2xl mx-auto">
            <div
              className="rounded-gi p-5 mb-6"
              style={{ background: 'rgba(255,213,89,0.06)', border: '1px solid rgba(255,213,89,0.15)' }}
            >
              <p className="text-gi-gold text-xs uppercase tracking-widest mb-3">Journal Prompt</p>
              <p className="text-gi-horizon text-sm leading-relaxed italic">{study.journalPrompt}</p>
            </div>

            <div className="mb-6">
              <p className="text-gi-white text-sm font-medium mb-3">Your Responses</p>
              <div className="space-y-4">
                {study.reflectionQuestions.map((question, i) => {
                  const answer = savedReflection?.reflectionAnswers?.[i]?.answer;
                  return (
                    <div key={i} className="gi-card-translucent p-4">
                      <p className="text-gi-white text-sm font-medium mb-2">{question}</p>
                      <div className="text-gi-horizon text-sm italic">
                        {answer ? (
                          <p>"{answer}"</p>
                        ) : (
                          <div>
                            <p className="text-gi-slate">No answer recorded</p>
                            <p className="text-xs mt-1">Complete the reflection to see your response here</p>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button
                onClick={() => navigate(`/journal?newEntry=true&type=case-study-reflection&module=${moduleId}`)}
                className="w-full bg-gi-gold text-gi-deep font-semibold py-4 rounded-gi hover:opacity-90 transition-opacity"
              >
                Update Your Reflection →
              </button>
              <button
                onClick={() => navigate('/journal')}
                className="w-full text-gi-horizon text-sm py-2 hover:text-gi-white transition-colors"
              >
                View in Journal →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Module Complete Summary (shown by default when already completed) ────────
  if (isCompleted && completedView === 'summary') {
    const completedDateStr = completionDate
      ? new Date(completionDate.toDate ? completionDate.toDate() : completionDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
      : null;

    return (
      <div className="min-h-screen bg-transparent flex flex-col">
        {/* Header */}
        <div
          className="px-5 py-4 flex items-center gap-3 flex-shrink-0"
          style={{ borderBottom: '1px solid rgba(46,65,86,0.8)', background: '#1C2B3A' }}
        >
          <button
            onClick={() => navigate('/home')}
            className="text-gi-horizon hover:text-gi-white transition-colors text-lg w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gi-slate"
          >
            ←
          </button>
          <div className="flex-1">
            <p className="text-gi-white font-medium text-sm">{study.title}</p>
            <p className="text-gi-horizon text-xs">{study.moduleLabel}</p>
          </div>
          <div
            className="flex items-center gap-1.5 px-3 py-1 rounded-full"
            style={{ background: 'rgba(74,179,160,0.15)', border: '1px solid rgba(74,179,160,0.3)' }}
          >
            <span style={{ color: '#4AB3A0', fontSize: '10px', fontWeight: 700 }}>✓</span>
            <span className="text-xs font-medium" style={{ color: '#4AB3A0' }}>Complete</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6">
          <div className="max-w-2xl mx-auto">

            {/* Completion badge */}
            <div
              className="rounded-gi p-5 mb-5 flex items-center gap-4"
              style={{ background: 'rgba(74,179,160,0.08)', border: '1px solid rgba(74,179,160,0.2)' }}
            >
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(74,179,160,0.2)' }}
              >
                <span className="text-2xl">✓</span>
              </div>
              <div>
                <p className="text-gi-white font-medium text-base">{study.moduleLabel} — Complete</p>
                {completedDateStr && (
                  <p className="text-gi-horizon text-sm mt-0.5">Completed {completedDateStr}</p>
                )}
              </div>
            </div>

            {/* Per-act reflections (if applicable) */}
            {study.perActReflections && study.perActReflections.length > 0 && (
              <div className="mb-5">
                <p className="text-gi-gold text-xs uppercase tracking-widest mb-3">Act Reflections</p>
                <div className="flex flex-col gap-3">
                  {study.perActReflections.map((act) => {
                    const saved = savedActReflections?.[act.actNumber];
                    return (
                      <div
                        key={act.actNumber}
                        className="rounded-gi p-4"
                        style={{ background: '#1C2B3A', border: '1px solid rgba(46,65,86,0.8)' }}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <p className="text-gi-white text-sm font-medium">Act {act.actNumber} — {act.actTitle}</p>
                            <p className="text-gi-horizon text-xs mt-0.5">{act.habitFocus}</p>
                          </div>
                          {saved ? (
                            <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(74,179,160,0.15)', color: '#4AB3A0', border: '1px solid rgba(74,179,160,0.3)' }}>✓ Reflected</span>
                          ) : (
                            <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(74,100,120,0.2)', color: '#7A9BB0', border: '1px solid rgba(74,100,120,0.3)' }}>Skipped</span>
                          )}
                        </div>
                        {saved?.reflectionAnswers && (
                          <div className="mt-3 flex flex-col gap-2">
                            {act.questions.map((q, qi) => {
                              const ans = saved.reflectionAnswers[qi];
                              return ans ? (
                                <div key={qi} className="text-xs" style={{ borderLeft: '2px solid rgba(74,179,160,0.3)', paddingLeft: '8px' }}>
                                  <p className="text-gi-mist mb-0.5">{q.question}</p>
                                  <p className="text-gi-white italic">"{ans}"</p>
                                </div>
                              ) : null;
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* End-of-module reflection */}
            <div className="mb-5">
              <p className="text-gi-gold text-xs uppercase tracking-widest mb-3">Your Module Reflection</p>
              {savedReflection?.reflectionAnswers ? (
                <div className="flex flex-col gap-3">
                  {study.reflectionQuestions.map((question, i) => {
                    const answer = savedReflection.reflectionAnswers[i]?.answer;
                    return (
                      <div
                        key={i}
                        className="rounded-gi p-4"
                        style={{ background: '#1C2B3A', border: '1px solid rgba(46,65,86,0.8)' }}
                      >
                        <p className="text-gi-mist text-xs mb-2 leading-snug">{question}</p>
                        {answer ? (
                          <p className="text-gi-white text-sm italic">"{answer}"</p>
                        ) : (
                          <p className="text-gi-slate text-xs">No answer recorded</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div
                  className="rounded-gi p-4 text-center"
                  style={{ background: '#1C2B3A', border: '1px solid rgba(46,65,86,0.8)' }}
                >
                  <p className="text-gi-mist text-sm">No reflection saved yet.</p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3">
              <button
                onClick={() => {
                  setCompletedView('story');
                  setVisibleCount(scenes.length);
                }}
                className="w-full py-4 rounded-gi font-semibold text-base transition-opacity hover:opacity-90"
                style={{ background: '#253545', color: '#E8EFF5', border: '1px solid rgba(74,100,120,0.5)' }}
              >
                Re-read the Story
              </button>
              <button
                onClick={() => {
                  setShowReflection(true);
                }}
                className="w-full py-4 rounded-gi font-semibold text-base transition-opacity hover:opacity-90"
                style={{ background: 'rgba(255,213,89,0.1)', color: '#FFD559', border: '1px solid rgba(255,213,89,0.3)' }}
              >
                Redo Reflection
              </button>
              <button
                onClick={() => navigate('/journal')}
                className="w-full text-gi-horizon text-sm py-2 hover:text-gi-white transition-colors"
              >
                View in Journal →
              </button>
              <button
                onClick={() => navigate('/home')}
                className="w-full text-gi-mist text-xs py-2 hover:text-gi-horizon transition-colors"
              >
                ← Back to Home
              </button>
            </div>

          </div>
        </div>
      </div>
    );
  }

  // ── Per-act reflection modal (between acts) ─────────────────────────────────
  if (showActModal && pendingActNumber && study?.perActReflections) {
    const actData = study.perActReflections.find(a => a.actNumber === pendingActNumber);
    if (actData) {
      return (
        <ActReflectionModal
          actReflection={actData}
          moduleId={moduleId}
          onSave={handleActReflectionSave}
          onSkip={handleActReflectionSkip}
          onDismiss={handleActReflectionDismiss}
        />
      );
    }
  }

  // ── Reading view — floating chat panel on wide screens ─────────────────────
  return (
    /*
     * Outer: full-screen dark canvas (visible on wide screens as letterbox)
     * Inner: max-w-2xl centered chat "window" — looks like a floating phone on desktop
     */
    <div
      className="min-h-screen flex flex-col items-center"
      style={{ background: '#0e1c28' }}
    >
      {/* Progress bar — full width of the page */}
      <div className="w-full flex-shrink-0">
        <ProgressBar current={visibleCount} total={totalScenes} />
      </div>

      {/* Review Mode Header */}
      {isReviewMode && (
        <div
          className="w-full flex-shrink-0 px-4 py-3"
          style={{ background: 'linear-gradient(90deg, rgba(74,179,160,0.1) 0%, rgba(74,179,160,0.05) 100%)', borderBottom: '1px solid rgba(74,179,160,0.2)' }}
        >
          <div className="max-w-2xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(74,179,160,0.2)', color: '#4AB3A0' }}>
                <span className="text-sm font-bold">✓</span>
              </div>
              <div>
                <p className="text-gi-white text-sm font-medium">COMPLETED</p>
                <p className="text-gi-mist text-xs">
                  {completionDate ? `Completed ${new Date(completionDate.toDate ? completionDate.toDate() : completionDate).toLocaleDateString()}` : 'Completed'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setReviewMode('story')}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                  reviewMode === 'story' 
                    ? 'bg-gi-gold text-gi-deep' 
                    : 'bg-gi-slate text-gi-horizon hover:text-gi-white'
                }`}
              >
                Story
              </button>
              <button
                onClick={() => setShowReflectionSummary(true)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                  reviewMode === 'reflection' 
                    ? 'bg-gi-gold text-gi-deep' 
                    : 'bg-gi-slate text-gi-horizon hover:text-gi-white'
                }`}
              >
                Reflection
              </button>
              <button
                onClick={() => navigate('/journal')}
                className="px-3 py-1 rounded-full text-xs font-medium bg-gi-slate text-gi-horizon hover:text-gi-white transition-all"
              >
                View Journal →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Centered chat window */}
      <div
        className="flex flex-col w-full"
        style={{
          maxWidth: '680px',
          flex: 1,
          minHeight: 0,
          background: '#1C2B3A',
          /* Subtle side shadows to make it "float" on desktop */
          boxShadow: '0 0 80px rgba(0,0,0,0.6)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 flex-shrink-0"
          style={{ borderBottom: '1px solid rgba(46,65,86,0.8)' }}
        >
          <div className="flex items-center gap-3">
            <button
              onClick={() => isCompleted ? setCompletedView('summary') : navigate('/home')}
              className="text-gi-horizon hover:text-gi-white transition-colors text-lg leading-none w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gi-slate"
              aria-label="Back"
            >
              ←
            </button>
            <div>
              <p className="text-gi-white font-medium text-sm leading-tight">{study.title}</p>
              <p className="text-gi-horizon text-xs">{study.moduleLabel}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-gi-mist text-xs">
              {isReviewMode ? 'Review Mode' : `Scene ${visibleCount} of ${totalScenes}`}
            </p>
            {/* Mini progress dots */}
            <div className="flex gap-1 mt-1 justify-end">
              {isReviewMode ? (
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ background: '#4AB3A0' }} />
                  <span className="text-xs text-gi-mist">All scenes visible</span>
                </div>
              ) : (
                Array.from({ length: Math.min(totalScenes, 13) }).map((_, i) => (
                  <div
                    key={i}
                    className="rounded-full transition-all duration-300"
                    style={{
                      width: i < visibleCount ? 6 : 4,
                      height: 4,
                      background: i < visibleCount ? '#FFD559' : '#4A6478',
                      opacity: i < visibleCount ? 1 : 0.4,
                    }}
                  />
                ))
              )}
            </div>
          </div>
        </div>

        {/* Conversation thread — scrollable */}
        <div
          ref={threadRef}
          className="flex-1 overflow-y-auto"
          style={{ paddingBottom: '8px', paddingTop: '12px' }}
        >
          {scenes.slice(0, visibleCount).map((scene, i) => (
            <CaseStudyScene
              key={i}
              scene={scene}
              isNew={i === visibleCount - 1}
            />
          ))}

          {/* PDCA card — appears after the last scene */}
          {isOnLastScene && (
            <div
              className="mx-4 my-5 rounded-gi p-5"
              style={{
                background: 'rgba(255,213,89,0.06)',
                border: '1px solid rgba(255,213,89,0.2)',
                animation: 'fadeIn 0.5s ease',
              }}
            >
              <p
                className="text-xs font-semibold uppercase tracking-widest mb-3"
                style={{ color: '#FFD559', letterSpacing: '0.12em' }}
              >
                PDCA — Your Next Step
              </p>
              <div className="flex flex-col gap-3">
                {[
                  { letter: 'P', label: 'Plan', prompt: 'What one leadership behaviour will you change this week?' },
                  { letter: 'D', label: 'Do', prompt: 'When and where will you practise it?' },
                  { letter: 'C', label: 'Check', prompt: 'How will you know if it worked?' },
                  { letter: 'A', label: 'Act', prompt: 'What will you do differently if it didn\'t work?' },
                ].map(({ letter, label, prompt }) => (
                  <div key={letter} className="flex items-start gap-3">
                    <div
                      className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                      style={{ background: 'rgba(255,213,89,0.15)', color: '#FFD559' }}
                    >
                      {letter}
                    </div>
                    <div>
                      <p className="text-gi-white text-xs font-semibold mb-0.5">{label}</p>
                      <p className="text-gi-horizon text-xs leading-snug">{prompt}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-gi-mist text-xs mt-4 italic">
                You can record your answers as a Genba Moment in your journal.
              </p>
            </div>
          )}

          {/* Breathing room so last bubble isn't hidden by sticky button */}
          <div style={{ height: '80px' }} />
        </div>

        {/* Sticky Continue / Reflect button */}
        <div
          className="px-5 pb-6 pt-3 flex-shrink-0"
          style={{
            borderTop: '1px solid rgba(46,65,86,0.6)',
            background: '#1C2B3A',
            position: 'sticky',
            bottom: 0,
          }}
        >
          {isReviewMode ? (
            <div className="flex flex-col gap-3">
              <button
                onClick={() => setCompletedView('summary')}
                className="w-full bg-gi-gold text-gi-deep font-semibold py-4 rounded-gi hover:opacity-90 transition-opacity flex items-center justify-center gap-2 text-base"
              >
                <span>← Back to Summary</span>
              </button>
              <button
                onClick={() => navigate('/journal')}
                className="w-full text-gi-horizon text-sm py-2 hover:text-gi-white transition-colors"
              >
                View All Journal Entries →
              </button>
              <button
                onClick={() => navigate('/home')}
                className="w-full text-gi-mist text-xs py-2 hover:text-gi-horizon transition-colors"
              >
                ← Back to Home
              </button>
            </div>
          ) : (
            <>
              <button
                onClick={handleContinue}
                className="w-full bg-gi-gold text-gi-deep font-semibold py-4 rounded-gi hover:opacity-90 transition-opacity flex items-center justify-center gap-2 text-base"
              >
                {isOnLastScene ? (
                  <>Reflect <span className="text-lg">→</span></>
                ) : (
                  <>Continue <span className="text-sm opacity-70">→</span></>
                )}
              </button>
              {isOnLastScene && (
                <p className="text-gi-mist text-xs text-center mt-2">
                  You've reached the end of this chapter.
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
