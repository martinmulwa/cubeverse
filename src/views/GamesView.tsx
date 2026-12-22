/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
import React, { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw } from 'lucide-react';
import { Cube3D } from '../components/cube/Cube3D';
import { MoveKeypad } from '../components/cube/MoveKeypad';
import { CUBE_ASSETS } from '../data/assets';
import {
  createSolvedCube,
  generateScramble,
  getDateSeed,
  invertAlgorithm,
  isSolved,
  setFaceletColor,
} from '../cube/engine';
import { useCubeController } from '../hooks/useCubeController';
import { CubeSettings, NavSection, UserProgress } from '../types';
import { getTodayKey } from '../utils/storage';
import { playSuccessChime } from '../utils/audio';

type GameId =
  | 'move-challenge'
  | 'daily-challenge'
  | 'pattern-recognition'
  | 'algorithm-memory'
  | 'cube-anatomy'
  | 'mistake-detection'
  | 'beat-the-clock'
  | 'algorithm-trainer';

interface GamesViewProps {
  settings: CubeSettings;
  progress: UserProgress;
  onRecordGame: (gameId: string, score: number, isDaily?: boolean) => void;
  onNavigate: (section: NavSection) => void;
  onMoveExecuted: (notation: string) => void;
}

const PATTERN_QUESTIONS = [
  { name: 'Yellow Line', setup: "F R U R' U' F' U F R U R' U' F' U", prompt: 'Peek at the top yellow edges. What shape do you spy?', answer: 'Line', options: ['Dot', 'L-Shape', 'Line', 'Yellow Cross'] },
  { name: 'Spinning Fish (Sune)', setup: "R U2 R' U' R U' R'", prompt: 'One yellow corner points up on the left like a cute fish! What is this trick called?', answer: 'Sune', options: ['Sune', 'H-Perm', 'Ua-Perm', 'T-Perm'] },
  { name: 'Checkerboard', setup: 'M2 E2 S2', prompt: 'What awesome pattern pops up when you do M2 E2 S2?', answer: 'Checkerboard', options: ['Cube in a Cube', 'Checkerboard', 'Superflip', 'Cross-Swap'] },
  { name: 'T-Perm', setup: "R U R' U' R' F R2 U' R' U' R U R' F'", prompt: 'Two matching “headlights” park on the left. Which famous trick is this?', answer: 'T-Perm', options: ['Y-Perm', 'H-Perm', 'T-Perm', 'Z-Perm'] },
];

const MEMORY_ALGS = [
  { name: 'Right-Hand Dance', seq: "R U R' U'" },
  { name: 'Sledgehammer', seq: "R' F R F'" },
  { name: 'Yellow Cross Trick', seq: "F R U R' U' F'" },
  { name: 'Spinning Fish (Sune)', seq: "R U R' U R U2 R'" },
];

const ANATOMY_QUESTIONS = [
  {
    q: 'How many colored stickers live on the corner block at (1, 1, 1)?',
    cubieId: '1,1,1',
    options: ['1 (Center)', '2 (Edge)', '3 (Corner)', '4'],
    correct: 2,
  },
  {
    q: 'What kind of piece sits at (0, 1, 1) holding Yellow and Blue?',
    cubieId: '0,1,1',
    options: ['Center', 'Edge', 'Corner', 'Core'],
    correct: 1,
  },
  {
    q: 'Which piece at (0, 0, 1) NEVER moves away from its home spot?',
    cubieId: '0,0,1',
    options: ['Corner', 'Edge', 'Center', 'Axle Cap'],
    correct: 2,
  },
];

const NUM_BG = [
  'bg-[#38BDF8] text-[#1A2238]',
  'bg-[#FACC15] text-[#172033]',
  'bg-[#34D399] text-[#1A2238]',
  'bg-orange-500 text-white',
  'bg-red-500 text-white',
  'bg-indigo-600 text-white',
];

