/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Copy, Play, RotateCcw, Shuffle } from 'lucide-react';
import { Cube3D } from '../components/cube/Cube3D';
import { CubeNet2D } from '../components/cube/CubeNet2D';
import { CUBE_ASSETS } from '../data/assets';
import { COLOR_NAMES, invertAlgorithm, isSolved, setFaceletColor } from '../cube/engine';
import { COLOR_SCHEMES } from '../cube/palettes';
import { solveCubeByStages, SolveResult, validateCubeState } from '../cube/solver';
import { useCubeController } from '../hooks/useCubeController';
import { CubeColor, CubeSettings, FaceKey } from '../types';

interface SolverViewProps {
  settings: CubeSettings;
  onMoveExecuted: (notation: string) => void;
}

const COLOR_ORDER: CubeColor[] = ['W', 'Y', 'B', 'G', 'R', 'O'];

export const SolverView: React.FC<SolverViewProps> = ({ settings, onMoveExecuted }) => {
  const cube = useCubeController({
    soundEnabled: settings.soundEnabled,
    onMoveExecuted,
  });

  const [selectedPaint, setSelectedPaint] = useState<CubeColor>('R');
  const [scrambleHistory, setScrambleHistory] = useState<string[]>([]);
  const [currentScramble, setCurrentScramble] = useState<string>('');
  const [solveResult, setSolveResult] = useState<SolveResult | null>(null);
  const [copied, setCopied] = useState(false);

  const validation = useMemo(() => validateCubeState(cube.cubeState), [cube.cubeState]);
  const solved = isSolved(cube.cubeState);
  const schemeColors = COLOR_SCHEMES[settings.colorScheme].colors;

  const handleNewScramble = (animate: boolean) => {
    const seq = cube.scramble(20, animate);
    setCurrentScramble(seq);
    setScrambleHistory((prev) => [seq, ...prev].slice(0, 8));
    setSolveResult(null);
  };

  const handleCopyScramble = () => {
    if (!currentScramble) return;
    navigator.clipboard?.writeText(currentScramble);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const handlePaint = (face: FaceKey, row: number, col: number, color: CubeColor) => {
    const next = setFaceletColor(cube.cubeState, face, row, col, color);
    cube.setInstantState(next, cube.history);
    setSolveResult(null);
  };

  const handleSolve = () => {
    const res = solveCubeByStages(cube.cubeState);
    setSolveResult(res);
  };

  const handleAnimateSolution = () => {
    if (!solveResult?.solution) return;
    cube.enqueueAlgorithm(solveResult.solution, true);
  };

  const handleReverseSolution = () => {
    if (!solveResult?.solution) return;
    const rev = invertAlgorithm(solveResult.solution);
    cube.enqueueAlgorithm(rev, true);
  };

  return (
    <main className="mx-auto max-w-[1440px] px-4 sm:px-8 py-6 space-y-6">
      <section className="rounded-2xl bg-[#FFFDF7] dark:bg-[#1E2540] border-2 border-[#1A2238] dark:border-white/20 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-2">
          <div className="text-xs font-extrabold text-[#1E7A34] dark:text-[#7AE582]">7-Stage Cube Solver</div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
            Cube Solver &amp; Scrambler
          </h1>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
            Paint your real-life cube stickers below, check for tricky flipped pieces, and watch the exact step-by-step solution play in 3D!
          </p>
        </div>
        <div className="lg:col-span-5 min-h-[150px] bg-sky-50 dark:bg-slate-900 overflow-hidden">
          <img
            src={CUBE_ASSETS.labBlueprint}
            alt="Exploded 3D Rubik cube blueprint showing core and pieces"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover" decoding="sync"/>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 3D Cube + 2D Painter */}
        <section className="lg:col-span-6 space-y-4">
          <div className="relative h-[360px] sm:h-[400px] rounded-xl border border-[#1A2238]/25 dark:border-white/20 overflow-hidden cv-stage-bg">
            <Cube3D
              cubeState={cube.cubeState}
              settings={settings}
              onDragTurn={(n) => {
                cube.enqueueMove(n, true);
                setSolveResult(null);
              }}
              activeTurn={cube.activeTurn}
            />

            <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#1A2238]/25 dark:border-white/25 bg-[#FFFDF7] dark:bg-[#1E2540] px-2.5 py-1.5">
              <button
                type="button"
                onClick={() => handleNewScramble(false)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FACC15] px-3 py-1.5 text-xs font-semibold text-[#0B0D11] hover:bg-[#F5BC0B] cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>New Scramble</span>
              </button>
              <button
                type="button"
                onClick={() => handleNewScramble(true)}
                className="rounded-xl border border-[#1A2238]/25 dark:border-white/20 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#FFFDF7]/10 cursor-pointer"
              >
                Animate
              </button>
              <button
                type="button"
                onClick={() => {
                  cube.reset();
                  setSolveResult(null);
                  setCurrentScramble('');
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-[#1A2238]/25 dark:border-white/20 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#FFFDF7]/10 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* 2D Sticker State Painter */}
          <div className="rounded-xl border border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Custom state editor (click any sticker)
              </span>
              <div className="flex items-center gap-1.5">
                {COLOR_ORDER.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedPaint(c)}
                    title={COLOR_NAMES[c]}
                    aria-label={`Select ${COLOR_NAMES[c]} paint brush`}
                    style={{ backgroundColor: schemeColors[c] }}
                    className={`w-6 h-6 rounded-xl cursor-pointer transition-transform ${
                      selectedPaint === c
                        ? 'scale-110 ring-2 ring-amber-500 ring-offset-2 ring-offset-white dark:ring-offset-[#11141C]'
                        : 'opacity-80 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="flex justify-center py-1">
              <CubeNet2D
                cubeState={cube.cubeState}
                colorScheme={settings.colorScheme}
                editable
                selectedColor={selectedPaint}
                onPaint={handlePaint}
              />
            </div>

            {/* Live Legality Validation Banner */}
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2.5 ${
                validation.valid
                  ? 'border-emerald-500/35 bg-[#34D399]/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-red-500/35 bg-red-500/10 text-red-700 dark:text-red-300'
              }`}
            >
              {validation.valid ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <div className="space-y-1">
                <div className="font-semibold">
                  {validation.valid
                    ? solved
                      ? 'Valid state — Cube is already solved'
                      : 'Valid solvable cube state'
                    : 'Invalid cube state — physically unsolvable'}
                </div>
                {!validation.valid &&
                  validation.errors.map((err, i) => (
                    <div key={i} className="leading-relaxed">
                      • {err}
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </section>

        {/* Right: Scramble + Solver Output */}
        <section className="lg:col-span-6 space-y-4">
          {currentScramble && (
            <div className="rounded-xl border border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] p-5 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                <span>Active 20-move scramble (non-redundant WCA axis filter)</span>
                <button
                  type="button"
                  onClick={handleCopyScramble}
                  className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <div className="font-mono text-sm text-slate-900 dark:text-white leading-relaxed">
                {currentScramble.replace(/'/g, '′')}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Stage-by-Stage Solver
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Computes an authentic beginner layer-by-layer solution — works even after manual edits.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSolve}
                disabled={!validation.valid || solved}
                className="rounded-xl bg-[#FACC15] px-4 py-2 text-xs font-semibold text-[#0B0D11] hover:bg-[#F5BC0B] disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                Compute Solution
              </button>
            </div>

            {solveResult && solveResult.valid && !solveResult.alreadySolved && (
              <div className="space-y-4 pt-3 border-t border-[#1A2238]/25 dark:border-white/20">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                    Solution found: <strong>{solveResult.moves.length} moves</strong> across{' '}
                    <strong>{solveResult.stages.length} stages</strong>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleAnimateSolution}
                      className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#1A2238] bg-[#34D399] text-[#1A2238] px-3 py-1.5 text-xs font-extrabold hover:bg-[#20C58A] cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Animate Full Solve</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleReverseSolution}
                      className="rounded-xl border border-[#1A2238]/25 dark:border-white/20 px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#FFFDF7]/10 cursor-pointer"
                    >
                      Reverse
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  {solveResult.stages.map((st) => (
                    <div
                      key={st.id}
                      className="rounded-xl border border-[#1A2238]/25 dark:border-white/20 bg-slate-50 dark:bg-[#1E2540] p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                          {st.title}
                        </span>
                        <button
                          type="button"
                          onClick={() => cube.enqueueAlgorithm(st.algorithm, true)}
                          className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer whitespace-nowrap"
                        >
                          Run stage ({st.moves.length}) →
                        </button>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300">{st.description}</p>
                      <div className="font-mono text-xs text-slate-800 dark:text-slate-200 leading-relaxed break-words">
                        {st.moves.map((m) => m.replace("'", '′')).join(' ')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!solveResult && (
              <div className="py-8 text-center text-xs text-slate-600 dark:text-slate-300 border-t border-[#1A2238]/25 dark:border-white/20">
                Scramble the cube or edit stickers on the left, then click <strong>Compute Solution</strong>.
              </div>
            )}
          </div>

          {scrambleHistory.length > 0 && (
            <div className="rounded-xl border border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] p-5 space-y-2">
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Scramble history
              </h3>
              <div className="divide-y divide-slate-200 dark:divide-white/10 text-xs font-mono">
                {scrambleHistory.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      cube.applyInstantAlgorithm(s, true);
                      setCurrentScramble(s);
                      setSolveResult(null);
                    }}
                    className="w-full py-2 text-left text-slate-600 dark:text-slate-400 hover:text-amber-500 truncate cursor-pointer"
                  >
                    {s.replace(/'/g, '′')}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
