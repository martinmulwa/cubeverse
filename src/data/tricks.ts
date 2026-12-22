/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
export interface CubeTrick {
  id: 'checker' | 'cubeInCube' | 'stripes' | 'cross' | 'flower' | 'superflip';
  name: string;
  tagline: string;
  algorithm: string;
  accent: string;
}

export const MAGIC_TRICKS: CubeTrick[] = [
  {
    id: 'checker',
    name: 'Checkerboard',
    tagline: '6 flips to chess mode!',
    algorithm: 'M2 E2 S2',
    accent: '#2563EB',
  },
  {
    id: 'flower',
    name: 'Flower Dots',
    tagline: 'Swap every center dot!',
    algorithm: "M' E' M E",
    accent: '#EF4444',
  },
  {
    id: 'cubeInCube',
    name: 'Cube in a Cube',
    tagline: 'Mini cube trapped inside!',
    algorithm: "F L F U' R U F2 L2 U' L' B D' B' L2 U",
    accent: '#10B981',
  },
  {
    id: 'stripes',
    name: 'Rainbow Stripes',
    tagline: 'Cool vertical candy bars!',
    algorithm: "F U F R L2 B D' R D2 L D' B R2 L F U F",
    accent: '#F59E0B',
  },
  {
    id: 'cross',
    name: 'Candy Cross',
    tagline: 'Plus signs on every side!',
    algorithm: 'U2 R2 L2 U2 R2 L2',
    accent: '#F97316',
  },
  {
    id: 'superflip',
    name: 'Mini Flip',
    tagline: 'Twisty zigzag surprise!',
    algorithm: "R U R' U' R' F R2 U' R' U' R U R' F'",
    accent: '#6366F1',
  },
];
