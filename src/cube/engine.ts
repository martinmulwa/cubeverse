/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
import { CubeColor, CubePieceInfo, FaceKey } from '../types';

export type Axis = 'x' | 'y' | 'z';

export interface CubieState {
  id: string;
  homePos: [number, number, number];
  pos: [number, number, number];
  stickers: Partial<Record<FaceKey, CubeColor>>;
  type: 'center' | 'edge' | 'corner';
}

export interface CubeState {
  cubies: CubieState[];
}

export interface MoveSpec {
  notation: string;
  base: string;
  axis: Axis;
  angle: number; // radians, right-hand rule around +axis
  quarterTurns: number; // -1, +1, +2 (or -2)
  layers: number[]; // e.g. [1], [-1], [0], [0,1], [-1,0,1]
}

export const FACE_NORMALS: Record<FaceKey, [number, number, number]> = {
  U: [0, 1, 0],
  D: [0, -1, 0],
  F: [0, 0, 1],
  B: [0, 0, -1],
  R: [1, 0, 0],
  L: [-1, 0, 0],
};

// Standard WCA solved orientation (White on bottom D, Yellow on top U, Blue front F, Green back B, Red right R, Orange left L)
export const SOLVED_FACE_COLORS: Record<FaceKey, CubeColor> = {
  U: 'Y',
  D: 'W',
  F: 'B',
  B: 'G',
  R: 'R',
  L: 'O',
};

export const COLOR_NAMES: Record<CubeColor, string> = {
  W: 'White',
  Y: 'Yellow',
  G: 'Green',
  B: 'Blue',
  R: 'Red',
  O: 'Orange',
};

export const FACE_NAMES: Record<FaceKey, string> = {
  U: 'Up (Top)',
  D: 'Down (Bottom)',
  F: 'Front',
  B: 'Back',
  R: 'Right',
  L: 'Left',
};

export function createSolvedCube(): CubeState {
  const cubies: CubieState[] = [];
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        if (x === 0 && y === 0 && z === 0) continue;
        const stickers: Partial<Record<FaceKey, CubeColor>> = {};
        if (y === 1) stickers.U = SOLVED_FACE_COLORS.U;
        if (y === -1) stickers.D = SOLVED_FACE_COLORS.D;
        if (z === 1) stickers.F = SOLVED_FACE_COLORS.F;
        if (z === -1) stickers.B = SOLVED_FACE_COLORS.B;
        if (x === 1) stickers.R = SOLVED_FACE_COLORS.R;
        if (x === -1) stickers.L = SOLVED_FACE_COLORS.L;
        const nonZero = Math.abs(x) + Math.abs(y) + Math.abs(z);
        const type = nonZero === 1 ? 'center' : nonZero === 2 ? 'edge' : 'corner';
        const id = `${x},${y},${z}`;
        cubies.push({
          id,
          homePos: [x, y, z],
          pos: [x, y, z],
          stickers,
          type,
        });
      }
    }
  }
  return { cubies };
}

export function cloneCube(state: CubeState): CubeState {
  return {
    cubies: state.cubies.map((c) => ({
      ...c,
      homePos: [...c.homePos] as [number, number, number],
      pos: [...c.pos] as [number, number, number],
      stickers: { ...c.stickers },
    })),
  };
}

interface BaseMoveDef {
  axis: Axis;
  cwQuarterDir: 1 | -1; // sign of rotation around +axis for a clockwise (no-prime) turn
  layers: number[];
}

