import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { getCourseProgress } from '../services/firestoreService';

const ProgressContext = createContext();

export const useProgress = () => {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
};

// For components that can render outside a ProgressProvider (e.g. FinalExam
// inside ModuleSummaryModal). Returns null instead of throwing.
export const useOptionalProgress = () => useContext(ProgressContext);

export const ProgressProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [progress, setProgress] = useState({});
  const [loading, setLoading] = useState(true);

  const loadProgress = useCallback(async () => {
    if (currentUser) {
      setLoading(true);
      try {
        const userProgress = await getCourseProgress(currentUser.uid);
        setProgress(userProgress || {});
      } catch (error) {
        console.error('Error loading progress:', error);
        setProgress({});
      } finally {
        setLoading(false);
      }
    } else {
      setProgress({});
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  const value = {
    progress,
    loading,
    setProgress,
    // Call this after any write to Firestore so the UI reflects the new state
    // without requiring a page refresh.
    refreshProgress: loadProgress,
  };

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
};
