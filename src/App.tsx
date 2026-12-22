/**
 * CUBEVERSE — Application shell, routing, state persistence, and theme sync.
 * @author MULWA
 */
import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { TopNav } from './components/layout/TopNav';
import { HomeView } from './views/HomeView';
import { ConfettiBurst } from './components/ui/ConfettiBurst';
import { BrandCubeMark } from './components/ui/CubeDoodles';
import { CubeLoader } from './components/ui/CubeLoader';

const loadLearnView = () => import('./views/LearnView');
const loadCubeLabView = () => import('./views/CubeLabView');
const loadTutorView = () => import('./views/TutorView');
const loadAlgorithmsView = () => import('./views/AlgorithmsView');
const loadSolverView = () => import('./views/SolverView');
const loadTimerView = () => import('./views/TimerView');
const loadGamesView = () => import('./views/GamesView');
const loadProgressView = () => import('./views/ProgressView');
const loadSettingsView = () => import('./views/SettingsView');

const VIEW_LOADERS: Partial<Record<NavSection, () => Promise<unknown>>> = {
  learn: loadLearnView,
  lab: loadCubeLabView,
  tutor: loadTutorView,
  algorithms: loadAlgorithmsView,
  solver: loadSolverView,
  timer: loadTimerView,
  games: loadGamesView,
  progress: loadProgressView,
  settings: loadSettingsView,
};

const LearnView = lazy(() => loadLearnView().then((m) => ({ default: m.LearnView })));
const CubeLabView = lazy(() => loadCubeLabView().then((m) => ({ default: m.CubeLabView })));
const TutorView = lazy(() => loadTutorView().then((m) => ({ default: m.TutorView })));
const AlgorithmsView = lazy(() => loadAlgorithmsView().then((m) => ({ default: m.AlgorithmsView })));
const SolverView = lazy(() => loadSolverView().then((m) => ({ default: m.SolverView })));
const TimerView = lazy(() => loadTimerView().then((m) => ({ default: m.TimerView })));
const GamesView = lazy(() => loadGamesView().then((m) => ({ default: m.GamesView })));
const ProgressView = lazy(() => loadProgressView().then((m) => ({ default: m.ProgressView })));
const SettingsView = lazy(() => loadSettingsView().then((m) => ({ default: m.SettingsView })));
import { ACHIEVEMENTS, evaluateNewAchievements } from './data/achievements';
import { LessonData } from './data/curriculum';
import {
  DEFAULT_PROGRESS,
  getTodayKey,
  loadProgress,
  loadSettings,
  saveProgress,
  saveSettings,
  updateStreak,
} from './utils/storage';
import { CubeSettings, NavSection, SolveRecord, UserProgress } from './types';

function readInitialView(): NavSection {
  if (typeof window === 'undefined') return 'home';
  const params = new URLSearchParams(window.location.search);
  const view = params.get('view') as NavSection | null;
  const valid: NavSection[] = [
    'home',
    'learn',
    'lab',
    'tutor',
    'algorithms',
    'solver',
    'timer',
    'games',
    'progress',
    'settings',
  ];
  if (view && valid.includes(view)) return view;
  if (params.get('autostart') === '1') return 'lab';
  return 'home';
}

