/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  Layers,
  Play,
  RotateCcw,
} from 'lucide-react';
import { Cube3D } from '../components/cube/Cube3D';
import { MoveKeypad } from '../components/cube/MoveKeypad';
import { CUBE_ASSETS } from '../data/assets';
import { ALL_LESSONS, COURSES, LessonData } from '../data/curriculum';
import { analyzeStages, getHighlightedIdsForStage } from '../cube/engine';
import { useCubeController } from '../hooks/useCubeController';
import { CubeSettings, UserProgress } from '../types';
import { playSuccessChime } from '../utils/audio';

interface LearnViewProps {
  settings: CubeSettings;
  progress: UserProgress;
  initialLessonId?: string | null;
  onCompleteLesson: (lesson: LessonData) => void;
  onMoveExecuted: (notation: string) => void;
  onCelebrate?: () => void;
}

const COURSE_ART: Record<string, string> = {
  'course-1': CUBE_ASSETS.labBlueprint,
  'course-2': CUBE_ASSETS.heroIsland,
  'course-3': CUBE_ASSETS.courseSpeed,
  'course-4': CUBE_ASSETS.worldAlgorithms,
  'course-5': CUBE_ASSETS.worldSpeedTimer,
  'course-6': CUBE_ASSETS.worldVariants,
};

