/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
import {
  applyAlgorithm,
  applyMove,
  cloneCube,
  COLOR_NAMES,
  CubeState,
  FACE_NAMES,
  getCenterColors,
  getCubieAt,
  isSolved,
  simplifyMoves,
} from './engine';
import { CubeColor, FaceKey } from '../types';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export interface SolveStageStep {
  id: string;
  title: string;
  description: string;
  moves: string[];
  algorithm: string;
}

export interface SolveResult {
  valid: boolean;
  errors: string[];
  stages: SolveStageStep[];
  moves: string[];
  solution: string;
  alreadySolved: boolean;
}

// Rotates a face name around Y axis by k CW turns (looking from +Y: F->L->B->R)
// Note: Wait! Standard CW looking from +Y (U move) moves F -> L -> B -> R.
// To map a relative algorithm from front-face `target` to real world face:
const SIDE_FACES_CCW_FROM_TOP: FaceKey[] = ['F', 'R', 'B', 'L']; // 0=F, 1=R, 2=B, 3=L

function mapFace(face: FaceKey, frontIdx: number): FaceKey {
  if (face === 'U' || face === 'D') return face;
  const idx = SIDE_FACES_CCW_FROM_TOP.indexOf(face);
  if (idx === -1) return face;
  return SIDE_FACES_CCW_FROM_TOP[(idx + frontIdx) % 4];
}

function mapAlgorithmToFront(alg: string, frontIdx: number): string[] {
  return alg
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((tok) => {
      const f = tok[0] as FaceKey;
      const mod = tok.slice(1);
      return `${mapFace(f, frontIdx)}${mod}`;
    });
}

function parityOfPermutation(perm: number[]): number {
  let inversions = 0;
  for (let i = 0; i < perm.length; i++) {
    for (let j = i + 1; j < perm.length; j++) {
      if (perm[i] > perm[j]) inversions++;
    }
  }
  return inversions % 2;
}

function colorSetKey(colors: CubeColor[]): string {
  return [...colors].sort().join('');
}

