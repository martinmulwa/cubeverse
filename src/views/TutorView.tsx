/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Eye,
  HelpCircle,
  Play,
  RotateCcw,
  Shuffle,
  Undo2,
} from 'lucide-react';
import { Cube3D } from '../components/cube/Cube3D';
import { MoveKeypad } from '../components/cube/MoveKeypad';
import { CUBE_ASSETS } from '../data/assets';
import {
  analyzeStages,
  getHighlightedIdsForStage,
  getYellowCrossPattern,
  isSolved,
} from '../cube/engine';
import { solveCubeByStages } from '../cube/solver';
import { useCubeController } from '../hooks/useCubeController';
import { CubeSettings } from '../types';
import { playSuccessChime } from '../utils/audio';

type TutorMode = 'guided' | 'practice' | 'challenge' | 'demo' | 'explain';

interface TutorViewProps {
  settings: CubeSettings;
  onMoveExecuted: (notation: string) => void;
  onStageVerified: (stageKey: string) => void;
  onCubeSolved: () => void;
  onCelebrate?: () => void;
}

const FRIENDLY_MOVE_NAMES: Record<string, string> = {
  R: 'Turn Red right side UP',
  "R'": 'Turn Red right side DOWN',
  R2: 'Flip Red right side TWICE',
  L: 'Turn Orange left side DOWN',
  "L'": 'Turn Orange left side UP',
  L2: 'Flip Orange left side TWICE',
  U: 'Twist Yellow top LEFT',
  "U'": 'Twist Yellow top RIGHT',
  U2: 'Spin Yellow top TWICE',
  D: 'Twist White bottom RIGHT',
  "D'": 'Twist White bottom LEFT',
  D2: 'Spin White bottom TWICE',
  F: 'Turn Blue front CLOCKWISE',
  "F'": 'Turn Blue front BACK',
  F2: 'Flip Blue front TWICE',
  B: 'Turn Green back CLOCKWISE',
  "B'": 'Turn Green back BACK',
  B2: 'Flip Green back TWICE',
};

const STAGE_META = [
  {
    key: 'whiteCross',
    highlight: 'white-cross',
    title: 'White Cross',
    goal: 'Build a shiny white plus sign on the bottom so every side color matches its middle sticker!',
    lookFor: 'Follow the glowing white edge pieces (2 stickers each). Line up their side color first!',
    why: 'Center stickers never move, so making the white cross builds a strong home base for the whole cube.',
  },
  {
    key: 'whiteCorners',
    highlight: 'white-corners',
    title: 'White Corners',
    goal: 'Drop the 4 white corners into place to finish the whole bottom floor!',
    lookFor: 'Look for the glowing corner blocks with a white sticker on them (3 stickers each).',
    why: 'Our favorite 4-move dance (R U R′ U′) pops corners right into their cozy bottom corner spot.',
  },
  {
    key: 'middleLayer',
    highlight: 'middle-layer',
    title: 'Middle Ring',
    goal: 'Fill the 4 middle-belt edge pieces (the ones with NO yellow sticker).',
    lookFor: 'Spot the glowing edges that don’t have yellow or white.',
    why: 'Each middle move pairs a corner with its matching edge friend and tucks both back safely!',
  },
  {
    key: 'yellowCross',
    highlight: 'yellow-cross',
    title: 'Yellow Cross',
    goal: 'Flip all 4 top yellow edges so they face straight up at the sky!',
    lookFor: 'Check if the top shows a tiny Dot, a bent L-shape, or a straight Line.',
    why: 'F R U R′ U′ F′ gently flips top edges upward without messing up your bottom two floors.',
  },
  {
    key: 'yellowFace',
    highlight: 'yellow-face',
    title: 'Sunny Top Face',
    goal: 'Make the entire top face bright solid yellow!',
    lookFor: 'Find yellow corner stickers peeking out sideways.',
    why: 'The “Spinning Fish” trick (R U R′ U R U2 R′) twists three corners at once while keeping your cross safe!',
  },
  {
    key: 'yellowCorners',
    highlight: 'yellow-corners',
    title: 'Corner Parade',
    goal: 'Move the 4 yellow corners to their matching color walls!',
    lookFor: 'Spot two matching corner stickers on one side — we call them “Headlights”!',
    why: 'This cool swap trades the front corners while keeping the back headlights parked safely.',
  },
  {
    key: 'solved',
    highlight: 'yellow-edges',
    title: 'Final Spin!',
    goal: 'Slide the last top edges into place and WIN THE CUBE!',
    lookFor: 'Find one finished solid side bar and put it in the back.',
    why: 'This final 3-edge cycle hops those last three pieces home without moving a single corner!',
  },
];

