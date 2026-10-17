import React from 'react';

function SummarySection({ moduleId, progress, onComplete }) {
  const isCompleted = progress?.summary || false;
  
  const summaryContent = {
    'introduction': {
      title: 'Module Summary',
      keyTakeaways: [
        'Self-awareness is the foundation of leadership growth',
        'Your team\'s dependency on you may be your creation',
        'Honest observation without judgment reveals hidden patterns',
        'The first step to change is seeing what actually exists'
      ],
      nextSteps: [
        'Continue practicing observation without intervention',
        'Document your leadership patterns in a journal',
        'Prepare for Week 1: Leading Self'
      ]
    },
    'leading-self': {
      title: 'Four Weeks Complete',
      keyTakeaways: [
        'Hansei: Regular self-reflection builds awareness',
        'Humility: Stepping back develops your team',
        'Integrity: Small commitments build trust',
        'Respect: Seeing potential in others transforms relationships'
      ],
      nextSteps: [
        'Apply the four habits in daily leadership',
        'Coach others to develop these practices',
        'Prepare for Week 2: Leading the Tribe'
      ]
    }
  };

  const content = summaryContent[moduleId] || summaryContent['introduction'];

  return (
    <div className="gi-card p-6 mb-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gi-white">{content.title}</h2>
        {isCompleted && (
          <span className="text-gi-gold text-sm">✓ Completed</span>
        )}
      </div>

      <div className="mb-6">
        <h3 className="text-lg text-gi-horizon mb-4">Key Takeaways</h3>
        <div className="space-y-3">
          {content.keyTakeaways.map((takeaway, index) => (
            <div key={index} className="flex items-start gap-3">
              <span className="text-gi-gold mt-1">◆</span>
              <p className="text-gi-white/80">{takeaway}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-lg text-gi-horizon mb-4">Next Steps</h3>
        <div className="space-y-3">
          {content.nextSteps.map((step, index) => (
            <div key={index} className="flex items-start gap-3">
              <span className="text-gi-teal mt-1">→</span>
              <p className="text-gi-white/80">{step}</p>
            </div>
          ))}
        </div>
      </div>

      {!isCompleted && (
        <button
          onClick={onComplete}
          className="w-full bg-gi-gold text-gi-deep font-semibold py-3 rounded-lg hover:bg-gi-gold/90 transition-colors"
        >
          Mark Summary as Complete
        </button>
      )}
    </div>
  );
}

export default SummarySection;
