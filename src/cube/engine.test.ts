/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyAlgorithm,
  applyMove,
  areStatesEqual,
  createSolvedCube,
  generateScramble,
  getMoveCountMetrics,
  invertAlgorithm,
  isSolved,
  parseAlgorithm,
  setFaceletColor,
} from './engine';
import { solveCubeByStages, validateCubeState } from './solver';

test('four consecutive quarter turns return to solved state for all 6 faces', () => {
  const solved = createSolvedCube();
  for (const face of ['R', 'L', 'U', 'D', 'F', 'B']) {
    let s = solved;
    for (let i = 0; i < 4; i++) {
      s = applyMove(s, face);
      if (i < 3) assert.equal(isSolved(s), false, `${face} x${i + 1} should not be solved`);
    }
    assert.equal(isSolved(s), true, `${face} x4 should return to solved`);
    assert.equal(areStatesEqual(s, solved), true);
  }
});

test('prime and double moves behave accurately', () => {
  const solved = createSolvedCube();
  for (const face of ['R', 'L', 'U', 'D', 'F', 'B']) {
    const cw = applyMove(solved, face);
    const back = applyMove(cw, `${face}'`);
    assert.equal(isSolved(back), true, `${face} ${face}' must cancel`);

    const dbl1 = applyMove(solved, `${face}2`);
    const dbl2 = applyAlgorithm(solved, `${face} ${face}`);
    assert.equal(areStatesEqual(dbl1, dbl2), true, `${face}2 must equal ${face} ${face}`);
    assert.equal(isSolved(applyMove(dbl1, `${face}2`)), true, `${face}2 ${face}2 must solve`);
  }
});

test('wide moves, slice moves, and cube rotations behave consistently', () => {
  const solved = createSolvedCube();
  for (const mv of ['M', 'E', 'S', 'r', 'l', 'u', 'd', 'f', 'b', 'x', 'y', 'z']) {
    let s = solved;
    for (let i = 0; i < 4; i++) s = applyMove(s, mv);
    assert.equal(areStatesEqual(s, solved), true, `${mv} x4 must return to exact initial state`);
  }
  // r equals L x
  const rState = applyMove(solved, 'r');
  const lxState = applyAlgorithm(solved, 'L x');
  assert.equal(areStatesEqual(rState, lxState), true, 'r must equal L x');
  // M equals r' R (wait: M follows L, so M = R L' x')
  const mState = applyMove(solved, 'M');
  const altM = applyAlgorithm(solved, "R L' x'");
  assert.equal(areStatesEqual(mState, altM), true, "M must equal R L' x'");
});

test('algorithm parser, move counter, and inverter work accurately', () => {
  const parsed = parseAlgorithm("R U R' U R U2 R' (badtok)");
  assert.equal(parsed.moves.length, 7);
  assert.deepEqual(parsed.invalidTokens, ['badtok']);
  assert.equal(parsed.formatted, "R U R' U R U2 R'");
  assert.deepEqual(getMoveCountMetrics(parsed.moves), { htm: 7, qtm: 8 });

  const scrambled = applyAlgorithm(createSolvedCube(), parsed.formatted);
  assert.equal(isSolved(scrambled), false);
  const inv = invertAlgorithm(parsed.formatted);
  assert.equal(isSolved(applyAlgorithm(scrambled, inv)), true);
});

test('famous algorithms have mathematically verified orders', () => {
  const solved = createSolvedCube();
  // Sexy move repeated 6 times = identity
  const sexy = "R U R' U'";
  assert.equal(isSolved(applyAlgorithm(solved, Array(6).fill(sexy).join(' '))), true);
  // T-perm repeated 2 times = identity
  const tPerm = "R U R' U' R' F R2 U' R' U' R U R' F'";
  assert.equal(isSolved(applyAlgorithm(solved, `${tPerm} ${tPerm}`)), true);
  // Ua-perm repeated 3 times = identity
  const uaPerm = "R U' R U R U R U' R' U' R2";
  assert.equal(isSolved(applyAlgorithm(solved, Array(3).fill(uaPerm).join(' '))), true);
  // A-perm (beginner corner cycle) repeated 3 times = identity
  const aPerm = "R' F R' B2 R F' R' B2 R2";
  assert.equal(isSolved(applyAlgorithm(solved, Array(3).fill(aPerm).join(' '))), true);
});

test('validator catches impossible cube states', () => {
  const solved = createSolvedCube();
  assert.equal(validateCubeState(solved).valid, true);

  // Recolor one sticker -> invalid count
  const badCount = setFaceletColor(solved, 'U', 0, 0, 'R');
  assert.equal(validateCubeState(badCount).valid, false);

  // Swap two stickers on an edge -> flipped edge parity error
  const edge1 = setFaceletColor(solved, 'U', 2, 1, 'B');
  const flipped = setFaceletColor(edge1, 'F', 0, 1, 'Y');
  const res = validateCubeState(flipped);
  assert.equal(res.valid, false);
  assert.ok(res.errors.length > 0);
});

test('stage-by-stage beginner solver solves 40 random scrambles to exact solved state', () => {
  for (let i = 0; i < 40; i++) {
    const scramble = generateScramble(20, 1000 + i);
    const scrambled = applyAlgorithm(createSolvedCube(), scramble);
    assert.equal(validateCubeState(scrambled).valid, true, `Scramble ${i} must be valid`);
    const result = solveCubeByStages(scrambled);
    assert.equal(result.valid, true, `Solver failed on scramble ${i}: ${scramble} (${result.errors.join('; ')})`);
    const after = applyAlgorithm(scrambled, result.solution);
    assert.equal(isSolved(after), true, `Solution did not solve scramble ${i}: ${scramble}`);
  }
});