const BASE_MOVES: Record<string, BaseMoveDef> = {
  R: { axis: 'x', cwQuarterDir: -1, layers: [1] },
  L: { axis: 'x', cwQuarterDir: 1, layers: [-1] },
  U: { axis: 'y', cwQuarterDir: -1, layers: [1] },
  D: { axis: 'y', cwQuarterDir: 1, layers: [-1] },
  F: { axis: 'z', cwQuarterDir: -1, layers: [1] },
  B: { axis: 'z', cwQuarterDir: 1, layers: [-1] },
  M: { axis: 'x', cwQuarterDir: 1, layers: [0] }, // follows L
  E: { axis: 'y', cwQuarterDir: 1, layers: [0] }, // follows D
  S: { axis: 'z', cwQuarterDir: -1, layers: [0] }, // follows F
  x: { axis: 'x', cwQuarterDir: -1, layers: [-1, 0, 1] },
  y: { axis: 'y', cwQuarterDir: -1, layers: [-1, 0, 1] },
  z: { axis: 'z', cwQuarterDir: -1, layers: [-1, 0, 1] },
  r: { axis: 'x', cwQuarterDir: -1, layers: [0, 1] },
  Rw: { axis: 'x', cwQuarterDir: -1, layers: [0, 1] },
  l: { axis: 'x', cwQuarterDir: 1, layers: [-1, 0] },
  Lw: { axis: 'x', cwQuarterDir: 1, layers: [-1, 0] },
  u: { axis: 'y', cwQuarterDir: -1, layers: [0, 1] },
  Uw: { axis: 'y', cwQuarterDir: -1, layers: [0, 1] },
  d: { axis: 'y', cwQuarterDir: 1, layers: [-1, 0] },
  Dw: { axis: 'y', cwQuarterDir: 1, layers: [-1, 0] },
  f: { axis: 'z', cwQuarterDir: -1, layers: [0, 1] },
  Fw: { axis: 'z', cwQuarterDir: -1, layers: [0, 1] },
  b: { axis: 'z', cwQuarterDir: 1, layers: [-1, 0] },
  Bw: { axis: 'z', cwQuarterDir: 1, layers: [-1, 0] },
};

export function parseMove(token: string): MoveSpec | null {
  const cleaned = token
    .trim()
    .replace(/[’′`]/g, "'")
    .replace(/["]/g, '2');
  if (!cleaned) return null;
  const match = cleaned.match(/^(Rw|Lw|Uw|Dw|Fw|Bw|[RLUDFBrludfbMESxyz])(2'?|'|2)?$/);
  if (!match) return null;
  const base = match[1];
  const mod = match[2] || '';
  const def = BASE_MOVES[base];
  if (!def) return null;

  let turns = 1;
  let normMod = '';
  if (mod === "'") {
    turns = -1;
    normMod = "'";
  } else if (mod === '2' || mod === "2'") {
    turns = 2;
    normMod = '2';
  }
  const quarterTurns = def.cwQuarterDir * turns;
  return {
    notation: `${base}${normMod}`,
    base,
    axis: def.axis,
    quarterTurns,
    angle: quarterTurns * (Math.PI / 2),
    layers: [...def.layers],
  };
}

export function parseAlgorithm(input: string): {
  moves: MoveSpec[];
  invalidTokens: string[];
  formatted: string;
} {
  // Remove parentheses and normalize unicode quotes while keeping tokens cleanly separated
  const cleaned = input
    .replace(/[()[\],]/g, ' ')
    .replace(/[’′`]/g, "'")
    .trim();
  if (!cleaned) {
    return { moves: [], invalidTokens: [], formatted: '' };
  }
  const rawTokens = cleaned.split(/\s+/).filter(Boolean);
  const moves: MoveSpec[] = [];
  const invalidTokens: string[] = [];

  for (const tok of rawTokens) {
    const parsed = parseMove(tok);
    if (parsed) {
      moves.push(parsed);
    } else {
      invalidTokens.push(tok);
    }
  }
  return {
    moves,
    invalidTokens,
    formatted: moves.map((m) => m.notation).join(' '),
  };
}

export function invertMove(notation: string): string {
  const m = parseMove(notation);
  if (!m) return notation;
  if (m.notation.endsWith('2')) return m.notation;
  if (m.notation.endsWith("'")) return m.base;
  return `${m.base}'`;
}

export function invertAlgorithm(input: string | MoveSpec[]): string {
  const moves = typeof input === 'string' ? parseAlgorithm(input).moves : input;
  return [...moves]
    .reverse()
    .map((m) => invertMove(m.notation))
    .join(' ');
}

export function simplifyMoves(notations: string[]): string[] {
  const out: { base: string; turns: number }[] = [];
  for (const n of notations) {
    const m = parseMove(n);
    if (!m) continue;
    const rawTurns = n.endsWith('2') ? 2 : n.endsWith("'") ? 3 : 1;
    const prev = out[out.length - 1];
    if (prev && prev.base === m.base) {
      const combined = (prev.turns + rawTurns) % 4;
      if (combined === 0) out.pop();
      else prev.turns = combined;
    } else {
      out.push({ base: m.base, turns: rawTurns });
    }
  }
  return out.map(({ base, turns }) => {
    if (turns === 1) return base;
    if (turns === 2) return `${base}2`;
    return `${base}'`;
  });
}