export function validateCubeState(state: CubeState): ValidationResult {
  const errors: string[] = [];

  // 1. Color count check (9 of each)
  const counts: Record<CubeColor, number> = { W: 0, Y: 0, G: 0, B: 0, R: 0, O: 0 };
  for (const c of state.cubies) {
    for (const col of Object.values(c.stickers)) {
      if (col) counts[col]++;
    }
  }
  const expectedColors: CubeColor[] = ['W', 'Y', 'G', 'B', 'R', 'O'];
  for (const col of expectedColors) {
    if (counts[col] !== 9) {
      errors.push(`${COLOR_NAMES[col]} has ${counts[col]} stickers (expected exactly 9).`);
    }
  }

  // 2. Center uniqueness check
  const centers = getCenterColors(state);
  const centerVals = Object.values(centers);
  if (new Set(centerVals).size !== 6) {
    errors.push('All 6 centre pieces must have distinct colours.');
    return { valid: false, errors };
  }

  // 3. Opposite center pairs check relative to standard solved scheme
  const stdOpposites: Record<CubeColor, CubeColor> = {
    W: 'Y',
    Y: 'W',
    B: 'G',
    G: 'B',
    R: 'O',
    O: 'R',
  };
  const oppPairs: [FaceKey, FaceKey][] = [
    ['U', 'D'],
    ['F', 'B'],
    ['R', 'L'],
  ];
  for (const [f1, f2] of oppPairs) {
    if (stdOpposites[centers[f1]] !== centers[f2]) {
      errors.push(
        `Centre colours on ${FACE_NAMES[f1]} (${COLOR_NAMES[centers[f1]]}) and ${FACE_NAMES[f2]} (${COLOR_NAMES[centers[f2]]}) cannot be opposite on a standard cube.`
      );
    }
  }
  if (errors.length > 0) return { valid: false, errors };

  // Build reference edge & corner slots from centers
  const edgeSlots: { pos: [number, number, number]; faces: [FaceKey, FaceKey] }[] = [
    { pos: [0, 1, 1], faces: ['U', 'F'] },
    { pos: [1, 1, 0], faces: ['U', 'R'] },
    { pos: [0, 1, -1], faces: ['U', 'B'] },
    { pos: [-1, 1, 0], faces: ['U', 'L'] },
    { pos: [0, -1, 1], faces: ['D', 'F'] },
    { pos: [1, -1, 0], faces: ['D', 'R'] },
    { pos: [0, -1, -1], faces: ['D', 'B'] },
    { pos: [-1, -1, 0], faces: ['D', 'L'] },
    { pos: [1, 0, 1], faces: ['F', 'R'] },
    { pos: [1, 0, -1], faces: ['B', 'R'] },
    { pos: [-1, 0, -1], faces: ['B', 'L'] },
    { pos: [-1, 0, 1], faces: ['F', 'L'] },
  ];
  const expectedEdgeKeys = new Map<string, { idx: number; faces: [FaceKey, FaceKey]; colors: [CubeColor, CubeColor] }>();
  edgeSlots.forEach((slot, idx) => {
    const c1 = centers[slot.faces[0]];
    const c2 = centers[slot.faces[1]];
    expectedEdgeKeys.set(colorSetKey([c1, c2]), { idx, faces: slot.faces, colors: [c1, c2] });
  });

  const edgePerm: number[] = [];
  let edgeOriSum = 0;
  const seenEdges = new Set<string>();
  for (const slot of edgeSlots) {
    const cubie = getCubieAt(state, ...slot.pos);
    const s0 = cubie?.stickers[slot.faces[0]];
    const s1 = cubie?.stickers[slot.faces[1]];
    if (!s0 || !s1) {
      errors.push('Missing edge sticker data.');
      continue;
    }
    const key = colorSetKey([s0, s1]);
    const ref = expectedEdgeKeys.get(key);
    if (!ref) {
      errors.push(`Impossible edge piece (${COLOR_NAMES[s0]} / ${COLOR_NAMES[s1]}).`);
      continue;
    }
    if (seenEdges.has(key)) {
      errors.push(`Duplicate edge piece (${COLOR_NAMES[s0]} / ${COLOR_NAMES[s1]}).`);
      continue;
    }
    seenEdges.add(key);
    edgePerm.push(ref.idx);
    // Standard edge orientation rule: primary face is U/D (or F/B for E-slice)
    if (s0 !== ref.colors[0]) edgeOriSum += 1;
  }

  // Corner slots: primary face is U or D, ordered CW looking from outside
  const cornerSlots: { pos: [number, number, number]; faces: [FaceKey, FaceKey, FaceKey] }[] = [
    { pos: [1, 1, 1], faces: ['U', 'R', 'F'] },
    { pos: [1, 1, -1], faces: ['U', 'B', 'R'] },
    { pos: [-1, 1, -1], faces: ['U', 'L', 'B'] },
    { pos: [-1, 1, 1], faces: ['U', 'F', 'L'] },
    { pos: [1, -1, 1], faces: ['D', 'F', 'R'] },
    { pos: [1, -1, -1], faces: ['D', 'R', 'B'] },
    { pos: [-1, -1, -1], faces: ['D', 'B', 'L'] },
    { pos: [-1, -1, 1], faces: ['D', 'L', 'F'] },
  ];
  const expectedCornerKeys = new Map<string, { idx: number; colors: [CubeColor, CubeColor, CubeColor] }>();
  cornerSlots.forEach((slot, idx) => {
    const c0 = centers[slot.faces[0]];
    const c1 = centers[slot.faces[1]];
    const c2 = centers[slot.faces[2]];
    expectedCornerKeys.set(colorSetKey([c0, c1, c2]), { idx, colors: [c0, c1, c2] });
  });

  const cornerPerm: number[] = [];
  let cornerOriSum = 0;
  const seenCorners = new Set<string>();
  for (const slot of cornerSlots) {
    const cubie = getCubieAt(state, ...slot.pos);
    const s0 = cubie?.stickers[slot.faces[0]];
    const s1 = cubie?.stickers[slot.faces[1]];
    const s2 = cubie?.stickers[slot.faces[2]];
    if (!s0 || !s1 || !s2) {
      errors.push('Missing corner sticker data.');
      continue;
    }
    const key = colorSetKey([s0, s1, s2]);
    const ref = expectedCornerKeys.get(key);
    if (!ref) {
      errors.push(
        `Impossible corner piece (${COLOR_NAMES[s0]} / ${COLOR_NAMES[s1]} / ${COLOR_NAMES[s2]}).`
      );
      continue;
    }
    if (seenCorners.has(key)) {
      errors.push(
        `Duplicate corner piece (${COLOR_NAMES[s0]} / ${COLOR_NAMES[s1]} / ${COLOR_NAMES[s2]}).`
      );
      continue;
    }
    seenCorners.add(key);
    cornerPerm.push(ref.idx);
    // Check sticker twist and chirality
    const target = [s0, s1, s2];
    const udIdx = target.findIndex((c) => c === centers.U || c === centers.D);
    if (udIdx === -1) {
      errors.push('Corner is missing top/bottom colour.');
      continue;
    }
    // Rotate target so udIdx moves to 0 (cyclic)
    const rotated = [target[udIdx], target[(udIdx + 1) % 3], target[(udIdx + 2) % 3]];
    if (rotated[0] !== ref.colors[0] || rotated[1] !== ref.colors[1] || rotated[2] !== ref.colors[2]) {
      errors.push(
        `Corner (${COLOR_NAMES[s0]} / ${COLOR_NAMES[s1]} / ${COLOR_NAMES[s2]}) has swapped/mirrored stickers.`
      );
    }
    cornerOriSum += udIdx;
  }

  if (errors.length > 0) return { valid: false, errors };

  if (edgeOriSum % 2 !== 0) {
    errors.push('Edge parity error: one edge appears flipped in place (physically unsolvable without disassembling).');
  }
  if (cornerOriSum % 3 !== 0) {
    errors.push('Corner twist error: a single corner is twisted out of orientation.');
  }
  if (parityOfPermutation(edgePerm) !== parityOfPermutation(cornerPerm)) {
    errors.push('Permutation parity error: two pieces appear swapped (physically impossible state).');
  }

  return { valid: errors.length === 0, errors };
}

