/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
import { CubeSettings, SolveRecord, UserProgress } from '../types';

const PROGRESS_KEY = 'cubeverse_progress_v1';
const SETTINGS_KEY = 'cubeverse_settings_v2';

export function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const DEFAULT_SETTINGS: CubeSettings = {
  theme: 'light',
  colorScheme: 'classic',
  materialFinish: 'glossy',
  stickerStyle: 'stickerless',
  environment: 'studio',
  animationSpeed: 1.0,
  cubeSize: 1.0,
  soundEnabled: false,
  showAxisLabels: false,
};

export const DEFAULT_PROGRESS: UserProgress = {
  xp: 0,
  streakDays: 0,
  lastActiveDate: '',
  completedLessons: [],
  completedStages: [],
  favoriteAlgorithms: [],
  totalMoves: 0,
  totalSolves: 0,
  dailyCompletedDates: [],
  gamesPlayed: {},
  achievements: {},
  recentActivity: [],
  solveHistory: [],
  dailyGoalMinutes: 15,
};

export function loadSettings(): CubeSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: CubeSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      gamesPlayed: parsed.gamesPlayed ?? {},
      achievements: parsed.achievements ?? {},
      recentActivity: Array.isArray(parsed.recentActivity) ? parsed.recentActivity : [],
      solveHistory: Array.isArray(parsed.solveHistory) ? parsed.solveHistory : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}

export function updateStreak(progress: UserProgress): UserProgress {
  const today = getTodayKey();
  if (progress.lastActiveDate === today) return progress;
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayKey = `${yesterdayDate.getFullYear()}-${String(yesterdayDate.getMonth() + 1).padStart(2, '0')}-${String(yesterdayDate.getDate()).padStart(2, '0')}`;
  const streakDays = progress.lastActiveDate === yesterdayKey ? progress.streakDays + 1 : 1;
  return {
    ...progress,
    lastActiveDate: today,
    streakDays,
  };
}

// Timer statistics helpers (WCA Ao5 / Ao12 / Best / Mean / Consistency)
export function getEffectiveTimeMs(record: SolveRecord): number | null {
  if (record.penalty === 'dnf') return null;
  return record.penalty === 'plus2' ? record.timeMs + 2000 : record.timeMs;
}

export function computeTrimmedAverage(records: SolveRecord[], size: number): number | 'DNF' | null {
  if (records.length < size) return null;
  const slice = records.slice(0, size);
  const dnfs = slice.filter((r) => r.penalty === 'dnf').length;
  if (dnfs >= 2) return 'DNF';
  const values = slice.map((r) => getEffectiveTimeMs(r) ?? Number.POSITIVE_INFINITY);
  values.sort((a, b) => a - b);
  // Drop lowest and highest
  const trimmed = values.slice(1, -1);
  if (trimmed.some((v) => !Number.isFinite(v))) return 'DNF';
  return trimmed.reduce((sum, v) => sum + v, 0) / trimmed.length;
}

export function computeSolveStats(records: SolveRecord[]): {
  best: number | null;
  mean: number | null;
  ao5: number | 'DNF' | null;
  ao12: number | 'DNF' | null;
  consistencyPct: number | null;
  validCount: number;
} {
  const valid = records.map(getEffectiveTimeMs).filter((t): t is number => t !== null);
  if (valid.length === 0) {
    return { best: null, mean: null, ao5: null, ao12: null, consistencyPct: null, validCount: 0 };
  }
  const best = Math.min(...valid);
  const mean = valid.reduce((a, b) => a + b, 0) / valid.length;
  let consistencyPct: number | null = null;
  if (valid.length >= 2) {
    const variance = valid.reduce((acc, v) => acc + (v - mean) ** 2, 0) / valid.length;
    const std = Math.sqrt(variance);
    consistencyPct = Math.max(0, Math.min(100, Math.round(100 - (std / mean) * 100)));
  }
  return {
    best,
    mean,
    ao5: computeTrimmedAverage(records, 5),
    ao12: computeTrimmedAverage(records, 12),
    consistencyPct,
    validCount: valid.length,
  };
}

export function formatTimeMs(ms: number | 'DNF' | null): string {
  if (ms === null) return '—';
  if (ms === 'DNF') return 'DNF';
  const totalSec = ms / 1000;
  if (totalSec >= 60) {
    const mins = Math.floor(totalSec / 60);
    const secs = (totalSec % 60).toFixed(2).padStart(5, '0');
    return `${mins}:${secs}`;
  }
  return totalSec.toFixed(2);
}