export const LearnView: React.FC<LearnViewProps> = ({
  settings,
  progress,
  initialLessonId,
  onCompleteLesson,
  onMoveExecuted,
  onCelebrate,
}) => {
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(initialLessonId ?? null);
  const [lessonTab, setLessonTab] = useState<'guide' | 'mistakes' | 'quiz'>('guide');
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [exercisePassed, setExercisePassed] = useState(false);
  const [lessonMoves, setLessonMoves] = useState<string[]>([]);
  const [exploded, setExploded] = useState(0);
  const [xray, setXray] = useState(false);
  const [partySpinSeq, setPartySpinSeq] = useState(0);

  const activeLesson = useMemo(
    () => ALL_LESSONS.find((l) => l.id === selectedLessonId) ?? null,
    [selectedLessonId]
  );

  const cube = useCubeController({
    soundEnabled: settings.soundEnabled,
    onMoveExecuted: (notation) => {
      setLessonMoves((prev) => [...prev, notation]);
      onMoveExecuted(notation);
    },
  });

  useEffect(() => {
    if (initialLessonId !== undefined) {
      setSelectedLessonId(initialLessonId ?? null);
    }
  }, [initialLessonId]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
  }, [selectedLessonId]);

  useEffect(() => {
    if (!activeLesson) return;
    setLessonTab('guide');
    setSelectedAnswer(null);
    setQuizFeedback(null);
    setExercisePassed(false);
    setLessonMoves([]);
    setExploded(activeLesson.explodedDefault ?? 0);
    if (activeLesson.setupAlgorithm) {
      cube.applyInstantAlgorithm(activeLesson.setupAlgorithm, true);
    } else {
      cube.reset();
    }
  }, [activeLesson?.id]);

  useEffect(() => {
    if (!activeLesson?.exerciseTarget || exercisePassed) return;
    const t = activeLesson.exerciseTarget;
    if (t.type === 'moves-count' && lessonMoves.length >= (t.minMoves ?? 2)) {
      setExercisePassed(true);
      setPartySpinSeq((n) => n + 1);
      onCelebrate?.();
      if (settings.soundEnabled) playSuccessChime();
    } else if (t.type === 'perform-alg' && t.algorithm) {
      const targetJoined = t.algorithm.trim().replace(/\s+/g, ' ');
      const recent = lessonMoves.join(' ');
      if (recent.includes(targetJoined)) {
        setExercisePassed(true);
        setPartySpinSeq((n) => n + 1);
        onCelebrate?.();
        if (settings.soundEnabled) playSuccessChime();
      }
    } else if (t.type === 'stage' && t.stage) {
      const status = analyzeStages(cube.cubeState);
      if (status[t.stage]) {
        setExercisePassed(true);
        setPartySpinSeq((n) => n + 1);
        onCelebrate?.();
        if (settings.soundEnabled) playSuccessChime();
      }
    }
  }, [cube.cubeState, lessonMoves, activeLesson, exercisePassed, settings.soundEnabled]);

  const highlightedIds = useMemo(() => {
    if (!activeLesson?.highlightStage) return [];
    return getHighlightedIdsForStage(cube.cubeState, activeLesson.highlightStage);
  }, [activeLesson, cube.cubeState]);

  const handleRunDemo = () => {
    if (!activeLesson?.demoAlgorithm) return;
    if (activeLesson.setupAlgorithm) {
      cube.applyInstantAlgorithm(activeLesson.setupAlgorithm, true);
    } else {
      cube.reset();
    }
    window.setTimeout(() => {
      cube.enqueueAlgorithm(activeLesson.demoAlgorithm!, true);
    }, 180);
  };

  const handleQuizSubmit = () => {
    if (!activeLesson || selectedAnswer === null) return;
    const ok = selectedAnswer === activeLesson.knowledgeCheck.correctIndex;
    setQuizFeedback(ok ? 'correct' : 'wrong');
    if (ok) {
      onCelebrate?.();
      if (settings.soundEnabled) playSuccessChime();
    }
  };

  const handleFinishLesson = () => {
    if (!activeLesson) return;
    onCompleteLesson(activeLesson);
    const idx = ALL_LESSONS.findIndex((l) => l.id === activeLesson.id);
    if (idx >= 0 && idx < ALL_LESSONS.length - 1) {
      setSelectedLessonId(ALL_LESSONS[idx + 1].id);
    } else {
      setSelectedLessonId(null);
    }
  };

  // --- COURSE LIBRARY VIEW ---
  if (!activeLesson) {
    return (
      <main className="mx-auto max-w-[1440px] px-4 sm:px-8 py-8 space-y-10">
        <section className="rounded-2xl bg-[#FFFDF7] dark:bg-[#1E2540] border-2 border-[#1A2238] dark:border-white/20 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-center space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={CUBE_ASSETS.cubyCelebrate}
                alt="Cuby waving hello"
                referrerPolicy="no-referrer"
                className="cv-float h-12 w-12 rounded-xl bg-[#E0F2FE] object-cover" decoding="sync"/>
              <span className="text-sm font-bold text-blue-600 dark:text-amber-300">
                Cuby’s Quest Academy
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
              Learn to solve the cube one fun quest at a time
            </h1>
            <p className="text-base font-medium text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
              Six vibrant worlds with unique artwork take you from your very first twist to speedy solves. Every quest includes a live 3D cube, X-Ray mode, and XP stars.
            </p>
          </div>
          <div className="lg:col-span-6 min-h-[260px] bg-gradient-to-br from-sky-200 to-blue-100 dark:from-blue-950 dark:to-slate-900 overflow-hidden">
            <img
              src={CUBE_ASSETS.heroIsland}
              alt="Colorful Rubik's Cube playground island with slides and golden star tiles"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover" decoding="sync"/>
          </div>
        </section>

        <div className="space-y-6">
          {COURSES.map((course) => {
            const doneCount = course.lessons.filter((l) =>
              progress.completedLessons.includes(l.id)
            ).length;
            const pct = Math.round((doneCount / course.lessons.length) * 100);
            const artUrl = COURSE_ART[course.id] ?? CUBE_ASSETS.labBlueprint;
            return (
              <section
                key={course.id}
                className="rounded-2xl bg-[#FFFDF7] dark:bg-[#1E2540] p-5 sm:p-6 border-2 border-[#1A2238] dark:border-white/20"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-4 space-y-3">
                    <div className="aspect-[16/9] w-full rounded-xl overflow-hidden bg-gradient-to-br from-blue-100 to-amber-100 dark:from-blue-900/40 dark:to-indigo-900/40 border-2 border-[#1A2238]/25 dark:border-white/10">
                      <img
                        src={artUrl}
                        alt={course.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover" decoding="sync"/>
                    </div>
                    <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      <span>World {course.number}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{course.level}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums text-blue-600 dark:text-amber-300">
                        {doneCount}/{course.lessons.length} done
                      </span>
                    </div>
                    <h2 className="font-display text-2xl font-bold text-[#172033] dark:text-white">
                      {course.title}
                    </h2>
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
                      {course.description}
                    </p>
                    <div className="h-3 w-full rounded-xl bg-slate-200 dark:bg-[#FFFDF7]/10 overflow-hidden">
                      <div
                        className="h-full rounded-xl transition-all duration-300"
                        style={{ width: `${pct}%`, backgroundColor: course.accentColor }}
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {course.lessons.map((lesson) => {
                      const done = progress.completedLessons.includes(lesson.id);
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => setSelectedLessonId(lesson.id)}
                          className={`bento-card rounded-xl p-4 flex items-center justify-between gap-3 text-left cursor-pointer ring-1 transition-colors ${
                            done
                              ? 'bg-emerald-50/80 ring-emerald-300 dark:bg-[#34D399]/12 dark:ring-emerald-400/40'
                              : 'bg-slate-50/80 ring-slate-200/80 hover:ring-blue-400 dark:bg-[#19233B] dark:border-white/20 dark:hover:ring-amber-400/60'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-mono font-bold ${
                                done
                                  ? 'bg-[#34D399] text-[#1A2238]'
                                  : 'bg-[#FACC15] text-[#172033]'
                              }`}
                            >
                              {done ? <Check className="w-4 h-4" /> : lesson.number}
                            </span>
                            <div className="min-w-0">
                              <div className="font-display font-bold text-sm text-[#172033] dark:text-white truncate">
                                {lesson.title}
                              </div>
                              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate">
                                {lesson.duration} · +{lesson.xp} XP
                              </div>
                            </div>
                          </div>
                          <span className="text-xs font-bold text-blue-600 dark:text-amber-300 shrink-0">
                            {done ? 'Replay' : 'Go!'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      </main>
    );
  }

  // --- INTERACTIVE LESSON WORKSPACE ---
  const isCompleted = progress.completedLessons.includes(activeLesson.id);
  const currentIdx = ALL_LESSONS.findIndex((l) => l.id === activeLesson.id);
  const prevLesson = currentIdx > 0 ? ALL_LESSONS[currentIdx - 1] : null;
  const nextLesson = currentIdx < ALL_LESSONS.length - 1 ? ALL_LESSONS[currentIdx + 1] : null;

  return (
    <main className="mx-auto max-w-[1440px] px-4 sm:px-8 py-6">
      <div className="flex items-center justify-between gap-4 mb-5">
        <button
          type="button"
          onClick={() => setSelectedLessonId(null)}
          className="toy-btn inline-flex items-center gap-1.5 rounded-xl border-2 border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] px-3.5 py-2 text-sm font-bold text-blue-700 dark:text-amber-300 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Quests</span>
        </button>

        <div className="text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums">
          Quest {activeLesson.number} · {activeLesson.duration} · +{activeLesson.xp} XP
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive 3D Stage */}
        <section className="lg:col-span-7 space-y-4">
          <div className="cv-stage-bg relative h-[380px] sm:h-[440px] rounded-xl border-2 border-[#1A2238] dark:border-white/20 overflow-hidden">
            <Cube3D
              cubeState={cube.cubeState}
              settings={settings}
              exploded={exploded}
              xrayMode={xray}
              partySpinSeq={partySpinSeq}
              highlightedIds={highlightedIds}
              onDragTurn={(m) => cube.enqueueMove(m, true)}
              activeTurn={cube.activeTurn}
            />

            <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFFDF7] dark:bg-[#1E2540] px-3 py-2 border-2 border-[#1A2238] dark:border-white/20">
              <div className="flex items-center gap-1.5">
                {activeLesson.demoAlgorithm && (
                  <button
                    type="button"
                    onClick={handleRunDemo}
                    aria-label="Play demo moves"
                    title="Show Me!"
                    className="toy-btn inline-flex items-center gap-1.5 rounded-xl border-2 border-[#1A2238] bg-[#FACC15] px-3 h-9 text-xs font-extrabold text-[#1A2238] hover:bg-[#F5BC0B] cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Show</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setLessonMoves([]);
                    if (activeLesson.setupAlgorithm) {
                      cube.applyInstantAlgorithm(activeLesson.setupAlgorithm, true);
                    } else {
                      cube.reset();
                    }
                  }}
                  aria-label="Try again / Reset cube"
                  title="Try Again"
                  className="toy-btn inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#1A2238] dark:border-white/25 bg-[#FFE3EE] dark:bg-[#232A4A] text-[#1A2238] dark:text-[#FFFDF7] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setXray((v) => !v)}
                  aria-pressed={xray}
                  aria-label="Toggle X-Ray core"
                  title="X-Ray Core"
                  className={`toy-btn inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#1A2238] dark:border-white/25 cursor-pointer ${
                    xray
                      ? 'bg-[#38BDF8] text-[#1A2238]'
                      : 'bg-[#DFF4FF] dark:bg-[#232A4A] text-[#1A2238] dark:text-[#38BDF8]'
                  }`}
                >
                  <Eye className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#FB923C] shrink-0" />
                <input
                  id="lesson-explode"
                  type="range"
                  aria-label="Pop open cube layers"
                  min={0}
                  max={1}
                  step={0.05}
                  value={exploded}
                  onChange={(e) => setExploded(Number(e.target.value))}
                  className="cv-slider w-20 bg-[#FFE8D6] dark:bg-white/20"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border-2 border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] p-5 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="font-display text-base text-[#172033] dark:text-white">
                Your turn to twist!
              </span>
              <span
                className={
                  exercisePassed
                    ? 'text-emerald-600 dark:text-emerald-300'
                    : 'text-blue-600 dark:text-amber-300'
                }
              >
                {exercisePassed ? 'Awesome! You did it!' : 'Try the buttons below'}
              </span>
            </div>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
              {activeLesson.exercisePrompt}
            </p>
            <MoveKeypad onMove={(m) => cube.enqueueMove(m, true)} compact />
          </div>
        </section>

        {/* Right: Structured Concept Deck with Cuby */}
        <section className="lg:col-span-5 rounded-2xl border-2 border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] p-6 space-y-5">
          <div className="flex items-start gap-3.5">
            <img
              src={CUBE_ASSETS.cubyCelebrate}
              alt="Cuby coach"
              referrerPolicy="no-referrer"
              className="h-14 w-14 shrink-0 rounded-xl bg-[#E0F2FE] object-cover" decoding="sync"/>
            <div>
              <div className="text-xs font-bold text-blue-600 dark:text-amber-300">
                {activeLesson.difficulty} · {activeLesson.duration}
              </div>
              <h1 className="font-display text-2xl font-bold text-[#172033] dark:text-white">
                {activeLesson.title}
              </h1>
              <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300">
                {activeLesson.objective}
              </p>
            </div>
          </div>

          {/* Segmented content tabs */}
          <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-blue-50 dark:bg-[#1E2540]">
            {[
              { id: 'guide' as const, label: 'How It Works' },
              { id: 'mistakes' as const, label: 'Oops & Fixes' },
              { id: 'quiz' as const, label: 'Mini Quiz' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLessonTab(tab.id)}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                  lessonTab === tab.id
                    ? 'bg-[#38BDF8] text-[#1A2238] dark:bg-[#FACC15] dark:text-[#172033]'
                    : 'text-slate-600 hover:text-blue-700 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {lessonTab === 'guide' && (
            <div className="space-y-4 text-sm font-medium leading-relaxed text-slate-700 dark:text-slate-200">
              {activeLesson.explanation.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}

              {activeLesson.demoAlgorithm && (
                <div className="rounded-xl border-2 border-amber-300 dark:border-amber-400/40 bg-amber-50 dark:bg-[#FACC15]/10 p-4">
                  <div className="text-xs font-bold text-amber-700 dark:text-amber-300 mb-1">
                    Secret move combo
                  </div>
                  <div className="font-mono text-base font-bold text-[#172033] dark:text-white">
                    {activeLesson.demoAlgorithm.replace(/'/g, '′')}
                  </div>
                </div>
              )}

              <div className="space-y-2 pt-3 border-t-2 border-[#1A2238]/25 dark:border-white/20">
                <h3 className="font-display text-base font-bold text-[#172033] dark:text-white">
                  Step by step
                </h3>
                <ol className="space-y-2 list-decimal list-inside text-slate-600 dark:text-slate-300">
                  {activeLesson.steps.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ol>
              </div>
            </div>
          )}

          {lessonTab === 'mistakes' && (
            <div className="space-y-5 text-sm font-medium">
              <div>
                <h3 className="font-display text-base font-bold text-orange-600 dark:text-orange-300 mb-2">
                  Watch out for these!
                </h3>
                <ul className="space-y-2 text-slate-600 dark:text-slate-300 list-disc list-inside">
                  {activeLesson.commonMistakes.map((m, idx) => (
                    <li key={idx}>{m}</li>
                  ))}
                </ul>
              </div>
              <div className="pt-4 border-t-2 border-[#1A2238]/25 dark:border-white/20">
                <h3 className="font-display text-base font-bold text-emerald-600 dark:text-emerald-300 mb-2">
                  Easy fixes
                </h3>
                <ul className="space-y-2 text-slate-600 dark:text-slate-300 list-disc list-inside">
                  {activeLesson.troubleshooting.map((m, idx) => (
                    <li key={idx}>{m}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {lessonTab === 'quiz' && (
            <div className="space-y-4">
              <p className="font-display text-base font-bold text-[#172033] dark:text-white">
                {activeLesson.knowledgeCheck.question}
              </p>
              <div className="space-y-2">
                {activeLesson.knowledgeCheck.options.map((opt, idx) => {
                  const selected = selectedAnswer === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedAnswer(idx);
                        setQuizFeedback(null);
                      }}
                      className={`toy-btn w-full text-left rounded-xl border-2 border-b-2 px-4 py-3 text-sm font-bold cursor-pointer ${
                        selected
                          ? 'border-blue-500 bg-blue-50 text-blue-800 dark:border-amber-400 dark:bg-[#FACC15]/15 dark:text-white'
                          : 'border-slate-200 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1C284D] text-slate-700 dark:text-slate-200 hover:border-blue-300'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                disabled={selectedAnswer === null}
                onClick={handleQuizSubmit}
                className="toy-btn w-full rounded-xl bg-[#38BDF8] text-[#1A2238] border-2 border-[#1A2238] py-3 text-sm font-extrabold disabled:opacity-40 cursor-pointer"
              >
                Check My Answer!
              </button>
              {quizFeedback && (
                <div
                  className={`rounded-xl border-2 p-4 text-sm font-bold leading-relaxed ${
                    quizFeedback === 'correct'
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-800 dark:bg-[#34D399]/15 dark:text-emerald-200'
                      : 'border-orange-400 bg-orange-50 text-orange-800 dark:bg-orange-500/15 dark:text-orange-200'
                  }`}
                >
                  {quizFeedback === 'correct' ? 'You nailed it! ' : 'Nice try! '}
                  <span className="font-medium">{activeLesson.knowledgeCheck.explanation}</span>
                </div>
              )}
            </div>
          )}

          {/* Footer lesson navigation */}
          <div className="pt-5 border-t-2 border-[#1A2238]/25 dark:border-white/20 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={!prevLesson}
              onClick={() => prevLesson && setSelectedLessonId(prevLesson.id)}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-500 hover:text-blue-600 dark:hover:text-amber-300 disabled:opacity-35 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              onClick={handleFinishLesson}
              className="toy-btn inline-flex items-center gap-2 rounded-xl bg-[#34D399] border-2 border-[#1A2238] px-5 py-2.5 text-sm font-extrabold text-[#1A2238] hover:bg-[#20C58A] cursor-pointer whitespace-nowrap"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {isCompleted
                  ? nextLesson
                    ? 'Next Quest'
                    : 'All Quests'
                  : `Finish Quest (+${activeLesson.xp} XP)`}
              </span>
              {nextLesson && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
};