function rotateVec90(
  v: [number, number, number],
  axis: Axis,
  dir: 1 | -1
): [number, number, number] {
  const [x, y, z] = v;
  // Standard right-hand rotation by dir * 90 deg around +axis
  if (axis === 'x') {
    // y' = y cos - z sin; z' = y sin + z cos
    return [x, -dir * z, dir * y];
  }
  if (axis === 'y') {
    // z' = z cos - x sin; x' = z sin + x cos
    return [dir * z, y, -dir * x];
  }
  // z: x' = x cos - y sin; y' = x sin + y cos
  return [-dir * y, dir * x, z];
}

function vecToFace(v: [number, number, number]): FaceKey {
  if (v[1] === 1) return 'U';
  if (v[1] === -1) return 'D';
  if (v[2] === 1) return 'F';
  if (v[2] === -1) return 'B';
  if (v[0] === 1) return 'R';
  return 'L';
}

export function applyMove(state: CubeState, moveOrNotation: string | MoveSpec): CubeState {
  const spec = typeof moveOrNotation === 'string' ? parseMove(moveOrNotation) : moveOrNotation;
  if (!spec) return cloneCube(state);

  const axisIdx = spec.axis === 'x' ? 0 : spec.axis === 'y' ? 1 : 2;
  const steps = Math.abs(spec.quarterTurns);
  const dir: 1 | -1 = spec.quarterTurns >= 0 ? 1 : -1;

  const next = cloneCube(state);
  for (const cubie of next.cubies) {
    if (!spec.layers.includes(cubie.pos[axisIdx])) continue;

    let pos: [number, number, number] = [...cubie.pos];
    let stickers = { ...cubie.stickers };
    for (let s = 0; s < steps; s++) {
      pos = rotateVec90(pos, spec.axis, dir);
      const newStickers: Partial<Record<FaceKey, CubeColor>> = {};
      for (const [fk, col] of Object.entries(stickers) as [FaceKey, CubeColor][]) {
        const rotatedNormal = rotateVec90(FACE_NORMALS[fk], spec.axis, dir);
        newStickers[vecToFace(rotatedNormal)] = col;
      }
      stickers = newStickers;
    }
    cubie.pos = pos;
    cubie.stickers = stickers;
  }
  return next;
}

export function applyAlgorithm(state: CubeState, algorithm: string | MoveSpec[]): CubeState {
  const moves = typeof algorithm === 'string' ? parseAlgorithm(algorithm).moves : algorithm;
  let current = state;
  for (const m of moves) {
    current = applyMove(current, m);
  }
  return current;
}

export function getCubieAt(state: CubeState, x: number, y: number, z: number): CubieState | undefined {
  return state.cubies.find((c) => c.pos[0] === x && c.pos[1] === y && c.pos[2] === z);
}

export function getCenterColors(state: CubeState): Record<FaceKey, CubeColor> {
  return {
    U: getCubieAt(state, 0, 1, 0)?.stickers.U ?? 'Y',
    D: getCubieAt(state, 0, -1, 0)?.stickers.D ?? 'W',
    F: getCubieAt(state, 0, 0, 1)?.stickers.F ?? 'B',
    B: getCubieAt(state, 0, 0, -1)?.stickers.B ?? 'G',
    R: getCubieAt(state, 1, 0, 0)?.stickers.R ?? 'R',
    L: getCubieAt(state, -1, 0, 0)?.stickers.L ?? 'O',
  };
}

export function isSolved(state: CubeState): boolean {
  const centers = getCenterColors(state);
  const faces: FaceKey[] = ['U', 'D', 'F', 'B', 'R', 'L'];
  for (const f of faces) {
    const n = FACE_NORMALS[f];
    const target = centers[f];
    for (const c of state.cubies) {
      if (
        (n[0] !== 0 && c.pos[0] === n[0]) ||
        (n[1] !== 0 && c.pos[1] === n[1]) ||
        (n[2] !== 0 && c.pos[2] === n[2])
      ) {
        if (c.stickers[f] !== target) return false;
      }
    }
  }
  return true;
}

export function areStatesEqual(a: CubeState, b: CubeState): boolean {
  const fa = getFaceletString(a);
  const fb = getFaceletString(b);
  return fa === fb;
}

