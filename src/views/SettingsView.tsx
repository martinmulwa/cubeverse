/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
import React, { useState } from 'react';
import { Moon, Sun, Trash2 } from 'lucide-react';
import { Cube3D } from '../components/cube/Cube3D';
import { COLOR_SCHEMES, ENVIRONMENT_PRESETS } from '../cube/palettes';
import { createSolvedCube } from '../cube/engine';
import {
  ColorSchemeId,
  CubeSettings,
  EnvironmentPreset,
  MaterialFinish,
  StickerStyle,
} from '../types';

interface SettingsViewProps {
  settings: CubeSettings;
  onUpdateSettings: (patch: Partial<CubeSettings>) => void;
  onResetProgress: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const previewState = createSolvedCube();

  return (
    <main className="mx-auto max-w-[1440px] px-4 sm:px-8 py-10 space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0F172A] dark:text-white">
          Customize Your Cube
        </h1>
        <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-300">
          Switch between bright Day and starry Night mode, pick vibrant Candy Pop or Classic colors, try shiny finishes, or turn on X-Ray Ghost Core!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-7 space-y-6">
          {/* Theme */}
          <div className="rounded-xl border-2 border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] p-6 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#172033] dark:text-white">
                Day or Night Mode
              </h2>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Switch between sunny bright sky mode and starry cosmic dark mode.
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#1E2540]">
              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'dark' })}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  settings.theme === 'dark'
                    ? 'bg-[#1D2331] text-white'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Dark</span>
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: 'light' })}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  settings.theme === 'light'
                    ? 'bg-[#FFFDF7] text-slate-900'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Light</span>
              </button>
            </div>
          </div>

          {/* Color Scheme */}
          <div className="rounded-xl border border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Cube colour scheme
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(Object.keys(COLOR_SCHEMES) as ColorSchemeId[]).map((id) => {
                const scheme = COLOR_SCHEMES[id];
                const active = settings.colorScheme === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onUpdateSettings({ colorScheme: id })}
                    className={`rounded-xl border p-3.5 text-left transition-colors cursor-pointer space-y-2 ${
                      active
                        ? 'border-amber-500 bg-[#FACC15]/10'
                        : 'border-[#1A2238]/25 dark:border-white/20 hover:bg-slate-50 dark:hover:bg-[#FFFDF7]/[0.03]'
                    }`}
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {scheme.name}
                    </div>
                    <div className="flex items-center gap-1.5">
                      {Object.values(scheme.colors).map((hex, i) => (
                        <span
                          key={i}
                          style={{ backgroundColor: hex }}
                          className="w-5 h-5 rounded-xl border border-black/15"
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Material Finish & Sticker Style */}
          <div className="rounded-xl border border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] p-6 space-y-5">
            <div className="space-y-3">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Material finish
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(['glossy', 'satin', 'matte', 'metallic'] as MaterialFinish[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => onUpdateSettings({ materialFinish: f })}
                    className={`rounded-xl border py-2 text-xs font-medium capitalize cursor-pointer ${
                      settings.materialFinish === f
                        ? 'bg-[#FACC15] border-amber-500 text-[#0B0D11]'
                        : 'border-[#1A2238]/25 dark:border-white/20 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#1A2238]/25 dark:border-white/20">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Sticker style
              </h2>
              <div className="grid grid-cols-3 gap-2">
                {(['stickerless', 'bordered', 'minimal'] as StickerStyle[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => onUpdateSettings({ stickerStyle: st })}
                    className={`rounded-xl border py-2 text-xs font-medium capitalize cursor-pointer ${
                      settings.stickerStyle === st
                        ? 'bg-[#FACC15] border-amber-500 text-[#0B0D11]'
                        : 'border-[#1A2238]/25 dark:border-white/20 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#1A2238]/25 dark:border-white/20">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Studio lighting rig
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(Object.keys(ENVIRONMENT_PRESETS) as EnvironmentPreset[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onUpdateSettings({ environment: id })}
                    className={`rounded-xl border py-2 px-2 text-xs font-medium cursor-pointer truncate ${
                      settings.environment === id
                        ? 'bg-[#FACC15] border-amber-500 text-[#0B0D11]'
                        : 'border-[#1A2238]/25 dark:border-white/20 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {ENVIRONMENT_PRESETS[id].name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sliders & Toggles */}
          <div className="rounded-xl border border-[#1A2238]/25 dark:border-white/20 bg-[#FFFDF7] dark:bg-[#1E2540] p-6 space-y-5">
            <div>
              <label className="flex items-center justify-between text-sm text-slate-800 dark:text-slate-200 mb-2">
                <span>Turn animation speed</span>
                <span className="font-mono tabular-nums text-amber-600 dark:text-amber-400">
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

            <div>
              <label className="flex items-center justify-between text-sm text-slate-800 dark:text-slate-200 mb-2">
                <span>Cube scale</span>
                <span className="font-mono tabular-nums text-amber-600 dark:text-amber-400">
                  {Math.round(settings.cubeSize * 100)}%
                </span>
              </label>
              <input
                type="range"
                min={0.8}
                max={1.25}
                step={0.05}
                value={settings.cubeSize}
                onChange={(e) => onUpdateSettings({ cubeSize: Number(e.target.value) })}
                className="cv-slider w-full bg-slate-200 dark:bg-[#FFFDF7]/15"
              />
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#1A2238]/25 dark:border-white/20">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-white">
                  Procedural turn sound effects
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  Subtle Web Audio mechanical click on face turns.
                </div>
              </div>
              <button
                type="button"
                aria-pressed={settings.soundEnabled}
                onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  settings.soundEnabled
                    ? 'bg-[#FACC15] text-[#0F172A]'
                    : 'bg-slate-200 dark:bg-[#FFFDF7]/10 text-slate-700 dark:text-slate-300'
                }`}
              >
                {settings.soundEnabled ? 'Enabled' : 'Muted'}
              </button>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-white/10">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-white">
                  X-Ray Ghost Core
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  See right through the dark cube body to watch the metallic inner axles spin.
                </div>
              </div>
              <button
                type="button"
                aria-pressed={Boolean(settings.xrayMode)}
                onClick={() => onUpdateSettings({ xrayMode: !settings.xrayMode })}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                  settings.xrayMode
                    ? 'bg-[#38BDF8] text-[#1A2238]'
                    : 'bg-slate-200 dark:bg-[#FFFDF7]/10 text-slate-700 dark:text-slate-300'
                }`}
              >
                {settings.xrayMode ? 'On' : 'Off'}
              </button>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#1A2238]/25 dark:border-white/20">
              <div>
                <div className="text-sm font-medium text-slate-900 dark:text-white">
                  Reset all saved progress
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  Clears completed lessons, XP, timer history, and achievements from localStorage.
                </div>
              </div>
              {confirmReset ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="rounded-xl bg-red-600 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="text-xs text-slate-500 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/40 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Live 3D Preview */}
        <section className="cv-stage-bg lg:col-span-5 lg:sticky lg:top-24 rounded-2xl border-2 border-[#1A2238] dark:border-white/20 overflow-hidden h-[430px]">
          <Cube3D cubeState={previewState} settings={settings} autoOrbit floating compact />
        </section>
      </div>
    </main>
  );
};
