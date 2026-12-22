/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
import { ColorSchemeId, CubeColor, EnvironmentPreset } from '../types';

export const COLOR_SCHEMES: Record<
  ColorSchemeId,
  { name: string; colors: Record<CubeColor, string> }
> = {
  classic: {
    name: 'Classic WCA',
    colors: {
      W: '#F0F2F5',
      Y: '#F5B800',
      B: '#0047AB',
      G: '#009A44',
      R: '#C41E22',
      O: '#F25C05',
    },
  },
  candy: {
    name: 'Candy Pop',
    colors: {
      W: '#FFF9F0',
      Y: '#FFD400',
      B: '#00A6FF',
      G: '#00D084',
      R: '#FF477E',
      O: '#FF8500',
    },
  },
  cosmic: {
    name: 'Cosmic Toy',
    colors: {
      W: '#F1F5FF',
      Y: '#FFE14D',
      B: '#3B66FF',
      G: '#2CE59B',
      R: '#FF4D6D',
      O: '#FF922B',
    },
  },
  pastel: {
    name: 'Studio Pastel',
    colors: {
      W: '#F3F1EC',
      Y: '#FDE68A',
      B: '#60A5FA',
      G: '#4ADE80',
      R: '#F87171',
      O: '#FDBA74',
    },
  },
  highContrast: {
    name: 'High Contrast',
    colors: {
      W: '#FFFFFF',
      Y: '#FFE600',
      B: '#0055FF',
      G: '#00C853',
      R: '#FF1744',
      O: '#FF6D00',
    },
  },
  sunset: {
    name: 'Mineral Earth',
    colors: {
      W: '#EFECE6',
      Y: '#E8B84B',
      B: '#2F6C8F',
      G: '#3F7D5E',
      R: '#C44536',
      O: '#DC7F3A',
    },
  },
};

export const ENVIRONMENT_PRESETS: Record<
  EnvironmentPreset,
  {
    name: string;
    bgHex: string;
    lightBgHex: string;
    keyColor: string;
    keyIntensity: number;
    fillSky: string;
    fillGround: string;
    fillIntensity: number;
    rimColor: string;
    rimIntensity: number;
  }
> = {
  obsidian: {
    name: 'Obsidian Studio',
    bgHex: '#0B0D11',
    lightBgHex: '#EFF1F5',
    keyColor: '#FFF6E8',
    keyIntensity: 1.65,
    fillSky: '#C4D7F2',
    fillGround: '#1E2430',
    fillIntensity: 0.6,
    rimColor: '#93C5FD',
    rimIntensity: 0.85,
  },
  studio: {
    name: 'Soft Gallery',
    bgHex: '#181B21',
    lightBgHex: '#F7F8FA',
    keyColor: '#FFFFFF',
    keyIntensity: 1.7,
    fillSky: '#E2E8F0',
    fillGround: '#334155',
    fillIntensity: 0.65,
    rimColor: '#FDE68A',
    rimIntensity: 0.7,
  },
  midnight: {
    name: 'Midnight Cobalt',
    bgHex: '#070B14',
    lightBgHex: '#E9EEF6',
    keyColor: '#E0F2FE',
    keyIntensity: 1.55,
    fillSky: '#3B82F6',
    fillGround: '#0F172A',
    fillIntensity: 0.55,
    rimColor: '#60A5FA',
    rimIntensity: 0.95,
  },
  warm: {
    name: 'Warm Atelier',
    bgHex: '#14110F',
    lightBgHex: '#F5F0EA',
    keyColor: '#FFE8C8',
    keyIntensity: 1.68,
    fillSky: '#E7D8C9',
    fillGround: '#29221E',
    fillIntensity: 0.58,
    rimColor: '#F59E0B',
    rimIntensity: 0.8,
  },
};