// Returns 54-char string in order U, R, F, D, L, B (row-major looking straight at each face)
export function getFaceletGrid(state: CubeState, face: FaceKey): CubeColor[] {
  const out: CubeColor[] = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      let x = 0, y = 0, z = 0;
      if (face === 'U') {
        y = 1; x = col - 1; z = row - 1;
      } else if (face === 'D') {
        y = -1; x = col - 1; z = 1 - row;
      } else if (face === 'F') {
        z = 1; x = col - 1; y = 1 - row;
      } else if (face === 'B') {
        z = -1; x = 1 - col; y = 1 - row;
      } else if (face === 'R') {
        x = 1; z = 1 - col; y = 1 - row;
      } else if (face === 'L') {
        x = -1; z = col - 1; y = 1 - row;
      }
      const c = getCubieAt(state, x, y, z);
      out.push(c?.stickers[face] ?? 'W');
    }
  }
  return out;
}

export function getFaceletString(state: CubeState): string {
  return (['U', 'R', 'F', 'D', 'L', 'B'] as FaceKey[])
    .map((f) => getFaceletGrid(state, f).join(''))
    .join('');
}

export function setFaceletColor(
  state: CubeState,
  face: FaceKey,
  row: number,
  col: number,
  color: CubeColor
): CubeState {
  let x = 0, y = 0, z = 0;
  if (face === 'U') {
    y = 1; x = col - 1; z = row - 1;
  } else if (face === 'D') {
    y = -1; x = col - 1; z = 1 - row;
  } else if (face === 'F') {
    z = 1; x = col - 1; y = 1 - row;
  } else if (face === 'B') {
    z = -1; x = 1 - col; y = 1 - row;
  } else if (face === 'R') {
    x = 1; z = 1 - col; y = 1 - row;
  } else if (face === 'L') {
    x = -1; z = col - 1; y = 1 - row;
  }
  const next = cloneCube(state);
  const cubie = next.cubies.find((c) => c.pos[0] === x && c.pos[1] === y && c.pos[2] === z);
  if (cubie) {
    cubie.stickers[face] = color;
  }
  return next;
}

// Stage detection helpers (center-relative so they work cleanly in standard orientation)
export interface StageStatus {
  whiteCross: boolean;
  whiteCorners: boolean;
  middleLayer: boolean;
  yellowCross: boolean;
  yellowFace: boolean;
  yellowCorners: boolean;
  solved: boolean;
  currentStageIndex: number; // 0..7 (7 = solved)
}

