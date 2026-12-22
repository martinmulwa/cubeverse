/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
import { Achievement, UserProgress } from '../types';

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-move',
    title: 'First Turn',
    description: 'Perform your first face rotation on the 3D cube.',
    category: 'beginner',
    xp: 25,
  },
  {
    id: 'anatomy-scholar',
    title: 'Anatomy Explorer',
    description: 'Complete your first lesson in Course 1.',
    category: 'beginner',
    xp: 50,
  },
  {
    id: 'white-cross',
    title: 'Cross Builder',
    description: 'Complete the White Cross stage lesson or solve validation.',
    category: 'beginner',
    xp: 75,
  },
  {
    id: 'first-layer',
    title: 'First Layer Complete',
    description: 'Complete both the White Cross and White Corners stages.',
    category: 'beginner',
    xp: 100,
  },
  {
    id: 'first-solve',
    title: 'First Full Solve',
    description: 'Record your very first full solve in the Timer or Tutor.',
    category: 'beginner',
    xp: 150,
  },
  {
    id: 'ten-solves',
    title: 'Consistent Cuber',
    description: 'Log 10 valid solves in your Speedcubing Timer history.',
    category: 'consistency',
    xp: 200,
  },
  {
    id: 'sub-3-min',
    title: 'Sub-3 Minute Club',
    description: 'Record a solve faster than 3:00 (180 seconds).',
    category: 'speed',
    xp: 120,
  },
  {
    id: 'sub-1-min',
    title: 'Sub-1 Minute Club',
    description: 'Record a solve faster than 1:00 (60 seconds).',
    category: 'speed',
    xp: 250,
  },
  {
    id: 'cfop-explorer',
    title: 'CFOP Explorer',
    description: 'Complete a lesson in Intermediate or Advanced CFOP.',
    category: 'mastery',
    xp: 150,
  },
  {
    id: 'algorithm-curator',
    title: 'Algorithm Collector',
    description: 'Bookmark 3 or more favourite algorithms in the Lab.',
    category: 'mastery',
    xp: 100,
  },
  {
    id: 'daily-challenger',
    title: 'Daily Challenger',
    description: 'Complete a Daily Cube Challenge.',
    category: 'consistency',
    xp: 120,
  },
  {
    id: 'centurion-turns',
    title: 'Centurion Turns',
    description: 'Execute 100 total cube moves across the platform.',
    category: 'consistency',
    xp: 120,
  },
];

export function evaluateNewAchievements(progress: UserProgress): string[] {
  const unlocked: string[] = [];
  const has = (id: string) => Boolean(progress.achievements[id]);
  const check = (id: string, cond: boolean) => {
    if (cond && !has(id)) unlocked.push(id);
  };

  check('first-move', progress.totalMoves >= 1);
  check('centurion-turns', progress.totalMoves >= 100);
  check('anatomy-scholar', progress.completedLessons.some((id) => id.startsWith('c1-')));
  check('white-cross', progress.completedStages.includes('whiteCross') || progress.completedLessons.includes('c2-l1'));
  check(
    'first-layer',
    progress.completedStages.includes('whiteCorners') || progress.completedLessons.includes('c2-l2')
  );
  check('first-solve', progress.totalSolves >= 1 || progress.solveHistory.length >= 1);
  check('ten-solves', progress.solveHistory.length >= 10);

  const validTimes = progress.solveHistory
    .filter((s) => s.penalty !== 'dnf')
    .map((s) => (s.penalty === 'plus2' ? s.timeMs + 2000 : s.timeMs));
  check('sub-3-min', validTimes.some((t) => t < 180000));
  check('sub-1-min', validTimes.some((t) => t < 60000));
  check(
    'cfop-explorer',
    progress.completedLessons.some((id) => id.startsWith('c3-') || id.startsWith('c4-'))
  );
  check('algorithm-curator', progress.favoriteAlgorithms.length >= 3);
  check('daily-challenger', progress.dailyCompletedDates.length >= 1);

  return unlocked;
}

export function getLevelInfo(xp: number): {
  level: number;
  title: string;
  currentXp: number;
  nextLevelXp: number;
  percent: number;
} {
  const thresholds = [
    { level: 1, min: 0, title: 'Cube Explorer' },
    { level: 2, min: 150, title: 'Sticker Scout' },
    { level: 3, min: 350, title: 'Cross Builder' },
    { level: 4, min: 650, title: 'First Solver' },
    { level: 5, min: 1000, title: 'Twist Hero' },
    { level: 6, min: 1450, title: 'Speed Racer' },
    { level: 7, min: 2000, title: 'Cube Champion' },
    { level: 8, min: 2800, title: 'Cubeverse Star' },
  ];
  let current = thresholds[0];
  let next = thresholds[1];
  for (let i = 0; i < thresholds.length; i++) {
    if (xp >= thresholds[i].min) {
      current = thresholds[i];
      next = thresholds[i + 1] ?? { level: current.level + 1, min: current.min + 1000, title: 'Grandmaster' };
    }
  }
  const span = Math.max(1, next.min - current.min);
  const progress = Math.min(1, Math.max(0, (xp - current.min) / span));
  return {
    level: current.level,
    title: current.title,
    currentXp: xp - current.min,
    nextLevelXp: span,
    percent: Math.round(progress * 100),
  };
}