export const TutorView: React.FC<TutorViewProps> = ({
  settings,
  onMoveExecuted,
  onStageVerified,
  onCubeSolved,
  onCelebrate,
}) => {
  const [mode, setMode] = useState<TutorMode>('guided');
  const [wrongMoveAlert, setWrongMoveAlert] = useState<string | null>(null);
  const [celebrated, setCelebrated] = useState(false);
  const [xray, setXray] = useState(false);
  const [partySpinSeq, setPartySpinSeq] = useState(0);
  const userMovedRef = useRef(false);
  const lastStageRef = useRef(0);

  const cube = useCubeController({
    soundEnabled: settings.soundEnabled,
    onMoveExecuted,
  });

  useEffect(() => {
    cube.scramble(10, false, 777);
  }, []);

  const stages = useMemo(() => analyzeStages(cube.cubeState), [cube.cubeState]);
  const solvePlan = useMemo(() => solveCubeByStages(cube.cubeState), [cube.cubeState]);
  const currentStage = STAGE_META[Math.min(stages.currentStageIndex, STAGE_META.length - 1)];
  const activeStagePlan = solvePlan.stages[0] ?? null;
  const nextMove = activeStagePlan?.moves[0] ?? null;
  const yellowPattern = stages.middleLayer && !stages.yellowCross ? getYellowCrossPattern(cube.cubeState) : null;
  const solved = isSolved(cube.cubeState);

  useEffect(() => {
    if (!userMovedRef.current || cube.history.length === 0) {
      if (!solved) setCelebrated(false);
      lastStageRef.current = stages.currentStageIndex;
      return;
    }
    if (stages.currentStageIndex > lastStageRef.current) {
      setPartySpinSeq((n) => n + 1);
      onCelebrate?.();
      if (settings.soundEnabled) playSuccessChime();
    }
    lastStageRef.current = stages.currentStageIndex;

    if (stages.whiteCross) onStageVerified('whiteCross');
    if (stages.whiteCorners) onStageVerified('whiteCorners');
    if (stages.middleLayer) onStageVerified('middleLayer');
    if (solved && !celebrated) {
      setCelebrated(true);
      setPartySpinSeq((n) => n + 1);
      onCubeSolved();
      onCelebrate?.();
      if (settings.soundEnabled) playSuccessChime();
    }
    if (!solved) setCelebrated(false);
  }, [stages, solved, cube.history.length]);

  const highlightedIds = useMemo(() => {
    if (solved || mode === 'challenge') return [];
    return getHighlightedIdsForStage(cube.cubeState, currentStage.highlight);
  }, [cube.cubeState, currentStage.highlight, solved, mode]);

  const handleTutorMove = (notation: string) => {
    userMovedRef.current = true;
    if (mode === 'guided' && nextMove && notation !== nextMove) {
      setWrongMoveAlert(
        `Whoops! You tapped ${notation.replace("'", '′')}. Try tapping Undo, or follow the new move ${nextMove.replace("'", '′')} (${FRIENDLY_MOVE_NAMES[nextMove] ?? 'next step'})!`
      );
    } else {
      setWrongMoveAlert(null);
    }
    cube.enqueueMove(notation, true);
  };

  const handleDemoStage = () => {
    if (!activeStagePlan) return;
    userMovedRef.current = true;
    setWrongMoveAlert(null);
    cube.enqueueAlgorithm(activeStagePlan.algorithm, true);
  };

  return (
    <main className="mx-auto max-w-[1440px] px-4 sm:px-8 py-6 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src={CUBE_ASSETS.cubyCelebrate}
            alt="Cuby coach waving"
            referrerPolicy="no-referrer"
            className="cv-float h-16 w-16 rounded-xl bg-[#E0F2FE] object-cover shrink-0 border-2 border-[#1A2238] dark:border-white/20" decoding="sync"/>
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
              Cuby’s Step Tutor
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300">
              Follow Cuby step by step — every single twist is checked live on your real 3D cube!
            </p>
          </div>
        </div>

        {/* 5 playful teaching modes */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-[#FFFDF7] dark:bg-[#1E2540] border-2 border-[#1A2238]/25 dark:border-white/20">
          {([
            { id: 'guided', label: 'Guided' },
            { id: 'practice', label: 'Practice' },
            { id: 'challenge', label: 'Solo Pro' },
            { id: 'demo', label: 'Watch' },
            { id: 'explain', label: 'Why?' },
          ] as { id: TutorMode; label: string }[]).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMode(m.id);
                setWrongMoveAlert(null);
              }}
              className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                mode === m.id
                  ? 'bg-[#38BDF8] text-[#1A2238] dark:bg-[#FACC15] dark:text-[#172033]'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-[#FFFDF7]/10'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Colorful 7-stage progress rail */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {STAGE_META.map((st, idx) => {
          const done = stages.currentStageIndex > idx || solved;
          const active = !solved && stages.currentStageIndex === idx;
          return (
            <div
              key={st.key}
              className={`rounded-xl border-2 px-3 py-2.5 text-xs transition-colors ${
                done
                  ? 'border-emerald-400 bg-emerald-50 text-emerald-800 dark:bg-[#34D399]/15 dark:text-emerald-200 font-bold'
                  : active
                    ? 'border-amber-400 bg-amber-50 text-[#172033] dark:bg-[#FACC15]/15 dark:text-white font-bold'
                    : 'border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] text-slate-600 dark:text-slate-300 font-semibold'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-mono text-xs">Step {idx + 1}</span>
                {done && <Check className="w-4 h-4 text-emerald-500" />}
              </div>
              <div className="mt-0.5 truncate">{st.title}</div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 3D Cube Stage */}
        <section className="lg:col-span-7 space-y-4">
          <div className="cv-stage-bg relative h-[400px] sm:h-[460px] rounded-xl border-2 border-[#1A2238] dark:border-white/20 overflow-hidden">
            <Cube3D
              cubeState={cube.cubeState}
              settings={settings}
              xrayMode={xray}
              partySpinSeq={partySpinSeq}
              highlightedIds={highlightedIds}
              onDragTurn={handleTutorMove}
              activeTurn={cube.activeTurn}
            />

            <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-2xl bg-[#FFFDF7] dark:bg-[#151A30] p-1.5 border-2 border-[#1A2238] dark:border-white/25">
              <button
                type="button"
                onClick={() => {
                  userMovedRef.current = false;
                  setWrongMoveAlert(null);
                  cube.scramble(14, false);
                }}
                aria-label="Mix up cube"
                title="Mix It Up"
                className="toy-btn inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#1A2238] bg-[#FACC15] text-[#1A2238] hover:bg-[#F5BC0B] cursor-pointer"
              >
                <Shuffle className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={cube.undo}
                disabled={cube.history.length === 0}
                aria-label="Undo move"
                title="Undo"
                className="toy-btn inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#1A2238] dark:border-white/25 bg-[#DFF4FF] dark:bg-[#232A4A] text-[#1A2238] dark:text-[#FFFDF7] disabled:opacity-35 cursor-pointer"
              >
                <Undo2 className="w-4 h-4" />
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
                    : 'bg-[#FFFDF7] dark:bg-[#232A4A] text-[#1A2238] dark:text-[#38BDF8]'
                }`}
              >
                <Eye className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  userMovedRef.current = false;
                  setWrongMoveAlert(null);
                  cube.reset();
                }}
                aria-label="Reset cube"
                title="Reset"
                className="toy-btn inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#1A2238] dark:border-white/25 bg-[#FFE3EE] dark:bg-[#232A4A] text-[#1A2238] dark:text-[#FFFDF7] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="rounded-xl border-2 border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] p-5 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="font-display text-base text-[#172033] dark:text-white">
                Tap a colorful button to turn!
              </span>
              <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                {cube.history.length} twists
              </span>
            </div>
            <MoveKeypad onMove={handleTutorMove} compact />
          </div>
        </section>

        {/* Coaching Card */}
        <section className="lg:col-span-5 rounded-2xl border-2 border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] p-6 space-y-5">
          {solved ? (
            <div className="space-y-4 py-4 text-center">
              <img
                src={CUBE_ASSETS.trophyHero}
                alt="Golden winner trophy"
                referrerPolicy="no-referrer"
                className="w-full h-40 object-cover rounded-xl border-2 border-amber-300" decoding="sync"/>
              <div className="font-display text-3xl font-bold text-emerald-600 dark:text-emerald-300">
                HOORAY! You solved it!
              </div>
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
                Every single sticker is back home! You’re a real cube hero. Ready to mix it up and try again?
              </p>
              <button
                type="button"
                onClick={() => {
                  userMovedRef.current = false;
                  cube.scramble(18, false);
                }}
                className="toy-btn inline-flex items-center gap-2 rounded-xl bg-[#FACC15] border-b-2 border-[#1A2238] px-6 py-3 text-sm font-bold text-[#172033] hover:bg-amber-300 cursor-pointer"
              >
                <Shuffle className="w-4 h-4" />
                <span>Play Again!</span>
              </button>
            </div>
          ) : (
            <>
              <div>
                <div className="text-xs font-bold text-blue-600 dark:text-amber-300 mb-1">
                  Stage {stages.currentStageIndex + 1} of 7 · {mode === 'challenge' ? 'Solo Pro' : mode.charAt(0).toUpperCase() + mode.slice(1)} Mode
                </div>
                <h2 className="font-display text-3xl font-bold text-[#172033] dark:text-white">
                  {currentStage.title}
                </h2>
              </div>

              {wrongMoveAlert && (
                <div className="rounded-xl border-2 border-orange-300 bg-orange-50 dark:bg-orange-500/15 px-4 py-3 text-xs font-bold text-orange-800 dark:text-orange-200 leading-relaxed">
                  {wrongMoveAlert}
                </div>
              )}

              <div className="space-y-4 text-sm font-medium">
                <div>
                  <div className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Our goal
                  </div>
                  <p className="text-[#172033] dark:text-slate-100 leading-relaxed">
                    {currentStage.goal}
                  </p>
                </div>

                {mode !== 'challenge' && (
                  <div>
                    <div className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                      What to spot
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {currentStage.lookFor}
                      {yellowPattern && (
                        <span className="block mt-1 font-bold text-orange-600 dark:text-amber-300">
                          Top shape spotted: {yellowPattern === 'l-shape' ? 'L-Shape (point it Back-Left!)' : yellowPattern === 'line' ? 'Straight Line (hold it sideways!)' : 'Tiny Dot!'}
                        </span>
                      )}
                    </p>
                  </div>
                )}

                {(mode === 'guided' || mode === 'demo') && nextMove && (
                  <div className="rounded-xl border-2 border-[#1A2238]/25 dark:border-white/20 bg-blue-50 dark:bg-[#1E2540] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-blue-700 dark:text-amber-300">
                        Cuby says tap this move:
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-300">
                        {activeStagePlan?.moves.length} left
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleTutorMove(nextMove)}
                        className="toy-btn rounded-xl bg-[#FACC15] border-b-2 border-[#1A2238] px-5 py-2.5 font-mono text-xl font-bold text-[#172033] hover:bg-amber-300 cursor-pointer"
                      >
                        {nextMove.replace("'", '′')}
                      </button>
                      <button
                        type="button"
                        onClick={handleDemoStage}
                        className="toy-btn inline-flex items-center gap-1.5 rounded-xl bg-[#38BDF8] text-[#1A2238] border-2 border-[#1A2238] px-4 py-2.5 text-xs font-extrabold hover:bg-[#22B3F2] cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Do Stage For Me</span>
                      </button>
                    </div>
                    <div className="text-xs font-bold text-[#172033] dark:text-slate-200">
                      {FRIENDLY_MOVE_NAMES[nextMove] ?? `Turn ${nextMove}`}
                    </div>
                  </div>
                )}

                {(mode === 'practice' || mode === 'challenge') && (
                  <div className="rounded-xl border-2 border-[#1A2238]/25 dark:border-white/20 bg-blue-50/50 dark:bg-[#1E2540] p-4 flex items-center justify-between gap-3">
                    <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {mode === 'practice'
                        ? 'Your turn! Steps turn bright green as soon as you solve them.'
                        : 'Super pro mode — zero highlights! Solve all by yourself.'}
                    </div>
                    {mode === 'practice' && nextMove && (
                      <button
                        type="button"
                        onClick={() => setWrongMoveAlert(`Cuby’s secret hint: try ${nextMove.replace("'", '′')} (${FRIENDLY_MOVE_NAMES[nextMove] ?? 'next move'})!`)}
                        className="toy-btn inline-flex items-center gap-1 rounded-xl bg-[#FACC15] border-b-2 border-[#1A2238] px-3 py-1.5 text-xs font-bold text-[#172033] cursor-pointer shrink-0"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>Hint</span>
                      </button>
                    )}
                  </div>
                )}

                {(mode === 'explain' || mode === 'guided') && (
                  <div className="pt-3 border-t-2 border-[#1A2238]/25 dark:border-white/20">
                    <div className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Why this works
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      {currentStage.why}
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
};