export function analyzeStages(state: CubeState): StageStatus {
  const centers = getCenterColors(state);
  const down = centers.D;
  const up = centers.U;
  const sideFaces: FaceKey[] = ['F', 'R', 'B', 'L'];

  // 1. Bottom cross (D edges match D and side center)
  const crossPositions: { pos: [number, number, number]; side: FaceKey }[] = [
    { pos: [0, -1, 1], side: 'F' },
    { pos: [1, -1, 0], side: 'R' },
    { pos: [0, -1, -1], side: 'B' },
    { pos: [-1, -1, 0], side: 'L' },
  ];
  const whiteCross = crossPositions.every(({ pos, side }) => {
    const c = getCubieAt(state, ...pos);
    return c?.stickers.D === down && c?.stickers[side] === centers[side];
  });

  // 2. Bottom corners
  const cornerDefs: { pos: [number, number, number]; sides: [FaceKey, FaceKey] }[] = [
    { pos: [1, -1, 1], sides: ['F', 'R'] },
    { pos: [1, -1, -1], sides: ['R', 'B'] },
    { pos: [-1, -1, -1], sides: ['B', 'L'] },
    { pos: [-1, -1, 1], sides: ['L', 'F'] },
  ];
  const whiteCorners =
    whiteCross &&
    cornerDefs.every(({ pos, sides }) => {
      const c = getCubieAt(state, ...pos);
      return (
        c?.stickers.D === down &&
        c?.stickers[sides[0]] === centers[sides[0]] &&
        c?.stickers[sides[1]] === centers[sides[1]]
      );
    });

  // 3. Middle layer edges
  const midDefs: { pos: [number, number, number]; sides: [FaceKey, FaceKey] }[] = [
    { pos: [1, 0, 1], sides: ['F', 'R'] },
    { pos: [1, 0, -1], sides: ['R', 'B'] },
    { pos: [-1, 0, -1], sides: ['B', 'L'] },
    { pos: [-1, 0, 1], sides: ['L', 'F'] },
  ];
  const middleLayer =
    whiteCorners &&
    midDefs.every(({ pos, sides }) => {
      const c = getCubieAt(state, ...pos);
      return c?.stickers[sides[0]] === centers[sides[0]] && c?.stickers[sides[1]] === centers[sides[1]];
    });

  // 4. Yellow cross (U edges have U color on U)
  const topEdgePos: [number, number, number][] = [
    [0, 1, 1],
    [1, 1, 0],
    [0, 1, -1],
    [-1, 1, 0],
  ];
  const yellowCross =
    middleLayer &&
    topEdgePos.every((pos) => getCubieAt(state, ...pos)?.stickers.U === up);

  // 5. Yellow face (all 9 U stickers match U center)
  const yellowFace =
    yellowCross &&
    getFaceletGrid(state, 'U').every((col) => col === up);

  // 6. Yellow corners positioned (relative to their adjacent side centers)
  const topCornerDefs: { pos: [number, number, number]; sides: [FaceKey, FaceKey] }[] = [
    { pos: [1, 1, 1], sides: ['F', 'R'] },
    { pos: [1, 1, -1], sides: ['R', 'B'] },
    { pos: [-1, 1, -1], sides: ['B', 'L'] },
    { pos: [-1, 1, 1], sides: ['L', 'F'] },
  ];
  const yellowCorners =
    yellowFace &&
    topCornerDefs.every(({ pos, sides }) => {
      const c = getCubieAt(state, ...pos);
      return (
        c?.stickers.U === up &&
        c?.stickers[sides[0]] === centers[sides[0]] &&
        c?.stickers[sides[1]] === centers[sides[1]]
      );
    });

  const solved =
    yellowCorners &&
    sideFaces.every((f) => getFaceletGrid(state, f).every((c) => c === centers[f]));

  let currentStageIndex = 0;
  if (solved) currentStageIndex = 7;
  else if (yellowCorners) currentStageIndex = 6;
  else if (yellowFace) currentStageIndex = 5;
  else if (yellowCross) currentStageIndex = 4;
  else if (middleLayer) currentStageIndex = 3;
  else if (whiteCorners) currentStageIndex = 2;
  else if (whiteCross) currentStageIndex = 1;

  return {
    whiteCross,
    whiteCorners,
    middleLayer,
    yellowCross,
    yellowFace,
    yellowCorners,
    solved,
    currentStageIndex,
  };
}

export function getYellowCrossPattern(state: CubeState): 'dot' | 'l-shape' | 'line' | 'cross' {
  const up = getCenterColors(state).U;
  const f = getCubieAt(state, 0, 1, 1)?.stickers.U === up;
  const r = getCubieAt(state, 1, 1, 0)?.stickers.U === up;
  const b = getCubieAt(state, 0, 1, -1)?.stickers.U === up;
  const l = getCubieAt(state, -1, 1, 0)?.stickers.U === up;
  const count = [f, r, b, l].filter(Boolean).length;
  if (count === 4) return 'cross';
  if (count === 2) {
    if ((f && b) || (l && r)) return 'line';
    return 'l-shape';
  }
  return 'dot';
}

export function inspectCubie(state: CubeState, cubieId: string): CubePieceInfo | null {
  const cubie = state.cubies.find((c) => c.id === cubieId);
  if (!cubie) return null;
  const centers = getCenterColors(state);
  const isHome =
    cubie.pos[0] === cubie.homePos[0] &&
    cubie.pos[1] === cubie.homePos[1] &&
    cubie.pos[2] === cubie.homePos[2];
  const isOriented = (Object.entries(cubie.stickers) as [FaceKey, CubeColor][]).every(
    ([face, color]) => color === centers[face]
  );

  const colorList = Object.values(cubie.stickers).map((c) => COLOR_NAMES[c]);
  let explanation = '';
  if (cubie.type === 'center') {
    explanation = `Centre piece (${colorList[0]}). Centres are mounted directly to the internal core axis, so they never move relative to each other and define each face's solved colour.`;
  } else if (cubie.type === 'edge') {
    explanation = `Edge piece (${colorList.join(' / ')}). Edges have 2 coloured facelets and can only move between the 12 edge slots. An edge is correctly solved when both colours match adjacent centres.`;
  } else {
    explanation = `Corner piece (${colorList.join(' / ')}). Corners have 3 coloured facelets and travel between the 8 corner slots. Each corner can be twisted into 3 distinct orientations.`;
  }

  return {
    id: cubie.id,
    homePos: cubie.homePos,
    currentPos: cubie.pos,
    type: cubie.type,
    stickers: cubie.stickers,
    colorCount: Object.keys(cubie.stickers).length,
    isHome,
    isOriented,
    explanation,
  };
}

