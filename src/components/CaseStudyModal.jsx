import React, { useState, useRef, useEffect } from 'react';
import { saveCaseStudyReflection, saveJournalEntryWithReflection } from '../services/firestoreService';
import { useAuth } from '../contexts/AuthContext';
import SceneBlock from './SceneBlock';

function splitIntoActs(scenes) {
  const acts = [];
  let current = null;
  for (const scene of scenes) {
    if (scene.type === 'act') {
      if (current) acts.push(current);
      current = { header: scene, scenes: [] };
    } else if (current) {
      current.scenes.push(scene);
    } else {
      current = { header: null, scenes: [scene] };
    }
  }
  if (current) acts.push(current);
  return acts;
}

function CaseStudyModal({ study, moduleId, onClose, onComplete, savedAnswers = {} }) {
  const { currentUser } = useAuth();
  const [showReflection, setShowReflection] = useState(false);
  const [answers, setAnswers] = useState(savedAnswers);
  const [isSaving, setIsSaving] = useState(false);
  const [currentActIndex, setCurrentActIndex] = useState(0);
  const scrollRef = useRef(null);
  const firstSave = useRef(true);

  const scenes = study?.scenes || [];
  const questions = study?.reflectionQuestions || [];
  const acts = splitIntoActs(scenes);
  const isLastAct = currentActIndex === acts.length - 1;
  const currentAct = acts[currentActIndex];

  const answeredCount = questions.filter((_, idx) => answers[idx]?.trim()?.length > 0).length;
  const allAnswered = answeredCount === questions.length;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentActIndex]);

  // Load any unsaved draft answers on mount
  useEffect(() => {
    if (!currentUser?.uid || !moduleId) return;
    try {
      const draft = localStorage.getItem(`gi-draft-cs-${currentUser.uid}-${moduleId}`);
      if (draft) {
        const parsed = JSON.parse(draft);
        if (Object.values(parsed).some(v => v?.trim?.())) {
          setAnswers(parsed);
        }
      }
    } catch (e) {
      console.error('Error loading case study draft:', e);
    }
  }, [currentUser, moduleId]);

  // Auto-save answers to localStorage with a debounce
  useEffect(() => {
    if (!currentUser?.uid || !moduleId) return;
    if (firstSave.current) {
      firstSave.current = false;
      return;
    }
    const timer = setTimeout(() => {
      localStorage.setItem(`gi-draft-cs-${currentUser.uid}-${moduleId}`, JSON.stringify(answers));
    }, 1500);
    return () => clearTimeout(timer);
  }, [currentUser, moduleId, answers]);

  const handleNextAct = () => {
    if (!isLastAct) setCurrentActIndex(i => i + 1);
    else setShowReflection(true);
  };

  const handleBack = async () => {
    const hasAnswered = Object.values(answers).some(v => v?.trim?.().length > 0);
    const hasChanged = JSON.stringify(answers) !== JSON.stringify(savedAnswers);
    if (hasAnswered && hasChanged) {
      setIsSaving(true);
      try {
        await saveCaseStudyReflection(currentUser.uid, moduleId, answers);
        localStorage.removeItem(`gi-draft-cs-${currentUser.uid}-${moduleId}`);
      } catch (error) {
        console.error("Error saving progress:", error);
        alert("Failed to save progress. Please try again.");
        setIsSaving(false);
        return;
      }
      setIsSaving(false);
    }
    onClose();
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveCaseStudyReflection(currentUser.uid, moduleId, answers);

      // Also create a journal entry so it appears in the Learning Dashboard journal
      const content = answers
        ? Object.entries(answers)
            .map(([idx, value]) => `Q${parseInt(idx, 10) + 1}: ${value}`)
            .join('\n\n')
        : '';
      await saveJournalEntryWithReflection(currentUser.uid, moduleId, {
        type: 'case-study-reflection',
        title: study?.title || 'Case Study Reflection',
        moduleId,
        reflectionAnswers: answers,
        content,
      });

      onComplete();
      localStorage.removeItem(`gi-draft-cs-${currentUser.uid}-${moduleId}`);
      onClose();
    } catch (error) {
      console.error("Error saving reflection:", error);
      alert("Failed to save. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col bg-gi-deep">
      {/* Header */}
      <div className="p-6 border-b border-white/10 flex justify-between items-center bg-gi-deep sticky top-0 z-10 flex-shrink-0">
        <div className="flex items-center gap-4">
          <button
            onClick={handleBack}
            disabled={isSaving}
            className="text-white/70 hover:text-white text-sm flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/20 hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>←</span>
            <span>{isSaving ? 'Saving...' : 'Save & Return to Module'}</span>
          </button>
          <div>
            <h2 className="text-xl font-bold text-gi-gold">{study.title}</h2>
            <p className="text-sm text-white/50">
              {showReflection ? 'Reflection Questions' : acts.length > 0 ? `${currentActIndex + 1} of ${acts.length} acts` : study.subtitle}
            </p>
          </div>
        </div>
        <button onClick={onClose} className="text-white/70 hover:text-white text-2xl" aria-label="Close">&times;</button>
      </div>

      {/* Scrollable Content */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto w-full p-6">
          {!showReflection ? (
            <div className="space-y-4">
              {/* Act header */}
              {currentAct?.header && (
                <div className="text-center mb-8 mt-4">
                  <h2 className="text-3xl font-bold text-gi-gold mb-2">
                    {currentAct.header.label}
                  </h2>
                  {currentAct.header.actNumber && (
                    <p className="text-gi-horizon text-sm">Week {currentAct.header.actNumber}</p>
                  )}
                </div>
              )}
              {/* Act scenes */}
              {currentAct?.scenes.map((scene, i) => (
                <SceneBlock key={i} scene={scene} />
              ))}
            </div>
          ) : (
            <div className="space-y-8">
              <div>
                <h3 className="text-2xl font-bold text-gi-white">Reflection Questions</h3>
                <p className="text-sm mt-1" style={{ color: allAnswered ? '#10B981' : '#F59E0B' }}>
                  {answeredCount}/{questions.length} answered — all required to complete
                </p>
              </div>
              {questions.map((q, idx) => (
                <div key={idx} className="space-y-3">
                  <label className="block text-gi-white/90 font-medium">{q}</label>
                  <textarea
                    className="w-full bg-gi-slate border border-white/10 rounded-lg p-4 text-white focus:ring-2 focus:ring-gi-gold outline-none"
                    rows="3"
                    placeholder="Type your reflections here..."
                    value={answers[idx] || ''}
                    onChange={(e) => setAnswers({ ...answers, [idx]: e.target.value })}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="p-6 border-t border-white/10 bg-gi-deep flex-shrink-0">
        <div className="max-w-4xl mx-auto flex justify-between items-center gap-4">
          {!showReflection ? (
            <>
              <button
                onClick={() => currentActIndex > 0 && setCurrentActIndex(i => i - 1)}
                disabled={currentActIndex === 0}
                className="px-6 py-3 rounded-lg border border-white/20 text-white hover:bg-white/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                ← Previous
              </button>
              {/* Act progress dots */}
              <div className="flex gap-2">
                {acts.map((_, i) => (
                  <div
                    key={i}
                    className="w-2 h-2 rounded-full transition-all"
                    style={{ background: i === currentActIndex ? '#F59E0B' : i < currentActIndex ? '#10B981' : '#1E293B' }}
                  />
                ))}
              </div>
              <button
                onClick={handleNextAct}
                className="px-8 py-3 bg-gi-gold text-gi-deep font-bold rounded-lg hover:bg-gi-gold/90 transition-colors"
              >
                {isLastAct ? 'Reflect →' : 'Next Act →'}
              </button>
            </>
          ) : (
            <div className="flex gap-4 w-full">
              <button
                onClick={() => { setShowReflection(false); setCurrentActIndex(acts.length - 1); }}
                className="px-6 py-3 rounded-lg border border-white/20 text-white hover:bg-white/10 transition-colors"
              >
                ← Back to Story
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving || !allAnswered}
                className="flex-1 px-8 py-3 bg-gi-gold text-gi-deep font-bold rounded-lg hover:bg-gi-gold/90 transition-colors disabled:opacity-40"
              >
                {isSaving ? 'Saving...' : !allAnswered ? `Answer all ${questions.length} questions to save` : 'Complete & Save'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CaseStudyModal;
