/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
export type FaceKey = 'U' | 'D' | 'F' | 'B' | 'R' | 'L';

export type CubeColor = 'W' | 'Y' | 'G' | 'B' | 'R' | 'O';

export type NavSection =
  | 'home'
  | 'learn'
  | 'lab'
  | 'tutor'
  | 'algorithms'
  | 'solver'
  | 'timer'
  | 'games'
  | 'progress'
  | 'settings';

export type ThemeMode = 'dark' | 'light';

export type MaterialFinish = 'glossy' | 'satin' | 'matte' | 'metallic';

export type StickerStyle = 'stickerless' | 'bordered' | 'minimal';

export type EnvironmentPreset = 'obsidian' | 'studio' | 'midnight' | 'warm';

export type ColorSchemeId = 'classic' | 'candy' | 'cosmic' | 'pastel' | 'highContrast' | 'sunset';

export interface CubeSettings {
  theme: ThemeMode;
  colorScheme: ColorSchemeId;
  materialFinish: MaterialFinish;
  stickerStyle: StickerStyle;
  environment: EnvironmentPreset;
  animationSpeed: number; // 0.5x to 2.5x
  cubeSize: number; // 0.8 to 1.25
  soundEnabled: boolean;
  showAxisLabels: boolean;
  xrayMode?: boolean;
}

export interface SolveRecord {
  id: string;
  timeMs: number;
  scramble: string;
  timestamp: number;
  penalty: 'none' | 'plus2' | 'dnf';
  stage?: string;
  notes?: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: 'beginner' | 'speed' | 'mastery' | 'consistency';
  xp: number;
  unlockedAt?: number;
}

export interface ActivityItem {
  id: string;
  label: string;
  detail: string;
  timestamp: number;
  xp?: number;
}

export interface UserProgress {
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  completedLessons: string[];
  completedStages: string[];
  favoriteAlgorithms: string[];
  totalMoves: number;
  totalSolves: number;
  dailyCompletedDates: string[];
  gamesPlayed: Record<string, { bestScore: number; attempts: number }>;
  achievements: Record<string, number>; // id -> unlocked timestamp
  recentActivity: ActivityItem[];
  solveHistory: SolveRecord[];
  dailyGoalMinutes: number;
}

export interface CubePieceInfo {
  id: string;
  homePos: [number, number, number];
  currentPos: [number, number, number];
  type: 'center' | 'edge' | 'corner';
  stickers: Partial<Record<FaceKey, CubeColor>>;
  colorCount: number;
  isHome: boolean;
  isOriented: boolean;
  explanation: string;
}
