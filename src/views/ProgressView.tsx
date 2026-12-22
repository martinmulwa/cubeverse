/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
import React, { useMemo } from 'react';
import { Award, Check } from 'lucide-react';
import { CUBE_ASSETS } from '../data/assets';
import { ACHIEVEMENTS, getLevelInfo } from '../data/achievements';
import { ALL_LESSONS, COURSES } from '../data/curriculum';
import { computeSolveStats, formatTimeMs } from '../utils/storage';
import { NavSection, UserProgress } from '../types';

interface ProgressViewProps {
  progress: UserProgress;
  onUpdateDailyGoal: (minutes: number) => void;
  onNavigate: (section: NavSection) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  progress,
  onUpdateDailyGoal,
  onNavigate,
}) => {
  const levelInfo = useMemo(() => getLevelInfo(progress.xp), [progress.xp]);
  const stats = useMemo(() => computeSolveStats(progress.solveHistory), [progress.solveHistory]);
  const unlockedCount = Object.keys(progress.achievements).length;

  return (
    <main className="mx-auto max-w-[1440px] px-4 sm:px-8 py-8 space-y-8">
      {/* Joyful Trophy Banner */}
      <section className="rounded-2xl bg-[#FFFDF7] dark:bg-[#1E2540] border-2 border-[#1A2238] dark:border-white/20 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-center space-y-4">
          <div className="text-sm font-bold text-amber-600 dark:text-amber-300">
            Level {levelInfo.level} · {levelInfo.title}
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
            Your Trophy Room
          </h1>
          <p className="text-base font-medium text-slate-600 dark:text-slate-300">
            Every real twist, quest, game win, and timed solve fills up your shiny XP bar and unlocks badges!
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-bold">
            <span className="text-slate-600 dark:text-slate-300">Daily play goal:</span>
            {[10, 15, 30, 45].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onUpdateDailyGoal(m)}
                className={`toy-btn rounded-xl px-3 py-1.5 font-mono cursor-pointer ${
                  progress.dailyGoalMinutes === m
                    ? 'bg-[#FACC15] border-b-2 border-[#1A2238] text-[#172033]'
                    : 'bg-blue-50 dark:bg-[#1C284D] text-slate-700 dark:text-slate-200'
                }`}
              >
                {m}m
              </button>
            ))}
          </div>
        </div>
        <div className="lg:col-span-6 h-56 sm:h-72 lg:h-full bg-gradient-to-br from-sky-200 to-amber-100 overflow-hidden">
          <img
            src={CUBE_ASSETS.trophyHero}
            alt="Golden winner cup trophy surrounded by cheering characters and colorful confetti"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover" decoding="sync"/>
        </div>
      </section>

      {/* Level & Stats Strip */}
      <section className="rounded-2xl bg-[#FFFDF7] dark:bg-[#1E2540] border-2 border-[#1A2238] dark:border-white/20 p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="font-display text-4xl font-bold tabular-nums text-blue-600 dark:text-amber-300">
            {progress.xp} XP
          </div>
          <div className="text-sm font-mono font-bold tabular-nums text-slate-600 dark:text-slate-300">
            {levelInfo.currentXp} / {levelInfo.nextLevelXp} XP to Level {levelInfo.level + 1}
          </div>
        </div>

        <div className="h-4 w-full rounded-xl bg-blue-100 dark:bg-[#FFFDF7]/10 overflow-hidden">
          <div
            className="h-full rounded-xl bg-gradient-to-r from-amber-400 via-orange-400 to-blue-500 transition-all duration-300"
            style={{ width: `${Math.max(4, levelInfo.percent)}%` }}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-6 pt-2 border-t-2 border-[#1A2238]/25 dark:border-white/20">
          {[
            { label: 'Quests done', val: `${progress.completedLessons.length}/${ALL_LESSONS.length}` },
            { label: 'Total twists', val: progress.totalMoves.toLocaleString() },
            { label: 'Timed solves', val: progress.solveHistory.length.toString() },
            { label: 'Best time', val: formatTimeMs(stats.best) },
            { label: 'Streak', val: `${progress.streakDays || 0} ${(progress.streakDays || 0) === 1 ? 'day' : 'days'}` },
          ].map((k) => (
            <div key={k.label}>
              <div className="text-xs font-bold text-slate-600 dark:text-slate-300">{k.label}</div>
              <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#172033] dark:text-white">
                {k.val}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Course completion breakdown */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-[#172033] dark:text-white">
            World Progress
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('learn')}
            className="text-sm font-bold text-blue-600 dark:text-amber-300 hover:underline cursor-pointer"
          >
            Go to Academy →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {COURSES.map((c) => {
            const done = c.lessons.filter((l) => progress.completedLessons.includes(l.id)).length;
            const pct = Math.round((done / c.lessons.length) * 100);
            return (
              <div
                key={c.id}
                className="rounded-xl border-2 border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] p-5 space-y-3"
              >
                <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
                  <span className="font-mono">World {c.number} · {c.level}</span>
                  <span className="tabular-nums">{pct}%</span>
                </div>
                <div className="font-display text-lg font-bold text-[#172033] dark:text-white">
                  {c.title}
                </div>
                <div className="h-2.5 w-full rounded-xl bg-slate-200 dark:bg-[#FFFDF7]/10 overflow-hidden">
                  <div
                    className="h-full rounded-xl"
                    style={{ width: `${pct}%`, backgroundColor: c.accentColor }}
                  />
                </div>
                <div className="text-xs font-semibold text-slate-500 tabular-nums">
                  {done} of {c.lessons.length} quests finished
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Achievements Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-[#172033] dark:text-white">
            Shiny Badges
          </h2>
          <span className="text-sm font-mono font-bold tabular-nums text-blue-600 dark:text-amber-300">
            {unlockedCount} / {ACHIEVEMENTS.length} won
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ACHIEVEMENTS.map((ach) => {
            const isUnlocked = Boolean(progress.achievements[ach.id]);
            return (
              <div
                key={ach.id}
                className={`rounded-xl border-2 p-5 flex items-start gap-4 transition-colors ${
                  isUnlocked
                    ? 'border-amber-400 bg-amber-50 dark:bg-[#FACC15]/15'
                    : 'border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] opacity-75'
                }`}
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    isUnlocked
                      ? 'bg-[#FACC15] text-[#172033]'
                      : 'bg-blue-50 dark:bg-[#FFFDF7]/10 text-slate-400'
                  }`}
                >
                  {isUnlocked ? <Check className="w-5 h-5" /> : <Award className="w-5 h-5" />}
                </div>
                <div className="min-w-0">
                  <div className="font-display text-base font-bold text-[#172033] dark:text-white">
                    {ach.title}
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
                    {ach.description}
                  </p>
                  <div className="mt-2 text-xs font-mono font-bold text-amber-600 dark:text-amber-300">
                    +{ach.xp} XP · {isUnlocked ? 'Unlocked!' : 'Keep going!'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
};
