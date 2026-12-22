/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Play,
  Repeat,
  RotateCcw,
  Search,
} from 'lucide-react';
import { Cube3D } from '../components/cube/Cube3D';
import { CUBE_ASSETS } from '../data/assets';
import { ALGORITHM_CATEGORIES, AlgorithmCategory, ALGORITHMS, AlgorithmEntry } from '../data/algorithms';
import {
  applyAlgorithm,
  createSolvedCube,
  getHighlightedIdsForStage,
  getMoveCountMetrics,
  invertAlgorithm,
  parseAlgorithm,
} from '../cube/engine';
import { useCubeController } from '../hooks/useCubeController';
import { CubeSettings, UserProgress } from '../types';

interface AlgorithmsViewProps {
  settings: CubeSettings;
  progress: UserProgress;
  onToggleFavorite: (algId: string) => void;
  onUpdateSettings: (patch: Partial<CubeSettings>) => void;
  onMoveExecuted: (notation: string) => void;
}

export const AlgorithmsView: React.FC<AlgorithmsViewProps> = ({
  settings,
  progress,
  onToggleFavorite,
  onUpdateSettings,
  onMoveExecuted,
}) => {
  const [selectedAlgId, setSelectedAlgId] = useState<string>('oll-sune');
  const [customInput, setCustomInput] = useState("R U R' U R U2 R'");
  const [categoryFilter, setCategoryFilter] = useState<AlgorithmCategory | 'All' | 'Favorites'>('All');
  const [search, setSearch] = useState('');
  const [stepIdx, setStepIdx] = useState(0);

  const cube = useCubeController({
    soundEnabled: settings.soundEnabled,
    onMoveExecuted,
  });

  const selectedAlg: AlgorithmEntry | undefined = ALGORITHMS.find((a) => a.id === selectedAlgId);
  const parsed = useMemo(() => parseAlgorithm(customInput), [customInput]);
  const metrics = useMemo(() => getMoveCountMetrics(parsed.moves), [parsed.moves]);
  const reversed = useMemo(() => invertAlgorithm(parsed.moves), [parsed.moves]);

  const filteredAlgs = useMemo(() => {
    return ALGORITHMS.filter((alg) => {
      if (categoryFilter === 'Favorites' && !progress.favoriteAlgorithms.includes(alg.id)) return false;
      if (
        categoryFilter !== 'All' &&
        categoryFilter !== 'Favorites' &&
        alg.category !== categoryFilter
      ) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          alg.name.toLowerCase().includes(q) ||
          alg.purpose.toLowerCase().includes(q) ||
          alg.sequence.toLowerCase().includes(q) ||
          alg.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [categoryFilter, search, progress.favoriteAlgorithms]);

  const loadAlgorithm = (alg: AlgorithmEntry) => {
    setSelectedAlgId(alg.id);
    setCustomInput(alg.sequence);
    setStepIdx(0);
    // Setup to the inverse so playing the algorithm visibly solves the cube!
    const inv = invertAlgorithm(alg.sequence);
    cube.applyInstantAlgorithm(inv, true);
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handlePlayAll = () => {
    if (parsed.moves.length === 0) return;
    setStepIdx(parsed.moves.length);
    cube.enqueueAlgorithm(parsed.formatted, true);
  };

  const handleSetupInverse = () => {
    if (parsed.moves.length === 0) return;
    setStepIdx(0);
    cube.applyInstantAlgorithm(reversed, true);
  };

  const handleStepForward = () => {
    if (stepIdx >= parsed.moves.length) return;
    const mv = parsed.moves[stepIdx];
    cube.enqueueMove(mv.notation, true);
    setStepIdx((i) => i + 1);
  };

  const handleStepBack = () => {
    if (stepIdx <= 0) return;
    const prevIdx = stepIdx - 1;
    const mv = parsed.moves[prevIdx];
    const inv = invertAlgorithm(mv.notation);
    cube.enqueueMove(inv, false);
    setStepIdx(prevIdx);
  };

  const handleReverse = () => {
    if (!reversed) return;
    setCustomInput(reversed);
    setStepIdx(0);
  };

  const handleRepeat6 = () => {
    if (parsed.moves.length === 0) return;
    const seq = Array(2).fill(parsed.formatted).join(' ');
    cube.enqueueAlgorithm(seq, true);
  };

  const highlightedIds = useMemo(() => {
    if (!selectedAlg?.highlightStage) return [];
    return getHighlightedIdsForStage(cube.cubeState, selectedAlg.highlightStage);
  }, [selectedAlg, cube.cubeState]);

  const handleResetToSolved = () => {
    cube.setInstantState(createSolvedCube(), []);
    setStepIdx(0);
  };

  const isFav = selectedAlg ? progress.favoriteAlgorithms.includes(selectedAlg.id) : false;

  return (
    <main className="mx-auto max-w-[1440px] px-4 sm:px-8 py-6 space-y-6">
      <section className="rounded-2xl bg-[#FFFDF7] dark:bg-[#1E2540] border-2 border-[#1A2238] dark:border-white/20 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-center space-y-2">
          <div className="text-xs font-bold text-blue-600 dark:text-amber-300">Magic Move Library</div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
            Algorithm Laboratory
          </h1>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
            Watch famous triggers, F2L, OLL, and PLL patterns unfold like colorful waves — step forward, reverse, or save your favorite combos!
          </p>
        </div>
        <div className="lg:col-span-5 min-h-[150px] bg-slate-100 dark:bg-slate-900 overflow-hidden">
          <img
            src={CUBE_ASSETS.worldAlgorithms}
            alt="Colorful cube slices gliding in rainbow arcs"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover" decoding="sync"/>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live 3D Simulator + Sequence Input */}
        <section className="lg:col-span-7 space-y-4">
          <div className="relative h-[380px] sm:h-[440px] rounded-xl border border-[#1A2238]/25 dark:border-white/20 overflow-hidden cv-stage-bg">
            <Cube3D
              cubeState={cube.cubeState}
              settings={settings}
              highlightedIds={highlightedIds}
              onDragTurn={(n) => cube.enqueueMove(n, true)}
              activeTurn={cube.activeTurn}
            />

            {selectedAlg && (
              <div className="absolute top-4 left-4 right-4 flex items-start justify-between gap-2 pointer-events-none">
                <div className="rounded-xl border border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540]/95 px-3.5 py-2">
                  <div className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                    {selectedAlg.name}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    {selectedAlg.category} · {selectedAlg.difficulty}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleFavorite(selectedAlg.id)}
                  aria-label={isFav ? 'Remove from favourites' : 'Save to favourites'}
                  className={`pointer-events-auto inline-flex h-9 w-9 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                    isFav
                      ? 'border-amber-500 bg-[#FACC15] text-[#0B0D11]'
                      : 'border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540]/95 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Bookmark className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
                </button>
              </div>
            )}
          </div>

          {/* Custom notation editor & playback */}
          <div className="rounded-xl border border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] p-5 space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="alg-input" className="font-semibold text-slate-900 dark:text-white">
                  Algorithm notation
                </label>
                <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                  {metrics.htm} HTM · {metrics.qtm} QTM
                </span>
              </div>
              <input
                id="alg-input"
                type="text"
                value={customInput}
                onChange={(e) => {
                  setCustomInput(e.target.value);
                  setStepIdx(0);
                }}
                placeholder="e.g. R U R' U R U2 R'"
                className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-[#1E2540] px-4 py-2.5 font-mono text-sm text-slate-900 dark:text-white focus:border-amber-500 focus:outline-none"
              />
              {parsed.invalidTokens.length > 0 && (
                <p className="text-xs text-red-600 dark:text-red-400">
                  Unrecognised tokens ignored: {parsed.invalidTokens.join(', ')}
                </p>
              )}
            </div>

            {/* Interactive move tokens */}
            {parsed.moves.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {parsed.moves.map((m, idx) => (
                  <button
                    key={`${m.notation}-${idx}`}
                    type="button"
                    onClick={() => {
                      const before = applyAlgorithm(createSolvedCube(), parsed.moves.slice(0, idx + 1));
                      cube.setInstantState(before, parsed.moves.slice(0, idx + 1).map((x) => x.notation));
                      setStepIdx(idx + 1);
                    }}
                    className={`rounded-xl px-2 py-1 font-mono text-xs transition-colors cursor-pointer ${
                      idx === stepIdx - 1
                        ? 'bg-[#FACC15] text-[#0B0D11] font-bold'
                        : idx < stepIdx
                          ? 'bg-[#34D399]/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-100 dark:bg-[#FFFDF7]/5 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-[#FFFDF7]/10'
                    }`}
                  >
                    {m.notation.replace("'", '′')}
                  </button>
                ))}
              </div>
            )}

            {/* Playback toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#1A2238]/25 dark:border-white/20">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePlayAll}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#FACC15] px-3.5 py-2 text-xs font-semibold text-[#0B0D11] hover:bg-[#F5BC0B] cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Play</span>
                </button>
                <button
                  type="button"
                  onClick={handleStepBack}
                  disabled={stepIdx <= 0}
                  aria-label="Step backward"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#1A2238]/25 dark:border-white/20 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#FFFDF7]/10 disabled:opacity-35 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleStepForward}
                  disabled={stepIdx >= parsed.moves.length}
                  aria-label="Step forward"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#1A2238]/25 dark:border-white/20 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#FFFDF7]/10 disabled:opacity-35 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleSetupInverse}
                  className="rounded-xl border border-[#1A2238]/25 dark:border-white/20 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#FFFDF7]/10 cursor-pointer"
                >
                  Setup Case
                </button>
                <button
                  type="button"
                  onClick={handleReverse}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#1A2238]/25 dark:border-white/20 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#FFFDF7]/10 cursor-pointer"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  <span>Invert</span>
                </button>
                <button
                  type="button"
                  onClick={handleRepeat6}
                  aria-label="Repeat algorithm twice"
                  className="inline-flex items-center gap-1 rounded-xl border border-[#1A2238]/25 dark:border-white/20 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#FFFDF7]/10 cursor-pointer"
                >
                  <Repeat className="w-3.5 h-3.5" />
                  <span>×2</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetToSolved}
                  aria-label="Reset cube to solved"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#1A2238]/25 dark:border-white/20 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#FFFDF7]/10 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>Speed</span>
                <input
                  type="range"
                  min={0.5}
                  max={2.5}
                  step={0.1}
                  value={settings.animationSpeed}
                  aria-label="Playback speed"
                  onChange={(e) => onUpdateSettings({ animationSpeed: Number(e.target.value) })}
                  className="cv-slider w-20 bg-slate-200 dark:bg-[#FFFDF7]/15"
                />
                <span className="font-mono tabular-nums">{settings.animationSpeed.toFixed(1)}×</span>
              </div>
            </div>

            {selectedAlg && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#1A2238]/25 dark:border-white/20 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <div>
                  <strong className="block text-slate-900 dark:text-white mb-0.5">Case recognition</strong>
                  {selectedAlg.recognition}
                </div>
                <div>
                  <strong className="block text-slate-900 dark:text-white mb-0.5">Finger-trick tip</strong>
                  {selectedAlg.fingerTrickTip}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right: Searchable Algorithm Library */}
        <section className="lg:col-span-5 rounded-2xl border border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] p-5 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search algorithms (e.g. Sune, T-Perm, F2L)..."
              aria-label="Search algorithm library"
              className="w-full rounded-xl border border-[#1A2238]/25 dark:border-white/20 bg-slate-50 dark:bg-[#1E2540] pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-white focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Favorites', ...ALGORITHM_CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-xl px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  categoryFilter === cat
                    ? 'bg-[#FACC15] text-[#0B0D11]'
                    : 'bg-slate-100 dark:bg-[#FFFDF7]/5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="divide-y divide-[#1A2238]/12 dark:divide-white/10 -mx-2 px-2">
            {filteredAlgs.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">
                No matching algorithms found.
              </p>
            ) : (
              filteredAlgs.map((alg) => {
                const active = alg.id === selectedAlgId;
                const fav = progress.favoriteAlgorithms.includes(alg.id);
                return (
                  <button
                    key={alg.id}
                    type="button"
                    onClick={() => loadAlgorithm(alg)}
                    className={`w-full py-3.5 px-3 text-left transition-colors rounded-xl cursor-pointer ${
                      active
                        ? 'bg-[#FACC15]/10'
                        : 'hover:bg-slate-50 dark:hover:bg-[#FFFDF7]/[0.03]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                        {alg.name}
                      </span>
                      <span className="text-xs text-slate-600 dark:text-slate-300 shrink-0">
                        {fav ? '★ ' : ''}
                        {alg.category}
                      </span>
                    </div>
                    <div className="mt-1 font-mono text-xs text-amber-600 dark:text-amber-400">
                      {alg.sequence.replace(/'/g, '′')}
                    </div>
                    <div className="mt-1 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                      {alg.purpose}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>
      </div>
    </main>
  );
};