export default function App() {
  const [activeView, setActiveView] = useState<NavSection>(readInitialView);
  const [pendingLessonId, setPendingLessonId] = useState<string | null>(null);
  const [settings, setSettings] = useState<CubeSettings>(loadSettings);
  const [progress, setProgress] = useState<UserProgress>(() => updateStreak(loadProgress()));
  const [toast, setToast] = useState<string | null>(null);
  const [confettiSeq, setConfettiSeq] = useState(0);

  const fireConfetti = useCallback(() => {
    setConfettiSeq((n) => n + 1);
  }, []);

  // Sync Tailwind dark class and vibrant playful kawaii body colors
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
      document.body.style.backgroundColor = '#151A30';
      document.body.style.color = '#FFFDF7';
    } else {
      root.classList.remove('dark');
      document.body.style.backgroundColor = '#FFFDF7';
      document.body.style.color = '#1A2238';
    }
    saveSettings(settings);
  }, [settings]);

  // Persist progress and evaluate real achievements
  const commitProgress = useCallback(
    (updater: (prev: UserProgress) => UserProgress) => {
      setProgress((prev) => {
        let next = updateStreak(updater(prev));
        const newlyUnlocked = evaluateNewAchievements(next);
        if (newlyUnlocked.length > 0) {
          const now = Date.now();
          const achMap = { ...next.achievements };
          let bonusXp = 0;
          const addedActivity = [...next.recentActivity];
          for (const id of newlyUnlocked) {
            const def = ACHIEVEMENTS.find((a) => a.id === id);
            if (!def) continue;
            achMap[id] = now;
            bonusXp += def.xp;
            addedActivity.unshift({
              id: `ach-${id}-${now}`,
              label: `Trophy unlocked: ${def.title}!`,
              detail: def.description,
              timestamp: now,
              xp: def.xp,
            });
          }
          next = {
            ...next,
            xp: next.xp + bonusXp,
            achievements: achMap,
            recentActivity: addedActivity.slice(0, 20),
          };
          const firstDef = ACHIEVEMENTS.find((a) => a.id === newlyUnlocked[0]);
          if (firstDef) {
            setToast(`Awesome! You won "${firstDef.title}" (+${firstDef.xp} XP)`);
            fireConfetti();
            window.setTimeout(() => setToast(null), 4200);
          }
        }
        saveProgress(next);
        return next;
      });
    },
    [fireConfetti]
  );

  const scrollToTopInstant = useCallback(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  // Always land cleanly at the top whenever the active view changes
  useEffect(() => {
    scrollToTopInstant();
    const raf = window.requestAnimationFrame(scrollToTopInstant);
    return () => window.cancelAnimationFrame(raf);
  }, [activeView, pendingLessonId, scrollToTopInstant]);

  // Warm primary lazy route chunks during browser idle time for instant navigation
  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const warm = () => {
      loadLearnView();
      loadGamesView();
      loadTutorView();
      loadCubeLabView();
    };
    if (win.requestIdleCallback) {
      const id = win.requestIdleCallback(warm, { timeout: 2000 });
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(warm, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  const handlePrefetch = useCallback((section: NavSection) => {
    VIEW_LOADERS[section]?.();
  }, []);

  const handleNavigate = (section: NavSection, lessonId?: string) => {
    setPendingLessonId(lessonId ?? null);
    setActiveView(section);
    scrollToTopInstant();
  };

  const handleUpdateSettings = (patch: Partial<CubeSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleToggleTheme = () => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleMoveExecuted = useCallback(() => {
    commitProgress((prev) => ({
      ...prev,
      totalMoves: prev.totalMoves + 1,
    }));
  }, [commitProgress]);

  const handleCompleteLesson = (lesson: LessonData) => {
    commitProgress((prev) => {
      if (prev.completedLessons.includes(lesson.id)) return prev;
      return {
        ...prev,
        xp: prev.xp + lesson.xp,
        completedLessons: [...prev.completedLessons, lesson.id],
        recentActivity: [
          {
            id: `lesson-${lesson.id}-${Date.now()}`,
            label: `Finished ${lesson.number} ${lesson.title}!`,
            detail: lesson.difficulty,
            timestamp: Date.now(),
            xp: lesson.xp,
          },
          ...prev.recentActivity,
        ].slice(0, 20),
      };
    });
    setToast(`Quest complete! +${lesson.xp} XP`);
    fireConfetti();
    window.setTimeout(() => setToast(null), 3200);
  };

  const handleStageVerified = (stageKey: string) => {
    commitProgress((prev) => {
      if (prev.completedStages.includes(stageKey)) return prev;
      return {
        ...prev,
        completedStages: [...prev.completedStages, stageKey],
      };
    });
  };

  const handleCubeSolved = () => {
    commitProgress((prev) => ({
      ...prev,
      totalSolves: prev.totalSolves + 1,
      xp: prev.xp + 120,
      recentActivity: [
        {
          id: `tutor-solve-${Date.now()}`,
          label: 'Solved the whole 3×3×3 with Cuby!',
          detail: 'Champion victory',
          timestamp: Date.now(),
          xp: 120,
        },
        ...prev.recentActivity,
      ].slice(0, 20),
    }));
    fireConfetti();
  };

  const handleToggleFavorite = (algId: string) => {
    commitProgress((prev) => {
      const exists = prev.favoriteAlgorithms.includes(algId);
      return {
        ...prev,
        favoriteAlgorithms: exists
          ? prev.favoriteAlgorithms.filter((id) => id !== algId)
          : [...prev.favoriteAlgorithms, algId],
      };
    });
  };

  const handleAddSolve = (record: SolveRecord) => {
    commitProgress((prev) => ({
      ...prev,
      totalSolves: prev.totalSolves + 1,
      xp: prev.xp + 40,
      solveHistory: [record, ...prev.solveHistory].slice(0, 200),
      recentActivity: [
        {
          id: `timer-${record.id}`,
          label: `Timed solve: ${(record.timeMs / 1000).toFixed(2)}s`,
          detail: record.stage ?? 'Full 3×3',
          timestamp: record.timestamp,
          xp: 40,
        },
        ...prev.recentActivity,
      ].slice(0, 20),
    }));
    fireConfetti();
  };

  const handleUpdateSolve = (id: string, patch: Partial<SolveRecord>) => {
    commitProgress((prev) => ({
      ...prev,
      solveHistory: prev.solveHistory.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const handleDeleteSolve = (id: string) => {
    commitProgress((prev) => ({
      ...prev,
      solveHistory: prev.solveHistory.filter((s) => s.id !== id),
    }));
  };

  const handleRecordGame = (gameId: string, score: number, isDaily = false) => {
    const today = getTodayKey();
    commitProgress((prev) => {
      const prevBest = prev.gamesPlayed[gameId]?.bestScore ?? 0;
      const attempts = (prev.gamesPlayed[gameId]?.attempts ?? 0) + 1;
      const dailyDates =
        isDaily && !prev.dailyCompletedDates.includes(today)
          ? [...prev.dailyCompletedDates, today]
          : prev.dailyCompletedDates;
      return {
        ...prev,
        xp: prev.xp + Math.min(120, Math.round(score / 4)),
        dailyCompletedDates: dailyDates,
        gamesPlayed: {
          ...prev.gamesPlayed,
          [gameId]: { bestScore: Math.max(prevBest, score), attempts },
        },
        recentActivity: [
          {
            id: `game-${gameId}-${Date.now()}`,
            label: isDaily ? 'Won Daily Challenge!' : `Played ${gameId.replace(/-/g, ' ')}`,
            detail: `Score: ${score}`,
            timestamp: Date.now(),
            xp: Math.min(120, Math.round(score / 4)),
          },
          ...prev.recentActivity,
        ].slice(0, 20),
      };
    });
    if (score >= 40) fireConfetti();
  };

  const handleResetProgress = () => {
    const fresh = updateStreak({ ...DEFAULT_PROGRESS });
    saveProgress(fresh);
    setProgress(fresh);
    setToast('All progress cleared. Ready for a fresh start!');
    window.setTimeout(() => setToast(null), 2500);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFDF7] dark:bg-[#151A30] text-[#1A2238] dark:text-[#FFFDF7] transition-colors overflow-x-hidden">
      <ConfettiBurst trigger={confettiSeq} />

      <TopNav
        active={activeView}
        onNavigate={(sec) => handleNavigate(sec)}
        onPrefetch={handlePrefetch}
        hasStartedLearning={progress.completedLessons.length > 0}
        theme={settings.theme}
        onToggleTheme={handleToggleTheme}
      />

      <div className="flex-1">
        <Suspense fallback={<CubeLoader label="Loading CUBEVERSE…" />}>
        {activeView === 'home' && (
          <HomeView
            settings={settings}
            progress={progress}
            onNavigate={handleNavigate}
            onMoveExecuted={handleMoveExecuted}
          />
        )}
        {activeView === 'learn' && (
          <LearnView
            settings={settings}
            progress={progress}
            initialLessonId={pendingLessonId}
            onCompleteLesson={handleCompleteLesson}
            onMoveExecuted={handleMoveExecuted}
            onCelebrate={fireConfetti}
          />
        )}
        {activeView === 'lab' && (
          <CubeLabView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onMoveExecuted={handleMoveExecuted}
          />
        )}
        {activeView === 'tutor' && (
          <TutorView
            settings={settings}
            onMoveExecuted={handleMoveExecuted}
            onStageVerified={handleStageVerified}
            onCubeSolved={handleCubeSolved}
            onCelebrate={fireConfetti}
          />
        )}
        {activeView === 'algorithms' && (
          <AlgorithmsView
            settings={settings}
            progress={progress}
            onToggleFavorite={handleToggleFavorite}
            onUpdateSettings={handleUpdateSettings}
            onMoveExecuted={handleMoveExecuted}
          />
        )}
        {activeView === 'solver' && (
          <SolverView settings={settings} onMoveExecuted={handleMoveExecuted} />
        )}
        {activeView === 'timer' && (
          <TimerView
            settings={settings}
            progress={progress}
            onAddSolve={handleAddSolve}
            onUpdateSolve={handleUpdateSolve}
            onDeleteSolve={handleDeleteSolve}
          />
        )}
        {activeView === 'games' && (
          <GamesView
            settings={settings}
            progress={progress}
            onRecordGame={handleRecordGame}
            onNavigate={(sec) => handleNavigate(sec)}
            onMoveExecuted={handleMoveExecuted}
          />
        )}
        {activeView === 'progress' && (
          <ProgressView
            progress={progress}
            onUpdateDailyGoal={(dailyGoalMinutes) =>
              commitProgress((p) => ({ ...p, dailyGoalMinutes }))
            }
            onNavigate={(sec) => handleNavigate(sec)}
          />
        )}
        {activeView === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onResetProgress={handleResetProgress}
          />
        )}
        </Suspense>
      </div>

      {/* Playful Rounded Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 rounded-2xl border-2 border-[#1A2238] bg-[#FACC15] px-5 py-3.5 text-sm font-extrabold text-[#1A2238]"
        >
          {toast}
        </div>
      )}

      {/* Playful Minimalist Footer with Kawaii Logo and MULWA developer credit */}
      {activeView !== 'lab' && (
        <footer className="border-t-2 border-[#1A2238] dark:border-white/20 bg-[#FFFDF7] dark:bg-[#151A30] py-6 mt-auto">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-8 flex flex-wrap items-center justify-between gap-4 text-xs font-bold text-[#1A2238]/75 dark:text-[#FFFDF7]/75">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 font-display text-base font-extrabold text-[#1A2238] dark:text-[#FFFDF7]">
                <BrandCubeMark className="w-6 h-6" />
                <span>CUBE<span className="text-[#FF6B9D] dark:text-[#FACC15]">VERSE</span></span>
              </span>
              <span className="text-xs font-medium text-[#1A2238]/75 dark:text-[#FFFDF7]/75">
                Built by <span className="font-bold text-[#1A2238]/80 dark:text-[#FFFDF7]/80">MULWA</span> · © 2026
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 sm:gap-5">
              <button type="button" onClick={() => handleNavigate('learn')} className="hover:text-[#FF6B9D] dark:hover:text-[#FACC15] cursor-pointer">Learn</button>
              <button type="button" onClick={() => handleNavigate('lab')} className="hover:text-[#FF6B9D] dark:hover:text-[#FACC15] cursor-pointer">Lab</button>
              <button type="button" onClick={() => handleNavigate('tutor')} className="hover:text-[#FF6B9D] dark:hover:text-[#FACC15] cursor-pointer">Tutor</button>
              <button type="button" onClick={() => handleNavigate('games')} className="hover:text-[#FF6B9D] dark:hover:text-[#FACC15] cursor-pointer">Games</button>
              <button type="button" onClick={() => handleNavigate('solver')} className="hover:text-[#FF6B9D] dark:hover:text-[#FACC15] cursor-pointer">Solver</button>
              <button type="button" onClick={() => handleNavigate('settings')} className="hover:text-[#FF6B9D] dark:hover:text-[#FACC15] cursor-pointer">Settings</button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
