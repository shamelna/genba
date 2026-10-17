/**
 * getModuleProgressPercent — real percentage for a module's progress bar.
 *
 * Four milestones per module: started + practice + caseStudy + summary.
 * `completed` always reads 100 even if a section flag is missing.
 */
export function getModuleProgressPercent(moduleProgress) {
  if (!moduleProgress) return 0;
  if (moduleProgress.completed) return 100;
  const milestones =
    (moduleProgress.started ? 1 : 0) +
    (moduleProgress.practiceCompleted ? 1 : 0) +
    (moduleProgress.caseStudyCompleted ? 1 : 0) +
    (moduleProgress.summaryCompleted ? 1 : 0);
  return Math.round((milestones / 4) * 100);
}
