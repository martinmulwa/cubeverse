/**
 * CUBEVERSE Home — Interactive 3D hero stage and Cube Island bento showcase.
 * @author MULWA
 */
import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Eye,
  Hand,
  Layers,
  RotateCcw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { Cube3D } from '../components/cube/Cube3D';
import {
  DoodleCloud,
  DoodleFlag,
  DoodleHeartSpark,
  DoodleMusicNotes,
  DoodlePieceLegend,
  DoodleRainbowArc,
  DoodleSparkBurst,
  DoodleSquiggle,
  DoodleStar,
  DoodleTileStrip,
  PatternDrawing,
} from '../components/ui/CubeDoodles';
import { CUBE_ASSETS } from '../data/assets';
import { MAGIC_TRICKS } from '../data/tricks';
import { ALL_LESSONS, COURSES } from '../data/curriculum';
import { getLevelInfo } from '../data/achievements';
import { computeSolveStats, formatTimeMs, getTodayKey } from '../utils/storage';
import { useCubeController } from '../hooks/useCubeController';
import { CubeSettings, NavSection, UserProgress } from '../types';

interface HomeViewProps {
  settings: CubeSettings;
  progress: UserProgress;
  onNavigate: (section: NavSection, lessonId?: string) => void;
  onMoveExecuted: (notation: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  settings,
  progress,
  onNavigate,
  onMoveExecuted,
}) => {
  const heroCube = useCubeController({
    soundEnabled: settings.soundEnabled,
    onMoveExecuted,
  });
  const [exploded, setExploded] = useState(0);
  const [xray, setXray] = useState(false);
  const [partySpinSeq, setPartySpinSeq] = useState(0);
  const [activeTrick, setActiveTrick] = useState<string | null>(null);

  const stats = useMemo(() => computeSolveStats(progress.solveHistory), [progress.solveHistory]);
  const levelInfo = useMemo(() => getLevelInfo(progress.xp), [progress.xp]);
  const todayDone = progress.dailyCompletedDates.includes(getTodayKey());

  const nextLesson = useMemo(() => {
    return ALL_LESSONS.find((l) => !progress.completedLessons.includes(l.id)) ?? ALL_LESSONS[0];
  }, [progress.completedLessons]);

  const pctComplete = Math.round((progress.completedLessons.length / ALL_LESSONS.length) * 100);
  const badgeCount = Object.keys(progress.achievements).length;

  const handleTrick = (trickId: string, algorithm: string) => {
    setActiveTrick(trickId);
    heroCube.reset();
    window.setTimeout(() => {
      heroCube.enqueueAlgorithm(algorithm, true);
    }, 50);
  };

  return (
    <main className="cv-canvas-dots mx-auto max-w-[1440px] px-4 sm:px-8 pb-16">
      {/* 1. Vibrant Playful Kawaii Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-center pt-5 pb-8 lg:pt-8 lg:pb-10">
        <div className="lg:col-span-5 space-y-5">
          {/* Cute mascot speech card */}
          <div className="flex items-center gap-3.5 rounded-2xl border-2 border-[#1A2238] dark:border-white/25 bg-[#FFE3EE] dark:bg-[#232A4A] p-3">
            <div className="cv-float h-16 w-16 shrink-0 rounded-2xl border-2 border-[#1A2238] dark:border-white/25 bg-[#FFFDF7] overflow-hidden">
              <img
                src={CUBE_ASSETS.cubyCelebrate}
                alt="Cuby waving happily"
                loading="eager"
                decoding="sync"
                fetchPriority="high"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#1A2238] dark:text-[#FFFDF7] leading-snug">
                Hi, I’m Cuby! Drag any sticker on the cube to twist it, or tap a magic pattern.
              </p>
            </div>
            <DoodleHeartSpark className="hidden sm:block w-6 h-6 shrink-0 cv-wiggle" />
          </div>

          <div className="space-y-3 relative">
            <h1 className="font-display text-[clamp(2.4rem,4.5vw,3.85rem)] font-extrabold leading-[1.04] tracking-tight text-[#1A2238] dark:text-[#FFFDF7]">
              Twist, play &amp; solve the{' '}
              <span className="relative inline-block text-[#FF4D8D] dark:text-[#FACC15]">
                magic cube
                <DoodleSquiggle
                  color={settings.theme === 'dark' ? '#38BDF8' : '#38BDF8'}
                  className="w-full h-3 mt-0.5 block"
                />
              </span>
            </h1>

            <p className="text-base sm:text-lg font-medium leading-relaxed text-[#1A2238]/75 dark:text-[#FFFDF7]/75 max-w-md">
              Made for curious beginners and puzzle fans alike. Learn step by step with tactile 3D cube controls and playful mini-games.
            </p>
          </div>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('learn', nextLesson.id)}
              className="toy-btn inline-flex items-center gap-2 rounded-2xl border-2 border-[#1A2238] dark:border-[#FACC15] bg-[#FACC15] px-6 py-3 text-base font-extrabold text-[#1A2238] hover:bg-[#F5BC0B] cursor-pointer whitespace-nowrap"
            >
              <span>{progress.completedLessons.length > 0 ? 'Continue Quest' : 'Start First Quest'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('games')}
              className="toy-btn inline-flex items-center gap-2 rounded-2xl border-2 border-[#1A2238] dark:border-[#38BDF8] bg-[#38BDF8] px-5 py-3 text-base font-extrabold text-[#1A2238] hover:bg-[#22B0F0] cursor-pointer whitespace-nowrap"
            >
              <span>Play Games</span>
            </button>
          </div>

          {/* Minimalist metadata line */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-bold text-[#1A2238]/75 dark:text-[#FFFDF7]/80">
            <span>{COURSES.length} worlds</span>
            <span aria-hidden="true">·</span>
            <span>{ALL_LESSONS.length} quests</span>
            <span aria-hidden="true">·</span>
            <span>10 games</span>
            <span aria-hidden="true">·</span>
            <span>Direct 3D drag turns</span>
          </div>

          {/* Playful level progress card */}
          <div className="rounded-2xl border-2 border-[#1A2238] dark:border-white/25 bg-[#DCFAED] dark:bg-[#1E2542] p-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#1A2238]/70 dark:text-[#34D399] tabular-nums">
                Level {levelInfo.level} · {levelInfo.title} · {progress.xp} XP
              </div>
              <div className="font-display text-sm sm:text-base font-extrabold text-[#1A2238] dark:text-[#FFFDF7] truncate">
                Up next: {nextLesson.title}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tutor')}
              className="toy-btn rounded-xl border-2 border-[#1A2238] bg-[#34D399] px-3.5 py-2 text-xs font-extrabold text-[#1A2238] hover:bg-[#20C58A] whitespace-nowrap shrink-0 cursor-pointer"
            >
              Tutor →
            </button>
          </div>
        </div>

        {/* Right: Playful Pastel 3D Cube Stage with compact icon-only dock */}
        <div className="lg:col-span-7 space-y-3">
          <div className="cv-stage-bg relative h-[360px] sm:h-[445px] lg:h-[495px] rounded-3xl border-2 border-[#1A2238] dark:border-white/25 overflow-hidden">
            {/* Joyful corner SVG stickers */}
            <DoodleSparkBurst className="hidden sm:block pointer-events-none absolute top-4 left-4 w-9 h-9" />
            <DoodleRainbowArc className="hidden sm:block pointer-events-none absolute bottom-4 left-4 w-14 h-9 opacity-90" />
            <DoodleCloud className="hidden sm:block pointer-events-none absolute top-4 right-5 w-14 h-9 opacity-95" />
            <DoodleStar color="#FACC15" className="hidden sm:block cv-wiggle pointer-events-none absolute bottom-5 right-5 w-8 h-8" />

            <div className="pointer-events-none absolute top-3.5 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full border-2 border-[#1A2238]/20 dark:border-white/25 bg-[#FFFDF7] dark:bg-[#151A30] px-3.5 py-1 text-xs font-bold text-[#1A2238] dark:text-[#FFFDF7] whitespace-nowrap">
              <Hand className="w-3.5 h-3.5 text-[#FF4D8D] dark:text-[#FACC15] shrink-0" />
              <span>Drag a sticker to twist<span className="hidden sm:inline"> · Drag outside to spin</span></span>
            </div>

            <Cube3D
              cubeState={heroCube.cubeState}
              settings={settings}
              exploded={exploded}
              xrayMode={xray}
              partySpinSeq={partySpinSeq}
              activeTurn={heroCube.activeTurn}
              onDragTurn={(n) => heroCube.enqueueMove(n, true)}
              autoOrbit={!heroCube.isPlaying}
              floating
              compact
            />

            {/* Crisp icon-only 3D utility dock — zero clutter, fits even 360px phones */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-2xl border-2 border-[#1A2238] dark:border-white/25 bg-[#FFFDF7] dark:bg-[#151A30] p-1.5">
              <button
                type="button"
                onClick={() => setPartySpinSeq((n) => n + 1)}
                aria-label="Party spin flip with 3D confetti"
                title="Party Spin"
                className="toy-btn inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#1A2238] bg-[#FACC15] text-[#1A2238] hover:bg-[#F5BC0B] cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTrick(null);
                  heroCube.scramble(18, false);
                }}
                aria-label="Mix up cube"
                title="Mix Up"
                className="toy-btn inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#1A2238] dark:border-white/25 bg-[#FFE3EE] dark:bg-[#232A4A] text-[#1A2238] dark:text-[#FFFDF7] hover:bg-[#FFC7DC] cursor-pointer"
              >
                <Shuffle className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setXray((v) => !v)}
                aria-pressed={xray}
                aria-label="Toggle X-Ray core view"
                title={xray ? 'Hide X-Ray' : 'X-Ray Core'}
                className={`toy-btn inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#1A2238] dark:border-white/25 cursor-pointer ${
                  xray
                    ? 'bg-[#38BDF8] text-[#1A2238]'
                    : 'bg-[#DFF4FF] dark:bg-[#232A4A] text-[#1A2238] dark:text-[#38BDF8]'
                }`}
              >
                <Eye className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setExploded((v) => (v > 0 ? 0 : 0.68))}
                aria-pressed={exploded > 0}
                aria-label={exploded > 0 ? 'Snap cube together' : 'Pop cube open'}
                title={exploded > 0 ? 'Close Cube' : 'Pop Open'}
                className={`toy-btn inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#1A2238] dark:border-white/25 cursor-pointer ${
                  exploded > 0
                    ? 'bg-[#FB923C] text-[#1A2238]'
                    : 'bg-[#FFE8D6] dark:bg-[#232A4A] text-[#1A2238] dark:text-[#FB923C]'
                }`}
              >
                <Layers className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTrick(null);
                  setExploded(0);
                  setXray(false);
                  heroCube.reset();
                }}
                aria-label="Reset cube"
                title="Reset"
                className="toy-btn inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#1A2238] dark:border-white/25 bg-[#EDE6FF] dark:bg-[#232A4A] text-[#1A2238] dark:text-[#FFFDF7] hover:bg-[#DDD0FF] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Colorful rounded Magic Pattern buttons */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {MAGIC_TRICKS.map((trick, idx) => {
              const selected = activeTrick === trick.id;
              const tints = [
                'bg-[#DFF4FF] dark:bg-[#1E2542]',
                'bg-[#FFE3EE] dark:bg-[#1E2542]',
                'bg-[#EDE6FF] dark:bg-[#1E2542]',
                'bg-[#DCFAED] dark:bg-[#1E2542]',
                'bg-[#FFE8D6] dark:bg-[#1E2542]',
                'bg-[#FFF3B0] dark:bg-[#1E2542]',
              ];
              return (
                <button
                  key={trick.id}
                  type="button"
                  onClick={() => handleTrick(trick.id, trick.algorithm)}
                  className={`toy-btn flex flex-col items-center gap-1.5 rounded-2xl border-2 p-2.5 text-center cursor-pointer ${
                    selected
                      ? 'border-[#1A2238] bg-[#FACC15] text-[#1A2238]'
                      : `border-[#1A2238]/25 dark:border-white/20 ${tints[idx % tints.length]} text-[#1A2238] dark:text-[#FFFDF7] hover:border-[#1A2238]`
                  }`}
                >
                  <PatternDrawing pattern={trick.id} className="w-8 h-8 shrink-0" />
                  <span className="text-xs font-bold leading-tight whitespace-nowrap truncate max-w-full">
                    {trick.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Cute smiling tile strip divider */}
      <div className="py-3 flex justify-center">
        <DoodleTileStrip className="w-full max-w-xl h-5 opacity-95" />
      </div>

      {/* 2. Colorful Modern Bento Showcase — 6 Unique Illustrations */}
      <section className="pt-5 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-center gap-3">
            <DoodleFlag className="w-9 h-9 shrink-0 hidden sm:block" />
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1A2238] dark:text-[#FFFDF7]">
                Explore Cube Island
              </h2>
              <p className="text-sm sm:text-base font-medium text-[#1A2238]/70 dark:text-[#FFFDF7]/70 mt-0.5">
                Learn step-by-step, peek inside the core, and race your own best times.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="text-sm font-extrabold text-[#FF4D8D] dark:text-[#FACC15] underline underline-offset-4 cursor-pointer whitespace-nowrap"
          >
            {badgeCount} trophies · Trophy Room →
          </button>
        </div>

        {/* Row 1: 7 / 5 split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <button
            type="button"
            onClick={() => onNavigate('learn')}
            className="bento-card lg:col-span-7 text-left rounded-3xl border-2 border-[#1A2238] dark:border-white/25 bg-[#DFF4FF] dark:bg-[#1E2542] overflow-hidden cursor-pointer flex flex-col justify-between"
          >
            <div className="aspect-[16/9] lg:aspect-auto lg:h-[295px] w-full bg-[#FFFDF7] border-b-2 border-[#1A2238] dark:border-white/20 overflow-hidden">
              <img
                src={CUBE_ASSETS.heroIsland}
                alt="Playful explorers waving next to a smiling Rubik's cube house"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-6 flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1.5 max-w-md">
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1A2238] dark:text-[#FFFDF7]">
                  Quest Academy
                </h3>
                <p className="text-sm sm:text-[15px] font-medium text-[#1A2238]/80 dark:text-[#FFFDF7]/80 leading-relaxed">
                  {COURSES.length} progressive worlds ({pctComplete}% complete) turning tricky moves into intuitive habits anyone can remember.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#1A2238] bg-[#38BDF8] px-4 py-2 text-sm font-extrabold text-[#1A2238] whitespace-nowrap">
                Explore <ArrowRight className="w-4 h-4" />
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('games')}
            className="bento-card lg:col-span-5 text-left rounded-3xl border-2 border-[#1A2238] dark:border-white/25 bg-[#FFE3EE] dark:bg-[#1E2542] overflow-hidden cursor-pointer flex flex-col justify-between"
          >
            <div className="aspect-[16/10] lg:aspect-auto lg:h-[295px] w-full bg-[#FFFDF7] border-b-2 border-[#1A2238] dark:border-white/20 overflow-hidden">
              <img
                src={CUBE_ASSETS.gamesArcade}
                alt="Cute kawaii mini puzzle arcade cabinet, smiling cube, and stopwatch"
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-6 flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-1.5">
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1A2238] dark:text-[#FFFDF7]">
                  Games Arcade
                </h3>
                <p className="text-sm sm:text-[15px] font-medium text-[#1A2238]/80 dark:text-[#FFFDF7]/80 leading-relaxed">
                  10 playful modes including memory flips, pattern quizzes, move limits, and daily challenges{todayDone ? ' — today’s won!' : '!'}
                </p>
              </div>
              <span className="text-sm font-extrabold text-[#BE185D] dark:text-[#FACC15] whitespace-nowrap">
                Play →
              </span>
            </div>
          </button>
        </div>

        {/* Row 2: 3 distinct vibrant cards with unique kawaii art */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {[
            {
              title: 'Cube Lab & X-Ray',
              desc: 'Pop open the pieces, peek at the inner core, and try real scrambles.',
              cta: 'Open Lab →',
              img: CUBE_ASSETS.labBlueprint,
              alt: 'Cute exploded cube diagram showing a smiling core buddy',
              bg: 'bg-[#DCFAED] dark:bg-[#1E2542]',
              accent: 'text-[#047857] dark:text-[#34D399]',
              target: 'lab' as NavSection,
            },
            {
              title: 'Magic Move Library',
              desc: 'Ride rhythmic algorithms and save your favorite cool sequences.',
              cta: 'Browse →',
              img: CUBE_ASSETS.worldAlgorithms,
              alt: 'Smiling character surfing on colorful Rubik cube tile waves',
              bg: 'bg-[#EDE6FF] dark:bg-[#1E2542]',
              accent: 'text-[#6D28D9] dark:text-[#C4B5FD]',
              target: 'algorithms' as NavSection,
            },
            {
              title: 'Speed Timer',
              desc: `Race real scrambles and beat your best time (${formatTimeMs(stats.best)}).`,
              cta: 'Open Timer →',
              img: CUBE_ASSETS.worldSpeedTimer,
              alt: 'Cheerful runner dashing past a pastel finish ribbon beside a happy stopwatch',
              bg: 'bg-[#FFF3B0] dark:bg-[#1E2542]',
              accent: 'text-[#B45309] dark:text-[#FACC15]',
              target: 'timer' as NavSection,
            },
          ].map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={() => onNavigate(card.target)}
              className={`bento-card text-left rounded-3xl border-2 border-[#1A2238] dark:border-white/25 ${card.bg} overflow-hidden cursor-pointer flex flex-col justify-between`}
            >
              <div>
                <div className="aspect-[4/3] w-full bg-[#FFFDF7] border-b-2 border-[#1A2238] dark:border-white/20 overflow-hidden">
                  <img
                    src={card.img}
                    alt={card.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-5 pb-3 space-y-1.5">
                  <h3 className="font-display text-xl font-extrabold text-[#1A2238] dark:text-[#FFFDF7]">
                    {card.title}
                  </h3>
                  <p className="text-sm sm:text-[15px] font-medium text-[#1A2238]/80 dark:text-[#FFFDF7]/80 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </div>
              <div className={`px-5 pb-5 text-sm font-extrabold ${card.accent}`}>
                {card.cta}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Cute Piece-Family Guide + Waving Puzzle Crew */}
      <section className="pt-10">
        <div className="rounded-3xl border-2 border-[#1A2238] dark:border-white/25 bg-[#FFE8D6] dark:bg-[#1E2542] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-6 sm:p-9 flex flex-col justify-center space-y-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2.5">
                <DoodleMusicNotes className="w-7 h-7 shrink-0" />
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1A2238] dark:text-[#FFFDF7]">
                  Every Rubik’s Cube has just 3 kinds of blocks
                </h2>
              </div>
              <p className="text-sm font-medium text-[#1A2238]/75 dark:text-[#FFFDF7]/75 leading-relaxed">
                Spot these three friendly families and solving becomes totally doable!
              </p>
            </div>

            <div className="space-y-3.5">
              {[
                {
                  type: 'center' as const,
                  title: '6 Centers — 1 color',
                  desc: 'The captains! They stay home and mark each side’s color.',
                },
                {
                  type: 'edge' as const,
                  title: '12 Edges — 2 colors',
                  desc: 'The bridges connecting two neighboring centers.',
                },
                {
                  type: 'corner' as const,
                  title: '8 Corners — 3 colors',
                  desc: 'The outer heroes that lock into the 8 corners.',
                },
              ].map((piece) => (
                <div key={piece.type} className="flex items-center gap-3.5 rounded-2xl border-2 border-[#1A2238]/15 dark:border-white/15 bg-[#FFFDF7] dark:bg-[#151A30]/70 p-2.5">
                  <DoodlePieceLegend type={piece.type} className="w-11 h-11 shrink-0" />
                  <div>
                    <div className="font-display text-base font-extrabold text-[#1A2238] dark:text-[#FFFDF7]">
                      {piece.title}
                    </div>
                    <div className="text-sm font-medium text-[#1A2238]/75 dark:text-[#FFFDF7]/75">
                      {piece.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('solver')}
                className="toy-btn rounded-xl border-2 border-[#1A2238] dark:border-[#FACC15] bg-[#1A2238] dark:bg-[#FACC15] px-5 py-2.5 text-sm font-extrabold text-[#FFFDF7] dark:text-[#1A2238] cursor-pointer"
              >
                Open Solver
              </button>
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                className="toy-btn rounded-xl border-2 border-[#1A2238] dark:border-white/25 bg-[#FFFDF7] dark:bg-[#232A4A] px-5 py-2.5 text-sm font-bold text-[#1A2238] dark:text-[#FFFDF7] cursor-pointer"
              >
                Cube Colors
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[240px] bg-[#FFFDF7] border-t-2 lg:border-t-0 lg:border-l-2 border-[#1A2238] dark:border-white/20 overflow-hidden flex items-center justify-center">
            <img
              src={CUBE_ASSETS.worldVariants}
              alt="Four adorable waving kawaii twisty puzzle buddies: 2x2 cube, 3x3 cube, pyramid, and star"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 4. Vibrant Playful Progress Strip */}
      <section className="pt-8 grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {[
          { label: 'Quests', value: `${progress.completedLessons.length}/${ALL_LESSONS.length}`, sub: `${pctComplete}% done`, bg: 'bg-[#DFF4FF] dark:bg-[#1E2542]' },
          { label: 'XP stars', value: `${progress.xp}`, sub: `Level ${levelInfo.level}`, bg: 'bg-[#FFF3B0] dark:bg-[#1E2542]' },
          { label: 'Twists', value: progress.totalMoves.toLocaleString(), sub: `${progress.streakDays || 0}d streak`, bg: 'bg-[#DCFAED] dark:bg-[#1E2542]' },
          { label: 'Best time', value: formatTimeMs(stats.best), sub: `${badgeCount} trophies`, bg: 'bg-[#FFE3EE] dark:bg-[#1E2542]' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className={`rounded-2xl border-2 border-[#1A2238] dark:border-white/25 p-4 sm:p-5 ${kpi.bg}`}
          >
            <div className="text-sm font-bold text-[#1A2238]/80 dark:text-[#FFFDF7]/80">{kpi.label}</div>
            <div className="mt-1 font-display text-2xl sm:text-3xl font-extrabold tabular-nums text-[#1A2238] dark:text-[#FACC15]">
              {kpi.value}
            </div>
            <div className="mt-0.5 text-xs font-semibold text-[#1A2238]/70 dark:text-[#FFFDF7]/75 tabular-nums">
              {kpi.sub}
            </div>
          </div>
        ))}
      </section>
    </main>
  );
};
