/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Dices,
  Eye,
  History,
  Info,
  Layers,
  Palette,
  Redo2,
  RotateCcw,
  Shuffle,
  Sliders,
  Sparkles,
  Undo2,
  X,
} from 'lucide-react';
import { CameraPreset, Cube3D } from '../components/cube/Cube3D';
import { MoveKeypad } from '../components/cube/MoveKeypad';
import { CubeNet2D } from '../components/cube/CubeNet2D';
import { PatternDrawing } from '../components/ui/CubeDoodles';
import { MAGIC_TRICKS } from '../data/tricks';
import { inspectCubie, isSolved } from '../cube/engine';
import { solveCubeByStages } from '../cube/solver';
import { COLOR_SCHEMES } from '../cube/palettes';
import { useCubeController } from '../hooks/useCubeController';
import { CubeSettings, MaterialFinish } from '../types';

interface CubeLabViewProps {
  settings: CubeSettings;
  onUpdateSettings: (patch: Partial<CubeSettings>) => void;
  onMoveExecuted: (notation: string) => void;
}

const CAMERA_VIEWS: { id: CameraPreset; label: string }[] = [
  { id: 'iso', label: 'Iso' },
  { id: 'front', label: 'Front' },
  { id: 'top', label: 'Top' },
  { id: 'back', label: 'Back' },
  { id: 'left', label: 'Left' },
  { id: 'right', label: 'Right' },
  { id: 'bottom', label: 'Bottom' },
];