// Deterministic seeded PRNG for Daily Challenge scrambles
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateScramble(length = 20, seed?: number): string {
  const rand = seed !== undefined ? mulberry32(seed) : Math.random;
  const faces: { face: string; axis: number }[] = [
    { face: 'R', axis: 0 },
    { face: 'L', axis: 0 },
    { face: 'U', axis: 1 },
    { face: 'D', axis: 1 },
    { face: 'F', axis: 2 },
    { face: 'B', axis: 2 },
  ];
  const mods = ['', "'", '2'];
  const seq: string[] = [];
  let lastFace = '';
  let secondLastAxis = -1;
  let lastAxis = -1;

  for (let i = 0; i < length; i++) {
    const candidates = faces.filter((f) => {
      if (f.face === lastFace) return false;
      if (lastAxis === secondLastAxis && f.axis === lastAxis) return false;
      return true;
    });
    const pick = candidates[Math.floor(rand() * candidates.length)];
    const mod = mods[Math.floor(rand() * mods.length)];
    seq.push(`${pick.face}${mod}`);
    secondLastAxis = lastAxis;
    lastAxis = pick.axis;
    lastFace = pick.face;
  }
  return seq.join(' ');
}

export function getDateSeed(date = new Date()): number {
  const str = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) + 42;
}

export function getMoveCountMetrics(moves: MoveSpec[] | string): { htm: number; qtm: number } {
  const list = typeof moves === 'string' ? parseAlgorithm(moves).moves : moves;
  let htm = 0;
  let qtm = 0;
  for (const m of list) {
    if (['x', 'y', 'z'].includes(m.base)) continue;
    htm += 1;
    qtm += Math.abs(m.quarterTurns);
  }
  return { htm, qtm };
}

export function getHighlightedIdsForStage(state: CubeState, stage: string): string[] {
  const centers = getCenterColors(state);
  const up = centers.U;
  const down = centers.D;
  if (stage === 'white-cross' || stage === 'whiteCross') {
    return state.cubies
      .filter((c) => c.type === 'edge' && Object.values(c.stickers).includes(down))
      .map((c) => c.id);
  }
  if (stage === 'white-corners' || stage === 'whiteCorners') {
    return state.cubies
      .filter((c) => c.type === 'corner' && Object.values(c.stickers).includes(down))
      .map((c) => c.id);
  }
  if (stage === 'middle-layer' || stage === 'middleLayer') {
    return state.cubies
      .filter(
        (c) =>
          c.type === 'edge' &&
          !Object.values(c.stickers).includes(up) &&
          !Object.values(c.stickers).includes(down)
      )
      .map((c) => c.id);
  }
  if (stage === 'yellow-cross' || stage === 'yellowCross') {
    return state.cubies
      .filter((c) => c.type === 'edge' && Object.values(c.stickers).includes(up))
      .map((c) => c.id);
  }
  if (stage === 'yellow-face' || stage === 'yellowFace' || stage === 'yellow-corners') {
    return state.cubies
      .filter((c) => c.type === 'corner' && Object.values(c.stickers).includes(up))
      .map((c) => c.id);
  }
  if (stage === 'yellow-edges') {
    return state.cubies
      .filter((c) => c.type === 'edge' && Object.values(c.stickers).includes(up))
      .map((c) => c.id);
  }
  if (stage === 'centers') {
    return state.cubies.filter((c) => c.type === 'center').map((c) => c.id);
  }
  if (stage === 'edges') {
    return state.cubies.filter((c) => c.type === 'edge').map((c) => c.id);
  }
  if (stage === 'corners') {
    return state.cubies.filter((c) => c.type === 'corner').map((c) => c.id);
  }
  return [];
}
