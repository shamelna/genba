import React, { useState, useEffect } from 'react';
import { getUserEntriesByModule, getUserReflectionsByModule, getUserCourseProgress, getUserExamScore } from '../services/firestoreService';
import jsPDF from 'jspdf';

export default function StudentEntriesViewer({ user, onClose }) {
  const [loading, setLoading] = useState(true);
  const [entriesByModule, setEntriesByModule] = useState({});
  const [reflectionsByModule, setReflectionsByModule] = useState({});
  const [courseProgress, setCourseProgress] = useState(null);
  const [examData, setExamData] = useState(null);
  const [selectedModule, setSelectedModule] = useState(null);
  const [exporting, setExporting] = useState(false);

  const moduleNames = {
    'introduction': 'Introduction',
    'leading-self': 'Module 1: Leading Self',
    'leading-tribe': 'Module 2: Leading the Tribe',
    'problem-solving': 'Module 3: Leading Through Problem-Solving',
    'culture-change': 'Module 4: Leading Organisational Culture Change',
  };

  useEffect(() => {
    if (user) {
      loadUserData();
    }
  }, [user]);

  const loadUserData = async () => {
    setLoading(true);
    try {
      const uid = user.uid || user.id;
      
      const [entries, reflections, progress, exam] = await Promise.all([
        getUserEntriesByModule(uid),
        getUserReflectionsByModule(uid),
        getUserCourseProgress(uid),
        getUserExamScore(uid)
      ]);

      setEntriesByModule(entries);
      setReflectionsByModule(reflections);
      setCourseProgress(progress);
      setExamData(exam);

      // Select first module with data
      const modulesWithData = Object.keys(entries).filter(m => entries[m].length > 0);
      if (modulesWithData.length > 0) {
        setSelectedModule(modulesWithData[0]);
      } else {
        setSelectedModule('leading-self');
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'N/A';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'N/A';
    }
  };

  const exportToPDF = () => {
    setExporting(true);
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const margin = 20;
      const contentWidth = pageWidth - (margin * 2);

      // Title
      doc.setFontSize(18);
      doc.text('Student Progress Report', margin, 20);
      
      // Student Info
      doc.setFontSize(12);
      doc.text(`Name: ${user.displayName || 'N/A'}`, margin, 35);
      doc.text(`Email: ${user.email || 'N/A'}`, margin, 45);
      doc.text(`Report Date: ${new Date().toLocaleDateString()}`, margin, 55);

      let yPos = 70;

      // Exam Results
      if (examData && examData.latestScore !== undefined) {
        doc.setFontSize(14);
        doc.setFont(undefined, 'bold');
        doc.text('Final Exam Results', margin, yPos);
        yPos += 10;
        doc.setFontSize(11);
        doc.setFont(undefined, 'normal');
        doc.text(`Score: ${examData.latestScore}/20 (${examData.latestPercentage}%)`, margin, yPos);
        yPos += 7;
        doc.text(`Status: ${examData.passed ? 'PASSED' : 'Not Passed'}`, margin, yPos);
        yPos += 7;
        if (examData.completedAt) {
          doc.text(`Completed: ${formatDate(examData.completedAt)}`, margin, yPos);
          yPos += 7;
        }
        yPos += 10;
      }

      // Course Progress
      if (courseProgress) {
        doc.setFontSize(14);
        doc.setFont(undefined, 'bold');
        doc.text('Module Progress', margin, yPos);
        yPos += 10;
        doc.setFontSize(11);
        doc.setFont(undefined, 'normal');
        
        Object.keys(moduleNames).forEach(moduleId => {
          if (moduleId !== 'introduction' && courseProgress[moduleId]) {
            const mod = courseProgress[moduleId];
            const moduleName = moduleNames[moduleId] || moduleId;
            const status = mod.completed ? 'Completed' : mod.started ? 'In Progress' : 'Not Started';
            doc.text(`${moduleName}: ${status}`, margin, yPos);
            yPos += 7;
            if (mod.completedAt) {
              doc.text(`  Completed: ${formatDate(mod.completedAt)}`, margin, yPos);
              yPos += 7;
            }
          }
        });
        yPos += 10;
      }

      // Entries by Module
      Object.keys(moduleNames).forEach(moduleId => {
        const entries = entriesByModule[moduleId] || [];
        const reflections = reflectionsByModule[moduleId] || [];
        
        if (entries.length > 0 || reflections.length > 0) {
          // Check if we need a new page
          if (yPos > 250) {
            doc.addPage();
            yPos = 20;
          }

          doc.setFontSize(14);
          doc.setFont(undefined, 'bold');
          doc.text(moduleNames[moduleId] || moduleId, margin, yPos);
          yPos += 10;
          doc.setFontSize(11);
          doc.setFont(undefined, 'normal');

          // Journal Entries
          if (entries.length > 0) {
            doc.setFont(undefined, 'bold');
            doc.text('Journal Entries:', margin, yPos);
            yPos += 7;
            doc.setFont(undefined, 'normal');
            
            entries.forEach(entry => {
              if (yPos > 250) {
                doc.addPage();
                yPos = 20;
              }
              const title = entry.title || entry.type || 'Entry';
              const date = formatDate(entry.createdAt);
              doc.text(`${title} (${date})`, margin, yPos);
              yPos += 7;
              
              if (entry.content) {
                const lines = doc.splitTextToSize(entry.content, contentWidth);
                if (yPos + (lines.length * 5) > 280) {
                  doc.addPage();
                  yPos = 20;
                }
                lines.forEach(line => {
                  doc.text(line, margin, yPos);
                  yPos += 5;
                });
              }
              yPos += 5;
            });
            yPos += 5;
          }

          // Reflections
          if (reflections.length > 0) {
            if (yPos > 250) {
              doc.addPage();
              yPos = 20;
            }
            doc.setFont(undefined, 'bold');
            doc.text('Reflections:', margin, yPos);
            yPos += 7;
            doc.setFont(undefined, 'normal');
            
            reflections.forEach(reflection => {
              if (yPos > 250) {
                doc.addPage();
                yPos = 20;
              }
              const date = formatDate(reflection.createdAt);
              doc.text(`Reflection (${date})`, margin, yPos);
              yPos += 7;
              
              if (reflection.reflectionAnswers) {
                Object.entries(reflection.reflectionAnswers).forEach(([key, value]) => {
                  if (yPos > 250) {
                    doc.addPage();
                    yPos = 20;
                  }
                  const lines = doc.splitTextToSize(`${key}: ${value}`, contentWidth);
                  lines.forEach(line => {
                    doc.text(line, margin, yPos);
                    yPos += 5;
                  });
                });
              }
              yPos += 5;
            });
            yPos += 10;
          }
        }
      });

      doc.save(`${user.displayName || 'student'}_progress_report.pdf`);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      alert('Error exporting PDF. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-gi-deep/90 flex items-center justify-center p-4 z-[60]">
        <div className="gi-card p-6 w-full max-w-4xl">
          <div className="text-gi-white">Loading student data...</div>
        </div>
      </div>
    );
  }

  const currentEntries = selectedModule ? (entriesByModule[selectedModule] || []) : [];
  const currentReflections = selectedModule ? (reflectionsByModule[selectedModule] || []) : [];

  return (
    <div className="fixed inset-0 bg-gi-deep/90 flex items-center justify-center p-4 z-[60]">
      <div className="gi-card p-6 w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-2xl font-light text-gi-white mb-2">
              {user.displayName || 'Student'} - Progress Overview
            </h2>
            <p className="text-gi-horizon text-sm">{user.email}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gi-horizon hover:text-gi-white text-2xl"
          >
            ×
          </button>
        </div>

        {/* Exam Results Summary */}
        {examData && examData.latestScore !== undefined && (
          <div className="gi-card p-4 mb-6 bg-gi-slate/50">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-light text-gi-white mb-1">Final Exam</h3>
                <p className="text-gi-mist text-sm">
                  Score: {examData.latestScore}/20 ({examData.latestPercentage}%)
                </p>
              </div>
              <span className={`gi-score-pill ${
                examData.passed ? 'gi-score-high' : 'gi-score-low'
              }`}>
                {examData.passed ? 'PASSED' : 'Not Passed'}
              </span>
            </div>
          </div>
        )}

        {/* Module Progress Summary */}
        {courseProgress && (
          <div className="gi-card p-4 mb-6 bg-gi-slate/50">
            <h3 className="text-lg font-light text-gi-white mb-3">Module Progress</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.keys(moduleNames).map(moduleId => {
                if (moduleId === 'introduction') return null;
                const mod = courseProgress[moduleId];
                const status = mod?.completed ? 'Completed' : mod?.started ? 'In Progress' : 'Not Started';
                const moduleNum = Object.keys(moduleNames).indexOf(moduleId);
                return (
                  <div key={moduleId} className="text-center p-2 bg-gi-deep/50 rounded">
                    <p className="text-gi-gold text-xs mb-1">M{moduleNum}</p>
                    <p className="text-gi-mist text-xs">{status}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Module Selector */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          {Object.keys(moduleNames).map(moduleId => {
            if (moduleId === 'introduction') return null;
            const hasData = (entriesByModule[moduleId]?.length > 0) || (reflectionsByModule[moduleId]?.length > 0);
            return (
              <button
                key={moduleId}
                onClick={() => setSelectedModule(moduleId)}
                disabled={!hasData}
                className={`px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-all ${
                  selectedModule === moduleId
                    ? 'bg-gi-gold text-gi-deep'
                    : hasData
                    ? 'bg-gi-slate text-gi-horizon hover:text-gi-white'
                    : 'bg-gi-deep/30 text-gi-mist/50 cursor-not-allowed'
                }`}
              >
                {moduleNames[moduleId]?.replace('Module ', '') || moduleId}
                {!hasData && ' (No data)'}
              </button>
            );
          })}
        </div>

        {/* Export Button */}
        <div className="mb-4 flex justify-end">
          <button
            onClick={exportToPDF}
            disabled={exporting}
            className="gi-button-primary disabled:opacity-50"
          >
            {exporting ? 'Exporting...' : 'Export to PDF'}
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto">
          {selectedModule && (
            <div>
              <h3 className="text-xl font-light text-gi-white mb-4">
                {moduleNames[selectedModule] || selectedModule}
              </h3>

              {/* Journal Entries */}
              {currentEntries.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-gi-gold text-sm font-medium mb-3 uppercase tracking-wide">
                    Journal Entries ({currentEntries.length})
                  </h4>
                  <div className="space-y-3">
                    {currentEntries.map((entry, idx) => (
                      <div key={entry.id || idx} className="gi-card p-4 bg-gi-slate/50">
                        <div className="flex justify-between items-start mb-2">
                          <h5 className="text-gi-white font-medium">
                            {entry.title || entry.type || 'Entry'}
                          </h5>
                          <span className="text-gi-mist text-xs">
                            {formatDate(entry.createdAt)}
                          </span>
                        </div>
                        {entry.content && (
                          <p className="text-gi-horizon text-sm whitespace-pre-wrap">
                            {entry.content}
                          </p>
                        )}
                        {entry.habit && (
                          <p className="text-gi-gold text-xs mt-2">
                            Habit: {entry.habit}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Reflections */}
              {currentReflections.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-gi-gold text-sm font-medium mb-3 uppercase tracking-wide">
                    Reflections ({currentReflections.length})
                  </h4>
                  <div className="space-y-3">
                    {currentReflections.map((reflection, idx) => (
                      <div key={reflection.id || idx} className="gi-card p-4 bg-gi-slate/50">
                        <div className="flex justify-between items-start mb-2">
                          <h5 className="text-gi-white font-medium">
                            {reflection.actTitle ? `Act ${reflection.actNumber}: ${reflection.actTitle}` : 'Reflection'}
                          </h5>
                          <span className="text-gi-mist text-xs">
                            {formatDate(reflection.createdAt)}
                          </span>
                        </div>
                        {reflection.habitFocus && (
                          <p className="text-gi-gold text-xs mb-2">
                            Focus: {reflection.habitFocus}
                          </p>
                        )}
                        {reflection.reflectionAnswers && (
                          <div className="space-y-2">
                            {Object.entries(reflection.reflectionAnswers).map(([key, value]) => (
                              <div key={key}>
                                <p className="text-gi-white text-xs font-medium">{key}</p>
                                <p className="text-gi-horizon text-sm whitespace-pre-wrap">{value}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {currentEntries.length === 0 && currentReflections.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gi-mist">No entries or reflections for this module</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