export const CubeLabView: React.FC<CubeLabViewProps> = ({
  settings,
  onUpdateSettings,
  onMoveExecuted,
}) => {
  const cube = useCubeController({
    soundEnabled: settings.soundEnabled,
    onMoveExecuted,
  });

  const [exploded, setExploded] = useState(0);
  const [xray, setXray] = useState(false);
  const [partySpinSeq, setPartySpinSeq] = useState(0);
  const [selectedCubieId, setSelectedCubieId] = useState<string | null>(null);
  const [cameraPreset, setCameraPreset] = useState<{ preset: CameraPreset; seq: number } | null>(null);
  const [dockOpen, setDockOpen] = useState(true);
  const [drawerTab, setDrawerTab] = useState<'moves' | 'tricks' | 'inspect' | 'style' | 'history' | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const solved = isSolved(cube.cubeState);
  const inspected = selectedCubieId ? inspectCubie(cube.cubeState, selectedCubieId) : null;

  // Keyboard shortcuts for turns and undo/redo
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.metaKey || e.ctrlKey) {
        if (e.key.toLowerCase() === 'z') {
          e.preventDefault();
          if (e.shiftKey) cube.redo();
          else cube.undo();
        }
        return;
      }
      const key = e.key.toUpperCase();
      if (['R', 'L', 'U', 'D', 'F', 'B', 'M', 'E', 'S'].includes(key)) {
        e.preventDefault();
        cube.enqueueMove(e.shiftKey ? `${key}'` : key, true);
      } else if (key === 'H') {
        setDockOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cube]);

  const handleSelectCubie = (id: string | null) => {
    setSelectedCubieId(id);
    if (id) setDrawerTab('inspect');
  };

  const handleSolveAnimate = () => {
    const res = solveCubeByStages(cube.cubeState);
    if (res.alreadySolved) {
      setStatusNote('Cube is already solved.');
      return;
    }
    if (!res.valid) {
      setStatusNote(res.errors[0] || 'Unable to solve current state.');
      return;
    }
    setStatusNote(`Solving in ${res.moves.length} moves across ${res.stages.length} stages.`);
    cube.enqueueAlgorithm(res.solution, true);
  };

  const handleScramble = () => {
    const seq = cube.scramble(20, false);
    setStatusNote(`Scrambled: ${seq}`);
  };

  return (
    <main className="cv-stage-bg relative w-full min-h-[calc(100vh-64px)] lg:h-[calc(100vh-64px)] flex flex-col lg:block overflow-x-hidden">
      {/* Unobstructed 3D viewport */}
      <div
        className="w-full h-[62vh] min-h-[420px] lg:h-full"
        data-solved={solved ? 'true' : 'false'}
        data-move-count={cube.history.length}
      >
        <Cube3D
          cubeState={cube.cubeState}
          settings={settings}
          exploded={exploded}
          xrayMode={xray}
          partySpinSeq={partySpinSeq}
          selectedCubieId={selectedCubieId}
          onSelectCubie={handleSelectCubie}
          onDragTurn={(n) => cube.enqueueMove(n, true)}
          activeTurn={cube.activeTurn}
          cameraPreset={cameraPreset}
        />
      </div>

      {/* Subtle top-left contextual readout (zero pills, zero clutter) */}
      <div className="pointer-events-none absolute top-5 left-5 sm:left-8 flex flex-col gap-1">
        <div className="font-display text-lg font-semibold text-slate-900 dark:text-white">
          3D Cube Laboratory
        </div>
        <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
          <span>{solved ? 'Solved state' : 'Unsolved'}</span>
          <span aria-hidden="true"> · </span>
          <span>{cube.history.length} {cube.history.length === 1 ? 'move' : 'moves'}</span>
          <span aria-hidden="true"> · </span>
          <span>Click any piece to inspect</span>
        </div>
        {statusNote && (
          <div className="pointer-events-auto mt-1 max-w-md rounded-xl border border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540]/95 px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 flex items-center justify-between gap-2">
            <span className="truncate font-mono">{statusNote}</span>
            <button
              type="button"
              aria-label="Dismiss status message"
              onClick={() => setStatusNote(null)}
              className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Top-right compact icon-only tab buttons for optional side drawer */}
      <div className="absolute top-4 right-4 sm:right-6 flex items-center gap-1 rounded-2xl border-2 border-[#1A2238] dark:border-white/25 bg-[#FFFDF7] dark:bg-[#151A30] p-1 z-20">
        {[
          { id: 'moves' as const, label: 'Moves', icon: Sliders },
          { id: 'tricks' as const, label: 'Tricks', icon: Sparkles },
          { id: 'inspect' as const, label: 'Inspect', icon: Info },
          { id: 'style' as const, label: 'Style', icon: Palette },
          { id: 'history' as const, label: 'History', icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = drawerTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDrawerTab(active ? null : tab.id)}
              aria-pressed={active}
              aria-label={tab.label}
              title={tab.label}
              className={`toy-btn inline-flex h-9 w-9 items-center justify-center rounded-xl cursor-pointer ${
                active
                  ? 'bg-[#FACC15] border-2 border-[#1A2238] text-[#1A2238]'
                  : 'text-[#1A2238] dark:text-[#FFFDF7] hover:bg-[#FFE3EE] dark:hover:bg-white/10'
              }`}
            >
              <Icon className="w-4 h-4" />
            </button>
          );
        })}
      </div>

      {/* Contextual Side Drawer (stacks cleanly on mobile, floats on desktop — zero internal scrollbar) */}
      {drawerTab && (
        <aside className="relative lg:absolute lg:top-[72px] lg:right-6 w-auto mx-4 mb-4 lg:m-0 lg:w-[310px] rounded-2xl border-2 border-[#1A2238] dark:border-white/25 bg-[#FFFDF7] dark:bg-[#1E2542] p-4 z-20">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white capitalize">
              {drawerTab === 'moves'
                ? 'Manual Turns'
                : drawerTab === 'tricks'
                  ? 'Magic Pattern Tricks'
                  : drawerTab === 'inspect'
                    ? 'Piece Inspector'
                    : drawerTab === 'style'
                      ? 'Cube Finish & Camera'
                      : 'Move History & Net'}
            </h2>
            <button
              type="button"
              onClick={() => setDrawerTab(null)}
              aria-label="Close panel"
              className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {drawerTab === 'moves' && (
            <div className="space-y-4">
              <MoveKeypad onMove={(m) => cube.enqueueMove(m, true)} />
              <div className="pt-3 border-t border-slate-200 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Keyboard shortcuts: press <span className="font-mono text-slate-800 dark:text-slate-200">R L U D F B</span> (hold Shift for prime), <span className="font-mono text-slate-800 dark:text-slate-200">Ctrl+Z</span> to undo, <span className="font-mono text-slate-800 dark:text-slate-200">H</span> to toggle dock.
              </div>
            </div>
          )}

          {drawerTab === 'tricks' && (
            <div className="space-y-2.5">
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Tap any magic pattern below to watch the 3D cube perform it live!
              </p>
              <div className="grid grid-cols-1 gap-2">
                {MAGIC_TRICKS.map((trick) => (
                  <button
                    key={trick.id}
                    type="button"
                    onClick={() => {
                      cube.reset();
                      setStatusNote(`${trick.name}: ${trick.algorithm.replace(/'/g, '′')}`);
                      window.setTimeout(() => cube.enqueueAlgorithm(trick.algorithm, true), 60);
                    }}
                    className="toy-btn flex items-center gap-3 rounded-xl bg-slate-50 dark:bg-[#1E2540] hover:bg-blue-50 dark:hover:bg-[#243257] p-2.5 text-left cursor-pointer"
                  >
                    <PatternDrawing pattern={trick.id} className="w-9 h-9 shrink-0" />
                    <div className="min-w-0">
                      <div className="font-display text-sm font-bold text-[#0F172A] dark:text-white truncate">
                        {trick.name}
                      </div>
                      <div className="text-xs font-medium text-slate-600 dark:text-slate-300 truncate">
                        {trick.tagline}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setPartySpinSeq((n) => n + 1)}
                className="toy-btn mt-1 w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FACC15] py-2.5 text-xs font-bold text-[#0F172A] cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>3D Party Spin!</span>
              </button>
            </div>
          )}

          {drawerTab === 'inspect' && (
            <div className="space-y-4">
              {inspected ? (
                <>
                  <div className="space-y-1">
                    <div className="text-xs uppercase tracking-wider text-amber-600 dark:text-amber-400 font-semibold">
                      {inspected.type} piece
                    </div>
                    <div className="text-sm font-medium text-slate-900 dark:text-white">
                      {inspected.isHome && inspected.isOriented
                        ? 'Solved in home slot'
                        : inspected.isHome
                          ? 'In home slot (misoriented)'
                          : 'Displaced from home slot'}
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {inspected.explanation}
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#1A2238]/25 dark:border-white/20 text-xs font-mono tabular-nums">
                    <div>
                      <span className="text-slate-500 block">Current</span>
                      ({inspected.currentPos.join(', ')})
                    </div>
                    <div>
                      <span className="text-slate-500 block">Home</span>
                      ({inspected.homePos.join(', ')})
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCubieId(null)}
                    className="w-full rounded-xl border border-[#1A2238]/25 dark:border-white/20 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#FFFDF7]/5 cursor-pointer"
                  >
                    Clear Selection
                  </button>
                </>
              ) : (
                <div className="space-y-3 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  <p>
                    Click directly on any cubie in the 3D scene to highlight it and inspect its piece type, colours, and orientation.
                  </p>
                  <ul className="space-y-1.5 pt-2 border-t border-[#1A2238]/25 dark:border-white/20">
                    <li><strong className="text-slate-900 dark:text-white">6 Centres:</strong> 1 colour, fixed to the core axis.</li>
                    <li><strong className="text-slate-900 dark:text-white">12 Edges:</strong> 2 colours, sit between centres.</li>
                    <li><strong className="text-slate-900 dark:text-white">8 Corners:</strong> 3 colours, outer vertices.</li>
                  </ul>
                </div>
              )}
            </div>
          )}

          {drawerTab === 'style' && (
            <div className="space-y-4">
              <div>
                <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">Material finish</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['glossy', 'satin', 'matte', 'metallic'] as MaterialFinish[]).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => onUpdateSettings({ materialFinish: f })}
                      className={`rounded-xl py-1.5 text-xs font-medium capitalize border cursor-pointer transition-colors ${
                        settings.materialFinish === f
                          ? 'bg-[#FACC15] border-amber-500 text-[#0B0D11]'
                          : 'border-[#1A2238]/25 dark:border-white/20 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#FFFDF7]/5'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">Colour scheme</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(Object.keys(COLOR_SCHEMES) as (keyof typeof COLOR_SCHEMES)[]).map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onUpdateSettings({ colorScheme: id })}
                      className={`rounded-xl px-2 py-1.5 text-xs font-medium border cursor-pointer transition-colors text-left truncate ${
                        settings.colorScheme === id
                          ? 'bg-[#FACC15]/20 border-amber-500 text-amber-700 dark:text-amber-300'
                          : 'border-[#1A2238]/25 dark:border-white/20 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#FFFDF7]/5'
                      }`}
                    >
                      {COLOR_SCHEMES[id].name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 mb-1.5">
                  <span>Animation speed</span>
                  <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                    {settings.animationSpeed.toFixed(1)}×
                  </span>
                </label>
                <input
                  type="range"
                  min={0.5}
                  max={2.5}
                  step={0.1}
                  value={settings.animationSpeed}
                  onChange={(e) => onUpdateSettings({ animationSpeed: Number(e.target.value) })}
                  className="cv-slider w-full bg-slate-200 dark:bg-[#FFFDF7]/15"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#1A2238]/25 dark:border-white/20 text-xs">
                <span className="text-slate-700 dark:text-slate-300">Show face letters (U/D/F/B/R/L)</span>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ showAxisLabels: !settings.showAxisLabels })}
                  aria-pressed={settings.showAxisLabels}
                  className={`px-2.5 py-1 rounded-xl font-medium cursor-pointer ${
                    settings.showAxisLabels
                      ? 'bg-[#FACC15] text-[#0B0D11]'
                      : 'bg-slate-200 dark:bg-[#FFFDF7]/10 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {settings.showAxisLabels ? 'On' : 'Off'}
                </button>
              </div>
            </div>
          )}

          {drawerTab === 'history' && (
            <div className="space-y-4">
              <div className="flex justify-center">
                <CubeNet2D cubeState={cube.cubeState} colorScheme={settings.colorScheme} compact />
              </div>
              <div className="pt-2 border-t border-[#1A2238]/25 dark:border-white/20">
                <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 mb-2">
                  <span>Move history ({cube.history.length})</span>
                  {cube.history.length > 0 && (
                    <button
                      type="button"
                      onClick={() => navigator.clipboard?.writeText(cube.history.join(' '))}
                      className="text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                    >
                      Copy
                    </button>
                  )}
                </div>
                {cube.history.length === 0 ? (
                  <p className="text-xs text-slate-500">No moves performed yet.</p>
                ) : (
                  <div className="rounded-xl bg-[#FFF5E4] dark:bg-[#151A30] p-2.5 font-mono text-xs text-[#1A2238] dark:text-[#FFFDF7] leading-relaxed break-words">
                    {cube.history.map((m) => m.replace("'", '′')).join(' ')}
                  </div>
                )}
              </div>
            </div>
          )}
        </aside>
      )}

      {/* Collapsible Unified Bottom Control Dock — crisp icon-only buttons, wraps cleanly on narrow phones */}
      <div
        className={`relative lg:absolute lg:bottom-4 lg:left-1/2 lg:-translate-x-1/2 w-[min(1040px,95vw)] mx-auto mb-4 lg:mb-0 transition-transform duration-200 ${
          dockOpen ? 'translate-y-0' : 'lg:translate-y-[calc(100%-30px)]'
        }`}
      >
        <div className="hidden lg:flex justify-center">
          <button
            type="button"
            onClick={() => setDockOpen((v) => !v)}
            aria-expanded={dockOpen}
            aria-label={dockOpen ? 'Hide controls' : 'Show controls'}
            title={dockOpen ? 'Hide controls' : 'Show controls'}
            className="inline-flex items-center justify-center rounded-t-xl border-2 border-b-0 border-[#1A2238] dark:border-white/25 bg-[#FFFDF7] dark:bg-[#151A30] px-5 py-1 text-[#1A2238] dark:text-[#FFFDF7] cursor-pointer hover:bg-[#FFF3B0] dark:hover:bg-white/10"
          >
            {dockOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>

        <div className="rounded-2xl border-2 border-[#1A2238] dark:border-white/25 bg-[#FFFDF7] dark:bg-[#151A30] px-3.5 py-2.5 flex flex-wrap items-center justify-center lg:justify-between gap-2.5">
          {/* Core action controls (icon-only where obvious for clean uncluttered look) */}
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={handleScramble}
              aria-label="Scramble cube"
              title="Scramble"
              className="toy-btn inline-flex items-center gap-1.5 rounded-xl border-2 border-[#1A2238] bg-[#FACC15] px-3 h-9 text-xs font-extrabold text-[#1A2238] hover:bg-[#F5BC0B] cursor-pointer whitespace-nowrap"
            >
              <Shuffle className="w-4 h-4" />
              <span className="hidden sm:inline">Mix</span>
            </button>
            <button
              type="button"
              onClick={handleSolveAnimate}
              disabled={solved}
              className="toy-btn inline-flex items-center justify-center rounded-xl border-2 border-[#1A2238] bg-[#34D399] px-3 h-9 text-xs font-extrabold text-[#1A2238] hover:bg-[#20C58A] disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              Solve
            </button>
            <button
              type="button"
              onClick={cube.undo}
              disabled={cube.history.length === 0}
              aria-label="Undo last move"
              title="Undo"
              className="toy-btn inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#1A2238] dark:border-white/25 bg-[#DFF4FF] dark:bg-[#232A4A] text-[#1A2238] dark:text-[#FFFDF7] disabled:opacity-35 cursor-pointer"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={cube.redo}
              disabled={cube.redoStack.length === 0}
              aria-label="Redo move"
              title="Redo"
              className="toy-btn inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#1A2238] dark:border-white/25 bg-[#DFF4FF] dark:bg-[#232A4A] text-[#1A2238] dark:text-[#FFFDF7] disabled:opacity-35 cursor-pointer"
            >
              <Redo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => cube.randomMove()}
              aria-label="Random move"
              title="Random move"
              className="toy-btn inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#1A2238] dark:border-white/25 bg-[#EDE6FF] dark:bg-[#232A4A] text-[#1A2238] dark:text-[#FFFDF7] cursor-pointer"
            >
              <Dices className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setXray((v) => !v)}
              aria-pressed={xray}
              aria-label="Toggle X-Ray core"
              title="X-Ray core"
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
              onClick={() => setPartySpinSeq((n) => n + 1)}
              aria-label="Party spin flip"
              title="Party Spin"
              className="toy-btn inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#1A2238] bg-[#FFE3EE] text-[#1A2238] hover:bg-[#FFC7DC] cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                cube.reset();
                setExploded(0);
                setXray(false);
                setStatusNote(null);
              }}
              aria-label="Reset cube to solved"
              title="Reset"
              className="toy-btn inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#1A2238] dark:border-white/25 bg-[#FFE8D6] dark:bg-[#232A4A] text-[#1A2238] dark:text-[#FFFDF7] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Exploded View slider */}
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#FF6B9D] shrink-0" />
            <input
              id="exploded-slider"
              type="range"
              aria-label="Explode cube layers"
              min={0}
              max={1}
              step={0.02}
              value={exploded}
              onChange={(e) => setExploded(Number(e.target.value))}
              className="cv-slider w-24 bg-[#FFE3EE] dark:bg-white/20"
            />
            <span className="text-xs font-mono font-bold tabular-nums text-[#1A2238]/75 dark:text-[#FFFDF7]/75 w-8 text-right">
              {Math.round(exploded * 100)}%
            </span>
          </div>

          {/* Camera preset buttons (wrapped cleanly — zero horizontal scrollbar) */}
          <div className="flex flex-wrap items-center justify-center gap-1">
            {CAMERA_VIEWS.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setCameraPreset({ preset: v.id, seq: Date.now() })}
                className="rounded-lg px-2 py-1 text-xs font-bold text-[#1A2238]/75 dark:text-[#FFFDF7]/75 hover:bg-[#FFF3B0] dark:hover:bg-white/10 hover:text-[#1A2238] cursor-pointer whitespace-nowrap"
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
};
