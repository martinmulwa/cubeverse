/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RefreshCw, Trash2 } from 'lucide-react';
import { CubeNet2D } from '../components/cube/CubeNet2D';
import { CUBE_ASSETS } from '../data/assets';
import { applyAlgorithm, createSolvedCube, generateScramble } from '../cube/engine';
import { computeSolveStats, formatTimeMs, getEffectiveTimeMs } from '../utils/storage';
import { CubeSettings, SolveRecord, UserProgress } from '../types';

interface TimerViewProps {
  settings: CubeSettings;
  progress: UserProgress;
  onAddSolve: (record: SolveRecord) => void;
  onUpdateSolve: (id: string, patch: Partial<SolveRecord>) => void;
  onDeleteSolve: (id: string) => void;
}

type TimerPhase = 'idle' | 'inspecting' | 'running';

const STAGES = ['Full 3×3', 'Cross', 'F2L', 'OLL', 'PLL'];

export const TimerView: React.FC<TimerViewProps> = ({
  settings,
  progress,
  onAddSolve,
  onUpdateSolve,
  onDeleteSolve,
}) => {
  const [scramble, setScramble] = useState(() => generateScramble(20));
  const [stage, setStage] = useState<string>('Full 3×3');
  const [useInspection, setUseInspection] = useState(false);
  const [phase, setPhase] = useState<TimerPhase>('idle');
  const [displayMs, setDisplayMs] = useState(0);
  const [inspectionLeft, setInspectionLeft] = useState(15);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  const startTimeRef = useRef(0);
  const inspectionStartRef = useRef(0);
  const rafRef = useRef(0);

  const scrambledCube = useMemo(
    () => applyAlgorithm(createSolvedCube(), scramble),
    [scramble]
  );

  const stats = useMemo(() => computeSolveStats(progress.solveHistory), [progress.solveHistory]);

  const stopTimer = () => {
    cancelAnimationFrame(rafRef.current);
    const elapsed = Math.round(performance.now() - startTimeRef.current);
    setDisplayMs(elapsed);
    setPhase('idle');
    const penalty =
      useInspection && inspectionLeft <= 0 && inspectionLeft > -2
        ? 'plus2'
        : useInspection && inspectionLeft <= -2
          ? 'dnf'
          : 'none';
    onAddSolve({
      id: `solve-${Date.now()}`,
      timeMs: elapsed,
      scramble,
      timestamp: Date.now(),
      penalty,
      stage,
    });
    setScramble(generateScramble(20));
  };

  const startRunning = () => {
    startTimeRef.current = performance.now();
    setPhase('running');
    const tick = () => {
      setDisplayMs(performance.now() - startTimeRef.current);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const startInspection = () => {
    inspectionStartRef.current = performance.now();
    setInspectionLeft(15);
    setPhase('inspecting');
    const tick = () => {
      const rem = 15 - (performance.now() - inspectionStartRef.current) / 1000;
      setInspectionLeft(rem);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const handleToggle = () => {
    if (phase === 'idle') {
      if (useInspection) startInspection();
      else startRunning();
    } else if (phase === 'inspecting') {
      cancelAnimationFrame(rafRef.current);
      startRunning();
    } else {
      stopTimer();
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return;
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        handleToggle();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [phase, useInspection, scramble, stage, inspectionLeft]);

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  // Build SVG trend chart points (oldest left -> newest right)
  const chartPoints = useMemo(() => {
    const chronological = [...progress.solveHistory]
      .reverse()
      .map(getEffectiveTimeMs)
      .filter((t): t is number => t !== null)
      .slice(-24);
    if (chronological.length < 2) return null;
    const min = Math.min(...chronological);
    const max = Math.max(...chronological);
    const span = Math.max(500, max - min);
    const w = 520;
    const h = 110;
    const pts = chronological.map((val, i) => {
      const x = (i / (chronological.length - 1)) * w;
      const y = h - ((val - min) / span) * (h - 20) - 10;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    return { polyline: pts.join(' '), min, max, count: chronological.length };
  }, [progress.solveHistory]);

  return (
    <main className="mx-auto max-w-[1440px] px-4 sm:px-8 py-6 space-y-6">
      <section className="rounded-2xl bg-[#FFFDF7] dark:bg-[#1E2540] border-2 border-[#1A2238] dark:border-white/20 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-2">
          <div className="text-xs font-bold text-amber-600 dark:text-amber-300">Track Personal Records</div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
            Speedcubing Timer
          </h1>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
            Tap Spacebar (or click the timer) to start and stop. Track your best time, Ao5, Ao12, and watch your speed zoom down!
          </p>
        </div>
        <div className="lg:col-span-5 min-h-[150px] bg-slate-100 dark:bg-slate-900 overflow-hidden">
          <img
            src={CUBE_ASSETS.worldSpeedTimer}
            alt="Speedcubing timer beside a glossy cube leaving colorful motion trails"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
           loading="lazy" decoding="sync"/>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="text-sm font-bold text-slate-600 dark:text-slate-300">
          Pick a practice stage
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-[#131720]">
            {STAGES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStage(st)}
                className={`px-2.5 py-1 text-xs font-medium rounded-xl cursor-pointer whitespace-nowrap ${
                  stage === st
                    ? 'bg-[#FFFDF7] dark:bg-[#222938] text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setUseInspection((v) => !v)}
            aria-pressed={useInspection}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap ${
              useInspection
                ? 'border-amber-500 bg-[#FACC15]/15 text-amber-600 dark:text-amber-400'
                : 'border-[#1A2238]/25 dark:border-white/20 text-slate-600 dark:text-slate-400'
            }`}
          >
            15s Inspection: {useInspection ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      {/* Scramble bar */}
      <div className="rounded-xl border border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="font-mono text-sm sm:text-base text-slate-900 dark:text-white leading-relaxed">
          {scramble.replace(/'/g, '′')}
        </div>
        <button
          type="button"
          onClick={() => setScramble(generateScramble(20))}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#1A2238]/25 dark:border-white/20 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#FFFDF7]/10 cursor-pointer whitespace-nowrap shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Next Scramble</span>
        </button>
      </div>

      {/* Main Timer Stage */}
      <button
        type="button"
        onClick={handleToggle}
        aria-label={phase === 'running' ? 'Stop timer' : 'Start timer'}
        className={`w-full rounded-xl border py-16 sm:py-20 flex flex-col items-center justify-center transition-colors cursor-pointer ${
          phase === 'running'
            ? 'border-emerald-500/50 bg-[#34D399]/5'
            : phase === 'inspecting'
              ? 'border-amber-500/60 bg-[#FACC15]/5'
              : 'border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] hover:border-amber-500/40'
        }`}
      >
        <div
          className={`font-mono font-semibold tabular-nums tracking-tight ${
            phase === 'inspecting'
              ? 'text-6xl sm:text-8xl text-amber-500'
              : phase === 'running'
                ? 'text-6xl sm:text-8xl text-emerald-500'
                : 'text-6xl sm:text-8xl text-slate-900 dark:text-white'
          }`}
        >
          {phase === 'inspecting'
            ? inspectionLeft > 0
              ? Math.ceil(inspectionLeft)
              : inspectionLeft > -2
                ? '+2'
                : 'DNF'
            : formatTimeMs(displayMs)}
        </div>
        <div className="mt-4 text-xs text-slate-600 dark:text-slate-300">
          {phase === 'idle'
            ? `Press Spacebar or click to ${useInspection ? 'begin 15s inspection' : 'start'} · ${stage}`
            : phase === 'inspecting'
              ? 'Inspecting — press Spacebar or click to start solve'
              : 'Timing — press Spacebar or click to stop'}
        </div>
      </button>

      {/* 5-col stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 border-y border-[#1A2238]/25 dark:border-white/20 py-5">
        {[
          { label: 'Best single', val: formatTimeMs(stats.best) },
          { label: 'Ao5 (trimmed)', val: formatTimeMs(stats.ao5) },
          { label: 'Ao12 (trimmed)', val: formatTimeMs(stats.ao12) },
          { label: 'Session mean', val: formatTimeMs(stats.mean) },
          {
            label: 'Consistency',
            val: stats.consistencyPct !== null ? `${stats.consistencyPct}%` : '—',
          },
        ].map((s) => (
          <div key={s.label}>
            <div className="text-xs text-slate-600 dark:text-slate-300">{s.label}</div>
            <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
              {s.val}
            </div>
          </div>
        ))}
      </div>

      {/* Analytics Chart + Scramble Preview + History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 space-y-4">
          <div className="rounded-xl border border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Performance trend
              </h2>
              {chartPoints && (
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  Last {chartPoints.count} valid solves
                </span>
              )}
            </div>
            {chartPoints ? (
              <svg viewBox="0 0 520 110" className="w-full h-28 overflow-visible" aria-label="Solve time trend chart">
                <polyline
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={chartPoints.polyline}
                />
              </svg>
            ) : (
              <p className="py-8 text-center text-xs text-slate-600 dark:text-slate-300">
                Complete at least 2 solves to plot your improvement curve.
              </p>
            )}
          </div>

          <div className="rounded-xl border border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                Scramble preview
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                Verify your physical cube matches this orientation before starting inspection (Yellow U, Blue F).
              </p>
            </div>
            <CubeNet2D cubeState={scrambledCube} colorScheme={settings.colorScheme} compact />
          </div>
        </section>

        <section className="lg:col-span-5 rounded-2xl border border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Solve history ({progress.solveHistory.length})
            </h2>
          </div>

          {progress.solveHistory.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-600 dark:text-slate-300">
              No solves recorded yet. Start the timer above to log your first time.
            </p>
          ) : (
            <div className="divide-y divide-[#1A2238]/12 dark:divide-white/10">
              {progress.solveHistory.map((rec, idx) => (
                <div key={rec.id} className="py-2.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xs font-mono text-slate-400 tabular-nums w-6">
                        #{progress.solveHistory.length - idx}
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                        {rec.penalty === 'dnf'
                          ? 'DNF'
                          : rec.penalty === 'plus2'
                            ? `${formatTimeMs(rec.timeMs + 2000)}+`
                            : formatTimeMs(rec.timeMs)}
                      </span>
                      <span className="text-xs text-slate-500 truncate">{rec.stage ?? 'Full 3×3'}</span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSolve(rec.id, {
                            penalty: rec.penalty === 'plus2' ? 'none' : 'plus2',
                          })
                        }
                        className={`px-1.5 py-0.5 rounded text-xs font-mono cursor-pointer ${
                          rec.penalty === 'plus2'
                            ? 'bg-[#FACC15] text-[#0B0D11] font-bold'
                            : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-[#FFFDF7]/10'
                        }`}
                      >
                        +2
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateSolve(rec.id, {
                            penalty: rec.penalty === 'dnf' ? 'none' : 'dnf',
                          })
                        }
                        className={`px-1.5 py-0.5 rounded text-xs font-mono cursor-pointer ${
                          rec.penalty === 'dnf'
                            ? 'bg-red-500 text-white font-bold'
                            : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-[#FFFDF7]/10'
                        }`}
                      >
                        DNF
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNoteId(editingNoteId === rec.id ? null : rec.id);
                          setNoteDraft(rec.notes ?? '');
                        }}
                        className="px-1.5 py-0.5 rounded text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-[#FFFDF7]/10 cursor-pointer"
                      >
                        Note
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete solve #${progress.solveHistory.length - idx}`}
                        onClick={() => onDeleteSolve(rec.id)}
                        className="p-1 text-slate-400 hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  {rec.notes && editingNoteId !== rec.id && (
                    <div className="pl-8 text-xs text-slate-500 italic">{rec.notes}</div>
                  )}
                  {editingNoteId === rec.id && (
                    <div className="pl-8 flex items-center gap-1.5">
                      <input
                        type="text"
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="Add solve note..."
                        className="flex-1 rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#1E2540] px-2 py-1 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateSolve(rec.id, { notes: noteDraft.trim() });
                          setEditingNoteId(null);
                        }}
                        className="rounded-xl bg-[#FACC15] px-2 py-1 text-xs font-semibold text-[#0B0D11] cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
};
