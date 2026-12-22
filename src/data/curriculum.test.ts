/**
 * CUBEVERSE — Built by MULWA
 * @author MULWA
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeStages,
  applyAlgorithm,
  createSolvedCube,
  isSolved,
  parseAlgorithm,
} from '../cube/engine';
import { ALGORITHMS } from './algorithms';
import { ALL_LESSONS } from './curriculum';

test('all library algorithms parse with zero invalid tokens', () => {
  for (const alg of ALGORITHMS) {
    const parsed = parseAlgorithm(alg.sequence);
    assert.equal(parsed.invalidTokens.length, 0, `Invalid tokens in ${alg.id}: ${parsed.invalidTokens.join(', ')}`);
    assert.ok(parsed.moves.length > 0, `Empty sequence in ${alg.id}`);
  }
});

test('all curriculum setup + demo sequences produce the exact promised stage state', () => {
  for (const lesson of ALL_LESSONS) {
    if (lesson.setupAlgorithm) {
      const parsed = parseAlgorithm(lesson.setupAlgorithm);
      assert.equal(parsed.invalidTokens.length, 0, `Invalid setup in ${lesson.id}`);
    }
    if (lesson.demoAlgorithm) {
      const parsed = parseAlgorithm(lesson.demoAlgorithm);
      assert.equal(parsed.invalidTokens.length, 0, `Invalid demo in ${lesson.id}`);
    }
    if (lesson.setupAlgorithm && lesson.demoAlgorithm && lesson.exerciseTarget?.type === 'stage') {
      const start = applyAlgorithm(createSolvedCube(), lesson.setupAlgorithm);
      const after = applyAlgorithm(start, lesson.demoAlgorithm);
      const stages = analyzeStages(after);
      const target = lesson.exerciseTarget.stage!;
      assert.equal(
        stages[target],
        true,
        `Lesson ${lesson.id} (${lesson.title}) did NOT reach stage "${target}" after setup (${lesson.setupAlgorithm}) + demo (${lesson.demoAlgorithm}). Got stages: ${JSON.stringify(stages)}`
      );
      if (target === 'solved') {
        assert.equal(isSolved(after), true);
      }
    }
  }
});