// Helper to run moves while recording them
class SolverRunner {
  state: CubeState;
  moves: string[] = [];

  constructor(initial: CubeState) {
    this.state = cloneCube(initial);
  }

  do(alg: string | string[]) {
    const list = Array.isArray(alg)
      ? alg
      : alg
          .trim()
          .split(/\s+/)
          .filter(Boolean);
    for (const m of list) {
      this.state = applyMove(this.state, m);
      this.moves.push(m);
    }
  }

  flush(): string[] {
    const out = simplifyMoves(this.moves);
    this.moves = [];
    return out;
  }
}

function getEdgeCoordsForSide(sideIdx: number): {
  pos: [number, number, number];
  face: FaceKey;
} {
  const face = SIDE_FACES_CCW_FROM_TOP[sideIdx];
  const map: Record<FaceKey, [number, number, number]> = {
    F: [0, 0, 1],
    R: [1, 0, 0],
    B: [0, 0, -1],
    L: [-1, 0, 0],
    U: [0, 1, 0],
    D: [0, -1, 0],
  };
  return { pos: map[face], face };
}

export function solveCubeByStages(initialState: CubeState): SolveResult {
  const validation = validateCubeState(initialState);
  if (!validation.valid) {
    return {
      valid: false,
      errors: validation.errors,
      stages: [],
      moves: [],
      solution: '',
      alreadySolved: false,
    };
  }
  if (isSolved(initialState)) {
    return {
      valid: true,
      errors: [],
      stages: [],
      moves: [],
      solution: '',
      alreadySolved: true,
    };
  }

  const r = new SolverRunner(initialState);
  const centers = getCenterColors(r.state);
  const D = centers.D;
  const U = centers.U;
  const stages: SolveStageStep[] = [];

  // Helper: find cubie containing exact color set
  const findEdge = (c1: CubeColor, c2: CubeColor) =>
    r.state.cubies.find((c) => {
      if (c.type !== 'edge') return false;
      const vals = Object.values(c.stickers);
      return vals.includes(c1) && vals.includes(c2);
    })!;

  const findCorner = (c1: CubeColor, c2: CubeColor, c3: CubeColor) =>
    r.state.cubies.find((c) => {
      if (c.type !== 'corner') return false;
      const vals = Object.values(c.stickers);
      return vals.includes(c1) && vals.includes(c2) && vals.includes(c3);
    })!;

  const sideIdxFromPos = (x: number, z: number): number => {
    if (x === 0 && z === 1) return 0; // F
    if (x === 1 && z === 0) return 1; // R
    if (x === 0 && z === -1) return 2; // B
    return 3; // L
  };

  // --- STAGE 1: WHITE CROSS (D edges matching adjacent centers) ---
  for (let targetIdx = 0; targetIdx < 4; targetIdx++) {
    const targetFace = SIDE_FACES_CCW_FROM_TOP[targetIdx];
    const sideColor = centers[targetFace];
    let guard = 0;
    while (guard++ < 25) {
      const e = findEdge(D, sideColor);
      const { pos: goalPos } = getEdgeCoordsForSide(targetIdx);
      if (
        e.pos[0] === goalPos[0] &&
        e.pos[1] === -1 &&
        e.pos[2] === goalPos[2] &&
        e.stickers.D === D &&
        e.stickers[targetFace] === sideColor
      ) {
        break;
      }

      if (e.pos[1] === 1) {
        // Edge is in U layer -> align its side with targetIdx
        const curIdx = sideIdxFromPos(e.pos[0], e.pos[2]);
        const diff = (curIdx - targetIdx + 4) % 4;
        if (diff === 1) r.do('U');
        else if (diff === 2) r.do('U2');
        else if (diff === 3) r.do("U'");

        const e2 = findEdge(D, sideColor);
        if (e2.stickers.U === D) {
          r.do(`${targetFace}2`);
        } else {
          // Flipped cross edge in U layer: F' R' F? Wait: U' R' F R inserts cleanly preserving already solved D edges
          const rightFace = SIDE_FACES_CCW_FROM_TOP[(targetIdx + 1) % 4];
          r.do(`U' ${rightFace}' ${targetFace} ${rightFace}`);
        }
      } else if (e.pos[1] === 0) {
        // Edge is in middle layer -> pop it up to U without disturbing solved D edges
        const fRightIdx =
          e.pos[0] === 1 && e.pos[2] === 1
            ? 0
            : e.pos[0] === 1 && e.pos[2] === -1
              ? 1
              : e.pos[0] === -1 && e.pos[2] === -1
                ? 2
                : 3;
        const rightFace = SIDE_FACES_CCW_FROM_TOP[(fRightIdx + 1) % 4];
        r.do(`${rightFace} U ${rightFace}'`);
      } else {
        // Edge is in D layer (wrong slot or flipped) -> bring it up to U
        const curIdx = sideIdxFromPos(e.pos[0], e.pos[2]);
        const curFace = SIDE_FACES_CCW_FROM_TOP[curIdx];
        r.do(`${curFace}2`);
      }
    }
  }
  const crossMoves = r.flush();
  if (crossMoves.length) {
    stages.push({
      id: 'white-cross',
      title: '1. White Cross',
      description: 'Place all 4 white edges on the bottom face so their side colours align with matching centres.',
      moves: crossMoves,
      algorithm: crossMoves.join(' '),
    });
  }

  // --- STAGE 2: WHITE CORNERS ---
  const cornerDefs = [
    { fIdx: 0, rIdx: 1, dPos: [1, -1, 1] as [number, number, number] },
    { fIdx: 1, rIdx: 2, dPos: [1, -1, -1] as [number, number, number] },
    { fIdx: 2, rIdx: 3, dPos: [-1, -1, -1] as [number, number, number] },
    { fIdx: 3, rIdx: 0, dPos: [-1, -1, 1] as [number, number, number] },
  ];

  const cornerSlotIdxFromXZ = (x: number, z: number): number => {
    if (x === 1 && z === 1) return 0; // F-R
    if (x === 1 && z === -1) return 1; // R-B
    if (x === -1 && z === -1) return 2; // B-L
    return 3; // L-F
  };

  for (const cd of cornerDefs) {
    const fFace = SIDE_FACES_CCW_FROM_TOP[cd.fIdx];
    const rFace = SIDE_FACES_CCW_FROM_TOP[cd.rIdx];
    const cF = centers[fFace];
    const cR = centers[rFace];
    let guard = 0;
    while (guard++ < 25) {
      const c = findCorner(D, cF, cR);
      if (
        c.pos[0] === cd.dPos[0] &&
        c.pos[1] === -1 &&
        c.pos[2] === cd.dPos[2] &&
        c.stickers.D === D &&
        c.stickers[fFace] === cF &&
        c.stickers[rFace] === cR
      ) {
        break;
      }

      if (c.pos[1] === -1) {
        // Pop out from its current D corner slot using righty trigger
        const sIdx = cornerSlotIdxFromXZ(c.pos[0], c.pos[2]);
        r.do(mapAlgorithmToFront("R U R' U'", sIdx));
      } else {
        // Move corner above target slot cd.fIdx
        const curSlot = cornerSlotIdxFromXZ(c.pos[0], c.pos[2]);
        const diff = (curSlot - cd.fIdx + 4) % 4;
        if (diff === 1) r.do('U');
        else if (diff === 2) r.do('U2');
        else if (diff === 3) r.do("U'");
        // Insert with righty alg until solved
        let inner = 0;
        while (inner++ < 6) {
          const check = findCorner(D, cF, cR);
          if (
            check.pos[0] === cd.dPos[0] &&
            check.pos[1] === -1 &&
            check.pos[2] === cd.dPos[2] &&
            check.stickers.D === D
          ) {
            break;
          }
          r.do(mapAlgorithmToFront("R U R' U'", cd.fIdx));
        }
      }
    }
  }
  const cornerMoves = r.flush();
  if (cornerMoves.length) {
    stages.push({
      id: 'white-corners',
      title: '2. White Corners',
      description: 'Use the right-hand trigger (R U R′ U′) to insert and orient all 4 white corners into the first layer.',
      moves: cornerMoves,
      algorithm: cornerMoves.join(' '),
    });
  }

  // --- STAGE 3: MIDDLE LAYER EDGES ---
  const midSlots = [
    { fIdx: 0, rIdx: 1, pos: [1, 0, 1] as [number, number, number] },
    { fIdx: 1, rIdx: 2, pos: [1, 0, -1] as [number, number, number] },
    { fIdx: 2, rIdx: 3, pos: [-1, 0, -1] as [number, number, number] },
    { fIdx: 3, rIdx: 0, pos: [-1, 0, 1] as [number, number, number] },
  ];
  const insertRight = "U R U' R' U' F' U F";
  const insertLeft = "U' L' U L U F U' F'";

  for (const ms of midSlots) {
    const fFace = SIDE_FACES_CCW_FROM_TOP[ms.fIdx];
    const rFace = SIDE_FACES_CCW_FROM_TOP[ms.rIdx];
    const cF = centers[fFace];
    const cR = centers[rFace];
    let guard = 0;
    while (guard++ < 20) {
      const e = findEdge(cF, cR);
      if (
        e.pos[0] === ms.pos[0] &&
        e.pos[1] === 0 &&
        e.pos[2] === ms.pos[2] &&
        e.stickers[fFace] === cF &&
        e.stickers[rFace] === cR
      ) {
        break;
      }

      if (e.pos[1] === 0) {
        // Eject from its current middle slot
        const curSlot = cornerSlotIdxFromXZ(e.pos[0], e.pos[2]);
        r.do(mapAlgorithmToFront(insertRight, curSlot));
      } else {
        // Edge is in U layer. Match its side sticker to its center, then insert left or right.
        const curSideIdx = sideIdxFromPos(e.pos[0], e.pos[2]);
        const curSideFace = SIDE_FACES_CCW_FROM_TOP[curSideIdx];
        const sideCol = e.stickers[curSideFace]!;
        const targetMatchIdx = sideCol === cF ? ms.fIdx : ms.rIdx;
        const diff = (curSideIdx - targetMatchIdx + 4) % 4;
        if (diff === 1) r.do('U');
        else if (diff === 2) r.do('U2');
        else if (diff === 3) r.do("U'");

        if (targetMatchIdx === ms.fIdx) {
          r.do(mapAlgorithmToFront(insertRight, ms.fIdx));
        } else {
          r.do(mapAlgorithmToFront(insertLeft, ms.rIdx));
        }
      }
    }
  }
  const midMoves = r.flush();
  if (midMoves.length) {
    stages.push({
      id: 'middle-layer',
      title: '3. Middle Layer Edges',
      description: 'Insert the 4 non-yellow edges into the equator layer using the right and left insertion algorithms.',
      moves: midMoves,
      algorithm: midMoves.join(' '),
    });
  }

  // --- STAGE 4: YELLOW CROSS ---
  const yCrossAlg = "F R U R' U' F'";
  let guard = 0;
  while (guard++ < 10) {
    const f = getCubieAt(r.state, 0, 1, 1)?.stickers.U === U;
    const ri = getCubieAt(r.state, 1, 1, 0)?.stickers.U === U;
    const b = getCubieAt(r.state, 0, 1, -1)?.stickers.U === U;
    const l = getCubieAt(r.state, -1, 1, 0)?.stickers.U === U;
    const count = [f, ri, b, l].filter(Boolean).length;
    if (count === 4) break;
    if (count === 2) {
      if (l && ri) {
        r.do(yCrossAlg);
      } else if (f && b) {
        r.do('U');
        r.do(yCrossAlg);
      } else {
        // L shape -> place at Back & Left (9 o'clock)
        if (b && l) {
          // good
        } else if (l && f) {
          r.do('U');
        } else if (f && ri) {
          r.do('U2');
        } else {
          r.do("U'");
        }
        r.do(yCrossAlg);
      }
    } else {
      // Dot
      r.do(yCrossAlg);
    }
  }
  const yCrossMoves = r.flush();
  if (yCrossMoves.length) {
    stages.push({
      id: 'yellow-cross',
      title: '4. Yellow Cross',
      description: 'Orient the 4 yellow edges on the top face using F R U R′ U′ F′ (dot → L-shape → line → cross).',
      moves: yCrossMoves,
      algorithm: yCrossMoves.join(' '),
    });
  }

  // --- STAGE 5: YELLOW FACE (Orient top corners with Sune) ---
  const suneAlg = "R U R' U R U2 R'";
  guard = 0;
  while (guard++ < 12) {
    const fr = getCubieAt(r.state, 1, 1, 1)?.stickers.U === U;
    const br = getCubieAt(r.state, 1, 1, -1)?.stickers.U === U;
    const bl = getCubieAt(r.state, -1, 1, -1)?.stickers.U === U;
    const fl = getCubieAt(r.state, -1, 1, 1)?.stickers.U === U;
    const count = [fr, br, bl, fl].filter(Boolean).length;
    if (count === 4) break;

    if (count === 1) {
      // Put the single yellow corner at front-left (fl)
      if (fl) {
        // ready
      } else if (fr) {
        r.do('U');
      } else if (br) {
        r.do('U2');
      } else if (bl) {
        r.do("U'");
      }
    } else if (count === 0) {
      // Put a corner with yellow on Left face (at fl.L)
      let spins = 0;
      while (spins++ < 4 && getCubieAt(r.state, -1, 1, 1)?.stickers.L !== U) {
        r.do('U');
      }
    } else if (count === 2) {
      // Put a corner with yellow on Front face (at fl.F)
      let spins = 0;
      while (spins++ < 4 && getCubieAt(r.state, -1, 1, 1)?.stickers.F !== U) {
        r.do('U');
      }
    }
    r.do(suneAlg);
  }
  const yFaceMoves = r.flush();
  if (yFaceMoves.length) {
    stages.push({
      id: 'yellow-face',
      title: '5. Yellow Face (OLL)',
      description: 'Apply Sune (R U R′ U R U2 R′) to orient all 4 yellow corners upward.',
      moves: yFaceMoves,
      algorithm: yFaceMoves.join(' '),
    });
  }

  // --- STAGE 6: POSITION YELLOW CORNERS ---
  // Beginner A-perm (swaps the two front corners? Wait: let's verify! R' F R' B2 R F' R' B2 R2 keeps B corners or headlights)
  const cornerSwapAlg = "R' F R' B2 R F' R' B2 R2";
  const hasHeadlightsOnBack = () => {
    const bl = getCubieAt(r.state, -1, 1, -1)?.stickers.B;
    const br = getCubieAt(r.state, 1, 1, -1)?.stickers.B;
    return bl === br;
  };
  const allCornersPermuted = () => {
    const fl = getCubieAt(r.state, -1, 1, 1);
    const fr = getCubieAt(r.state, 1, 1, 1);
    const bl = getCubieAt(r.state, -1, 1, -1);
    const br = getCubieAt(r.state, 1, 1, -1);
    return (
      fl?.stickers.F === fr?.stickers.F &&
      fr?.stickers.R === br?.stickers.R &&
      br?.stickers.B === bl?.stickers.B &&
      bl?.stickers.L === fl?.stickers.L
    );
  };

  guard = 0;
  while (guard++ < 6 && !allCornersPermuted()) {
    let found = false;
    for (let i = 0; i < 4; i++) {
      if (hasHeadlightsOnBack()) {
        found = true;
        break;
      }
      r.do('U');
    }
    r.do(cornerSwapAlg);
    if (!found) {
      // Now headlights will exist on next iteration
    }
  }
  // Align U so corners match their centers
  for (let i = 0; i < 4; i++) {
    if (getCubieAt(r.state, 1, 1, 1)?.stickers.F === centers.F) break;
    r.do('U');
  }
  const permCornerMoves = r.flush();
  if (permCornerMoves.length) {
    stages.push({
      id: 'yellow-corners',
      title: '6. Position Yellow Corners',
      description: 'Place matching headlights at the back and permute top corners until every corner matches its side colours.',
      moves: permCornerMoves,
      algorithm: permCornerMoves.join(' '),
    });
  }

  // --- STAGE 7: POSITION YELLOW EDGES ---
  const uaPerm = "R U' R U R U R U' R' U' R2";
  const isSideBarSolved = (faceIdx: number) => {
    const face = SIDE_FACES_CCW_FROM_TOP[faceIdx];
    const edgePos = getEdgeCoordsForSide(faceIdx).pos;
    const e = getCubieAt(r.state, edgePos[0], 1, edgePos[2]);
    return e?.stickers[face] === centers[face];
  };

  guard = 0;
  while (guard++ < 8 && !isSolved(r.state)) {
    // Align corners with centers first
    for (let i = 0; i < 4; i++) {
      if (getCubieAt(r.state, 1, 1, 1)?.stickers.F === centers.F) break;
      r.do('U');
    }
    if (isSolved(r.state)) break;

    // Look for a solved side bar and put it on B (relative front = (solvedIdx + 2) % 4)
    let solvedIdx = -1;
    for (let i = 0; i < 4; i++) {
      if (isSideBarSolved(i)) {
        solvedIdx = i;
        break;
      }
    }
    if (solvedIdx !== -1) {
      const frontIdx = (solvedIdx + 2) % 4;
      r.do(mapAlgorithmToFront(uaPerm, frontIdx));
    } else {
      r.do(uaPerm);
    }
  }

  const finalMoves = r.flush();
  if (finalMoves.length) {
    stages.push({
      id: 'yellow-edges',
      title: '7. Position Yellow Edges',
      description: 'Cycle the remaining top edges with the U-perm algorithm to solve the entire cube.',
      moves: finalMoves,
      algorithm: finalMoves.join(' '),
    });
  }

  const allMoves = simplifyMoves(stages.flatMap((s) => s.moves));
  // Final safety check
  const testState = applyAlgorithm(initialState, allMoves.join(' '));
  if (!isSolved(testState)) {
    return {
      valid: false,
      errors: ['Solver encountered an unexpected state. Please verify the cube configuration and try again.'],
      stages: [],
      moves: [],
      solution: '',
      alreadySolved: false,
    };
  }

  return {
    valid: true,
    errors: [],
    stages,
    moves: allMoves,
    solution: allMoves.join(' '),
    alreadySolved: false,
  };
}