export const GamesView: React.FC<GamesViewProps> = ({
  settings,
  progress,
  onRecordGame,
  onNavigate,
  onMoveExecuted,
}) => {
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const [partySpinSeq, setPartySpinSeq] = useState(0);

  const [moveLimit, setMoveLimit] = useState(4);
  const [movesUsed, setMovesUsed] = useState(0);
  const [challengeSetup, setChallengeSetup] = useState("R U R' U'");
  const [clockLeft, setClockLeft] = useState(30);

  const [memHidden, setMemHidden] = useState(false);
  const [memBuffer, setMemBuffer] = useState<string[]>([]);

  const cube = useCubeController({
    soundEnabled: settings.soundEnabled,
    onMoveExecuted: (n) => {
      onMoveExecuted(n);
      if (activeGame === 'move-challenge' || activeGame === 'daily-challenge' || activeGame === 'beat-the-clock') {
        setMovesUsed((c) => c + 1);
      }
      if (activeGame === 'algorithm-memory' || activeGame === 'algorithm-trainer') {
        setMemBuffer((prev) => [...prev, n]);
      }
    },
  });

  const todayDone = progress.dailyCompletedDates.includes(getTodayKey());

  React.useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
  }, [activeGame]);

  const startGame = (id: GameId) => {
    setActiveGame(id);
    setScore(0);
    setRound(0);
    setFeedback(null);
    setCompleted(false);
    setMovesUsed(0);
    setMemBuffer([]);
    setMemHidden(false);

    if (id === 'move-challenge') {
      const seq = generateScramble(3);
      setChallengeSetup(seq);
      setMoveLimit(4);
      cube.applyInstantAlgorithm(seq, true);
    } else if (id === 'daily-challenge') {
      const seq = generateScramble(4, getDateSeed());
      setChallengeSetup(seq);
      setMoveLimit(6);
      cube.applyInstantAlgorithm(seq, true);
    } else if (id === 'beat-the-clock') {
      const seq = generateScramble(3);
      setChallengeSetup(seq);
      setClockLeft(30);
      cube.applyInstantAlgorithm(seq, true);
    } else if (id === 'pattern-recognition') {
      cube.applyInstantAlgorithm(PATTERN_QUESTIONS[0].setup, true);
    } else if (id === 'algorithm-memory' || id === 'algorithm-trainer') {
      cube.applyInstantAlgorithm(invertAlgorithm(MEMORY_ALGS[0].seq), true);
    } else if (id === 'cube-anatomy') {
      cube.reset();
    } else if (id === 'mistake-detection') {
      const e1 = setFaceletColor(createSolvedCube(), 'U', 2, 1, 'B');
      const illegal = setFaceletColor(e1, 'F', 0, 1, 'Y');
      cube.setInstantState(illegal, []);
    }
  };

  useEffect(() => {
    if (!activeGame || completed) return;
    if (
      (activeGame === 'move-challenge' ||
        activeGame === 'daily-challenge' ||
        activeGame === 'beat-the-clock') &&
      movesUsed > 0 &&
      isSolved(cube.cubeState)
    ) {
      const pts =
        activeGame === 'beat-the-clock'
          ? Math.max(50, clockLeft * 10)
          : Math.max(50, (moveLimit - movesUsed + 2) * 50);
      setScore(pts);
      setCompleted(true);
      setPartySpinSeq((n) => n + 1);
      setFeedback(`WHOA! Solved in ${movesUsed} moves! (+${pts} pts)`);
      onRecordGame(activeGame, pts, activeGame === 'daily-challenge');
      if (settings.soundEnabled) playSuccessChime();
    }
  }, [cube.cubeState, movesUsed, activeGame, completed]);

  useEffect(() => {
    if (activeGame !== 'beat-the-clock' || completed) return;
    if (clockLeft <= 0) {
      setCompleted(true);
      setFeedback('Beep beep! Time is up — give it another go!');
      return;
    }
    const id = window.setTimeout(() => setClockLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [activeGame, clockLeft, completed]);

  useEffect(() => {
    if ((activeGame !== 'algorithm-memory' && activeGame !== 'algorithm-trainer') || completed) return;
    const target = MEMORY_ALGS[round];
    if (!target) return;
    const targetTokens = target.seq.split(' ');
    if (memBuffer.length === 0) return;
    const lastIdx = memBuffer.length - 1;
    if (memBuffer[lastIdx] !== targetTokens[lastIdx]) {
      setFeedback(`Oops! Move ${lastIdx + 1} was ${targetTokens[lastIdx].replace("'", '′')}. Try this round again!`);
      setMemBuffer([]);
      cube.applyInstantAlgorithm(invertAlgorithm(target.seq), true);
      return;
    }
    if (memBuffer.length === targetTokens.length) {
      const nextScore = score + 100;
      setScore(nextScore);
      setFeedback(`Amazing memory! You nailed ${target.name}!`);
      if (settings.soundEnabled) playSuccessChime();
      const nextRound = round + 1;
      if (nextRound >= MEMORY_ALGS.length) {
        setCompleted(true);
        onRecordGame(activeGame, nextScore);
      } else {
        setRound(nextRound);
        setMemBuffer([]);
        setMemHidden(false);
        window.setTimeout(() => {
          cube.applyInstantAlgorithm(invertAlgorithm(MEMORY_ALGS[nextRound].seq), true);
        }, 450);
      }
    }
  }, [memBuffer, activeGame, round, score, completed]);

  const GAME_CARDS: { id: GameId | 'first-cube' | 'free'; num: string; title: string; desc: string; tag: string }[] = [
    { id: 'first-cube', num: '01', title: 'Solve Your First Cube', desc: 'Team up with Cuby to solve a scrambled cube step by step!', tag: 'Guided' },
    { id: 'algorithm-memory', num: '02', title: 'Memory Flip Challenge', desc: 'Peek at a secret move combo, hide it, and play it back from memory!', tag: 'Memory' },
    { id: 'pattern-recognition', num: '03', title: 'Pattern Detective', desc: 'Spy cool cube shapes like Checkerboard and Spinning Fish in 3D!', tag: 'Quiz' },
    { id: 'beat-the-clock', num: '04', title: 'Beat the Clock!', desc: 'Race the 30-second countdown to fix a quick 3-move mix-up!', tag: 'Speed' },
    { id: 'move-challenge', num: '05', title: 'Super Move Limit', desc: 'Solve the puzzle without going over your twist budget.', tag: 'Brainy' },
    { id: 'daily-challenge', num: '06', title: 'Daily Cube Puzzle', desc: todayDone ? 'You beat today’s puzzle! Play again for more points.' : 'A brand-new secret puzzle made just for today!', tag: todayDone ? 'Won Today' : 'Daily' },
    { id: 'cube-anatomy', num: '07', title: 'Piece Explorer Quiz', desc: 'Spot corners, edges, and centers glowing right on the 3D cube!', tag: 'Explorer' },
    { id: 'algorithm-trainer', num: '08', title: 'Combo Speed Drill', desc: 'Practice your favorite cube dances with instant move feedback.', tag: 'Practice' },
    { id: 'mistake-detection', num: '09', title: 'Spot the Sneaky Trick', desc: 'Inspect a silly impossible cube and catch which sticker is flipped!', tag: 'Mystery' },
    { id: 'free', num: '10', title: 'Free Sandbox Play', desc: 'Open the huge 3D Cube Lab to twist, pop open, and experiment freely!', tag: 'Play' },
  ];

  if (!activeGame) {
    return (
      <main className="mx-auto max-w-[1440px] px-4 sm:px-8 py-8 space-y-8">
        <section className="rounded-2xl bg-[#FFFDF7] dark:bg-[#1E2540] border-2 border-[#1A2238] dark:border-white/20 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-center space-y-3">
            <div className="text-sm font-bold text-orange-600 dark:text-amber-300">
              10 Playable Mini-Games
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
              Games Arcade
            </h1>
            <p className="text-base font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
              Race the clock, train your memory, catch sneaky cube tricks, and rack up big XP stars to level up!
            </p>
          </div>
          <div className="lg:col-span-6 min-h-[240px] bg-gradient-to-br from-amber-100 to-sky-100 dark:from-blue-950 dark:to-slate-900 overflow-hidden">
            <img
              src={CUBE_ASSETS.gamesArcade}
              alt="Playful puzzle arcade with golden stars and a smiling cube trophy"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover" decoding="sync"/>
          </div>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {GAME_CARDS.map((card, idx) => {
            const best = progress.gamesPlayed[card.id]?.bestScore;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => {
                  if (card.id === 'first-cube') onNavigate('tutor');
                  else if (card.id === 'free') onNavigate('lab');
                  else startGame(card.id);
                }}
                className={`bento-card group text-left rounded-xl bg-[#FFFDF7] dark:bg-[#1E2540] p-6 cursor-pointer flex flex-col justify-between gap-5 border-2 border-[#1A2238] dark:border-white/20 hover:ring-blue-400 dark:hover:ring-amber-400/60`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`inline-flex h-9 w-9 items-center justify-center rounded-xl font-mono text-xs font-bold ${NUM_BG[idx % NUM_BG.length]}`}>
                      {card.num}
                    </span>
                    <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      {card.tag}
                      {best !== undefined ? ` · Best ${best}` : ''}
                    </span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-[#172033] dark:text-white group-hover:text-blue-600 dark:group-hover:text-amber-300 transition-colors">
                    {card.title}
                  </h2>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
                <span className="text-sm font-bold text-blue-600 dark:text-amber-300">
                  Play Game →
                </span>
              </button>
            );
          })}
        </div>
      </main>
    );
  }

  const activePattern = PATTERN_QUESTIONS[round];
  const activeMemory = MEMORY_ALGS[round];
  const activeAnatomy = ANATOMY_QUESTIONS[round];

  const handlePatternGuess = (opt: string) => {
    const ok = opt === activePattern.answer;
    const nextScore = ok ? score + 100 : score;
    setScore(nextScore);
    setFeedback(ok ? `Awesome! That’s ${activePattern.answer}!` : `Good try! That one was ${activePattern.answer}.`);
    const nextRound = round + 1;
    if (nextRound >= PATTERN_QUESTIONS.length) {
      setCompleted(true);
      onRecordGame('pattern-recognition', nextScore);
    } else {
      setRound(nextRound);
      cube.applyInstantAlgorithm(PATTERN_QUESTIONS[nextRound].setup, true);
    }
  };

  const handleAnatomyGuess = (idx: number) => {
    const ok = idx === activeAnatomy.correct;
    const nextScore = ok ? score + 100 : score;
    setScore(nextScore);
    setFeedback(ok ? 'Bullseye! You spotted the right piece!' : 'Close! Count the colored stickers on the glowing block.');
    const nextRound = round + 1;
    if (nextRound >= ANATOMY_QUESTIONS.length) {
      setCompleted(true);
      onRecordGame('cube-anatomy', nextScore);
    } else {
      setRound(nextRound);
    }
  };

  const handleMistakeGuess = (choice: string) => {
    const ok = choice === 'edge-flip';
    const pts = ok ? 150 : 25;
    setScore(pts);
    setCompleted(true);
    setFeedback(
      ok
        ? 'Super detective! That Blue/Yellow top edge is flipped upside down — a real cube can’t do that alone!'
        : 'Sneaky one! Peek at the Front-Top edge: Blue and Yellow are flipped backwards.'
    );
    onRecordGame('mistake-detection', pts);
  };

  const highlightIds =
    activeGame === 'cube-anatomy' && activeAnatomy ? [activeAnatomy.cubieId] : [];

  return (
    <main className="mx-auto max-w-[1440px] px-4 sm:px-8 py-6 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setActiveGame(null)}
          className="toy-btn inline-flex items-center gap-1.5 rounded-xl border-2 border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] px-3.5 py-2 text-sm font-bold text-blue-700 dark:text-amber-300 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Games</span>
        </button>
        <div className="rounded-xl bg-[#FACC15] px-4 py-1.5 text-sm font-mono font-bold tabular-nums text-[#172033]">
          Score: {score}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="cv-stage-bg lg:col-span-7 relative h-[380px] sm:h-[440px] rounded-2xl border-2 border-[#1A2238] dark:border-white/20 overflow-hidden">
          <Cube3D
            cubeState={cube.cubeState}
            settings={settings}
            partySpinSeq={partySpinSeq}
            highlightedIds={highlightIds}
            onDragTurn={(n) => cube.enqueueMove(n, true)}
            activeTurn={cube.activeTurn}
          />
        </section>

        <section className="lg:col-span-5 rounded-2xl border-2 border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] p-6 space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#172033] dark:text-white">
            {GAME_CARDS.find((g) => g.id === activeGame)?.title}
          </h2>

          {feedback && (
            <div className="rounded-xl border-2 border-amber-300 bg-amber-50 dark:bg-[#FACC15]/15 px-4 py-3 text-sm font-bold text-amber-900 dark:text-amber-100 leading-relaxed flex items-center gap-2">
              {completed && <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />}
              <span>{feedback}</span>
            </div>
          )}

          {completed ? (
            <div className="space-y-4">
              <div className="font-mono text-4xl font-bold tabular-nums text-emerald-500">
                {score} pts
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => startGame(activeGame)}
                  className="toy-btn rounded-xl bg-[#FACC15] border-b-2 border-[#1A2238] px-5 py-2.5 text-sm font-bold text-[#172033] cursor-pointer"
                >
                  Play Again!
                </button>
                <button
                  type="button"
                  onClick={() => setActiveGame(null)}
                  className="toy-btn rounded-xl border-2 border-[#1A2238]/25 dark:border-white/20 px-5 py-2.5 text-sm font-bold cursor-pointer"
                >
                  Pick Another Game
                </button>
              </div>
            </div>
          ) : (
            <>
              {(activeGame === 'move-challenge' ||
                activeGame === 'daily-challenge' ||
                activeGame === 'beat-the-clock') && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-mono font-bold tabular-nums text-slate-600 dark:text-slate-300">
                    <span>Moves: {movesUsed}{activeGame !== 'beat-the-clock' ? ` / ${moveLimit}` : ''}</span>
                    {activeGame === 'beat-the-clock' && (
                      <span className={clockLeft <= 10 ? 'text-red-500 font-bold text-base' : 'text-blue-600 dark:text-amber-300'}>
                        {clockLeft}s left
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    Twist the cube back so every side matches one solid color!
                  </p>
                  <MoveKeypad onMove={(m) => cube.enqueueMove(m, true)} compact />
                  <button
                    type="button"
                    onClick={() => {
                      cube.applyInstantAlgorithm(challengeSetup, true);
                      setMovesUsed(0);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-amber-300 hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset mix-up</span>
                  </button>
                </div>
              )}

              {(activeGame === 'algorithm-memory' || activeGame === 'algorithm-trainer') && activeMemory && (
                <div className="space-y-4">
                  <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    Round {round + 1} of {MEMORY_ALGS.length} · {activeMemory.name}
                  </div>
                  <div className="rounded-xl border-2 border-amber-300 bg-amber-50 dark:bg-[#1E2540] p-4 flex items-center justify-between gap-2">
                    <span className="font-mono text-lg font-bold text-[#172033] dark:text-amber-300">
                      {memHidden ? '? ? ? ?' : activeMemory.seq.replace(/'/g, '′')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setMemHidden((v) => !v)}
                      className="rounded-xl bg-[#FFFDF7] dark:bg-[#1E2540] px-3 py-1 text-xs font-bold text-blue-700 dark:text-amber-300 cursor-pointer"
                    >
                      {memHidden ? 'Peek!' : 'Hide'}
                    </button>
                  </div>
                  <div className="text-xs font-mono font-bold text-slate-600 dark:text-slate-300">
                    Progress: {memBuffer.length} / {activeMemory.seq.split(' ').length} moves
                  </div>
                  <MoveKeypad onMove={(m) => cube.enqueueMove(m, true)} compact />
                </div>
              )}

              {activeGame === 'pattern-recognition' && activePattern && (
                <div className="space-y-4">
                  <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    Question {round + 1} of {PATTERN_QUESTIONS.length}
                  </div>
                  <p className="font-display text-base font-bold text-[#172033] dark:text-white">
                    {activePattern.prompt}
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {activePattern.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handlePatternGuess(opt)}
                        className="toy-btn rounded-xl border-2 border-b-2 border-[#1A2238]/25 dark:border-white/20 bg-blue-50/50 dark:bg-[#1C284D] py-3.5 text-sm font-bold text-[#172033] dark:text-white hover:border-amber-400 cursor-pointer"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeGame === 'cube-anatomy' && activeAnatomy && (
                <div className="space-y-4">
                  <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    Question {round + 1} of {ANATOMY_QUESTIONS.length}
                  </div>
                  <p className="font-display text-base font-bold text-[#172033] dark:text-white">
                    {activeAnatomy.q}
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {activeAnatomy.options.map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleAnatomyGuess(idx)}
                        className="toy-btn rounded-xl border-2 border-b-2 border-[#1A2238]/25 dark:border-white/20 bg-blue-50/50 dark:bg-[#1C284D] px-4 py-3 text-left text-sm font-bold text-[#172033] dark:text-white hover:border-amber-400 cursor-pointer"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeGame === 'mistake-detection' && (
                <div className="space-y-4">
                  <p className="text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
                    Spin the cube around! Something silly is impossible on a real Rubik’s Cube. Can you catch the trick?
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      { id: 'edge-flip', label: 'A single Blue/Yellow edge piece is flipped upside down!' },
                      { id: 'corner-twist', label: 'A single corner piece is twisted' },
                      { id: 'center-swap', label: 'Two center stickers were swapped' },
                      { id: 'solvable', label: 'Nothing is wrong — it can be solved!' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleMistakeGuess(opt.id)}
                        className="toy-btn rounded-xl border-2 border-b-2 border-[#1A2238]/25 dark:border-white/20 bg-blue-50/50 dark:bg-[#1C284D] px-4 py-3 text-left text-sm font-bold text-[#172033] dark:text-white hover:border-amber-400 cursor-pointer"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
};
