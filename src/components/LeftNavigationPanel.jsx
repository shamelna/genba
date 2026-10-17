import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useProgress } from '../contexts/ProgressContext';
import { MODULE_ORDER, MODULE_LABELS } from '../data/caseStudies';
import { getModuleProgressPercent } from '../utils/moduleProgress';

// Skeleton matching the module-row shape — better than a spinner/text flash
const ModuleListSkeleton = () => (
  <div className="space-y-2" role="status" aria-label="Loading course progress">
    {[72, 56, 64, 48].map((w, i) => (
      <div key={i} className="px-4 py-3 rounded-lg bg-gi-deep animate-pulse">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-6 h-6 rounded-full bg-gi-slate" />
          <div className="h-3 rounded bg-gi-slate" style={{ width: `${w}%` }} />
        </div>
        <div className="w-full bg-gi-slate/40 rounded-full h-1.5" />
      </div>
    ))}
  </div>
);

const LeftNavigationPanel = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { progress, loading } = useProgress();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isMobileMenuOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setIsMobileMenuOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMobileMenuOpen]);

  const getModuleStatus = (moduleId) => {
    const moduleProgress = progress[moduleId];
    if (!moduleProgress) return { status: 'locked', icon: 'icon-lock' };
    if (moduleProgress.completed) return { status: 'completed', icon: 'icon-complete' };
    if (moduleProgress.started) return { status: 'in-progress', icon: 'icon-progress' };
    return { status: 'available', icon: 'icon-lock' };
  };

  const isModuleAccessible = (moduleId) => {
    if (moduleId === 'introduction') return true;
    if (moduleId === 'final-exam') {
      // Final exam requires module 4 (culture-change) to be completed
      return progress['culture-change']?.completed === true;
    }
    const idx = MODULE_ORDER.indexOf(moduleId);
    if (idx <= 0) return true;
    const prevModuleId = MODULE_ORDER[idx - 1];
    return progress[prevModuleId]?.completed === true;
  };

  const handleModuleClick = (moduleId) => {
    const pathParts = location.pathname.split('/').filter(Boolean);
    const isModulePage = pathParts[0] === 'case-study' || pathParts[0] === 'module';
    const isCurrentModule = pathParts[1] === moduleId;

    if (isModulePage && isCurrentModule) {
      navigate(`/module/${moduleId}`, { state: { closeCaseStudyModal: true } });
    } else {
      navigate(`/module/${moduleId}`);
    }
  };

  const modules = MODULE_ORDER.map(moduleId => {
    const isAccessible = isModuleAccessible(moduleId);
    const rawStatus = getModuleStatus(moduleId);
    const status = {
      ...rawStatus,
      icon: rawStatus.status === 'completed' ? 'icon-complete'
           : rawStatus.status === 'in-progress' ? 'icon-progress'
           : isAccessible ? null
           : 'icon-lock',
    };
    const isActive = location.pathname.includes(moduleId);
    const percent = getModuleProgressPercent(progress[moduleId]);

    return (
      <div
        key={moduleId}
        className={`relative w-full text-left px-4 py-3 rounded-lg transition-all ${
          isActive
            ? 'bg-gi-slate text-gi-white'
            : isAccessible
              ? 'bg-gi-deep hover:bg-gi-slate text-gi-horizon hover:text-gi-white'
              : 'bg-gi-deep/50 text-gi-mist/50 cursor-not-allowed'
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            {status.icon && <span className={status.icon}></span>}
            <span className="text-sm font-medium">{MODULE_LABELS[moduleId]}</span>
          </div>
          {status.status === 'completed' && (
            <div className="text-xs text-gi-gold">Complete</div>
          )}
          {status.status === 'in-progress' && (
            <div className="text-xs text-gi-teal">In Progress</div>
          )}
        </div>
        
        {/* Progress Bar */}
        <div
          className="w-full bg-gi-slate/30 rounded-full h-1.5 overflow-hidden"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${MODULE_LABELS[moduleId]} progress`}
        >
          <div 
            className="h-full bg-gradient-to-r transition-all duration-300"
            style={{
              width: `${percent}%`,
              background: status.status === 'completed' ? 'linear-gradient(to right, #4AB3A0, #FFD559)' :
                           status.status === 'in-progress' ? 'linear-gradient(to right, #4AB3A0, #4AB3A0)' :
                           'transparent'
            }}
          />
        </div>

        {/* Dim overlay for locked modules */}
        {!isAccessible && (
          <div className="absolute inset-0 bg-black/40 rounded-lg" />
        )}

        {/* Button overlay for click interaction */}
        <button
          onClick={() => isAccessible && handleModuleClick(moduleId)}
          disabled={!isAccessible}
          aria-label={`${MODULE_LABELS[moduleId]}${isAccessible ? '' : ' (locked)'}`}
          aria-current={isActive ? 'page' : undefined}
          className="absolute inset-0 w-full h-full rounded-lg"
        />
      </div>
    );
  });

  return (
    <>
      {/* Desktop Layout */}
      <div className="hidden lg:flex fixed left-0 top-16 h-full w-72 bg-gi-deep border-r border-gi-slate z-30 pt-16 lg:pt-20" style={{ position: 'fixed', left: 0, top: '4rem', zIndex: 30 }}>
        <div className="flex flex-col h-full">
          {/* Course Journey Section - Scrollable */}
          <div className="flex-1 overflow-y-auto p-4">
            {loading ? (
              <ModuleListSkeleton />
            ) : (
              <div className="mb-6">
                <h3 className="text-gi-white text-lg font-light mb-4">Your Course Journey</h3>
                
                {/* Progress Overview */}
                <div className="gi-card p-4 mb-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-gi-gold mb-2">
                      {Object.entries(progress).filter(([key, p]) => p.completed && key !== 'final-exam').length}/5
                    </div>
                    <div className="text-gi-horizon text-sm">Modules Complete</div>
                  </div>
                </div>

                {/* Module List */}
                <div className="space-y-2">
                  {modules}
                </div>
              </div>
            )}

            {/* 16 Habits House Section */}
            <div className="border-t border-gi-slate pt-4 mt-4">
              <h3 className="text-gi-white text-lg font-light mb-4">16 Habits House</h3>
              <div className="gi-card p-4">
                <button
                  onClick={() => navigate('/home')}
                  className="w-full flex items-center justify-between text-left hover:bg-gi-slate/50 p-2 rounded transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">🏠</span>
                    <div>
                      <div className="text-sm font-medium text-gi-white">View 16 Habits House</div>
                      <div className="text-xs text-gi-horizon">Current module habits</div>
                    </div>
                  </div>
                  <span className="text-gi-mist">→</span>
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        aria-expanded={isMobileMenuOpen}
        aria-controls="gi-mobile-nav"
        aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        className="lg:hidden fixed top-20 left-4 z-40 p-2 bg-gi-slate rounded-lg"
      >
        <span className="text-gi-white text-xl">☰</span>
      </button>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 bg-gi-deep/95 z-50 flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setIsMobileMenuOpen(false)} />
          <div
            className="relative bg-gi-deep w-80 h-full p-4 overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label="Course navigation"
            id="gi-mobile-nav"
          >
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              aria-label="Close menu"
              autoFocus
              className="absolute top-4 right-4 text-gi-mist text-xl w-9 h-9 flex items-center justify-center rounded-lg hover:text-gi-white hover:bg-gi-slate transition-colors"
            >
              ×
            </button>
            
            {/* Mobile Course Journey */}
            <div className="mb-6">
              {loading ? (
                <ModuleListSkeleton />
              ) : (
                <>
                  <h3 className="text-gi-white text-lg font-light mb-4">Your Course Journey</h3>
                  <div className="space-y-2">
                    {modules}
                  </div>
                </>
              )}
            </div>

            {/* Mobile 16 Habits House */}
            <div className="border-t border-gi-slate pt-4 mb-4">
              <h3 className="text-gi-white text-lg font-light mb-4">16 Habits House</h3>
              <div className="gi-card p-4">
                <button
                  onClick={() => navigate('/home')}
                  className="w-full flex items-center justify-between text-left hover:bg-gi-slate/50 p-2 rounded transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg">🏠</span>
                    <div>
                      <div className="text-sm font-medium text-gi-white">View 16 Habits House</div>
                      <div className="text-xs text-gi-horizon">Current module habits</div>
                    </div>
                  </div>
                  <span className="text-gi-mist">→</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </>
  );
};

export default LeftNavigationPanel;
