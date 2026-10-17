import React from 'react';

function PracticeSection({ moduleId, progress, onComplete }) {
  const isCompleted = progress?.practice || false;
  
  const practiceContent = {
    'introduction': {
      title: 'Daily Practice',
      description: 'Practice the art of observation and self-reflection',
      exercises: [
        {
          title: 'Genba Walk',
          description: 'Take 15 minutes to walk through your workspace and observe without solving anything',
          icon: '👣'
        },
        {
          title: 'Self-Reflection',
          description: 'Write down 3 things you noticed about your leadership style today',
          icon: '🤔'
        },
        {
          title: 'Question Journal',
          description: 'Document one question that challenged your assumptions',
          icon: '❓'
        }
      ]
    },
    'leading-self': {
      title: 'Four Weeks of Practice',
      description: 'Daily exercises to develop the four habits of a Genba leader',
      exercises: [
        {
          title: 'Week 1: Hansei',
          description: 'Practice honest self-reflection. What did you learn about yourself today?',
          icon: '🔍'
        },
        {
          title: 'Week 2: Humility',
          description: 'Step back and let others solve problems. Ask questions instead of giving answers.',
          icon: '🤝'
        },
        {
          title: 'Week 3: Integrity',
          description: 'Keep one small commitment to your team every day this week.',
          icon: '🤝'
        },
        {
          title: 'Week 4: Respect',
          description: 'Acknowledge someone\'s capability that you normally overlook.',
          icon: '👁'
        }
      ]
    }
  };

  const content = practiceContent[moduleId] || practiceContent['introduction'];

  return (
    <div className="gi-card p-6 mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gi-white">Practice & Reflection</h2>
        {isCompleted && (
          <span className="text-gi-gold text-sm">✓ Completed</span>
        )}
      </div>
      
      <div className="mb-6">
        <h3 className="text-lg text-gi-horizon mb-2">{content.title}</h3>
        <p className="text-gi-white/80">{content.description}</p>
      </div>

      <div className="space-y-4 mb-6">
        {content.exercises.map((exercise, index) => (
          <div key={index} className="bg-gi-deep/30 p-4 rounded-lg border border-gi-slate/30">
            <div className="flex items-start gap-3">
              <span className="text-2xl">{exercise.icon}</span>
              <div>
                <h4 className="font-medium text-gi-white mb-1">{exercise.title}</h4>
                <p className="text-gi-white/70 text-sm">{exercise.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {!isCompleted && (
        <button
          onClick={onComplete}
          className="w-full bg-gi-gold text-gi-deep font-semibold py-3 rounded-lg hover:bg-gi-gold/90 transition-colors"
        >
          Mark Practice as Complete
        </button>
      )}
    </div>
  );
}

export default PracticeSection;
